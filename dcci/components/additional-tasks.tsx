"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";

interface AdditionalTasksProps {
  searchParams: URLSearchParams;
}

interface TaskData {
  addMaterial: boolean;
  measureBin: boolean;
  moveBins: boolean;
  finishedCompost: boolean;
}

export default function AdditionalTasks({ searchParams }: AdditionalTasksProps) {
  const [formData, setFormData] = useState<FormData | null>(null);
  const [taskData, setTaskData] = useState<TaskData>({
    addMaterial: false,
    measureBin: false,
    moveBins: false,
    finishedCompost: false
  });
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    console.log("Additional Tasks mounted, searchParams:", searchParams.toString());
    const data = parseFormDataFromURL(searchParams);
    if (!data) {
      setMessage("Error: Missing form data. Please start over.");
      return;
    }
    console.log("Parsed form data:", data);
    setFormData(data);

    // Load saved additional tasks data from localStorage
    const savedTaskData = localStorage.getItem(`additional_tasks_${data.submissionId}`);
    if (savedTaskData) {
      try {
        const loadedData = JSON.parse(savedTaskData);
        console.log("Loaded saved additional tasks data:", loadedData);
        setTaskData(prev => ({ ...prev, ...loadedData }));
      } catch (error) {
        console.error("Error loading saved additional tasks data:", error);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    if (formData) {
      console.log("Saving additional tasks data to localStorage:", taskData);
      localStorage.setItem(`additional_tasks_${formData.submissionId}`, JSON.stringify(taskData));
    }
  }, [formData, taskData]);

  const handleSubmit = () => {
    // Check if exactly one additional task is selected
    const selectedTasks = [
      taskData.addMaterial,
      taskData.measureBin,
      taskData.moveBins,
      taskData.finishedCompost
    ].filter(Boolean);

    if (selectedTasks.length === 0) {
      // If no additional tasks, go directly to litter page
              router.push(`/compost-form/litter-page?${searchParams.toString()}`);
      return;
    }

    if (selectedTasks.length > 1) {
      setMessage("Please select only one additional task at a time");
      return;
    }

    // Clear the selection after navigating
    setTaskData({
      addMaterial: false,
      measureBin: false,
      moveBins: false,
      finishedCompost: false
    });

    // Navigate to the selected task with newInstance flag
    const params = new URLSearchParams(searchParams.toString());
    params.set('newInstance', 'true');
    
    if (taskData.addMaterial) {
      router.push(`/compost-form/task-selection/adding-material?${params.toString()}`);
    } else if (taskData.measureBin) {
      router.push(`/compost-form/task-selection/measuring-bin?${params.toString()}`);
    } else if (taskData.moveBins) {
      router.push(`/compost-form/task-selection/moving-bins?${params.toString()}`);
    } else if (taskData.finishedCompost) {
      router.push(`/compost-form/task-selection/finished-compost?${params.toString()}`);
    }
  };

  const handleBack = () => {
    if (!formData) return;
    // Go back to the task that was just completed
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
            router.push(`/compost-form/task-selection/${taskPath}?${params.toString()}`);
        } else {
            router.push(`/compost-form/task-selection?${params.toString()}`);
        }
  };

  const updateTaskData = (field: keyof TaskData, value: boolean) => {
    console.log(`Updating ${field} to: ${value}`);
    
    if (value) {
      // If selecting a task, unselect all others (single selection)
      setTaskData({
        addMaterial: field === 'addMaterial',
        measureBin: field === 'measureBin',
        moveBins: field === 'moveBins',
        finishedCompost: field === 'finishedCompost'
      });
    } else {
      // If deselecting, just update that field
      setTaskData(prev => ({ ...prev, [field]: value }));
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
      <h1 className="text-2xl font-bold mb-4">Additional Tasks</h1>
      
      {/* Progress indicator */}
      <div className="mb-4">
        <p className="text-sm text-gray-600">
          {formData.firstName} {formData.lastName} - Site {formData.site}
        </p>
        <p className="text-sm text-gray-600">
          Email: {formData.email}
        </p>
        <p className="text-sm text-gray-600">
          Completed: {formData.tasks.replace('_', ' ')}
        </p>
      </div>

      <div className="mb-6">
        <p className="mb-4 font-medium">
          Do you have any additional tasks you&apos;d like to complete today?
        </p>
        <p className="text-sm text-gray-600 mb-4">
          Select one additional task to complete, or continue to litter assessment:
        </p>
        
        <div className="space-y-3">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={taskData.addMaterial}
              onChange={(e) => updateTaskData('addMaterial', e.target.checked)}
              className="mr-3"
            />
            Add Material to Bin
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={taskData.measureBin}
              onChange={(e) => updateTaskData('measureBin', e.target.checked)}
              className="mr-3"
            />
            Measure Bin
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={taskData.moveBins}
              onChange={(e) => updateTaskData('moveBins', e.target.checked)}
              className="mr-3"
            />
            Move Bins
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={taskData.finishedCompost}
              onChange={(e) => updateTaskData('finishedCompost', e.target.checked)}
              className="mr-3"
            />
            Finished Compost
          </label>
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
          type="button"
          onClick={handleSubmit}
          className="flex-1 bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700"
        >
          {taskData.addMaterial || taskData.measureBin || taskData.moveBins || taskData.finishedCompost 
            ? "Continue to Selected Task" 
            : "Continue to Litter Assessment"}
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
