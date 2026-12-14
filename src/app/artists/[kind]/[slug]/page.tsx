import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TalentDetail } from "@/components/TalentDetail";
import { atLeastOne, getData } from "@/data/getData";
import { kindByPath, kinds, type Kind } from "@/data/people";

export async function generateStaticParams() {
  const { peopleOf } = await getData();
  return atLeastOne((Object.keys(kinds) as Kind[]).flatMap((k) => peopleOf[k].map((p) => ({ kind: kinds[k].path, slug: p.slug }))), { kind: "actors", slug: "none" });
}

const find = async (params: PageProps<"/artists/[kind]/[slug]">["params"]) => {
  const { kind, slug } = await params;
  const k = kindByPath(kind);
  const { peopleOf } = await getData();
  return k ? { k, p: peopleOf[k].find((x) => x.slug === slug), others: peopleOf[k] } : { k, p: undefined, others: [] };
};

export async function generateMetadata({ params }: PageProps<"/artists/[kind]/[slug]">): Promise<Metadata> {
  const { k, p } = await find(params);
  if (!k || !p) return {};
  return {
    title: `${p.name}: ${kinds[k].one}`,
    description: p.bio?.slice(0, 160) ?? `${p.name}, ${kinds[k].one.toLowerCase()}${p.work.length ? ` on ${p.work.map((w) => w.title).join(", ")}` : ""} · RSF Artists by Rao & Sapru Films.`,
    alternates: { canonical: `/artists/${kinds[k].path}/${p.slug}` },
    openGraph: { images: p.photo ? [p.photo.src] : undefined },
  };
}

export default async function PersonPage({ params }: PageProps<"/artists/[kind]/[slug]">) {
  const { k, p, others } = await find(params);
  if (!k || !p) notFound();
  return <TalentDetail person={p} others={others.filter((x) => x.slug !== p.slug).slice(0, 4)} />;
}
