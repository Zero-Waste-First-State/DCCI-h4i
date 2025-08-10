"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import AddingMaterial from "@/components/adding-material";
import { parseFormDataFromURL } from "@/lib/utils";

export default function AddingMaterialPage() {
  const searchParams = useSearchParams();
  const formData = parseFormDataFromURL(searchParams);

  if (!formData) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-md bg-grey rounded shadow p-6">
          <h1 className="text-2xl font-bold mb-4">Error</h1>
          <p className="mb-4">Missing required form data. Please go back and start over.</p>
          <Link href="/volunteer-form" className="text-blue-600 hover:underline">
            ← Back to Site Selection
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <AddingMaterial searchParams={searchParams} />
      <div className="mt-4 text-center">
        <Link href="/volunteer-form" className="text-blue-600 hover:underline">
          ← Back to Site Selection
        </Link>
      </div>
    </main>
  );
}
