"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

interface MovingBinRecord {
  moving_id: number;
  submission_id: number;
  move_bin1_bin2?: boolean;
  move_bin2_bin3?: boolean;
  move_bin3_bin4?: boolean;
  move_bin4_steel_bins?: boolean;
}

interface FormSubmission {
  submission_id: number;
  timestamp: string;
  site_id: number;
  first_name: string;
  last_name: string;
  user_email: string;
  site_name?: string;
}

export function MovingBinsTable() {
  const [movingBins, setMovingBins] = useState<MovingBinRecord[]>([]);
  const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMovingBin, setSelectedMovingBin] = useState<MovingBinRecord | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const supabase = createClient();

      // Fetch all moving bin records
      const { data: movingBinsData, error: movingBinsError } = await supabase
        .from('Moving Day')
        .select('*')
        .order('moving_id', { ascending: false });

      if (movingBinsError) throw movingBinsError;

      // Fetch form submissions for context
      const { data: submissionsData, error: submissionsError } = await supabase
        .from('Form Submission')
        .select(`
          submission_id,
          timestamp,
          site_id,
          first_name,
          last_name,
          user_email,
          Site(site_name)
        `)
        .order('timestamp', { ascending: false });

      if (submissionsError) throw submissionsError;

      setMovingBins(movingBinsData || []);
      setSubmissions(submissionsData || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getSubmissionInfo = (submissionId: number) => {
    const submission = submissions.find(s => s.submission_id === submissionId);
    return submission;
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getMovesDescription = (movingBin: MovingBinRecord) => {
    const moves = [];
    if (movingBin.move_bin1_bin2) moves.push('Bin 1 → Bin 2');
    if (movingBin.move_bin2_bin3) moves.push('Bin 2 → Bin 3');
    if (movingBin.move_bin3_bin4) moves.push('Bin 3 → Bin 4');
    if (movingBin.move_bin4_steel_bins) moves.push('Bin 4 → Steel Bins');
    return moves.length > 0 ? moves.join(', ') : 'No moves recorded';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading moving bins data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="text-red-800">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Moving Bins Records</h2>
              <p className="text-sm text-gray-600 mt-1">
                Total Records: {movingBins.length}
              </p>
            </div>
            <button
              onClick={() => window.history.back()}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200" style={{ minWidth: '800px' }}>
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date/Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Volunteer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Site
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submission ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bin Moves
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {movingBins.map((movingBin) => {
                const submission = getSubmissionInfo(movingBin.submission_id);
                return (
                  <tr key={movingBin.moving_id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {submission ? formatDate(submission.timestamp) : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {submission ? `${submission.first_name} ${submission.last_name}` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {submission ? (submission.site_name || `Site ${submission.site_id}`) : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {movingBin.submission_id}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="max-w-xs">
                        <div className="truncate" title={getMovesDescription(movingBin)}>
                          {getMovesDescription(movingBin)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => setSelectedMovingBin(movingBin)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Moving Bin Details Modal */}
      {selectedMovingBin && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    Moving Bin Details
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Moving ID: {selectedMovingBin.moving_id} | Submission ID: {selectedMovingBin.submission_id}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedMovingBin(null)}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="Close modal"
                  title="Close modal"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4 text-black">
                {/* Bin Moves */}
                <div>
                  <h4 className="text-md font-medium text-black mb-2">Bin Movements</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className={`p-3 rounded border ${selectedMovingBin.move_bin1_bin2 ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}>
                      <p className="text-sm font-medium text-gray-700">Bin 1 → Bin 2</p>
                      <p className={`font-semibold ${selectedMovingBin.move_bin1_bin2 ? 'text-blue-800' : 'text-gray-500'}`}>
                        {selectedMovingBin.move_bin1_bin2 ? 'Completed' : 'Not performed'}
                      </p>
                    </div>
                    <div className={`p-3 rounded border ${selectedMovingBin.move_bin2_bin3 ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}>
                      <p className="text-sm font-medium text-gray-700">Bin 2 → Bin 3</p>
                      <p className={`font-semibold ${selectedMovingBin.move_bin2_bin3 ? 'text-blue-800' : 'text-gray-500'}`}>
                        {selectedMovingBin.move_bin2_bin3 ? 'Completed' : 'Not performed'}
                      </p>
                    </div>
                    <div className={`p-3 rounded border ${selectedMovingBin.move_bin3_bin4 ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}>
                      <p className="text-sm font-medium text-gray-700">Bin 3 → Bin 4</p>
                      <p className={`font-semibold ${selectedMovingBin.move_bin3_bin4 ? 'text-blue-800' : 'text-gray-500'}`}>
                        {selectedMovingBin.move_bin3_bin4 ? 'Completed' : 'Not performed'}
                      </p>
                    </div>
                    <div className={`p-3 rounded border ${selectedMovingBin.move_bin4_steel_bins ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}>
                      <p className="text-sm font-medium text-gray-700">Bin 4 → Steel Bins</p>
                      <p className={`font-semibold ${selectedMovingBin.move_bin4_steel_bins ? 'text-blue-800' : 'text-gray-500'}`}>
                        {selectedMovingBin.move_bin4_steel_bins ? 'Completed' : 'Not performed'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div>
                  <h4 className="text-md font-medium text-black mb-2">Summary</h4>
                  <div className="bg-green-50 p-3 rounded border border-green-200">
                    <p className="text-sm font-medium text-gray-700">Total Movements</p>
                    <p className="text-lg font-semibold text-green-800">
                      {[
                        selectedMovingBin.move_bin1_bin2,
                        selectedMovingBin.move_bin2_bin3,
                        selectedMovingBin.move_bin3_bin4,
                        selectedMovingBin.move_bin4_steel_bins
                      ].filter(Boolean).length} completed
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
