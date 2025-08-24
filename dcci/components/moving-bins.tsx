"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";

import { FaArrowRight } from "react-icons/fa";

interface MovingBinsProps {
  searchParams: URLSearchParams;
}

interface TaskData {
  moveBin1Bin2: boolean;
  moveBin2Bin3: boolean;
  moveBin3Bin4: boolean;
  moveBin4SteelBins: boolean;
}

export default function MovingBins({ searchParams }: MovingBinsProps) {
  const [formData, setFormData] = useState<FormData | null>(null);
  const [taskData, setTaskData] = useState<TaskData>({
    moveBin1Bin2: false,
    moveBin2Bin3: false,
    moveBin3Bin4: false,
    moveBin4SteelBins: false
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData) {
      setMessage("Error: Missing form data. Please start over.");
      return;
    }

    // Validate that at least one bin movement is selected
    if (!taskData.moveBin1Bin2 && !taskData.moveBin2Bin3 && !taskData.moveBin3Bin4 && !taskData.moveBin4SteelBins) {
      setMessage("Please select at least one bin movement.");
      return;
    }

    // Save the task data
    saveTaskData();

    // Navigate to additional tasks page
    const params = new URLSearchParams(searchParams);
    router.push(`/compost-form/additional-tasks?${params.toString()}`);
  };

  const updateTaskData = (field: keyof TaskData, value: boolean) => {
    setTaskData(prev => ({ ...prev, [field]: value }));
    setMessage("");
  };

  const isFormValid = () => {
    return taskData.moveBin1Bin2 || taskData.moveBin2Bin3 || taskData.moveBin3Bin4 || taskData.moveBin4SteelBins;
  };

  if (!formData) {
    return (
      <div style={{ textAlign: "center", padding: "20px" }}>
        <p style={{ color: "#FB3939", fontFamily: "PT Sans, sans-serif" }}>{message}</p>
      </div>
    );
  }

  return (
    <div style={{ width: "100%" }}>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "30px" }}>
          <h3
            style={{
              fontSize: "24px",
              fontWeight: "bold",
              marginBottom: "20px",
              fontFamily: "PT Sans, sans-serif",
              color: "#000000",
            }}
          >
            Which bins did you move today?
          </h3>
          <p
            style={{
              fontSize: "20px",
              marginBottom: "20px",
              fontFamily: "PT Sans, sans-serif",
              color: "#8F8F8F",
            }}
          >
            Select all the bin movements that were completed:
          </p>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
            <button
              type="button"
              onClick={() => updateTaskData('moveBin1Bin2', !taskData.moveBin1Bin2)}
              style={{
                width: "100%",
                height: "57px",
                borderRadius: "16px",
                backgroundColor: taskData.moveBin1Bin2 ? "#37BA58" : "#FFFFFF",
                border: "1px solid #00723B",
                boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                fontSize: "20px",
                fontWeight: "bold",
                fontFamily: "PT Sans, sans-serif",
                color: "#000000",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              Move Bin 1 to Bin 2
            </button>

            <button
              type="button"
              onClick={() => updateTaskData('moveBin2Bin3', !taskData.moveBin2Bin3)}
              style={{
                width: "100%",
                height: "57px",
                borderRadius: "16px",
                backgroundColor: taskData.moveBin2Bin3 ? "#37BA58" : "#FFFFFF",
                border: "1px solid #00723B",
                boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                fontSize: "20px",
                fontWeight: "bold",
                fontFamily: "PT Sans, sans-serif",
                color: "#000000",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              Move Bin 2 to Bin 3
            </button>

            <button
              type="button"
              onClick={() => updateTaskData('moveBin3Bin4', !taskData.moveBin3Bin4)}
              style={{
                width: "100%",
                height: "57px",
                borderRadius: "16px",
                backgroundColor: taskData.moveBin3Bin4 ? "#37BA58" : "#FFFFFF",
                border: "1px solid #00723B",
                boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                fontSize: "20px",
                fontWeight: "bold",
                fontFamily: "PT Sans, sans-serif",
                color: "#000000",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              Move Bin 3 to Bin 4
            </button>

            <button
              type="button"
              onClick={() => updateTaskData('moveBin4SteelBins', !taskData.moveBin4SteelBins)}
              style={{
                width: "100%",
                height: "57px",
                borderRadius: "16px",
                backgroundColor: taskData.moveBin4SteelBins ? "#37BA58" : "#FFFFFF",
                border: "1px solid #00723B",
                boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                fontSize: "20px",
                fontWeight: "bold",
                fontFamily: "PT Sans, sans-serif",
                color: "#000000",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              Move Bin 4 to Steel Bins
            </button>
          </div>
        </div>

        {message && (
          <div
            style={{
              marginBottom: "20px",
              textAlign: "center",
              color: "#FB3939",
              fontFamily: "PT Sans, sans-serif",
              fontSize: "16px",
            }}
          >
            {message}
          </div>
        )}
      </form>

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={!isFormValid()}
        style={{
          width: "100%",
          height: "57px",
          backgroundColor: "#FFFFFF",
          border: "2px solid #37BA58",
          borderRadius: "69px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "16px",
          cursor: isFormValid() ? "pointer" : "not-allowed",
          opacity: isFormValid() ? 1 : 0.6,
          marginTop: "20px",
        }}
      >
        <span
          style={{
            fontSize: "32px",
            fontFamily: "Lalezar, sans-serif",
            color: "#37BA58",
          }}
        >
          NEXT
        </span>
        <FaArrowRight
          style={{
            width: "30px",
            height: "30px",
            color: "#37BA58",
          }}
        />
      </button>
    </div>
  );
}
