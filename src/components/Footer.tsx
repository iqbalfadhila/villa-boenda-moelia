import { Mountain } from 'lucide-react';
import { VILLA_CONFIG } from '../config/villaConfig';

interface FooterProps {
  onOpenOrderLookup: () => void;
}

export function Footer({ onOpenOrderLookup }: FooterProps) {
  return (
    <footer className="border-t border-[#1E4631]/10 bg-[#153323] pt-10 pb-24 text-white sm:py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1E4631] text-[#A8CBB7]">
            <Mountain className="h-5 w-5" />
          </span>
          <div>
            <p className="font-serif text-lg font-bold text-white">
              {VILLA_CONFIG.brandName}
            </p>
            <p className="font-serif text-xs italic text-[#E8B86D]">
              &ldquo;{VILLA_CONFIG.tagline}&rdquo;
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-white/75">
          <a href="#daftar-villa" className="hover:text-white">
            Daftar Villa
          </a>
          <a href="#kalkulator" className="hover:text-white">
            Kalkulator Biaya
          </a>
          <a
            href={VILLA_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white"
          >
            Instagram
          </a>
          <a
            href={VILLA_CONFIG.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white"
          >
            TikTok
          </a>
          <a href="#kalkulator" className="hover:text-white">
            Pesan Langsung
          </a>
          <button
            type="button"
            onClick={onOpenOrderLookup}
            className="hover:text-white"
          >
            Cek Pesanan
          </button>
        </div>
      </div>
    </footer>
  );
}
