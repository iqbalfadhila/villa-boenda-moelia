import { Waves, Trees, Sparkles, Flame, Utensils, Wifi, MapPin, ExternalLink } from 'lucide-react';
import { FACILITIES, NEARBY_ATTRACTIONS } from '../config/villaConfig';

const ICON_MAP = {
  waves: Waves,
  trees: Trees,
  sparkles: Sparkles,
  flame: Flame,
  utensils: Utensils,
  wifi: Wifi,
};

export function Facilities() {
  return (
    <section id="fasilitas" className="bg-gradient-to-b from-[#1E4631] to-[#173826] py-16 text-white sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-widest text-[#A8CBB7] uppercase">
              Fasilitas Resort
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
              Lengkap untuk Liburan Keluarga & Gathering
            </h2>
            <p className="mt-3 text-sm text-white/80 sm:text-base">
              Nikmati berbagai fasilitas penunjang yang dirancang untuk kenyamanan seluruh anggota
              keluarga selama menginap di Puncak.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {FACILITIES.map((item) => {
                const Icon = ICON_MAP[item.icon];
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm transition hover:bg-white/10"
                  >
                    <Icon className="h-5 w-5 text-[#E8B86D]" />
                    <h3 className="mt-3 font-serif text-lg font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-white/75">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-5">
            <div className="rounded-3xl border border-[#A8CBB7]/25 bg-[#132E20] p-7 shadow-lg">
              <p className="text-xs font-semibold tracking-widest text-[#A8CBB7] uppercase">
                Akses Strategis
              </p>
              <h3 className="mt-2 font-serif text-2xl font-bold text-white">
                Dekat Destinasi Wisata Populer Puncak
              </h3>
              <p className="mt-2 text-sm text-white/75">
                Lokasi di kawasan Megamendung memudahkan Anda menjangkau berbagai tempat wisata
                keluarga favorit:
              </p>

              <ul className="mt-6 space-y-3">
                {NEARBY_ATTRACTIONS.map((place) => {
                  const content = (
                    <>
                      <span className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E8B86D]" />
                        <span>
                          <span className="block font-medium text-white">{place.name}</span>
                          {place.note && (
                            <span className="mt-0.5 block text-[11px] text-white/65">
                              {place.note}
                            </span>
                          )}
                        </span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#A8CBB7]">
                        {place.distance}
                        {place.mapUrl && <ExternalLink className="h-3.5 w-3.5 text-[#E8B86D]" />}
                      </span>
                    </>
                  );

                  return (
                    <li key={place.name}>
                      {place.mapUrl ? (
                        <a
                          href={place.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm transition hover:bg-white/10"
                        >
                          {content}
                        </a>
                      ) : (
                        <div className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm">
                          {content}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
