"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface Site {
  site_id: number;
  site_name: string;
}

export default function useVolunteerForm() {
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

    console.log("Selected site:", site);
    // Navigate to task selection with site parameter
    router.push(`/volunteer-form/task-selection?site=${site}`);
  };

  const handleSiteChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSite(e.target.value ? Number(e.target.value) : null);
  };

  return {
    message,
    site,
    sites,
    handleSubmit,
    handleSiteChange,
  };
}
