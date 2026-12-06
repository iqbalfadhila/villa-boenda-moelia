import { useEffect, useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import { VILLAS, formatRupiah } from '../config/villaConfig';
import { useAnyModalOpen } from '../hooks/useModalBehavior';

interface MobileStickyBarProps {
  selectedVillaId: string;
}

export function MobileStickyBar({ selectedVillaId }: MobileStickyBarProps) {
  const anyModalOpen = useAnyModalOpen();
  const [hasScrolledPastHero, setHasScrolledPastHero] = useState(false);
  const [isCalculatorVisible, setIsCalculatorVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setHasScrolledPastHero(window.scrollY > 360);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const calcEl = document.getElementById('kalkulator');
    if (!calcEl || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsCalculatorVisible(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.12 }
    );
    observer.observe(calcEl);
    return () => observer.disconnect();
  }, []);

  if (anyModalOpen || !hasScrolledPastHero || isCalculatorVisible) {
    return null;
  }

  const selectedVilla = VILLAS.find((v) => v.id === selectedVillaId) ?? VILLAS[0];

  const handleGoToCalculator = () => {
    const calcEl = document.getElementById('kalkulator');
    if (calcEl) {
      calcEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#1E4631]/15 bg-white/95 px-4 py-3 shadow-[0_-4px_20px_rgba(21,51,35,0.08)] backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-semibold text-[#3B7A57] uppercase">
            Unit Pilihan: {selectedVilla.name}
          </p>
          <p className="font-serif text-base font-bold text-[#1E4631]">
            {formatRupiah(selectedVilla.pricePerNight)}
            <span className="font-sans text-[11px] font-normal text-[#1A2B22]/65"> / malam</span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoToCalculator}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#D49B4B] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#c28a3d]"
        >
          <CalendarCheck className="h-4 w-4" />
          Pesan Sekarang
        </button>
      </div>
    </div>
  );
}
