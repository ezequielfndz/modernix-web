import type { Metadata } from "next";
import { Placeholder } from "@/components/placeholder";

export const metadata: Metadata = { title: "Armá tu PC" };

export default function ArmarPage() {
  return <Placeholder title="Armá tu PC">El armador se construye en los Sprints 4 y 5.</Placeholder>;
}
