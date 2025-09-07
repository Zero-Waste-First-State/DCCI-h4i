// This component allows users to input a year and get the DNREC report for that year.

"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function DnrecReportButton() {
  const [year, setYear] = useState("");

  const handleClick = async () => {
    if (!year) return; // optional: prevents opening without a year
    const url = `/api/dnrec/pdf?year=${year}`;
    window.open(url, "_blank"); // Open PDF in new tab
    
    // Silently save to DNREC bucket in background
    try {
      const response = await fetch(url);
      if (response.ok) {
        const pdfBlob = await response.blob();
        const fileName = `DNREC_Report_${year}.pdf`;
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
      <button
        onClick={handleClick}
        className="bg-dcciPrettyPink-100 text-white px-4 py-2 rounded font-semibold hover:bg-dcciPrettyPink-400"
      >
        View DNREC Report
      </button>
    </div>
  );
}