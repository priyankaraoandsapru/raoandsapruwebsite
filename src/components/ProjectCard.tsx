import Link from "next/link";
import { categoryLabel, type Project } from "@/data/projects";
import { Frame } from "./Frame";
import s from "./ProjectCard.module.css";
import { Tilt } from "./Tilt";

export function ProjectCard({
  project,
  headingLevel = "h3",
  caption,
}: {
  project: Project;
  headingLevel?: "h2" | "h3";
  caption?: string; // replaces the category line, e.g. "Written & Directed by …"; the project's own homeCaption wins
}) {
  const H = headingLevel;
  return (
    <article className={s.card}>
      <Link href={`/work/${project.slug}`} className={s.link}>
        <Tilt>
          <Frame
            image={project.image}
            label="Approved still needed"
            ratio="4 / 5"
            sizes="(min-width: 640px) 33vw, 100vw"
          />
        </Tilt>
        {/* Title and category always visible; hover only adds polish. */}
        <div className={s.meta}>
          <p className={s.cat}>
            {caption ? project.homeCaption || caption : categoryLabel(project.category)}
            {project.year && <span> · {project.year}</span>}
          </p>
          <H className={s.title}>{project.title}</H>
        </div>
      </Link>
    </article>
  );
}
