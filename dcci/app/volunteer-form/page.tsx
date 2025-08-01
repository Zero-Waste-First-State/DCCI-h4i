"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface Site {
  site_id: number;
  site_name: string;
}

export default function Page() {
  const [message, setMessage] = useState("");
  const [site, setSite] = useState<number | null>(null);
  const [sites, setSites] = useState<Site[]>([]);
  const router = useRouter();

  useEffect(() => {
    const fetchSites = async () => {
      const supabase = createClient();
      console.log("Fetching sites...");
      console.log("Supabase client created:", !!supabase);
      
      const { data, error } = await supabase
        .from("Site")
        .select("*");
      
      console.log("Supabase response:", { data, error });
      console.log("Data type:", typeof data);
      console.log("Data length:", data?.length);
      
      if (error) {
        console.error("Error fetching sites:", error);
        setMessage("Error loading sites: " + error.message);
      } else {
        console.log("Sites fetched successfully:", data);
        setSites(data || []);
      }
    };

    fetchSites();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!site) {
      setMessage("Please select a site");
      return;
    }

    // You can now use the selected site value
    console.log("Selected site:", site);
    
    // Proceed to next page (you might want to pass the site as a query param)
    router.push(`/task-selection?site=${site}`);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md bg-grey rounded shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Volunteer Form</h1>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block mb-1 font-medium" htmlFor="site">
              Site
            </label>
            <select
              className="w-full border rounded px-3 py-2"
              id="site"
              name="site"
              value={site || ""}
              onChange={(e) => setSite(e.target.value ? Number(e.target.value) : null)}
              required
            >
              <option value="">Select a site</option>
              {sites.map((siteItem: Site) => (
                <option key={siteItem.site_id} value={siteItem.site_id}>
                  {siteItem.site_name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700"
          >
            Continue to Task Selection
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