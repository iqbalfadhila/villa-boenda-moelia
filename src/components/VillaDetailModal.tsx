import { useState, useEffect } from 'react';
import {
  X,
  Users,
  BedDouble,
  Bath,
  Clock,
  CheckCircle2,
  Home,
  Camera,
  Sparkles,
  Trees,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { VillaUnit, formatRupiah } from '../config/villaConfig';
import { useModalBehavior } from '../hooks/useModalBehavior';

interface VillaDetailModalProps {
  villa: VillaUnit | null;
  isSelected: boolean;
  onClose: () => void;
  onChoose: (villa: VillaUnit) => void;
}

const GALLERY_TABS = [
  {
    id: 'exterior',
    label: 'Tampak Depan',
    icon: Home,
  },
  {
    id: 'interior',
    label: 'Interior & Kamar',
    icon: Sparkles,
  },
  {
    id: 'view',
    label: 'Teras & View',
    icon: Trees,
  },
] as const;

type GalleryTabId = (typeof GALLERY_TABS)[number]['id'];

function GalleryScene({
  tab,
  villa,
}: {
  tab: GalleryTabId;
  villa: VillaUnit;
}) {
  if (tab === 'exterior') {
    return (
      <svg
        viewBox="0 0 640 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Distant hills */}
        <path
          d="M0 175L120 120L245 155L390 98L520 148L640 112V240H0V175Z"
          fill="#153323"
          fillOpacity="0.35"
        />
        {/* Left & right pine trees */}
        <path d="M58 210L86 118L114 210H58Z" fill="#153323" fillOpacity="0.6" />
        <path d="M98 215L122 142L146 215H98Z" fill="#1E4631" fillOpacity="0.7" />
        <path d="M510 212L542 110L574 212H510Z" fill="#153323" fillOpacity="0.6" />
        <path d="M555 215L582 138L609 215H555Z" fill="#1E4631" fillOpacity="0.7" />
        {/* Wooden Villa Facade */}
        <path d="M235 128L360 68L485 128H235Z" fill="#D49B4B" fillOpacity="0.35" />
        <path
          d="M225 130L360 64L495 130"
          stroke="#F4F8F4"
          strokeOpacity="0.45"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <rect
          x="255"
          y="128"
          width="210"
          height="84"
          rx="4"
          fill="#153323"
          fillOpacity="0.48"
        />
        {/* Warm glowing windows & doorway */}
        <rect x="275" y="148" width="36" height="30" rx="3" fill="#E8B86D" fillOpacity="0.65" />
        <rect x="342" y="148" width="36" height="64" rx="3" fill="#E8B86D" fillOpacity="0.45" />
        <rect x="409" y="148" width="36" height="30" rx="3" fill="#E8B86D" fillOpacity="0.65" />
        {/* Garden lawn & stepping path */}
        <path d="M0 210H640V240H0V210Z" fill="#132E20" fillOpacity="0.65" />
        <ellipse cx="360" cy="226" rx="44" ry="8" fill="#A8CBB7" fillOpacity="0.25" />
      </svg>
    );
  }

  if (tab === 'interior') {
    return (
      <svg
        viewBox="0 0 640 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="lampGlow" cx="50%" cy="28%" r="48%">
            <stop offset="0%" stopColor="#F5CA7B" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#3D2719" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Warm pendant glow */}
        <rect x="0" y="0" width="640" height="240" fill="url(#lampGlow)" />
        {/* Timber wall slats */}
        <path
          d="M120 0V240M200 0V240M280 0V240M440 0V240M520 0V240"
          stroke="#F4F8F4"
          strokeOpacity="0.06"
          strokeWidth="2"
        />
        {/* Hanging pendant lamp */}
        <line x1="360" y1="0" x2="360" y2="52" stroke="#E8B86D" strokeOpacity="0.6" strokeWidth="2" />
        <path d="M338 52H382L394 74H326L338 52Z" fill="#E8B86D" fillOpacity="0.7" />
        {/* Window showing greenery outside */}
        <rect
          x="468"
          y="48"
          width="110"
          height="92"
          rx="6"
          fill="#2E6648"
          fillOpacity="0.55"
          stroke="#F4F8F4"
          strokeOpacity="0.3"
          strokeWidth="3"
        />
        <line x1="523" y1="48" x2="523" y2="140" stroke="#F4F8F4" strokeOpacity="0.25" strokeWidth="2" />
        {/* Bed headboard & mattress */}
        <rect x="230" y="114" width="210" height="44" rx="6" fill="#2A1A10" fillOpacity="0.6" />
        <rect x="252" y="130" width="76" height="24" rx="6" fill="#F4F8F4" fillOpacity="0.55" />
        <rect x="342" y="130" width="76" height="24" rx="6" fill="#F4F8F4" fillOpacity="0.55" />
        <rect x="220" y="152" width="230" height="58" rx="8" fill="#F4F8F4" fillOpacity="0.28" />
        <rect x="220" y="176" width="230" height="34" rx="4" fill="#D49B4B" fillOpacity="0.35" />
        {/* Wooden floor */}
        <rect x="0" y="210" width="640" height="30" fill="#24160D" fillOpacity="0.75" />
        {/* Subtle unit name badge inside interior wall */}
        <rect x="260" y="84" width="150" height="18" rx="4" fill="#F4F8F4" fillOpacity="0.08" />
      </svg>
    );
  }

  // 'view' — Teras & Panorama 3 Gunung
  return (
    <svg
      viewBox="0 0 640 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="pointer-events-none absolute inset-0 h-full w-full"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Morning sun & soft mist halo */}
      <circle cx="485" cy="70" r="32" fill="#E8B86D" fillOpacity="0.45" />
      <circle cx="485" cy="70" r="56" fill="#E8B86D" fillOpacity="0.14" />
      {/* 3 Layered Mountains (Salak, Gede, Pangrango) */}
      <path
        d="M0 160L95 92L195 142L325 64L450 132L565 82L640 120V240H0V160Z"
        fill="#1E4631"
        fillOpacity="0.42"
      />
      <path
        d="M0 182L135 118L265 162L405 104L530 156L640 125V240H0V182Z"
        fill="#153323"
        fillOpacity="0.58"
      />
      {/* Morning mist ribbon */}
      <ellipse cx="290" cy="148" rx="165" ry="12" fill="#F4F8F4" fillOpacity="0.16" />
      <ellipse cx="470" cy="164" rx="130" ry="10" fill="#F4F8F4" fillOpacity="0.12" />
      {/* Foreground Wooden Terrace Deck & Railing */}
      <line x1="0" y1="186" x2="640" y2="186" stroke="#E8B86D" strokeOpacity="0.5" strokeWidth="4" />
      <path
        d="M80 186V220M160 186V220M240 186V220M320 186V220M400 186V220M480 186V220M560 186V220"
        stroke="#E8B86D"
        strokeOpacity="0.35"
        strokeWidth="3"
      />
      <rect x="0" y="216" width="640" height="24" fill="#132E20" fillOpacity="0.8" />
      {/* Lounge table silhouette on terrace */}
      <ellipse cx="470" cy="204" rx="22" ry="5" fill="#F4F8F4" fillOpacity="0.35" />
      <line x1="470" y1="204" x2="470" y2="220" stroke="#F4F8F4" strokeOpacity="0.35" strokeWidth="3" />
      <text x="20" y="232" fill="#FFFFFF" fillOpacity="0.0" fontSize="10">
        {villa.name}
      </text>
    </svg>
  );
}

export function VillaDetailModal({
  villa,
  isSelected,
  onClose,
  onChoose,
}: VillaDetailModalProps) {
  const [activeTab, setActiveTab] = useState<GalleryTabId>('exterior');

  useModalBehavior(Boolean(villa), onClose);

  useEffect(() => {
    setActiveTab('exterior');
  }, [villa?.id]);

  if (!villa) return null;

  const activeIndex = GALLERY_TABS.findIndex((t) => t.id === activeTab);
  const currentTab = GALLERY_TABS[activeIndex] ?? GALLERY_TABS[0];
  const TabIcon = currentTab.icon;
  const perPaxEstimate = Math.round(villa.pricePerNight / villa.capacity);
  const customPhotoUrl = villa.gallery?.[activeTab];

  const handleCycleTab = (direction: -1 | 1) => {
    const nextIndex = (activeIndex + direction + GALLERY_TABS.length) % GALLERY_TABS.length;
    setActiveTab(GALLERY_TABS[nextIndex].id);
  };

  const viewDetails: Record<
    GalleryTabId,
    {
      gradient: string;
      caption: string;
      chips: string[];
    }
  > = {
    exterior: {
      gradient: `linear-gradient(135deg, ${villa.accentColor} 0%, #2E6648 55%, #3B7A57 100%)`,
      caption: `Fasad kayu alami ${villa.name} dikelilingi taman hijau Megamendung.`,
      chips: [villa.badge, `Maks. ${villa.capacity} Pax`],
    },
    interior: {
      gradient: 'linear-gradient(135deg, #3D2719 0%, #68442B 55%, #9B6A3B 100%)',
      caption: `Interior kayu hangat dengan konfigurasi ${villa.bedType}.`,
      chips: [
        `${villa.bedrooms} Kamar Tidur`,
        villa.bedType,
        `${villa.bathrooms} KM Water Heater`,
      ],
    },
    view: {
      gradient: 'linear-gradient(135deg, #173F3E 0%, #2A6763 55%, #5A9A8A 100%)',
      caption:
        'Teras santai menghadap udara sejuk dan lanskap Gunung Salak, Gunung Gede, & Gunung Pangrango.',
      chips: ['Panorama 3 Gunung', 'Udara Sejuk Puncak', `Check-in ${villa.checkInTime}`],
    },
  };

  const activeView = viewDetails[activeTab];

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#153323]/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="villa-detail-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#1E4631]/15 bg-white shadow-2xl">
        {/* Visual Gallery Preview Header */}
        <div
          className="relative flex min-h-[230px] flex-col justify-between overflow-hidden p-6 text-white transition-all duration-300"
          style={{ background: activeView.gradient }}
        >
          {customPhotoUrl ? (
            <>
              <img
                src={customPhotoUrl}
                alt={`${villa.name} — ${currentTab.label}`}
                className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#153323]/85 via-[#153323]/35 to-[#153323]/55" />
            </>
          ) : (
            <GalleryScene tab={activeTab} villa={villa} />
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail unit"
            className="absolute top-4 right-4 z-10 rounded-full bg-black/25 p-2 text-white backdrop-blur-sm transition hover:bg-black/40"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="relative z-10 flex flex-wrap items-center gap-2 pr-12">
            {activeView.chips.map((chip, idx) => (
              <span
                key={chip}
                className={
                  idx === 0
                    ? 'rounded-full bg-[#F4F8F4] px-3 py-1 text-xs font-bold text-[#1E4631] shadow-sm'
                    : 'rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm'
                }
              >
                {chip}
              </span>
            ))}
          </div>

          <div className="relative z-10 mt-8 flex items-end justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-white/85 uppercase">
                <Camera className="h-3.5 w-3.5" />
                {customPhotoUrl ? 'Foto Unit' : 'Pratinjau Suasana'} · {currentTab.label}
              </div>
              <h3
                id="villa-detail-title"
                className="mt-1 font-serif text-3xl font-bold text-white"
              >
                {villa.name}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-white/90">
                {activeView.caption}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <TabIcon className="mr-1 hidden h-8 w-8 text-white/35 sm:block" />
              <button
                type="button"
                onClick={() => handleCycleTab(-1)}
                aria-label="Lihat gambar sebelumnya"
                className="rounded-full bg-black/25 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/45"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
                {activeIndex + 1} / {GALLERY_TABS.length}
              </span>
              <button
                type="button"
                onClick={() => handleCycleTab(1)}
                aria-label="Lihat gambar berikutnya"
                className="rounded-full bg-black/25 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/45"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Gallery Tabs */}
        <div className="border-b border-[#1E4631]/10 bg-[#F4F8F4] px-6 py-3">
          <div className="flex flex-wrap gap-2">
            {GALLERY_TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeTab === tab.id
                      ? 'bg-[#1E4631] text-white shadow-sm'
                      : 'bg-white text-[#1A2B22]/75 hover:bg-[#E8F0E7] hover:text-[#1E4631]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body Details */}
        <div className="space-y-5 p-6">
          <p className="text-sm leading-relaxed text-[#1A2B22]/85">{villa.description}</p>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#1E4631]/10 bg-[#F4F8F4] p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#3B7A57] uppercase">
                <Users className="h-3.5 w-3.5" />
                Kapasitas
              </div>
              <p className="mt-1 text-sm font-bold text-[#1E4631]">{villa.capacity} Orang</p>
            </div>
            <div className="rounded-2xl border border-[#1E4631]/10 bg-[#F4F8F4] p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#3B7A57] uppercase">
                <BedDouble className="h-3.5 w-3.5" />
                Kamar Tidur
              </div>
              <p className="mt-1 text-sm font-bold text-[#1E4631]">{villa.bedrooms} Kamar</p>
            </div>
            <div className="rounded-2xl border border-[#1E4631]/10 bg-[#F4F8F4] p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#3B7A57] uppercase">
                <Bath className="h-3.5 w-3.5" />
                Kamar Mandi
              </div>
              <p className="mt-1 text-sm font-bold text-[#1E4631]">
                {villa.bathrooms} (Water Heater)
              </p>
            </div>
            <div className="rounded-2xl border border-[#1E4631]/10 bg-[#F4F8F4] p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#3B7A57] uppercase">
                <Clock className="h-3.5 w-3.5" />
                Check-in / Out
              </div>
              <p className="mt-1 text-xs font-bold text-[#1E4631]">
                {villa.checkInTime} / {villa.checkOutTime}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#1E4631]/10 bg-[#F4F8F4]/60 px-4 py-3 text-xs text-[#1A2B22]/80">
            <span className="font-semibold text-[#1E4631]">Konfigurasi Tempat Tidur: </span>
            {villa.bedType}
          </div>

          {/* Unit Facilities */}
          <div>
            <h4 className="text-xs font-semibold tracking-wider text-[#3B7A57] uppercase">
              Fasilitas di Dalam Unit
            </h4>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {villa.unitFacilities.map((facility) => (
                <li
                  key={facility}
                  className="flex items-center gap-2 text-xs font-medium text-[#1A2B22]/85"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#3B7A57]" />
                  {facility}
                </li>
              ))}
            </ul>
          </div>

          {/* Footer Price & CTA */}
          <div className="flex flex-col justify-between gap-4 border-t border-[#1E4631]/10 pt-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-serif text-2xl font-bold text-[#1E4631]">
                {formatRupiah(villa.pricePerNight)}
                <span className="font-sans text-xs font-normal text-[#1A2B22]/65"> / malam (Weekday)</span>
              </p>
              <p className="text-xs text-[#1A2B22]/70">
                Weekend (Jum–Sab):{' '}
                <span className="font-semibold text-[#9C6B23]">
                  {formatRupiah(villa.weekendPricePerNight)}
                </span>{' '}
                · ± {formatRupiah(perPaxEstimate)} / orang
              </p>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#1E4631]/20 px-4 py-2.5 text-sm font-semibold text-[#1A2B22]/75 transition hover:bg-[#F4F8F4]"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  onChoose(villa);
                  onClose();
                }}
                className={`rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm transition ${
                  isSelected
                    ? 'bg-[#D49B4B] hover:bg-[#c28a3d]'
                    : 'bg-[#1E4631] hover:bg-[#3B7A57]'
                }`}
              >
                Pilih & Hitung Biaya Unit Ini
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
