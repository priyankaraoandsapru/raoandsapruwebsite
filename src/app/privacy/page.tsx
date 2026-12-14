import { CardBody, CardRoot, Heading, Link, Stack, Text } from "@chakra-ui/react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { site } from "@/config/site";
import { getData } from "@/data/getData";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy policy, legal disclaimer and terms of use for ${site.legalName}.`,
  alternates: { canonical: "/privacy" },
};

const mailLink = (email: string) => (
  <Link href={`mailto:${email}`} color="gold">
    {email}
  </Link>
);
const CO = "Rao And Sapru Films Pvt.Ltd";

// Text of the old raoandsapru.com privacy policy, verbatim apart from: the two missing email addresses
// ("raoandsapru.com" and "[insert email address here]") filled in, "you accepts" → "you accept",
// and section 07, added because the new site stores enquiries in its admin system and sends chat messages to an AI service.
const sectionsFor = (mail: ReactNode): { title: string; body: ReactNode[]; list?: ReactNode[]; after?: ReactNode[]; added?: boolean }[] => [
  {
    title: "Legal Disclaimer",
    body: [
      `All materials (contents, news, information, artwork, text, audio, video or pictures/photographs) on this Website is Copyright © of ${CO} and is protected by copyright laws. You may only access and use these materials for personal or educational purposes. Any alteration/modification either in whole or in part or usage of the materials for other than noncommercial educational and personal purposes will violate the applicable laws including copyright laws.`,
    ],
  },
  {
    title: "Disclaimer for Submissions",
    body: [
      `${CO} cannot accept, consider or pay for any unsolicited creative ideas or materials submitted online through our Website or through email. If you send something anyway, you waive any claims with respect to your submission.`,
    ],
  },
  {
    title: "Security & Privacy",
    body: [
      `${CO} is deeply committed to maintaining your privacy. We value our visitors greatly and we collect information in order to optimize our services and better serve your buying needs.`,
      "When you use our website, we may collect and process the following information about you:",
    ],
    list: [
      "Information that you provide by filling in forms on our website. This includes information provided at the time of registering to use our website, subscribing to our service, posting material or requesting further services. We may also ask you for information when you enter a competition or promotion on our website, and when you report a problem with our website.",
      "If you contact us, we may keep a record of that correspondence.",
      "We may also ask you to complete surveys that we use for research purposes, although you do not have to respond to them.",
      "Details of transactions you carry out through our website and of the fulfillment of your orders.",
      "Details of your visits to our website including, but not limited to, traffic data, location data, weblogs and other communication data, whether this is required for our own billing purposes or otherwise, and the resources that you access.",
    ],
  },
  {
    title: "How We Use Your Information",
    body: ["We use information held about you in the following ways:"],
    list: [
      "To ensure that content from our website is presented in the most effective manner for you and for your computer.",
      <>To provide you with information, products or services that you request from us or which we feel may interest you. In the event that you do not wish to receive such information, kindly email {mail}.</>,
      "To carry out our obligations arising from any contracts entered into between you and us.",
      "To allow you to participate in the interactive features of our service, when you choose to do so.",
      "To notify you about changes to our service.",
      "To help us understand more about how our website is used and to improve our website as well as carry out market research and statistical analysis.",
    ],
    after: [
      "You may notify us either in writing or by telephone, fax or email that you object to being contacted or being contacted in a particular way. If you use more than one email address to communicate with us, please notify us of each email account you use.",
    ],
  },
  {
    title: "Confidentiality",
    body: [
      "We do not sell to others any personal information that you provide to us through our Website.",
      "If we believe that your use of our website is unlawful or damaging to others, we reserve the right to disclose the information we have obtained through our website about you to third parties to the extent that it is reasonably necessary in our opinion to prevent, remedy or take action in relation to such conduct.",
      `We may also disclose or share your personal data in order to comply with any legal obligation; in order to enforce or apply any agreements or licences with you; or to protect the rights, property, or safety of ${CO}, our employees, affiliates, agents, distributors, licensors, suppliers, and/or our customers. This includes exchanging information with other companies and organisations for the purposes of fraud protection and credit risk reduction.`,
      "If any part of our business (including those of our affiliates) is sold or integrated with another business, your details may be disclosed to our advisers and any prospective purchasers and their advisers.",
      "Any personal information provided by you shall be retained by us for a duration as required under applicable law.",
    ],
  },
  {
    title: "Security",
    body: ["We use various security measures, technology, to ensure the personal information that we collect through our Website is secure."],
  },
  {
    title: "Enquiry Form & AI Chat",
    added: true,
    body: [
      "Messages sent through the enquiry form (your name, email, optional phone number, enquiry type and message) are stored securely in our website's admin system, seen only by our team, and used only to reply to your enquiry.",
      "When you use “Chat with Rao & Sapru AI”, the messages you type are sent through Vercel’s AI Gateway to an AI model provider to generate a reply. We do not store chat conversations. Please do not share sensitive personal information in the chat.",
      "To prevent abuse, the website briefly keeps your IP address in memory to limit how many enquiries and chat messages can be sent in a short time.",
      ...(process.env.NEXT_PUBLIC_GA_ID
        ? ["We use Google Analytics to understand how visitors use the website (pages viewed, approximate location, device type). It sets cookies in your browser; you can block them in your browser settings or with Google's opt-out add-on (tools.google.com/dlpage/gaoptout)."]
        : []),
      "We use Google AdSense to show ads. Google and its partners use cookies to serve ads based on your visits to this and other websites. You can turn off personalised ads in Google's Ads Settings (adssettings.google.com), or opt out of other vendors' cookies at aboutads.info.",
      ...(process.env.NEXT_PUBLIC_META_PIXEL_ID
        ? ["We use the Meta Pixel (Facebook / Instagram) to measure visits and enquiries from our ads and social posts. It sets cookies; you can manage this in your Facebook ad settings or block it in your browser."]
        : []),
    ],
  },
  {
    title: "Terms of Use",
    body: [
      "Usage of this Website www.raoandsapru.com means you accept its terms.",
      "You may download content only for your personal use for non-commercial purposes but no modification or further reproduction of the content is permitted. The content may otherwise not be copied or used in any way.",
      `All information made available from within this web site is provided without warranty of any kind, either express or implied, including but not limited to, any warranties as to merchantability, non-infringement or fitness for a particular purpose. We accept no responsibility for any loss, injury or inconvenience sustained by any person resulting from information published on this site. ${CO} shall not be liable for any technical, editorial or typographical or other errors or omissions within the information accessible through this web site. Whilst changes are periodically made to the information herein ${CO} does not warrant that information currently accessible is either up-to-date or accurate. All product names mentioned herein are subject to the trademarks and/or trademark rights of their respective owners The contents of this Internet sites are protected and no use of any of these may be made without the prior written authorization of the owners of this website, except to identify the products or services of the company.`,
      `The information, text and images on this Web site is copyrighted materials of ${CO} and its information providers. Reproduction or storage of materials retrieved from this service is subject to legal action.`,
      "You accept all risks and responsibility for losses, damages, costs and other consequences resulting directly or indirectly from using this website and any information or material available from it.",
      `To the maximum permitted by law, ${CO} excludes all liability to any person arising directly or indirectly from using this site and any information or material available from it. It is illegal for anyone to violate any of the rights provided by the copyright law to the owner of copyright.`,
    ],
  },
  {
    title: "Questions & Governing Law",
    body: [
      <>
        If you have any questions or queries regarding this privacy policy or if any of the information that you have provided to {CO} changes e.g. if you change your e-mail address, please
        contact us by sending an e-mail to {mail}.
      </>,
      "This privacy policy is subject to other privacy policies and legal notices appearing on our other websites, and to any expressly designated terms located on particular pages of the website.",
      "You agree that this privacy policy shall be exclusively governed by the laws of India and shall be subject to the exclusive jurisdiction of the courts of Mumbai.",
    ],
  },
];

const para = { color: "ivoryMuted", m: "0", lineHeight: "1.75" } as const;

export default async function PrivacyPage() {
  const sections = sectionsFor(mailLink((await getData()).contact.email));
  return (
    <div className="container page-top section" style={{ maxWidth: "900px" }}>
      <p className="eyebrow">Legal</p>
      <h1 className="display">Privacy Policy</h1>
      <p className="lead">{site.legalName}</p>
      <p className="pending">To be reviewed by the company&rsquo;s legal adviser before launch</p>
      <Stack gap="5" mt="10">
        {sections.map((sec, i) => (
          <CardRoot key={sec.title} bg="bg.panel" border="1px solid" borderColor={sec.added ? "gold.muted" : "border"} color="ivory" rounded="md">
            <CardBody p={{ base: 6, md: 8 }} gap="3">
              <Text m="0" fontFamily="heading" fontStyle="italic" color="gold" fontSize="xl">
                {String(i + 1).padStart(2, "0")}
              </Text>
              <Heading as="h2" fontSize="2xl" fontWeight="400" m="0">
                {sec.title}
              </Heading>
              {sec.added && <p className="pending">New section for this website, not in the previous policy</p>}
              {sec.body.map((b, j) => (
                <Text key={j} {...para}>
                  {b}
                </Text>
              ))}
              {sec.list && (
                <Stack as="ul" gap="2" m="0" ps="5" color="ivoryMuted" css={{ "& li::marker": { color: "var(--gold)" } }}>
                  {sec.list.map((li, j) => (
                    <li key={j} style={{ lineHeight: 1.75 }}>
                      {li}
                    </li>
                  ))}
                </Stack>
              )}
              {sec.after?.map((b, j) => (
                <Text key={j} {...para}>
                  {b}
                </Text>
              ))}
            </CardBody>
          </CardRoot>
        ))}
      </Stack>
    </div>
  );
}
