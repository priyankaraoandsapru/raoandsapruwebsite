"use client";

import { Box, Marquee } from "@chakra-ui/react";
import Image from "next/image";
import { clients } from "@/data/content";

// Endless horizontal logo strip; pauses on hover/focus, faded edges. Zag's marquee respects reduced motion.
export function ClientsMarquee() {
  return (
    <Marquee.Root autoFill pauseOnInteraction speed={45} spacing="5rem" aria-label="Clients and collaborators">
      <Marquee.Edge side="start" />
      <Marquee.Viewport>
        <Marquee.Content>
          {clients.map((c) => (
            <Marquee.Item key={c.name}>
              <Box
                w={{ base: "120px", md: "160px" }}
                h="80px"
                position="relative"
                opacity={0.75}
                filter="grayscale(1)"
                transition="opacity 0.4s, filter 0.4s, transform 0.5s var(--ease)"
                _hover={{ opacity: 1, filter: "none", transform: "scale(1.12) rotateY(-12deg)" }}
                style={{ perspective: 600 }}
              >
                <Image src={c.logo} alt={c.name} fill sizes="160px" style={{ objectFit: "contain" }} />
              </Box>
            </Marquee.Item>
          ))}
        </Marquee.Content>
      </Marquee.Viewport>
      <Marquee.Edge side="end" />
    </Marquee.Root>
  );
}
