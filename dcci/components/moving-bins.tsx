"use client";

interface MovingBinsProps {
  submissionId: number;
  siteId: number;
}

export default function MovingBins({ submissionId, siteId }: MovingBinsProps) {
  return (
    <div className="w-full max-w-md bg-grey rounded shadow p-6">
      <h1 className="text-2xl font-bold mb-4">Moving Bins</h1>
      <p className="text-gray-600">Submission ID: {submissionId}</p>
      <p className="text-gray-600">Site ID: {siteId}</p>
      <p className="mt-4 text-gray-500">Form functionality coming soon...</p>
    </div>
  );
}
