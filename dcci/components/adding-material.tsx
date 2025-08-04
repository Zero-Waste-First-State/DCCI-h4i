"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";

interface AddingMaterialProps {
  searchParams: URLSearchParams;
}

interface TaskData {
  binType: string;
  greensPounds: string;
  greensGallons: string;
  brownsGallons: string;
  redLine: boolean;
  notes: string;
}

export default function AddingMaterial({ searchParams }: AddingMaterialProps) {
  const [formData, setFormData] = useState<FormData | null>(null);
  const [taskData, setTaskData] = useState<TaskData>({
    binType: "",
    greensPounds: "",
    greensGallons: "",
    brownsGallons: "",
    redLine: false,
    notes: ""
  });
  const [message, setMessage] = useState("");
  const router = useRouter();

  // Parse form data from URL on component mount
  useEffect(() => {
    const data = parseFormDataFromURL(searchParams);
    if (!data) {
      setMessage("Error: Missing form data. Please start over.");
      return;
    }
    setFormData(data);

    // Load saved task data from localStorage
    const savedTaskData = localStorage.getItem(`task_add_material_${data.submissionId}`);
    if (savedTaskData) {
      try {
        const loadedData = JSON.parse(savedTaskData);
        setTaskData(prev => ({ ...prev, ...loadedData }));
      } catch (error) {
        console.error("Error loading saved task data:", error);
      }
    }
  }, [searchParams]);

  // Save task data to localStorage whenever it changes
  useEffect(() => {
    if (formData) {
      localStorage.setItem(`task_add_material_${formData.submissionId}`, JSON.stringify(taskData));
    }
  }, [taskData, formData]);

  const handleSubmit = () => {
    if (!taskData.binType.trim() || (!taskData.greensPounds.trim() && !taskData.brownsGallons.trim())) {
      setMessage("Please fill in all required fields");
      return;
    }
    setMessage("");
    // Navigate to issue corner
    router.push(`/volunteer-form/issue-corner?${searchParams.toString()}`);
  };

  const handleBack = () => {
    if (!formData) return;
    // Go back to task selection
    const params = new URLSearchParams({
      site: formData.site.toString(),
      firstName: formData.firstName,
      lastName: formData.lastName,
      tasks: formData.tasks,
      submissionId: formData.submissionId
    });
    router.push(`/volunteer-form/task-selection?${params.toString()}`);
  };

  const updateTaskData = (field: keyof TaskData, value: string | boolean) => {
    setTaskData(prev => ({ ...prev, [field]: value }));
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
      <h1 className="text-2xl font-bold mb-4">Add Material to Bin</h1>
      
      {/* Progress indicator */}
      <div className="mb-4">
        <p className="text-sm text-gray-600">
          {formData.firstName} {formData.lastName} - Site {formData.site}
        </p>
        <p className="text-sm text-gray-600">
          Task: Add Material to Bin
        </p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
        <div className="mb-4">
          <label className="block mb-1 font-medium" htmlFor="binType">
            Bin Type *
          </label>
          <select
            id="binType"
            value={taskData.binType}
            onChange={(e) => updateTaskData('binType', e.target.value)}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">Select bin type</option>
            <option value="1">Bin 1 (Lasagna Layer)</option>
            <option value="2">Bin 2</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="block mb-1 font-medium" htmlFor="greensPounds">
            Greens (Pounds)
          </label>
          <input
            type="number"
            id="greensPounds"
            value={taskData.greensPounds}
            onChange={(e) => updateTaskData('greensPounds', e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter weight in pounds"
            min="0"
            step="0.1"
          />
        </div>

        <div className="mb-4">
          <label className="block mb-1 font-medium" htmlFor="greensGallons">
            Greens (Gallons)
          </label>
          <input
            type="number"
            id="greensGallons"
            value={taskData.greensGallons}
            onChange={(e) => updateTaskData('greensGallons', e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter volume in gallons"
            min="0"
            step="0.1"
          />
        </div>

        <div className="mb-4">
          <label className="block mb-1 font-medium" htmlFor="brownsGallons">
            Browns (Gallons) *
          </label>
          <input
            type="number"
            id="brownsGallons"
            value={taskData.brownsGallons}
            onChange={(e) => updateTaskData('brownsGallons', e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter volume in gallons"
            min="0"
            step="0.1"
            required
          />
        </div>

        <div className="mb-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={taskData.redLine}
              onChange={(e) => updateTaskData('redLine', e.target.checked)}
              className="mr-2"
            />
            <span className="font-medium">Red Line Reached</span>
          </label>
        </div>

        <div className="mb-6">
          <label className="block mb-1 font-medium" htmlFor="notes">
            Notes (Optional)
          </label>
          <textarea
            id="notes"
            value={taskData.notes}
            onChange={(e) => updateTaskData('notes', e.target.value)}
            className="w-full border rounded px-3 py-2"
            rows={3}
            placeholder="Any additional observations..."
          />
        </div>

        {/* Navigation buttons */}
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={handleBack}
            className="flex-1 bg-gray-500 text-white py-2 rounded font-semibold hover:bg-gray-600"
          >
            Back
          </button>
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700"
          >
            Submit
          </button>
        </div>
      </form>

      {message && (
        <div className="mt-4 text-center text-red-600">
          {message}
        </div>
      )}
    </div>
  );
}
