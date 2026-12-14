import Image from "next/image";
import { getData } from "@/data/getData";
import { Reveal } from "./Reveal";
import { Tilt } from "./Tilt";
import s from "./FounderCards.module.css";

const handle = (url: string) => url.match(/instagram\.com\/([^/?]+)/)?.[1];

// The directors as alternating editorial rows: portrait left / text right, then the reverse.
// Home shows the short summary; About (full) the whole bio.
export async function FounderCards({ full = false }: { full?: boolean }) {
  const { founders } = await getData();
  return (
    <ol className={s.list}>
      {founders.map((f, i) => (
        <li key={f.name} className={`${s.row} ${i % 2 ? s.flip : ""}`}>
          <Reveal className={s.media}>
            <Tilt max={6}>
              <div className={s.portrait}>
                <Image src={f.portrait.src} alt={f.portrait.alt} fill sizes="(min-width: 1024px) 40vw, 92vw" />
              </div>
            </Tilt>
            <span className={s.index} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
          </Reveal>

          <Reveal delay={0.12} className={s.text}>
            <p className="eyebrow">{f.role}</p>
            <h3 className={s.name}>{f.name}</h3>
            <p className={s.bio}>{full ? f.bio : f.summary}</p>
            <ul className={s.links} aria-label={`${f.name} online`}>
              <li>
                <a href={f.imdb} target="_blank" rel="noopener noreferrer">
                  IMDb<span className="sr-only"> profile of {f.name} (opens in a new tab)</span>
                </a>
              </li>
              {f.instagram && (
                <li>
                  <a href={f.instagram} target="_blank" rel="noopener noreferrer">
                    Instagram @{handle(f.instagram)}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              )}
              {f.linkedin && (
                <li>
                  <a href={f.linkedin} target="_blank" rel="noopener noreferrer">
                    LinkedIn<span className="sr-only">: Rao &amp; Sapru Films (opens in a new tab)</span>
                  </a>
                </li>
              )}
            </ul>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
