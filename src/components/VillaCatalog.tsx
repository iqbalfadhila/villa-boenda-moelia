import { useState } from 'react';
import { Users, CheckCircle2, Home, Leaf, Eye, Star } from 'lucide-react';
import { VILLAS, VillaUnit, formatRupiah } from '../config/villaConfig';
import { VillaDetailModal } from './VillaDetailModal';

interface VillaCatalogProps {
  selectedVillaId: string;
  onSelectVilla: (villaId: string) => void;
}

type FilterType = 'all' | 'small' | 'large';

export function VillaCatalog({ selectedVillaId, onSelectVilla }: VillaCatalogProps) {
  const [filter, setFilter] = useState<FilterType>('all');
  const [detailVilla, setDetailVilla] = useState<VillaUnit | null>(null);

  const filteredVillas = VILLAS.filter((villa) => {
    if (filter === 'all') return true;
    return villa.category === filter;
  });

  const handleChooseVilla = (villa: VillaUnit) => {
    onSelectVilla(villa.id);
    const calcEl = document.getElementById('kalkulator');
    if (calcEl) {
      calcEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="daftar-villa" className="bg-[#E8F0E7]/75 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest text-[#3B7A57] uppercase">
              <Leaf className="h-3.5 w-3.5" />
              Daftar Harga & Pilihan Unit
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#1E4631] sm:text-4xl">
              Daftar Unit BOENDA MOELIA RESORT
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#1A2B22]/75 sm:text-base">
              Pilih unit sesuai jumlah rombongan Anda. Klik &ldquo;Pilih Unit Ini&rdquo;
              untuk langsung menghitung estimasi biaya menginap.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-1.5 rounded-2xl border border-[#1E4631]/12 bg-white/95 p-1.5 shadow-sm sm:inline-flex sm:w-fit sm:flex-nowrap sm:items-center sm:rounded-full">
            {[
              { id: 'all', label: 'Semua Unit (8)' },
              { id: 'small', label: 'Keluarga / Pasangan (3–4 Pax)' },
              { id: 'large', label: 'Rombongan (15 Pax)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as FilterType)}
                className={`whitespace-nowrap rounded-xl px-4 py-2 text-center text-xs font-semibold transition sm:rounded-full sm:text-sm ${
                  filter === tab.id
                    ? 'bg-[#1E4631] text-white shadow-sm'
                    : 'text-[#1A2B22]/75 hover:bg-[#F4F8F4] hover:text-[#1E4631]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between text-xs text-[#1A2B22]/70">
          <span>
            Menampilkan <strong className="text-[#1E4631]">{filteredVillas.length}</strong> dari{' '}
            {VILLAS.length} unit tersedia
          </span>
        </div>

        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredVillas.map((villa) => {
            const isSelected = villa.id === selectedVillaId;
            const perPaxEstimate = Math.round(villa.pricePerNight / villa.capacity);

            return (
              <article
                key={villa.id}
                className={`flex h-full flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
                  isSelected
                    ? 'border-[#1E4631] ring-2 ring-[#1E4631]/20'
                    : 'border-[#1E4631]/12'
                }`}
              >
                {/* Visual header placeholder */}
                <button
                  type="button"
                  onClick={() => setDetailVilla(villa)}
                  className="group relative flex h-40 w-full flex-col justify-between overflow-hidden p-4 text-left text-white"
                  style={{
                    background: `linear-gradient(135deg, ${villa.accentColor} 0%, #3B7A57 100%)`,
                  }}
                >
                  <svg
                    viewBox="0 0 320 120"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full opacity-15"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M0 95L60 52L118 82L185 35L250 75L320 42V120H0V95Z"
                      fill="currentColor"
                    />
                  </svg>

                  <div className="relative flex w-full items-center justify-between gap-2">
                    <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm">
                      {villa.badge}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F4F8F4] px-2.5 py-1 text-[11px] font-bold text-[#1E4631] shadow-sm">
                      <Users className="h-3 w-3 text-[#3B7A57]" />
                      {villa.capacity} Pax
                    </span>
                  </div>

                  <div className="relative flex w-full items-end justify-between">
                    <div>
                      <p className="text-[10px] tracking-wider text-white/75 uppercase transition group-hover:text-white">
                        Klik untuk detail unit
                      </p>
                      <h3 className="font-serif text-xl font-bold text-white">
                        {villa.name}
                      </h3>
                    </div>
                    <Home className="h-7 w-7 text-white/30 transition group-hover:scale-110 group-hover:text-white/50" />
                  </div>
                </button>

                <div className="flex flex-1 flex-col p-5">
                  <div>
                    {villa.featuredLabel && (
                      <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#D49B4B]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#9C6B23]">
                        <Star className="h-3 w-3 fill-current text-[#D49B4B]" />
                        {villa.featuredLabel}
                      </span>
                    )}
                    <p className="font-serif text-2xl font-bold text-[#1E4631]">
                      {formatRupiah(villa.pricePerNight)}
                    </p>
                    <p className="text-xs text-[#1A2B22]/65">
                      Weekday · Weekend{' '}
                      <span className="font-semibold text-[#9C6B23]">
                        {formatRupiah(villa.weekendPricePerNight)}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#1A2B22]/60">
                      ± {formatRupiah(perPaxEstimate)} / orang jika penuh
                    </p>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#1A2B22]/80">
                    {villa.description}
                  </p>

                  <div className="mt-auto pt-4">
                    <ul className="space-y-1.5 border-t border-[#1E4631]/10 pt-4">
                      {villa.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2 text-xs font-medium text-[#1A2B22]/80"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#3B7A57]" />
                          {item}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailVilla(villa)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#1E4631]/20 px-3 py-2.5 text-sm font-semibold text-[#1E4631] transition hover:bg-[#F4F8F4]"
                      >
                        <Eye className="h-4 w-4" />
                        Detail
                      </button>
                      <button
                        type="button"
                        onClick={() => handleChooseVilla(villa)}
                        className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                          isSelected
                            ? 'bg-[#D49B4B] text-white shadow-sm hover:bg-[#c28a3d]'
                            : 'bg-[#1E4631] text-white hover:bg-[#3B7A57]'
                        }`}
                      >
                        {isSelected ? 'Terpilih' : 'Pilih Unit Ini'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-6 text-center text-xs text-[#1A2B22]/65">
          * Tarif di atas mengacu pada daftar harga BOENDA MOELIA RESORT. Harga dapat berbeda saat
          akhir pekan (weekend) atau musim liburan — mohon konfirmasi ketersediaan sebelum memesan.
        </p>
      </div>

      <VillaDetailModal
        villa={detailVilla}
        isSelected={detailVilla?.id === selectedVillaId}
        onClose={() => setDetailVilla(null)}
        onChoose={handleChooseVilla}
      />
    </section>
  );
}
