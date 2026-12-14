import type { Metadata } from "next";
import { ChronicleDetail, chronicleMeta } from "@/components/chronicle-detail";
import { CHRONICLES } from "@/lib/content";

const chronicle = CHRONICLES.find((c) => c.slug === "razryv-petli") ?? CHRONICLES[0];

export const metadata: Metadata = chronicleMeta(chronicle);

export default function RazryvPetliPage() {
  return <ChronicleDetail chronicle={chronicle} />;
}
