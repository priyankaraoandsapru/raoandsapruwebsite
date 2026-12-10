import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TalentDetail } from "@/components/TalentDetail";
import { getSinger, singers } from "@/data/people";

export function generateStaticParams() {
  return singers.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/music/talent/[slug]">): Promise<Metadata> {
  const p = getSinger((await params).slug);
  if (!p) return {};
  return {
    title: `${p.name}: Singer`,
    description: `${p.name}, singer on the RSF Music roster of Rao & Sapru Films.`,
    alternates: { canonical: `/music/talent/${p.slug}` },
    openGraph: { images: p.photo ? [p.photo.src] : undefined },
  };
}

export default async function SingerPage({ params }: PageProps<"/music/talent/[slug]">) {
  const p = getSinger((await params).slug);
  if (!p) notFound();
  return <TalentDetail person={p} others={singers.filter((x) => x.slug !== p.slug).slice(0, 4)} />;
}
