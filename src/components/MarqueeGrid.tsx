import type { Project } from "@/data/projects";
import { ProjectCard } from "./ProjectCard";
import s from "./MarqueeGrid.module.css";

const MIN_PER_COL = 3; // enough card height to always overflow the column window, so the loop never shows a gap

// Cards split into up to 3 columns, each scrolling vertically on an endless loop (middle column runs the other way).
// Hovering or focusing a column pauses only that column. Phones and reduced-motion users get a plain stacked list.
export function MarqueeGrid({ projects, headingLevel = "h3" }: { projects: Project[]; headingLevel?: "h2" | "h3" }) {
  const n = Math.min(3, projects.length);
  const cols = Array.from({ length: n }, (_, c) => projects.filter((_, i) => i % n === c));

  return (
    <div className={s.grid} style={{ "--cols": n } as React.CSSProperties}>
      {cols.map((items, c) => {
        // repeat short columns so they still fill the window (e.g. a filter with only 2 projects)
        let loop = items;
        while (loop.length < MIN_PER_COL) loop = loop.concat(items);
        return (
          <div
            key={c}
            className={`${s.col} ${c % 2 ? s.reverse : ""}`}
            style={{ "--dur": `${loop.length * 7}s` } as React.CSSProperties}
          >
            <div className={s.track}>
              {items.map((p) => (
                <ProjectCard key={p.slug} project={p} headingLevel={headingLevel} />
              ))}
              {/* visual-only copies that make the loop seamless; hidden from screen readers and tab order */}
              <div className={s.copy} aria-hidden="true" inert>
                {loop.slice(items.length).concat(loop).map((p, i) => (
                  <ProjectCard key={i} project={p} headingLevel={headingLevel} />
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
