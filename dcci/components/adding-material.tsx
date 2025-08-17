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
  // Browns Bin specific fields
  brownsBinAGallons: string;
  brownsBinBGallons: string;
  binARedLine: boolean;
  binBRedLine: boolean;
}

export default function AddingMaterial({ searchParams }: AddingMaterialProps) {
  const [formData, setFormData] = useState<FormData | null>(null);
  const [taskData, setTaskData] = useState<TaskData>({
    binType: "",
    greensPounds: "",
    greensGallons: "",
    brownsGallons: "",
    redLine: false,
    brownsBinAGallons: "",
    brownsBinBGallons: "",
    binARedLine: false, 
    binBRedLine: false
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
      console.log("Starting new instance of Add Material task");
    } else {
      // Load saved task data from localStorage
      const savedTaskData = localStorage.getItem(`task_add_material_${data.submissionId}`);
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
      const existingData = localStorage.getItem(`task_add_material_${formData.submissionId}`);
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
      localStorage.setItem(`task_add_material_${formData.submissionId}`, JSON.stringify(taskArray));
    } else {
      // For first instance, save as single object (backward compatibility)
      localStorage.setItem(`task_add_material_${formData.submissionId}`, JSON.stringify(taskData));
    }
  };

  const handleSubmit = () => {
    // Validate based on bin type
    let isValid = true;
    let errorMessage = "";

    if (!taskData.binType.trim()) {
      isValid = false;
      errorMessage = "Please select a bin type";
    } else if (taskData.binType === "browns") {
      // Validate Browns Bin specific fields
      if (!taskData.brownsBinAGallons.trim() || !taskData.brownsBinBGallons.trim()) {
        isValid = false;
        errorMessage = "Please fill in both Bin A and Bin B browns gallons";
      }
    } else {
      // Validate regular bin fields
      if (!taskData.greensPounds.trim() && !taskData.brownsGallons.trim()) {
        isValid = false;
        errorMessage = "Please fill in at least one material field (greens or browns)";
      }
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

  const updateTaskData = (field: keyof TaskData, value: string | boolean) => {
    setTaskData(prev => {
      const newData = { ...prev, [field]: value };
      
      // If bin type is changing, clear irrelevant data
      if (field === 'binType') {
        const newBinType = value as string;
        
        if (newBinType === 'browns') {
          // Clear regular bin data when switching to browns
          newData.greensPounds = '';
          newData.greensGallons = '';
          newData.brownsGallons = '';
          newData.redLine = false;
        } else if (newBinType === '1' || newBinType === '2' || newBinType === '3') {
          // Clear browns bin data when switching to regular bins
          newData.brownsBinAGallons = '';
          newData.brownsBinBGallons = '';
          newData.binARedLine = false;
          newData.binBRedLine = false;
        }
      }
      
      return newData;
    });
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
          Email: {formData.email}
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
            <option value="1">Bin 1</option>
            <option value="2">Bin 2</option>
            <option value="3">Bin 3</option>
            <option value="browns">Browns Bin</option>
          </select>
        </div>

        {/* Dynamic form fields based on bin type */}
        {taskData.binType && taskData.binType !== "" && (
          <>
            {/* Regular bins (1, 2, 3) */}
            {taskData.binType !== "browns" && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Bin {taskData.binType} Material</h3>
                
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
              </div>
            )}

            {/* Browns Bin */}
            {taskData.binType === "browns" && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Browns Bin Distribution</h3>
                
                <div className="mb-4">
                  <label className="block mb-1 font-medium" htmlFor="brownsBinAGallons">
                    Browns (Gallons) - Bin A *
                  </label>
                  <input
                    type="number"
                    id="brownsBinAGallons"
                    value={taskData.brownsBinAGallons}
                    onChange={(e) => updateTaskData('brownsBinAGallons', e.target.value)}
                    className="w-full border rounded px-3 py-2"
                    placeholder="Enter volume in gallons"
                    min="0"
                    step="0.1"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="block mb-1 font-medium" htmlFor="brownsBinBGallons">
                    Browns (Gallons) - Bin B *
                  </label>
                  <input
                    type="number"
                    id="brownsBinBGallons"
                    value={taskData.brownsBinBGallons}
                    onChange={(e) => updateTaskData('brownsBinBGallons', e.target.value)}
                    className="w-full border rounded px-3 py-2"
                    placeholder="Enter volume in gallons"
                    min="0"
                    step="0.1"
                    required
                  />
                </div>

                {/* Red Line checkboxes for Browns Bin */}
                <div className="mb-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={taskData.binARedLine}
                      onChange={(e) => updateTaskData('binARedLine', e.target.checked)}
                      className="mr-2"
                    />
                    <span className="font-medium">Bin A Red Line Reached</span>
                  </label>
                </div>

                <div className="mb-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={taskData.binBRedLine}
                      onChange={(e) => updateTaskData('binBRedLine', e.target.checked)}
                      className="mr-2"
                    />
                    <span className="font-medium">Bin B Red Line Reached</span>
                  </label>
                </div>
              </div>
            )}
          </>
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
