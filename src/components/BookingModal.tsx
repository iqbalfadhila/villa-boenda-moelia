import { useState, FormEvent } from 'react';
import { X, CreditCard, ShieldCheck, Loader2, Calendar, Users, Moon } from 'lucide-react';
import {
  VillaUnit,
  SelectedAddon,
  formatRupiah,
  formatTanggalIndo,
} from '../config/villaConfig';
import { useModalBehavior } from '../hooks/useModalBehavior';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  villa: VillaUnit;
  nights: number;
  guests: number;
  checkInDate: string;
  checkOutDate: string;
  weekdayNights: number;
  weekendNights: number;
  roomTotal: number;
  addonsTotal: number;
  addons: SelectedAddon[];
  totalCost: number;
  onMockCheckoutStart: (invoiceNumber: string) => void;
}

export function BookingModal({
  isOpen,
  onClose,
  villa,
  nights,
  guests,
  checkInDate,
  checkOutDate,
  weekdayNights,
  weekendNights,
  addons,
  totalCost,
  onMockCheckoutStart,
}: BookingModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useModalBehavior(isOpen, onClose, isSubmitting);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || name.trim().length < 2) {
      setErrorMsg('Mohon masukkan nama lengkap pemesan.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Mohon masukkan alamat email yang valid.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 9) {
      setErrorMsg('Mohon masukkan nomor WhatsApp / HP yang aktif.');
      return;
    }
    if (!agreedTerms) {
      setErrorMsg('Mohon centang persetujuan syarat & ketentuan menginap terlebih dahulu.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/doku/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          villaId: villa.id,
          nights,
          guests,
          checkInDate,
          addons: addons.map((a) => ({ id: a.id, quantity: a.quantity })),
          customer: {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            notes: notes.trim(),
          },
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        throw new Error(
          data?.error || 'Gagal membuat sesi pembayaran DOKU. Silakan coba lagi.'
        );
      }

      if (data.mode === 'mock') {
        if (data.booking) {
          try {
            sessionStorage.setItem(
              `bmv_mock_booking_${data.invoiceNumber}`,
              JSON.stringify(data.booking)
            );
          } catch {
            // Ignore storage errors if unavailable
          }
        }
        const nextUrl = `/?invoice=${encodeURIComponent(data.invoiceNumber)}&mock_checkout=1`;
        window.history.pushState(null, '', nextUrl);
        onClose();
        onMockCheckoutStart(data.invoiceNumber);
        return;
      }

      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
        return;
      }

      throw new Error('Tautan pembayaran DOKU tidak tersedia.');
    } catch (err) {
      if (err instanceof TypeError) {
        setErrorMsg(
          'Gagal terhubung ke server pembayaran. Pastikan backend berjalan (npm run dev:full).'
        );
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat memproses pemesanan.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#153323]/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#1E4631]/15 bg-white p-6 shadow-2xl sm:p-7">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Tutup modal pemesanan"
          className="absolute top-5 right-5 rounded-full p-2 text-[#1A2B22]/60 transition hover:bg-[#E8F0E7] hover:text-[#1E4631] disabled:opacity-50"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F0E7] px-3 py-1 text-xs font-semibold text-[#1E4631]">
          <CreditCard className="h-3.5 w-3.5 text-[#3B7A57]" />
          Checkout Langsung · DOKU
        </div>
        <h3
          id="booking-modal-title"
          className="mt-2.5 font-serif text-2xl font-bold text-[#1E4631]"
        >
          Lengkapi Data Pemesan
        </h3>
        <p className="mt-1 text-xs text-[#1A2B22]/70">
          Bukti pemesanan & tautan pembayaran DOKU akan dibuat berdasarkan detail di bawah ini.
        </p>

        {/* Summary Card */}
        <div className="mt-4 rounded-2xl border border-[#1E4631]/12 bg-[#F4F8F4] p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-serif text-lg font-bold text-[#1E4631]">{villa.name}</p>
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#1A2B22]/75">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[#3B7A57]" />
                  {formatTanggalIndo(checkInDate)} → {formatTanggalIndo(checkOutDate)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Moon className="h-3.5 w-3.5 text-[#3B7A57]" />
                  {nights} malam
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-[#3B7A57]" />
                  {guests} tamu
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-medium text-[#1A2B22]/65">Total Bayar</p>
              <p className="font-serif text-lg font-bold text-[#1E4631]">
                {formatRupiah(totalCost)}
              </p>
            </div>
          </div>
          {(weekendNights > 0 || addons.length > 0) && (
            <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#1E4631]/10 pt-2.5 text-[11px] text-[#1A2B22]/75">
              {weekdayNights > 0 && (
                <span className="rounded-full bg-white px-2.5 py-0.5 font-medium">
                  {weekdayNights} malam Weekday
                </span>
              )}
              {weekendNights > 0 && (
                <span className="rounded-full bg-[#D49B4B]/15 px-2.5 py-0.5 font-semibold text-[#9C6B23]">
                  {weekendNights} malam Weekend
                </span>
              )}
              {addons.map((addon) => (
                <span
                  key={addon.id}
                  className="rounded-full bg-[#E8F0E7] px-2.5 py-0.5 font-medium text-[#1E4631]"
                >
                  + {addon.name}
                  {addon.quantity > 1 ? ` (${addon.quantity}x)` : ''}
                </span>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="guest-name"
              className="block text-xs font-semibold tracking-wide text-[#1E4631] uppercase"
            >
              Nama Lengkap *
            </label>
            <input
              id="guest-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className="mt-1.5 w-full rounded-xl border border-[#1E4631]/20 bg-[#F4F8F4] px-4 py-2.5 text-sm text-[#1A2B22] focus:border-[#1E4631] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="guest-email"
                className="block text-xs font-semibold tracking-wide text-[#1E4631] uppercase"
              >
                Email *
              </label>
              <input
                id="guest-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="mt-1.5 w-full rounded-xl border border-[#1E4631]/20 bg-[#F4F8F4] px-4 py-2.5 text-sm text-[#1A2B22] focus:border-[#1E4631] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="guest-phone"
                className="block text-xs font-semibold tracking-wide text-[#1E4631] uppercase"
              >
                No. WhatsApp / HP *
              </label>
              <input
                id="guest-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="081234567890"
                className="mt-1.5 w-full rounded-xl border border-[#1E4631]/20 bg-[#F4F8F4] px-4 py-2.5 text-sm text-[#1A2B22] focus:border-[#1E4631] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="guest-notes"
              className="block text-xs font-semibold tracking-wide text-[#1E4631] uppercase"
            >
              Catatan Khusus (Opsional)
            </label>
            <textarea
              id="guest-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Misalnya: perkiraan jam tiba, kebutuhan alat BBQ, atau extra bed"
              className="mt-1.5 w-full rounded-xl border border-[#1E4631]/20 bg-[#F4F8F4] px-4 py-2.5 text-sm text-[#1A2B22] focus:border-[#1E4631] focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {errorMsg}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#1A2B22]/70">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#3B7A57]" />
            <span>Mendukung:</span>
            {['Virtual Account', 'QRIS', 'E-Wallet', 'Kartu Kredit/Debit'].map((method) => (
              <span
                key={method}
                className="rounded-full bg-[#E8F0E7] px-2 py-0.5 font-medium text-[#1E4631]"
              >
                {method}
              </span>
            ))}
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#1E4631]/15 bg-[#F4F8F4] p-3 text-xs leading-relaxed text-[#1A2B22]/85">
            <input
              type="checkbox"
              checked={agreedTerms}
              onChange={(e) => {
                setAgreedTerms(e.target.checked);
                if (e.target.checked && errorMsg) setErrorMsg('');
              }}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#1E4631]/30 accent-[#1E4631]"
            />
            <span>
              Saya menyetujui aturan menginap (<strong>Check-in 14:00 WIB</strong>,{' '}
              <strong>Check-out 12:00 WIB</strong>) dan kebijakan perubahan jadwal (reschedule
              maksimal H-3 melalui Admin WhatsApp).
            </span>
          </label>

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-[#1E4631]/20 px-5 py-2.5 text-sm font-semibold text-[#1A2B22]/80 transition hover:bg-[#F4F8F4] disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D49B4B] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#c28a3d] disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyiapkan Pembayaran...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  Lanjut ke Pembayaran
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
