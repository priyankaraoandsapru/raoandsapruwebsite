"use client";

import { Box, CloseButton, Drawer, Flex, HStack, IconButton, Portal, Stack, Text } from "@chakra-ui/react";
import Image from "next/image";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { divisionNav, homeNav, site, type Division, type NavItem, type NavLink } from "@/config/site";
import { EnquiryButton } from "./Enquiry";

const KEY = "rsf-division";
const noop = () => () => {};

// Which menu to show: Films, Music or Artists inside those sections; on shared pages (About, a story…) the one
// the visitor last came from, remembered for the tab's session.
function useDivision(pathname: string): Division | null {
  const fromRoute: Division | null =
    pathname.startsWith("/films") || pathname.startsWith("/commercials")
      ? "films"
      : pathname.startsWith("/music")
        ? "music"
        : pathname.startsWith("/artists")
          ? "talents"
          : null;
  const stored = useSyncExternalStore(noop, () => sessionStorage.getItem(KEY) as Division | null, () => null);
  useEffect(() => {
    if (fromRoute) sessionStorage.setItem(KEY, fromRoute);
  }, [fromRoute]);
  // the company Divisions pages belong to the home menu, where their dropdown lives
  if (pathname === "/" || pathname.startsWith("/divisions")) return null;
  return fromRoute ?? stored;
}

export function Header({ divisionLinks, musicNav, artistsNav }: { divisionLinks: NavLink[]; musicNav: NavItem[]; artistsNav: NavItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pastLanding, setPastLanding] = useState(false);
  const division = useDivision(pathname);
  // the RSF Music and RSF Artists menus are long: below 1280px they open from the menu button
  const long = division === "music" || division === "talents";
  const wide = long ? "xl" : "lg";
  const nav: NavItem[] = division === "music" ? musicNav : division === "talents" ? artistsNav : division ? divisionNav[division] : homeNav(divisionLinks);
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
              {division === "music" ? "RSF MUSIC" : division === "talents" ? "RSF ARTISTS" : division === "films" ? "RAO & SAPRU FILMS" : "RAO & SAPRU"}
            </Text>
          </NextLink>
        </Flex>

        <HStack as="nav" aria-label="Main" gap={long ? "6" : "10"} whiteSpace={long ? "nowrap" : undefined} display={{ base: "none", [wide]: "flex" }}>
          <HStack as="ul" listStyleType="none" m="0" p="0" gap="6">
            {nav.map((item) => {
              const active = isActive(item.href);
              return (
                <Box as="li" key={item.href} position="relative" className={item.children ? "group" : undefined}>
                  <Box
                    asChild
                    position="relative"
                    display="inline-block"
                    py="3"
                    fontSize="xs"
                    letterSpacing={long ? "0.06em" : "0.16em"}
                    textTransform="capitalize"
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
                      {item.children && <span aria-hidden="true"> ▾</span>}
                    </NextLink>
                  </Box>
                  {item.children && (
                    // opens on hover and on keyboard focus (focus-within), two columns like a mega menu
                    <Box
                      position="absolute"
                      top="100%"
                      left="50%"
                      w="max-content"
                      bg="rgb(0 0 0 / 0.94)"
                      border="1px solid"
                      borderColor="border"
                      borderTop="2px solid"
                      borderTopColor="gold"
                      rounded="sm"
                      p="6"
                      opacity="0"
                      visibility="hidden"
                      transform="translate(-50%, 8px)"
                      transition="opacity 0.3s, transform 0.3s var(--ease), visibility 0.3s"
                      _groupHover={{ opacity: 1, visibility: "visible", transform: "translate(-50%, 0)" }}
                      _groupFocusWithin={{ opacity: 1, visibility: "visible", transform: "translate(-50%, 0)" }}
                    >
                      <Box as="ul" listStyleType="none" m="0" p="0" css={{ columnCount: 2, columnGap: "2.5rem" }}>
                        {item.children.map((c) => (
                          <Box as="li" key={c.href} breakInside="avoid">
                            <Box
                              asChild
                              display="block"
                              py="1.5"
                              fontSize="sm"
                              textDecoration="none"
                              color={pathname === c.href ? "gold" : "ivory"}
                              transition="color 0.3s, padding 0.3s var(--ease)"
                              _hover={{ color: "gold", pl: "1" }}
                            >
                              <NextLink href={c.href} aria-current={pathname === c.href ? "page" : undefined}>
                                <span aria-hidden="true">▸ </span>
                                {c.label}
                              </NextLink>
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  )}
                </Box>
              );
            })}
          </HStack>
          <EnquiryButton />
        </HStack>

        {/* Mobile: Chakra Drawer gives focus trap, Escape, scroll lock and the slide-in for free */}
        <Drawer.Root open={open} onOpenChange={(e) => setOpen(e.open)} placement="end" size="full">
          <Drawer.Trigger asChild>
            <IconButton aria-label="Open menu" variant="ghost" color="ivory" size="lg" display={{ base: "inline-flex", [wide]: "none" }} _hover={{ bg: "gold.subtle", color: "gold" }}>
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
                          {item.children && (
                            <Box as="ul" listStyleType="none" m="0" p="0" pl="1" pb="2" css={{ columnCount: 2, columnGap: "1.5rem" }}>
                              {item.children.map((c) => (
                                <Box as="li" key={c.href} breakInside="avoid">
                                  <Text asChild display="block" py="1.5" fontSize="sm" textDecoration="none" color={pathname === c.href ? "gold" : "ivoryMuted"} _hover={{ color: "gold" }}>
                                    <NextLink href={c.href} aria-current={pathname === c.href ? "page" : undefined} onClick={() => setOpen(false)}>
                                      {c.label}
                                    </NextLink>
                                  </Text>
                                </Box>
                              ))}
                            </Box>
                          )}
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
