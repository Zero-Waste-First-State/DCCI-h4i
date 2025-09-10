"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

interface AddingMaterialRecord {
  bin_id: number;
  submission_id: number;
  greens_pounds?: number;
  greens_gallons?: number;
  browns_gallons?: number;
  red_line?: boolean;
  bin_type?: number;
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

export function AddingMaterialTable() {
  const [materials, setMaterials] = useState<AddingMaterialRecord[]>([]);
  const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMaterial, setSelectedMaterial] = useState<AddingMaterialRecord | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const supabase = createClient();

                    // Fetch all adding material records
       const { data: materialsData, error: materialsError } = await supabase
         .from('Adding Material')
         .select('*')
         .order('bin_id', { ascending: false });

       if (materialsError) throw materialsError;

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

      setMaterials(materialsData || []);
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

  const formatBinType = (binType: number | undefined) => {
    if (!binType) return 'N/A';
    return `Bin ${binType}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading adding material data...</div>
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
              <h2 className="text-xl font-semibold text-gray-900">Adding Material Records</h2>
              <p className="text-sm text-gray-600 mt-1">
                Total Records: {materials.length}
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
                  Bin Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Greens (lbs)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Greens (gallons)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Browns (gallons)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  At Red Line
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
                             {materials.map((material) => {
                 const submission = getSubmissionInfo(material.submission_id);
                 return (
                   <tr key={material.bin_id} className="hover:bg-gray-50">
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
                      {formatBinType(material.bin_type)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {material.greens_pounds || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {material.greens_gallons || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {material.browns_gallons || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        material.red_line 
                          ? 'bg-red-100 text-red-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {material.red_line ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => setSelectedMaterial(material)}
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

      {/* Adding Material Details Modal */}
      {selectedMaterial && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    Adding Material Details
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Bin ID: {selectedMaterial.bin_id} | Submission ID: {selectedMaterial.submission_id}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedMaterial(null)}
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
                {/* Basic Info */}
                <div>
                  <h4 className="text-md font-medium text-black mb-2">Basic Information</h4>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="bg-green-50 p-3 rounded border border-green-200">
                      <p className="text-sm font-medium text-gray-700">Bin Type</p>
                      <p className="text-black font-semibold">{formatBinType(selectedMaterial.bin_type)}</p>
                    </div>
                  </div>
                </div>

                {/* Material Quantities */}
                <div>
                  <h4 className="text-md font-medium text-black mb-2">Material Quantities</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-blue-50 p-3 rounded border border-blue-200">
                      <p className="text-sm font-medium text-gray-700">Greens (pounds)</p>
                      <p className="text-lg font-semibold text-blue-800">
                        {selectedMaterial.greens_pounds ? `${selectedMaterial.greens_pounds} lbs` : 'N/A'}
                      </p>
                    </div>
                    <div className="bg-blue-50 p-3 rounded border border-blue-200">
                      <p className="text-sm font-medium text-gray-700">Greens (gallons)</p>
                      <p className="text-lg font-semibold text-blue-800">
                        {selectedMaterial.greens_gallons ? `${selectedMaterial.greens_gallons} gal` : 'N/A'}
                      </p>
                    </div>
                    <div className="bg-amber-50 p-3 rounded border border-amber-200">
                      <p className="text-sm font-medium text-gray-700">Browns (gallons)</p>
                      <p className="text-lg font-semibold text-amber-800">
                        {selectedMaterial.browns_gallons ? `${selectedMaterial.browns_gallons} gal` : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Status */}
                <div>
                  <h4 className="text-md font-medium text-black mb-2">Status</h4>
                  <div className={`p-3 rounded border ${selectedMaterial.red_line ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                    <p className="text-sm font-medium text-gray-700">At Red Line</p>
                    <p className={`font-semibold ${selectedMaterial.red_line ? 'text-red-800' : 'text-green-800'}`}>
                      {selectedMaterial.red_line ? 'Yes' : 'No'}
                    </p>
                  </div>
                </div>

                {/* Summary */}
                <div>
                  <h4 className="text-md font-medium text-black mb-2">Summary</h4>
                  <div className="bg-gray-50 p-3 rounded border border-gray-200">
                    <p className="text-sm font-medium text-gray-700">Total Material Added</p>
                    <p className="text-lg font-semibold text-gray-800">
                      {[
                        selectedMaterial.greens_pounds ? `${selectedMaterial.greens_pounds} lbs greens` : null,
                        selectedMaterial.greens_gallons ? `${selectedMaterial.greens_gallons} gal greens` : null,
                        selectedMaterial.browns_gallons ? `${selectedMaterial.browns_gallons} gal browns` : null
                      ].filter(Boolean).join(', ') || 'No quantities recorded'}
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
