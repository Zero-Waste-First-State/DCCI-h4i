"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";

interface MeasuringBinProps {
  searchParams: URLSearchParams;
}

interface TaskData {
  binType: string;
  // Temperature fields
  tempLeft: string;
  tempMiddle: string;
  tempRight: string;
  // Moisture/Squeeze test fields
  leftSqueeze: string;
  middleSqueeze: string;
  rightSqueeze: string;
  // Corrective actions
  leftCorrectiveActions: string;
  middleCorrectiveActions: string;
  rightCorrectiveActions: string;
  // Mix options
  mix: string;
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
    mix: ""
  });
  const [message, setMessage] = useState("");
  const router = useRouter();

  // Parse form data from URL on component mount
  useEffect(() => {
    console.log("Component mounted, searchParams:", searchParams.toString());
    const data = parseFormDataFromURL(searchParams);
    if (!data) {
      setMessage("Error: Missing form data. Please start over.");
      return;
    }
    console.log("Parsed form data:", data);
    setFormData(data);

    // Check if this is a new instance of the task (coming from additional tasks)
    const isNewInstance = searchParams.get('newInstance') === 'true';
    
    if (isNewInstance) {
      // For new instances, don't load existing data - start fresh
      console.log("Starting new instance of Measure Bin task");
    } else {
      // Load saved task data from localStorage
      const savedTaskData = localStorage.getItem(`task_measure_bin_${data.submissionId}`);
      if (savedTaskData) {
        try {
          const loadedData = JSON.parse(savedTaskData);
          console.log("Loaded saved task data:", loadedData);
          setTaskData(prev => ({ ...prev, ...loadedData }));
        } catch (error) {
          console.error("Error loading saved task data:", error);
        }
      }
    }
  }, [searchParams]);

  // Save task data to localStorage only when form is submitted
  const saveTaskData = () => {
    if (!formData) return;
    
    console.log("Saving final task data to localStorage:", taskData);
    
    // Check if this is a new instance
    const isNewInstance = searchParams.get('newInstance') === 'true';
    
    if (isNewInstance) {
      // For new instances, append to existing data or create new array
      const existingData = localStorage.getItem(`task_measure_bin_${formData.submissionId}`);
      let taskArray = [];
      
      if (existingData) {
        try {
          taskArray = JSON.parse(existingData);
          if (!Array.isArray(taskArray)) {
            // Convert single task to array
            taskArray = [taskArray];
          }
        } catch (error) {
          console.error("Error parsing existing task data:", error);
          taskArray = [];
        }
      }
      
      // Add new task data
      taskArray.push(taskData);
      localStorage.setItem(`task_measure_bin_${formData.submissionId}`, JSON.stringify(taskArray));
    } else {
      // For first instance, save as single object (backward compatibility)
      localStorage.setItem(`task_measure_bin_${formData.submissionId}`, JSON.stringify(taskData));
    }
  };

  // Debug log when bin type changes
  useEffect(() => {
    console.log("Bin type changed to:", taskData.binType);
  }, [taskData.binType]);

  const handleSubmit = () => {
    console.log("handleSubmit called");
    console.log("Current taskData:", taskData);
    
    // Validate based on bin type
    let isValid = true;
    let errorMessage = "";

    switch (taskData.binType) {
      case "bin_1":
      case "bin_2":
      case "bin_3":
        if (!taskData.tempLeft.trim() || !taskData.tempMiddle.trim() || !taskData.tempRight.trim()) {
          isValid = false;
          errorMessage = "Please fill in all temperature readings (left, middle, right)";
        } else if (!taskData.leftSqueeze.trim() || !taskData.middleSqueeze.trim() || !taskData.rightSqueeze.trim()) {
          isValid = false;
          errorMessage = "Please complete all squeeze tests (left, middle, right)";
        }
        break;
      case "bin_4":
        if (!taskData.tempMiddle.trim()) {
          isValid = false;
          errorMessage = "Please fill in middle temperature reading";
        } else if (!taskData.middleSqueeze.trim()) {
          isValid = false;
          errorMessage = "Please complete middle squeeze test";
        }
        break;
      case "steel_bins":
        if (!taskData.middleSqueeze.trim()) {
          isValid = false;
          errorMessage = "Please complete middle squeeze test";
        }
        break;
      default:
        if (!taskData.binType.trim()) {
          isValid = false;
          errorMessage = "Please select a bin type";
        }
    }

    console.log("Validation result:", { isValid, errorMessage });

    if (!isValid) {
      setMessage(errorMessage);
      return;
    }
    
    // Save the final task data before navigating
    saveTaskData();
    
    setMessage("");
    console.log("Navigating to additional tasks page with params:", searchParams.toString());
    // Navigate to additional tasks page
    try {
      const targetUrl = `/compost-form/additional-tasks?${searchParams.toString()}`;
      console.log("Target URL:", targetUrl);
      router.push(targetUrl);
    } catch (error) {
      console.error("Navigation error:", error);
      // Fallback: try window.location
              window.location.href = `/compost-form/additional-tasks?${searchParams.toString()}`;
    }
  };

  const handleBack = () => {
    if (!formData) return;
    
    // Check if this task was accessed through additional tasks (newInstance=true)
    const isNewInstance = searchParams.get('newInstance') === 'true';
    
    if (isNewInstance) {
      // If this is a new instance, go back to additional tasks page
      router.push(`/compost-form/additional-tasks?${searchParams.toString()}`);
    } else {
      // If this is the first instance, go back to task selection
      const params = new URLSearchParams({
        site: formData.site.toString(),
        firstName: formData.firstName,
        lastName: formData.lastName,
        tasks: formData.tasks,
        submissionId: formData.submissionId
      });
      router.push(`/compost-form/task-selection?${params.toString()}`);
    }
  };

  const updateTaskData = (field: keyof TaskData, value: string) => {
    console.log(`Updating ${field} to: ${value}`);
    setTaskData(prev => {
      const newData = { ...prev, [field]: value };
      
      // If bin type is changing, clear irrelevant data
      if (field === 'binType') {
        const newBinType = value as string;
        
        if (newBinType === 'steel_bins') {
          // Clear temperature data when switching to steel bins (no temp required)
          newData.tempLeft = '';
          newData.tempMiddle = '';
          newData.tempRight = '';
          newData.leftCorrectiveActions = '';
          newData.rightCorrectiveActions = '';
        } else if (newBinType === 'bin_4') {
          // Clear left/right data when switching to bin 4 (only middle required)
          newData.tempLeft = '';
          newData.tempRight = '';
          newData.leftSqueeze = '';
          newData.rightSqueeze = '';
          newData.leftCorrectiveActions = '';
          newData.rightCorrectiveActions = '';
        } else if (newBinType === 'bin_1' || newBinType === 'bin_2' || newBinType === 'bin_3') {
          // Clear bin 4 specific data when switching to bins 1-3 (all positions required)
          // No clearing needed as all fields are used
        }
      }
      
      return newData;
    });
  };

  // Helper function to render temperature fields
  const renderTemperatureFields = () => {
    if (taskData.binType === "bin_4") {
      return (
        <div className="mb-4">
          <label className="block mb-2 font-medium">Bin 4 Pile Temperature (°F)</label>
          <div>
            <label className="block text-sm text-gray-600">Middle</label>
            <input
              type="number"
              value={taskData.tempMiddle}
              onChange={(e) => updateTaskData('tempMiddle', e.target.value)}
              className="w-full border rounded px-3 py-2"
              placeholder="°F"
              required
            />
          </div>
        </div>
      );
    }

    if (taskData.binType === "bin_1" || taskData.binType === "bin_2" || taskData.binType === "bin_3") {
      const binNumber = taskData.binType === "bin_1" ? "1" : taskData.binType === "bin_2" ? "2" : "3";
      return (
        <div className="mb-4">
          <label className="block mb-2 font-medium">Bin {binNumber} Pile Temperature (°F)</label>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-sm text-gray-600">Left Side</label>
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
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600">Right Side</label>
              <input
                type="number"
                value={taskData.tempRight}
                onChange={(e) => updateTaskData('tempRight', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
                placeholder="°F"
                required
              />
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  // Helper function to render squeeze test fields
  const renderSqueezeTestFields = () => {
    if (taskData.binType === "bin_4") {
      return (
        <div className="mb-4">
          <label className="block mb-2 font-medium">Hand Squeeze Test (Middle)</label>
          <div className="mb-2">
            <select
              value={taskData.middleSqueeze}
              onChange={(e) => updateTaskData('middleSqueeze', e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
              aria-label="Middle squeeze test"
            >
              <option value="">Select moisture level</option>
              <option value="too_dry">Too dry</option>
              <option value="too_wet">Too wet</option>
              <option value="good_amount">Good amount</option>
            </select>
          </div>
          <div className="mb-2">
            <label className="block text-sm text-gray-600">What corrective actions did you take?</label>
            <textarea
              value={taskData.middleCorrectiveActions}
              onChange={(e) => updateTaskData('middleCorrectiveActions', e.target.value)}
              className="w-full border rounded px-3 py-2"
              rows={2}
              placeholder="e.g., adding X gallons of browns to the pile and turning the material"
            />
          </div>
        </div>
      );
    }

    if (taskData.binType === "bin_1" || taskData.binType === "bin_2" || taskData.binType === "bin_3") {
      return (
        <div className="mb-4">
          <label className="block mb-2 font-medium">Hand Squeeze Test</label>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-sm text-gray-600">Left Side</label>
              <select
                value={taskData.leftSqueeze}
                onChange={(e) => updateTaskData('leftSqueeze', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
                required
                aria-label="Left squeeze test"
              >
                <option value="">Select</option>
                <option value="too_dry">Too dry</option>
                <option value="too_wet">Too wet</option>
                <option value="good_amount">Good amount</option>
              </select>
              <textarea
                value={taskData.leftCorrectiveActions}
                onChange={(e) => updateTaskData('leftCorrectiveActions', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm mt-1"
                rows={2}
                placeholder="Corrective actions..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600">Middle</label>
              <select
                value={taskData.middleSqueeze}
                onChange={(e) => updateTaskData('middleSqueeze', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
                required
                aria-label="Middle squeeze test"
              >
                <option value="">Select</option>
                <option value="too_dry">Too dry</option>
                <option value="too_wet">Too wet</option>
                <option value="good_amount">Good amount</option>
              </select>
              <textarea
                value={taskData.middleCorrectiveActions}
                onChange={(e) => updateTaskData('middleCorrectiveActions', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm mt-1"
                rows={2}
                placeholder="Corrective actions..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600">Right Side</label>
              <select
                value={taskData.rightSqueeze}
                onChange={(e) => updateTaskData('rightSqueeze', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
                required
                aria-label="Right squeeze test"
              >
                <option value="">Select</option>
                <option value="too_dry">Too dry</option>
                <option value="too_wet">Too wet</option>
                <option value="good_amount">Good amount</option>
              </select>
              <textarea
                value={taskData.rightCorrectiveActions}
                onChange={(e) => updateTaskData('rightCorrectiveActions', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm mt-1"
                rows={2}
                placeholder="Corrective actions..."
              />
            </div>
          </div>
        </div>
      );
    }

    if (taskData.binType === "steel_bins") {
      return (
        <div className="mb-4">
          <label className="block mb-2 font-medium">Hand Squeeze Test (Middle)</label>
          <div className="mb-2">
            <select
              value={taskData.middleSqueeze}
              onChange={(e) => updateTaskData('middleSqueeze', e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
              aria-label="Middle squeeze test"
            >
              <option value="">Select moisture level</option>
              <option value="too_dry">Too dry</option>
              <option value="too_wet">Too wet</option>
              <option value="good_amount">Good amount</option>
            </select>
          </div>
          <div className="mb-2">
            <label className="block text-sm text-gray-600">What corrective actions did you take?</label>
            <textarea
              value={taskData.middleCorrectiveActions}
              onChange={(e) => updateTaskData('middleCorrectiveActions', e.target.value)}
              className="w-full border rounded px-3 py-2"
              rows={2}
              placeholder="e.g., adding X gallons of browns to the pile and turning the material"
            />
          </div>
        </div>
      );
    }

    return null;
  };

  // Helper function to render mix options
  const renderMixOptions = () => {
    if (taskData.binType === "steel_bins") {
      return (
        <div className="mb-4">
          <label className="block mb-1 font-medium">Did you mix the material in the bins?</label>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="radio"
                name="mix"
                value="mixed_while_adding"
                checked={taskData.mix === "mixed_while_adding"}
                onChange={(e) => updateTaskData('mix', e.target.value)}
                className="mr-2"
              />
              Yes, the material was mixed while being added to the Steel Bins
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="mix"
                value="mixed_within_bins"
                checked={taskData.mix === "mixed_within_bins"}
                onChange={(e) => updateTaskData('mix', e.target.value)}
                className="mr-2"
              />
              Yes, the material was mixed within the Steel Bins
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="mix"
                value="no"
                checked={taskData.mix === "no"}
                onChange={(e) => updateTaskData('mix', e.target.value)}
                className="mr-2"
              />
              No
            </label>
          </div>
        </div>
      );
    }

    if (taskData.binType === "bin_1" || taskData.binType === "bin_2" || taskData.binType === "bin_3" || taskData.binType === "bin_4") {
      const binNumber = taskData.binType === "bin_1" ? "1" : taskData.binType === "bin_2" ? "2" : taskData.binType === "bin_3" ? "3" : "4";
      const binLabel = taskData.binType === "bin_4" ? "pile" : `Bin ${binNumber}`;
      
      return (
        <div className="mb-4">
          <label className="block mb-1 font-medium">Did you mix the material?</label>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="radio"
                name="mix"
                value="mixed_while_adding"
                checked={taskData.mix === "mixed_while_adding"}
                onChange={(e) => updateTaskData('mix', e.target.value)}
                className="mr-2"
              />
              Yes, the material was mixed while being added to {binLabel}
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="mix"
                value="mixed_within_bins"
                checked={taskData.mix === "mixed_within_bins"}
                onChange={(e) => updateTaskData('mix', e.target.value)}
                className="mr-2"
              />
              Yes, the material was mixed within {binLabel}
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="mix"
                value="no"
                checked={taskData.mix === "no"}
                onChange={(e) => updateTaskData('mix', e.target.value)}
                className="mr-2"
              />
              No
            </label>
          </div>
        </div>
      );
    }

    return null;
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
          Email: {formData.email}
        </p>
        <p className="text-sm text-gray-600">
          Task: Measure Bin
        </p>
      </div>

      <form onSubmit={(e) => { 
        console.log("Form submitted");
        e.preventDefault(); 
        e.stopPropagation();
        handleSubmit(); 
      }}>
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
            <option value="bin_4">Bin 4 (Curing Pile)</option>
            <option value="steel_bins">Steel Bins</option>
          </select>
        </div>

        {/* Dynamic temperature fields */}
        {renderTemperatureFields()}

        {/* Dynamic squeeze test fields */}
        {renderSqueezeTestFields()}

        {/* Dynamic mix options */}
        {renderMixOptions()}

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
            type="button"
            className="flex-1 bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700"
            onClick={() => {
              console.log("Submit button clicked");
              handleSubmit();
            }}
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

