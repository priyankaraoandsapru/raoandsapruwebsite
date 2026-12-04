import { SimpleGrid, StatLabel, StatRoot, StatValueText } from "@chakra-ui/react";
import Link from "next/link";
import { EnquiryButton } from "@/components/Enquiry";
import { CountUp } from "@/components/CountUp";
import { ClientsMarquee } from "@/components/ClientsMarquee";
import { AwardsTimeline } from "@/components/AwardsTimeline";
import { FounderCards } from "@/components/FounderCards";
import { Hero } from "@/components/Hero";
import { MarqueeGrid } from "@/components/MarqueeGrid";
import { Reveal } from "@/components/Reveal";
import { awards, clients, impact, intro, services } from "@/data/content";
import { projects } from "@/data/projects";
import s from "./home.module.css";

export default function Home() {
  const featured = projects.filter((p) => p.featured);
  return (
    <>
      <Hero />

      <section className="section" aria-labelledby="intro-title">
        <div className={`container ${s.intro}`}>
          <Reveal>
            <p className="eyebrow">Who we are</p>
            <h2 id="intro-title" className="h2">
              {intro.heading}
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="lead">{intro.body}</p>
            <Link href="/about" className="text-link">
              Our story
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="section" aria-labelledby="work-title">
        <div className="container">
          <div className={s.sectionHead}>
            <div>
              <p className="eyebrow">Selected work</p>
              <h2 id="work-title" className="h2">
                Films, songs &amp; promos
              </h2>
            </div>
            <Link href="/work" className="btn btn--ghost">
              All work
            </Link>
          </div>
          <MarqueeGrid projects={featured} />
        </div>
      </section>

      <section className="section section--ivory" aria-labelledby="services-title">
        <div className="container">
          <p className="eyebrow">Capabilities</p>
          <h2 id="services-title" className="h2">
            What we make
          </h2>
          <ol className={s.services}>
            {services.map((sv, i) => (
              <li key={sv.id}>
                <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className="h3">{sv.title}</h3>
                <p>{sv.body}</p>
              </li>
            ))}
          </ol>
          <Link href="/services" className="btn btn--ghost" style={{ color: "var(--ink)" }}>
            Explore services
          </Link>
        </div>
      </section>

      {impact.approved && (
        <section className="section" aria-label="Our impact">
          <SimpleGrid className={`container ${s.stats}`} columns={{ base: 1, sm: 2, lg: 4 }} gap="6">
            {impact.stats.map((st) => (
              <StatRoot
                key={st.label}
                p="7"
                bg="linear-gradient(160deg, rgb(179 159 121 / 0.12), transparent 70%)"
                border="1px solid"
                borderColor="border"
                rounded="md"
                transition="border-color 0.5s, transform 0.6s var(--ease)"
                _hover={{ borderColor: "gold", transform: "translateY(-6px)" }}
              >
                <StatValueText className={s.statValue}>
                  <CountUp value={st.value} />
                </StatValueText>
                <StatLabel color="ivoryMuted" fontSize="sm">
                  {st.label}
                </StatLabel>
              </StatRoot>
            ))}
          </SimpleGrid>
        </section>
      )}

      <section className="section" aria-labelledby="founders-title">
        <div className="container">
          <p className="eyebrow">The directors</p>
          <h2 id="founders-title" className="h2">
            Founded by Radhika Rao &amp; Vinay Sapru
          </h2>
          <FounderCards />
          <Link href="/about" className="text-link">
            Read their story
          </Link>
        </div>
      </section>

      {awards.length > 0 && (
        <section className="section" aria-labelledby="awards-title">
          <div className="container">
            <p className="eyebrow">Recognition</p>
            <h2 id="awards-title" className="h2">
              Awards
            </h2>
            <AwardsTimeline />
          </div>
        </section>
      )}

      {clients.length > 0 && (
        <section className="section" aria-labelledby="clients-title">
          <div className="container">
            <p id="clients-title" className="eyebrow">Clients &amp; collaborators</p>
          </div>
          <ClientsMarquee />
        </section>
      )}

      <section className={`section ${s.cta}`} aria-labelledby="cta-title">
        <div className="container">
          <Reveal>
            <h2 id="cta-title" className="display">
              Have a story to tell?
            </h2>
            <EnquiryButton className="btn btn--gold" />
          </Reveal>
        </div>
      </section>
    </>
  );
}
