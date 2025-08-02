"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface TaskSelectionProps {
  siteId: number;
}

export default function TaskSelection({ siteId }: TaskSelectionProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const taskOptions = [
    { id: "add_material", label: "Add Material to Bin" },
    { id: "measure_bin", label: "Measure Bin" },
    { id: "move_bins", label: "Move Bins" },
    { id: "finished_compost", label: "Finished Compost" },
  ];

  const handleTaskToggle = (taskId: string) => {
    setSelectedTasks(prev => 
      prev.includes(taskId) 
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!firstName.trim() || !lastName.trim()) {
      setMessage("Please enter both first and last name");
      return;
    }

    if (selectedTasks.length === 0) {
      setMessage("Please select at least one task");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      const supabase = createClient();

      // Create Form Submission record
      const { data, error } = await supabase
        .from("Form Submission")
        .insert({
          timestamp: new Date().toISOString(),
          first_name: firstName,
          last_name: lastName,
          site_id: siteId
        })
        .select()
        .single();

      if (error) {
        console.error("Error creating submission:", error);
        setMessage("Error creating submission: " + error.message);
        return;
      }

      console.log("Form submission created:", data);
      setMessage("Form submitted successfully! Submission ID: " + data.submission_id);
      
      // For now, just show success message
      // Later you can redirect to specific task forms based on selectedTasks
      
    } catch (error) {
      console.error("Error:", error);
      setMessage("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-grey rounded shadow p-6">
      <h1 className="text-2xl font-bold mb-4">Task Selection</h1>
      
      <form onSubmit={handleSubmit}>
        {/* Name Fields */}
        <div className="mb-4">
          <label className="block mb-1 font-medium" htmlFor="firstName">
            First Name
          </label>
          <input
            type="text"
            id="firstName"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block mb-1 font-medium" htmlFor="lastName">
            Last Name
          </label>
          <input
            type="text"
            id="lastName"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        {/* Task Selection */}
        <div className="mb-6">
          <label className="block mb-2 font-medium">
            Select Tasks to Perform:
          </label>
          <div className="space-y-2">
            {taskOptions.map((task) => (
              <label key={task.id} className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedTasks.includes(task.id)}
                  onChange={() => handleTaskToggle(task.id)}
                  className="mr-2"
                />
                {task.label}
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700 disabled:bg-gray-400"
        >
          {isSubmitting ? "Submitting..." : "Submit Form"}
        </button>
      </form>

      {message && (
        <div className={`mt-4 text-center ${message.includes("Error") ? "text-red-600" : "text-green-600"}`}>
          {message}
        </div>
      )}
    </div>
  );
} 