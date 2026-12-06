import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import { SERVER_VILLAS } from './villas.mjs';
import {
  isDokuConfigured,
  createDokuCheckoutPayment,
  checkDokuOrderStatus,
  verifyWebhookSignature,
} from './doku.mjs';

const app = express();
const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'villa-boenda-moelia')
  : path.resolve(process.cwd(), 'server', 'data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');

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

function readBookings() {
  try {
    if (!fs.existsSync(BOOKINGS_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(BOOKINGS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeBookings(bookings) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), 'utf8');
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
  });
});

app.post('/api/doku/checkout', async (req, res) => {
  try {
    const { villaId, nights, guests, checkInDate, customer } = req.body || {};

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

    const totalAmount = villa.pricePerNight * parsedNights;
    const checkOutDate = computeCheckOutDate(checkInDate, parsedNights);
    const invoiceNumber = generateInvoiceNumber();
    const mode = isDokuConfigured() ? 'doku' : 'mock';
    const appUrl = getAppUrl(req);

    const booking = {
      invoiceNumber,
      villaId: villa.id,
      villaName: villa.name,
      pricePerNight: villa.pricePerNight,
      nights: parsedNights,
      guests: parsedGuests,
      checkInDate,
      checkOutDate,
      amount: totalAmount,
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

    const bookings = readBookings();
    bookings.unshift(booking);
    writeBookings(bookings);

    if (mode === 'doku') {
      const callbackUrl = `${appUrl}/?invoice=${encodeURIComponent(invoiceNumber)}&payment=return`;
      const failedUrl = `${appUrl}/?invoice=${encodeURIComponent(invoiceNumber)}&payment=failed`;
      const dokuResult = await createDokuCheckoutPayment({
        invoiceNumber,
        amount: totalAmount,
        villaName: villa.name,
        nights: parsedNights,
        customer: booking.customer,
        callbackUrl,
        failedUrl,
      });

      return res.json({
        invoiceNumber,
        paymentUrl: dokuResult.paymentUrl,
        amount: totalAmount,
        mode: 'doku',
        booking,
      });
    }

    const mockPaymentUrl = `${appUrl}/?invoice=${encodeURIComponent(invoiceNumber)}&mock_checkout=1`;
    return res.json({
      invoiceNumber,
      paymentUrl: mockPaymentUrl,
      amount: totalAmount,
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
  const { invoiceNumber } = req.params;
  const bookings = readBookings();
  const idx = bookings.findIndex((b) => b.invoiceNumber === invoiceNumber);

  if (idx === -1) {
    return res.status(404).json({ error: 'Data booking tidak ditemukan.' });
  }

  const booking = bookings[idx];
  if (booking.status === 'PENDING' && booking.mode === 'doku' && isDokuConfigured()) {
    try {
      const dokuStatus = await checkDokuOrderStatus(invoiceNumber);
      if (dokuStatus && dokuStatus.status !== booking.status) {
        booking.status = dokuStatus.status;
        if (dokuStatus.paymentMethod) {
          booking.paymentMethod = dokuStatus.paymentMethod;
        }
        if (dokuStatus.status === 'PAID') {
          booking.paidAt = new Date().toISOString();
        }
        bookings[idx] = booking;
        writeBookings(bookings);
      }
    } catch (err) {
      console.error('DOKU status check error:', err);
    }
  }

  return res.json({ booking });
});

app.post('/api/doku/mock-pay/:invoiceNumber', (req, res) => {
  const { invoiceNumber } = req.params;
  const { status, paymentMethod, bookingFallback } = req.body || {};

  const bookings = readBookings();
  let idx = bookings.findIndex((b) => b.invoiceNumber === invoiceNumber);

  if (idx === -1) {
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

      const reconstructed = {
        invoiceNumber,
        villaId: villa.id,
        villaName: villa.name,
        pricePerNight: villa.pricePerNight,
        nights: parsedNights,
        guests: parsedGuests,
        checkInDate: bookingFallback.checkInDate,
        checkOutDate: computeCheckOutDate(bookingFallback.checkInDate, parsedNights),
        amount: villa.pricePerNight * parsedNights,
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
      };
      bookings.unshift(reconstructed);
      idx = 0;
    } else {
      return res.status(404).json({ error: 'Data booking tidak ditemukan.' });
    }
  }

  const booking = bookings[idx];
  if (booking.mode !== 'mock' && isDokuConfigured()) {
    return res.status(403).json({
      error: 'Simulasi pembayaran hanya tersedia pada Mode Simulasi.',
    });
  }

  const nextStatus = status === 'FAILED' ? 'FAILED' : 'PAID';
  booking.status = nextStatus;
  booking.paymentMethod = paymentMethod || 'DOKU Simulation';
  booking.paidAt = nextStatus === 'PAID' ? new Date().toISOString() : null;

  bookings[idx] = booking;
  writeBookings(bookings);

  return res.json({ booking });
});

app.post('/api/doku/webhook', (req, res) => {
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

    const bookings = readBookings();
    const idx = bookings.findIndex((b) => b.invoiceNumber === invoiceNumber);
    if (idx !== -1) {
      if (txStatus === 'SUCCESS') {
        bookings[idx].status = 'PAID';
        bookings[idx].paidAt = new Date().toISOString();
        bookings[idx].paymentMethod =
          req.body?.channel?.id || req.body?.service?.id || 'DOKU';
      } else if (txStatus === 'FAILED' || txStatus === 'EXPIRED' || txStatus === 'CANCELLED') {
        bookings[idx].status = 'FAILED';
      }
      writeBookings(bookings);
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return res.status(500).json({ error: 'Webhook processing error.' });
  }
});

export { app };
export default app;
