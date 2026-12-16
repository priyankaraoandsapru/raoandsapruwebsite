import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CastGrid } from "@/components/CastGrid";
import { JsonLd } from "@/components/JsonLd";
import { ProjectMarquee } from "@/components/ProjectMarquee";
import { Reveal } from "@/components/Reveal";
import { ShotsGallery, type Shot } from "@/components/ShotsGallery";
import { TextZoom } from "@/components/TextZoom";
import { Tilt } from "@/components/Tilt";
import { VideoReel } from "@/components/VideoReel";
import { site } from "@/config/site";
import { atLeastOne, getData } from "@/data/getData";
import { castOf, categoryLabel, divisions, getProject, projectVideos, relatedProjects, videoStills } from "@/data/projects";
import s from "./project.module.css";

export async function generateStaticParams() {
  return atLeastOne((await getData()).projects.map((p) => ({ slug: p.slug })), { slug: "none" });
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const p = getProject((await getData()).projects, (await params).slug);
  if (!p) return {};
  const title = p.year ? `${p.title} (${p.year})` : p.title;
  return {
    title,
    description:
      p.synopsis ?? `${p.title}, ${categoryLabel(p.category).toLowerCase()} by Rao & Sapru Films.`,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title, url: `/work/${p.slug}`, images: p.image ? [p.image.src] : undefined },
  };
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { projects } = await getData();
  const p = getProject(projects, (await params).slug);
  if (!p) notFound();
  const related = relatedProjects(projects, p);
  const isFilm = (divisions.films as readonly string[]).includes(p.category);
  const division = isFilm ? { href: "/films", label: "Films" } : { href: "/music", label: "RSF Music" };
  const videos = projectVideos(p);
  const cast = castOf(p);
  const crew = p.credits.filter((c) => c.role !== "Cast");
  const wiki = p.about ? { title: p.aboutTitle || p.title, text: p.about.split(/\n\s*\n/).filter(Boolean), url: p.aboutUrl } : null;
  // Poster, approved stills, then three HD frames YouTube publishes for each video.
  const shots: Shot[] = [
    ...(p.image ? [{ src: p.image.src, alt: p.image.alt }] : []),
    ...p.gallery.map((g) => ({ src: g.src, alt: g.alt })),
    ...videoStills(videos),
  ].slice(0, 13);

  return (
    <article>
      <header className={s.hero}>
        {/* soft, blurred wash of the key art behind the hero; decorative only */}
        {p.image && (
          <div className={s.wash} aria-hidden="true">
            <Image src={p.image.src} alt="" fill sizes="50vw" />
          </div>
        )}
        <div className={`container ${s.heroGrid}`}>
          <Reveal className={s.posterCol}>
            <Tilt max={6}>
              {/* the whole image, in its own proportions: never cropped, nothing laid over it */}
              <div className={s.poster} style={p.image ? { aspectRatio: `${p.image.width} / ${p.image.height}` } : undefined}>
                {p.image ? (
                  <Image src={p.image.src} alt={p.image.alt} fill sizes="(min-width: 1024px) 40vw, 92vw" preload />
                ) : (
                  <span className="pending">Approved key art needed</span>
                )}
              </div>
            </Tilt>
          </Reveal>

          <div>
            <nav aria-label="Breadcrumb" className={s.crumbs}>
              <Link href="/">Home</Link> <span aria-hidden="true">/</span> <Link href={division.href}>{division.label}</Link>
            </nav>
            <p className="eyebrow">
              {categoryLabel(p.category)}
              {p.year && ` · ${p.year}`}
            </p>
            <h1 className={"display display--detail"}>{p.title}</h1>
            <p className="lead">{p.logline}</p>
            <dl className={s.facts}>
              {[
                ["Year", p.year],
                ["Our role", p.role],
                ["Directors", "Radhika Rao & Vinay Sapru"],
              ].map(([label, value]) => (
                <div key={String(label)}>
                  <dt>{label}</dt>
                  <dd>{value ?? <span className="pending">To confirm</span>}</dd>
                </div>
              ))}
            </dl>
            <div className={s.actions}>
              {videos.length > 0 && (
                <a href="#watch" className="btn btn--gold">
                  {p.trailer ? "Watch trailer" : "Watch the video"}
                </a>
              )}
              <Link href={division.href} className="btn btn--ghost">
                All {division.label}
              </Link>
            </div>
          </div>
        </div>
      </header>

      <section className={`container section ${s.about}`} aria-labelledby="about">
        <Reveal>
          <p className="eyebrow">Synopsis</p>
          <h2 id="about" className="h2">
            {isFilm ? "About the film" : "About the music"}
          </h2>
          {p.synopsis ? <p className="lead prose" style={{ whiteSpace: "pre-line" }}>{p.synopsis}</p> : <p className="pending">Approved synopsis needed</p>}
          {wiki && (
            <div className={s.wiki}>
              <h3 className="h3">{wiki.title === p.title || isFilm ? `More about ${wiki.title}` : `About the film ${wiki.title}`}</h3>
              {wiki.text.map((t) => (
                <p key={t}>{t}</p>
              ))}
              {wiki.url?.includes("wikipedia.org") ? (
                <p className={s.source}>
                  From{" "}
                  <a href={wiki.url} target="_blank" rel="noopener noreferrer">
                    Wikipedia<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  , CC BY-SA 4.0.
                </p>
              ) : (
                wiki.url && (
                  <p className={s.source}>
                    <a href={wiki.url} target="_blank" rel="noopener noreferrer">
                      Source<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </p>
                )
              )}
            </div>
          )}
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="h3">Credits</h2>
          <dl className={s.credits}>
            {crew.map((c) => (
              <div key={c.role + c.name}>
                <dt>{c.role}</dt>
                <dd>{c.name}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {videos.length > 0 && (
        <section id="watch" className="container section" aria-labelledby="watch-title">
          <p className="eyebrow">{p.trailer ? "Official trailer" : "Watch"}</p>
          <h2 id="watch-title" className="h2">
            {p.trailer ? "Trailer" : videos.length > 1 ? "The songs" : "The video"}
          </h2>
          <VideoReel videos={videos} />
        </section>
      )}

      {shots.length > 0 && (
        <>
          {/* Dark → ivory: fly through the "I" of LIGHTS into the shots. */}
          <TextZoom lines={["L[i]ghts", "Camera", "Action"]} color="#f5f1e9" />
          <section className="section section--ivory" aria-labelledby="shots">
            <div className="container">
              <p className="eyebrow">Behind the lens</p>
              <h2 id="shots" className="h2">
                Shots
              </h2>
              <ShotsGallery shots={shots} />
            </div>
          </section>
        </>
      )}

      {cast.length > 0 && (
        <section className="container section" aria-labelledby="cast">
          <Reveal>
            <p className="eyebrow">In front of the camera</p>
            <h2 id="cast" className="h2">
              Starring
            </h2>
          </Reveal>
          <CastGrid names={cast} />
        </section>
      )}

      {related.length > 0 && (
        <section className="section" aria-labelledby="related">
          <div className="container">
            <Reveal>
              <p className="eyebrow">More to watch</p>
              <h2 id="related" className="h2">
                Recommended {isFilm ? "films" : "for you"}
              </h2>
            </Reveal>
          </div>
          <ProjectMarquee projects={related} label="Recommended" />
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": p.category === "feature-films" ? "Movie" : "CreativeWork",
              name: p.title,
              url: `${site.url}/work/${p.slug}`,
              description: p.synopsis,
              dateCreated: p.year?.toString(),
              image: p.image && new URL(p.image.src, site.url).toString(),
              director: [{ "@type": "Person", name: "Radhika Rao" }, { "@type": "Person", name: "Vinay Sapru" }],
              actor: cast.length ? cast.map((name) => ({ "@type": "Person", name })) : undefined,
              trailer: p.trailer ? { "@type": "VideoObject", name: `${p.title}: Official Trailer`, embedUrl: `https://www.youtube.com/embed/${p.trailer}`, thumbnailUrl: `https://i.ytimg.com/vi/${p.trailer}/maxresdefault.jpg` } : undefined,
              productionCompany: { "@id": `${site.url}/#org` },
              sameAs: p.officialUrl,
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Work", item: `${site.url}/work` },
                { "@type": "ListItem", position: 2, name: categoryLabel(p.category), item: `${site.url}/work?category=${p.category}` },
                { "@type": "ListItem", position: 3, name: p.title, item: `${site.url}/work/${p.slug}` },
              ],
            },
          ],
        }}
      />
    </article>
  );
}
