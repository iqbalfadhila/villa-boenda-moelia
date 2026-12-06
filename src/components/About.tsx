import { TreePine, Users, Wallet, MountainSnow } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: MountainSnow,
    title: 'Panorama 3 Gunung',
    description:
      'Lanskap terbuka menghadap langsung ke pemandangan Gunung Salak, Gunung Gede, dan Gunung Pangrango.',
  },
  {
    icon: TreePine,
    title: 'Konsep Villa Kayu Asri',
    description:
      'Berdiri di atas lahan luas ± 7.650 m² yang rindang, sejuk, dan jauh dari hiruk pikuk kota.',
  },
  {
    icon: Users,
    title: 'Pasangan hingga Rombongan',
    description:
      'Tersedia unit intim berkapasitas 3–4 orang hingga Anggrek Utama untuk 15 orang.',
  },
  {
    icon: Wallet,
    title: 'Harga Ramah di Kantong',
    description:
      'Tarif ekonomis mulai Rp 650.000/malam — pilihan favorit untuk staycation dan healing di Puncak.',
  },
];

export function About() {
  return (
    <section id="tentang" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold tracking-widest text-[#3B7A57] uppercase">
          Tentang BOENDA MOELIA RESORT
        </p>
        <h2 className="mt-2 font-serif text-3xl font-bold text-[#1E4631] sm:text-4xl">
          Ketenangan Alam Pegunungan untuk Setiap Momen
        </h2>
        <p className="mt-3 text-base text-[#1A2B22]/75">
          Berlokasi strategis di Megamendung, Cipayung, Puncak, BOENDA MOELIA RESORT
          menghadirkan penginapan bernuansa kayu yang hangat dan ramah keluarga.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-[#1E4631]/12 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F0E7] text-[#1E4631]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-semibold text-[#1E4631]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#1A2B22]/75">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
