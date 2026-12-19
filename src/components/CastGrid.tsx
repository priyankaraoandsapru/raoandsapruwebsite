import Image from "next/image";
import Link from "next/link";
import { getData } from "@/data/getData";
import { personUrl } from "@/data/people";
import { Reveal } from "./Reveal";
import { Tilt } from "./Tilt";
import s from "./CastGrid.module.css";

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

// The actors in a project, each with a portrait (or initials when no licensed photo exists), linking to their
// profile. Without one, the photo comes from the admin's people lists and the card has no link.
export async function CastGrid({ names }: { names: string[] }) {
  const { peopleOf, filmsTexts, artistsTexts } = await getData();
  const rows = [filmsTexts.castPhotos, filmsTexts.starCast, artistsTexts.starCast, artistsTexts.introduced].flatMap((l) => l ?? []);
  const key = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
  return (
    <ul className={s.grid}>
      {names.map((n, i) => {
        const person = peopleOf.actor.find((a) => key(a.name) === key(n));
        const row = rows.find((r) => r.photo && key(r.name) === key(n));
        const photo = person?.photo ?? (row?.photo && { ...row.photo, source: row.source });
        const card = (
              <Tilt max={8}>
                <figure className={s.card}>
                  <span className={s.portrait}>
                    {photo ? <Image src={photo.src} alt={`Portrait of ${n}`} fill sizes="(min-width: 1024px) 240px, 45vw" /> : <span className={s.initials} aria-hidden="true">{initials(n)}</span>}
                  </span>
                  <figcaption data-depth>
                    <span className={s.role}>{i === 0 ? "Lead" : "Cast"}</span>
                    <span className={s.name}>{n}</span>
                    {person && <span className={s.more}>View profile →</span>}
                  </figcaption>
                </figure>
              </Tilt>
        );
        return (
          <li key={n}>
            <Reveal delay={(i % 4) * 0.08}>
              {person ? (
                <Link href={personUrl(person)} className={s.link}>
                  {card}
                </Link>
              ) : (
                card
              )}
              {photo?.source && (
                <a className={s.credit} href={photo.source} target="_blank" rel="noopener noreferrer">
                  Photo: Wikimedia Commons<span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
