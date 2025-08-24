"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";

interface MovingBinsProps {
  searchParams: URLSearchParams;
}

interface TaskData {
  moveBin1Bin2: boolean;
  moveBin2Bin3: boolean;
  moveBin3Bin4: boolean;
  moveBin4SteelBins: boolean;
  // Finished compost field
  gallonsTaken: string;
}

export default function MovingBins({ searchParams }: MovingBinsProps) {
  const [formData, setFormData] = useState<FormData | null>(null);
  const [taskData, setTaskData] = useState<TaskData>({
    moveBin1Bin2: false,
    moveBin2Bin3: false,
    moveBin3Bin4: false,
    moveBin4SteelBins: false,
    gallonsTaken: ""
  });
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Parse form data from URL on component mount
  useEffect(() => {
    console.log("Component mounted, searchParams:", searchParams.toString());
    const data = parseFormDataFromURL(searchParams);
    console.log("Parsed form data:", data);
    
    if (!data) {
      console.log("No form data found, setting error message");
      setMessage("Error: Missing form data. Please start over.");
      setIsLoading(false);
      return;
    }
    
    console.log("Setting form data:", data);
    setFormData(data);
    setIsLoading(false);

    // Check if this is a new instance of the task (coming from additional tasks)
    const isNewInstance = searchParams.get('newInstance') === 'true';
    
    if (isNewInstance) {
      // For new instances, don't load existing data - start fresh
      console.log("Starting new instance of Moving Bins task");
    } else {
      // Load saved task data from localStorage
      const savedTaskData = localStorage.getItem(`task_move_bins_${data.submissionId}`);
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
      const existingData = localStorage.getItem(`task_move_bins_${formData.submissionId}`);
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
      localStorage.setItem(`task_move_bins_${formData.submissionId}`, JSON.stringify(taskArray));
    } else {
      // For first instance, save as single object (backward compatibility)
      localStorage.setItem(`task_move_bins_${formData.submissionId}`, JSON.stringify(taskData));
    }
  };

  const handleSubmit = () => {
    // Validate bin movements
    let isValid = true;
    let errorMessage = "";

    if (!taskData.moveBin1Bin2 && !taskData.moveBin2Bin3 && !taskData.moveBin3Bin4 && !taskData.moveBin4SteelBins) {
      isValid = false;
      errorMessage = "Please select at least one bin to move";
    }

    // Validate finished compost if any bin movement is selected
    const hasBinMovement = taskData.moveBin1Bin2 || taskData.moveBin2Bin3 || taskData.moveBin3Bin4 || taskData.moveBin4SteelBins;
    if (hasBinMovement && !taskData.gallonsTaken.trim()) {
      isValid = false;
      errorMessage = "Please enter the amount of finished compost taken, or enter 0 if none was taken";
    }

    if (!isValid) {
      setMessage(errorMessage);
      return;
    }

    // Save the final task data before navigating
    saveTaskData();

    setMessage("");
    // Navigate to additional tasks page
            router.push(`/compost-form/additional-tasks?${searchParams.toString()}`);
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
      router.push(`/compost-form/task-selection?${searchParams.toString()}`);
    }
  };

  const updateTaskData = (field: keyof TaskData, value: boolean | string) => {
    setTaskData(prev => ({ ...prev, [field]: value }));
  };

  if (isLoading) {
    return (
      <div className="w-full max-w-md bg-grey rounded shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Loading...</h1>
        <p className="text-gray-600">Please wait while we load your form data.</p>
      </div>
    );
  }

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
      <h1 className="text-2xl font-bold mb-4">Moving Bins</h1>
      
      {/* Progress indicator */}
      <div className="mb-4">
        <p className="text-sm text-gray-600">
          {formData.firstName} {formData.lastName} - Site {formData.site}
        </p>
        <p className="text-sm text-gray-600">
          Email: {formData.email}
        </p>
        <p className="text-sm text-gray-600">
          Task: Moving Bins
        </p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-4">Which bins did you move today?</h2>
          <p className="text-sm text-gray-600 mb-4">
            Select all the bin movements that were completed:
          </p>
          
          <div className="space-y-3">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={taskData.moveBin1Bin2}
                onChange={(e) => updateTaskData('moveBin1Bin2', e.target.checked)}
                className="mr-3"
              />
              <span className="font-medium">Move Bin 1 to Bin 2</span>
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                checked={taskData.moveBin2Bin3}
                onChange={(e) => updateTaskData('moveBin2Bin3', e.target.checked)}
                className="mr-3"
              />
              <span className="font-medium">Move Bin 2 to Bin 3</span>
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                checked={taskData.moveBin3Bin4}
                onChange={(e) => updateTaskData('moveBin3Bin4', e.target.checked)}
                className="mr-3"
              />
              <span className="font-medium">Move Bin 3 to Bin 4</span>
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                checked={taskData.moveBin4SteelBins}
                onChange={(e) => updateTaskData('moveBin4SteelBins', e.target.checked)}
                className="mr-3"
              />
              <span className="font-medium">Move Bin 4 to Steel Bins</span>
            </label>
          </div>
        </div>

        {/* Finished Compost Section - only show if any bin movement is selected */}
        {(taskData.moveBin1Bin2 || taskData.moveBin2Bin3 || taskData.moveBin3Bin4 || taskData.moveBin4SteelBins) && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-4">Finished Compost</h2>
            <p className="text-sm text-gray-600 mb-4">
              When moving bins, finished compost is often removed. How much was taken?
            </p>
            
            <div className="mb-4">
              <label className="block mb-1 font-medium" htmlFor="gallonsTaken">
                Gallons of Finished Compost Taken *
              </label>
              <input
                type="number"
                id="gallonsTaken"
                value={taskData.gallonsTaken}
                onChange={(e) => updateTaskData('gallonsTaken', e.target.value)}
                className="w-full border rounded px-3 py-2"
                placeholder="Enter volume in gallons (0 if none taken)"
                min="0"
                step="0.1"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Enter 0 if no finished compost was taken during this bin movement
              </p>
            </div>
          </div>
        )}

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
