"use client";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function Page() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [site, setSite] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();

    // Check if user exists
    const { data: existing, error: fetchError } = await supabase
      .from("User")
      .select("*")
      .eq("full_name", fullName)
      .eq("email", email)
      .maybeSingle();

    if (fetchError) {
      setMessage("Error checking user: " + fetchError.message);
      return;
    }

    // Insert only if not found
    if (!existing) {
      const { error: insertError } = await supabase.from("User").insert([
        { full_name: fullName, email: email, site: site },
      ]);
      if (insertError) {
        setMessage("Error creating user: " + insertError.message);
        return;
      }
    }

    // Always proceed to the next page
    router.push("/task-selection");
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md bg-grey rounded shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Volunteer Form</h1>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block mb-1 font-medium" htmlFor="name">
              Full Name
            </label>
            <input
              className="w-full border rounded px-3 py-2"
              type="text"
              id="name"
              name="name"
              placeholder="Your name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label className="block mb-1 font-medium" htmlFor="email">
              Email
            </label>
            <input
              className="w-full border rounded px-3 py-2"
              type="email"
              id="email"
              name="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label className="block mb-1 font-medium" htmlFor="site">
              Site
            </label>
            <input
              className="w-full border rounded px-3 py-2"
              type="text"
              id="site"
              name="site"
              placeholder="Active site"
              value={site}
              onChange={(e) => setSite(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700"
          >
            Submit
          </button>
        </form>
        {message && <div className="mt-4 text-center">{message}</div>}
        <div className="mt-4 text-center">
          <Link href="/" className="text-blue-600 hover:underline">
            ← Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}