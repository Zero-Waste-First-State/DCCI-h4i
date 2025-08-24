"use client";
import { useSearchParams } from "next/navigation";
import MovingBins from "@/components/moving-bins";

export default function MovingBinsPage() {
  const searchParams = useSearchParams();
  return <MovingBins searchParams={searchParams} />;
}
