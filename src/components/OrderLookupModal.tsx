import { useState, FormEvent } from 'react';
import { X, Search, Loader2, ReceiptText } from 'lucide-react';
import { useModalBehavior } from '../hooks/useModalBehavior';

interface OrderLookupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInvoiceFound: (invoiceNumber: string, isMockPending: boolean) => void;
}

export function OrderLookupModal({
  isOpen,
  onClose,
  onInvoiceFound,
}: OrderLookupModalProps) {
  const [invoiceInput, setInvoiceInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useModalBehavior(isOpen, onClose, loading);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const code = invoiceInput.trim().toUpperCase();
    if (!code) {
      setErrorMsg('Masukkan nomor invoice terlebih dahulu.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch(`/api/doku/status/${encodeURIComponent(code)}`);
      const data = await res.json().catch(() => null);

      if (res.status === 404) {
        try {
          const cached = sessionStorage.getItem(`bmv_mock_booking_${code}`);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed?.invoiceNumber === code) {
              onClose();
              onInvoiceFound(
                parsed.invoiceNumber,
                parsed.mode === 'mock' && parsed.status === 'PENDING'
              );
              return;
            }
          }
        } catch {
          // Ignore storage errors
        }
        setErrorMsg(
          `Nomor invoice "${code}" tidak ditemukan. Periksa kembali kode invoice Anda.`
        );
        return;
      }

      if (!res.ok || !data?.booking) {
        throw new Error(data?.error || 'Gagal memeriksa status pesanan.');
      }

      const booking = data.booking;
      onClose();
      onInvoiceFound(
        booking.invoiceNumber,
        booking.mode === 'mock' && booking.status === 'PENDING'
      );
    } catch (err) {
      if (err instanceof TypeError) {
        setErrorMsg(
          'Gagal terhubung ke server. Pastikan backend berjalan untuk mengecek status pesanan.'
        );
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : 'Terjadi kesalahan saat mencari pesanan.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#153323]/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-lookup-title"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-[#1E4631]/15 bg-white p-6 shadow-2xl sm:p-7">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          aria-label="Tutup pencarian pesanan"
          className="absolute top-5 right-5 rounded-full p-2 text-[#1A2B22]/60 transition hover:bg-[#E8F0E7] hover:text-[#1E4631] disabled:opacity-50"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F0E7] px-3 py-1 text-xs font-semibold text-[#1E4631]">
          <ReceiptText className="h-3.5 w-3.5 text-[#3B7A57]" />
          Lacak Status Pemesanan
        </div>
        <h3
          id="order-lookup-title"
          className="mt-2.5 font-serif text-2xl font-bold text-[#1E4631]"
        >
          Cek Status Pesanan
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#1A2B22]/75">
          Masukkan nomor invoice yang Anda terima saat pemesanan untuk melihat status
          pembayaran dan rincian menginap.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="invoice-lookup-input"
              className="block text-xs font-semibold tracking-wide text-[#1E4631] uppercase"
            >
              Nomor Invoice
            </label>
            <input
              id="invoice-lookup-input"
              type="text"
              value={invoiceInput}
              onChange={(e) => {
                setInvoiceInput(e.target.value.toUpperCase());
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Contoh: BMV-20261206-XXXX"
              className="mt-1.5 w-full rounded-xl border border-[#1E4631]/20 bg-[#F4F8F4] px-4 py-3 font-mono text-sm font-semibold text-[#1E4631] uppercase placeholder:font-sans placeholder:font-normal placeholder:normal-case focus:border-[#1E4631] focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {errorMsg}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-[#1E4631]/20 px-4 py-2.5 text-sm font-semibold text-[#1A2B22]/75 transition hover:bg-[#F4F8F4]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E4631] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#3B7A57] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mencari...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Cek Status
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
