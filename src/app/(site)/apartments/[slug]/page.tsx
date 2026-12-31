import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProperty } from "@/lib/server/catalog";
import { PropertyView } from "@/components/stays/PropertyView";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProperty("apartment", (await params).slug);
  return p ? { title: p.name, description: p.description, robots: p.is_sample ? { index: false } : undefined } : {};
}

export default async function PropertyPage({ params, searchParams }: Props) {
  const p = await getProperty("apartment", (await params).slug);
  if (!p) notFound();
  return <PropertyView p={p} q={await searchParams} />;
}
