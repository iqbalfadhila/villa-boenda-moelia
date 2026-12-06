import { MessageCircle } from 'lucide-react';
import { VILLA_CONFIG, buildWhatsAppUrl } from '../config/villaConfig';
import { useAnyModalOpen } from '../hooks/useModalBehavior';

export function FloatingWhatsApp() {
  const anyModalOpen = useAnyModalOpen();

  if (anyModalOpen) return null;

  const waUrl = buildWhatsAppUrl(
    `Halo Admin ${VILLA_CONFIG.brandName}, saya ingin bertanya mengenai reservasi dan ketersediaan unit.`
  );

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat Admin via WhatsApp"
      className="fixed right-4 bottom-20 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#1E4631] px-4 py-3.5 text-sm font-semibold text-white shadow-lg ring-2 ring-white/80 transition hover:-translate-y-0.5 hover:bg-[#3B7A57] md:right-5 md:bottom-5"
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#A8CBB7] opacity-75" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#A8CBB7]" />
      </span>
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">Chat Admin</span>
    </a>
  );
}
