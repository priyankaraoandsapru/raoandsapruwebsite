"use client";

import { Badge, Box, Card, Heading, Link, SimpleGrid, Text } from "@chakra-ui/react";
import Image from "next/image";
import { founders } from "@/data/content";
import { Reveal } from "./Reveal";

// Founder cards: compact round portrait with a slowly rotating gold ring, short text on the home page, full bio on About.
export function FounderCards({ full = false }: { full?: boolean }) {
  return (
    <SimpleGrid columns={{ base: 1, lg: 2 }} gap="6" my="10">
      {founders.map((f, i) => (
        <Reveal key={f.name} delay={i * 0.15}>
          <Card.Root
            className="group"
            h="full"
            bg="linear-gradient(135deg, rgb(179 159 121 / 0.10), rgb(255 255 255 / 0.02) 60%)"
            border="1px solid"
            borderColor="rgb(245 241 233 / 0.12)"
            color="ivory"
            rounded="md"
            transition="transform 0.6s var(--ease), border-color 0.6s, box-shadow 0.6s"
            _hover={{
              transform: "translateY(-8px)",
              borderColor: "gold",
              boxShadow: "0 30px 60px -25px rgb(179 159 121 / 0.45)",
            }}
            _motionReduce={{ _hover: { transform: "none" } }}
          >
            <Card.Body flexDirection={{ base: "column", sm: "row" }} gap="7" alignItems={{ sm: "center" }} p={{ base: 6, md: 8 }}>
              <Box
                position="relative"
                flexShrink={0}
                boxSize={{ base: "130px", md: "160px" }}
                _before={{
                  content: '""',
                  position: "absolute",
                  inset: "-5px",
                  rounded: "full",
                  bgImage: "conic-gradient(from 0deg, #b39f79, transparent 35%, #b39f79 70%, transparent)",
                  animation: "spin 8s linear infinite",
                  _motionReduce: { animation: "none" },
                }}
              >
                <Box position="relative" boxSize="full" rounded="full" overflow="hidden" border="4px solid black">
                  <Box
                    position="absolute"
                    inset="0"
                    transition="transform 0.8s var(--ease)"
                    _groupHover={{ transform: "scale(1.08) rotate(-2deg)" }}
                  >
                    <Image src={f.portrait.src} alt={f.portrait.alt} fill sizes="160px" style={{ objectFit: "cover" }} />
                  </Box>
                </Box>
              </Box>

              <Box>
                <Badge bg="transparent" color="gold" border="1px solid" borderColor="gold" textTransform="uppercase" letterSpacing="0.14em" px="2.5" py="1">
                  {f.role}
                </Badge>
                <Heading as="h3" fontSize={{ base: "3xl", md: "4xl" }} fontWeight="400" lineHeight="1.1" mt="3" mb="3">
                  {f.name}
                </Heading>
                <Text color="ivoryMuted" fontSize="md" lineHeight="1.75" mb="4" maxW="52ch">
                  {full ? f.bio : f.summary}
                </Text>
                <Link href={f.imdb} target="_blank" rel="noopener noreferrer" color="gold" fontSize="sm" letterSpacing="0.12em" textTransform="uppercase">
                  {f.name} on IMDb →<span className="sr-only"> (opens in a new tab)</span>
                </Link>
              </Box>
            </Card.Body>
          </Card.Root>
        </Reveal>
      ))}
    </SimpleGrid>
  );
}
