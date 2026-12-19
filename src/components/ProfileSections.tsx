import Link from "next/link";
import { CountUp } from "./CountUp";
import { platformIcon } from "./Footer";
import { Frame } from "./Frame";
import { SectionHead } from "./Headings";
import { SongCard } from "./SongCard";
import type { PersonRow } from "@/data/cmsContent";
import { getData } from "@/data/getData";
import { personUrl, type Person } from "@/data/people";
import { classicGroups, classicUrl, getProject, projectVideos, viewsInMillions, type Classic, type Img, type Project } from "@/data/projects";
import s from "./ProfileSections.module.css";

// Sections of the company profile PDF, on the Films, Music and Artists pages. Every word comes from the admin.

// a portrait or poster with its name, a line under it and, for songs, the views
function Card({ href, image, name, line, views, ratio = "4 / 5" }: { ratio?: string; href?: string; image?: Partial<Img> & { src: string }; name: string; line?: string; views?: string }) {
  const inside = (
    <>
      <Frame image={image && { alt: "", width: 800, height: 1000, ...image }} label="Photo to be added" ratio={ratio} sizes="(min-width: 900px) 25vw, 50vw" />
      <span className={s.cardName}>{name}</span>
      {views && <span className={s.views}>{views} Views</span>}
      {line && <span className={s.cardLine}>{line}</span>}
    </>
  );
  return href ? (
    <Link href={href} className={s.card}>
      {inside}
    </Link>
  ) : (
    <span className={s.card}>{inside}</span>
  );
}

// native <details>: opens and closes without any script
function Dropdown({ title, type, items, open }: { title: string; type: string; items: Classic[]; open?: boolean }) {
  return (
    <details className={s.dropdown} open={open}>
      <summary>
        <span className={s.dropTitle}>{title}</span>
        <span className={s.dropType}>
          {[type, `${items.length} Songs`].filter(Boolean).join(" · ")}
        </span>
      </summary>
      <ul className={s.songs}>
        {items.map((c, i) => (
          <li key={`${c.title}-${i}`}>
            <SongCard title={c.title} sub={c.artists} id={c.youtubeId} href={classicUrl(c)} />
          </li>
        ))}
      </ul>
    </details>
  );
}


// Films: the Sanam Teri Kasam re-release records
export async function Records() {
  const { filmsTexts: t } = await getData();
  if (!t.records?.length) return null;
  return (
    <div className={s.block}>
      <section className="section section--ivory" aria-labelledby="records-title">
        <div className="container">
          <SectionHead id="records-title" sub={t.recordsSubtitle} title={t.recordsTitle} />
          {t.recordsText && <p>{t.recordsText}</p>}
          <div className={s.records}>
            {t.records.map((r) => (
              <div key={r.title}>
                <Frame image={r.image && { alt: "", width: 560, height: 800, ...r.image }} label="Poster to be added" ratio="3 / 4" sizes="(min-width: 900px) 30vw, 92vw" />
                <h3 className="h3">{r.title}</h3>
                {r.big && <p className={s.recordBig}>{r.big}</p>}
                <ul>
                  {[r.line1, r.line2].filter(Boolean).map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// songs with views, the most viewed first
export const hitsOf = (projects: Project[]) => projects.filter((p) => p.views).sort((a, b) => viewsInMillions(b.views) - viewsInMillions(a.views));

// Films and Music: the headline numbers, the first two very large. Views and streams come from Footer Demographics.
export async function BigNumbers({ films = false }: { films?: boolean }) {
  const { projects, demographics, filmsTexts, musicTexts } = await getData();
  const totals = (demographics?.rows ?? [])
    .filter((r) => r.big && r.after)
    .map((r) => ({ value: r.after!, label: r.before, icon: r.platform && platformIcon[r.platform] }));
  const songs = hitsOf(projects)
    .slice(0, 2)
    .map((p, i) => ({ value: p.views!, label: `${p.title} · No ${i + 1} ${musicTexts.topSongLabel ?? ""}`, icon: undefined }));
  const film = filmsTexts.filmValue ? [{ value: filmsTexts.filmValue, label: filmsTexts.filmLabel ?? "", icon: undefined }] : [];
  const items = films ? [...film, ...totals, ...songs] : [...totals, ...songs, ...film];
  return (
    <dl className={`container ${s.numbers}`}>
      {items.map((x) => (
        <div key={x.label}>
          <dt>
            {x.label} {x.icon}
          </dt>
          <dd>
            <CountUp value={x.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

// A song's own page: its views, very large
export async function SongViews({ slug }: { slug: string }) {
  const { projects, musicTexts } = await getData();
  const hits = hitsOf(projects);
  const i = hits.findIndex((p) => p.slug === slug);
  if (i < 0) return null;
  return (
    <p className={s.songViews}>
      <strong>
        <CountUp value={hits[i].views!} />
      </strong>{" "}
      Views On YouTube{i < 2 && musicTexts.topSongLabel && ` · No ${i + 1} ${musicTexts.topSongLabel}`}
    </p>
  );
}

// Music: non-film songs with their views (the billion club first), then songs directed for films
export async function LoveDanceSongs() {
  const { projects, musicTexts: t } = await getData();
  const hits = hitsOf(projects);
  const card = (p: Project) => (
    <li key={p.slug}>
      <Card
        href={`/work/${p.slug}`}
        image={p.image}
        name={p.title}
        views={p.views}
        ratio="16 / 9"
        line={p.credits.filter((c) => /^singers?$/i.test(c.role)).map((c) => c.name).join(", ")}
      />
    </li>
  );
  return (
    <div className={s.block}>
      {hits.length > 0 && (
        <section className="container section" aria-labelledby="hits-title">
          <SectionHead id="hits-title" sub={t.hitsSubtitle} title={t.hitsTitle} />
          {t.hitsText && <p className="lead">{t.hitsText}</p>}
          <ul className={`${s.grid} ${s.billions}`}>{hits.filter((p) => viewsInMillions(p.views) >= 1000).map(card)}</ul>
          <ul className={s.grid}>{hits.filter((p) => viewsInMillions(p.views) < 1000).map(card)}</ul>
        </section>
      )}
      <section className="container section" aria-labelledby="film-songs-title">
        <SectionHead id="film-songs-title" sub={t.filmSongsSubtitle} title={t.filmSongsTitle} />
        <ul className={s.songs}>
          {(t.filmSongs ?? []).map((x, i) => (
            <li key={`${x.title}-${i}`}>
              <SongCard title={x.title} sub={x.artists} id={x.youtubeId} href={x.slug && getProject(projects, x.slug) ? `/work/${x.slug}` : undefined} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

// Music: a dropdown per legend, then one with every ghazal
export async function OurClassics() {
  const { classics, musicTexts: t } = await getData();
  if (!classics.length) return null;
  const ghazals = classics.filter((c) => c.kind === "ghazal");
  return (
    <div className={s.block}>
      <section className="container section" aria-labelledby="classics-title">
          <SectionHead id="classics-title" sub={t.classicsSubtitle} title={t.classicsTitle} />
          {classicGroups(classics, t).map((g) => (
            <Dropdown key={g.id} title={g.title} type={g.type} items={g.items} />
          ))}
          {ghazals.length > 0 && (
            <div className={s.ghazals}>
              <SectionHead id="ghazals-title" sub={t.ghazalsSubtitle} title={t.ghazalsTitle} />
              <Dropdown title={t.ghazalsList || "Ghazals"} type={t.ghazalLabel ?? ""} items={ghazals} open />
            </div>
          )}
        </section>
    </div>
  );
}

// Music: Amazon Music multicam shoots and the Ziryab Musiqa live event
export async function LiveShoots() {
  const { projects, musicTexts: t } = await getData();
  const amazon = getProject(projects, "amazon-mixtape-season-2");
  const ziryab = getProject(projects, "ziryab-musiqa-festival");
  return (
    <div className={s.block}>
      {amazon && (
        <section className="section" aria-labelledby="amazon-title">
          <div className="container">
            <SectionHead id="amazon-title" sub={t.amazonSubtitle} title={t.amazonTitle} />
          </div>
          <ul className={`container ${s.songs}`}>
            {projectVideos({ ...amazon, officialUrl: undefined }).map((v) => {
              const [title, artists] = v.title.split(" · ");
              return (
                <li key={v.id}>
                  <SongCard title={title} sub={artists} id={v.id} href={`/work/${amazon.slug}`} />
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {ziryab && (
        <section className={`container section ${s.event}`} aria-labelledby="event-title">
          <div>
            <SectionHead id="event-title" sub={t.eventSubtitle} title={t.eventTitle} />
            {t.eventText && <p className="lead">{t.eventText}</p>}
            {t.eventArtists && <p>{t.eventArtists}</p>}
          </div>
          <SongCard title={ziryab.title} id={t.eventVideo} href={`/work/${ziryab.slug}`} />
        </section>
      )}
    </div>
  );
}

// a name from the admin → its card: opens their Actors / Singers page, else the row's own link
export const personCard = (row: PersonRow, people: Person[]) => {
  const p = people.find((x) => x.name === row.name);
  return {
    name: row.name,
    href: p ? personUrl(p) : row.link?.startsWith("/") ? row.link : undefined,
    image: row.photo ?? p?.photo,
    line: row.line,
  };
};
export const everyone = (peopleOf: Record<"actor" | "singer", Person[]>) => [...peopleOf.actor, ...peopleOf.singer];

// the photos' licences ask for a credit: one folded line under the people
const PhotoCredits = ({ rows }: { rows: PersonRow[] }) => {
  const credited = rows.filter((r) => r.photo && r.source);
  return credited.length ? (
    <details className={s.credits}>
      <summary>Photo credits</summary>
      {credited.map((r) => (
        <a key={r.name} href={r.source} target="_blank" rel="noopener noreferrer">
          {r.name}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ))}
    </details>
  ) : null;
};

// A titled grid of people from one of the admin's lists: Star Cast, Artists / Singers Introduced
export async function People({ id, sub, title, rows = [] }: { id: string; sub?: string; title?: string; rows?: PersonRow[] }) {
  const people = everyone((await getData()).peopleOf);
  if (!rows.length) return null;
  return (
    <div className={s.block}>
      <section className="container section" aria-labelledby={id}>
        <SectionHead id={id} sub={sub} title={title} />
        <ul className={rows.length > 10 ? s.introduced : `${s.grid} ${s.faces}`}>
          {rows.map((row) => (
            <li key={row.name}>
              <Card {...personCard(row, people)} />
            </li>
          ))}
        </ul>
        <PhotoCredits rows={rows} />
      </section>
    </div>
  );
}

// RSF Artists: the star cast, then everyone Radhika Rao & Vinay Sapru introduced. The RSF Artists menu links here.
export async function StarsAndIntroduced() {
  const { artistsTexts: t } = await getData();
  return (
    <>
      <People id="star-cast" sub={t.starCastSubtitle} title={t.starCastTitle} rows={t.starCast} />
      <People id="introduced-artists" sub={t.introducedSubtitle} title={t.introducedTitle} rows={t.introduced} />
      <People id="introduced-singers" sub={t.introducedSingersSubtitle} title={t.introducedSingersTitle} rows={t.introducedSingers} />
    </>
  );
}

// The PDF cover's tape
export const Tape = ({ text }: { text?: string }) => (text ? <p className={s.tape}>{text}</p> : null);
