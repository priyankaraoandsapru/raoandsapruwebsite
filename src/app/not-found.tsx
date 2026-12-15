import { Button, HStack, Text } from "@chakra-ui/react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container page-top section" style={{ minHeight: "70vh" }}>
      <Text
        aria-hidden="true"
        m="0"
        fontFamily="heading"
        fontSize={{ base: "8xl", md: "9xl" }}
        lineHeight="1"
        color="transparent"
        css={{ WebkitTextStroke: "1px #b39f79" }}
      >
        404
      </Text>
      <h1 className="display">Scene not found.</h1>
      <p className="lead">The page you’re looking for has moved or never made the final cut.</p>
      <HStack gap="4" wrap="wrap" mt="10">
        <Button asChild colorPalette="gold" size="xl" rounded="sm" textTransform="capitalize" letterSpacing="0.16em" fontSize="sm">
          <Link href="/">Back home</Link>
        </Button>
        <Button asChild variant="outline" colorPalette="gold" color="ivory" size="xl" rounded="sm" textTransform="capitalize" letterSpacing="0.16em" fontSize="sm">
          <Link href="/work">See our work</Link>
        </Button>
      </HStack>
    </div>
  );
}
