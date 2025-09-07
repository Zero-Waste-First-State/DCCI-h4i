"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";
import { FaArrowRight } from "react-icons/fa";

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
      // For regular instances, save as single task
      localStorage.setItem(`task_measure_bin_${formData.submissionId}`, JSON.stringify(taskData));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData) {
      setMessage("Error: Missing form data. Please start over.");
      return;
    }

    // Validate required fields based on bin type
    if (!taskData.binType) {
      setMessage("Please select a bin type.");
      return;
    }

    // Validate based on bin type
    if (taskData.binType === "bin_4") {
      if (!taskData.tempMiddle) {
        setMessage("Please enter the middle temperature for Bin 4.");
        return;
      }
      if (!taskData.middleSqueeze) {
        setMessage("Please select a squeeze test result for Bin 4.");
        return;
      }
      if (!taskData.mix) {
        setMessage("Please select a mix option for Bin 4.");
        return;
      }
    } else if (taskData.binType === "steel_bins") {
      // Steel bins don't require temperature measurements
      if (!taskData.middleSqueeze) {
        setMessage("Please select a squeeze test result for Steel Bins.");
        return;
      }
      if (!taskData.mix) {
        setMessage("Please select a mix option for Steel Bins.");
        return;
      }
    } else if (taskData.binType === "bin_1" || taskData.binType === "bin_2" || taskData.binType === "bin_3") {
      if (!taskData.tempLeft || !taskData.tempMiddle || !taskData.tempRight) {
        setMessage("Please enter all temperature measurements for this bin.");
        return;
      }
      if (!taskData.leftSqueeze || !taskData.middleSqueeze || !taskData.rightSqueeze) {
        setMessage("Please select squeeze test results for all positions.");
        return;
      }
      if (!taskData.mix) {
        setMessage("Please select a mix option for this bin.");
        return;
      }
    }

    // Save the task data
    saveTaskData();

    // Navigate to additional tasks page
    const params = new URLSearchParams(searchParams);
    router.push(`/compost-form/additional-tasks?${params.toString()}`);
  };

  const updateTaskData = (field: keyof TaskData, value: string) => {
    console.log(`Updating ${field} to: ${value}`);
    setTaskData(prev => {
      // If bin type is changing, clear all form data
      if (field === 'binType') {
        return {
          binType: value,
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
        };
      }
      
      // For other fields, just update the specific field
      return { ...prev, [field]: value };
    });
    setMessage("");
  };

  const isFormValid = () => {
    if (!taskData.binType) return false;
    
    if (taskData.binType === "bin_4") {
      return !!(taskData.tempMiddle && taskData.middleSqueeze && taskData.mix);
    } else if (taskData.binType === "steel_bins") {
      return !!(taskData.middleSqueeze && taskData.mix);
    } else if (taskData.binType === "bin_1" || taskData.binType === "bin_2" || taskData.binType === "bin_3") {
      return !!(taskData.tempLeft && taskData.tempMiddle && taskData.tempRight && 
                taskData.leftSqueeze && taskData.middleSqueeze && taskData.rightSqueeze && taskData.mix);
    }
    
    return false;
  };

  if (!formData) {
    return <div style={{ textAlign: "center", padding: "20px", color: "#FB3939", fontFamily: "PT Sans, sans-serif" }}>{message}</div>;
  }

  const formIsValid = isFormValid(); // compute once per render. trying to fix issue where button doesn't work

  return (
    <div style={{ width: "100%" }}>
      <form onSubmit={handleSubmit}>
        {/* Bin Type */}
        <div style={{ marginBottom: "30px" }}>
          <label style={{ display: "block", fontSize: "24px", fontWeight: "bold", marginBottom: "10px", fontFamily: "PT Sans, sans-serif", color: "#758A48" }}>
            Bin Type
          </label>
          <select
          value={taskData.binType}
            onChange={(e) => updateTaskData('binType', e.target.value)}
            style={{
              width: "100%", height: "57px", borderRadius: "16px",
              backgroundColor: "#ffffff", border: "2px solid #758A48",
              fontSize: "20px", padding: "0 12px", fontFamily: "PT Sans, sans-serif",
              color: "#758A48"
            }}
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

        {/* Mix Options */}
        {taskData.binType && (
          <div style={{ marginBottom: "30px" }}>
            <h3 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "20px", fontFamily: "PT Sans, sans-serif", color: "#758A48" }}>
              Did you mix the material?
            </h3>
            <div>
              {["Yes, mixed while adding", "Yes, mixed within bin", "No"].map(option => (
                <button
                  key={option}
                  type="button"
                  onClick={() => updateTaskData('mix', taskData.mix === option ? "" : option)}
                  style={{
                    display: "block",
                    width: "100%",
                    height: "50px",
                    marginBottom: "10px",
                    borderRadius: "16px",
                    backgroundColor: taskData.mix === option ? "#758A48" : "#ffffff",
                    border: `2px solid ${taskData.mix === option ? "#758A48" : "#758A48"}`,
                    fontSize: "16px",
                    fontWeight: "bold",
                    fontFamily: "PT Sans, sans-serif",
                    color: taskData.mix === option ? "#FFFFFF" : "#758A48",
                    cursor: "pointer",
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={!isFormValid()}
          style={{
            width: "100%",
            height: "57px",
            backgroundColor: "#FFFFFF",
            border: "2px solid #758A48",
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
          <span style={{ fontSize: "32px", fontFamily: "Lalezar, sans-serif", color: "#758A48" }}>NEXT</span>
          <FaArrowRight style={{ width: "30px", height: "30px", color: "#758A48" }} />
        </button>
      </form>

      {message && <div style={{ marginTop: "20px", textAlign: "center", color: "#FB3939", fontFamily: "PT Sans, sans-serif" }}>{message}</div>}
    </div>
  );
}


