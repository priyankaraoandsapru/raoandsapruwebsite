"use client";

import { Box, CloseButton, Drawer, Flex, HStack, IconButton, Portal, Stack, Text } from "@chakra-ui/react";
import Image from "next/image";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { divisionNav, site, type Division } from "@/config/site";
import { EnquiryButton } from "./Enquiry";

const KEY = "rsf-division";
const noop = () => () => {};

// Which menu to show: Films, Music or Talents inside those sections; on shared pages (About, a story…) the one
// the visitor last came from, remembered for the tab's session.
function useDivision(pathname: string): Division | null {
  const fromRoute: Division | null =
    pathname.startsWith("/films") || pathname.startsWith("/commercials")
      ? "films"
      : pathname.startsWith("/music")
        ? "music"
        : pathname.startsWith("/talents")
          ? "talents"
          : null;
  const stored = useSyncExternalStore(noop, () => sessionStorage.getItem(KEY) as Division | null, () => null);
  useEffect(() => {
    if (fromRoute) sessionStorage.setItem(KEY, fromRoute);
  }, [fromRoute]);
  if (pathname === "/") return null;
  return fromRoute ?? stored;
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pastLanding, setPastLanding] = useState(false);
  const division = useDivision(pathname);
  const nav = divisionNav[division ?? "home"];
  // The home page opens as a full-screen landing with no header; it slides in once the visitor scrolls on.
  const hidden = pathname === "/" && !pastLanding;

  // Close the menu after navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      setPastLanding(window.scrollY > window.innerHeight * 0.85);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // the most specific matching item wins (a longer href beats its parent)
  const activeHref = nav
    .map((i) => i.href)
    .filter((h) => pathname === h || pathname.startsWith(h + "/"))
    .sort((a, b) => b.length - a.length)[0];
  const isActive = (href: string) => href === activeHref;

  return (
    <Box
      as="header"
      position="fixed"
      insetX="0"
      top="0"
      zIndex="50"
      transform={hidden ? "translateY(-100%)" : "none"}
      inert={hidden}
      borderBottom="1px solid"
      borderColor={scrolled ? "border" : "transparent"}
      bg={scrolled ? "rgb(0 0 0 / 0.82)" : "linear-gradient(rgb(0 0 0 / 0.7), transparent)"}
      backdropFilter={scrolled ? "blur(14px) saturate(1.2)" : "none"}
      transition="transform 0.6s var(--ease), background 0.4s var(--ease), border-color 0.4s, backdrop-filter 0.4s"
    >
      <Flex className="container" h="var(--header-h)" align="center" justify="space-between" gap="4">
        <Flex asChild align="center" gap="3" minW="0" textDecoration="none" className="group">
          <NextLink href="/" aria-label={`${site.name}, home`}>
            <Box
              flex="none"
              boxSize={{ base: "40px", sm: "48px" }}
              position="relative"
              transition="transform 0.8s var(--ease)"
              _groupHover={{ transform: "rotate(-12deg) scale(1.06)" }}
            >
              <Image src={site.logo.src} alt="" fill sizes="48px" style={{ objectFit: "contain" }} preload />
            </Box>
            <Text as="span" fontFamily="heading" fontSize={{ base: "md", sm: "lg", xl: "xl" }} letterSpacing={{ base: "0.1em", sm: "0.18em" }} whiteSpace="nowrap" color="ivory">
              {division === "music" ? "RSF MUSIC" : division === "talents" ? "RSF TALENTS" : "RAO & SAPRU FILMS"}
            </Text>
          </NextLink>
        </Flex>

        <HStack as="nav" aria-label="Main" gap="10" display={{ base: "none", lg: "flex" }}>
          <HStack as="ul" listStyleType="none" m="0" p="0" gap="6">
            {nav.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Box
                    asChild
                    position="relative"
                    display="inline-block"
                    py="3"
                    fontSize="xs"
                    letterSpacing="0.16em"
                    textTransform="uppercase"
                    textDecoration="none"
                    color={active ? "gold" : "ivory"}
                    transition="color 0.3s"
                    _hover={{ color: "gold" }}
                    // underline grows from the left on hover and stays on the current page
                    _after={{
                      content: '""',
                      position: "absolute",
                      left: "0",
                      bottom: "2",
                      h: "1px",
                      w: "full",
                      bg: "gold",
                      transformOrigin: "left",
                      transform: active ? "scaleX(1)" : "scaleX(0)",
                      transition: "transform 0.4s var(--ease)",
                    }}
                    css={{ "&:hover::after": { transform: "scaleX(1)" } }}
                  >
                    <NextLink href={item.href} aria-current={active ? "page" : undefined}>
                      {item.label}
                    </NextLink>
                  </Box>
                </li>
              );
            })}
          </HStack>
          <EnquiryButton />
        </HStack>

        {/* Mobile: Chakra Drawer gives focus trap, Escape, scroll lock and the slide-in for free */}
        <Drawer.Root open={open} onOpenChange={(e) => setOpen(e.open)} placement="end" size="full">
          <Drawer.Trigger asChild>
            <IconButton aria-label="Open menu" variant="ghost" color="ivory" size="lg" display={{ base: "inline-flex", lg: "none" }} _hover={{ bg: "gold.subtle", color: "gold" }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                <path d="M2 7h20M2 12h20M8 17h14" />
              </svg>
            </IconButton>
          </Drawer.Trigger>
          <Portal>
            <Drawer.Backdrop bg="rgb(0 0 0 / 0.8)" />
            <Drawer.Positioner>
              <Drawer.Content bg="black" color="ivory">
                <Drawer.Header borderBottom="1px solid" borderColor="border">
                  <Drawer.Title fontFamily="heading" fontWeight="400" letterSpacing="0.18em" fontSize="lg">
                    RAO &amp; SAPRU FILMS
                  </Drawer.Title>
                </Drawer.Header>
                <Drawer.Body py="8">
                  <Stack as="nav" aria-label="Mobile" gap="8">
                    <Stack as="ul" listStyleType="none" m="0" p="0" gap="1">
                      {nav.map((item, i) => (
                        <Box
                          as="li"
                          key={item.href}
                          // staggered slide-in of each link when the drawer opens
                          css={{ animation: `drawer-link 0.6s ${0.08 * i + 0.1}s var(--ease) both` }}
                        >
                          <Text
                            asChild
                            display="block"
                            py="2"
                            fontFamily="heading"
                            fontSize="5xl"
                            lineHeight="1.1"
                            textDecoration="none"
                            color={isActive(item.href) ? "gold" : "ivory"}
                            _hover={{ color: "gold", pl: "2" }}
                            transition="color 0.3s, padding 0.4s var(--ease)"
                          >
                            <NextLink href={item.href} aria-current={isActive(item.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                              {item.label}
                            </NextLink>
                          </Text>
                        </Box>
                      ))}
                    </Stack>
                    <EnquiryButton onOpen={() => setOpen(false)} />
                  </Stack>
                </Drawer.Body>
                <Drawer.CloseTrigger asChild top="3" insetEnd="3">
                  <CloseButton size="lg" aria-label="Close menu" />
                </Drawer.CloseTrigger>
              </Drawer.Content>
            </Drawer.Positioner>
          </Portal>
        </Drawer.Root>
      </Flex>
    </Box>
  );
}
