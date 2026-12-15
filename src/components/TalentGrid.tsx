import Image from "next/image";
import Link from "next/link";
import { personUrl, starRoles, type Person } from "@/data/people";
import { Reveal } from "./Reveal";
import { Tilt } from "./Tilt";
import s from "./TalentGrid.module.css";

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

// the admin's number, else the projects that credit them
const count = (p: Person) => p.rsfProjects || p.work.length;

const label = (p: Person) =>
  p.kind === "superstar"
    ? `${starRoles[p.role ?? ""]?.one ?? "Superstar"}${p.introduced ? " · Introduced by us" : ""}`
    : p.kind === "singer"
      ? "Singer"
      : `${p.gender === "female" ? "Actress" : "Actor"} · ${count(p)} ${count(p) === 1 ? "project" : "projects"} with us`;

// Portrait cards linking to each artist's page; the name sits below the photo, never on it.
export function TalentGrid({ people }: { people: Person[] }) {
  return (
    <ul className={s.grid}>
      {people.map((p, i) => (
        <li key={p.slug}>
          <Reveal delay={(i % 4) * 0.08}>
            <Link href={personUrl(p)} className={s.card}>
              <Tilt max={10}>
                <span className={s.portrait}>
                  {p.photo ? (
                    <Image src={p.photo.src} alt={p.photo.alt} fill sizes="(min-width: 1024px) 25vw, 50vw" />
                  ) : (
                    <span className={s.initials} aria-hidden="true">
                      {initials(p.name)}
                    </span>
                  )}
                </span>
              </Tilt>
              <span className={s.meta}>
                <span className={s.name}>{p.name}</span>
                <span className={s.kind}>{label(p)}</span>
              </span>
            </Link>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
