"use client";

import { useState } from "react";
import { starRoles, type Person } from "@/data/people";
import { TalentGrid } from "./TalentGrid";
import s from "./StarFilter.module.css";

// The Superstars grid with a filter: everyone, the ones Rao & Sapru introduced, or one role.
export function StarFilter({ people }: { people: Person[] }) {
  const [show, setShow] = useState("all");
  const filters = [
    { id: "all", label: "All" },
    ...(people.some((p) => p.introduced) ? [{ id: "introduced", label: "Introduced By Us" }] : []),
    ...Object.entries(starRoles)
      .filter(([role]) => people.some((p) => p.role === role))
      .map(([id, r]) => ({ id, label: r.many })),
  ];
  const shown = people.filter((p) => show === "all" || (show === "introduced" ? p.introduced : p.role === show));
  return (
    <>
      <div className={s.bar} role="group" aria-label="Filter superstars">
        {filters.map((f) => (
          <button key={f.id} type="button" className={s.chip} aria-pressed={show === f.id} onClick={() => setShow(f.id)}>
            {f.label}
            <span className={s.count}>{f.id === "all" ? people.length : people.filter((p) => (f.id === "introduced" ? p.introduced : p.role === f.id)).length}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} shown
      </p>
      <TalentGrid key={show} people={shown} />
    </>
  );
}
