import { useState } from 'react';
import { Star, ChevronDown, MessageSquareQuote, HelpCircle } from 'lucide-react';
import { TESTIMONIALS, FAQS } from '../config/villaConfig';

export function TestimonialsAndFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-[#E8F0E7]/65 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Testimonials */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest text-[#3B7A57] uppercase">
            <MessageSquareQuote className="h-3.5 w-3.5" />
            Pengalaman Menginap
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-[#1E4631] sm:text-4xl">
            Kata Tamu BOENDA MOELIA RESORT
          </h2>
          <p className="mt-3 text-sm text-[#1A2B22]/75 sm:text-base">
            Cerita keluarga, pasangan, dan rombongan yang telah menikmati suasana alam
            Megamendung bersama kami.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TESTIMONIALS.map((item) => (
            <article
              key={item.name}
              className="flex h-full flex-col justify-between rounded-2xl border border-[#1E4631]/12 bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-1 text-[#D49B4B]">
                  {Array.from({ length: item.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#1A2B22]/85">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div className="mt-5 border-t border-[#1E4631]/10 pt-4">
                <p className="font-serif text-base font-bold text-[#1E4631]">{item.name}</p>
                <p className="text-xs text-[#1A2B22]/65">{item.role}</p>
                <span className="mt-2 inline-block rounded-full bg-[#E8F0E7] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E4631]">
                  Menginap di {item.villaName}
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* FAQ Accordion */}
        <div className="mx-auto mt-16 max-w-3xl">
          <div className="text-center">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest text-[#3B7A57] uppercase">
              <HelpCircle className="h-3.5 w-3.5" />
              Pertanyaan Umum
            </p>
            <h3 className="mt-2 font-serif text-2xl font-bold text-[#1E4631] sm:text-3xl">
              Informasi Penting Sebelum Menginap
            </h3>
          </div>

          <div className="mt-8 space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-2xl border border-[#1E4631]/12 bg-white shadow-sm"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-[#F4F8F4]/70"
                  >
                    <span className="font-serif text-base font-semibold text-[#1E4631]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#3B7A57] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#1E4631]/10 bg-[#F4F8F4]/50 px-5 py-4 text-sm leading-relaxed text-[#1A2B22]/80">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
