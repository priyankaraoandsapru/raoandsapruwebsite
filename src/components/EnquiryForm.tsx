"use client";

import { Box, Button, Checkbox, Field, Input, NativeSelect, SimpleGrid, Stack, Text, Textarea } from "@chakra-ui/react";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { contact } from "@/config/site";
import { enquiryTypes, validateEnquiry, type Errors } from "@/lib/enquiry";

type Status = "idle" | "sending" | "success" | "error";

const control = {
  size: "lg",
  bg: "rgb(255 255 255 / 0.03)",
  borderColor: "border",
  _hover: { borderColor: "gold.muted" },
  _focusVisible: { borderColor: "gold", outline: "1px solid", outlineColor: "gold" },
} as const;

// Chakra Field wires label, aria-invalid and aria-describedby to the error text automatically.
// Defined at module level so inputs are never remounted (they are uncontrolled and would lose what was typed).
function F({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  const required = label.endsWith("*");
  return (
    <Field.Root invalid={!!error} required={required}>
      <Field.Label fontSize="xs" letterSpacing="0.12em" textTransform="uppercase" color="ivoryMuted">
        {label.replace(" *", "")}
        {required && <Field.RequiredIndicator color="gold" />}
      </Field.Label>
      {children}
      <Field.ErrorText>{error}</Field.ErrorText>
    </Field.Root>
  );
}

export function EnquiryForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now(); // spam timing check, set on the client only
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = Object.fromEntries(new FormData(form));
    const payload = { ...fd, consent: fd.consent === "on", startedAt: startedAt.current };

    const v = validateEnquiry(payload);
    setErrors(v.errors);
    if (!v.data) {
      const first = Object.keys(v.errors)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(body.errors ?? {});
        throw new Error(body.error ?? "Something went wrong.");
      }
      setStatus("success");
      // conversion events for Meta Pixel and Google Analytics (no-ops when they aren't installed)
      window.fbq?.("track", "Lead", { content_category: v.data?.type });
      window.gtag?.("event", "generate_lead", { enquiry_type: v.data?.type });
      setMessage("Thank you. Your enquiry has been sent and we'll be in touch soon.");
      form.reset();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <Stack gap="6">
        <SimpleGrid columns={{ base: 1, md: 2 }} gap="6">
          <F error={errors.name} label="Name *">
            <Input name="name" autoComplete="name" {...control} />
          </F>
          <F error={errors.email} label="Email *">
            <Input name="email" type="email" autoComplete="email" {...control} />
          </F>
          <F error={errors.phone} label="Phone (optional)">
            <Input name="phone" type="tel" autoComplete="tel" {...control} />
          </F>
          <F error={errors.type} label="Enquiry type *">
            <NativeSelect.Root size="lg">
              <NativeSelect.Field name="type" defaultValue="" {...control} css={{ "& option": { bg: "#0b0a09" } }}>
                <option value="" disabled>
                  Choose one
                </option>
                {enquiryTypes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </F>
        </SimpleGrid>
        <F error={errors.message} label="Project details *">
          <Textarea name="message" rows={6} {...control} />
        </F>

        {/* Honeypot: hidden from people and assistive tech, bots fill it. */}
        <Box position="absolute" left="-9999px" aria-hidden="true">
          <label htmlFor="f-website">Website</label>
          <input id="f-website" name="website" tabIndex={-1} autoComplete="off" />
        </Box>

        <Field.Root invalid={!!errors.consent}>
          <Checkbox.Root name="consent" colorPalette="gold" alignItems="flex-start">
            <Checkbox.HiddenInput />
            {/* border style set explicitly: Chakra preflight is off */}
            <Checkbox.Control mt="1" borderStyle="solid" borderWidth="1.5px" borderColor="gold" />
            <Checkbox.Label fontWeight="400" color="ivoryMuted" lineHeight="1.6">
              I agree that Rao &amp; Sapru Films may use these details to respond to my enquiry, as described in the{" "}
              <Link href="/privacy" className="text-link">
                privacy policy
              </Link>
              . *
            </Checkbox.Label>
          </Checkbox.Root>
          <Field.ErrorText>{errors.consent}</Field.ErrorText>
        </Field.Root>

        <Button
          type="submit"
          colorPalette="gold"
          size="xl"
          alignSelf="start"
          rounded="sm"
          letterSpacing="0.16em"
          textTransform="uppercase"
          fontSize="sm"
          loading={status === "sending"}
          loadingText="Sending…"
          transition="transform 0.3s, box-shadow 0.3s"
          _hover={{ transform: "translateY(-2px)", boxShadow: "0 12px 30px -10px rgb(179 159 121 / 0.6)" }}
        >
          Send enquiry
        </Button>

        <Text role="status" aria-live="polite" color={status === "error" ? "red.300" : "gold"} minH="1.5em" m="0">
          {message}
          {status === "error" && (
            <>
              {" "}
              <a className="text-link" href={`mailto:${contact.emails[0].address}`}>
                {contact.emails[0].address}
              </a>
            </>
          )}
        </Text>
      </Stack>
    </form>
  );
}
