import type { Metadata } from "next";
import { DealerDirectory } from "@/components/dealer/directory";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "Car Dealers in UAE | Verified Showrooms",
  description: "Find verified car dealers and showrooms in Dubai, Abu Dhabi, Sharjah and across the UAE. Browse their stock and contact them directly.",
  alternates: { canonical: "/car-dealers/" },
};

export default function Page() {
  return <DealerDirectory />;
}
