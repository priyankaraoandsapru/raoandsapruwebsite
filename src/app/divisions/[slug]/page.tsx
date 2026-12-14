import { Tabs } from "@chakra-ui/react";
import type { Metadata } from "next";
import Image from "next/image";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { DivisionList } from "@/components/DivisionList";
import { EnquiryButton } from "@/components/Enquiry";
import { ProjectCard } from "@/components/ProjectCard";
import { ShotsGallery } from "@/components/ShotsGallery";
import { TalentGrid } from "@/components/TalentGrid";
import { site } from "@/config/site";
import { divisionBySlug } from "@/data/divisions";
import { atLeastOne, getData } from "@/data/getData";
import type { Project } from "@/data/projects";
import s from "./division.module.css";

export async function generateStaticParams() {
  return atLeastOne((await getData()).divisions.map((d) => ({ slug: d.slug })), { slug: "none" });
}

export async function generateMetadata({
  params,
}: PageProps<"/divisions/[slug]">): Promise<Metadata> {
  const d = divisionBySlug((await getData()).divisions, (await params).slug);
  if (!d) return {};
  return {
    title: `${d.title} · Divisions`,
    description: d.intro,
    alternates: { canonical: `/divisions/${d.slug}` },
  };
}

const idOf = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const projectsOf = (projects: Project[], slugs: string[]) =>
  slugs
    .map((slug) => projects.find((p) => p.slug === slug))
    .filter((p) => p !== undefined);

export default async function DivisionPage({
  params,
}: PageProps<"/divisions/[slug]">) {
  const { divisions, projects, singers, socials, contact } = await getData();
  const d = divisionBySlug(divisions, (await params).slug);
  if (!d) notFound();
  const posters = projectsOf(projects, d.heroFilms ?? []).filter((p) => p.image);
  const roster = singers.filter((p) => p.photo);
  const wall =
    d.heroGrid === "talent"
      ? roster.slice(0, 8).map((p) => p.photo!.src)
      : d.heroGrid === "catalogue"
        ? projects.flatMap((p) => (p.image ? [p.image.src] : [])).slice(0, 24)
        : [];
  const email = contact.email;
  const overviewTitle = d.overviewTitle ?? "Overview";
  const shown = d.readMore ? d.overview.slice(0, d.readMore) : d.overview;
  const more = d.readMore ? d.overview.slice(d.readMore) : [];
  // in-page links for the sub-menu bar, in page order
  const anchors = [
    overviewTitle || null,
    ...(d.notices ?? []).map((n) => n.title),
    d.gallery?.title,
    ...(d.facilities ?? []).map((f) => f.title),
    d.steps?.title,
    d.testimonials ? "Testimonials" : null,
    d.socials ? "Connect with us" : null,
  ].filter((t): t is string => !!t);

  return (
    <div className={s.page}>
      <section
        className={s.hero}
        data-posters={posters.length ? "" : undefined}
      >
        {wall.length > 0 ? (
          <ul className={s.wall} data-kind={d.heroGrid} aria-hidden="true">
            {wall.map((src) => (
              <li key={src}>
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes={d.heroGrid === "talent" ? "13vw" : "9vw"}
                />
              </li>
            ))}
          </ul>
        ) : (
          <Image
            src={d.image}
            alt=""
            fill
            preload
            sizes="100vw"
            className={s.heroBg}
          />
        )}
        <div className={`container ${s.heroInner}`}>
          {posters.length > 0 && (
            <ul className={s.posters}>
              {posters.map((p) => (
                <li key={p.slug}>
                  <Image
                    src={p.image!.src}
                    alt={p.image!.alt}
                    fill
                    sizes="180px"
                  />
                </li>
              ))}
            </ul>
          )}
          {d.heroHeadline && (
            <div className={s.headline}>
              <p>{d.heroHeadline.kicker}</p>
              <p>{d.heroHeadline.heading}</p>
            </div>
          )}
          {d.heroLogo && (
            <div className={s.heroLogo} aria-hidden="true">
              <Image src={site.logo.divisionSrc} alt="" width={110} height={110} />
              <span>{d.heroLogo}</span>
            </div>
          )}
          <h1 className={s.title}>{d.title}</h1>
        </div>
      </section>

      {d.subnav && (
        <nav className={s.subnav} aria-label={`${d.title} sections`}>
          <ul className="container">
            {anchors.map((t) => (
              <li key={t}>
                <a href={`#${idOf(t)}`}>{t}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <section className="section section--ivory">
        <div className="container">
          {overviewTitle && (
            <h2 className={s.secTitle} id={idOf(overviewTitle)}>
              {overviewTitle}
            </h2>
          )}
          <div className={s.overview}>
            <div>
              <p className="pending">Details to be confirmed by the company</p>
              {shown.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {more.length > 0 && (
                <details className={s.more}>
                  <summary className="btn btn--gold">Read more</summary>
                  {more.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </details>
              )}
              <p>
                <strong>What we do:</strong> {d.services.join(", ")}.
              </p>
              {d.writeIn && email && (
                <p>
                  {d.writeIn}{" "}
                  <a className={s.mail} href={`mailto:${email}`}>
                    {email}
                  </a>
                </p>
              )}
              {d.pointOfContact !== false && (
                <div className={s.contact}>
                  <strong>Point of Contact</strong>
                  {d.contacts.map((c) => (
                    <div key={c}>{c}</div>
                  ))}
                  {d.contactEmail && email && (
                    <a className={s.mail} href={`mailto:${email}`}>
                      {email}
                    </a>
                  )}
                </div>
              )}
              {d.link ? (
                <>
                  {d.link.note && <p>{d.link.note}</p>}
                  <NextLink className="btn btn--gold" href={d.link.href}>
                    {d.link.label}
                  </NextLink>
                </>
              ) : (
                d.overviewButton !== false && (
                  <EnquiryButton>Contact Us</EnquiryButton>
                )
              )}
            </div>
            <div className={s.badge} aria-hidden="true">
              <span className={s.badgeLogo}>
                <Image src={site.logo.divisionSrc} alt="" width={110} height={110} />
              </span>
              <span>{d.badge ?? d.title}</span>
            </div>
          </div>
          {d.footnote && (
            <p className={s.footnote}>
              {d.footnote.text} <strong>{d.footnote.strong}</strong>, please{" "}
              <NextLink href={d.footnote.href} className={s.mail}>
                click here
              </NextLink>
            </p>
          )}
        </div>
      </section>

      {d.notices?.map((n) => (
        <section key={n.title} className="section container">
          <h2 className={s.secTitle} id={idOf(n.title)}>
            {n.title}
          </h2>
          {n.text.map((t) => (
            <p key={t} className="muted">
              {t}
            </p>
          ))}
          {n.button && (
            <p className={s.center}>
              <NextLink className="btn btn--gold" href={n.button.href}>
                {n.button.label}
              </NextLink>
            </p>
          )}
        </section>
      ))}

      {d.filmSets?.map((set) => (
        <section key={set.title} className="section container">
          <h2 className={s.secTitle}>{set.title}</h2>
          <ul className={s.grid4}>
            {projectsOf(projects, set.slugs).map((p) => (
              <li key={p.slug}>
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      {d.talent && (
        <section className="section container">
          <h2 className={s.secTitle}>Our Artists</h2>
          <TalentGrid people={roster.slice(0, 8)} />
          <p className={s.center}>
            <NextLink className="btn btn--ghost" href="/artists">
              All RSF Talents
            </NextLink>
          </p>
        </section>
      )}

      {d.gallery && (
        <section className="section container">
          <h2 className={s.secTitle} id={idOf(d.gallery.title)}>
            {d.gallery.title}
          </h2>
          <ShotsGallery shots={d.gallery.shots} />
        </section>
      )}

      {d.highlights && (
        <section className="section">
          <h2 className={`container ${s.secTitle}`}>{d.highlights.title}</h2>
          <div className={s.highlights}>
            {d.highlights.items.map((h) => (
              <div key={h.src} className={s.highlight}>
                <Image src={h.src} alt={h.alt} width={0} height={0} sizes="(min-width: 701px) 440px, 100vw" className={s.natural} />
                <p>{h.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {d.offices && (
        <section className="section section--ivory">
          <div className="container">
            <h2 className={s.secTitle}>{d.offices.title}</h2>
            <ul className={s.grid4}>
              {d.offices.items.map((o) => (
                <li key={o.name} className={s.office}>
                  <h3>{o.name}</h3>
                  {o.lines.map((l) => (
                    <p key={l}>{l}</p>
                  ))}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {d.facilities?.map((set) => (
        <section key={set.title} className="section container">
          <h2 className={s.secTitle} id={idOf(set.title)}>
            {set.title}
          </h2>
          <Tabs.Root
            defaultValue={set.items[0].name}
            orientation="vertical"
            variant="plain"
            className={s.tabs}
          >
            <Tabs.List className={s.tabList}>
              {set.items.map((f) => (
                <Tabs.Trigger key={f.name} value={f.name} className={s.tab}>
                  {f.name}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
            {set.items.map((f) => (
              <Tabs.Content
                key={f.name}
                value={f.name}
                className={s.panel}
                data-image={f.src ? "" : undefined}
                p="6"
              >
                <div>
                  <h3>{f.name}</h3>
                  <ul>
                    {f.detail.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
                {f.src && (
                  <div className={s.panelImg}>
                    <Image src={f.src} alt="" fill sizes="280px" />
                  </div>
                )}
              </Tabs.Content>
            ))}
          </Tabs.Root>
        </section>
      ))}

      {d.photos && (
        <section className="section container">
          <h2 className={s.secTitle}>{d.photos.title}</h2>
          <ul className={s.grid4}>
            {d.photos.items.map((p) => (
              <li key={p.src} className={s.photo}>
                <figure>
                  <div className={s.photoImg}>
                    <Image
                      src={p.src}
                      alt={p.alt}
                      fill
                      sizes="(min-width: 900px) 25vw, 90vw"
                    />
                  </div>
                  <figcaption>{p.alt}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      {d.banner && (
        <section className="section">
          <h2 className={`container ${s.secTitle}`}>{d.banner.title}</h2>
          <div className={s.banner}>
            <Image src={d.banner.src} alt="" width={0} height={0} sizes="(min-width: 701px) 440px, 100vw" className={s.natural} />
            <div className={s.bannerText}>
              <h3>{d.banner.heading}</h3>
              <p>{d.banner.text}</p>
            </div>
          </div>
        </section>
      )}

      {d.steps && (
        <section className="section container">
          <h2 className={s.secTitle} id={idOf(d.steps.title)}>
            {d.steps.title}
          </h2>
          <p className="muted">{d.steps.intro}</p>
          <ol className={s.steps}>
            {d.steps.items.map((st) => (
              <li key={st.title}>
                <h3>{st.title}</h3>
                <p>{st.text}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {d.testimonials && (
        <section className="section container">
          <h2 className={s.secTitle} id="testimonials">
            Testimonials
          </h2>
          <p className="pending">
            Testimonials will appear here once real quotes are collected from
            people the foundation has helped
          </p>
        </section>
      )}

      {d.socials && (
        <section className="section container">
          <h2 className={s.secTitle} id="connect-with-us">
            Connect with us
          </h2>
          <ul className={s.socials}>
            {socials
              .filter((x) => x.href)
              .map((x) => (
                <li key={x.label}>
                  <a href={x.href} target="_blank" rel="noopener noreferrer">
                    {x.name ?? x.label}
                  </a>
                </li>
              ))}
          </ul>
        </section>
      )}

      <section className="section container">
        <h2 className={s.secTitle}>All Divisions</h2>
        <DivisionList current={d.slug} />
      </section>

      {!d.noCta && (
        <section className={`section container ${s.cta}`}>
          <h2>Interested in working together?</h2>
          <EnquiryButton>Contact Us</EnquiryButton>
        </section>
      )}
    </div>
  );
}
