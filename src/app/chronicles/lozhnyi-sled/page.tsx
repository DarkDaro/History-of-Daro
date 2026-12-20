import type { Metadata } from "next";
import { ChronicleDetail, chronicleMeta } from "@/components/chronicle-detail";
import { CHRONICLES } from "@/lib/content";

const chronicle = CHRONICLES.find((c) => c.slug === "lozhnyi-sled") ?? CHRONICLES[0];

export const metadata: Metadata = chronicleMeta(chronicle);

export default function LozhnyiSledPage() {
  return <ChronicleDetail chronicle={chronicle} />;
}
