"use client";
import { useSearchParams } from "next/navigation";
import IssueCorner from "@/components/issue-corner";

export default function IssueCornerPage() {
  const searchParams = useSearchParams();
  return <IssueCorner searchParams={searchParams} />;
} 