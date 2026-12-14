"use client";

import { CloseButton, Dialog, Portal } from "@chakra-ui/react";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { EnquiryForm } from "./EnquiryForm";

const EVENT = "open-enquiry";

// Any "Start a Project" button. A real link to /contact (works without JS / in a new tab), upgraded to open the popup.
export function EnquiryButton({
  children = "Start a Project",
  className = "btn btn--gold",
  onOpen,
}: {
  children?: ReactNode;
  className?: string;
  onOpen?: () => void;
}) {
  return (
    <a
      href="/contact"
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; // let new-tab clicks through
        e.preventDefault();
        onOpen?.();
        window.dispatchEvent(new Event(EVENT));
      }}
    >
      {children}
    </a>
  );
}

// Mounted once in the root layout. Chakra Dialog handles focus trap, Escape, backdrop click and scroll lock.
export function EnquiryDialog({ email }: { email?: string }) {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null); // the page it was opened on; navigating away closes it
  const [key, setKey] = useState(0); // fresh form every time it opens

  useEffect(() => {
    const open = () => {
      setKey((k) => k + 1);
      setOpenOn(location.pathname);
    };
    window.addEventListener(EVENT, open);
    return () => window.removeEventListener(EVENT, open);
  }, []);

  return (
    <Dialog.Root
      open={openOn === pathname}
      onOpenChange={(e) => !e.open && setOpenOn(null)}
      size={{ base: "full", md: "xl" }}
      placement="center"
      motionPreset="slide-in-bottom"
      scrollBehavior="inside"
    >
      <Portal>
        <Dialog.Backdrop bg="rgb(0 0 0 / 0.75)" backdropFilter="blur(6px)" />
        <Dialog.Positioner>
          <Dialog.Content bg="black" color="ivory" border="1px solid" borderColor="gold.muted" rounded="md">
            <Dialog.Header flexDirection="column" alignItems="start" gap="2" pt="8" px={{ base: 5, md: 10 }}>
              <p className="eyebrow" style={{ margin: 0 }}>
                Start a project
              </p>
              <Dialog.Title as="h2" fontFamily="heading" fontWeight="400" fontSize={{ base: "4xl", md: "5xl" }} lineHeight="1">
                Tell us your story.
              </Dialog.Title>
              <Dialog.Description color="ivoryMuted">Share a few details and the team will get back to you.</Dialog.Description>
            </Dialog.Header>
            <Dialog.Body px={{ base: 5, md: 10 }} pb="10">
              <EnquiryForm key={key} email={email} />
            </Dialog.Body>
            <Dialog.CloseTrigger asChild top="4" insetEnd="4">
              <CloseButton size="md" aria-label="Close" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
