import { JsonLd } from "./JsonLd";
import { Reveal } from "./Reveal";
import { site } from "@/config/site";
import { services } from "@/data/content";
import { getData } from "@/data/getData";
import s from "./Faq.module.css";

const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : xs[0]);
export async function Faq() {
  const { projects, awards, founders, singers } = await getData();
  const films = projects.filter((p) => p.category === "feature-films").sort((a, b) => (a.year ?? 0) - (b.year ?? 0));
  const salman = ["dabangg-songs", "dabangg-2-songs", "dabangg-3-songs", "jai-ho-songs", "prem-ratan-dhan-payo-songs"]
    .map((slug) => projects.find((p) => p.slug === slug)?.title.split(":")[0])
    .filter((t): t is string => !!t);
  const awardBodies = [...new Set(awards.map((a) => a.body))];

  // Questions people (and answer engines) ask, answered only from the site's own data.
  const faqs = [
    {
      q: `Who founded ${site.name}?`,
      a: `${site.name} was founded by directors ${list(founders.map((f) => f.name))}, who write, direct and produce together.`,
    },
    {
      q: "Which feature films have Radhika Rao and Vinay Sapru directed?",
      a: `${list(films.map((f) => `${f.title} (${f.year})`))}.`,
    },
    {
      q: "Which famous music videos have they directed?",
      a: "Over 200 songs, including Kinna Sohna with Nusrat Fateh Ali Khan, Kaanta Laga, Yaad Piya Ki Aane Lagi, Maine Payal Hai Chhankai, Vaaste (1.8 billion YouTube views), Lut Gaye and Teri Aankhon Mein.",
    },
    {
      q: "Which Salman Khan songs did Rao & Sapru direct?",
      a: `Song sequences for ${list(salman)}, including the "Naina" songs of the Dabangg films, plus the songs of their first feature, Lucky: No Time for Love.`,
    },
    {
      q: "What awards have they won?",
      a: `Best Director awards from ${list(awardBodies)}, for ${list([...new Set(awards.map((a) => a.work))])}.`,
    },
    {
      q: "What is RSF Music?",
      a: `RSF Music is the music side of ${site.name}: music videos, feature-film songs, live events and promos, and a roster of singers including ${list(singers.slice(0, 4).map((x) => x.name))}.`,
    },
    {
      q: `How can I work with ${site.name}?`,
      a: `They make ${list(services.map((x) => x.title.toLowerCase()))}. Send an enquiry through the contact page at ${site.url}/contact.`,
    },
  ];

  return (
    <>
      <ul className={s.list}>
        {faqs.map((f, i) => (
          <li key={f.q}>
            <Reveal delay={(i % 3) * 0.06}>
              <details className={s.item} name="faq">
                <summary className={s.q}>{f.q}</summary>
                <p className={s.a}>{f.a}</p>
              </details>
            </Reveal>
          </li>
        ))}
      </ul>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
    </>
  );
}
