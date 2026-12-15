import Image from "next/image";
import Link from "next/link";
import { getData } from "@/data/getData";
import { divisionProjects } from "@/data/projects";
import { Reveal } from "./Reveal";
import { Tilt } from "./Tilt";
import s from "./DivisionDoors.module.css";

// The three cards under the release videos: Films, Music and Artists.
export async function DivisionDoors() {
  const { homeCards, projects, peopleOf } = await getData();
  const hc = homeCards;
  const doors = [
    {
      href: "/films",
      kicker: hc?.filmsKicker ?? "Feature films",
      name: hc?.filmsName ?? "Rao & Sapru Films",
      line: hc?.filmsLine ?? "Films written, directed and produced by Radhika Rao & Vinay Sapru.",
      image: { src: hc?.filmsImage.src ?? "/work/sanam-teri-kasam.webp", alt: "" },
      count: divisionProjects(projects, "films").length,
      unit: "films",
    },
    {
      href: "/music",
      kicker: hc?.musicKicker ?? "Music videos & live",
      name: hc?.musicName ?? "RSF Music",
      line: hc?.musicLine ?? "Songs composed, curated, directed, written and produced by Radhika Rao & Vinay Sapru.",
      image: { src: hc?.musicImage.src ?? "/work/lut-gaye.webp", alt: "" },
      count: divisionProjects(projects, "music").length,
      unit: "music projects",
    },
    {
      href: "/artists",
      kicker: hc?.talentsKicker ?? "Actors · Actresses · Singers",
      name: hc?.talentsName ?? "RSF Artists",
      line: hc?.talentsLine ?? "The actors, actresses and singers behind our stories.",
      image: { src: hc?.talentsImage?.src ?? "/talent/shreya-awasthi.webp", alt: "" },
      count: Object.values(peopleOf).flat().length,
      unit: "artists",
    },
  ];
  return (
    <section id="divisions" className={s.section} aria-labelledby="doors-title">
      <div className="container">
        <h2 id="doors-title" className="sr-only">
          Choose a division
        </h2>
        <div className={s.grid}>
          {doors.map((d, i) => (
            <Reveal key={d.href} delay={i * 0.12}>
              <Tilt max={6}>
                <Link href={d.href} className={s.door}>
                  <Image src={d.image.src} alt={d.image.alt} fill sizes="(min-width: 900px) 31vw, 92vw" className={s.img} />
                  <span className={s.shade} aria-hidden="true" />
                  <span className={s.body} data-depth>
                    <span className="eyebrow">{d.kicker}</span>
                    <span className={s.name}>{d.name}</span>
                    <span className={s.line}>{d.line}</span>
                    <span className={s.meta}>
                      <span>
                        {d.count} {d.unit}
                      </span>
                      <span className={s.arrow} aria-hidden="true">
                        →
                      </span>
                    </span>
                  </span>
                </Link>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
