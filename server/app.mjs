import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import { SERVER_VILLAS, calculateServerPricing } from './villas.mjs';
import {
  isDokuConfigured,
  createDokuCheckoutPayment,
  checkDokuOrderStatus,
  verifyWebhookSignature,
} from './doku.mjs';
import {
  getStorageMode,
  datesOverlap,
  expandDateRange,
  saveBooking,
  findBookingByInvoice,
  updateBooking,
  getPaidBookingsByVilla,
} from './storage.mjs';

const app = express();

app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf.toString('utf8');
    },
  })
);

function getAppUrl(req) {
  const configured = (process.env.APP_URL || '').trim().replace(/\/$/, '');
  if (configured) {
    return configured;
  }

  const forwardedHost = req.headers['x-forwarded-host'];
  const host = Array.isArray(forwardedHost)
    ? forwardedHost[0]
    : forwardedHost || req.headers.host;

  if (host) {
    const forwardedProto = req.headers['x-forwarded-proto'];
    const proto = Array.isArray(forwardedProto)
      ? forwardedProto[0]
      : forwardedProto || (process.env.VERCEL ? 'https' : 'http');
    return `${proto}://${host}`.replace(/\/$/, '');
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`.replace(/\/$/, '');
  }

  return 'http://localhost:5173';
}

function computeCheckOutDate(checkInDate, nights) {
  const [y, m, d] = checkInDate.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + nights);
  return date.toISOString().slice(0, 10);
}

function generateInvoiceNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `BMV-${datePart}-${randomPart}`;
}

function normalizePhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

function isValidDateString(checkInDate) {
  if (typeof checkInDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(checkInDate)) {
    return false;
  }
  const [y, m, d] = checkInDate.split('-').map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === checkInDate
  );
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    mode: isDokuConfigured() ? 'doku' : 'mock',
    storage: getStorageMode(),
  });
});

app.get('/api/availability', async (req, res) => {
  try {
    const villaId = String(req.query.villaId || '').trim();
    const villa = SERVER_VILLAS.find((v) => v.id === villaId);
    if (!villa) {
      return res.status(400).json({ error: 'Unit villa tidak ditemukan.' });
    }

    const paidBookings = await getPaidBookingsByVilla(villa.id);
    const bookedDatesSet = new Set();
    const bookedRanges = [];

    for (const item of paidBookings) {
      if (!item.checkInDate || !item.nights) continue;
      for (const dateStr of expandDateRange(item.checkInDate, item.nights)) {
        bookedDatesSet.add(dateStr);
      }
      bookedRanges.push({
        checkInDate: item.checkInDate,
        checkOutDate: item.checkOutDate,
      });
    }

    return res.json({
      villaId: villa.id,
      storage: getStorageMode(),
      bookedDates: Array.from(bookedDatesSet).sort(),
      bookedRanges,
    });
  } catch (error) {
    console.error('Availability error:', error);
    return res.status(500).json({ error: 'Gagal memeriksa ketersediaan unit.' });
  }
});

app.post('/api/doku/checkout', async (req, res) => {
  try {
    const { villaId, nights, guests, checkInDate, addons, customer } = req.body || {};

    const villa = SERVER_VILLAS.find((v) => v.id === villaId);
    if (!villa) {
      return res.status(400).json({ error: 'Unit villa tidak ditemukan.' });
    }

    const parsedNights = Number(nights);
    if (!Number.isInteger(parsedNights) || parsedNights < 1 || parsedNights > 30) {
      return res.status(400).json({ error: 'Jumlah malam harus antara 1 sampai 30 malam.' });
    }

    const parsedGuests = Number(guests);
    if (!Number.isInteger(parsedGuests) || parsedGuests < 1 || parsedGuests > 50) {
      return res.status(400).json({ error: 'Jumlah tamu harus antara 1 sampai 50 orang.' });
    }

    if (!isValidDateString(checkInDate)) {
      return res.status(400).json({
        error: 'Tanggal check-in wajib diisi dengan format yang valid.',
      });
    }

    const customerName = String(customer?.name || '').trim();
    const customerEmail = String(customer?.email || '').trim();
    const customerPhone = normalizePhone(customer?.phone);
    const customerNotes = String(customer?.notes || '').trim();

    if (!customerName || customerName.length < 2) {
      return res.status(400).json({ error: 'Nama lengkap pemesan wajib diisi.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return res.status(400).json({ error: 'Alamat email tidak valid.' });
    }
    if (customerPhone.length < 9) {
      return res.status(400).json({ error: 'Nomor WhatsApp / HP tidak valid.' });
    }

    const checkOutDate = computeCheckOutDate(checkInDate, parsedNights);

    // Anti double-booking check against PAID reservations
    const paidBookings = await getPaidBookingsByVilla(villa.id);
    const conflictingBooking = paidBookings.find((existing) =>
      datesOverlap(checkInDate, checkOutDate, existing.checkInDate, existing.checkOutDate)
    );
    if (conflictingBooking) {
      return res.status(409).json({
        error: `Maaf, tanggal yang dipilih sudah terisi untuk unit ${villa.name}. Silakan pilih tanggal lain yang tersedia.`,
      });
    }

    const pricing = calculateServerPricing(villa, checkInDate, parsedNights, addons);
    const invoiceNumber = generateInvoiceNumber();
    const mode = isDokuConfigured() ? 'doku' : 'mock';
    const appUrl = getAppUrl(req);

    const booking = {
      invoiceNumber,
      villaId: villa.id,
      villaName: villa.name,
      pricePerNight: villa.pricePerNight,
      nights: parsedNights,
      weekdayNights: pricing.weekdayNights,
      weekendNights: pricing.weekendNights,
      guests: parsedGuests,
      checkInDate,
      checkOutDate,
      roomTotal: pricing.roomTotal,
      addonsTotal: pricing.addonsTotal,
      addons: pricing.normalizedAddons,
      amount: pricing.totalAmount,
      customer: {
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
        notes: customerNotes,
      },
      status: 'PENDING',
      mode,
      paymentMethod: null,
      createdAt: new Date().toISOString(),
      paidAt: null,
    };

    await saveBooking(booking);

    if (mode === 'doku') {
      const callbackUrl = `${appUrl}/?invoice=${encodeURIComponent(invoiceNumber)}&payment=return`;
      const failedUrl = `${appUrl}/?invoice=${encodeURIComponent(invoiceNumber)}&payment=failed`;
      const dokuResult = await createDokuCheckoutPayment({
        invoiceNumber,
        amount: pricing.totalAmount,
        villaName: villa.name,
        nights: parsedNights,
        lineItems: pricing.lineItems,
        customer: booking.customer,
        callbackUrl,
        failedUrl,
      });

      return res.json({
        invoiceNumber,
        paymentUrl: dokuResult.paymentUrl,
        amount: pricing.totalAmount,
        mode: 'doku',
        booking,
      });
    }

    const mockPaymentUrl = `${appUrl}/?invoice=${encodeURIComponent(invoiceNumber)}&mock_checkout=1`;
    return res.json({
      invoiceNumber,
      paymentUrl: mockPaymentUrl,
      amount: pricing.totalAmount,
      mode: 'mock',
      booking,
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Gagal membuat transaksi pembayaran.',
    });
  }
});

app.get('/api/doku/status/:invoiceNumber', async (req, res) => {
  try {
    const { invoiceNumber } = req.params;
    let booking = await findBookingByInvoice(invoiceNumber);

    if (!booking) {
      return res.status(404).json({ error: 'Data booking tidak ditemukan.' });
    }

    if (booking.status === 'PENDING' && booking.mode === 'doku' && isDokuConfigured()) {
      try {
        const dokuStatus = await checkDokuOrderStatus(invoiceNumber);
        if (dokuStatus && dokuStatus.status !== booking.status) {
          const updated = await updateBooking(invoiceNumber, {
            status: dokuStatus.status,
            paymentMethod: dokuStatus.paymentMethod || booking.paymentMethod,
            paidAt: dokuStatus.status === 'PAID' ? new Date().toISOString() : booking.paidAt,
          });
          if (updated) {
            booking = updated;
          }
        }
      } catch (err) {
        console.error('DOKU status check error:', err);
      }
    }

    return res.json({ booking });
  } catch (error) {
    console.error('Status lookup error:', error);
    return res.status(500).json({ error: 'Gagal memeriksa status booking.' });
  }
});

app.post('/api/doku/mock-pay/:invoiceNumber', async (req, res) => {
  try {
    const { invoiceNumber } = req.params;
    const { status, paymentMethod, bookingFallback } = req.body || {};

    let booking = await findBookingByInvoice(invoiceNumber);

    if (!booking) {
      if (
        !isDokuConfigured() &&
        bookingFallback &&
        bookingFallback.invoiceNumber === invoiceNumber
      ) {
        const villa = SERVER_VILLAS.find((v) => v.id === bookingFallback.villaId);
        const parsedNights = Number(bookingFallback.nights);
        const parsedGuests = Number(bookingFallback.guests);

        if (
          !villa ||
          !Number.isInteger(parsedNights) ||
          parsedNights < 1 ||
          parsedNights > 30 ||
          !Number.isInteger(parsedGuests) ||
          parsedGuests < 1 ||
          parsedGuests > 50 ||
          !isValidDateString(bookingFallback.checkInDate)
        ) {
          return res.status(400).json({ error: 'Data fallback booking tidak valid.' });
        }

        const pricing = calculateServerPricing(
          villa,
          bookingFallback.checkInDate,
          parsedNights,
          bookingFallback.addons
        );

        booking = await saveBooking({
          invoiceNumber,
          villaId: villa.id,
          villaName: villa.name,
          pricePerNight: villa.pricePerNight,
          nights: parsedNights,
          weekdayNights: pricing.weekdayNights,
          weekendNights: pricing.weekendNights,
          guests: parsedGuests,
          checkInDate: bookingFallback.checkInDate,
          checkOutDate: computeCheckOutDate(bookingFallback.checkInDate, parsedNights),
          roomTotal: pricing.roomTotal,
          addonsTotal: pricing.addonsTotal,
          addons: pricing.normalizedAddons,
          amount: pricing.totalAmount,
          customer: {
            name: String(bookingFallback.customer?.name || 'Tamu').trim(),
            email: String(bookingFallback.customer?.email || '').trim(),
            phone: normalizePhone(bookingFallback.customer?.phone),
            notes: String(bookingFallback.customer?.notes || '').trim(),
          },
          status: 'PENDING',
          mode: 'mock',
          paymentMethod: null,
          createdAt: bookingFallback.createdAt || new Date().toISOString(),
          paidAt: null,
        });
      } else {
        return res.status(404).json({ error: 'Data booking tidak ditemukan.' });
      }
    }

    if (booking.mode !== 'mock' && isDokuConfigured()) {
      return res.status(403).json({
        error: 'Simulasi pembayaran hanya tersedia pada Mode Simulasi.',
      });
    }

    const nextStatus = status === 'FAILED' ? 'FAILED' : 'PAID';

    if (nextStatus === 'PAID') {
      const paidBookings = await getPaidBookingsByVilla(booking.villaId);
      const conflict = paidBookings.find(
        (existing) =>
          existing.invoiceNumber !== booking.invoiceNumber &&
          datesOverlap(
            booking.checkInDate,
            booking.checkOutDate,
            existing.checkInDate,
            existing.checkOutDate
          )
      );
      if (conflict) {
        return res.status(409).json({
          error: `Tanggal untuk ${booking.villaName} baru saja terisi oleh pesanan lain.`,
        });
      }
    }

    const updated = await updateBooking(invoiceNumber, {
      status: nextStatus,
      paymentMethod: paymentMethod || 'DOKU Simulation',
      paidAt: nextStatus === 'PAID' ? new Date().toISOString() : null,
    });

    return res.json({ booking: updated });
  } catch (error) {
    console.error('Mock pay error:', error);
    return res.status(500).json({ error: 'Gagal memproses simulasi pembayaran.' });
  }
});

app.post('/api/doku/webhook', async (req, res) => {
  try {
    if (isDokuConfigured()) {
      const isValid = verifyWebhookSignature(req.headers, req.rawBody || '', req.originalUrl);
      if (!isValid) {
        return res.status(401).json({ error: 'Invalid DOKU signature.' });
      }
    }

    const invoiceNumber = req.body?.order?.invoice_number;
    const txStatus = String(req.body?.transaction?.status || '').toUpperCase();
    if (!invoiceNumber) {
      return res.status(400).json({ error: 'Missing invoice_number.' });
    }

    const existing = await findBookingByInvoice(invoiceNumber);
    if (existing) {
      if (txStatus === 'SUCCESS') {
        await updateBooking(invoiceNumber, {
          status: 'PAID',
          paidAt: new Date().toISOString(),
          paymentMethod: req.body?.channel?.id || req.body?.service?.id || 'DOKU',
        });
      } else if (txStatus === 'FAILED' || txStatus === 'EXPIRED' || txStatus === 'CANCELLED') {
        await updateBooking(invoiceNumber, {
          status: 'FAILED',
        });
      }
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return res.status(500).json({ error: 'Webhook processing error.' });
  }
});

export { app };
export default app;
