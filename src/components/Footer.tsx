import { Box, Flex, Heading, Link, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import NextLink from "next/link";
import { EnquiryButton } from "@/components/Enquiry";
import { contact, nav, site, socials } from "@/config/site";

const heading = {
  as: "h2",
  fontFamily: "body",
  fontSize: "xs",
  fontWeight: "500",
  letterSpacing: "0.22em",
  textTransform: "uppercase",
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

export function Footer() {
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
      <SimpleGrid className="container" position="relative" columns={{ base: 1, sm: 2, lg: 4 }} gap="10">
        <Stack gap="4" align="start">
          <Text m="0" fontFamily="heading" fontSize="2xl" letterSpacing="0.18em" lineHeight="1.3">
            RAO &amp; SAPRU FILMS
          </Text>
          <Text m="0" color="ivoryMuted">
            Making chart-topping videos since 1990.
          </Text>
          <EnquiryButton className="btn btn--ghost" />
        </Stack>

        <Box as="nav" aria-label="Footer">
          <Heading {...heading}>Explore</Heading>
          <Stack as="ul" listStyleType="none" m="0" p="0" gap="0">
            {[...nav, { href: "/privacy", label: "Privacy Policy" }].map((n) => (
              <li key={n.href}>
                <Link asChild {...linkStyle}>
                  <NextLink href={n.href}>{n.label}</NextLink>
                </Link>
              </li>
            ))}
          </Stack>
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
            <li>
              <Link href={`mailto:${contact.emails[0].address}`} {...linkStyle}>
                {contact.emails[0].address}
              </Link>
            </li>
          </Stack>
        </Box>

        {liveSocials.length > 0 && (
          <Box>
            <Heading {...heading}>Follow</Heading>
            <Stack as="ul" listStyleType="none" m="0" p="0" gap="0">
              {liveSocials.map((x) => (
                <li key={x.label}>
                  <Link href={x.href} target="_blank" rel="noopener noreferrer" {...linkStyle}>
                    {x.label} ↗<span className="sr-only"> (opens in a new tab)</span>
                  </Link>
                </li>
              ))}
            </Stack>
          </Box>
        )}
      </SimpleGrid>

      {/* oversized outlined wordmark as a closing flourish */}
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
        color="transparent"
        css={{ WebkitTextStroke: "1px rgb(179 159 121 / 0.35)" }}
      >
        Rao &amp; Sapru
      </Text>

      <Flex
        className="container"
        position="relative"
        mt="6"
        py="6"
        borderTop="1px solid"
        borderColor="border"
        justify="space-between"
        wrap="wrap"
        gap="2"
        color="ivoryMuted"
        fontSize="xs"
      >
        <Text m="0">© {site.legalName}. All rights reserved.</Text>
        <Text m="0">Directed by Radhika Rao &amp; Vinay Sapru</Text>
      </Flex>
    </Box>
  );
}
