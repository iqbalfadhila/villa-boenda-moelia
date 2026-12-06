import { useState } from 'react';
import { Menu, X, Mountain, Search } from 'lucide-react';
import { VILLA_CONFIG } from '../config/villaConfig';

interface NavbarProps {
  onOpenOrderLookup: () => void;
}

const NAV_LINKS = [
  { label: 'Tentang', href: '#tentang' },
  { label: 'Daftar Villa', href: '#daftar-villa' },
  { label: 'Kalkulator', href: '#kalkulator' },
  { label: 'Fasilitas', href: '#fasilitas' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Lokasi', href: '#lokasi' },
];

export function Navbar({ onOpenOrderLookup }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#1E4631]/10 bg-[#F4F8F4]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <a href="#" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1E4631] text-[#A8CBB7] shadow-sm">
            <Mountain className="h-5 w-5" />
          </span>
          <div>
            <p className="font-serif text-lg font-bold leading-tight text-[#1E4631]">
              {VILLA_CONFIG.brandName}
            </p>
            <p className="text-[11px] font-medium tracking-wider text-[#3B7A57] uppercase">
              Megamendung · Puncak
            </p>
          </div>
        </a>

        <nav className="hidden items-center gap-5 lg:flex xl:gap-6">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-sm font-medium text-[#1A2B22]/80 transition-colors hover:text-[#1E4631]"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenOrderLookup}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#1E4631]/20 bg-white px-4 py-2 text-sm font-semibold text-[#1E4631] transition hover:bg-[#E8F0E7]"
          >
            <Search className="h-3.5 w-3.5 text-[#3B7A57]" />
            Cek Pesanan
          </button>
          <a
            href="#kalkulator"
            className="whitespace-nowrap rounded-full bg-[#1E4631] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3B7A57]"
          >
            Pesan Sekarang
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Buka menu navigasi"
          className="rounded-lg p-2 text-[#1E4631] hover:bg-[#1E4631]/10 lg:hidden"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {isOpen && (
        <div className="border-t border-[#1E4631]/10 bg-[#F4F8F4] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#1A2B22] hover:bg-[#1E4631]/5"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenOrderLookup();
              }}
              className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#1E4631]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#1E4631]"
            >
              <Search className="h-4 w-4 text-[#3B7A57]" />
              Cek Pesanan
            </button>
            <a
              href="#kalkulator"
              onClick={() => setIsOpen(false)}
              className="rounded-full bg-[#1E4631] px-5 py-2.5 text-center text-sm font-semibold text-white"
            >
              Pesan Sekarang
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
