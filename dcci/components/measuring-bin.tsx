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
          <label
            style={{
              display: "block",
              fontSize: "24px",
              fontWeight: "bold",
              marginBottom: "10px",
              fontFamily: "PT Sans, sans-serif",
              color: "#00723B",
            }}
          >
            Bin Type
          </label>
          <select
            value={taskData.binType}
            onChange={(e) => updateTaskData('binType', e.target.value)}
            aria-label="Select bin type"
            style={{
              width: "100%",
              height: "57px",
              borderRadius: "16px",
              backgroundColor: "#FFFFFF",
              border: "1px solid #ACACAC",
              fontSize: "20px",
              padding: "0 12px",
              fontFamily: "PT Sans, sans-serif",
              color: "#8F8F8F",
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

                 {/* Temperature Fields */}
         {taskData.binType === "bin_4" && (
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
               Bin 4 Pile Temperature (°F)
             </h3>

             <div style={{ marginBottom: "20px" }}>
               <label
                 style={{
                   display: "block",
                   fontSize: "20px",
                   marginBottom: "8px",
                   fontFamily: "PT Sans, sans-serif",
                   color: "#00723B",
                 }}
               >
                 Middle <span style={{ color: "#FB3939" }}>*</span>
               </label>
               <input
                 type="number"
                 value={taskData.tempMiddle}
                 onChange={(e) => updateTaskData('tempMiddle', e.target.value)}
                 placeholder="°F"
                 style={{
                   width: "100%",
                   height: "57px",
                   borderRadius: "16px",
                   backgroundColor: "#EEEEEE",
                   border: "1px solid #ACACAC",
                   fontSize: "20px",
                   padding: "0 12px",
                   fontFamily: "PT Sans, sans-serif",
                   color: "#8F8F8F",
                 }}
                 required
               />
             </div>
           </div>
         )}

         {/* Bin 4 Squeeze Test */}
         {taskData.binType === "bin_4" && (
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
               Moisture/Squeeze Test
             </h3>

             <div style={{ marginBottom: "20px" }}>
               <label
                 style={{
                   display: "block",
                   fontSize: "20px",
                   marginBottom: "8px",
                   fontFamily: "PT Sans, sans-serif",
                   color: "#00723B",
                 }}
               >
                 Middle <span style={{ color: "#FB3939" }}>*</span>
               </label>
               <select
                 value={taskData.middleSqueeze}
                 onChange={(e) => updateTaskData('middleSqueeze', e.target.value)}
                 aria-label="Select middle squeeze test result for bin 4"
                 style={{
                   width: "100%",
                   height: "57px",
                   borderRadius: "16px",
                   backgroundColor: "#EEEEEE",
                   border: "1px solid #ACACAC",
                   fontSize: "18px",
                   padding: "0 12px",
                   fontFamily: "PT Sans, sans-serif",
                   color: "#8F8F8F",
                 }}
               >
                 <option value="">Select</option>
                 <option value="too_dry">Too Dry</option>
                 <option value="good">Good</option>
                 <option value="too_wet">Too Wet</option>
               </select>
               <input
                 type="text"
                 value={taskData.middleCorrectiveActions}
                 onChange={(e) => updateTaskData('middleCorrectiveActions', e.target.value)}
                 placeholder="Corrective actions..."
                 style={{
                   width: "100%",
                   height: "50px",
                   borderRadius: "8px",
                   backgroundColor: "#EEEEEE",
                   border: "1px solid #ACACAC",
                   fontSize: "16px",
                   padding: "0 10px",
                   fontFamily: "PT Sans, sans-serif",
                   color: "#8F8F8F",
                   marginTop: "8px",
                 }}
               />
             </div>
           </div>
         )}

        {(taskData.binType === "bin_1" || taskData.binType === "bin_2" || taskData.binType === "bin_3") && (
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
              {`Bin ${taskData.binType === "bin_1" ? "1" : taskData.binType === "bin_2" ? "2" : "3"} Pile Temperature (°F)`}
            </h3>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginBottom: "20px" }}>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "16px",
                    marginBottom: "8px",
                    fontFamily: "PT Sans, sans-serif",
                    color: "#00723B",
                  }}
                >
                  Left Side <span style={{ color: "#FB3939" }}>*</span>
                </label>
                <input
                  type="number"
                  value={taskData.tempLeft}
                  onChange={(e) => updateTaskData('tempLeft', e.target.value)}
                  placeholder="°F"
                  style={{
                    width: "100%",
                    height: "57px",
                    borderRadius: "16px",
                    backgroundColor: "#EEEEEE",
                    border: "1px solid #ACACAC",
                    fontSize: "18px",
                    padding: "0 12px",
                    fontFamily: "PT Sans, sans-serif",
                    color: "#8F8F8F",
                  }}
                  required
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "16px",
                    marginBottom: "8px",
                    fontFamily: "PT Sans, sans-serif",
                    color: "#00723B",
                  }}
                >
                  Middle <span style={{ color: "#FB3939" }}>*</span>
                </label>
                <input
                  type="number"
                  value={taskData.tempMiddle}
                  onChange={(e) => updateTaskData('tempMiddle', e.target.value)}
                  placeholder="°F"
                  style={{
                    width: "100%",
                    height: "57px",
                    borderRadius: "16px",
                    backgroundColor: "#EEEEEE",
                    border: "1px solid #ACACAC",
                    fontSize: "18px",
                    padding: "0 12px",
                    fontFamily: "PT Sans, sans-serif",
                    color: "#8F8F8F",
                  }}
                  required
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "16px",
                    marginBottom: "8px",
                    fontFamily: "PT Sans, sans-serif",
                    color: "#00723B",
                  }}
                >
                  Right Side <span style={{ color: "#FB3939" }}>*</span>
                </label>
                <input
                  type="number"
                  value={taskData.tempRight}
                  onChange={(e) => updateTaskData('tempRight', e.target.value)}
                  placeholder="°F"
                  style={{
                    width: "100%",
                    height: "57px",
                    borderRadius: "16px",
                    backgroundColor: "#EEEEEE",
                    border: "1px solid #ACACAC",
                    fontSize: "18px",
                    padding: "0 12px",
                    fontFamily: "PT Sans, sans-serif",
                    color: "#8F8F8F",
                  }}
                  required
                />
              </div>
            </div>
          </div>
        )}

                 {/* Squeeze Test Fields */}
         {(taskData.binType === "bin_1" || taskData.binType === "bin_2" || taskData.binType === "bin_3") && (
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
               Moisture/Squeeze Test
             </h3>

             <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginBottom: "20px" }}>
               <div>
                 <label
                   style={{
                     display: "block",
                     fontSize: "16px",
                     marginBottom: "8px",
                     fontFamily: "PT Sans, sans-serif",
                     color: "#00723B",
                   }}
                 >
                   Left Side <span style={{ color: "#FB3939" }}>*</span>
                 </label>
                 <select
                   value={taskData.leftSqueeze}
                   onChange={(e) => updateTaskData('leftSqueeze', e.target.value)}
                   aria-label="Select left side squeeze test result"
                   style={{
                     width: "100%",
                     height: "57px",
                     borderRadius: "16px",
                     backgroundColor: "#EEEEEE",
                     border: "1px solid #ACACAC",
                     fontSize: "18px",
                     padding: "0 12px",
                     fontFamily: "PT Sans, sans-serif",
                     color: "#8F8F8F",
                   }}
                 >
                   <option value="">Select</option>
                   <option value="too_dry">Too Dry</option>
                   <option value="good">Good</option>
                   <option value="too_wet">Too Wet</option>
                 </select>
                 <input
                   type="text"
                   value={taskData.leftCorrectiveActions}
                   onChange={(e) => updateTaskData('leftCorrectiveActions', e.target.value)}
                   placeholder="Corrective actions..."
                   style={{
                     width: "100%",
                     height: "50px",
                     borderRadius: "8px",
                     backgroundColor: "#EEEEEE",
                     border: "1px solid #ACACAC",
                     fontSize: "16px",
                     padding: "0 10px",
                     fontFamily: "PT Sans, sans-serif",
                     color: "#8F8F8F",
                     marginTop: "8px",
                   }}
                 />
               </div>
               <div>
                 <label
                   style={{
                     display: "block",
                     fontSize: "16px",
                     marginBottom: "8px",
                     fontFamily: "PT Sans, sans-serif",
                     color: "#00723B",
                   }}
                 >
                   Middle <span style={{ color: "#FB3939" }}>*</span>
                 </label>
                 <select
                   value={taskData.middleSqueeze}
                   onChange={(e) => updateTaskData('middleSqueeze', e.target.value)}
                   aria-label="Select middle squeeze test result"
                   style={{
                     width: "100%",
                     height: "57px",
                     borderRadius: "16px",
                     backgroundColor: "#EEEEEE",
                     border: "1px solid #ACACAC",
                     fontSize: "18px",
                     padding: "0 12px",
                     fontFamily: "PT Sans, sans-serif",
                     color: "#8F8F8F",
                   }}
                 >
                   <option value="">Select</option>
                   <option value="too_dry">Too Dry</option>
                   <option value="good">Good</option>
                   <option value="too_wet">Too Wet</option>
                 </select>
                 <input
                   type="text"
                   value={taskData.middleCorrectiveActions}
                   onChange={(e) => updateTaskData('middleCorrectiveActions', e.target.value)}
                   placeholder="Corrective actions..."
                   style={{
                     width: "100%",
                     height: "50px",
                     borderRadius: "8px",
                     backgroundColor: "#EEEEEE",
                     border: "1px solid #ACACAC",
                     fontSize: "16px",
                     padding: "0 10px",
                     fontFamily: "PT Sans, sans-serif",
                     color: "#8F8F8F",
                     marginTop: "8px",
                   }}
                 />
               </div>
               <div>
                 <label
                   style={{
                     display: "block",
                     fontSize: "16px",
                     marginBottom: "8px",
                     fontFamily: "PT Sans, sans-serif",
                     color: "#00723B",
                   }}
                 >
                   Right Side <span style={{ color: "#FB3939" }}>*</span>
                 </label>
                 <select
                   value={taskData.rightSqueeze}
                   onChange={(e) => updateTaskData('rightSqueeze', e.target.value)}
                   aria-label="Select right side squeeze test result"
                   style={{
                     width: "100%",
                     height: "57px",
                     borderRadius: "16px",
                     backgroundColor: "#EEEEEE",
                     border: "1px solid #ACACAC",
                     fontSize: "18px",
                     padding: "0 12px",
                     fontFamily: "PT Sans, sans-serif",
                     color: "#8F8F8F",
                   }}
                 >
                   <option value="">Select</option>
                   <option value="too_dry">Too Dry</option>
                   <option value="good">Good</option>
                   <option value="too_wet">Too Wet</option>
                 </select>
                 <input
                   type="text"
                   value={taskData.rightCorrectiveActions}
                   onChange={(e) => updateTaskData('rightCorrectiveActions', e.target.value)}
                   placeholder="Corrective actions..."
                   style={{
                     width: "100%",
                     height: "50px",
                     borderRadius: "8px",
                     backgroundColor: "#EEEEEE",
                     border: "1px solid #ACACAC",
                     fontSize: "16px",
                     padding: "0 10px",
                     fontFamily: "PT Sans, sans-serif",
                     color: "#8F8F8F",
                     marginTop: "8px",
                   }}
                 />
               </div>
             </div>
           </div>
         )}

                   {/* Steel Bins Squeeze Test */}
          {taskData.binType === "steel_bins" && (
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
                Moisture/Squeeze Test
              </h3>

              <div style={{ marginBottom: "20px" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "20px",
                    marginBottom: "8px",
                    fontFamily: "PT Sans, sans-serif",
                    color: "#00723B",
                  }}
                >
                  Middle <span style={{ color: "#FB3939" }}>*</span>
                </label>
                <select
                  value={taskData.middleSqueeze}
                  onChange={(e) => updateTaskData('middleSqueeze', e.target.value)}
                  aria-label="Select middle squeeze test result for steel bins"
                  style={{
                    width: "100%",
                    height: "57px",
                    borderRadius: "16px",
                    backgroundColor: "#EEEEEE",
                    border: "1px solid #ACACAC",
                    fontSize: "18px",
                    padding: "0 12px",
                    fontFamily: "PT Sans, sans-serif",
                    color: "#8F8F8F",
                  }}
                >
                  <option value="">Select</option>
                  <option value="too_dry">Too Dry</option>
                  <option value="good">Good</option>
                  <option value="too_wet">Too Wet</option>
                </select>
                <input
                  type="text"
                  value={taskData.middleCorrectiveActions}
                  onChange={(e) => updateTaskData('middleCorrectiveActions', e.target.value)}
                  placeholder="Corrective actions..."
                  style={{
                    width: "100%",
                    height: "50px",
                    borderRadius: "8px",
                    backgroundColor: "#EEEEEE",
                    border: "1px solid #ACACAC",
                    fontSize: "16px",
                    padding: "0 10px",
                    fontFamily: "PT Sans, sans-serif",
                    color: "#8F8F8F",
                    marginTop: "8px",
                  }}
                />
              </div>
            </div>
          )}

        {/* Mix Options */}
        {taskData.binType && (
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
              Did you mix the material?
            </h3>
            <p
              style={{
                fontSize: "20px",
                marginBottom: "20px",
                fontFamily: "PT Sans, sans-serif",
                color: "#8F8F8F",
              }}
            >
              (Please select one)
            </p>

            <div style={{ marginBottom: "20px" }}>
              {(() => {
                const binNumber = taskData.binType === "bin_1" ? "1" : 
                                 taskData.binType === "bin_2" ? "2" : 
                                 taskData.binType === "bin_3" ? "3" : "";
                
                                 const mixOptions = binNumber ? [
                   `Yes, the material was mixed while being added to Bin ${binNumber}`,
                   `Yes, the material was mixed within Bin ${binNumber}`,
                   'No'
                 ] : taskData.binType === "steel_bins" ? [
                   'Yes, the material was mixed while being added to the Steel Bins',
                   'Yes, the material was mixed within the Steel Bins',
                   'No'
                 ] : taskData.binType === "bin_4" ? [
                   'Yes, the material was mixed while being added to Bin 4',
                   'Yes, the material was mixed within Bin 4',
                   'No'
                 ] : [];

                                return mixOptions.map(option => (
          <button
                    key={option}
            type="button"
                    onClick={() => updateTaskData('mix', taskData.mix === option ? "" : option)}
                    style={{
                      display: "block",
                      width: "100%",
                      height: "50px",
                      marginBottom: "10px",
                      borderRadius: "10px",
                      backgroundColor: taskData.mix === option ? "#37BA58" : "#FFFFFF",
                      border: "1px solid #00723B",
                      fontSize: "16px",
                      fontWeight: "bold",
                      fontFamily: "PT Sans, sans-serif",
                      color: "#000000",
                      cursor: "pointer",
                    }}
                  >
                    {option}
          </button>
                ));
              })()}
            </div>
          </div>
        )}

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

