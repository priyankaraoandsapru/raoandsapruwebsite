import { Box, CardBody, CardRoot, Heading, Link, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import NextLink from "next/link";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Reveal } from "@/components/Reveal";
import { getData } from "@/data/getData";

const panel = {
  bg: "linear-gradient(160deg, rgb(179 159 121 / 0.10), rgb(255 255 255 / 0.02) 60%)",
  border: "1px solid",
  borderColor: "border",
  color: "ivory",
  rounded: "md",
  transition: "border-color 0.5s",
  _hover: { borderColor: "gold.muted" },
} as const;

const linkStyle = { color: "gold", py: "1.5", overflowWrap: "anywhere", textDecoration: "none", _hover: { color: "ivory", textDecoration: "underline" } } as const;

// Enquiry form + direct contact details; used on the Contact page and at the end of the home page.
export async function ContactPanel() {
  const { socials, contact } = await getData();
  const liveSocials = socials.filter((x) => x.href);
  return (
    <SimpleGrid columns={{ base: 1, lg: 3 }} gap="8" alignItems="start">
      <Box gridColumn={{ lg: "span 2" }}>
        <Reveal>
          <CardRoot {...panel}>
            <CardBody p={{ base: 5, md: 10 }}>
              <EnquiryForm email={contact.email} />
            </CardBody>
          </CardRoot>
        </Reveal>
      </Box>

      <Stack as="aside" gap="6" aria-labelledby="direct">
        <Reveal delay={0.1}>
          <CardRoot {...panel}>
            <CardBody p="7" gap="3">
              <Heading as="h2" id="direct" fontSize="3xl" fontWeight="400" m="0">
                Reach us directly
              </Heading>
              {!contact.approved && <p className="pending">Contact details pending approval</p>}
              <Stack as="ul" listStyleType="none" p="0" m="0" gap="0">
                {contact.phones.map((p) => (
                  <li key={p.tel}>
                    <Link href={`tel:${p.tel}`} {...linkStyle}>
                      {p.label}
                    </Link>
                  </li>
                ))}
                {contact.emails.map((e) => (
                  <li key={e.address}>
                    <Text as="span" color="ivoryMuted" fontSize="sm">
                      {e.label}:{" "}
                    </Text>
                    <Link href={`mailto:${e.address}`} {...linkStyle}>
                      {e.address}
                    </Link>
                  </li>
                ))}
              </Stack>
              {contact.address && (
                <Box as="address" fontStyle="normal" pt="2" borderTop="1px solid" borderColor="border">
                  <Text as="span" display="block" color="ivoryMuted" fontSize="sm" mb="1">
                    Office:
                  </Text>
                  <Link href={contact.mapUrl} target="_blank" rel="noopener noreferrer" {...linkStyle} display="inline-flex" gap="2" alignItems="flex-start">
                    <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" style={{ flex: "none", marginTop: "0.2em" }}>
                      <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
                    </svg>
                    <span>
                      {contact.address}
                      <span className="sr-only"> (opens Google Maps in a new tab)</span>
                    </span>
                  </Link>
                </Box>
              )}
            </CardBody>
          </CardRoot>
        </Reveal>

        {liveSocials.length > 0 && (
          <Reveal delay={0.2}>
            <CardRoot {...panel}>
              <CardBody p="7" gap="3">
                <Heading as="h2" fontSize="2xl" fontWeight="400" m="0">
                  Follow
                </Heading>
                <Stack as="ul" listStyleType="none" p="0" m="0" gap="0">
                  {liveSocials.map((x) => (
                    <li key={x.label}>
                      <Link href={x.href} target="_blank" rel="noopener noreferrer" {...linkStyle}>
                        {x.name || x.label} →<span className="sr-only"> (opens in a new tab)</span>
                      </Link>
                    </li>
                  ))}
                </Stack>
              </CardBody>
            </CardRoot>
          </Reveal>
        )}

        <Text color="ivoryMuted" fontSize="sm" m="0">
          We use the details you send only to reply to your enquiry. See our{" "}
          <NextLink className="text-link" href="/privacy">
            privacy policy
          </NextLink>
          .
        </Text>
      </Stack>
    </SimpleGrid>
  );
}
