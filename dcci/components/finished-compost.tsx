"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";

interface FinishedCompostProps {
  searchParams: URLSearchParams;
}

interface TaskData {
  gallonsTaken: string;
}

export default function FinishedCompost({ searchParams }: FinishedCompostProps) {
  const [formData, setFormData] = useState<FormData | null>(null);
  const [taskData, setTaskData] = useState<TaskData>({
    gallonsTaken: ""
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
    setFormData(data);

    // Check if this is a new instance of the task (coming from additional tasks)
    const isNewInstance = searchParams.get('newInstance') === 'true';
    
    if (isNewInstance) {
      // For new instances, don't load existing data - start fresh
      console.log("Starting new instance of Finished Compost task");
    } else {
      // Load saved task data from localStorage
      const savedTaskData = localStorage.getItem(`task_finished_compost_${data.submissionId}`);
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
      const existingData = localStorage.getItem(`task_finished_compost_${formData.submissionId}`);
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
      localStorage.setItem(`task_finished_compost_${formData.submissionId}`, JSON.stringify(taskArray));
    } else {
      // For first instance, save as single object (backward compatibility)
      localStorage.setItem(`task_finished_compost_${formData.submissionId}`, JSON.stringify(taskData));
    }
  };

  const handleSubmit = () => {
    if (!taskData.gallonsTaken.trim()) {
      setMessage("Please enter the amount of finished compost taken");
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
      <h1 className="text-2xl font-bold mb-4">Finished Compost</h1>
      
      {/* Progress indicator */}
      <div className="mb-4">
        <p className="text-sm text-gray-600">
          {formData.firstName} {formData.lastName} - Site {formData.site}
        </p>
        <p className="text-sm text-gray-600">
          Email: {formData.email}
        </p>
        <p className="text-sm text-gray-600">
          Task: Finished Compost
        </p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-4">How much finished compost was taken?</h2>
          <p className="text-sm text-gray-600 mb-4">
            Enter the amount of finished compost that was removed from the site:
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
              placeholder="Enter volume in gallons"
              min="0"
              step="0.1"
              required
            />
          </div>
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
