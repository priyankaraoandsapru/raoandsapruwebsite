"use client";

import { Button, Wrap } from "@chakra-ui/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { categories, isCategory, type Project } from "@/data/projects";
import { MarqueeGrid } from "./MarqueeGrid";
import s from "./PortfolioGrid.module.css";

export function PortfolioGrid({ projects }: { projects: Project[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const raw = params.get("category");
  const active = isCategory(raw) ? raw : null;
  const shown = active ? projects.filter((p) => p.category === active) : projects;

  // Filter lives in the URL so filtered views are shareable and survive back/forward.
  const select = (id: string | null) =>
    router.replace(id ? `${pathname}?category=${id}` : pathname, { scroll: false });

  return (
    <>
      <Wrap role="group" aria-label="Filter by category" gap="2" pb="4" mb="10" borderBottom="1px solid" borderColor="border">
        {[{ id: null, label: "All" }, ...categories].map((c) => {
          const on = active === c.id;
          return (
            <Button
              key={c.label}
              aria-pressed={on}
              onClick={() => select(c.id)}
              size="md"
              rounded="full"
              colorPalette="gold"
              variant={on ? "solid" : "outline"}
              color={on ? "black" : "ivoryMuted"}
              borderColor={on ? "gold" : "border"}
              transition="all 0.3s var(--ease)"
              _hover={{ color: on ? "black" : "ivory", borderColor: "gold", transform: "translateY(-2px)" }}
            >
              {c.label}
            </Button>
          );
        })}
      </Wrap>

      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "project" : "projects"} shown
      </p>

      {shown.length ? (
        // key remounts the marquee so a new filter restarts the loop and the entrance animation
        <MarqueeGrid key={active ?? "all"} projects={shown} headingLevel="h2" />
      ) : (
        <div className={s.empty}>
          <p className="h3">New work in this category is on its way.</p>
          <button type="button" className="btn btn--ghost" onClick={() => select(null)}>
            View all work
          </button>
        </div>
      )}
    </>
  );
}
