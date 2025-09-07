"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

interface MeasurementRecord {
  measurement_id: number;
  submission_id: number;
  bin_type: string;
  temp_left?: number;
  temp_middle?: number;
  temp_right?: number;
  left_squeeze?: string;
  middle_squeeze?: string;
  right_squeeze?: string;
  left_corrective_actions?: string;
  middle_corrective_actions?: string;
  right_corrective_actions?: string;
  mix?: string;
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

export function MeasurementsTable() {
  const [measurements, setMeasurements] = useState<MeasurementRecord[]>([]);
  const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMeasurement, setSelectedMeasurement] = useState<MeasurementRecord | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const supabase = createClient();

      // Fetch all measurement records
      const { data: measurementsData, error: measurementsError } = await supabase
        .from('Measurements')
        .select('*')
        .order('measurement_id', { ascending: false });

      if (measurementsError) throw measurementsError;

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

      setMeasurements(measurementsData || []);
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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading measurements data...</div>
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
              <h2 className="text-xl font-semibold text-gray-900">Measurements Records</h2>
              <p className="text-sm text-gray-600 mt-1">
                Total Records: {measurements.length}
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
           <table className="min-w-full divide-y divide-gray-200" style={{ minWidth: '1000px' }}>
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
                   Bin Type
                 </th>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                   Left Temp (°F)
                 </th>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                   Middle Temp (°F)
                 </th>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                   Right Temp (°F)
                 </th>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                   Actions
                 </th>
               </tr>
             </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {measurements.map((measurement) => {
                const submission = getSubmissionInfo(measurement.submission_id);
                return (
                  <tr key={measurement.measurement_id} className="hover:bg-gray-50">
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
                      {measurement.submission_id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {measurement.bin_type || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {measurement.temp_left ? `${measurement.temp_left}°F` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {measurement.temp_middle ? `${measurement.temp_middle}°F` : 'N/A'}
                    </td>
                                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                       {measurement.temp_right ? `${measurement.temp_right}°F` : 'N/A'}
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                       <button
                         onClick={() => setSelectedMeasurement(measurement)}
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

       {/* Measurement Details Modal */}
       {selectedMeasurement && (
         <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
           <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
             <div className="mt-3">
               <div className="flex justify-between items-center mb-4">
                 <div>
                   <h3 className="text-lg font-medium text-gray-900">
                     Measurement Details
                   </h3>
                   <p className="text-sm text-gray-600 mt-1">
                     Measurement ID: {selectedMeasurement.measurement_id} | Submission ID: {selectedMeasurement.submission_id}
                   </p>
                 </div>
                 <button
                   onClick={() => setSelectedMeasurement(null)}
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
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-green-50 p-3 rounded border border-green-200">
                        <p className="text-sm font-medium text-gray-700">Bin Type</p>
                        <p className="text-black font-semibold">{selectedMeasurement.bin_type}</p>
                      </div>
                      <div className="bg-green-50 p-3 rounded border border-green-200">
                        <p className="text-sm font-medium text-gray-700">Mix</p>
                        <p className="text-black font-semibold">{selectedMeasurement.mix || 'N/A'}</p>
                      </div>
                    </div>
                  </div>

                 {/* Temperature Readings */}
                 <div>
                   <h4 className="text-md font-medium text-black mb-2">Temperature Readings</h4>
                   <div className="grid grid-cols-3 gap-4">
                     <div className="bg-gray-50 p-3 rounded">
                       <p className="text-sm font-medium text-gray-700">Left Temperature</p>
                       <p className="text-lg font-semibold text-black">
                         {selectedMeasurement.temp_left ? `${selectedMeasurement.temp_left}°F` : 'N/A'}
                       </p>
                     </div>
                     <div className="bg-gray-50 p-3 rounded">
                       <p className="text-sm font-medium text-gray-700">Middle Temperature</p>
                       <p className="text-lg font-semibold text-black">
                         {selectedMeasurement.temp_middle ? `${selectedMeasurement.temp_middle}°F` : 'N/A'}
                       </p>
                     </div>
                     <div className="bg-gray-50 p-3 rounded">
                       <p className="text-sm font-medium text-gray-700">Right Temperature</p>
                       <p className="text-lg font-semibold text-black">
                         {selectedMeasurement.temp_right ? `${selectedMeasurement.temp_right}°F` : 'N/A'}
                       </p>
                     </div>
                   </div>
                 </div>

                 {/* Squeeze Tests */}
                 <div>
                   <h4 className="text-md font-medium text-black mb-2">Squeeze Tests</h4>
                   <div className="grid grid-cols-3 gap-4">
                     <div className="bg-blue-50 p-3 rounded border border-blue-200">
                       <p className="text-sm font-medium text-gray-700">Left Squeeze</p>
                       <p className="text-black">{selectedMeasurement.left_squeeze || 'N/A'}</p>
                     </div>
                     <div className="bg-blue-50 p-3 rounded border border-blue-200">
                       <p className="text-sm font-medium text-gray-700">Middle Squeeze</p>
                       <p className="text-black">{selectedMeasurement.middle_squeeze || 'N/A'}</p>
                     </div>
                     <div className="bg-blue-50 p-3 rounded border border-blue-200">
                       <p className="text-sm font-medium text-gray-700">Right Squeeze</p>
                       <p className="text-black">{selectedMeasurement.right_squeeze || 'N/A'}</p>
                     </div>
                   </div>
                 </div>

                 {/* Corrective Actions */}
                 <div>
                   <h4 className="text-md font-medium text-black mb-2">Corrective Actions</h4>
                   <div className="grid grid-cols-3 gap-4">
                     <div className="bg-amber-50 p-3 rounded border border-amber-200">
                       <p className="text-sm font-medium text-gray-700">Left Corrective Actions</p>
                       <p className="text-black">{selectedMeasurement.left_corrective_actions || 'None recorded'}</p>
                     </div>
                     <div className="bg-amber-50 p-3 rounded border border-amber-200">
                       <p className="text-sm font-medium text-gray-700">Middle Corrective Actions</p>
                       <p className="text-black">{selectedMeasurement.middle_corrective_actions || 'None recorded'}</p>
                     </div>
                     <div className="bg-amber-50 p-3 rounded border border-amber-200">
                       <p className="text-sm font-medium text-gray-700">Right Corrective Actions</p>
                       <p className="text-black">{selectedMeasurement.right_corrective_actions || 'None recorded'}</p>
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
