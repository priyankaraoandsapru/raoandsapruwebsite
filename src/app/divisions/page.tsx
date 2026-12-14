import { Box, SimpleGrid, Text } from "@chakra-ui/react";
import type { Metadata } from "next";
import Image from "next/image";
import NextLink from "next/link";
import { DivisionList } from "@/components/DivisionList";
import { getData } from "@/data/getData";

export const metadata: Metadata = {
  title: "Divisions",
  description: "Production, distribution, studios, post, marketing, licensing, digital, talent, live events and more at Rao & Sapru Films.",
  alternates: { canonical: "/divisions" },
};

export default async function DivisionsPage() {
  const { divisions } = await getData();
  return (
    <div className="container page-top section">
      <p className="eyebrow">Rao &amp; Sapru Films</p>
      <h1 className="display">Divisions</h1>
      <p className="lead">Every part of the company, from the first draft to the audience.</p>
      <p className="pending">Division details to be confirmed by the company</p>
      <hr className="rule" />
      <DivisionList />
      <hr className="rule" />
      <SimpleGrid as="ul" listStyleType="none" p="0" m="0" columns={{ base: 1, md: 2, xl: 3 }} gap="6">
        {divisions.map((d) => (
          <li key={d.slug}>
            <Box asChild display="block" className="group" textDecoration="none" color="ivory" border="1px solid" borderColor="border" rounded="md" overflow="hidden" transition="border-color 0.4s" _hover={{ borderColor: "gold" }}>
              <NextLink href={`/divisions/${d.slug}`}>
                <Box position="relative" aspectRatio="16 / 9" overflow="hidden">
                  <Box position="absolute" inset="0" transition="transform 1s var(--ease)" _groupHover={{ transform: "scale(1.06)" }}>
                    <Image src={d.image} alt="" fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" style={{ objectFit: "contain", background: "#0b0a09" }} />
                  </Box>
                </Box>
                <Box p="5">
                  <Text as="h2" fontFamily="heading" fontSize="2xl" m="0" color="ivory" _groupHover={{ color: "gold" }}>{d.title}</Text>
                  <Text color="ivoryMuted" m="0" mt="2">{d.intro}</Text>
                </Box>
              </NextLink>
            </Box>
          </li>
        ))}
      </SimpleGrid>
    </div>
  );
}
