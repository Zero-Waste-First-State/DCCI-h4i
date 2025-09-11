// This component allows users to input a year and get the DNREC report for that year.

"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function DnrecReportButton() {
  const [year, setYear] = useState("");
  const [sites, setSites] = useState<{site_id: number, site_name: string}[]>([]);
  const [selectedSite, setSelectedSite] = useState("total")

  // Fetch sites on component mount
  useEffect(() => {
    const fetchSites = async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('Site')
          .select('site_id, site_name')
          .order('site_name', { ascending: true });

        if (error) throw error;
        setSites(data || []);
      } catch (error) {
        console.error('Error fetching sites:', error);
      }
    };

    fetchSites();
  }, []);

  const handleClick = async () => {
    if (!year) return; // optional: prevents opening without a year

    // Build URL with site parameter if not "total"
    let url = `/api/dnrec/pdf?year=${year}`;
    if (selectedSite !== "total") {
      url += `&site=${selectedSite}`;
    }

    window.open(url, "_blank"); // Open PDF in new tab
    
    // Save to DNREC bucket in background
    try {
      const response = await fetch(url);
      if (response.ok) {
        const pdfBlob = await response.blob();
        const siteSuffix = selectedSite === "total" ? "All_Sites" : `Site_${selectedSite}`;
        const fileName = `DNREC_Report_${year}_${siteSuffix}.pdf`;
        const file = new File([pdfBlob], fileName, { type: 'application/pdf' });
        
        const supabase = createClient();
        await supabase.storage
          .from('DNREC')
          .upload(fileName, file, { upsert: true });
      }
    } catch (error) {
      // Error saving DNREC report
      console.error('Error saving DNREC report:', error);
    }
  };

  return (
    <div className="flex gap-2 items-center mb-4">
      <input
        type="number"
        value={year}
        onChange={(e) => setYear(e.target.value)}
        placeholder="Enter year (e.g., 2025)"
        className="border px-2 py-1 rounded w-32"
      />
      <select
        value={selectedSite}
        onChange={(e) => setSelectedSite(e.target.value)}
        className="border px-2 py-1 rounded w-40"
      >
        <option value="total">All Sites (Total)</option>
        {sites.map((site) => (
          <option key={site.site_id} value={site.site_id.toString()}>
            {site.site_name}
          </option>
        ))}
      </select>
      <button
        onClick={handleClick}
        className="bg-dcciPrettyPink-100 text-white px-4 py-2 rounded font-semibold hover:bg-dcciPrettyPink-400"
      >
        View DNREC Report
      </button>
    </div>
  );
}