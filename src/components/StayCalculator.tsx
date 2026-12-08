import { useState, useRef, useEffect, useMemo } from 'react';
import {
  Calculator,
  MessageCircle,
  CreditCard,
  Calendar,
  Users,
  Moon,
  ShieldCheck,
  Minus,
  Plus,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import {
  VILLAS,
  VILLA_CONFIG,
  BOOKING_ADDONS,
  calculateStayPricing,
  formatRupiah,
  formatTanggalIndo,
  buildWhatsAppUrl,
} from '../config/villaConfig';
import { BookingModal } from './BookingModal';
import { AvailabilityCalendar } from './AvailabilityCalendar';

interface StayCalculatorProps {
  selectedVillaId: string;
  onSelectVilla: (villaId: string) => void;
  onMockCheckoutStart: (invoiceNumber: string) => void;
  availabilityVersion?: number;
}

function getDefaultCheckInDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayDateString(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function calculateCheckOutDate(checkInDate: string, nights: number): string {
  if (!checkInDate) return '';
  const [y, m, d] = checkInDate.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + nights);
  return date.toISOString().slice(0, 10);
}

export function StayCalculator({
  selectedVillaId,
  onSelectVilla,
  onMockCheckoutStart,
  availabilityVersion = 0,
}: StayCalculatorProps) {
  const [nights, setNights] = useState<number>(1);
  const [guests, setGuests] = useState<number>(4);
  const [checkInDate, setCheckInDate] = useState<string>(getDefaultCheckInDate);
  const [addonQuantities, setAddonQuantities] = useState<Record<string, number>>({});
  const [bookedDates, setBookedDates] = useState<string[]>([]);
  const [loadingAvailability, setLoadingAvailability] = useState<boolean>(false);
  const [dateHint, setDateHint] = useState<string>('');
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);
  const checkInRef = useRef<HTMLInputElement>(null);

  const selectedVilla =
    VILLAS.find((v) => v.id === selectedVillaId) ?? VILLAS[0];

  useEffect(() => {
    let cancelled = false;
    setLoadingAvailability(true);

    fetch(`/api/availability?villaId=${encodeURIComponent(selectedVilla.id)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.bookedDates)) {
          setBookedDates(data.bookedDates);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBookedDates([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingAvailability(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedVilla.id, availabilityVersion]);

  const pricing = useMemo(
    () => calculateStayPricing(selectedVilla, checkInDate, nights, addonQuantities),
    [selectedVilla, checkInDate, nights, addonQuantities]
  );

  const bookedDatesSet = useMemo(() => new Set(bookedDates), [bookedDates]);
  const hasDateConflict = useMemo(() => {
    if (!checkInDate || !/^\d{4}-\d{2}-\d{2}$/.test(checkInDate)) return false;
    const [y, m, d] = checkInDate.split('-').map(Number);
    for (let i = 0; i < nights; i += 1) {
      const dt = new Date(Date.UTC(y, m - 1, d + i));
      if (bookedDatesSet.has(dt.toISOString().slice(0, 10))) {
        return true;
      }
    }
    return false;
  }, [checkInDate, nights, bookedDatesSet]);

  const effectiveGuests = Math.max(1, guests);
  const costPerPerson = Math.round(pricing.totalCost / effectiveGuests);
  const isOverCapacity = guests > selectedVilla.capacity;
  const checkOutDate = calculateCheckOutDate(checkInDate, nights);

  const handleOpenBooking = () => {
    if (!checkInDate) {
      setDateHint('Pilih tanggal check-in terlebih dahulu sebelum melanjutkan ke pembayaran.');
      checkInRef.current?.focus();
      return;
    }
    if (hasDateConflict) {
      setDateHint('Tanggal yang dipilih bentrok dengan jadwal yang sudah terisi.');
      return;
    }
    setDateHint('');
    setIsBookingOpen(true);
  };

  const handleAddonQty = (id: string, nextQty: number, maxQty: number) => {
    const clamped = Math.min(maxQty, Math.max(0, nextQty));
    setAddonQuantities((prev) => ({ ...prev, [id]: clamped }));
  };

  const waMessage = [
    `Halo Admin ${VILLA_CONFIG.brandName}, saya ingin menanyakan ketersediaan & reservasi:`,
    `- Unit: *${selectedVilla.name}* (Kapasitas ${selectedVilla.capacity} pax)`,
    `- Check-in: ${checkInDate ? formatTanggalIndo(checkInDate) : '(belum ditentukan)'}`,
    `- Lama menginap: ${nights} malam (${pricing.weekdayNights} weekday, ${pricing.weekendNights} weekend)`,
    `- Jumlah tamu: ${guests} orang`,
    pricing.selectedAddons.length > 0
      ? `- Tambahan: ${pricing.selectedAddons
          .map((a) => `${a.name}${a.quantity > 1 ? ` (${a.quantity}x)` : ''}`)
          .join(', ')}`
      : '',
    `- Estimasi total: ${formatRupiah(pricing.totalCost)}`,
    '',
    'Mohon informasi ketersediaan dan tarif terbarunya. Terima kasih!',
  ]
    .filter(Boolean)
    .join('\n');

  const waUrl = buildWhatsAppUrl(waMessage);

  return (
    <section id="kalkulator" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="grid gap-8 rounded-3xl border border-[#1E4631]/12 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F0E7] px-3 py-1 text-xs font-semibold text-[#1E4631]">
            <Calculator className="h-3.5 w-3.5 text-[#3B7A57]" />
            Simulasi Biaya & Pemesanan Langsung
          </div>
          <h2 className="mt-3 font-serif text-3xl font-bold text-[#1E4631]">
            Kalkulator & Pesan Villa Langsung
          </h2>
          <p className="mt-2 text-sm text-[#1A2B22]/75">
            Tarif otomatis menyesuaikan malam Weekday & Weekend (Jumat–Sabtu), lengkap dengan
            kalender ketersediaan dan opsi tambahan.
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="villa-select"
                className="block text-xs font-semibold tracking-wide text-[#1E4631] uppercase"
              >
                Pilih Unit Villa
              </label>
              <select
                id="villa-select"
                value={selectedVilla.id}
                onChange={(e) => onSelectVilla(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#1E4631]/20 bg-[#F4F8F4] px-4 py-3 text-sm font-medium text-[#1A2B22] focus:border-[#1E4631] focus:outline-none"
              >
                {VILLAS.map((villa) => (
                  <option key={villa.id} value={villa.id}>
                    {villa.name} — {formatRupiah(villa.pricePerNight)} (Weekend{' '}
                    {formatRupiah(villa.weekendPricePerNight)}) · Maks. {villa.capacity} pax
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="nights-input"
                className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#1E4631] uppercase"
              >
                <Moon className="h-3.5 w-3.5 text-[#3B7A57]" />
                Jumlah Malam
              </label>
              <div className="mt-1.5 flex items-center overflow-hidden rounded-xl border border-[#1E4631]/20 bg-[#F4F8F4]">
                <button
                  type="button"
                  onClick={() => setNights((prev) => Math.max(1, prev - 1))}
                  disabled={nights <= 1}
                  aria-label="Kurangi jumlah malam"
                  className="flex h-11 w-11 shrink-0 items-center justify-center text-[#1E4631] transition hover:bg-[#E8F0E7] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  id="nights-input"
                  type="number"
                  min={1}
                  max={30}
                  value={nights}
                  onChange={(e) =>
                    setNights(Math.min(30, Math.max(1, Number(e.target.value) || 1)))
                  }
                  className="h-11 w-full bg-transparent text-center text-sm font-bold text-[#1A2B22] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setNights((prev) => Math.min(30, prev + 1))}
                  disabled={nights >= 30}
                  aria-label="Tambah jumlah malam"
                  className="flex h-11 w-11 shrink-0 items-center justify-center text-[#1E4631] transition hover:bg-[#E8F0E7] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="guests-input"
                className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#1E4631] uppercase"
              >
                <Users className="h-3.5 w-3.5 text-[#3B7A57]" />
                Jumlah Tamu (Pax)
              </label>
              <div className="mt-1.5 flex items-center overflow-hidden rounded-xl border border-[#1E4631]/20 bg-[#F4F8F4]">
                <button
                  type="button"
                  onClick={() => setGuests((prev) => Math.max(1, prev - 1))}
                  disabled={guests <= 1}
                  aria-label="Kurangi jumlah tamu"
                  className="flex h-11 w-11 shrink-0 items-center justify-center text-[#1E4631] transition hover:bg-[#E8F0E7] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  id="guests-input"
                  type="number"
                  min={1}
                  max={50}
                  value={guests}
                  onChange={(e) =>
                    setGuests(Math.min(50, Math.max(1, Number(e.target.value) || 1)))
                  }
                  className="h-11 w-full bg-transparent text-center text-sm font-bold text-[#1A2B22] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setGuests((prev) => Math.min(50, prev + 1))}
                  disabled={guests >= 50}
                  aria-label="Tambah jumlah tamu"
                  className="flex h-11 w-11 shrink-0 items-center justify-center text-[#1E4631] transition hover:bg-[#E8F0E7] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="checkin-input"
                className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#1E4631] uppercase"
              >
                <Calendar className="h-3.5 w-3.5 text-[#3B7A57]" />
                Tanggal Check-in
              </label>
              <input
                ref={checkInRef}
                id="checkin-input"
                type="date"
                min={getTodayDateString()}
                value={checkInDate}
                onChange={(e) => {
                  setCheckInDate(e.target.value);
                  if (e.target.value) setDateHint('');
                }}
                className="mt-1.5 w-full rounded-xl border border-[#1E4631]/20 bg-[#F4F8F4] px-4 py-3 text-sm font-medium text-[#1A2B22] focus:border-[#1E4631] focus:outline-none"
              />
              {checkInDate && checkOutDate && (
                <p className="mt-1.5 text-xs text-[#3B7A57]">
                  Jadwal menginap:{' '}
                  <span className="font-semibold">{formatTanggalIndo(checkInDate)}</span> →{' '}
                  <span className="font-semibold">{formatTanggalIndo(checkOutDate)}</span> ({nights}{' '}
                  malam)
                </p>
              )}
              {dateHint && (
                <p className="mt-1.5 text-xs font-medium text-amber-700">{dateHint}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <AvailabilityCalendar
                villaName={selectedVilla.name}
                checkInDate={checkInDate}
                nights={nights}
                bookedDates={bookedDates}
                loading={loadingAvailability}
                onSelectCheckIn={(dateStr) => {
                  setCheckInDate(dateStr);
                  setDateHint('');
                }}
              />
            </div>
          </div>

          {hasDateConflict && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>
                Sebagian atau seluruh tanggal menginap untuk <strong>{selectedVilla.name}</strong>{' '}
                sudah terisi. Silakan pilih tanggal bertanda putih di kalender.
              </span>
            </div>
          )}

          {isOverCapacity && (
            <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
              Catatan: Jumlah tamu ({guests} pax) melebihi kapasitas standar{' '}
              <strong>{selectedVilla.name}</strong> ({selectedVilla.capacity} pax). Anda dapat
              menambahkan <strong>Extra Bed</strong> di bawah atau memilih unit{' '}
              <strong>Anggrek Utama</strong> (15 pax).
            </p>
          )}

          {/* Optional Add-ons */}
          <div className="mt-6 border-t border-[#1E4631]/10 pt-5">
            <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#1E4631] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#D49B4B]" />
              Tambahan Opsional (Add-on)
            </div>
            <div className="mt-3 space-y-2.5">
              {BOOKING_ADDONS.map((addon) => {
                const qty = addonQuantities[addon.id] || 0;
                const isToggle = addon.maxQty === 1;

                return (
                  <div
                    key={addon.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition ${
                      qty > 0
                        ? 'border-[#1E4631]/30 bg-[#E8F0E7]/60'
                        : 'border-[#1E4631]/12 bg-[#F4F8F4]/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1E4631] sm:text-sm">
                        {addon.name}{' '}
                        <span className="font-semibold text-[#3B7A57]">
                          · {formatRupiah(addon.price)}
                          {addon.pricingType === 'per_night' ? '/malam' : '/paket'}
                        </span>
                      </p>
                      <p className="text-[11px] text-[#1A2B22]/70">{addon.description}</p>
                    </div>

                    {isToggle ? (
                      <button
                        type="button"
                        onClick={() => handleAddonQty(addon.id, qty > 0 ? 0 : 1, 1)}
                        className={`shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                          qty > 0
                            ? 'bg-[#1E4631] text-white'
                            : 'border border-[#1E4631]/20 bg-white text-[#1E4631] hover:bg-[#E8F0E7]'
                        }`}
                      >
                        {qty > 0 ? 'Dipilih ✓' : '+ Tambah'}
                      </button>
                    ) : (
                      <div className="flex shrink-0 items-center overflow-hidden rounded-lg border border-[#1E4631]/20 bg-white">
                        <button
                          type="button"
                          onClick={() => handleAddonQty(addon.id, qty - 1, addon.maxQty)}
                          disabled={qty <= 0}
                          aria-label={`Kurangi ${addon.name}`}
                          className="flex h-8 w-8 items-center justify-center text-[#1E4631] transition hover:bg-[#E8F0E7] disabled:opacity-35"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-[#1E4631]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAddonQty(addon.id, qty + 1, addon.maxQty)}
                          disabled={qty >= addon.maxQty}
                          aria-label={`Tambah ${addon.name}`}
                          className="flex h-8 w-8 items-center justify-center text-[#1E4631] transition hover:bg-[#E8F0E7] disabled:opacity-35"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#1E4631] to-[#2B5F43] p-6 text-white lg:col-span-5">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#A8CBB7] uppercase">
              Ringkasan Estimasi
            </p>
            <h3 className="mt-1 font-serif text-2xl font-bold">{selectedVilla.name}</h3>
            <p className="text-xs text-white/75">
              {nights} malam · {guests} tamu · Maks. kapasitas {selectedVilla.capacity} pax
            </p>

            <div className="mt-6 space-y-2.5 border-y border-white/15 py-5 text-sm">
              {pricing.weekdayNights > 0 && (
                <div className="flex justify-between gap-3">
                  <span className="text-white/75">
                    {pricing.weekdayNights} malam Weekday ({formatRupiah(selectedVilla.pricePerNight)})
                  </span>
                  <span className="font-semibold">{formatRupiah(pricing.weekdayTotal)}</span>
                </div>
              )}
              {pricing.weekendNights > 0 && (
                <div className="flex justify-between gap-3">
                  <span className="text-[#E8B86D]">
                    {pricing.weekendNights} malam Weekend ({formatRupiah(selectedVilla.weekendPricePerNight)})
                  </span>
                  <span className="font-semibold text-[#E8B86D]">
                    {formatRupiah(pricing.weekendTotal)}
                  </span>
                </div>
              )}
              {pricing.selectedAddons.map((addon) => (
                <div key={addon.id} className="flex justify-between gap-3 text-xs text-white/85">
                  <span>
                    + {addon.name}
                    {addon.quantity > 1 ? ` (${addon.quantity}x)` : ''}
                    {addon.pricingType === 'per_night' ? ` × ${nights} mlm` : ''}
                  </span>
                  <span className="font-semibold">{formatRupiah(addon.subtotal)}</span>
                </div>
              ))}
              {checkInDate && checkOutDate && (
                <div className="flex justify-between gap-3 pt-1 text-xs">
                  <span className="text-white/75">Jadwal</span>
                  <span className="text-right font-semibold">
                    {formatTanggalIndo(checkInDate)} → {formatTanggalIndo(checkOutDate)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-2 text-base">
                <span className="font-semibold text-[#E8B86D]">Estimasi Total</span>
                <span className="font-serif text-2xl font-bold text-[#E8B86D]">
                  {formatRupiah(pricing.totalCost)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-white/75">
                <span>Estimasi per orang ({effectiveGuests} pax)</span>
                <span className="font-medium text-white">
                  ± {formatRupiah(costPerPerson)} / orang
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              disabled={hasDateConflict}
              onClick={handleOpenBooking}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D49B4B] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#c28a3d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CreditCard className="h-4 w-4" />
              {hasDateConflict ? 'Tanggal Sudah Terisi' : 'Pesan & Bayar Online (DOKU)'}
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <MessageCircle className="h-4 w-4" />
              Tanya Admin via WhatsApp
            </a>

            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1 text-[11px] text-white/75">
              <ShieldCheck className="h-3.5 w-3.5 text-[#A8CBB7]" />
              <span>DOKU:</span>
              {['VA Bank', 'QRIS', 'E-Wallet', 'Kartu'].map((badge) => (
                <span
                  key={badge}
                  className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white/90"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        villa={selectedVilla}
        nights={nights}
        guests={guests}
        checkInDate={checkInDate}
        checkOutDate={checkOutDate}
        weekdayNights={pricing.weekdayNights}
        weekendNights={pricing.weekendNights}
        roomTotal={pricing.roomTotal}
        addonsTotal={pricing.addonsTotal}
        addons={pricing.selectedAddons}
        totalCost={pricing.totalCost}
        onMockCheckoutStart={onMockCheckoutStart}
      />
    </section>
  );
}
