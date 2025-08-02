"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import TaskSelection from "@/components/task-selection";

export default function TaskSelectionPage() {
  const searchParams = useSearchParams();
  const siteId = searchParams.get("site");

  if (!siteId) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-md bg-grey rounded shadow p-6">
          <h1 className="text-2xl font-bold mb-4">Error</h1>
          <p className="mb-4">No site selected. Please go back and select a site.</p>
          <Link href="/volunteer-form" className="text-blue-600 hover:underline">
            ← Back to Site Selection
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <TaskSelection siteId={Number(siteId)} />
      <div className="mt-4 text-center">
        <Link href="/volunteer-form" className="text-blue-600 hover:underline">
          ← Back to Site Selection
        </Link>
      </div>
    </main>
  );
}
