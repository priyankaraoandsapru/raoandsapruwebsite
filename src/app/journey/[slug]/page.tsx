import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ProjectMarquee } from "@/components/ProjectMarquee";
import { ShotsGallery } from "@/components/ShotsGallery";
import { Reveal } from "@/components/Reveal";
import { TextZoom } from "@/components/TextZoom";
import { Tilt } from "@/components/Tilt";
import { VideoReel } from "@/components/VideoReel";
import { site } from "@/config/site";
import { getStory, type Story } from "@/data/journey";
import { atLeastOne, getData } from "@/data/getData";
import { projectVideos, videoStills, type Project } from "@/data/projects";
import s from "./story.module.css";

export async function generateStaticParams() {
  return atLeastOne((await getData()).stories.map((j) => ({ slug: j.slug })), { slug: "none" });
}

export async function generateMetadata({ params }: PageProps<"/journey/[slug]">): Promise<Metadata> {
  const j = getStory((await getData()).stories, (await params).slug);
  if (!j) return {};
  return {
    title: j.title,
    description: j.body[0].slice(0, 160),
    alternates: { canonical: `/journey/${j.slug}` },
    openGraph: { type: "article", images: [j.image.src] },
  };
}

const norm = (x: string) => ` ${x.toLowerCase().replace(/\([^)]*\)/g, "").replace(/[^a-z0-9]+/g, " ").trim()} `;

// Projects a story talks about: their title or one of their song titles (punctuation ignored) appears in the story.
const projectsIn = (projects: Project[], j: Story) => {
  const text = norm(`${j.title} ${j.body.join(" ")}`);
  return projects.filter((p) => [p.title, ...(p.videos ?? []).map((v) => v.title)].some((t) => text.includes(norm(t))));
};

const divisionLinks = { films: { href: "/films/journey", label: "Films journey" }, music: { href: "/music/journey", label: "Music journey" } };

export default async function StoryPage({ params }: PageProps<"/journey/[slug]">) {
  const { stories, projects } = await getData();
  const j = getStory(stories, (await params).slug);
  if (!j) notFound();
  const related = projectsIn(projects, j);
  const videos = related.flatMap(projectVideos).slice(0, 8);
  // the story's own picture, then its projects' artwork and video frames
  const shots = [
    { src: j.image.src, alt: j.image.alt },
    ...related.flatMap((p) => (p.image ? [{ src: p.image.src, alt: p.image.alt }] : [])),
    ...videoStills(videos),
  ].slice(0, 13);
  // the next three stories in the same division, wrapping round
  const pool = stories.filter((x) => x.slug !== j.slug && x.divisions.some((d) => j.divisions.includes(d)));
  const after = pool.filter((x) => x.n > j.n);
  const more = [...after, ...pool.filter((x) => x.n < j.n)].slice(0, 3);
  const [lead, ...rest] = j.body;

  return (
    <article>
      <header className={s.hero}>
        <div className={s.wash} aria-hidden="true">
          <Image src={j.image.src} alt="" fill sizes="50vw" />
        </div>
        <div className={`container ${s.grid}`}>
          <div>
            <nav aria-label="Breadcrumb" className={s.crumbs}>
              <Link href={divisionLinks[j.divisions[0]].href}>Our journey</Link> <span aria-hidden="true">/</span> Story {String(j.n).padStart(2, "0")}
            </nav>
            <p className="eyebrow">Story {String(j.n).padStart(2, "0")}</p>
            <h1 className={"display display--detail"}>{j.title}</h1>
            <ul className={s.chips} aria-label="Part of">
              {j.divisions.map((d) => (
                <li key={d}>
                  <Link href={divisionLinks[d].href}>{divisionLinks[d].label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <Reveal>
            <Tilt max={5}>
              {/* the whole image, in its own proportions */}
              <div className={s.picture} style={{ aspectRatio: `${j.image.width} / ${j.image.height}` }}>
                <Image src={j.image.src} alt={j.image.alt} fill sizes="(min-width: 1024px) 50vw, 92vw" preload />
              </div>
            </Tilt>
          </Reveal>
        </div>
      </header>

      <section className={`container section ${s.body}`} aria-label="The story">
        <Reveal>
          <p className={s.lead}>{lead}</p>
        </Reveal>
        {rest.map((para, i) => (
          <Reveal key={i} delay={0.05}>
            <p>{para}</p>
          </Reveal>
        ))}
      </section>

      {videos.length > 0 && (
        <section className="container section" aria-labelledby="watch">
          <p className="eyebrow">From this story</p>
          <h2 id="watch" className="h2">
            Watch
          </h2>
          <VideoReel videos={videos} />
        </section>
      )}

      {related.length > 0 && (
        <section className="section" aria-labelledby="work">
          <div className="container">
            <p className="eyebrow">In this story</p>
            <h2 id="work" className="h2">
              The work
            </h2>
          </div>
          <ProjectMarquee projects={related} label="Projects in this story" minForMarquee={3} />
        </section>
      )}

      {/* Dark → ivory: fly through the "I" of BEHIND into the shots. */}
      <TextZoom lines={["Beh[i]nd", "The", "Scenes"]} color="#f5f1e9" />
      <section className="section section--ivory" aria-labelledby="shots">
        <div className="container">
          <p className="eyebrow">From the story</p>
          <h2 id="shots" className="h2">
            Shots
          </h2>
          <ShotsGallery shots={shots} />
        </div>
      </section>

      {more.length > 0 && (
        <>
          <section className="section section--ivory" aria-labelledby="more" style={{ paddingTop: 0 }}>
            <div className="container">
              <p className="eyebrow">Keep reading</p>
              <h2 id="more" className="h2">
                More stories
              </h2>
              <ul className={s.more}>
                {more.map((x, i) => (
                  <li key={x.slug}>
                    <Reveal delay={i * 0.1}>
                      <Link href={`/journey/${x.slug}`} className={s.card}>
                        <span className={s.cardImg}>
                          <Image src={x.image.src} alt="" fill sizes="(min-width: 1024px) 30vw, 92vw" />
                        </span>
                        <span className={s.cardNum}>Story {String(x.n).padStart(2, "0")}</span>
                        <span className={s.cardTitle}>{x.title}</span>
                      </Link>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Our journey", item: `${site.url}${divisionLinks[j.divisions[0]].href}` },
                { "@type": "ListItem", position: 2, name: j.title, item: `${site.url}/journey/${j.slug}` },
              ],
            },
            {
          "@type": "Article",
          headline: j.title,
          articleBody: j.body.join(" "),
          image: new URL(j.image.src, site.url).toString(),
          url: `${site.url}/journey/${j.slug}`,
          author: [
            { "@type": "Person", name: "Radhika Rao" },
            { "@type": "Person", name: "Vinay Sapru" },
          ],
          publisher: { "@id": `${site.url}/#org` },
          about: related.map((r) => ({ "@type": "CreativeWork", name: r.title, url: `${site.url}/work/${r.slug}` })),
            },
          ],
        }}
      />
    </article>
  );
}
