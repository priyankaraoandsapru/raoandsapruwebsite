import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TalentDetail } from "@/components/TalentDetail";
import { actorsList, getActor } from "@/data/people";

export function generateStaticParams() {
  return actorsList.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/films/talent/[slug]">): Promise<Metadata> {
  const p = getActor((await params).slug);
  if (!p) return {};
  return {
    title: `${p.name}: Actor`,
    description: `${p.name} in Rao & Sapru Films work: ${p.work.map((w) => w.title).join(", ")}.`,
    alternates: { canonical: `/films/talent/${p.slug}` },
    openGraph: { images: p.photo ? [p.photo.src] : undefined },
  };
}

export default async function ActorPage({ params }: PageProps<"/films/talent/[slug]">) {
  const p = getActor((await params).slug);
  if (!p) notFound();
  return <TalentDetail person={p} others={actorsList.filter((x) => x.slug !== p.slug).slice(0, 4)} />;
}
