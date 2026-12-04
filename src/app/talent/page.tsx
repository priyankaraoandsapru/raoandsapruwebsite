import { Badge, HStack, Heading, Text } from "@chakra-ui/react";
import type { Metadata } from "next";
import { Frame } from "@/components/Frame";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";
import { Tilt } from "@/components/Tilt";
import { site } from "@/config/site";
import { talent, talentIntro } from "@/data/talent";
import s from "./talent.module.css";

export const metadata: Metadata = {
  title: "RSF Music Talent: Singers & Artists",
  description:
    "The RSF Music roster from Rao & Sapru Films: singers Rameez Sabri, Sohail Sabri, Divyanck, Raahi, Aditya Rana, Shreya Awasthi, Deepshikha Raina, Shilpa Surroch, Sejal Keshari, Anjali Gaikwad, Esha Gaur and Pratigya.",
  alternates: { canonical: "/talent" },
  openGraph: { url: "/talent", images: [talent[0].image.src] },
};

const groups = [
  { id: "male", title: "Singers" },
  { id: "female", title: "Female singers" },
] as const;

export default function TalentPage() {
  return (
    <div className="container page-top section">
      <p className="eyebrow">RSF Music</p>
      <h1 className="display">Our Talent</h1>
      <p className="lead">{talentIntro}</p>
      <p className="pending">Roster and representation to be confirmed by the company</p>

      {groups.map((g) => (
        <section key={g.id} aria-labelledby={`t-${g.id}`} className="section">
          <HStack gap="4" align="center">
            <Heading as="h2" id={`t-${g.id}`} fontSize={{ base: "4xl", md: "5xl" }} fontWeight="400" m="0">
              {g.title}
            </Heading>
            <Badge variant="outline" colorPalette="gold" rounded="full" px="3" py="1" fontSize="sm">
              {talent.filter((t) => t.group === g.id).length} artists
            </Badge>
          </HStack>
          <ul className={s.grid}>
            {talent
              .filter((t) => t.group === g.id)
              .map((t, i) => (
                <li key={t.name}>
                  <Reveal delay={(i % 4) * 0.08}>
                    <a href={t.instagram} target="_blank" rel="noopener noreferrer" className={s.card}>
                      <Tilt max={10}>
                        <Frame image={t.image} label="" ratio="4 / 5" sizes="(min-width: 1024px) 25vw, 50vw" />
                        <Text as="span" className={s.name} data-depth>
                          {t.name}
                          <Text as="span" display="block" fontFamily="body" fontSize="xs" letterSpacing="0.16em" textTransform="uppercase" color="gold">
                            Instagram →
                          </Text>
                        </Text>
                      </Tilt>
                      <span className="sr-only"> on Instagram (opens in a new tab)</span>
                    </a>
                  </Reveal>
                </li>
              ))}
          </ul>
        </section>
      ))}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "RSF Music talent roster",
          itemListElement: talent.map((t, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Person",
              name: t.name,
              jobTitle: "Singer",
              image: new URL(t.image.src, site.url).toString(),
              sameAs: [t.instagram],
              affiliation: { "@type": "Organization", name: site.legalName },
            },
          })),
        }}
      />
    </div>
  );
}
