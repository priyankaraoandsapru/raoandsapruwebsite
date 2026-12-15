"use client";

import { Badge, Box, Button, Card, Heading, Text } from "@chakra-ui/react";
import Image from "next/image";
import NextLink from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import type { Img } from "@/data/projects";
import { Reveal } from "./Reveal";
import s from "./SnakeTimeline.module.css";

export type SnakeItem = {
  year?: number;
  label?: string; // big gold marker; defaults to the year
  title?: string;
  badge?: string;
  text: ReactNode;
  icon?: ReactNode;
  image?: Img;
  id?: string; // anchor target, e.g. "story-3"
  long?: boolean; // only long items get clamped + Read more
  href?: string; // makes the whole card a link to a detail page (replaces Read more)
};

const PER_ROW = 3;

// Serpentine timeline: rows run left→right, then right→left, joined by rounded turns at the row ends.
// Below 1024px it becomes a single vertical line. Order in the DOM (and for screen readers) stays chronological.
// `clamp` shortens long text to that many lines with a Read more toggle (full text stays in the HTML).
export function SnakeTimeline({
  items,
  label,
  clamp,
  headingLevel = "h3",
}: {
  items: SnakeItem[];
  label: string;
  clamp?: number;
  headingLevel?: "h2" | "h3";
}) {
  const rows = Array.from({ length: Math.ceil(items.length / PER_ROW) }, (_, r) => items.slice(r * PER_ROW, r * PER_ROW + PER_ROW));
  return (
    <ol className={s.snake} aria-label={label}>
      {rows.map((row, r) => (
        <li key={r} className={`${s.row} ${r % 2 ? s.rtl : ""}`} style={{ "--k": row.length } as CSSProperties}>
          <ol className={s.cells} start={r * PER_ROW + 1}>
            {row.map((it, j) => {
              const i = r * PER_ROW + j;
              return (
                <li key={it.id ?? `${it.year}-${i}`} id={it.id} className={s.cell}>
                  <span className={s.dot} aria-hidden="true" />
                  <Reveal delay={(i % PER_ROW) * 0.12}>
                    <SnakeCard item={it} clamp={clamp} headingLevel={headingLevel} />
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </li>
      ))}
    </ol>
  );
}

function SnakeCard({ item: it, clamp, headingLevel }: { item: SnakeItem; clamp?: number; headingLevel: "h2" | "h3" }) {
  const [open, setOpen] = useState(false);
  const marker = it.label ?? it.year;
  const clamped = clamp && (it.long || it.href);
  return (
    <Card.Root
      className={`${s.card} group`}
      bg="linear-gradient(160deg, rgb(179 159 121 / 0.14), rgb(255 255 255 / 0.02) 60%)"
      border="1px solid"
      borderColor="gold.muted"
      color="ivory"
      rounded="md"
      overflow="hidden"
    >
      {it.image && (
        <Box position="relative" aspectRatio="16 / 10" overflow="hidden" bg="bg.panel">
          <Box position="absolute" inset="0" transition="transform 1s var(--ease)" _groupHover={{ transform: "scale(1.08)" }}>
            <Image src={it.image.src} alt={it.image.alt} fill sizes="(min-width: 1024px) 30vw, 100vw" style={{ objectFit: "contain", background: "#0b0a09" }} />
          </Box>
          <Box position="absolute" inset="0" bg="linear-gradient(transparent 55%, rgb(0 0 0 / 0.6))" />
        </Box>
      )}
      <Card.Body p="6" gap="2" position="relative">
        <Text aria-hidden="true" className={s.watermark}>
          {marker}
        </Text>
        {it.icon}
        <Text fontFamily="heading" fontSize="4xl" lineHeight="1" color="gold" m="0">
          {marker}
        </Text>
        {it.title && (
          <Heading as={headingLevel} fontSize="2xl" fontWeight="400" lineHeight="1.2" m="0">
            {it.href ? (
              // stretched link: the ::after covers the whole card, so the card is one click target
              <NextLink href={it.href} className={s.stretched}>
                {it.title}
              </NextLink>
            ) : (
              it.title
            )}
          </Heading>
        )}
        {it.badge && (
          <Badge alignSelf="start" variant="subtle" colorPalette="gold" color="ivory" px="2.5" py="1" letterSpacing="0.06em">
            {it.badge}
          </Badge>
        )}
        <Text as="div" color="ivoryMuted" m="0" lineClamp={clamped && !open ? clamp : undefined} css={{ "& p": { margin: "0 0 0.75em" } }}>
          {it.text}
        </Text>
        {it.href && (
          <Text as="span" color="gold" fontSize="xs" letterSpacing="0.16em" textTransform="capitalize" aria-hidden="true" transition="transform 0.4s var(--ease)" _groupHover={{ transform: "translateX(6px)" }}>
            Read the story →
          </Text>
        )}
        {clamped && !it.href && (
          <Button
            variant="plain"
            alignSelf="start"
            p="0"
            h="auto"
            color="gold"
            fontSize="xs"
            letterSpacing="0.16em"
            textTransform="capitalize"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            _hover={{ color: "ivory" }}
          >
            {open ? "Show less ↑" : "Read more ↓"}
          </Button>
        )}
      </Card.Body>
    </Card.Root>
  );
}
