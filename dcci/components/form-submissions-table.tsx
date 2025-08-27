"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

interface FormSubmission {
  submission_id: number;
  timestamp: string;
  site_id: number;
  first_name: string;
  last_name: string;
  site_name?: string;
}

interface Measurement {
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

interface AddingMaterial {
  bin_id: number;
  submission_id: number;
  greens_pounds?: number;
  greens_gallons?: number;
  browns_gallons?: number;
  red_line?: boolean;
  bin_type?: number;
}

interface MovingDay {
  moving_id: number;
  submission_id: number;
  move_bin1_bin2?: boolean;
  move_bin2_bin3?: boolean;
  move_bin3_bin4?: boolean;
  move_bin4_steel_bins?: boolean;
}

interface FinishedCompost {
  compost_id: number;
  submission_id: number;
  gallons_compost_taken?: number;
}

interface BrownsBin {
  browns_id: number;
  submission_id: number;
  bin_a_browns_gallons?: number;
  bin_b_browns_gallons?: number;
  bin_a_red_line?: boolean;
  bin_b_red_line?: boolean;
}

interface Issues {
  issue_id: number;
  submission_id: number;
  broken_tools?: boolean;
  bin_holes?: boolean;
  bad_odors?: boolean;
  fruit_flies_mice_other_vectors?: boolean;
  other?: string;
  litter?: boolean;
  litter_desc?: string;
}

interface SubmissionWithDetails extends FormSubmission {
  measurements?: Measurement[];
  adding_material?: AddingMaterial[];
  moving_day?: MovingDay[];
  finished_compost?: FinishedCompost[];
  browns_bin?: BrownsBin[];
  issues?: Issues[];
}

export function FormSubmissionsTable() {
  const [submissions, setSubmissions] = useState<SubmissionWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSubmission, setSelectedSubmission] = useState<SubmissionWithDetails | null>(null);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const supabase = createClient();

      // Fetch main form submissions with site names
      const { data: submissionsData, error: submissionsError } = await supabase
        .from('Form Submission')
        .select(`
          *,
          Site(site_name)
        `)
        .order('timestamp', { ascending: false });

      if (submissionsError) throw submissionsError;

      // Fetch related data for each submission
      const submissionsWithDetails = await Promise.all(
        (submissionsData || []).map(async (submission) => {
          const submissionId = submission.submission_id;
          
          // Fetch measurements
          const { data: measurements, error: measurementsError } = await supabase
            .from('Measurements')
            .select('*')
            .eq('submission_id', submissionId);

          // Fetch adding material
          const { data: addingMaterial, error: addingMaterialError } = await supabase
            .from('Adding Material')
            .select('*')
            .eq('submission_id', submissionId);

          // Fetch moving day
          const { data: movingDay, error: movingDayError } = await supabase
            .from('Moving Day')
            .select('*')
            .eq('submission_id', submissionId);

          // Fetch finished compost
          const { data: finishedCompost, error: finishedCompostError } = await supabase
            .from('Finished Compost')
            .select('*')
            .eq('submission_id', submissionId);

          // Fetch browns bin
          const { data: brownsBin, error: brownsBinError } = await supabase
            .from('Browns Bin')
            .select('*')
            .eq('submission_id', submissionId);

          // Fetch issues
          const { data: issues, error: issuesError } = await supabase
            .from('Issues')
            .select('*')
            .eq('submission_id', submissionId);

          // Log any errors for debugging
          if (measurementsError) console.error('Measurements error:', measurementsError);
          if (addingMaterialError) console.error('Adding Material error:', addingMaterialError);
          if (movingDayError) console.error('Moving Day error:', movingDayError);
          if (finishedCompostError) console.error('Finished Compost error:', finishedCompostError);
          if (brownsBinError) console.error('Browns Bin error:', brownsBinError);
          if (issuesError) console.error('Issues error:', issuesError);

          // Log successful data for debugging
          console.log(`Submission ${submissionId} data:`, {
            measurements: measurements?.length || 0,
            addingMaterial: addingMaterial?.length || 0,
            movingDay: movingDay?.length || 0,
            finishedCompost: finishedCompost?.length || 0,
            brownsBin: brownsBin?.length || 0,
            issues: issues?.length || 0
          });

          return {
            ...submission,
            site_name: submission.Site?.site_name,
            measurements: measurements || [],
            adding_material: addingMaterial || [],
            moving_day: movingDay || [],
            finished_compost: finishedCompost || [],
            browns_bin: brownsBin || [],
            issues: issues || [],
          };
        })
      );

      setSubmissions(submissionsWithDetails);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getTaskTypes = (submission: SubmissionWithDetails) => {
    const tasks = [];
    if (submission.measurements?.length) tasks.push('Measurements');
    if (submission.adding_material?.length) tasks.push('Adding Material');
    if (submission.moving_day?.length) tasks.push('Moving Day');
    if (submission.finished_compost?.length) tasks.push('Finished Compost');
    if (submission.browns_bin?.length) tasks.push('Browns Bin');
    return tasks.join(', ');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading submissions...</div>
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
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-blue-600">{submissions.length}</div>
          <div className="text-gray-600">Total Submissions</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-green-600">
            {submissions.filter(s => s.measurements?.length).length}
          </div>
          <div className="text-gray-600">Measurements</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-purple-600">
            {submissions.filter(s => s.adding_material?.length).length}
          </div>
          <div className="text-gray-600">Adding Material</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-orange-600">
            {submissions.filter(s => s.issues?.length).length}
          </div>
          <div className="text-gray-600">Issues Reported</div>
        </div>
      </div>

      {/* Submissions Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Form Submissions</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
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
                  Tasks
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {submissions.map((submission) => (
                <tr key={submission.submission_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(submission.timestamp)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {submission.first_name} {submission.last_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {submission.site_name || `Site ${submission.site_id}`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {getTaskTypes(submission)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => setSelectedSubmission(submission)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submission Details Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Submission Details - {selectedSubmission.first_name} {selectedSubmission.last_name}
                </h3>
                <button
                  onClick={() => setSelectedSubmission(null)}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="Close modal"
                  title="Close modal"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Date/Time</label>
                    <p className="mt-1 text-sm text-gray-900">{formatDate(selectedSubmission.timestamp)}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Site</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedSubmission.site_name || `Site ${selectedSubmission.site_id}`}</p>
                  </div>
                </div>

                {/* Measurements */}
                {selectedSubmission.measurements && selectedSubmission.measurements.length > 0 && (
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-2">Measurements</h4>
                    {selectedSubmission.measurements.map((measurement) => (
                      <div key={measurement.measurement_id} className="bg-gray-50 p-3 rounded">
                        <p><strong>Bin Type:</strong> {measurement.bin_type}</p>
                        {measurement.temp_left && <p><strong>Left Temp:</strong> {measurement.temp_left}°F</p>}
                        {measurement.temp_middle && <p><strong>Middle Temp:</strong> {measurement.temp_middle}°F</p>}
                        {measurement.temp_right && <p><strong>Right Temp:</strong> {measurement.temp_right}°F</p>}
                        {measurement.mix && <p><strong>Mix:</strong> {measurement.mix}</p>}
                      </div>
                    ))}
                  </div>
                )}

                {/* Adding Material */}
                {selectedSubmission.adding_material && selectedSubmission.adding_material.length > 0 && (
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-2">Adding Material</h4>
                    {selectedSubmission.adding_material.map((material) => (
                      <div key={material.bin_id} className="bg-gray-50 p-3 rounded">
                        {material.greens_pounds && <p><strong>Greens (lbs):</strong> {material.greens_pounds}</p>}
                        {material.greens_gallons && <p><strong>Greens (gallons):</strong> {material.greens_gallons}</p>}
                        {material.browns_gallons && <p><strong>Browns (gallons):</strong> {material.browns_gallons}</p>}
                        {material.red_line && <p><strong>At Red Line:</strong> {material.red_line ? 'Yes' : 'No'}</p>}
                      </div>
                    ))}
                  </div>
                )}

                {/* Issues */}
                {selectedSubmission.issues && selectedSubmission.issues.length > 0 && (
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-2">Issues Reported</h4>
                    {selectedSubmission.issues.map((issue) => (
                      <div key={issue.issue_id} className="bg-red-50 p-3 rounded border border-red-200">
                        {issue.broken_tools && <p>• Broken tools</p>}
                        {issue.bin_holes && <p>• Bin holes</p>}
                        {issue.bad_odors && <p>• Bad odors</p>}
                        {issue.fruit_flies_mice_other_vectors && <p>• Fruit flies/mice/other vectors</p>}
                        {issue.litter && <p>• Litter</p>}
                        {issue.other && <p>• Other: {issue.other}</p>}
                        {issue.litter_desc && <p>• Litter description: {issue.litter_desc}</p>}
                      </div>
                    ))}
                  </div>
                )}

                {/* Other task types can be added here */}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
