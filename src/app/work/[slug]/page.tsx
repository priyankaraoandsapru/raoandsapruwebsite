import { DataListItem, DataListItemLabel, DataListItemValue, DataListRoot } from "@chakra-ui/react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Frame } from "@/components/Frame";
import { JsonLd } from "@/components/JsonLd";
import { site } from "@/config/site";
import { ProjectCard } from "@/components/ProjectCard";
import { categoryLabel, getProject, projects, relatedProjects } from "@/data/projects";
import s from "./project.module.css";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const p = getProject((await params).slug);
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
  const p = getProject((await params).slug);
  if (!p) notFound();
  const related = relatedProjects(p);

  return (
    <article>
      <header className={`container page-top ${s.head}`}>
        <nav aria-label="Breadcrumb" className={s.crumbs}>
          <Link href="/work">Work</Link> <span aria-hidden="true">/</span>{" "}
          <Link href={`/work?category=${p.category}`}>{categoryLabel(p.category)}</Link>
        </nav>
        <h1 className="display">{p.title}</h1>
        <DataListRoot orientation="horizontal" size="lg" gap="3" mt="6">
          {[
            ["Category", categoryLabel(p.category)],
            ["Year", p.year],
            ["Our role", p.role],
          ].map(([label, value]) => (
            <DataListItem key={String(label)}>
              <DataListItemLabel color="gold" textTransform="uppercase" letterSpacing="0.16em" fontSize="xs" minW="8rem">
                {label}
              </DataListItemLabel>
              <DataListItemValue color="ivory">{value ?? <span className="pending">To confirm</span>}</DataListItemValue>
            </DataListItem>
          ))}
        </DataListRoot>
      </header>

      <div className={s.hero}>
        <Frame image={p.image} label="Approved key art / still needed" ratio="21 / 9" preload />
      </div>

      <div className={`container ${s.body}`}>
        <section aria-labelledby="synopsis">
          <h2 id="synopsis" className="h3">
            Synopsis
          </h2>
          {p.synopsis ? <p className="lead">{p.synopsis}</p> : <p className="pending">Approved synopsis needed</p>}
          {p.officialUrl && (
            <p>
              <a href={p.officialUrl} className="btn btn--gold" target="_blank" rel="noopener noreferrer">
                Watch official video<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          )}
          {p.videos && (
            <>
              <h2 className="h3">Watch</h2>
              <ul className={s.videos}>
                {p.videos.map((v) => (
                  <li key={v.url}>
                    <a href={v.url} target="_blank" rel="noopener noreferrer">
                      {v.title}
                      <span className="sr-only"> (opens YouTube in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section aria-labelledby="credits">
          <h2 id="credits" className="h3">
            Credits
          </h2>
          {p.credits.length ? (
            <DataListRoot size="lg" gap="5">
              {p.credits.map((c) => (
                <DataListItem key={c.role + c.name} borderTop="1px solid" borderColor="border" pt="4">
                  <DataListItemLabel color="gold" textTransform="uppercase" letterSpacing="0.16em" fontSize="xs">
                    {c.role}
                  </DataListItemLabel>
                  <DataListItemValue color="ivory">{c.name}</DataListItemValue>
                </DataListItem>
              ))}
            </DataListRoot>
          ) : (
            <p className="pending">Verified credits needed</p>
          )}
        </section>
      </div>

      {p.gallery.length > 0 && (
        <section className="container section" aria-label="Gallery">
          <div className={s.gallery}>
            {p.gallery.map((g) => (
              <Frame key={g.src} image={g} label="" ratio="3 / 2" sizes="(min-width: 768px) 50vw, 100vw" />
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="container section" aria-labelledby="related">
          <h2 id="related" className="h2">
            Related work
          </h2>
          <div className={s.related}>
            {related.map((r) => (
              <ProjectCard key={r.slug} project={r} />
            ))}
          </div>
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
