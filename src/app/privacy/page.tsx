import { CardBody, CardRoot, Heading, Link, Stack, Text } from "@chakra-ui/react";
import type { Metadata } from "next";
import { contact, site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${site.legalName} handles personal information sent through this website.`,
  alternates: { canonical: "/privacy" },
};

const sections = [
  {
    title: "What we collect",
    body: "When you use the enquiry form we collect your name, email address, optional phone number, enquiry type and message.",
  },
  { title: "How we use it", body: "We use these details only to respond to your enquiry. We do not sell your information." },
  { title: "Retention and your rights", pending: "Retention period, processors (e.g. email provider), cookies/analytics and rights wording to be confirmed" },
];

// DRAFT: must be replaced or approved by the company's legal adviser before launch.
export default function PrivacyPage() {
  return (
    <div className="container page-top section" style={{ maxWidth: "860px" }}>
      <p className="eyebrow">Legal</p>
      <h1 className="h2">Privacy Policy</h1>
      <p className="pending">Draft, awaiting legal review and approval</p>
      <Stack gap="5" mt="10">
        {sections.map((sec, i) => (
          <CardRoot key={sec.title} bg="bg.panel" border="1px solid" borderColor="border" color="ivory" rounded="md">
            <CardBody p="7" gap="2">
              <Text m="0" fontFamily="heading" fontStyle="italic" color="gold" fontSize="xl">
                {String(i + 1).padStart(2, "0")}
              </Text>
              <Heading as="h2" fontSize="2xl" fontWeight="400" m="0">
                {sec.title}
              </Heading>
              {sec.body ? (
                <Text color="ivoryMuted" m="0">
                  {sec.body}
                </Text>
              ) : (
                <p className="pending">{sec.pending}</p>
              )}
            </CardBody>
          </CardRoot>
        ))}
        <CardRoot bg="bg.panel" border="1px solid" borderColor="gold.muted" color="ivory" rounded="md">
          <CardBody p="7" gap="2">
            <Heading as="h2" fontSize="2xl" fontWeight="400" m="0">
              Contact
            </Heading>
            <Text color="ivoryMuted" m="0">
              Questions about this policy:{" "}
              <Link href={`mailto:${contact.emails[0].address}`} color="gold">
                {contact.emails[0].address}
              </Link>
            </Text>
          </CardBody>
        </CardRoot>
      </Stack>
    </div>
  );
}
