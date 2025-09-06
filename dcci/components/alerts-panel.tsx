"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

interface Alert {
  id: string;
  type: 'contamination' | 'issue';
  site: string;
  date_time: string;
  user: string;
  description: string;
  submission_id: number;
}

export function AlertsPanel() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [resolving, setResolving] = useState<string | null>(null);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const markAsResolved = async (alertId: string, alertType: 'issue' | 'contamination') => {
    try {
      setResolving(alertId);
      const supabase = createClient();
      
      const tableName = alertType === 'issue' ? 'Issues' : 'Litter';
      const idField = alertType === 'issue' ? 'issue_id' : 'litter_id';
      const recordId = parseInt(alertId.split('-')[1]);
      
      const { error } = await supabase
        .from(tableName)
        .update({ resolved: true })
        .eq(idField, recordId);
      
      if (error) {
        console.error('Supabase update error:', error);
        throw error;
      }
      
      // Refresh alerts to remove the resolved one
      await fetchAlerts();
    } catch (err) {
      console.error('Error marking alert as resolved:', err);
    } finally {
      setResolving(null);
    }
  };

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const supabase = createClient();

      // Fetch recent issues and contamination records separately (only unresolved)
      const [issuesResult, contaminationResult, submissionsResult] = await Promise.all([
        supabase
          .from('Issues')
          .select('*')
          .eq('resolved', false)
          .order('issue_id', { ascending: false })
          .limit(10),
        
        supabase
          .from('Litter')
          .select('*')
          .eq('resolved', false)
          .order('litter_id', { ascending: false })
          .limit(10),

        supabase
          .from('Form Submission')
          .select(`
            submission_id,
            timestamp,
            first_name,
            last_name,
            site_id,
            Site(site_name)
          `)
          .order('timestamp', { ascending: false })
          .limit(100)
      ]);

      if (issuesResult.error) {
        console.error('Error fetching issues:', issuesResult.error);
        throw issuesResult.error;
      }
      if (contaminationResult.error) {
        console.error('Error fetching contamination:', contaminationResult.error);
        throw contaminationResult.error;
      }
      if (submissionsResult.error) {
        console.error('Error fetching submissions:', submissionsResult.error);
        throw submissionsResult.error;
      }

      console.log('Issues data:', issuesResult.data);
      console.log('Contamination data:', contaminationResult.data);
      console.log('Submissions data:', submissionsResult.data);
      console.log('Issues count:', issuesResult.data?.length || 0);
      console.log('Contamination count:', contaminationResult.data?.length || 0);
      
      // Debug: Check if resolved column exists
      if (issuesResult.data && issuesResult.data.length > 0) {
        console.log('Issues table columns:', Object.keys(issuesResult.data[0]));
        console.log('Sample issue resolved value:', issuesResult.data[0].resolved);
        console.log('Issues table has resolved column:', 'resolved' in issuesResult.data[0]);
      }
      if (contaminationResult.data && contaminationResult.data.length > 0) {
        console.log('Litter table columns:', Object.keys(contaminationResult.data[0]));
        console.log('Sample contamination resolved value:', contaminationResult.data[0].resolved);
        console.log('Litter table has resolved column:', 'resolved' in contaminationResult.data[0]);
      }
      
      // Debug: Check if we have any data at all
      if ((issuesResult.data?.length || 0) === 0 && (contaminationResult.data?.length || 0) === 0) {
        console.log('No data found with resolved filter, trying without filter...');
        const [allIssuesResult, allContaminationResult] = await Promise.all([
          supabase.from('Issues').select('*').limit(3),
          supabase.from('Litter').select('*').limit(3)
        ]);
        console.log('All issues (first 3):', allIssuesResult.data);
        console.log('All contamination (first 3):', allContaminationResult.data);
        
        // Check if resolved column exists
        if (allIssuesResult.data && allIssuesResult.data.length > 0) {
          console.log('Issues table columns:', Object.keys(allIssuesResult.data[0]));
        }
        if (allContaminationResult.data && allContaminationResult.data.length > 0) {
          console.log('Litter table columns:', Object.keys(allContaminationResult.data[0]));
        }
      }

      const alerts: Alert[] = [];

      // Process issues
      if (issuesResult.data) {
        issuesResult.data.forEach((issue: any) => {
          const submission = submissionsResult.data?.find(s => s.submission_id === issue.submission_id);
          if (submission) {
            const siteName = submission.Site?.site_name || `Site ${submission.site_id}`;
            const userName = `${submission.first_name} ${submission.last_name}`;
            const dateTime = new Date(submission.timestamp).toLocaleString();

            // Create description based on issue types
            const issueTypes = [];
            if (issue.broken_tools) issueTypes.push('Broken tools');
            if (issue.bin_holes) issueTypes.push('Bin holes');
            if (issue.bad_odors) issueTypes.push('Bad odors');
            if (issue.fruit_flies_mice_other_vectors) issueTypes.push('Fruit flies, mice, or other unwanted vectors');
            if (issue.litter) issueTypes.push('Litter present');
            if (issue.other) issueTypes.push(issue.other);

            const description = issueTypes.join(', ');

            alerts.push({
              id: `issue-${issue.issue_id}`,
              type: 'issue',
              site: siteName,
              date_time: dateTime,
              user: userName,
              description: description,
              submission_id: issue.submission_id
            });
          }
        });
      }

      // Process contamination
      if (contaminationResult.data) {
        contaminationResult.data.forEach((contamination: any) => {
          const submission = submissionsResult.data?.find(s => s.submission_id === contamination.submission_id);
          if (submission) {
            const siteName = submission.Site?.site_name || `Site ${submission.site_id}`;
            const userName = `${submission.first_name} ${submission.last_name}`;
            const dateTime = new Date(submission.timestamp).toLocaleString();

            // Create description based on contamination types
            const contaminationTypes = [];
            if (contamination.plastic_trash) contaminationTypes.push('Plastic trash');
            if (contamination.food_stickers) contaminationTypes.push('Food stickers');
            if (contamination.prohibited_organics) contaminationTypes.push('Prohibited organics');
            if (contamination.other_trash) contaminationTypes.push(contamination.other_trash);

            const contaminatedBins = [];
            if (contamination.bin_1_contaminated) contaminatedBins.push('Bin 1');
            if (contamination.bin_2_contaminated) contaminatedBins.push('Bin 2');
            if (contamination.bin_3_contaminated) contaminatedBins.push('Bin 3');
            if (contamination.bin_4_contaminated) contaminatedBins.push('Bin 4');

            let description = '';
            if (contaminatedBins.length > 0) {
              description += `Contaminated bins: ${contaminatedBins.join(', ')}`;
            }
            if (contaminationTypes.length > 0) {
              description += description ? `; Types: ${contaminationTypes.join(', ')}` : `Types: ${contaminationTypes.join(', ')}`;
            }

            alerts.push({
              id: `contamination-${contamination.litter_id}`,
              type: 'contamination',
              site: siteName,
              date_time: dateTime,
              user: userName,
              description: description,
              submission_id: contamination.submission_id
            });
          }
        });
      }

      // Sort by timestamp and take the most recent 5
      alerts.sort((a, b) => new Date(b.date_time).getTime() - new Date(a.date_time).getTime());
      setAlerts(alerts.slice(0, 5));

    } catch (err) {
      console.error('Error fetching alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">New Alerts</h3>
        </div>
        <div className="p-6">
          <div className="text-center text-gray-500">Loading alerts...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">New Alerts</h3>
      </div>
      <div className="p-6 space-y-4">
        {alerts.length === 0 ? (
          <div className="text-center text-gray-500 py-4">
            No recent alerts
          </div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded-lg border-l-4 ${
                alert.type === 'issue'
                  ? 'bg-red-50 border-red-400'
                  : 'bg-orange-50 border-orange-400'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      alert.type === 'issue'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-orange-100 text-orange-800'
                    }`}>
                      {alert.type === 'issue' ? 'Issue' : 'Contamination'}
                    </span>
                    <span className="text-sm font-medium text-gray-900">{alert.site}</span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">{alert.description}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>{alert.date_time}</span>
                      <span>by {alert.user}</span>
                    </div>
                    <button
                      onClick={() => markAsResolved(alert.id, alert.type)}
                      disabled={resolving === alert.id}
                      className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {resolving === alert.id ? 'Resolving...' : 'Mark as Resolved'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
