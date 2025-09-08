"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";
import { sendAlertEmails } from "@/lib/email";

import { FaArrowRight } from "react-icons/fa";

interface SubmitFormProps {
  searchParams: URLSearchParams;
}

interface TaskData {
  // Measure Bin specific fields
  binType?: string;
  tempLeft?: string;
  tempMiddle?: string;
  tempRight?: string;
  leftSqueeze?: string;
  middleSqueeze?: string;
  rightSqueeze?: string;
  leftCorrectiveActions?: string;
  middleCorrectiveActions?: string;
  rightCorrectiveActions?: string;
  mix?: string;
  // Adding Material specific fields
  greensPounds?: string;
  greensGallons?: string;
  brownsGallons?: string;
  redLine?: boolean;
  // Browns Bin specific fields
  brownsBinAGallons?: string;
  brownsBinBGallons?: string;
  binARedLine?: boolean;
  binBRedLine?: boolean;
  // Moving Bins specific fields
  moveBin1Bin2?: boolean;
  moveBin2Bin3?: boolean;
  moveBin3Bin4?: boolean;
  moveBin4SteelBins?: boolean;
  // Finished Compost specific fields
  gallonsTaken?: string;
}

interface IssueData {
  brokenTools?: boolean;
  holesInBin?: boolean;
  badOdors?: boolean;
  unwantedVectors?: boolean;
  other?: boolean;
  otherComment?: string;
}

interface LitterData {
  contamination?: boolean;
  bin1Contam?: boolean;
  bin2Contam?: boolean;
  bin3Contam?: boolean;
  bin4Contam?: boolean;
  plasticTrash?: boolean;
  foodStickers?: boolean;
  prohibitedOr?: boolean;
  otherTrash?: boolean;
  otherTrashText?: string;
  contaminationRemoved?: boolean | null;
}

export default function SubmitForm({ searchParams }: SubmitFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData | null>(null);
  const [taskData, setTaskData] = useState<Record<string, TaskData | TaskData[]>>({});
  const [issueData, setIssueData] = useState<IssueData>({});
  const [litterData, setLitterData] = useState<LitterData>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [submissionId, setSubmissionId] = useState<string | null>(null);

  useEffect(() => {
    const data = parseFormDataFromURL(searchParams);
    if (!data) {
      setMessage("Error: Missing form data. Please start over.");
      return;
    }
    setFormData(data);

    // Load all task data from localStorage for this submission
    const taskTypes = ['add_material', 'measure_bin', 'move_bins', 'finished_compost'];
    const allTaskData: Record<string, TaskData | TaskData[]> = {};
    
    taskTypes.forEach(taskType => {
      const savedData = localStorage.getItem(`task_${taskType}_${data.submissionId}`);
      if (savedData) {
        try {
          const taskData = JSON.parse(savedData);
          allTaskData[taskType] = taskData;
        } catch (error) {
          console.error(`Error loading task data for ${taskType}:`, error);
        }
      }
    });
    
    setTaskData(allTaskData);

    // Load issue data from localStorage
    const savedIssueData = localStorage.getItem(`issue_corner_${data.submissionId}`);
    if (savedIssueData) {
      try {
        const issueData = JSON.parse(savedIssueData);
        setIssueData(issueData);
      } catch (error) {
        console.error("Error loading issue data:", error);
      }
    }

    // Load litter data from localStorage
    const savedLitterData = localStorage.getItem(`litter_${data.submissionId}`);
    if (savedLitterData) {
      try {
        const litterData = JSON.parse(savedLitterData);
        setLitterData(litterData);
      } catch (error) {
        console.error("Error loading litter data:", error);
      }
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData) {
      setMessage("Error: Missing form data. Please start over.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      const supabase = createClient();

      // Create the main form submission
      const { data: submissionData, error: submissionError } = await supabase
        .from("Form Submission")
        .insert({
          timestamp: new Date().toISOString(),
          first_name: formData.firstName,
          last_name: formData.lastName,
          user_email: formData.email,
          site_id: formData.site
        })
        .select()
        .single();

      if (submissionError) {
        console.error("Error creating submission:", submissionError);
        setMessage("Error creating submission: " + submissionError.message);
        return;
      }

      const newSubmissionId = submissionData.submission_id;
      setSubmissionId(newSubmissionId);

             // Insert all task-specific data into appropriate tables
       console.log("Processing task data:", taskData);
       for (const [taskId, data] of Object.entries(taskData)) {
         if (data) {
           console.log(`Processing ${taskId}:`, data);
           // Handle both single tasks and arrays of tasks
           const tasksToProcess = Array.isArray(data) ? data : [data];
           
           for (const taskData of tasksToProcess) {
             let insertData: Record<string, unknown> = { submission_id: newSubmissionId };

                         switch (taskId) {
               case 'measure_bin':
                 // Insert into Measurements table
                 insertData = {
                   submission_id: newSubmissionId,
                   bin_type: taskData.binType || 'general',
                   temp_left: taskData.tempLeft || null,
                   temp_middle: taskData.tempMiddle || null,
                   temp_right: taskData.tempRight || null,
                   left_squeeze: taskData.leftSqueeze || null,
                   middle_squeeze: taskData.middleSqueeze || null,
                   right_squeeze: taskData.rightSqueeze || null,
                   left_corrective_actions: taskData.leftCorrectiveActions || null,
                   middle_corrective_actions: taskData.middleCorrectiveActions || null,
                   right_corrective_actions: taskData.rightCorrectiveActions || null,
                   mix: taskData.mix || null
                 };
                 console.log("Inserting measurement data:", insertData);
                 const { error: measureError } = await supabase.from("Measurements").insert(insertData);
                 if (measureError) {
                   console.error("Error inserting measurement data:", measureError);
                   throw new Error(`Failed to insert measurement data: ${measureError.message}`);
                 }
                 console.log("Measurement data inserted successfully");
                 break;

                                                           case 'add_material':
                 if (taskData.binType === 'browns') {
                   // Insert into Browns Bin table
                   insertData = {
                     submission_id: newSubmissionId,
                     bin_a_browns_gallons: taskData.brownsBinAGallons ? parseFloat(taskData.brownsBinAGallons) : 0,
                     bin_b_browns_gallons: taskData.brownsBinBGallons ? parseFloat(taskData.brownsBinBGallons) : 0,
                     bin_a_red_line: taskData.binARedLine || false,
                     bin_b_red_line: taskData.binBRedLine || false
                   };
                   console.log("Inserting browns bin data:", insertData);
                   const { error: brownsError } = await supabase.from("Browns Bin").insert(insertData);
                   if (brownsError) {
                     console.error("Error inserting browns bin data:", brownsError);
                     throw new Error(`Failed to insert browns bin data: ${brownsError.message}`);
                   }
                   console.log("Browns bin data inserted successfully");
                                   } else {
                    // Insert into Adding Material table for regular bins
                    // Convert bin type string to numeric value (Adding Material table expects numeric)
                    let binTypeNumber = 0; // default
                    if (taskData.binType === 'bin1') binTypeNumber = 1;
                    else if (taskData.binType === 'bin2') binTypeNumber = 2;
                    else if (taskData.binType === 'bin3') binTypeNumber = 3;
                    
                    insertData = {
                      submission_id: newSubmissionId,
                      bin_type: binTypeNumber,
                      greens_pounds: taskData.greensPounds ? parseFloat(taskData.greensPounds) : 0,
                      greens_gallons: taskData.greensGallons ? parseFloat(taskData.greensGallons) : 0,
                      browns_gallons: taskData.brownsGallons ? parseFloat(taskData.brownsGallons) : 0,
                      red_line: taskData.redLine || false
                    };
                    console.log("Inserting regular bin data:", insertData);
                    const { error: regularBinError } = await supabase.from("Adding Material").insert(insertData);
                    if (regularBinError) {
                      console.error("Error inserting regular bin data:", regularBinError);
                      throw new Error(`Failed to insert regular bin data: ${regularBinError.message}`);
                    }
                    console.log("Regular bin data inserted successfully");
                  }
                 break;

                                                           case 'move_bins':
                 // Insert into Moving Day table
                 insertData = {
                   submission_id: newSubmissionId,
                   move_bin1_bin2: taskData.moveBin1Bin2 || false,
                   move_bin2_bin3: taskData.moveBin2Bin3 || false,
                   move_bin3_bin4: taskData.moveBin3Bin4 || false,
                   move_bin4_steel_bins: taskData.moveBin4SteelBins || false
                 };
                 console.log("Inserting moving bins data:", insertData);
                 const { error: moveError } = await supabase.from("Moving Day").insert(insertData);
                 if (moveError) {
                   console.error("Error inserting moving bins data:", moveError);
                   throw new Error(`Failed to insert moving bins data: ${moveError.message}`);
                 }
                 console.log("Moving bins data inserted successfully");
                 break;

                                                           case 'finished_compost':
                 // Insert into Finished Compost table
                 insertData = {
                   submission_id: newSubmissionId,
                   gallons_compost_taken: taskData.gallonsTaken ? parseFloat(taskData.gallonsTaken) : 0
                 };
                 console.log("Inserting finished compost data:", insertData);
                 const { error: compostError } = await supabase.from("Finished Compost").insert(insertData);
                 if (compostError) {
                   console.error("Error inserting finished compost data:", compostError);
                   throw new Error(`Failed to insert finished compost data: ${compostError.message}`);
                 }
                 console.log("Finished compost data inserted successfully");
                 break;
            }
          }
        }
      }

             // Insert issue data if any issues were reported
       if (Object.values(issueData).some(value => value === true || (typeof value === 'string' && value.trim()))) {
         const issueInsertData = {
           submission_id: newSubmissionId,
           broken_tools: issueData.brokenTools || false,
           bin_holes: issueData.holesInBin || false,
           bad_odors: issueData.badOdors || false,
           fruit_flies_mice_other_vectors: issueData.unwantedVectors || false,
           other: issueData.otherComment || null
         };
         console.log("Inserting issue data:", issueInsertData);
         const { error: issueError } = await supabase.from("Issues").insert(issueInsertData);
         if (issueError) {
           console.error("Error inserting issue data:", issueError);
           throw new Error(`Failed to insert issue data: ${issueError.message}`);
         }
         console.log("Issue data inserted successfully");
       }

             // Insert litter data only if contamination was found
       if (litterData.contamination === true) {
         // Insert into the Litter table (not Issues table)
         const litterInsertData = {
           submission_id: newSubmissionId,
           bin_1_contaminated: litterData.bin1Contam || false,
           bin_2_contaminated: litterData.bin2Contam || false,
           bin_3_contaminated: litterData.bin3Contam || false,
           bin_4_contaminated: litterData.bin4Contam || false,
           plastic_trash: litterData.plasticTrash || false,
           food_stickers: litterData.foodStickers || false,
           prohibited_organics: litterData.prohibitedOr || false,
           other_trash: litterData.otherTrashText || null,
           contamination_removed: litterData.contaminationRemoved || false
         };
         console.log("Inserting litter data:", litterInsertData);
         const { error: litterError } = await supabase.from("Litter").insert(litterInsertData);
         if (litterError) {
           console.error("Error inserting litter data:", litterError);
           throw new Error(`Failed to insert litter data: ${litterError.message}`);
         }
         console.log("Litter data inserted successfully");
       }

      // Send alert emails if there are issues or contamination
      const hasIssues = Object.values(issueData).some(value => value === true || (typeof value === 'string' && value.trim()));
      const hasContamination = litterData.contamination === true;
      
      if (hasIssues || hasContamination) {
        // Get site name from the site ID
        const { data: siteData } = await supabase
          .from("Site")
          .select("site_name")
          .eq("site_id", formData.site)
          .single();
        
        const alertFormData = {
          siteName: siteData?.site_name || `Site ${formData.site}`,
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          hasContamination,
          hasIssue: hasIssues,
          contaminationDetails: hasContamination ? "Contamination was reported in the compost bins" : "",
          issueDetails: hasIssues ? "Site issues were reported" : ""
        };
        
        await sendAlertEmails(alertFormData);
      }

      setMessage("Submission completed successfully!");
      
      // Clear localStorage data for this submission
      const taskTypes = ['add_material', 'measure_bin', 'move_bins', 'finished_compost'];
      taskTypes.forEach(taskType => {
        localStorage.removeItem(`task_${taskType}_${formData.submissionId}`);
      });
      localStorage.removeItem(`issue_corner_${formData.submissionId}`);
      localStorage.removeItem(`litter_${formData.submissionId}`);

             // Add a small delay to show the success state before navigating
       setTimeout(() => {
         router.push("/compost-form/thank-you");
       }, 1500);

    } catch (error) {
      console.error("Error during submission:", error);
      setMessage("Error during submission: " + (error instanceof Error ? error.message : "Unknown error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTaskName = (taskId: string) => {
    switch (taskId) {
      case 'add_material':
        return 'Add Material';
      case 'measure_bin':
        return 'Measure Bin';
      case 'move_bins':
        return 'Move Bins';
      case 'finished_compost':
        return 'Taking Compost';
      default:
        return taskId.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  const formatBinType = (binType: string) => {
    if (!binType) return 'Not specified';
    
    // Handle special cases
    if (binType === 'browns') return 'Browns Bins';
    if (binType === 'steel_bins') return 'Steel Bins';
    
    // Handle bin_1, bin_2, etc. -> Bin 1, Bin 2, etc.
    if (binType.startsWith('bin_')) {
      const number = binType.split('_')[1];
      return `Bin ${number}`;
    }
    
    // Handle bin1, bin2, etc. -> Bin 1, Bin 2, etc.
    if (binType.startsWith('bin') && binType.length === 4) {
      const number = binType.slice(3);
      return `Bin ${number}`;
    }
    
    // Default: capitalize and replace underscores
    return binType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const renderTaskData = (taskId: string, taskData: TaskData) => {
    switch (taskId) {
      case 'measure_bin':
        return (
          <div style={{ fontSize: "14px", color: "#000000", lineHeight: "1.4" }}>
            <p><strong>Bin Type:</strong> {formatBinType(taskData.binType || '')}</p>
            {taskData.tempLeft && <p><strong>Left Temp:</strong> {taskData.tempLeft}°F</p>}
            {taskData.tempMiddle && <p><strong>Middle Temp:</strong> {taskData.tempMiddle}°F</p>}
            {taskData.tempRight && <p><strong>Right Temp:</strong> {taskData.tempRight}°F</p>}
            {taskData.leftSqueeze && <p><strong>Left Squeeze:</strong> {taskData.leftSqueeze}</p>}
            {taskData.middleSqueeze && <p><strong>Middle Squeeze:</strong> {taskData.middleSqueeze}</p>}
            {taskData.rightSqueeze && <p><strong>Right Squeeze:</strong> {taskData.rightSqueeze}</p>}
            {taskData.leftCorrectiveActions && <p><strong>Left Corrective Actions:</strong> {taskData.leftCorrectiveActions}</p>}
            {taskData.middleCorrectiveActions && <p><strong>Middle Corrective Actions:</strong> {taskData.middleCorrectiveActions}</p>}
            {taskData.rightCorrectiveActions && <p><strong>Right Corrective Actions:</strong> {taskData.rightCorrectiveActions}</p>}
            {taskData.mix && <p><strong>Mix:</strong> {taskData.mix}</p>}
          </div>
        );

      case 'add_material':
        if (taskData.binType === 'browns') {
          return (
            <div style={{ fontSize: "14px", color: "#000000", lineHeight: "1.4" }}>
              <p><strong>Bin Type:</strong> Browns Bins</p>
              {taskData.brownsBinAGallons && <p><strong>Bin A Browns:</strong> {taskData.brownsBinAGallons} gallons</p>}
              {taskData.brownsBinBGallons && <p><strong>Bin B Browns:</strong> {taskData.brownsBinBGallons} gallons</p>}
              {taskData.binARedLine && <p><strong>Bin A Red Line:</strong> Yes</p>}
              {taskData.binBRedLine && <p><strong>Bin B Red Line:</strong> Yes</p>}
            </div>
          );
        } else {
          return (
            <div style={{ fontSize: "14px", color: "#000000", lineHeight: "1.4" }}>
              <p><strong>Bin Type:</strong> {formatBinType(taskData.binType || '')}</p>
              {taskData.greensPounds && <p><strong>Greens:</strong> {taskData.greensPounds} pounds</p>}
              {taskData.greensGallons && <p><strong>Greens:</strong> {taskData.greensGallons} gallons</p>}
              {taskData.brownsGallons && <p><strong>Browns:</strong> {taskData.brownsGallons} gallons</p>}
              {taskData.redLine && <p><strong>Red Line:</strong> Yes</p>}
            </div>
          );
        }

      case 'move_bins':
        return (
          <div style={{ fontSize: "14px", color: "#000000", lineHeight: "1.4" }}>
            {taskData.moveBin1Bin2 && <p><strong>Moved:</strong> Bin 1 → Bin 2</p>}
            {taskData.moveBin2Bin3 && <p><strong>Moved:</strong> Bin 2 → Bin 3</p>}
            {taskData.moveBin3Bin4 && <p><strong>Moved:</strong> Bin 3 → Bin 4</p>}
            {taskData.moveBin4SteelBins && <p><strong>Moved:</strong> Bin 4 → Steel Bins</p>}
          </div>
        );

      case 'finished_compost':
        return (
          <div style={{ fontSize: "14px", color: "#000000", lineHeight: "1.4" }}>
            {taskData.gallonsTaken && <p><strong>Compost Taken:</strong> {taskData.gallonsTaken} gallons</p>}
          </div>
        );

      default:
        return (
          <div style={{ fontSize: "14px", color: "#000000" }}>
            <pre>{JSON.stringify(taskData, null, 2)}</pre>
          </div>
        );
    }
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
      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "30px" }}>
          <h3
            style={{
              fontSize: "24px",
              fontWeight: "bold",
              marginBottom: "20px",
              fontFamily: "PT Sans, sans-serif",
              color: "#758A48",
            }}
          >
            Review & Submit Compost Records
          </h3>
          
          {/* Form summary */}
          <div style={{ marginBottom: "30px" }}>
            <h4
              style={{
                fontSize: "20px",
                fontWeight: "bold",
                marginBottom: "10px",
                fontFamily: "PT Sans, sans-serif",
                color: "#758A48",
              }}
            >
              Submission Summary
            </h4>
            <div
              style={{
                padding: "16px",
                backgroundColor: "#E3F2FD",
                borderRadius: "16px",
                border: "1px solid #BBDEFB",
              }}
            >
              <p style={{ fontSize: "16px", fontFamily: "PT Sans, sans-serif", color: "#000000", marginBottom: "4px" }}>
                <strong>Name:</strong> {formData.firstName} {formData.lastName}
              </p>
              <p style={{ fontSize: "16px", fontFamily: "PT Sans, sans-serif", color: "#000000", marginBottom: "4px" }}>
                <strong>Email:</strong> {formData.email}
              </p>
              <p style={{ fontSize: "16px", fontFamily: "PT Sans, sans-serif", color: "#000000" }}>
                <strong>Site:</strong> {formData.site}
              </p>
            </div>
          </div>

          {/* Task data preview */}
          {Object.keys(taskData).length > 0 && (
            <div style={{ marginBottom: "30px" }}>
              <h4
                style={{
                  fontSize: "20px",
                  fontWeight: "bold",
                  marginBottom: "10px",
                  fontFamily: "PT Sans, sans-serif",
                  color: "#899D5E",
                }}
              >
                Task Data
              </h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {Object.entries(taskData).map(([taskId, data]) => (
                  <div
                    key={taskId}
                    style={{
                      padding: "16px",
                      backgroundColor: "#E8F5E8",
                      borderRadius: "16px",
                      border: "1px solid #C8E6C9",
                    }}
                  >
                    <p
                      style={{
                        fontSize: "18px",
                        fontWeight: "bold",
                        marginBottom: "8px",
                        fontFamily: "PT Sans, sans-serif",
                        color: "#000000",
                      }}
                    >
                      {formatTaskName(taskId)}
                    </p>
                    {Array.isArray(data) ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        {data.map((task, index) => (
                          <div
                            key={index}
                            style={{
                              borderLeft: "3px solid #4CAF50",
                              paddingLeft: "12px",
                            }}
                          >
                            <p
                              style={{
                                fontSize: "14px",
                                fontWeight: "bold",
                                marginBottom: "4px",
                                fontFamily: "PT Sans, sans-serif",
                                color: "#666666",
                              }}
                            >
                              Instance {index + 1}:
                            </p>
                            {renderTaskData(taskId, task)}
                          </div>
                        ))}
                      </div>
                    ) : (
                      renderTaskData(taskId, data)
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Litter data preview */}
          {Object.keys(litterData).length > 0 && (
            <div style={{ marginBottom: "30px" }}>
              <h4
                style={{
                  fontSize: "20px",
                  fontWeight: "bold",
                  marginBottom: "10px",
                  fontFamily: "PT Sans, sans-serif",
                  color: "#899D5E",
                }}
              >
                Contamination Assessment
              </h4>
              <div
                style={{
                  padding: "16px",
                  backgroundColor: "#FFF3E0",
                  borderRadius: "16px",
                  border: "1px solid #FFCC02",
                }}
              >
                <p
                  style={{
                    fontSize: "18px",
                    fontWeight: "bold",
                    marginBottom: "8px",
                    fontFamily: "PT Sans, sans-serif",
                    color: "#000000",
                  }}
                >
                  {litterData.contamination ? "Contamination Found" : "No contamination reported"}
                </p>
                {litterData.contamination && (
                  <div style={{ fontSize: "14px", color: "#000000", lineHeight: "1.4" }}>
                    {/* Bins with contamination */}
                    <div style={{ marginBottom: "8px" }}>
                      <strong>Bins with contamination:</strong>
                      <div style={{ marginLeft: "16px", marginTop: "4px" }}>
                        {litterData.bin1Contam && <p>• Bin 1</p>}
                        {litterData.bin2Contam && <p>• Bin 2</p>}
                        {litterData.bin3Contam && <p>• Bin 3</p>}
                        {litterData.bin4Contam && <p>• Bin 4</p>}
                      </div>
                    </div>
                    
                    {/* Contamination types */}
                    <div style={{ marginBottom: "8px" }}>
                      <strong>Types of contamination:</strong>
                      <div style={{ marginLeft: "16px", marginTop: "4px" }}>
                        {litterData.plasticTrash && <p>• Plastic trash</p>}
                        {litterData.foodStickers && <p>• Food stickers</p>}
                        {litterData.prohibitedOr && <p>• Prohibited organics (meat, bones, dairy, etc.)</p>}
                        {litterData.otherTrash && <p>• Other: {litterData.otherTrashText}</p>}
                      </div>
                    </div>
                    
                    {/* Contamination removal */}
                    <div>
                      <strong>Contamination removed:</strong> {litterData.contaminationRemoved === true ? "Yes" : litterData.contaminationRemoved === false ? "No" : "Not specified"}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Issue data preview */}
          {Object.keys(issueData).length > 0 && (
            <div style={{ marginBottom: "30px" }}>
              <h4
                style={{
                  fontSize: "20px",
                  fontWeight: "bold",
                  marginBottom: "10px",
                  fontFamily: "PT Sans, sans-serif",
                  color: "#899D5E",
                }}
              >
                Site Issues
              </h4>
              <div
                style={{
                  padding: "16px",
                  backgroundColor: "#FFEBEE",
                  borderRadius: "16px",
                  border: "1px solid #FFCDD2",
                }}
              >
                <p
                  style={{
                    fontSize: "18px",
                    fontWeight: "bold",
                    marginBottom: "8px",
                    fontFamily: "PT Sans, sans-serif",
                    color: "#000000",
                  }}
                >
                  {issueData.brokenTools || issueData.holesInBin || issueData.badOdors || issueData.unwantedVectors || issueData.other 
                    ? "Issues Reported" 
                    : "No issues reported"}
                </p>
                {(issueData.brokenTools || issueData.holesInBin || issueData.badOdors || issueData.unwantedVectors || issueData.other) && (
                  <div style={{ fontSize: "14px", color: "#000000", lineHeight: "1.4" }}>
                    <div>
                      <strong>Issues observed:</strong>
                      <div style={{ marginLeft: "16px", marginTop: "4px" }}>
                        {issueData.brokenTools && <p>• Broken tools</p>}
                        {issueData.holesInBin && <p>• Holes in a bin</p>}
                        {issueData.badOdors && <p>• Bad odors</p>}
                        {issueData.unwantedVectors && <p>• Fruit flies, mice, or other unwanted vectors</p>}
                        {issueData.other && <p>• Other: {issueData.otherComment}</p>}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {message && (
          <div
            style={{
              marginBottom: "20px",
              textAlign: "center",
              color: message.includes("Error") ? "#FB3939" : "#899D5E",
              fontFamily: "PT Sans, sans-serif",
              fontSize: "16px",
            }}
          >
            {message}
          </div>
        )}
      </form>

             {/* Submit button */}
       {!submissionId ? (
         <button
           onClick={handleSubmit}
           disabled={isSubmitting}
           style={{
             width: "100%",
             height: "57px",
             backgroundColor: "#FFFFFF",
             border: "2px solid #899D5E",
             borderRadius: "69px",
             display: "flex",
             alignItems: "center",
             justifyContent: "center",
             gap: "16px",
             cursor: isSubmitting ? "not-allowed" : "pointer",
             opacity: isSubmitting ? 0.6 : 1,
             marginBottom: "20px",
           }}
         >
           <span
             style={{
               fontSize: "32px",
               fontFamily: "Lalezar, sans-serif",
               color: "#899D5E",
             }}
           >
             {isSubmitting ? "SUBMITTING..." : "SUBMIT ALL DATA"}
           </span>
           {!isSubmitting && (
             <FaArrowRight
               style={{
                 width: "30px",
                 height: "30px",
                 color: "#899D5E",
               }}
             />
           )}
           {isSubmitting && (
             <div
               style={{
                 width: "30px",
                 height: "30px",
                 border: "3px solid #899D5E",
                 borderTop: "3px solid transparent",
                 borderRadius: "50%",
                 animation: "spin 1s linear infinite",
               }}
             />
           )}
         </button>
       ) : (
        <div
          style={{
            textAlign: "center",
            marginBottom: "20px",
            padding: "16px",
            backgroundColor: "#E8F5E8",
            borderRadius: "16px",
            border: "1px solid #C8E6C9",
          }}
        >
          <p
            style={{
              color: "#899D5E",
              fontWeight: "bold",
              fontSize: "18px",
              fontFamily: "PT Sans, sans-serif",
              marginBottom: "4px",
            }}
          >
            ✓ Submission Complete!
          </p>
          <p
            style={{
              fontSize: "14px",
              color: "#666666",
              fontFamily: "PT Sans, sans-serif",
            }}
          >
            Submission ID: {submissionId}
          </p>
                 </div>
       )}
     </div>
   );
 }
