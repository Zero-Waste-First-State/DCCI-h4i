// This component allows users to input a year and get the DNREC report for that year.

"use client";
import { useState } from "react";

export default function DnrecReportButton() {
  const [year, setYear] = useState("");

  const handleClick = () => {
    if (!year) return; // optional: prevents opening without a year
    const url = `/api/dnrec/pdf?year=${year}`;
    window.open(url, "_blank"); // opens PDF in new tab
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