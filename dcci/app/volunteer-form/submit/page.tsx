"use client";
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";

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

interface AdditionalTasksData {
  addMaterial?: boolean;
  measureBin?: boolean;
  moveBins?: boolean;
  finishedCompost?: boolean;
}

export default function SubmitPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [formData, setFormData] = useState<FormData | null>(null);
  const [taskData, setTaskData] = useState<Record<string, TaskData | TaskData[]>>({});
  const [issueData, setIssueData] = useState<IssueData>({});
  const [litterData, setLitterData] = useState<LitterData>({});
  const [additionalTasksData, setAdditionalTasksData] = useState<AdditionalTasksData>({});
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

    // Load additional tasks data from localStorage
    const savedAdditionalTasksData = localStorage.getItem(`additional_tasks_${data.submissionId}`);
    if (savedAdditionalTasksData) {
      try {
        const additionalTasksData = JSON.parse(savedAdditionalTasksData);
        setAdditionalTasksData(additionalTasksData);
      } catch (error) {
        console.error("Error loading additional tasks data:", error);
      }
    }
  }, [searchParams]);

  const handleSubmit = async () => {
    if (!formData) return;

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
      for (const [taskId, data] of Object.entries(taskData)) {
        if (data) {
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
                await supabase.from("Measurements").insert(insertData);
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
                  await supabase.from("Browns Bin").insert(insertData);
                } else {
                  // Insert into Adding Material table for regular bins
                  insertData = {
                    submission_id: newSubmissionId,
                    greens_pounds: taskData.greensPounds ? parseFloat(taskData.greensPounds) : 0,
                    greens_gallons: taskData.greensGallons ? parseFloat(taskData.greensGallons) : 0,
                    browns_gallons: taskData.brownsGallons ? parseFloat(taskData.brownsGallons) : 0,
                    red_line: taskData.redLine || false,
                    bin_type: taskData.binType || 1
                  };
                  await supabase.from("Adding Material").insert(insertData);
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
                await supabase.from("Moving Day").insert(insertData);
                
                // Also insert into Finished Compost table if gallons were taken
                if (taskData.gallonsTaken && parseFloat(taskData.gallonsTaken) > 0) {
                  const finishedCompostData = {
                    submission_id: newSubmissionId,
                    gallons_compost_taken: parseFloat(taskData.gallonsTaken)
                  };
                  await supabase.from("Finished Compost").insert(finishedCompostData);
                }
                break;

              case 'finished_compost':
                // Insert into Finished Compost table
                insertData = {
                  submission_id: newSubmissionId,
                  gallons_compost_taken: taskData.gallonsTaken ? parseFloat(taskData.gallonsTaken) : 0
                };
                await supabase.from("Finished Compost").insert(insertData);
                break;

              default:
                console.warn(`Unknown task type: ${taskId}`);
            }
          }
        }
      }

             // Insert litter data if available
       if (Object.keys(litterData).length > 0 && litterData.contamination) {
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
         await supabase.from("Litter").insert(litterInsertData);
       }

             // Insert issue data only if there are actual issues selected
       if (Object.keys(issueData).length > 0) {
         const hasActualIssues = issueData.brokenTools || issueData.holesInBin || issueData.badOdors || issueData.unwantedVectors || issueData.other;
         
         if (hasActualIssues) {
           const issueInsertData = {
             submission_id: newSubmissionId,
             broken_tools: issueData.brokenTools || false,
             bin_holes: issueData.holesInBin || false,
             bad_odors: issueData.badOdors || false,
             fruit_flies_mice_other_vectors: issueData.unwantedVectors || false,
             other: issueData.otherComment || null
           };
           await supabase.from("Issues").insert(issueInsertData);
         }
       }

      // Clear localStorage data for this submission
      const taskTypes = ['add_material', 'measure_bin', 'move_bins', 'finished_compost'];
      taskTypes.forEach(taskType => {
        localStorage.removeItem(`task_${taskType}_${formData.submissionId}`);
      });
      localStorage.removeItem(`issue_corner_${formData.submissionId}`);
      localStorage.removeItem(`litter_${formData.submissionId}`);
      localStorage.removeItem(`additional_tasks_${formData.submissionId}`);
      localStorage.removeItem(`volunteer_form_${formData.site}`);

      setMessage("Submission successful! Your data has been saved.");
      
    } catch (error) {
      console.error("Error:", error);
      setMessage("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartNewSubmission = () => {
    router.push("/volunteer-form");
  };

  if (!formData) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-md bg-grey rounded shadow p-6">
          <h1 className="text-2xl font-bold mb-4">Error</h1>
          <p className="text-red-600">{message}</p>
          <Link href="/volunteer-form" className="text-blue-600 hover:underline">
            ← Back to Site Selection
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md bg-grey rounded shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Review & Submit</h1>
        
        {/* Form summary */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-2">Submission Summary</h2>
          <div className="bg-gray-50 p-4 rounded">
                            <p><strong>Name:</strong> {formData.firstName} {formData.lastName}</p>
                <p><strong>Email:</strong> {formData.email}</p>
            <p><strong>Site:</strong> {formData.site}</p>
            <p><strong>Task:</strong> {formData.tasks.replace('_', ' ')}</p>
          </div>
        </div>

        {/* Task data preview */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-2">Task Data</h2>
          <div className="space-y-2">
            {Object.entries(taskData).map(([taskId, data]) => (
              <div key={taskId} className="bg-gray-50 p-3 rounded">
                <p className="font-medium">{taskId.replace('_', ' ').toUpperCase()}</p>
                <pre className="text-sm text-gray-600 mt-1">
                  {JSON.stringify(data, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        </div>

        {/* Additional tasks data preview */}
        {Object.keys(additionalTasksData).length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-2">Additional Tasks</h2>
            <div className="bg-gray-50 p-3 rounded">
              <p className="font-medium">ADDITIONAL TASKS DATA</p>
              <pre className="text-sm text-gray-600 mt-1">
                {JSON.stringify(additionalTasksData, null, 2)}
              </pre>
            </div>
          </div>
        )}

                 {/* Litter data preview */}
         {Object.keys(litterData).length > 0 && (
           <div className="mb-6">
             <h2 className="text-lg font-semibold mb-2">Contamination Assessment</h2>
             <div className="bg-gray-50 p-3 rounded">
               <p className="font-medium">
                 {litterData.contamination ? "CONTAMINATION DATA" : "No contamination reported"}
               </p>
               <pre className="text-sm text-gray-600 mt-1">
                 {JSON.stringify(litterData, null, 2)}
               </pre>
             </div>
           </div>
         )}

                 {/* Issue data preview */}
         {Object.keys(issueData).length > 0 && (
           <div className="mb-6">
             <h2 className="text-lg font-semibold mb-2">Issue Data</h2>
             <div className="bg-gray-50 p-3 rounded">
               <p className="font-medium">
                 {issueData.brokenTools || issueData.holesInBin || issueData.badOdors || issueData.unwantedVectors || issueData.other 
                   ? "ISSUES" 
                   : "No issues reported"}
               </p>
               <pre className="text-sm text-gray-600 mt-1">
                 {JSON.stringify(issueData, null, 2)}
               </pre>
             </div>
           </div>
         )}

        {/* Submit button */}
        {!submissionId ? (
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full bg-green-600 text-white py-2 rounded font-semibold hover:bg-green-700 disabled:bg-gray-400 mb-2"
          >
            {isSubmitting ? "Submitting..." : "Submit All Data"}
          </button>
        ) : (
          <div className="text-center mb-4">
            <p className="text-green-600 font-semibold">✓ Submission Complete!</p>
            <p className="text-sm text-gray-600">Submission ID: {submissionId}</p>
          </div>
        )}

        {/* Start new submission button */}
        <button
          onClick={handleStartNewSubmission}
          className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700"
        >
          Start New Submission
        </button>

        {message && (
          <div className={`mt-4 text-center ${message.includes("Error") ? "text-red-600" : "text-green-600"}`}>
            {message}
          </div>
        )}
      </div>
    </main>
  );
} 