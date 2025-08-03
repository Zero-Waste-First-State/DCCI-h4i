"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";

interface MeasuringBinProps {
  searchParams: URLSearchParams;
}

interface TaskData {
  binType: string;
  tempLeft: string;
  tempMiddle: string;
  tempRight: string;
  leftSqueeze: string;
  middleSqueeze: string;
  rightSqueeze: string;
  leftCorrectiveActions: string;
  middleCorrectiveActions: string;
  rightCorrectiveActions: string;
  mix: string;
  notes: string;
}

export default function MeasuringBin({ searchParams }: MeasuringBinProps) {
  const [formData, setFormData] = useState<FormData | null>(null);
  const [taskData, setTaskData] = useState<TaskData>({
    binType: "",
    tempLeft: "",
    tempMiddle: "",
    tempRight: "",
    leftSqueeze: "",
    middleSqueeze: "",
    rightSqueeze: "",
    leftCorrectiveActions: "",
    middleCorrectiveActions: "",
    rightCorrectiveActions: "",
    mix: "",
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
    const savedTaskData = localStorage.getItem(`task_measure_bin_${data.submissionId}`);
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
      localStorage.setItem(`task_measure_bin_${formData.submissionId}`, JSON.stringify(taskData));
    }
  }, [taskData, formData]);

  const handleSubmit = () => {
    if (!taskData.binType.trim() || !taskData.tempLeft.trim() || !taskData.leftSqueeze.trim()) {
      setMessage("Please fill in all required fields");
      return;
    }
    setMessage("");
    // Navigate to final submission
    router.push(`/volunteer-form/submit?${searchParams.toString()}`);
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

  const updateTaskData = (field: keyof TaskData, value: string) => {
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
      <h1 className="text-2xl font-bold mb-4">Measuring Bin</h1>
      
      {/* Progress indicator */}
      <div className="mb-4">
        <p className="text-sm text-gray-600">
          {formData.firstName} {formData.lastName} - Site {formData.site}
        </p>
        <p className="text-sm text-gray-600">
          Task: Measure Bin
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
            <option value="bin_1">Bin 1</option>
            <option value="bin_2">Bin 2</option>
            <option value="bin_3">Bin 3</option>
            <option value="bin_4">Bin 4</option>
            <option value="steel_bins">Steel Bins</option>
          </select>
        </div>

        {/* Temperature Readings */}
        <div className="mb-4">
          <label className="block mb-2 font-medium">Temperature Readings (°F)</label>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-sm text-gray-600">Left</label>
              <input
                type="number"
                value={taskData.tempLeft}
                onChange={(e) => updateTaskData('tempLeft', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
                placeholder="°F"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600">Middle</label>
              <input
                type="number"
                value={taskData.tempMiddle}
                onChange={(e) => updateTaskData('tempMiddle', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
                placeholder="°F"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600">Right</label>
              <input
                type="number"
                value={taskData.tempRight}
                onChange={(e) => updateTaskData('tempRight', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
                placeholder="°F"
              />
            </div>
          </div>
        </div>

        {/* Moisture Levels */}
        <div className="mb-4">
          <label className="block mb-2 font-medium">Moisture Levels (Squeeze Test)</label>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-sm text-gray-600">Left</label>
              <select
                value={taskData.leftSqueeze}
                onChange={(e) => updateTaskData('leftSqueeze', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
                required
                aria-label="Left moisture level"
              >
                <option value="">Select</option>
                <option value="dry">Dry</option>
                <option value="slightly_dry">Slightly Dry</option>
                <option value="moist">Moist</option>
                <option value="wet">Wet</option>
                <option value="very_wet">Very Wet</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-600">Middle</label>
              <select
                value={taskData.middleSqueeze}
                onChange={(e) => updateTaskData('middleSqueeze', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
                aria-label="Middle moisture level"
              >
                <option value="">Select</option>
                <option value="dry">Dry</option>
                <option value="slightly_dry">Slightly Dry</option>
                <option value="moist">Moist</option>
                <option value="wet">Wet</option>
                <option value="very_wet">Very Wet</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-600">Right</label>
              <select
                value={taskData.rightSqueeze}
                onChange={(e) => updateTaskData('rightSqueeze', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
                aria-label="Right moisture level"
              >
                <option value="">Select</option>
                <option value="dry">Dry</option>
                <option value="slightly_dry">Slightly Dry</option>
                <option value="moist">Moist</option>
                <option value="wet">Wet</option>
                <option value="very_wet">Very Wet</option>
              </select>
            </div>
          </div>
        </div>

        {/* Corrective Actions */}
        <div className="mb-4">
          <label className="block mb-2 font-medium">Corrective Actions</label>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-sm text-gray-600">Left</label>
              <textarea
                value={taskData.leftCorrectiveActions}
                onChange={(e) => updateTaskData('leftCorrectiveActions', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
                rows={2}
                placeholder="Actions taken..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600">Middle</label>
              <textarea
                value={taskData.middleCorrectiveActions}
                onChange={(e) => updateTaskData('middleCorrectiveActions', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
                rows={2}
                placeholder="Actions taken..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600">Right</label>
              <textarea
                value={taskData.rightCorrectiveActions}
                onChange={(e) => updateTaskData('rightCorrectiveActions', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
                rows={2}
                placeholder="Actions taken..."
              />
            </div>
          </div>
        </div>

        {/* Mix Notes */}
        <div className="mb-4">
          <label className="block mb-1 font-medium" htmlFor="mix">
            Mix Notes
          </label>
          <textarea
            id="mix"
            value={taskData.mix}
            onChange={(e) => updateTaskData('mix', e.target.value)}
            className="w-full border rounded px-3 py-2"
            rows={2}
            placeholder="Notes about mixing..."
          />
        </div>

        {/* General Notes */}
        <div className="mb-6">
          <label className="block mb-1 font-medium" htmlFor="notes">
            General Notes (Optional)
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
