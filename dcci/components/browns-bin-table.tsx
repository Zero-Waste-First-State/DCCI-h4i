"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

interface BrownsBinRecord {
  browns_id: number;
  submission_id: number;
  bin_a_browns_gallons?: number;
  bin_b_browns_gallons?: number;
  bin_a_red_line?: boolean;
  bin_b_red_line?: boolean;
}

interface FormSubmission {
  submission_id: number;
  timestamp: string;
  site_id: number;
  first_name: string;
  last_name: string;
  user_email: string;
  site_name?: string;
  Site: {
    site_name: string;
  } | null;
}

export function BrownsBinTable() {
  const [brownsBins, setBrownsBins] = useState<BrownsBinRecord[]>([]);
  const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBrownsBin, setSelectedBrownsBin] = useState<BrownsBinRecord | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const supabase = createClient();

      // Fetch all browns bin records
      const { data: brownsBinsData, error: brownsBinsError } = await supabase
        .from('Browns Bin')
        .select('*')
        .order('browns_id', { ascending: false });

      if (brownsBinsError) throw brownsBinsError;

      // Fetch form submissions for context
      const { data: submissionsData, error: submissionsError } = await supabase
        .from('Form Submission')
        .select(`
          *,
          Site(site_name)
        `)
        .order('timestamp', { ascending: false });

      if (submissionsError) throw submissionsError;

      // Flatten the Site data for easier access
      const flattenedSubmissions = (submissionsData || []).map(submission => ({
        ...submission,
        site_name: submission.Site?.site_name
      }));

      setBrownsBins(brownsBinsData || []);
      setSubmissions(flattenedSubmissions);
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
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading browns bin data...</div>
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
              <h2 className="text-xl font-semibold text-gray-900">Browns Bin Records</h2>
              <p className="text-sm text-gray-600 mt-1">
                Total Records: {brownsBins.length}
              </p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200" style={{ minWidth: '1000px' }}>
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date/Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Site
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bin A (gallons)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bin A Red Line
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bin B (gallons)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bin B Red Line
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {brownsBins.map((brownsBin) => {
                const submission = getSubmissionInfo(brownsBin.submission_id);
                return (
                  <tr key={brownsBin.browns_id} className="hover:bg-gray-50">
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
                      {brownsBin.bin_a_browns_gallons || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        brownsBin.bin_a_red_line 
                          ? 'bg-red-100 text-red-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {brownsBin.bin_a_red_line ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {brownsBin.bin_b_browns_gallons || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        brownsBin.bin_b_red_line 
                          ? 'bg-red-100 text-red-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {brownsBin.bin_b_red_line ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => setSelectedBrownsBin(brownsBin)}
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

      {/* Browns Bin Details Modal */}
      {selectedBrownsBin && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    Browns Bin Details
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Browns ID: {selectedBrownsBin.browns_id} | Submission ID: {selectedBrownsBin.submission_id}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedBrownsBin(null)}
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
                {/* Bin A Information */}
                <div>
                  <h4 className="text-md font-medium text-black mb-2">Bin A</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-amber-50 p-3 rounded border border-amber-200">
                      <p className="text-sm font-medium text-gray-700">Browns (gallons)</p>
                      <p className="text-lg font-semibold text-amber-800">
                        {selectedBrownsBin.bin_a_browns_gallons ? `${selectedBrownsBin.bin_a_browns_gallons} gal` : 'N/A'}
                      </p>
                    </div>
                    <div className={`p-3 rounded border ${selectedBrownsBin.bin_a_red_line ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                      <p className="text-sm font-medium text-gray-700">At Red Line</p>
                      <p className={`font-semibold ${selectedBrownsBin.bin_a_red_line ? 'text-red-800' : 'text-green-800'}`}>
                        {selectedBrownsBin.bin_a_red_line ? 'Yes' : 'No'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bin B Information */}
                <div>
                  <h4 className="text-md font-medium text-black mb-2">Bin B</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-amber-50 p-3 rounded border border-amber-200">
                      <p className="text-sm font-medium text-gray-700">Browns (gallons)</p>
                      <p className="text-lg font-semibold text-amber-800">
                        {selectedBrownsBin.bin_b_browns_gallons ? `${selectedBrownsBin.bin_b_browns_gallons} gal` : 'N/A'}
                      </p>
                    </div>
                    <div className={`p-3 rounded border ${selectedBrownsBin.bin_b_red_line ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                      <p className="text-sm font-medium text-gray-700">At Red Line</p>
                      <p className={`font-semibold ${selectedBrownsBin.bin_b_red_line ? 'text-red-800' : 'text-green-800'}`}>
                        {selectedBrownsBin.bin_b_red_line ? 'Yes' : 'No'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div>
                  <h4 className="text-md font-medium text-black mb-2">Summary</h4>
                  <div className="bg-gray-50 p-3 rounded border border-gray-200">
                    <p className="text-sm font-medium text-gray-700">Total Browns Added</p>
                    <p className="text-lg font-semibold text-gray-800">
                      {(() => {
                        const binA = selectedBrownsBin.bin_a_browns_gallons || 0;
                        const binB = selectedBrownsBin.bin_b_browns_gallons || 0;
                        const total = binA + binB;
                        return total > 0 ? `${total} gallons` : 'No quantities recorded';
                      })()}
                    </p>
                  </div>
                </div>

                {/* Status Overview */}
                <div>
                  <h4 className="text-md font-medium text-black mb-2">Status Overview</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className={`p-3 rounded border ${selectedBrownsBin.bin_a_red_line || selectedBrownsBin.bin_b_red_line ? 'bg-orange-50 border-orange-200' : 'bg-green-50 border-green-200'}`}>
                      <p className="text-sm font-medium text-gray-700">Overall Status</p>
                      <p className={`font-semibold ${selectedBrownsBin.bin_a_red_line || selectedBrownsBin.bin_b_red_line ? 'text-orange-800' : 'text-green-800'}`}>
                        {selectedBrownsBin.bin_a_red_line || selectedBrownsBin.bin_b_red_line ? 'At Capacity' : 'Normal'}
                      </p>
                    </div>
                    <div className="bg-blue-50 p-3 rounded border border-blue-200">
                      <p className="text-sm font-medium text-gray-700">Bins at Red Line</p>
                      <p className="text-lg font-semibold text-blue-800">
                        {[selectedBrownsBin.bin_a_red_line, selectedBrownsBin.bin_b_red_line].filter(Boolean).length} of 2
                      </p>
                    </div>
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
