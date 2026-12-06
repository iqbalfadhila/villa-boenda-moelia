import { ArrowDownRight, MapPin, Star, CalendarCheck } from 'lucide-react';
import { VILLA_CONFIG } from '../config/villaConfig';

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#1B422D] via-[#225238] to-[#2F6A4A] text-white">
      {/* Subtle mountain & foliage decorative background */}
      <div className="pointer-events-none absolute inset-0 opacity-25">
        <svg
          viewBox="0 0 1440 520"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full object-cover"
          preserveAspectRatio="none"
        >
          <path
            d="M0 380L190 240L360 320L580 170L790 290L1020 140L1240 270L1440 190V520H0V380Z"
            fill="#3B7A57"
          />
          <path
            d="M0 440L240 310L470 390L720 260L960 370L1190 250L1440 340V520H0V440Z"
            fill="#153323"
          />
        </svg>
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-12 md:py-24">
        <div className="md:col-span-7">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#A8CBB7]/40 bg-white/10 px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#F4F8F4] backdrop-blur-sm">
            <MapPin className="h-3.5 w-3.5 text-[#E8B86D]" />
            Megamendung, Puncak · Kab. Bogor
          </div>

          <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            {VILLA_CONFIG.brandName}
          </h1>
          <p className="mt-3 font-serif text-lg italic text-[#E8B86D] sm:text-xl">
            &ldquo;{VILLA_CONFIG.tagline}&rdquo;
          </p>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
            Kompleks villa kayu bernuansa alam di dataran tinggi Megamendung. Nikmati udara
            sejuk pegunungan dengan pemandangan langsung ke arah Gunung Salak, Gunung Gede, dan
            Gunung Pangrango — nyaman untuk liburan keluarga maupun rombongan.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#daftar-villa"
              className="inline-flex items-center gap-2 rounded-full bg-[#D49B4B] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#c28a3d]"
            >
              Lihat Daftar & Harga Villa
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <a
              href="#kalkulator"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              Pesan Langsung di Website
              <CalendarCheck className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="md:col-span-5">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-6 shadow-lg backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <div>
                <p className="text-xs font-medium tracking-wider text-[#A8CBB7] uppercase">
                  Info Cepat
                </p>
                <p className="font-serif text-xl font-semibold text-white">
                  {VILLA_CONFIG.shortName}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#A8CBB7]/20 px-3 py-1 text-xs font-semibold text-[#E8F0E7]">
                <Star className="h-3.5 w-3.5 fill-current text-[#E8B86D]" />
                Family Friendly
              </span>
            </div>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-white/75">Pilihan Unit</dt>
                <dd className="font-semibold text-white">8 Tipe Villa (3–15 Pax)</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-white/75">Tarif Mulai Dari</dt>
                <dd className="font-semibold text-[#E8B86D]">Rp 650.000 / malam</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-white/75">Luas Area</dt>
                <dd className="font-semibold text-white">± 7.650 m² Area Hijau</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-white/75">Instagram Resmi</dt>
                <dd>
                  <a
                    href={VILLA_CONFIG.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#E8B86D] underline decoration-[#E8B86D]/50 underline-offset-4 hover:text-white"
                  >
                    {VILLA_CONFIG.instagramHandle}
                  </a>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-white/75">TikTok Resmi</dt>
                <dd>
                  <a
                    href={VILLA_CONFIG.tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#E8B86D] underline decoration-[#E8B86D]/50 underline-offset-4 hover:text-white"
                  >
                    {VILLA_CONFIG.tiktokHandle}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
