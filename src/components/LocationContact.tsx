import { CreditCard, Instagram, ExternalLink, MessageCircle, Navigation, ArrowRight } from 'lucide-react';
import { VILLA_CONFIG, buildWhatsAppUrl } from '../config/villaConfig';

export function LocationContact() {
  const defaultWaUrl = buildWhatsAppUrl(
    `Halo admin ${VILLA_CONFIG.brandName}, saya ingin bertanya mengenai informasi dan ketersediaan villa.`
  );

  return (
    <section id="lokasi" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[#3B7A57] uppercase">
              Lokasi & Reservasi
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#1E4631] sm:text-4xl">
              Temukan Kami di Megamendung, Puncak
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#1A2B22]/75 sm:text-base">
              {VILLA_CONFIG.address}
            </p>

            <div className="mt-6 space-y-3">
              <a
                href={defaultWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-[#1E4631]/12 bg-white p-4 shadow-sm transition hover:border-[#3B7A57]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E4631] text-white">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#1E4631]">WhatsApp Reservasi</p>
                    <p className="text-xs text-[#1A2B22]/65">{VILLA_CONFIG.whatsappDisplay}</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 text-[#1E4631]/60" />
              </a>

              <a
                href={VILLA_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-[#1E4631]/12 bg-white p-4 shadow-sm transition hover:border-[#3B7A57]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3B7A57] text-white">
                    <Instagram className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#1E4631]">Instagram Resmi</p>
                    <p className="text-xs text-[#1A2B22]/65">{VILLA_CONFIG.instagramHandle}</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 text-[#1E4631]/60" />
              </a>

              <a
                href="#kalkulator"
                className="flex items-center justify-between rounded-2xl border border-[#1E4631]/12 bg-white p-4 shadow-sm transition hover:border-[#3B7A57]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D49B4B] text-white">
                    <CreditCard className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#1E4631]">Pesan Langsung di Website</p>
                    <p className="text-xs text-[#1A2B22]/65">
                      Pembayaran aman via DOKU (VA, QRIS, E-Wallet, Kartu)
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#1E4631]/60" />
              </a>
            </div>
          </div>

          <a
            href={VILLA_CONFIG.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-[#1E4631] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3B7A57]"
          >
            <Navigation className="h-4 w-4" />
            Buka Rute di Google Maps
          </a>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#1E4631]/12 bg-white shadow-sm lg:col-span-7">
          <iframe
            title="Peta Lokasi Villa Boenda Moelia"
            src={VILLA_CONFIG.googleMapsEmbedUrl}
            className="h-80 w-full border-0 sm:h-full sm:min-h-[400px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  );
}
