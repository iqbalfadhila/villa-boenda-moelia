export interface VillaUnit {
    id: string;
    name: string;
    pricePerNight: number;
    weekendPricePerNight: number;
    capacity: number;
    category: "small" | "large";
    badge: string;
    description: string;
    highlights: string[];
    accentColor: string;
    bedrooms: number;
    bathrooms: number;
    bedType: string;
    unitFacilities: string[];
    checkInTime: string;
    checkOutTime: string;
    featuredLabel?: string;
    gallery?: {
        exterior?: string;
        interior?: string;
        view?: string;
    };
}

export interface TestimonialItem {
    name: string;
    role: string;
    villaName: string;
    rating: number;
    quote: string;
}

export interface AddonItem {
    id: string;
    name: string;
    description: string;
    price: number;
    pricingType: "per_night" | "per_stay";
    maxQty: number;
}

export interface SelectedAddon {
    id: string;
    name: string;
    price: number;
    pricingType: "per_night" | "per_stay";
    quantity: number;
    subtotal: number;
}

export interface NearbyAttraction {
    name: string;
    distance: string;
    note?: string;
    mapUrl?: string;
}

export interface FaqItem {
    question: string;
    answer: string;
}

export const VILLA_CONFIG = {
    brandName: "BOENDA MOELIA RESORT",
    shortName: "BM Resort Megamendung",
    tagline: "Stay Comfortable, Memories Unforgettable",
    address:
        "Jl. Al Barokah, Megamendung, Cipayung, Puncak, Kab. Bogor, Jawa Barat 16770",
    coordinates: {
        lat: -6.642276,
        lng: 106.927628,
    },
    whatsappNumber: "6285111030557",
    whatsappDisplay: "0851-1103-0557",
    instagramHandle: "@boenda_moelia",
    instagramUrl: "https://www.instagram.com/boenda_moelia/",
    tiktokHandle: "@boendamoeliaresort",
    tiktokUrl: "https://www.tiktok.com/@boendamoeliaresort",
    googleMapsUrl:
        "https://www.google.com/maps/place/Villa+Boenda+Moelia/@-6.642276,106.927628,17z",
    googleMapsEmbedUrl:
        "https://maps.google.com/maps?q=-6.642276,106.927628&hl=id&z=16&output=embed",
} as const;

export const VILLAS: VillaUnit[] = [
    {
        id: "anggrek-utama",
        name: "Anggrek Utama",
        pricePerNight: 2400000,
        weekendPricePerNight: 2900000,
        capacity: 15,
        category: "large",
        badge: "Rombongan / Keluarga Besar",
        description:
            "Unit terluas dengan ruang berkumpul yang lega dan interior kayu hangat, ideal untuk acara keluarga besar atau gathering.",
        highlights: [
            "Kapasitas 15 Pax",
            "Ruang Keluarga Luas",
            "Cocok untuk Gathering",
        ],
        accentColor: "#1E4631",
        bedrooms: 4,
        bathrooms: 3,
        bedType: "4 Queen Bed + 3 Single Bed",
        unitFacilities: [
            "Ruang Keluarga & Makan Luas",
            "Kamar Mandi Water Heater",
            "Dapur Lengkap & Dispenser",
            "Teras Menghadap Taman & Gunung",
            "Akses Kolam Renang & Playground",
            "Wi-Fi Area Publik & Parkir Luas",
        ],
        checkInTime: "14:00 WIB",
        checkOutTime: "12:00 WIB",
        featuredLabel: "Favorit Rombongan",
    },
    {
        id: "anggrek-1",
        name: "Anggrek 1",
        pricePerNight: 800000,
        weekendPricePerNight: 950000,
        capacity: 4,
        category: "small",
        badge: "Keluarga Kecil",
        description:
            "Unit nyaman dengan area duduk dan dapur mini, cocok untuk keluarga kecil yang menginginkan suasana tenang.",
        highlights: ["Kapasitas 4 Pax", "Area Santai", "Suasana Asri"],
        accentColor: "#2E6648",
        bedrooms: 2,
        bathrooms: 1,
        bedType: "2 Queen Bed",
        unitFacilities: [
            "Area Duduk & TV",
            "Dapur Mini & Dispenser",
            "Kamar Mandi Water Heater",
            "Teras Santai Bernuansa Kayu",
            "Akses Kolam Renang & Taman",
        ],
        checkInTime: "14:00 WIB",
        checkOutTime: "12:00 WIB",
    },
    {
        id: "anggrek-2",
        name: "Anggrek 2",
        pricePerNight: 650000,
        weekendPricePerNight: 800000,
        capacity: 4,
        category: "small",
        badge: "Paling Ekonomis",
        description:
            "Pilihan paling hemat untuk 4 orang dengan akses mudah ke taman dan fasilitas umum villa.",
        highlights: ["Kapasitas 4 Pax", "Harga Terjangkau", "Akses Taman"],
        accentColor: "#3B7A57",
        bedrooms: 1,
        bathrooms: 1,
        bedType: "2 Double Bed",
        unitFacilities: [
            "Akses Langsung ke Halaman Taman",
            "Kamar Mandi Water Heater",
            "TV & Area Santai",
            "Dispenser Air Minum",
            "Akses Kolam Renang & Playground",
        ],
        checkInTime: "14:00 WIB",
        checkOutTime: "12:00 WIB",
    },
    {
        id: "anggrek-3",
        name: "Anggrek 3",
        pricePerNight: 1100000,
        weekendPricePerNight: 1300000,
        capacity: 4,
        category: "small",
        badge: "Modern Wood",
        description:
            "Interior kayu modern dengan pencahayaan hangat yang menghadirkan kenyamanan ekstra selama beristirahat.",
        highlights: ["Kapasitas 4 Pax", "Interior Hangat", "View Pegunungan"],
        accentColor: "#24543B",
        bedrooms: 2,
        bathrooms: 1,
        bedType: "2 Queen Bed",
        unitFacilities: [
            "Interior Kayu Modern & Hangat",
            "Teras dengan View Pegunungan",
            "Kamar Mandi Water Heater",
            "Dapur Mini & Dispenser",
            "TV & Akses Kolam Renang",
        ],
        checkInTime: "14:00 WIB",
        checkOutTime: "12:00 WIB",
    },
    {
        id: "teratai",
        name: "Teratai",
        pricePerNight: 850000,
        weekendPricePerNight: 1000000,
        capacity: 4,
        category: "small",
        badge: "Villa Kayu Klasik",
        description:
            "Bangunan kayu tersendiri bernuansa tradisional Puncak dengan teras santai menghadap area hijau.",
        highlights: ["Kapasitas 4 Pax", "Bangunan Terpisah", "Teras Pribadi"],
        accentColor: "#6A4C3B",
        bedrooms: 2,
        bathrooms: 1,
        bedType: "1 Queen Bed + 2 Single Bed",
        unitFacilities: [
            "Bangunan Kayu Terpisah (Lebih Privat)",
            "Teras Pribadi Menghadap Area Hijau",
            "Kamar Mandi Water Heater",
            "Ruang Santai & TV",
            "Akses Kolam Renang & Taman",
        ],
        checkInTime: "14:00 WIB",
        checkOutTime: "12:00 WIB",
        featuredLabel: "Pilihan Populer",
    },
    {
        id: "soka-1",
        name: "Soka 1",
        pricePerNight: 750000,
        weekendPricePerNight: 900000,
        capacity: 4,
        category: "small",
        badge: "Ramah Keluarga",
        description:
            "Unit 2 kamar bersebelahan dengan taman rindang, memberikan privasi dan kenyamanan untuk liburan akhir pekan.",
        highlights: ["Kapasitas 4 Pax", "Dekat Taman", "Udara Sejuk"],
        accentColor: "#2F6349",
        bedrooms: 2,
        bathrooms: 1,
        bedType: "2 Queen Bed",
        unitFacilities: [
            "2 Kamar Tidur Terpisah",
            "Dekat Taman & Area Bermain Anak",
            "Kamar Mandi Water Heater",
            "TV & Ruang Duduk",
            "Akses Kolam Renang",
        ],
        checkInTime: "14:00 WIB",
        checkOutTime: "12:00 WIB",
    },
    {
        id: "mawar",
        name: "Mawar",
        pricePerNight: 750000,
        weekendPricePerNight: 900000,
        capacity: 4,
        category: "small",
        badge: "Bernuansa Kayu",
        description:
            "Kamar luas beratap kayu alami dengan suasana hangat dan nyaman untuk beristirahat bersama keluarga.",
        highlights: ["Kapasitas 4 Pax", "Atap Kayu Alami", "Tenang & Nyaman"],
        accentColor: "#4D6B43",
        bedrooms: 1,
        bathrooms: 1,
        bedType: "2 Queen Bed",
        unitFacilities: [
            "Langit-langit Atap Kayu Alami",
            "Kamar Mandi Water Heater",
            "Teras Depan yang Tenang",
            "TV & Dispenser Air Minum",
            "Akses Kolam Renang & Taman",
        ],
        checkInTime: "14:00 WIB",
        checkOutTime: "12:00 WIB",
    },
    {
        id: "magnolia",
        name: "Magnolia",
        pricePerNight: 800000,
        weekendPricePerNight: 950000,
        capacity: 3,
        category: "small",
        badge: "Kabin Studio",
        description:
            "Kabin kayu berdinding panel alami yang intim dan estetik, pas untuk pasangan atau keluarga kecil.",
        highlights: ["Kapasitas 3 Pax", "Desain Kabin Kayu", "Estetik & Cozy"],
        accentColor: "#78583B",
        bedrooms: 1,
        bathrooms: 1,
        bedType: "1 Queen Bed + 1 Single Bed",
        unitFacilities: [
            "Desain Kabin Studio Panel Kayu",
            "Suasana Intim & Estetik",
            "Kamar Mandi Water Heater",
            "Teras Santai & TV",
            "Akses Kolam Renang & Taman",
        ],
        checkInTime: "14:00 WIB",
        checkOutTime: "12:00 WIB",
    },
];

export const FACILITIES = [
    {
        title: "Kolam Renang",
        description: "Area berenang segar dengan udara pegunungan yang sejuk.",
        icon: "waves",
    },
    {
        title: "Area Bermain Anak",
        description:
            "Playground ramah anak di ruang terbuka yang aman dan luas.",
        icon: "trees",
    },
    {
        title: "Halaman & Taman Luas",
        description: "Berdiri di atas lahan ± 7.650 m² yang rindang dan asri.",
        icon: "sparkles",
    },
    {
        title: "Perlengkapan Barbecue",
        description:
            "Tersedia fasilitas BBQ untuk momen kebersamaan di malam hari.",
        icon: "flame",
    },
    {
        title: "Opsi Katering Prasmanan",
        description:
            "Layanan pemesanan makanan atau prasmanan untuk rombongan.",
        icon: "utensils",
    },
    {
        title: "Parkir Luas & Wi-Fi",
        description:
            "Area parkir memadai serta akses Wi-Fi gratis di area publik.",
        icon: "wifi",
    },
] as const;

export const NEARBY_ATTRACTIONS: NearbyAttraction[] = [
    { name: "Cimory Dairyland & Riverside", distance: "± 10–15 menit" },
    { name: "Taman Wisata Matahari", distance: "± 10 menit" },
    { name: "The Ranch Cisarua", distance: "± 15 menit" },
    { name: "Nicole's River Park", distance: "± 15 menit" },
    {
        name: "Curug Naga Megamendung",
        distance: "± 20–25 menit",
    },
    {
        name: "Curug Panjang Megamendung",
        distance: "± 20–25 menit",
    },
];

export const TESTIMONIALS: TestimonialItem[] = [
    {
        name: "Keluarga Hendra Pratama",
        role: "Liburan Keluarga · Jakarta",
        villaName: "Anggrek Utama",
        rating: 5,
        quote: "Halamannya luas sekali untuk anak-anak berlarian. Pagi hari bisa langsung melihat gunung sambil menikmati udara dingin Megamendung yang segar.",
    },
    {
        name: "Rina & Dimas",
        role: "Staycation Akhir Pekan · Depok",
        villaName: "Magnolia",
        rating: 5,
        quote: "Kabin kayunya terasa hangat, bersih, dan tenang. Lokasinya juga dekat ke Cimory dan tempat makan sekitar Puncak tanpa harus jauh macet-macetan.",
    },
    {
        name: "Tim Komunitas Sahabat Alam",
        role: "Gathering 14 Orang · Tangerang",
        villaName: "Anggrek Utama",
        rating: 5,
        quote: "Pesan langsung di website sangat praktis, dan malamnya kami bisa BBQ bersama di taman. Pelayanannya ramah serta responsif.",
    },
    {
        name: "Ibu Sari Wulandari",
        role: "Liburan Keluarga Kecil · Bogor",
        villaName: "Teratai",
        rating: 5,
        quote: "Unit Teratai sangat nyaman karena bangunannya terpisah dan ada teras santai. Harga terjangkau dengan suasana resort yang asri.",
    },
];

export const FAQS: FaqItem[] = [
    {
        question:
            "Jam berapa waktu check-in dan check-out di BOENDA MOELIA RESORT?",
        answer: "Waktu standar check-in dimulai pukul 14:00 WIB dan check-out maksimal pukul 12:00 WIB. Jika berencana datang lebih awal atau pulang lebih lambat, silakan koordinasikan terlebih dahulu dengan Admin via WhatsApp.",
    },
    {
        question:
            "Bagaimana cara memesan langsung dan metode pembayaran apa saja yang tersedia?",
        answer: 'Pilih unit di daftar villa, atur tanggal check-in dan lama menginap pada kalkulator, lalu klik "Pesan & Bayar Online (DOKU)". Pembayaran mendukung Virtual Account bank, QRIS, E-Wallet, serta kartu kredit/debit.',
    },
    {
        question:
            "Apakah tersedia extra bed jika jumlah tamu melebihi kapasitas unit?",
        answer: "Ya, kami menyediakan layanan tambahan extra bed dengan biaya penyesuaian. Anda dapat menuliskannya di kolom Catatan Khusus saat checkout atau konfirmasi langsung ke Admin sebelum hari kedatangan.",
    },
    {
        question:
            "Apakah akses jalan menuju resort bisa dilalui bus rombongan?",
        answer: "Area parkir resort cukup luas untuk beberapa mobil pribadi maupun kendaraan rombongan seperti Elf/HiAce. Untuk penggunaan bus besar, mohon konfirmasi terlebih dahulu kepada Admin agar dapat diarahkan rute terbaik.",
    },
    {
        question:
            "Apakah tamu boleh membawa bahan BBQ atau memesan katering prasmanan?",
        answer: "Boleh. Tersedia fasilitas perlengkapan BBQ untuk malam kebersamaan. Untuk rombongan gathering, tersedia juga opsi pemesanan katering prasmanan yang dapat diatur sebelum check-in.",
    },
    {
        question:
            "Bagaimana cara mengecek status pesanan atau mengubah jadwal menginap?",
        answer: 'Klik tombol "Cek Pesanan" di menu atas lalu masukkan nomor invoice (contoh: BMV-...). Untuk permohonan reschedule atau perubahan jadwal, silakan hubungi Admin WhatsApp minimal H-3 sebelum tanggal check-in.',
    },
];

export const BOOKING_ADDONS: AddonItem[] = [
    {
        id: "extra-bed",
        name: "Extra Bed",
        description:
            "Kasur tambahan lengkap dengan bantal & selimut (per malam).",
        price: 100000,
        pricingType: "per_night",
        maxQty: 5,
    },
    {
        id: "bbq-set",
        name: "Paket BBQ & Arang",
        description:
            "Panggangan BBQ, arang, dan perlengkapan bakar (per menginap).",
        price: 150000,
        pricingType: "per_stay",
        maxQty: 1,
    },
    {
        id: "catering-pack",
        name: "Katering Prasmanan (10 Pax)",
        description:
            "Paket makan prasmanan rumahan untuk 10 porsi (per menginap).",
        price: 550000,
        pricingType: "per_stay",
        maxQty: 1,
    },
];

export function calculateStayPricing(
    villa: VillaUnit,
    checkInDate: string,
    nights: number,
    addonQuantities: Record<string, number>,
) {
    let weekdayNights = 0;
    let weekendNights = 0;

    if (checkInDate && /^\d{4}-\d{2}-\d{2}$/.test(checkInDate)) {
        const [y, m, d] = checkInDate.split("-").map(Number);
        for (let i = 0; i < nights; i += 1) {
            const dt = new Date(Date.UTC(y, m - 1, d + i));
            const day = dt.getUTCDay();
            if (day === 5 || day === 6) {
                weekendNights += 1;
            } else {
                weekdayNights += 1;
            }
        }
    } else {
        weekdayNights = nights;
    }

    const weekdayTotal = weekdayNights * villa.pricePerNight;
    const weekendTotal = weekendNights * villa.weekendPricePerNight;
    const roomTotal = weekdayTotal + weekendTotal;

    const selectedAddons: SelectedAddon[] = [];
    let addonsTotal = 0;

    for (const addon of BOOKING_ADDONS) {
        const qty = Math.min(
            addon.maxQty,
            Math.max(0, addonQuantities[addon.id] || 0),
        );
        if (qty > 0) {
            const multiplier = addon.pricingType === "per_night" ? nights : 1;
            const subtotal = addon.price * qty * multiplier;
            addonsTotal += subtotal;
            selectedAddons.push({
                id: addon.id,
                name: addon.name,
                price: addon.price,
                pricingType: addon.pricingType,
                quantity: qty,
                subtotal,
            });
        }
    }

    return {
        weekdayNights,
        weekendNights,
        weekdayTotal,
        weekendTotal,
        roomTotal,
        addonsTotal,
        totalCost: roomTotal + addonsTotal,
        selectedAddons,
    };
}

export function formatRupiah(amount: number): string {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(amount);
}

export function formatTanggalIndo(dateStr: string): string {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return dateStr;
    }
    const [y, m, d] = dateStr.split("-").map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    if (Number.isNaN(date.getTime())) {
        return dateStr;
    }
    return new Intl.DateTimeFormat("id-ID", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    }).format(date);
}

export function buildWhatsAppUrl(message: string): string {
    const encoded = encodeURIComponent(message);
    return `https://wa.me/${VILLA_CONFIG.whatsappNumber}?text=${encoded}`;
}
