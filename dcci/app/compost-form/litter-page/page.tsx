"use client";
import { useSearchParams } from "next/navigation";
import LitterPage from "@/components/litter-page";

export default function Page() {
  const searchParams = useSearchParams();
  return <LitterPage searchParams={searchParams} />;
}
