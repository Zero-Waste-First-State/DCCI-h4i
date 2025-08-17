"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface TaskSelectionProps {
  siteId: number;
}

export default function TaskSelection({ siteId }: TaskSelectionProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedTask, setSelectedTask] = useState<string>("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  // Load saved data from localStorage on component mount
  useEffect(() => {
    const savedData = localStorage.getItem(`volunteer_form_${siteId}`);
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        setFirstName(data.firstName || "");
        setLastName(data.lastName || "");
        setEmail(data.email || "");
        setSelectedTask(data.selectedTask || "");
      } catch (error) {
        console.error("Error loading saved data:", error);
      }
    }
  }, [siteId]);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    if (firstName || lastName || email || selectedTask) {
      const data = {
        firstName,
        lastName,
        email,
        selectedTask,
        siteId,
        timestamp: new Date().toISOString()
      };
      localStorage.setItem(`volunteer_form_${siteId}`, JSON.stringify(data));
    }
  }, [firstName, lastName, email, selectedTask, siteId]);

  // Email validation function
  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const taskOptions = [
    { id: "add_material", label: "Add Material to Bin", path: "adding-material" },
    { id: "measure_bin", label: "Measure Bin", path: "measuring-bin" },
    { id: "move_bins", label: "Move Bins", path: "moving-bins" },
    { id: "finished_compost", label: "Finished Compost", path: "finished-compost" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!firstName.trim() || !lastName.trim()) {
      setMessage("Please enter both first and last name");
      return;
    }

    if (!email.trim()) {
      setMessage("Please enter your email address");
      return;
    }

    if (!isValidEmail(email.trim())) {
      setMessage("Please enter a valid email address");
      return;
    }

    if (!selectedTask) {
      setMessage("Please select a task");
      return;
    }

    // Create URL parameters with all form data
    const params = new URLSearchParams({
      site: siteId.toString(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      tasks: selectedTask, // Single task instead of array
      submissionId: `temp_${Date.now()}` // Temporary ID for this session
    });

    // Navigate to the selected task
    const selectedTaskOption = taskOptions.find(task => task.id === selectedTask);
    if (selectedTaskOption) {
      router.push(`/volunteer-form/task-selection/${selectedTaskOption.path}?${params.toString()}`);
    }
  };

  const clearSavedData = () => {
    localStorage.removeItem(`volunteer_form_${siteId}`);
    setFirstName("");
    setLastName("");
    setEmail("");
    setSelectedTask("");
    setMessage("Form data cleared. You can start a new submission.");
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

        <div className="mb-4">
          <label className="block mb-1 font-medium" htmlFor="email">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="example@email.com"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Used to uniquely identify volunteers with similar names
          </p>
        </div>

        {/* Task Selection - Radio Buttons */}
        <div className="mb-6">
          <label className="block mb-2 font-medium">
            Select a Task to Perform:
          </label>
          <div className="space-y-2">
            {taskOptions.map((task) => (
              <label key={task.id} className="flex items-center">
                <input
                  type="radio"
                  name="task"
                  value={task.id}
                  checked={selectedTask === task.id}
                  onChange={(e) => setSelectedTask(e.target.value)}
                  className="mr-2"
                />
                {task.label}
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700 mb-2"
        >
          Start Task
        </button>
      </form>

      {/* Clear saved data button */}
      <button
        type="button"
        onClick={clearSavedData}
        className="w-full bg-gray-500 text-white py-2 rounded font-semibold hover:bg-gray-600"
      >
        Clear Saved Data
      </button>

      {message && (
        <div className={`mt-4 text-center ${message.includes("Error") ? "text-red-600" : "text-green-600"}`}>
          {message}
        </div>
      )}
    </div>
  );
} 