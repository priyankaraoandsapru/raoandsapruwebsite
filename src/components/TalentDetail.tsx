import Image from "next/image";
import Link from "next/link";
import { site } from "@/config/site";
import { JsonLd } from "./JsonLd";
import { kinds, starRoles, type Person } from "@/data/people";
import { ProjectMarquee } from "./ProjectMarquee";
import { Reveal } from "./Reveal";
import { TalentGrid } from "./TalentGrid";
import { TextZoom } from "./TextZoom";
import { Tilt } from "./Tilt";
import { VideoReel } from "./VideoReel";
import s from "./TalentDetail.module.css";

const YEAR = new Date().getFullYear();

// One talent page, for an RSF Music singer or an actor from the films and videos.
export function TalentDetail({ person: p, others }: { person: Person; others: Person[] }) {
  const isSinger = p.kind === "singer";
  const isStar = p.kind === "superstar";
  const k = kinds[p.kind];
  const base = `/artists/${k.path}`;
  const handle = p.instagram?.match(/instagram\.com\/([^/?]+)/)?.[1];

  return (
    <article>
      <header className={s.hero}>
        {p.photo && (
          <div className={s.wash} aria-hidden="true">
            <Image src={p.photo.src} alt="" fill sizes="50vw" />
          </div>
        )}
        <div className={`container ${s.grid}`}>
          <Reveal className={s.portraitCol}>
            <Tilt max={6}>
              <div className={s.portrait}>
                {p.photo ? (
                  <Image src={p.photo.src} alt={p.photo.alt} fill sizes="(min-width: 1024px) 40vw, 92vw" preload />
                ) : (
                  <span className={s.initials} aria-hidden="true">
                    {p.name
                      .split(" ")
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                )}
              </div>
            </Tilt>
            {p.photo?.source && (
              <a className={s.credit} href={p.photo.source} target="_blank" rel="noopener noreferrer">
                Photo: Wikimedia Commons<span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </Reveal>

          <div>
            <nav aria-label="Breadcrumb" className={s.crumbs}>
              <Link href="/artists">RSF Artists</Link> <span aria-hidden="true">/</span> <Link href={base}>{k.title}</Link>
            </nav>
            <p className="eyebrow">
              {isStar
                ? `${starRoles[p.role ?? ""]?.one ?? "Superstar"} · ${p.introduced ? "Introduced by Rao & Sapru" : "Superstar"}`
                : isSinger
                  ? "Singer · RSF Music"
                  : `${p.gender === "female" ? "Actress" : k.one} · In our films & music`}
            </p>
            <h1 className={"display display--detail"}>{p.name}</h1>

            {isStar ? (
              <dl className={s.facts}>
                <div>
                  <dt>Role</dt>
                  <dd>{starRoles[p.role ?? ""]?.one ?? "Superstar"}</dd>
                </div>
                {p.knownFor && (
                  <div>
                    <dt>With Rao &amp; Sapru</dt>
                    <dd>{p.knownFor}</dd>
                  </div>
                )}
                {handle && (
                  <div>
                    <dt>Instagram</dt>
                    <dd>
                      <a className={s.ig} href={p.instagram} target="_blank" rel="noopener noreferrer">
                        @{handle}
                        <span className="sr-only"> on Instagram (opens in a new tab)</span>
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            ) : (
              <dl className={s.facts}>
                <div>
                  <dt>Experience</dt>
                  <dd>
                    {/* the admin takes the start year (2015) or a number of years (5) */}
                    {p.since && p.since >= 1900 ? (
                      <>
                        <span className={s.big}>{YEAR - p.since}+</span> years
                        <span className={s.small}>since {p.since}</span>
                      </>
                    ) : p.since ? (
                      <>
                        <span className={s.big}>{p.since}+</span> {p.since === 1 ? "year" : "years"}
                      </>
                    ) : (
                      <span className="pending">To confirm</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>With Rao &amp; Sapru</dt>
                  <dd>
                    {p.rsfProjects || p.work.length || p.videos.length ? (
                      <>
                        <span className={s.big}>{p.rsfProjects || p.work.length || p.videos.length}</span>{" "}
                        {p.rsfProjects || p.work.length
                          ? (p.rsfProjects || p.work.length) === 1
                            ? "project"
                            : "projects"
                          : p.videos.length === 1
                            ? "video"
                            : "videos"}
                      </>
                    ) : (
                      <span className="pending">To confirm</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Instagram</dt>
                  <dd>
                    {handle ? (
                      <a className={s.ig} href={p.instagram} target="_blank" rel="noopener noreferrer">
                        @{handle}
                        <span className="sr-only"> on Instagram (opens in a new tab)</span>
                      </a>
                    ) : (
                      <span className="pending">To confirm</span>
                    )}
                  </dd>
                </div>
              </dl>
            )}

            <div className={s.actions}>
              {p.videos.length > 0 && (
                <a href="#videos" className="btn btn--gold">
                  Watch with Rao &amp; Sapru
                </a>
              )}
              {p.instagram && (
                <a href={p.instagram} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
                  Follow on Instagram<span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Dark → ivory: fly through the "I" of SHINES into the bio. */}
      <TextZoom lines={["Real", "Artists", "Sh[i]ne"]} color="#f5f1e9" />
      <section className="section section--ivory" aria-labelledby="about">
        <div className={`container ${s.about}`}>
          <div>
            <p className="eyebrow">About</p>
            <h2 id="about" className="h2">
              About {p.name}
            </h2>
          </div>
          <div>
            {p.rsfNote && (
              <p className={s.bio} style={{ whiteSpace: "pre-line" }}>
                {p.rsfNote}
              </p>
            )}
            {p.bio ? (
              <p className={s.bio} style={{ whiteSpace: "pre-line" }}>
                {p.bio}
              </p>
            ) : (
              !p.rsfNote && <p className="pending">Approved description needed</p>
            )}
            {p.bio && p.bioSource && (
              <p className={s.source}>
                Text from{" "}
                <a href={p.bioSource} target="_blank" rel="noopener noreferrer">
                  Wikipedia<span className="sr-only"> (opens in a new tab)</span>
                </a>
                , CC BY-SA 4.0.
              </p>
            )}
          </div>
        </div>
      </section>

      {(!isStar || p.videos.length > 0) && (
        <section id="videos" className="container section" aria-labelledby="videos-title">
          <p className="eyebrow">Shot with Rao &amp; Sapru</p>
          <h2 id="videos-title" className="h2">
            Videos
          </h2>
          {p.videos.length ? <VideoReel videos={p.videos} /> : <p className="pending">YouTube videos shot with Rao &amp; Sapru to be added</p>}
        </section>
      )}

      {p.work.length > 0 && (
        <section className="section" aria-labelledby="work-title">
          <div className="container">
            <p className="eyebrow">Filmography with us</p>
            <h2 id="work-title" className="h2">
              Projects
            </h2>
          </div>
          <ProjectMarquee projects={p.work} label={`Projects with ${p.name}`} minForMarquee={3} />
        </section>
      )}

      {others.length > 0 && (
        <section className="container section" aria-labelledby="more-title">
          <p className="eyebrow">{isSinger ? "RSF Music roster" : `More ${k.title.toLowerCase()}`}</p>
          <h2 id="more-title" className="h2">
            More artists
          </h2>
          <TalentGrid people={others} />
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Person",
              name: p.name,
              jobTitle: k.one,
              url: `${site.url}${base}/${p.slug}`,
              image: p.photo && new URL(p.photo.src, site.url).toString(),
              description: p.bio,
              sameAs: [p.instagram, p.bioSource].filter(Boolean),
              ...(isSinger ? { affiliation: { "@id": `${site.url}/#org` } } : {}),
              performerIn: p.work.map((w) => ({ "@type": w.category === "feature-films" ? "Movie" : "CreativeWork", name: w.title, url: `${site.url}/work/${w.slug}` })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "RSF Talents", item: `${site.url}/artists` },
                { "@type": "ListItem", position: 2, name: k.title, item: `${site.url}${base}` },
                { "@type": "ListItem", position: 3, name: p.name, item: `${site.url}${base}/${p.slug}` },
              ],
            },
          ],
        }}
      />
    </article>
  );
}
