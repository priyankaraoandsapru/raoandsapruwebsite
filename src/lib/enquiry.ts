// Shared by the client form and the API route so both validate identically.
// No imports on purpose: runs under `node --test` without a bundler.

export const enquiryTypes = [
  "Feature film / series production",
  "Music video",
  "TV commercial / ad film",
  "Corporate film",
  "Live event / multi-camera shoot",
  "Artist / talent",
  "General",
] as const;

export type Enquiry = {
  name: string;
  email: string;
  phone: string;
  type: string;
  message: string;
  consent: boolean;
};

export type Errors = Partial<Record<keyof Enquiry, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+()\d\s-]{7,20}$/;

export function validateEnquiry(input: unknown): { data?: Enquiry; errors: Errors } {
  const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const str = (k: string, max: number) => (typeof o[k] === "string" ? (o[k] as string).trim().slice(0, max) : "");
  const data: Enquiry = {
    name: str("name", 120),
    email: str("email", 200),
    phone: str("phone", 30),
    type: str("type", 80),
    message: str("message", 5000),
    consent: o.consent === true || o.consent === "on",
  };
  const errors: Errors = {};
  if (data.name.length < 2) errors.name = "Please enter your name.";
  if (!EMAIL.test(data.email)) errors.email = "Please enter a valid email address.";
  if (data.phone && !PHONE.test(data.phone)) errors.phone = "Please enter a valid phone number.";
  if (!(enquiryTypes as readonly string[]).includes(data.type)) errors.type = "Please choose an enquiry type.";
  if (data.message.length < 20) errors.message = "Please tell us a little more (at least 20 characters).";
  if (!data.consent) errors.consent = "Please confirm you agree to the privacy policy.";
  return Object.keys(errors).length ? { errors } : { data, errors };
}
