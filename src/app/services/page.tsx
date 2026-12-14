import { Badge, Box, CardBody, CardRoot, Heading, SimpleGrid, Text, Wrap } from "@chakra-ui/react";
import type { Metadata } from "next";
import Image from "next/image";
import { EnquiryButton } from "@/components/Enquiry";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";
import { Tilt } from "@/components/Tilt";
import { site } from "@/config/site";
import { getData } from "@/data/getData";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Film production, music videos, TV commercials and ad films, corporate and promo films, and live events with multi-camera production.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const { services } = await getData();
  return (
    <div className="container page-top section">
      <p className="eyebrow">Services</p>
      <h1 className="display">What we make</h1>
      <p className="lead">From the first draft to the final grade, directed by Radhika Rao &amp; Vinay Sapru.</p>
      <p className="pending">Service list to be confirmed by the company</p>
      <hr className="rule" />

      <SimpleGrid as="ul" listStyleType="none" p="0" m="0" columns={{ base: 1, md: 2, xl: 3 }} gap="8">
        {services.map((sv, i) => (
          <Box as="li" key={sv.id} id={sv.id} scrollMarginTop="120px">
            <Reveal delay={(i % 3) * 0.1}>
              <Tilt max={6}>
                <CardRoot
                  className="group"
                  overflow="hidden"
                  bg="bg.panel"
                  border="1px solid"
                  borderColor="border"
                  color="ivory"
                  rounded="md"
                  transition="border-color 0.5s, box-shadow 0.5s"
                  _hover={{ borderColor: "gold", boxShadow: "0 30px 60px -25px rgb(179 159 121 / 0.45)" }}
                >
                  <Box position="relative" aspectRatio="16 / 10" overflow="hidden">
                    <Box position="absolute" inset="0" transition="transform 1s var(--ease)" _groupHover={{ transform: "scale(1.08)" }}>
                      <Image src={sv.image.src} alt="" fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" style={{ objectFit: "contain", background: "#0b0a09" }} />
                    </Box>
                    <Box position="absolute" inset="0" bg="linear-gradient(transparent 40%, #0b0a09)" />
                    <Text
                      position="absolute"
                      left="6"
                      bottom="2"
                      m="0"
                      fontFamily="heading"
                      fontStyle="italic"
                      fontSize="5xl"
                      color="gold"
                      lineHeight="1"
                      data-depth
                    >
                      {String(i + 1).padStart(2, "0")}
                    </Text>
                  </Box>
                  <CardBody p="6" gap="3">
                    <Heading as="h2" fontSize="3xl" fontWeight="400" lineHeight="1.1" m="0">
                      {sv.title}
                    </Heading>
                    <Text color="ivoryMuted" m="0">
                      {sv.detail}
                    </Text>
                    <Wrap as="ul" listStyleType="none" p="0" m="0" gap="2" aria-label={`${sv.title} deliverables`}>
                      {sv.deliverables.map((d) => (
                        <Box as="li" key={d}>
                          <Badge variant="outline" colorPalette="gold" px="2.5" py="1" letterSpacing="0.04em">
                            {d}
                          </Badge>
                        </Box>
                      ))}
                    </Wrap>
                  </CardBody>
                </CardRoot>
              </Tilt>
            </Reveal>
          </Box>
        ))}
      </SimpleGrid>

      <Box mt="16" textAlign="center">
        <EnquiryButton />
      </Box>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: services.map((sv, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: { "@type": "Service", name: sv.title, description: sv.detail, provider: { "@id": `${site.url}/#org` } },
          })),
        }}
      />
    </div>
  );
}
