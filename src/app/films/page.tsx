import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MarqueeGrid } from "@/components/MarqueeGrid";
import { Reveal } from "@/components/Reveal";
import { TextZoom } from "@/components/TextZoom";
import { Tilt } from "@/components/Tilt";
import { getData } from "@/data/getData";
import { categories, divisionProjects, divisions } from "@/data/projects";
import s from "@/components/Division.module.css";

export const metadata: Metadata = {
  title: "Films",
  description:
    "Feature films written and directed by Radhika Rao & Vinay Sapru: Yaariyan 2, Sanam Teri Kasam, I Love NY and Lucky: No Time for Love.",
  alternates: { canonical: "/films" },
};

export default async function FilmsPage() {
  const { projects } = await getData();
  const all = divisionProjects(projects, "films");
  const features = all.filter((p) => p.category === "feature-films").sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  const others = categories.filter((c) => c.id !== "feature-films" && (divisions.films as readonly string[]).includes(c.id));
  const years = features.map((p) => p.year).filter((y): y is number => !!y);

  return (
    <>
      <section className="container page-top section">
        <div className={s.intro}>
          <div>
            <p className="eyebrow">Rao &amp; Sapru Films</p>
            <h1 className="display">Films</h1>
            <p className="lead">Feature films written and directed by Radhika Rao &amp; Vinay Sapru, from first frame to final cut.</p>
          </div>
          <dl className={s.facts}>
            <div>
              <dt>Feature films</dt>
              <dd>{features.length}</dd>
            </div>
            {years.length > 0 && (
              <div>
                <dt>Years</dt>
                <dd>
                  {Math.min(...years)}–{String(Math.max(...years)).slice(2)}
                </dd>
              </div>
            )}
          </dl>
        </div>
        <hr className="rule" />

        <ol className={s.films}>
          {features.map((p) => (
            <li key={p.slug} className={s.film}>
              <Reveal>
                <Tilt max={5}>
                  <Link href={`/work/${p.slug}`} className={s.poster} tabIndex={-1} aria-hidden="true">
                    {p.image && <Image src={p.image.src} alt="" fill sizes="(min-width: 900px) 45vw, 92vw" />}
                  </Link>
                </Tilt>
              </Reveal>
              <Reveal delay={0.1}>
                {p.year && <p className={s.year}>{p.year}</p>}
                <h2 className="h2">{p.title}</h2>
                <p className="lead">{p.logline}</p>
                <dl className={s.credits}>
                  {p.credits.map((c) => (
                    <div key={c.role} style={{ display: "contents" }}>
                      <dt>{c.role}</dt>
                      <dd>{c.name}</dd>
                    </div>
                  ))}
                </dl>
                <Link href={`/work/${p.slug}`} className="text-link">
                  About {p.title}
                </Link>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {others.map((c) => {
        const items = all.filter((p) => p.category === c.id);
        return items.length ? (
          <section key={c.id} className="container section" aria-labelledby={`${c.id}-title`}>
            <h2 id={`${c.id}-title`} className="h2">
              {c.label}
            </h2>
            <MarqueeGrid projects={items} />
          </section>
        ) : null;
      })}

      {/* Dark → ivory: fly through the "I" of BIG. */}
      <TextZoom lines={["B[i]g", "Screen", "Stories"]} color="#f5f1e9" />
      <section className="section section--ivory" style={{ textAlign: "center" }}>
        <div className="container">
          <p className="eyebrow">Also from the studio</p>
          <h2 className="h2">Listen to RSF Music</h2>
          <Link href="/music" className="btn btn--ghost" style={{ color: "var(--ink)" }}>
            Go to RSF Music
          </Link>
        </div>
      </section>
    </>
  );
}
