"use client";
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";
import { sendAlertEmails } from "@/lib/email";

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



export default function SubmitPage() {
  const searchParams = useSearchParams();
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

      // Send email alerts for contamination and issues
      const hasContamination = litterData.contamination === true;
      const hasIssues = issueData.brokenTools || issueData.holesInBin || issueData.badOdors || issueData.unwantedVectors || issueData.other;
      
      if (hasContamination || hasIssues) {
        try {
          // Get site name for the email
          const { data: siteData } = await supabase
            .from("Site")
            .select("site_name")
            .eq("site_id", formData.site)
            .single();
          
          const siteName = siteData?.site_name || `Site ${formData.site}`;
          
          // Prepare contamination details
          let contaminationDetails = "";
          if (hasContamination) {
            const contaminatedBins = [];
            if (litterData.bin1Contam) contaminatedBins.push("Bin 1");
            if (litterData.bin2Contam) contaminatedBins.push("Bin 2");
            if (litterData.bin3Contam) contaminatedBins.push("Bin 3");
            if (litterData.bin4Contam) contaminatedBins.push("Bin 4");
            
            const contaminationTypes = [];
            if (litterData.plasticTrash) contaminationTypes.push("Plastic trash");
            if (litterData.foodStickers) contaminationTypes.push("Food stickers");
            if (litterData.prohibitedOr) contaminationTypes.push("Prohibited organics");
            if (litterData.otherTrash) contaminationTypes.push(`Other: ${litterData.otherTrashText}`);
            
            contaminationDetails = `Bins affected: ${contaminatedBins.join(", ")}. Types: ${contaminationTypes.join(", ")}. Contamination removed: ${litterData.contaminationRemoved ? "Yes" : "No"}.`;
          }
          
          // Prepare issue details
          let issueDetails = "";
          if (hasIssues) {
            const issues = [];
            if (issueData.brokenTools) issues.push("Broken tools");
            if (issueData.holesInBin) issues.push("Holes in bin");
            if (issueData.badOdors) issues.push("Bad odors");
            if (issueData.unwantedVectors) issues.push("Unwanted vectors (fruit flies, mice, etc.)");
            if (issueData.other) issues.push(`Other: ${issueData.otherComment}`);
            
            issueDetails = issues.join(", ");
          }
          
          // Send alert emails
          const alertFormData = {
            siteName,
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            hasContamination,
            hasIssue: hasIssues,
            contaminationDetails,
            issueDetails
          };
          
          const alertResults = await sendAlertEmails(alertFormData);
          console.log("Email alert results:", alertResults);
          
        } catch (emailError) {
          console.error("Error sending email alerts:", emailError);
          // Don't fail the submission if email fails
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
      localStorage.removeItem(`compost_form_${formData.site}`);

      setMessage("Submission successful! Your data has been saved.");
      
    } catch (error) {
      console.error("Error:", error);
      setMessage("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartNewSubmission = () => {
    router.push("/compost-form");
  };

  const renderTaskData = (taskId: string, taskData: TaskData) => {
    switch (taskId) {
      case 'measure_bin':
        return (
          <div className="text-sm text-gray-800 space-y-1">
            <p><strong>Bin Type:</strong> {taskData.binType || 'Not specified'}</p>
            {taskData.tempLeft && <p><strong>Left Temperature:</strong> {taskData.tempLeft}°F</p>}
            {taskData.tempMiddle && <p><strong>Middle Temperature:</strong> {taskData.tempMiddle}°F</p>}
            {taskData.tempRight && <p><strong>Right Temperature:</strong> {taskData.tempRight}°F</p>}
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
            <div className="text-sm text-gray-800 space-y-1">
              <p><strong>Bin Type:</strong> Browns Bins</p>
              {taskData.brownsBinAGallons && <p><strong>Bin A Browns:</strong> {taskData.brownsBinAGallons} gallons</p>}
              {taskData.brownsBinBGallons && <p><strong>Bin B Browns:</strong> {taskData.brownsBinBGallons} gallons</p>}
              {taskData.binARedLine && <p><strong>Bin A Red Line:</strong> Yes</p>}
              {taskData.binBRedLine && <p><strong>Bin B Red Line:</strong> Yes</p>}
            </div>
          );
        } else {
          return (
            <div className="text-sm text-gray-800 space-y-1">
              <p><strong>Bin Type:</strong> {taskData.binType || 'Not specified'}</p>
              {taskData.greensPounds && <p><strong>Greens:</strong> {taskData.greensPounds} pounds</p>}
              {taskData.greensGallons && <p><strong>Greens:</strong> {taskData.greensGallons} gallons</p>}
              {taskData.brownsGallons && <p><strong>Browns:</strong> {taskData.brownsGallons} gallons</p>}
              {taskData.redLine && <p><strong>Red Line:</strong> Yes</p>}
            </div>
          );
        }

      case 'move_bins':
        return (
          <div className="text-sm text-gray-800 space-y-1">
            {taskData.moveBin1Bin2 && <p><strong>Moved:</strong> Bin 1 → Bin 2</p>}
            {taskData.moveBin2Bin3 && <p><strong>Moved:</strong> Bin 2 → Bin 3</p>}
            {taskData.moveBin3Bin4 && <p><strong>Moved:</strong> Bin 3 → Bin 4</p>}
            {taskData.moveBin4SteelBins && <p><strong>Moved:</strong> Bin 4 → Steel Bins</p>}
            {taskData.gallonsTaken && <p><strong>Compost Taken:</strong> {taskData.gallonsTaken} gallons</p>}
          </div>
        );

      case 'finished_compost':
        return (
          <div className="text-sm text-gray-800 space-y-1">
            {taskData.gallonsTaken && <p><strong>Compost Taken:</strong> {taskData.gallonsTaken} gallons</p>}
          </div>
        );

      default:
        return (
          <div className="text-sm text-gray-800">
            <pre>{JSON.stringify(taskData, null, 2)}</pre>
          </div>
        );
    }
  };

  if (!formData) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-md bg-grey rounded shadow p-6">
          <h1 className="text-2xl font-bold mb-4">Error</h1>
          <p className="text-red-600">{message}</p>
                                           <Link href="/compost-form" className="text-blue-600 hover:underline">
              ← Back to Compost Records Form
            </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md bg-grey rounded shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Review & Submit Compost Records</h1>
        
        {/* Form summary */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-2">Submission Summary</h2>
          <div className="bg-blue-600 p-4 rounded">
                            <p><strong>Name:</strong> {formData.firstName} {formData.lastName}</p>
                <p><strong>Email:</strong> {formData.email}</p>
            <p><strong>Site:</strong> {formData.site}</p>
          </div>
        </div>

        {/* Task data preview */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-2">Task Data</h2>
          <div className="space-y-2">
            {Object.entries(taskData).map(([taskId, data]) => (
              <div key={taskId} className="bg-green-600 p-3 rounded">
                <p className="font-medium mb-2">{taskId.replace('_', ' ').toUpperCase()}</p>
                {Array.isArray(data) ? (
                  <div className="space-y-2">
                    {data.map((task, index) => (
                      <div key={index} className="border-l-2 border-blue-500 pl-3">
                        <p className="text-sm font-medium text-gray-700 mb-1">Instance {index + 1}:</p>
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



                 {/* Litter data preview */}
         {Object.keys(litterData).length > 0 && (
           <div className="mb-6">
             <h2 className="text-lg font-semibold mb-2">Contamination Assessment</h2>
             <div className="bg-orange-600 p-3 rounded">
               <p className="font-medium mb-2">
                 {litterData.contamination ? "Contamination Found" : "No contamination reported"}
               </p>
               {litterData.contamination && (
                 <div className="text-sm text-gray-800 space-y-1">
                   {/* Bins with contamination */}
                   <div>
                     <strong>Bins with contamination:</strong>
                     <div className="ml-4 mt-1">
                       {litterData.bin1Contam && <p>• Bin 1</p>}
                       {litterData.bin2Contam && <p>• Bin 2</p>}
                       {litterData.bin3Contam && <p>• Bin 3</p>}
                       {litterData.bin4Contam && <p>• Bin 4</p>}
                     </div>
                   </div>
                   
                   {/* Contamination types */}
                   <div>
                     <strong>Types of contamination:</strong>
                     <div className="ml-4 mt-1">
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
           <div className="mb-6">
             <h2 className="text-lg font-semibold mb-2">Site Issues</h2>
             <div className="bg-red-500 p-3 rounded">
               <p className="font-medium mb-2">
                 {issueData.brokenTools || issueData.holesInBin || issueData.badOdors || issueData.unwantedVectors || issueData.other 
                   ? "Issues Reported" 
                   : "No issues reported"}
               </p>
               {(issueData.brokenTools || issueData.holesInBin || issueData.badOdors || issueData.unwantedVectors || issueData.other) && (
                 <div className="text-sm text-gray-800 space-y-1">
                   <div>
                     <strong>Issues observed:</strong>
                     <div className="ml-4 mt-1">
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

        {/* Navigation buttons */}
        <div className="flex space-x-2 mb-4">
          <button
            onClick={() => router.push(`/compost-form/issue-corner?${searchParams.toString()}`)}
            className="flex-1 bg-gray-500 text-white py-2 rounded font-semibold hover:bg-gray-600"
          >
            Back to Issue Corner
          </button>
        </div>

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
          Start New Compost Record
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