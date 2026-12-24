import Link from "next/link";
import { MessageCircle } from "lucide-react";
import Container from "../ui/Container";

/**
 * Dinding pesan anonim (NGL) yang dipilih admin untuk tampil di beranda.
 * Tidak dirender sama sekali bila belum ada pesan terpilih.
 *
 * @param {{ messages?: Array<{ id: string, space: string, message: string, created_at: string }> }} props
 */
export default function NglWallSection({ messages = [] }) {
  if (!messages || messages.length === 0) return null;

  return (
    <section className="py-8 md:py-10 border-t-[1.5px] border-ink">
      <Container>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="font-mono text-xs font-bold uppercase px-2 py-0.5 border-[1.5px] border-ink bg-marker-highlight text-ink rounded">
                ANONIM
              </span>
              <h2 className="font-display text-2xl md:text-[28px] font-bold text-ink">
                Suara Anonim Kelas
              </h2>
            </div>
            <p className="text-sm md:text-base text-ink-muted">
              Pesan NGL pilihan admin. Tanpa nama pengirim.
            </p>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs font-bold uppercase">
            <Link href="/girls/ngl" className="text-girls-raspberry hover:underline">
              Kirim ke Girls
            </Link>
            <Link href="/boys/ngl" className="text-boys-blue hover:underline">
              Kirim ke Boys
            </Link>
          </div>
        </div>

        <ul
          className="flex gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 -mx-1 px-1"
          aria-label="Pesan anonim pilihan admin"
        >
          {messages.map((m, idx) => {
            const isGirls = m.space === "girls";
            return (
              <li
                key={m.id}
                className={`snap-start shrink-0 w-[78%] sm:w-[320px] bg-surface-card border-[1.5px] rounded-xl p-4 flex flex-col justify-between gap-3 shadow-[2px_2px_0px_#14171F] ${
                  isGirls ? "border-girls-plum" : "border-boys-navy"
                } ${idx % 3 === 1 ? "rotate-[0.6deg]" : ""}`}
              >
                <div className="flex items-start gap-2.5">
                  <MessageCircle
                    size={18}
                    className={`shrink-0 mt-0.5 ${
                      isGirls ? "text-girls-raspberry" : "text-boys-blue"
                    }`}
                  />
                  <p className="text-sm md:text-base text-ink whitespace-pre-wrap break-words">
                    {m.message}
                  </p>
                </div>
                <span
                  className={`self-start font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                    isGirls
                      ? "bg-girls-pink text-girls-plum border-girls-plum"
                      : "bg-boys-blue text-white border-boys-navy"
                  }`}
                >
                  {isGirls ? "Girls' Space" : "Boys' Space"}
                </span>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
