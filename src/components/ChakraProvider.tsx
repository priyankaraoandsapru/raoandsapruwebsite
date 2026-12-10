"use client";

import { ChakraProvider as Provider, createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";
import type { ReactNode } from "react";
import { EmotionRegistry } from "./EmotionRegistry";

const gold = "#b39f79";

// Chakra sits on top of the existing design system: no CSS reset, dark mode (via `class="dark"` on <html>),
// our fonts, and a "gold" colour palette so `colorPalette="gold"` works on any component.
const system = createSystem(
  defaultConfig,
  defineConfig({
    preflight: false,
    globalCss: {
      html: { bg: "black", color: "#f5f1e9", lineHeight: "inherit", colorPalette: "gold" },
      "*::selection": { bg: gold, color: "black" },
    },
    theme: {
      tokens: {
        fonts: {
          heading: { value: "var(--font-display)" },
          body: { value: "var(--font-body)" },
        },
        colors: {
          ivory: { value: "#f5f1e9" },
          ivoryMuted: { value: "#b8b2a7" },
        },
      },
      semanticTokens: {
        colors: {
          bg: { DEFAULT: { value: "#000" }, panel: { value: "#0b0a09" } },
          border: { DEFAULT: { value: "rgb(245 241 233 / 0.14)" } },
          gold: {
            DEFAULT: { value: gold },
            solid: { value: gold },
            contrast: { value: "#000" },
            fg: { value: gold },
            muted: { value: "rgb(179 159 121 / 0.35)" },
            subtle: { value: "rgb(179 159 121 / 0.12)" },
            emphasized: { value: "rgb(179 159 121 / 0.25)" },
            focusRing: { value: gold },
          },
        },
      },
    },
  }),
);

export function ChakraProvider({ children }: { children: ReactNode }) {
  return (
    <EmotionRegistry>
      <Provider value={system}>{children}</Provider>
    </EmotionRegistry>
  );
}
