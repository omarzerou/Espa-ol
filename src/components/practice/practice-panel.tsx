import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { PRACTICE_COPY } from "@/i18n/app/practice-copy";
import type { Game } from "@/lib/practice/build";
import { ListenGate } from "./listen-gate";

const GAME_STICKERS: Record<Game, string> = {
  flashcards: "memo",
  match: "love-letter",
  listen: "headphone",
  choose: "compass",
  order: "pushpin",
  fill: "fountain-pen",
};

// The "Practice" tab of a lesson: one card per game the lesson's content allows.
export function PracticePanel({ lang, lessonId, games, hasRecordings }: { lang: Locale; lessonId: string; games: Game[]; hasRecordings: boolean }) {
  const copy = PRACTICE_COPY[lang];
  if (games.length === 0) {
    return <p className="rounded-[28px] bg-white p-6 text-center text-[14.5px] text-subtle ring-1 ring-rose-100">{copy.noGames}</p>;
  }
  return (
    <section>
      <p className="mb-3 text-[14px] text-muted">{copy.intro}</p>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">
        {games.map((game) => {
          const card = (
            <li key={game}>
              <Link
                href={`/${lang}/app/lessons/${lessonId}/practice/${game}`}
                className="group flex items-center gap-4 rounded-[28px] bg-white p-4 ring-1 ring-rose-100 transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-20px_rgb(136_19_55/0.5)] motion-reduce:hover:translate-y-0"
              >
                <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-50 to-peach">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local SVG sticker */}
                  <img src={`/stickers/${GAME_STICKERS[game]}.svg`} alt="" width={34} height={34} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15.5px] font-semibold text-ink group-hover:text-rose-800">{copy.games[game].name}</span>
                  <span className="block text-[13px] text-muted">{copy.games[game].text}</span>
                </span>
              </Link>
            </li>
          );
          return game === "listen" ? <ListenGate key={game} hasRecordings={hasRecordings}>{card}</ListenGate> : card;
        })}
      </ul>
    </section>
  );
}
