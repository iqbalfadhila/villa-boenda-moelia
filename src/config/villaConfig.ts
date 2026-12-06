export interface VillaUnit {
  id: string;
  name: string;
  pricePerNight: number;
  capacity: number;
  category: 'small' | 'large';
  badge: string;
  description: string;
  highlights: string[];
  accentColor: string;
}

export const VILLA_CONFIG = {
  brandName: 'Villa Boenda Moelia',
  shortName: 'BM Villa Megamendung',
  tagline: 'Stay Comfortable, Memories Unforgettable',
  address: 'Jl. Al Barokah, Megamendung, Cipayung, Puncak, Kab. Bogor, Jawa Barat 16770',
  coordinates: {
    lat: -6.642276,
    lng: 106.927628,
  },
  // Placeholder kontak & platform booking — silakan ganti dengan nomor/tautan resmi terbaru
  whatsappNumber: '6281200000000',
  whatsappDisplay: '+62 812-0000-0000 (Placeholder)',
  instagramHandle: '@boenda_moelia',
  instagramUrl: 'https://www.instagram.com/boenda_moelia/',
  googleMapsUrl:
    'https://www.google.com/maps/place/Villa+Boenda+Moelia/@-6.642276,106.927628,17z',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=-6.642276,106.927628&hl=id&z=16&output=embed',
} as const;

export const VILLAS: VillaUnit[] = [
  {
    id: 'anggrek-utama',
    name: 'Anggrek Utama',
    pricePerNight: 2400000,
    capacity: 15,
    category: 'large',
    badge: 'Rombongan / Keluarga Besar',
    description:
      'Unit terluas dengan ruang berkumpul lega berinterior kayu hangat, ideal untuk acara keluarga besar atau gathering.',
    highlights: ['Kapasitas 15 Pax', 'Ruang Keluarga Luas', 'Cocok untuk Gathering'],
    accentColor: '#1E4631',
  },
  {
    id: 'anggrek-1',
    name: 'Anggrek 1',
    pricePerNight: 800000,
    capacity: 4,
    category: 'small',
    badge: 'Keluarga Kecil',
    description:
      'Unit nyaman dengan area duduk dan dapur mini, cocok untuk keluarga kecil yang menginginkan suasana tenang.',
    highlights: ['Kapasitas 4 Pax', 'Area Santai', 'Suasana Asri'],
    accentColor: '#2E6648',
  },
  {
    id: 'anggrek-2',
    name: 'Anggrek 2',
    pricePerNight: 650000,
    capacity: 4,
    category: 'small',
    badge: 'Paling Ekonomis',
    description:
      'Pilihan paling hemat untuk 4 orang dengan akses mudah ke taman dan fasilitas umum villa.',
    highlights: ['Kapasitas 4 Pax', 'Harga Terjangkau', 'Akses Taman'],
    accentColor: '#3B7A57',
  },
  {
    id: 'anggrek-3',
    name: 'Anggrek 3',
    pricePerNight: 1100000,
    capacity: 4,
    category: 'small',
    badge: 'Modern Wood',
    description:
      'Interior kayu modern dengan pencahayaan hangat yang menghadirkan kenyamanan ekstra selama beristirahat.',
    highlights: ['Kapasitas 4 Pax', 'Interior Hangat', 'View Pegunungan'],
    accentColor: '#24543B',
  },
  {
    id: 'teratai',
    name: 'Teratai',
    pricePerNight: 850000,
    capacity: 4,
    category: 'small',
    badge: 'Villa Kayu Klasik',
    description:
      'Bangunan kayu tersendiri bernuansa tradisional Puncak dengan teras santai menghadap area hijau.',
    highlights: ['Kapasitas 4 Pax', 'Bangunan Terpisah', 'Teras Pribadi'],
    accentColor: '#6A4C3B',
  },
  {
    id: 'soka-1',
    name: 'Soka 1',
    pricePerNight: 750000,
    capacity: 4,
    category: 'small',
    badge: 'Ramah Keluarga',
    description:
      'Unit 2 kamar bersebelahan dengan taman rindang, memberikan privasi dan kenyamanan untuk liburan akhir pekan.',
    highlights: ['Kapasitas 4 Pax', 'Dekat Taman', 'Udara Sejuk'],
    accentColor: '#2F6349',
  },
  {
    id: 'mawar',
    name: 'Mawar',
    pricePerNight: 750000,
    capacity: 4,
    category: 'small',
    badge: 'Bernuansa Kayu',
    description:
      'Kamar luas beratap kayu alami dengan suasana hangat dan nyaman untuk beristirahat bersama keluarga.',
    highlights: ['Kapasitas 4 Pax', 'Atap Kayu Alami', 'Tenang & Nyaman'],
    accentColor: '#4D6B43',
  },
  {
    id: 'magnolia',
    name: 'Magnolia',
    pricePerNight: 800000,
    capacity: 3,
    category: 'small',
    badge: 'Kabin Studio',
    description:
      'Kabin kayu berdinding panel alami yang intim dan estetik, pas untuk pasangan atau keluarga kecil.',
    highlights: ['Kapasitas 3 Pax', 'Desain Kabin Kayu', 'Estetik & Cozy'],
    accentColor: '#78583B',
  },
];

export const FACILITIES = [
  {
    title: 'Kolam Renang',
    description: 'Area berenang segar dengan udara pegunungan yang sejuk.',
    icon: 'waves',
  },
  {
    title: 'Area Bermain Anak',
    description: 'Playground ramah anak di ruang terbuka yang aman dan luas.',
    icon: 'trees',
  },
  {
    title: 'Halaman & Taman Luas',
    description: 'Berdiri di atas lahan ~7.650 m² yang rindang dan asri.',
    icon: 'sparkles',
  },
  {
    title: 'Perlengkapan Barbecue',
    description: 'Tersedia fasilitas BBQ untuk momen malam kebersamaan.',
    icon: 'flame',
  },
  {
    title: 'Opsi Catering Prasmanan',
    description: 'Layanan pemesanan makanan/prasmanan untuk rombongan.',
    icon: 'utensils',
  },
  {
    title: 'Parkir Luas & Wi-Fi',
    description: 'Area parkir memadai serta akses Wi-Fi gratis di area publik.',
    icon: 'wifi',
  },
] as const;

export const NEARBY_ATTRACTIONS = [
  { name: 'Cimory Dairyland & Riverside', distance: '± 10–15 menit' },
  { name: 'Taman Wisata Matahari', distance: '± 10 menit' },
  { name: 'The Ranch Cisarua', distance: '± 15 menit' },
  { name: "Nicole's River Park", distance: '± 15 menit' },
] as const;

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${VILLA_CONFIG.whatsappNumber}?text=${encoded}`;
}
