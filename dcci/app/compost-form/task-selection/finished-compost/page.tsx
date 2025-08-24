"use client";
import { useSearchParams } from "next/navigation";
import FinishedCompost from "@/components/finished-compost";

export default function FinishedCompostPage() {
  const searchParams = useSearchParams();
  return <FinishedCompost searchParams={searchParams} />;
}
