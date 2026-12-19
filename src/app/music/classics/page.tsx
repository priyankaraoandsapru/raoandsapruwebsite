import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/Headings";
import { SongCard } from "@/components/SongCard";
import { getData } from "@/data/getData";
import { classicGroups, classicKinds, classicUrl, kindTitle } from "@/data/projects";
import s from "@/components/Division.module.css";

export const metadata: Metadata = {
  title: "Our Classics · RSF Music",
  description:
    "Our classics with Asha Bhosle, Jagjit Singh, Pankaj Udhas, Falguni Pathak & all the legends, produced & directed by Radhika Rao & Vinay Sapru.",
  alternates: { canonical: "/music/classics" },
};

// Every classic song, grouped by legend (the header's "Our Classics" dropdown links to each group).
export default async function ClassicsPage() {
  const { classics, musicTexts: t } = await getData();
  return (
    <div className="container page-top section">
      <PageHead sub={t.classicsSubtitle} title={t.classicsTitle} />
      <ul className={s.chips} aria-label="Classic songs by type">
        {classicKinds.map((k) => (
          <li key={k.id}>
            <Link href={`/music/classics/${k.slug}`} className="btn btn--ghost">
              {kindTitle(k, t)}
            </Link>
          </li>
        ))}
      </ul>
      <hr className="rule" />
      {classicGroups(classics, t).map((g) => (
        <section key={g.id} id={g.id} className={s.classicGroup} aria-labelledby={`${g.id}-title`}>
          {g.type && <p className="eyebrow">{g.type}</p>}
          <h2 id={`${g.id}-title`} className="h2">
            {g.title}
          </h2>
          <ul className={s.songGrid}>
            {g.items.map((c, i) => (
              <li key={`${c.title}-${i}`}>
                <SongCard title={c.title} sub={c.artists} id={c.youtubeId} href={classicUrl(c)} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!classics.length && <p className="pending">Classic songs to be added</p>}
    </div>
  );
}
