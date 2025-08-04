"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";

interface IssueCornerProps {
  searchParams: URLSearchParams;
}

interface IssueData {
  brokenTools: boolean;
  holesInBin: boolean;
  badOdors: boolean;
  unwantedVectors: boolean;
  other: boolean;
  otherComment: string;
  noneOfThese: boolean;
  litter: boolean;
  litterComment: string;
}

export default function IssueCorner({ searchParams }: IssueCornerProps) {
  const [formData, setFormData] = useState<FormData | null>(null);
  const [issueData, setIssueData] = useState<IssueData>({
    brokenTools: false,
    holesInBin: false,
    badOdors: false,
    unwantedVectors: false,
    other: false,
    otherComment: "",
    noneOfThese: false,
    litter: false,
    litterComment: ""
  });
  const [message, setMessage] = useState("");
  const router = useRouter();

  // Parse form data from URL on component mount
  useEffect(() => {
    console.log("Issue Corner mounted, searchParams:", searchParams.toString());
    const data = parseFormDataFromURL(searchParams);
    if (!data) {
      setMessage("Error: Missing form data. Please start over.");
      return;
    }
    console.log("Parsed form data:", data);
    setFormData(data);

    // Load saved issue data from localStorage
    const savedIssueData = localStorage.getItem(`issue_corner_${data.submissionId}`);
    if (savedIssueData) {
      try {
        const loadedData = JSON.parse(savedIssueData);
        console.log("Loaded saved issue data:", loadedData);
        setIssueData(prev => ({ ...prev, ...loadedData }));
      } catch (error) {
        console.error("Error loading saved issue data:", error);
      }
    }
  }, [searchParams]);

  // Save issue data to localStorage whenever it changes
  useEffect(() => {
    if (formData) {
      console.log("Saving issue data to localStorage:", issueData);
      localStorage.setItem(`issue_corner_${formData.submissionId}`, JSON.stringify(issueData));
    }
  }, [issueData, formData]);

  const handleSubmit = () => {
    // Validate that at least one option is selected
    const hasSelection = issueData.brokenTools || issueData.holesInBin || 
                        issueData.badOdors || issueData.unwantedVectors || 
                        issueData.other || issueData.litter || issueData.noneOfThese;

    if (!hasSelection) {
      setMessage("Please select at least one option or 'None of these'");
      return;
    }

    // If "Other" is selected but no comment provided
    if (issueData.other && !issueData.otherComment.trim()) {
      setMessage("Please provide details for the 'Other' issue");
      return;
    }

    // If "Litter" is selected but no comment provided
    if (issueData.litter && !issueData.litterComment.trim()) {
      setMessage("Please provide details about the litter observed");
      return;
    }

    setMessage("");
    // Navigate to final submission
    router.push(`/volunteer-form/submit?${searchParams.toString()}`);
  };

  const handleBack = () => {
    if (!formData) return;
    // Go back to the previous task
    const params = new URLSearchParams({
      site: formData.site.toString(),
      firstName: formData.firstName,
      lastName: formData.lastName,
      tasks: formData.tasks,
      submissionId: formData.submissionId
    });
    
    // Navigate back to the task that was just completed
    const taskPathMap: Record<string, string> = {
      'add_material': 'adding-material',
      'measure_bin': 'measuring-bin',
      'move_bins': 'moving-bins',
      'finished_compost': 'finished-compost'
    };
    
    const taskPath = taskPathMap[formData.tasks];
    if (taskPath) {
      router.push(`/volunteer-form/task-selection/${taskPath}?${params.toString()}`);
    } else {
      router.push(`/volunteer-form/task-selection?${params.toString()}`);
    }
  };

  const updateIssueData = (field: keyof IssueData, value: boolean | string) => {
    console.log(`Updating ${field} to: ${value}`);
    setIssueData(prev => ({ ...prev, [field]: value }));
  };

  const handleCheckboxChange = (field: keyof IssueData, checked: boolean) => {
    // If "None of these" is selected, uncheck all others
    if (field === 'noneOfThese' && checked) {
      setIssueData({
        brokenTools: false,
        holesInBin: false,
        badOdors: false,
        unwantedVectors: false,
        other: false,
        otherComment: "",
        noneOfThese: true
      });
    } else if (field !== 'noneOfThese' && checked) {
      // If any other option is selected, uncheck "None of these"
      updateIssueData('noneOfThese', false);
      updateIssueData(field, checked);
    } else {
      updateIssueData(field, checked);
    }
  };

  if (!formData) {
    return (
      <div className="w-full max-w-md bg-grey rounded shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Error</h1>
        <p className="text-red-600">{message}</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md bg-grey rounded shadow p-6">
      <h1 className="text-2xl font-bold mb-4">Issue Corner</h1>
      
      <div className="mb-4 text-sm text-gray-600 bg-yellow-50 p-3 rounded">
        <p className="font-medium mb-2">⚠️ Important:</p>
        <p>If you notice any of these issues, please immediately notify the site manager:</p>
        <p className="font-medium mt-2">Brigid Gregory</p>
        <p>Text: (302-275-5164)</p>
        <p>Email: bgregory@plasticfreedelaware.org</p>
      </div>

      <div className="mb-6">
        <p className="mb-4 font-medium">
          Did you observe any of the following at/near the site?
        </p>
        
        <div className="space-y-3">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={issueData.brokenTools}
              onChange={(e) => handleCheckboxChange('brokenTools', e.target.checked)}
              className="mr-3"
            />
            Broken tools
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={issueData.holesInBin}
              onChange={(e) => handleCheckboxChange('holesInBin', e.target.checked)}
              className="mr-3"
            />
            Holes in a bin
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={issueData.badOdors}
              onChange={(e) => handleCheckboxChange('badOdors', e.target.checked)}
              className="mr-3"
            />
            Bad odors
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={issueData.unwantedVectors}
              onChange={(e) => handleCheckboxChange('unwantedVectors', e.target.checked)}
              className="mr-3"
            />
            Fruit flies, mice, or other unwanted vectors
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={issueData.other}
              onChange={(e) => handleCheckboxChange('other', e.target.checked)}
              className="mr-3"
            />
            Other
          </label>

          {issueData.other && (
            <div className="ml-6 mt-2">
              <textarea
                value={issueData.otherComment}
                onChange={(e) => updateIssueData('otherComment', e.target.value)}
                placeholder="Please describe the issue..."
                className="w-full border rounded px-3 py-2 text-sm"
                rows={3}
              />
            </div>
          )}

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={issueData.litter}
              onChange={(e) => handleCheckboxChange('litter', e.target.checked)}
              className="mr-3"
            />
            Litter
          </label>

          {issueData.litter && (
            <div className="ml-6 mt-2">
              <textarea
                value={issueData.litterComment}
                onChange={(e) => updateIssueData('litterComment', e.target.value)}
                placeholder="Please describe what kind of litter and where it was observed..."
                className="w-full border rounded px-3 py-2 text-sm"
                rows={3}
              />
            </div>
          )}

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={issueData.noneOfThese}
              onChange={(e) => handleCheckboxChange('noneOfThese', e.target.checked)}
              className="mr-3"
            />
            None of these
          </label>
        </div>
      </div>

      <div className="flex space-x-2">
        <button
          type="button"
          onClick={handleBack}
          className="flex-1 bg-gray-500 text-white py-2 rounded font-semibold hover:bg-gray-600"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="flex-1 bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700"
        >
          Continue to Submit
        </button>
      </div>

      {message && (
        <div className="mt-4 text-center text-red-600">
          {message}
        </div>
      )}
    </div>
  );
} 