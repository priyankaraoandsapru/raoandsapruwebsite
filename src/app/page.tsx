import Link from "next/link";
import { AutoSlider } from "@/components/AutoSlider";
import { ContactPanel } from "@/components/ContactPanel";
import { DivisionDoors } from "@/components/DivisionDoors";
import { FounderCards } from "@/components/FounderCards";
import { Highlights } from "@/components/Highlights";
import { ProjectMarquee } from "@/components/ProjectMarquee";
import { ReleaseHero } from "@/components/ReleaseHero";
import { Reveal } from "@/components/Reveal";
import { TextZoom } from "@/components/TextZoom";
import { WorkTabs } from "@/components/WorkTabs";
import { YouTubePlayer } from "@/components/YouTubePlayer";
import { getData } from "@/data/getData";
import { divisionProjects } from "@/data/projects";
import s from "./home.module.css";

// Landing page: new release → Films / Music doors → highlights → promos → zoom into Films & Music tabs → team → contact.
export default async function Home() {
  const { projects, newRelease, promoVideos } = await getData();
  // the projects ticked for the strip in the admin, else the Promos category
  const picked = projects.filter((p) => p.homePromo);
  const promos = picked.length ? picked : projects.filter((p) => p.category === "promo");
  return (
    <>
      {newRelease && <ReleaseHero release={newRelease} />}
      <DivisionDoors />
      <Highlights />

      {promoVideos.length > 0 && (
        <section className="section" aria-labelledby="promo-videos-title">
          <div className={`container ${s.sectionHead}`}>
            <Reveal>
              <p className="eyebrow">Produced & Directed by Us</p>
              <h2 id="promo-videos-title" className="h2">
                Promo Videos
              </h2>
            </Reveal>
          </div>
          <AutoSlider label="Promo videos" width={{ base: "300px", md: "440px" }}>
            {promoVideos.map((v, i) => (
              <article key={i} className={s.promo}>
                <div className={s.video}>
                  {v.youtubeId ? (
                    <YouTubePlayer id={v.youtubeId} title={v.title} />
                  ) : (
                    v.video && <video src={v.video.src} controls preload="metadata" playsInline aria-label={v.title} />
                  )}
                </div>
                <h3 className={s.promoTitle}>{v.title}</h3>
                {v.description && <p className={s.promoText}>{v.description}</p>}
              </article>
            ))}
          </AutoSlider>
        </section>
      )}

      <section className="section" aria-labelledby="promo-title">
        <div className={`container ${s.sectionHead}`}>
          <Reveal>
            <p className="eyebrow">Produced / Directed by us</p>
            <h2 id="promo-title" className="h2">
              Songs
            </h2>
          </Reveal>
          <Link href={picked.length ? "/music" : "/music#promo"} className="btn btn--ghost">
            {picked.length ? "All RSF Music" : "All promos"}
          </Link>
        </div>
        <ProjectMarquee projects={promos} label="Songs" caption="Written & Directed by Radhika Rao & Vinay Sapru" />
      </section>

      {/* Dark → ivory hand-off: fly through the "I" of MUSIC into the ivory tabs section below. */}
      <TextZoom lines={["Our", "Films &", "Mus[i]c"]} color="#f5f1e9" />

      <section className="section section--ivory" aria-labelledby="work-title">
        <div className="container">
          <p className="eyebrow">Our work</p>
          <h2 id="work-title" className="h2">
            Films &amp; Music
          </h2>
          <WorkTabs
            tabs={[
              { value: "films", label: "Films", projects: divisionProjects(projects, "films") },
              { value: "music", label: "Music", projects: divisionProjects(projects, "music") },
            ]}
          />
        </div>
      </section>

      <section className="section" aria-labelledby="team-title">
        <div className="container">
          <Reveal>
            <p className="eyebrow">The directors</p>
            <h2 id="team-title" className="h2">
              Meet the Team
            </h2>
          </Reveal>
          <FounderCards />
          <Link href="/about" className="text-link">
            Read their story
          </Link>
        </div>
      </section>

      <section className="section" aria-labelledby="contact-title">
        <div className="container">
          <Reveal>
            <p className="eyebrow">Contact us</p>
            <h2 id="contact-title" className="h2">
              Have a story to tell?
            </h2>
          </Reveal>
          <ContactPanel />
        </div>
      </section>
    </>
  );
}
