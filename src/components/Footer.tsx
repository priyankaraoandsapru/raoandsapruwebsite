import { Box, Grid, Heading, Link, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import Image from "next/image";
import NextLink from "next/link";
import { EnquiryButton } from "@/components/Enquiry";
import { footerNav, site } from "@/config/site";
import { getData } from "@/data/getData";

const heading = {
  as: "h2",
  fontFamily: "body",
  fontSize: "xs",
  fontWeight: "500",
  letterSpacing: "0.22em",
  textTransform: "capitalize",
  color: "gold",
  mb: "4",
} as const;

// slide-right + gold on hover
const linkStyle = {
  display: "inline-block",
  py: "1.5",
  color: "ivoryMuted",
  textDecoration: "none",
  overflowWrap: "anywhere",
  transition: "color 0.3s, transform 0.4s var(--ease)",
  _hover: { color: "gold", transform: "translateX(6px)", textDecoration: "none" },
} as const;

// brand marks shown inline in the Demographics lines
const platformIcon = {
  youtube: (
    <svg viewBox="0 0 28 20" width="1.4em" height="1em" role="img" aria-label="YouTube">
      <rect width="28" height="20" rx="5" fill="#FF0000" />
      <path d="M11 5.5v9l8-4.5z" fill="#fff" />
    </svg>
  ),
  spotify: (
    <svg viewBox="0 0 24 24" width="1em" height="1em" role="img" aria-label="Spotify">
      <circle cx="12" cy="12" r="12" fill="#1ED760" />
      <path d="M6 9.2c4-1.2 8.6-.8 12 1.2M6.7 12.4c3.3-1 7-.6 9.8 1M7.4 15.4c2.6-.7 5.3-.4 7.6.8" stroke="#000" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </svg>
  ),
};

export async function Footer() {
  const { socials, contact, credit, demographics } = await getData();
  const liveSocials = socials.filter((x) => x.href);
  return (
    <Box as="footer" position="relative" borderTop="1px solid" borderColor="border" pt="20" overflow="hidden" fontSize="sm">
      {/* soft gold glow rising from the bottom edge */}
      <Box
        aria-hidden="true"
        position="absolute"
        insetX="0"
        bottom="0"
        h="70%"
        bg="radial-gradient(ellipse 60% 100% at 50% 100%, rgb(179 159 121 / 0.12), transparent 70%)"
        pointerEvents="none"
      />

      {/* Our Demographics: lines from the admin (About & General → Footer Demographics) */}
      {demographics?.rows?.length ? (
        <Box as="section" aria-labelledby="demographics-title" className="container" position="relative" textAlign="center" mb="20">
          <Heading id="demographics-title" as="h2" fontFamily="heading" fontWeight="400" fontSize={{ base: "3xl", md: "5xl" }} letterSpacing="0.06em" color="ivory" m="0" mb="8">
            {demographics.heading}
          </Heading>
          <Stack as="ul" listStyleType="none" m="0" p="0" gap="3" align="center">
            {demographics.rows.map((r, i) => (
              <Text
                as="li"
                key={i}
                m="0"
                display="flex"
                flexWrap="wrap"
                alignItems="center"
                justifyContent="center"
                columnGap="0.4em"
                textTransform="uppercase"
                letterSpacing="0.08em"
                fontWeight={r.big ? "600" : "500"}
                fontSize={r.big ? { base: "lg", md: "2xl" } : { base: "sm", md: "md" }}
                color={r.big ? "ivory" : "ivoryMuted"}
              >
                <span>{r.before}</span>
                {r.platform && platformIcon[r.platform]}
                {r.after && <Text as="span" color={r.big ? "gold" : undefined}>{r.after}</Text>}
              </Text>
            ))}
          </Stack>
        </Box>
      ) : null}

      <SimpleGrid className="container" position="relative" columns={{ base: 1, sm: 2 }} templateColumns={{ lg: "1.3fr 3.2fr 1.1fr 0.8fr" }} gap="10">
        <Stack gap="4" align="start">
          <NextLink href="/" aria-label="Rao & Sapru Films: home">
            <Image src="/logo.png" alt="" width={88} height={88} style={{ borderRadius: 8 }} />
          </NextLink>
          <Text m="0" fontFamily="heading" fontSize="2xl" letterSpacing="0.18em" lineHeight="1.3">
            RAO &amp; SAPRU FILMS
          </Text>
          <Text m="0" color="ivoryMuted">
            Making chart-topping videos since 1990.
          </Text>
          <EnquiryButton className="btn btn--ghost" />
        </Stack>

        {/* Explore: one column per division */}
        <Box as="nav" aria-label="Footer" gridColumn={{ sm: "span 2", lg: "auto" }}>
          <Heading {...heading}>Explore</Heading>
          <SimpleGrid columns={{ base: 1, sm: 3 }} gap="6">
            {footerNav.map((group) => (
              <Box key={group.href}>
                <Link asChild {...linkStyle} color="ivory" fontFamily="heading" fontSize="lg" mb="1">
                  <NextLink href={group.href}>{group.title}</NextLink>
                </Link>
                <Stack as="ul" listStyleType="none" m="0" p="0" gap="0">
                  {group.links.map((n) => (
                    <li key={n.href}>
                      <Link asChild {...linkStyle}>
                        <NextLink href={n.href}>{n.label}</NextLink>
                      </Link>
                    </li>
                  ))}
                </Stack>
              </Box>
            ))}
          </SimpleGrid>
        </Box>

        <Box>
          <Heading {...heading}>Contact</Heading>
          {!contact.approved && <p className="pending">Contact details pending approval</p>}
          <Stack as="ul" listStyleType="none" m="0" p="0" gap="0">
            {contact.phones.map((p) => (
              <li key={p.tel}>
                <Link href={`tel:${p.tel}`} {...linkStyle}>
                  {p.label}
                </Link>
              </li>
            ))}
            {contact.email && (
              <li>
                <Link href={`mailto:${contact.email}`} {...linkStyle}>
                  {contact.email}
                </Link>
              </li>
            )}
            {[
              { href: "/contact", label: "Contact Us" },
              { href: "/about", label: "About Us" },
              { href: "/privacy", label: "Privacy Policy" },
            ].map((n) => (
              <li key={n.href}>
                <Link asChild {...linkStyle}>
                  <NextLink href={n.href}>{n.label}</NextLink>
                </Link>
              </li>
            ))}
          </Stack>
        </Box>

        {liveSocials.length > 0 && (
          <Box>
            <Heading {...heading}>Follow</Heading>
            <Stack as="ul" listStyleType="none" m="0" p="0" gap="0">
              {liveSocials.map((x) => (
                <li key={x.label}>
                  <Link href={x.href} target="_blank" rel="noopener noreferrer" {...linkStyle}>
                    {x.name || x.label} ↗<span className="sr-only"> (opens in a new tab)</span>
                  </Link>
                </li>
              ))}
            </Stack>
          </Box>
        )}
      </SimpleGrid>

      {/* oversized solid wordmark as a closing flourish */}
      <Text
        aria-hidden="true"
        position="relative"
        m="0"
        mt="16"
        textAlign="center"
        fontFamily="heading"
        fontSize="clamp(3rem, 12vw, 11rem)"
        lineHeight="0.9"
        letterSpacing="0.04em"
        whiteSpace="nowrap"
        color="white"
        css={{ WebkitTextStroke: "clamp(4px, 0.7vw, 9px) var(--chakra-colors-gold)", paintOrder: "stroke fill" }}
      >
        Rao &amp; Sapru
      </Text>

      {/* bottom bar: copyright left, credit centred, directors right (stacked and centred on phones) */}
      <Grid
        className="container"
        position="relative"
        mt="6"
        pt="6"
        pb="24" // room for the floating chat and social buttons, so they never cover this line
        borderTop="1px solid"
        borderColor="border"
        templateColumns={{ base: "1fr", md: "1fr auto 1fr" }}
        alignItems="center"
        gap="2"
        textAlign={{ base: "center", md: "start" }}
        color="ivoryMuted"
        fontSize="xs"
      >
        <Text m="0">© {site.legalName}. All rights reserved.</Text>
        <Text m="0" textAlign="center">
          Designed by{" "}
          {credit.url ? (
            <Link href={credit.url} target="_blank" rel="noopener noreferrer" color="gold" _hover={{ color: "ivory" }}>
              {credit.name}
              <span className="sr-only"> (opens in a new tab)</span>
            </Link>
          ) : (
            credit.name
          )}
        </Text>
        <Text m="0" textAlign={{ base: "center", md: "end" }}>
          Directed by Radhika Rao &amp; Vinay Sapru
        </Text>
      </Grid>
    </Box>
  );
}
