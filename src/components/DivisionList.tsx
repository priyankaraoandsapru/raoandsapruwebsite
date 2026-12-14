import NextLink from "next/link";
import { getData } from "@/data/getData";
import s from "./DivisionList.module.css";

// The header's Divisions dropdown as a page section: two columns of links, the current one marked.
export async function DivisionList({ current }: { current?: string }) {
  const { divisions } = await getData();
  return (
    <ul className={s.list}>
      {divisions.map((d) => (
        <li key={d.slug}>
          <NextLink href={`/divisions/${d.slug}`} aria-current={d.slug === current ? "page" : undefined}>
            <span aria-hidden="true">▸ </span>
            {d.title}
          </NextLink>
        </li>
      ))}
    </ul>
  );
}
