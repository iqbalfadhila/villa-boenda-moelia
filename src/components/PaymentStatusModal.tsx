import { useEffect, useState, useCallback } from 'react';
import {
  X,
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  MessageCircle,
  RefreshCw,
  CreditCard,
  ShieldAlert,
  Printer,
} from 'lucide-react';
import {
  VILLA_CONFIG,
  SelectedAddon,
  formatRupiah,
  formatTanggalIndo,
  buildWhatsAppUrl,
} from '../config/villaConfig';
import { useModalBehavior } from '../hooks/useModalBehavior';

interface BookingRecord {
  invoiceNumber: string;
  villaId: string;
  villaName: string;
  pricePerNight: number;
  nights: number;
  weekdayNights?: number;
  weekendNights?: number;
  guests: number;
  checkInDate: string;
  checkOutDate: string;
  roomTotal?: number;
  addonsTotal?: number;
  addons?: SelectedAddon[];
  amount: number;
  customer: {
    name: string;
    email: string;
    phone: string;
    notes?: string;
  };
  status: 'PENDING' | 'PAID' | 'FAILED';
  mode: 'doku' | 'mock';
  paymentMethod: string | null;
  createdAt: string;
  paidAt: string | null;
}

interface PaymentStatusModalProps {
  invoiceNumber: string | null;
  isMockCheckout: boolean;
  onClose: () => void;
  onBookingUpdated?: () => void;
}

const MOCK_METHODS = [
  'Virtual Account BCA',
  'Virtual Account Mandiri',
  'QRIS',
  'GoPay / OVO',
];

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function handlePrintVoucher(booking: BookingRecord) {
  const statusLabel =
    booking.status === 'PAID'
      ? 'LUNAS'
      : booking.status === 'FAILED'
        ? 'GAGAL / DIBATALKAN'
        : 'MENUNGGU PEMBAYARAN';
  const statusColor =
    booking.status === 'PAID'
      ? '#1E4631'
      : booking.status === 'FAILED'
        ? '#B91C1C'
        : '#B45309';
  const statusBg =
    booking.status === 'PAID'
      ? '#E8F0E7'
      : booking.status === 'FAILED'
        ? '#FEF2F2'
        : '#FFFBEB';

  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>E-Voucher ${escapeHtml(booking.invoiceNumber)} - ${escapeHtml(VILLA_CONFIG.brandName)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1A2B22; margin: 0; padding: 32px; background: #fff; }
    .voucher { max-width: 680px; margin: 0 auto; border: 2px solid #1E4631; border-radius: 16px; overflow: hidden; }
    .header { background: #1E4631; color: #fff; padding: 24px 28px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
    .brand { font-size: 20px; font-weight: 700; letter-spacing: 0.5px; margin: 0; }
    .tagline { font-size: 12px; color: #E8B86D; margin: 4px 0 0; font-style: italic; }
    .sub { font-size: 11px; color: #D8E8D8; margin: 6px 0 0; }
    .badge { display: inline-block; padding: 6px 12px; border-radius: 999px; font-size: 11px; font-weight: 700; background: ${statusBg}; color: ${statusColor}; }
    .content { padding: 24px 28px; }
    .inv-box { background: #F4F8F4; border: 1px solid #D8E8D8; border-radius: 12px; padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .inv-label { font-size: 11px; text-transform: uppercase; color: #3B7A57; font-weight: 700; }
    .inv-code { font-family: monospace; font-size: 18px; font-weight: 700; color: #1E4631; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    td { padding: 10px 0; border-bottom: 1px solid #E8F0E7; vertical-align: top; }
    td.label { color: #52635A; width: 42%; }
    td.value { font-weight: 600; text-align: right; color: #1A2B22; }
    tr.total td { border-bottom: none; padding-top: 14px; font-size: 16px; color: #1E4631; font-weight: 700; }
    .notes { margin-top: 18px; background: #F4F8F4; border-radius: 10px; padding: 12px 16px; font-size: 12px; line-height: 1.5; color: #1A2B22; }
    .footer { border-top: 1px dashed #A8CBB7; padding: 14px 28px; font-size: 11px; color: #52635A; display: flex; justify-content: space-between; }
    @media print { body { padding: 0; } .voucher { border-width: 1px; } }
  </style>
</head>
<body>
  <div class="voucher">
    <div class="header">
      <div>
        <h1 class="brand">${escapeHtml(VILLA_CONFIG.brandName)}</h1>
        <p class="tagline">&ldquo;${escapeHtml(VILLA_CONFIG.tagline)}&rdquo;</p>
        <p class="sub">${escapeHtml(VILLA_CONFIG.address)}</p>
      </div>
      <span class="badge">${statusLabel}</span>
    </div>
    <div class="content">
      <div class="inv-box">
        <div>
          <div class="inv-label">Nomor Invoice / E-Voucher</div>
          <div class="inv-code">${escapeHtml(booking.invoiceNumber)}</div>
        </div>
        <div style="text-align:right; font-size:12px; color:#52635A;">
          WhatsApp Admin<br/><strong style="color:#1E4631;">${escapeHtml(VILLA_CONFIG.whatsappDisplay)}</strong>
        </div>
      </div>
      <table>
        <tr><td class="label">Unit Villa</td><td class="value">${escapeHtml(booking.villaName)}</td></tr>
        <tr><td class="label">Check-in</td><td class="value">${escapeHtml(formatTanggalIndo(booking.checkInDate))} (14:00 WIB)</td></tr>
        <tr><td class="label">Check-out</td><td class="value">${escapeHtml(formatTanggalIndo(booking.checkOutDate))} (12:00 WIB)</td></tr>
        <tr><td class="label">Durasi &amp; Tamu</td><td class="value">${booking.nights} malam${booking.weekendNights ? ` (${booking.weekdayNights || 0} weekday, ${booking.weekendNights} weekend)` : ''} · ${booking.guests} orang</td></tr>
        <tr><td class="label">Nama Pemesan</td><td class="value">${escapeHtml(booking.customer.name)}</td></tr>
        <tr><td class="label">No. WhatsApp / Email</td><td class="value">${escapeHtml(booking.customer.phone)} · ${escapeHtml(booking.customer.email)}</td></tr>
        ${
          booking.addons && booking.addons.length > 0
            ? `<tr><td class="label">Tambahan (Add-on)</td><td class="value">${booking.addons
                .map((a) => `${escapeHtml(a.name)}${a.quantity > 1 ? ` (${a.quantity}x)` : ''} · ${escapeHtml(formatRupiah(a.subtotal))}`)
                .join('<br/>')}</td></tr>`
            : ''
        }
        ${booking.paymentMethod ? `<tr><td class="label">Metode Pembayaran</td><td class="value">${escapeHtml(booking.paymentMethod)}</td></tr>` : ''}
        ${booking.customer.notes ? `<tr><td class="label">Catatan Khusus</td><td class="value">${escapeHtml(booking.customer.notes)}</td></tr>` : ''}
        <tr class="total"><td class="label">Total Pembayaran</td><td class="value">${escapeHtml(formatRupiah(booking.amount))}</td></tr>
      </table>
      <div class="notes">
        <strong>Informasi Check-in:</strong> Tunjukkan E-Voucher ini (cetak atau versi PDF/ponsel) kepada petugas resort saat tiba di lokasi. Perubahan jadwal (reschedule) dapat diajukan maksimal H-3 melalui WhatsApp Admin.
      </div>
    </div>
    <div class="footer">
      <span>Dicetak dari website resmi ${escapeHtml(VILLA_CONFIG.brandName)}</span>
      <span>IG: ${escapeHtml(VILLA_CONFIG.instagramHandle)} · TikTok: ${escapeHtml(VILLA_CONFIG.tiktokHandle)}</span>
    </div>
  </div>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const cleanup = () => {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  };

  const doc = iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    cleanup();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const win = iframe.contentWindow;
  win.onafterprint = cleanup;
  setTimeout(() => {
    win.focus();
    win.print();
    setTimeout(cleanup, 60000);
  }, 150);
}

export function PaymentStatusModal({
  invoiceNumber,
  isMockCheckout,
  onClose,
  onBookingUpdated,
}: PaymentStatusModalProps) {
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedMethod, setSelectedMethod] = useState(MOCK_METHODS[0]);

  useModalBehavior(Boolean(invoiceNumber), onClose, actionLoading);

  const fetchStatus = useCallback(async () => {
    if (!invoiceNumber) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/doku/status/${encodeURIComponent(invoiceNumber)}`);
      const data = await res.json().catch(() => null);
      if (res.status === 404) {
        try {
          const cached = sessionStorage.getItem(`bmv_mock_booking_${invoiceNumber}`);
          if (cached) {
            const parsed = JSON.parse(cached) as BookingRecord;
            if (parsed?.invoiceNumber === invoiceNumber) {
              setBooking(parsed);
              return;
            }
          }
        } catch {
          // Ignore storage errors
        }
      }
      if (!res.ok || !data?.booking) {
        throw new Error(data?.error || 'Data booking tidak ditemukan.');
      }
      setBooking(data.booking);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal memuat status pembayaran.'
      );
    } finally {
      setLoading(false);
    }
  }, [invoiceNumber]);

  useEffect(() => {
    if (invoiceNumber) {
      fetchStatus();
    } else {
      setBooking(null);
      setError('');
    }
  }, [invoiceNumber, fetchStatus]);

  if (!invoiceNumber) return null;

  const handleMockPay = async (targetStatus: 'PAID' | 'FAILED') => {
    if (!booking) return;
    setActionLoading(true);
    setError('');
    try {
      const res = await fetch(
        `/api/doku/mock-pay/${encodeURIComponent(booking.invoiceNumber)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            status: targetStatus,
            paymentMethod: selectedMethod,
            bookingFallback: booking,
          }),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.booking) {
        throw new Error(data?.error || 'Gagal memperbarui simulasi pembayaran.');
      }
      setBooking(data.booking);
      if (data.booking.status === 'PAID') {
        onBookingUpdated?.();
      }
      try {
        sessionStorage.setItem(
          `bmv_mock_booking_${booking.invoiceNumber}`,
          JSON.stringify(data.booking)
        );
      } catch {
        // Ignore storage errors
      }
      window.history.replaceState(
        null,
        '',
        `/?invoice=${encodeURIComponent(booking.invoiceNumber)}&payment=return`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal memproses simulasi pembayaran.'
      );
    } finally {
      setActionLoading(false);
    }
  };

  const showMockScreen =
    Boolean(booking) &&
    booking?.status === 'PENDING' &&
    booking?.mode === 'mock' &&
    isMockCheckout;

  const waReceiptMessage = booking
    ? [
        `Halo Admin ${VILLA_CONFIG.brandName}, saya sudah melakukan pemesanan melalui website:`,
        `- No. Invoice: *${booking.invoiceNumber}*`,
        `- Status Pembayaran: *${booking.status === 'PAID' ? 'LUNAS' : booking.status}*`,
        `- Unit Villa: *${booking.villaName}*`,
        `- Check-in / Check-out: ${formatTanggalIndo(booking.checkInDate)} s.d. ${formatTanggalIndo(booking.checkOutDate)} (${booking.nights} malam)`,
        `- Tamu: ${booking.guests} orang`,
        `- Nama Pemesan: ${booking.customer.name} (${booking.customer.phone})`,
        booking.addons && booking.addons.length > 0
          ? `- Tambahan: ${booking.addons
              .map((a) => `${a.name}${a.quantity > 1 ? ` (${a.quantity}x)` : ''}`)
              .join(', ')}`
          : '',
        `- Total: ${formatRupiah(booking.amount)}`,
        booking.paymentMethod ? `- Metode: ${booking.paymentMethod}` : '',
        '',
        'Mohon konfirmasi jadwal check-in kami. Terima kasih!',
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !actionLoading) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#153323]/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#1E4631]/15 bg-white p-6 shadow-2xl sm:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup status pembayaran"
          className="absolute top-5 right-5 rounded-full p-2 text-[#1A2B22]/60 transition hover:bg-[#E8F0E7] hover:text-[#1E4631]"
        >
          <X className="h-5 w-5" />
        </button>

        {loading && !booking ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#3B7A57]" />
            <p className="mt-3 text-sm font-medium text-[#1A2B22]/75">
              Memeriksa status pembayaran...
            </p>
          </div>
        ) : error && !booking ? (
          <div className="py-6 text-center">
            <XCircle className="mx-auto h-10 w-10 text-red-500" />
            <h3 className="mt-3 font-serif text-xl font-bold text-[#1E4631]">
              Gagal Memuat Data
            </h3>
            <p className="mt-1 text-sm text-[#1A2B22]/75">{error}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-xl bg-[#1E4631] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Tutup
            </button>
          </div>
        ) : showMockScreen && booking ? (
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800 border border-amber-200">
              <ShieldAlert className="h-3.5 w-3.5" />
              Mode Simulasi DOKU Sandbox (Kredensial .env belum diisi)
            </div>
            <h3 className="mt-3 font-serif text-2xl font-bold text-[#1E4631]">
              Simulasi Halaman Bayar DOKU
            </h3>
            <p className="mt-1 text-xs text-[#1A2B22]/70">
              Pilih metode pembayaran lalu klik simulasi untuk menguji alur konfirmasi booking.
            </p>

            <div className="mt-4 rounded-2xl border border-[#1E4631]/12 bg-[#F4F8F4] p-4">
              <div className="flex items-center justify-between text-xs text-[#1A2B22]/70">
                <span>No. Invoice</span>
                <span className="font-mono font-bold text-[#1E4631]">
                  {booking.invoiceNumber}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-[#1A2B22]/70">
                  {booking.villaName} · {booking.nights} malam
                </span>
                <span className="font-serif text-xl font-bold text-[#1E4631]">
                  {formatRupiah(booking.amount)}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold tracking-wide text-[#1E4631] uppercase">
                Pilih Metode Pembayaran
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {MOCK_METHODS.map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setSelectedMethod(method)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                      selectedMethod === method
                        ? 'border-[#1E4631] bg-[#E8F0E7] text-[#1E4631]'
                        : 'border-[#1E4631]/15 bg-white text-[#1A2B22]/80 hover:bg-[#F4F8F4]'
                    }`}
                  >
                    <CreditCard className="h-3.5 w-3.5 shrink-0 text-[#3B7A57]" />
                    <span className="truncate">{method}</span>
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => handleMockPay('PAID')}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1E4631] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#3B7A57] disabled:opacity-60"
              >
                {actionLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Simulasikan Bayar Berhasil
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => handleMockPay('FAILED')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
              >
                Batalkan / Gagal
              </button>
            </div>
          </div>
        ) : booking ? (
          <div>
            {/* Status Header */}
            <div className="flex items-center gap-3">
              {booking.status === 'PAID' ? (
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F0E7] text-[#1E4631]">
                  <CheckCircle2 className="h-6 w-6 text-[#3B7A57]" />
                </span>
              ) : booking.status === 'FAILED' ? (
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                  <XCircle className="h-6 w-6" />
                </span>
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                  <Clock className="h-6 w-6" />
                </span>
              )}

              <div>
                <p className="text-xs font-semibold tracking-wider text-[#3B7A57] uppercase">
                  Status Pemesanan
                </p>
                <h3 className="font-serif text-2xl font-bold text-[#1E4631]">
                  {booking.status === 'PAID'
                    ? 'Pembayaran Lunas'
                    : booking.status === 'FAILED'
                      ? 'Pembayaran Gagal / Dibatalkan'
                      : 'Menunggu Pembayaran'}
                </h3>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 rounded-2xl border border-[#1E4631]/12 bg-[#F4F8F4] p-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#1A2B22]/70">No. Invoice</span>
                <span className="font-mono font-bold text-[#1E4631]">
                  {booking.invoiceNumber}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#1A2B22]/70">Unit Villa</span>
                <span className="font-semibold text-[#1E4631]">{booking.villaName}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#1A2B22]/70">Jadwal Menginap</span>
                <span className="text-right font-semibold text-[#1A2B22]">
                  {formatTanggalIndo(booking.checkInDate)} →{' '}
                  {formatTanggalIndo(booking.checkOutDate)} ({booking.nights} malam)
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#1A2B22]/70">Tamu & Pemesan</span>
                <span className="text-right font-semibold text-[#1A2B22]">
                  {booking.customer.name} ({booking.guests} pax)
                </span>
              </div>
              {booking.addons && booking.addons.length > 0 && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#1A2B22]/70">Tambahan (Add-on)</span>
                  <span className="text-right font-medium text-[#1A2B22]">
                    {booking.addons
                      .map((a) => `${a.name}${a.quantity > 1 ? ` (${a.quantity}x)` : ''}`)
                      .join(', ')}
                  </span>
                </div>
              )}
              {booking.paymentMethod && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#1A2B22]/70">Metode Pembayaran</span>
                  <span className="font-semibold text-[#1A2B22]">
                    {booking.paymentMethod}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-4 border-t border-[#1E4631]/10 pt-2.5">
                <span className="font-semibold text-[#1E4631]">Total Pembayaran</span>
                <span className="font-serif text-lg font-bold text-[#1E4631]">
                  {formatRupiah(booking.amount)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href={buildWhatsAppUrl(waReceiptMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E4631] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#3B7A57]"
              >
                <MessageCircle className="h-4 w-4" />
                Kirim Bukti Booking ke WhatsApp Admin
              </a>

              {booking.status !== 'FAILED' && (
                <button
                  type="button"
                  onClick={() => handlePrintVoucher(booking)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#1E4631]/20 bg-[#F4F8F4] px-5 py-2.5 text-sm font-semibold text-[#1E4631] transition hover:bg-[#E8F0E7]"
                >
                  <Printer className="h-4 w-4 text-[#3B7A57]" />
                  Cetak / Simpan E-Voucher (PDF)
                </button>
              )}

              {booking.status === 'PENDING' && (
                <button
                  type="button"
                  onClick={fetchStatus}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#1E4631]/20 px-5 py-2.5 text-sm font-semibold text-[#1E4631] transition hover:bg-[#F4F8F4]"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                  Cek Ulang Status
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-xl border border-[#1E4631]/15 px-5 py-2.5 text-sm font-semibold text-[#1A2B22]/75 transition hover:bg-[#F4F8F4]"
              >
                Tutup
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
