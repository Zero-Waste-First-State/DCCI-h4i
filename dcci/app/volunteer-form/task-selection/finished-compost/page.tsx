"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import FinishedCompost from "@/components/finished-compost";

export default function FinishedCompostPage() {
  const searchParams = useSearchParams();
  const submissionId = searchParams.get("submissionId");
  const siteId = searchParams.get("siteId");

  if (!submissionId || !siteId) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-md bg-grey rounded shadow p-6">
          <h1 className="text-2xl font-bold mb-4">Error</h1>
          <p className="mb-4">Missing required parameters. Please go back and try again.</p>
          <Link href="/volunteer-form" className="text-blue-600 hover:underline">
            ← Back to Site Selection
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <FinishedCompost submissionId={Number(submissionId)} siteId={Number(siteId)} />
      <div className="mt-4 text-center space-x-4">
        <Link 
          href={`/volunteer-form/task-selection?siteId=${siteId}`} 
          className="text-blue-600 hover:underline"
        >
          ← Back to Task Selection
        </Link>
        <Link 
          href="/volunteer-form" 
          className="text-gray-600 hover:underline"
        >
          ← Back to Site Selection
        </Link>
      </div>
    </main>
  );
}
