"use client";
import { useSearchParams } from "next/navigation";
import AdditionalTasks from "@/components/additional-tasks";

export default function AdditionalTasksPage() {
  const searchParams = useSearchParams();
  return <AdditionalTasks searchParams={searchParams} />;
}
