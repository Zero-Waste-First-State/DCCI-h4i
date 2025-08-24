"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FaArrowRight } from "react-icons/fa";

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
    const savedData = localStorage.getItem(`compost_form_${siteId}`);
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
      localStorage.setItem(`compost_form_${siteId}`, JSON.stringify(data));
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
      router.push(`/compost-form/task-selection/${selectedTaskOption.path}?${params.toString()}`);
    }
  };

  const clearSavedData = () => {
    localStorage.removeItem(`compost_form_${siteId}`);
    setFirstName("");
    setLastName("");
    setEmail("");
    setSelectedTask("");
    setMessage("Form data cleared. You can start a new submission.");
  };

  const isFormValid = firstName.trim() && lastName.trim() && email.trim() && selectedTask && isValidEmail(email.trim());

  return (
    <div style={{ width: "100%" }}>
      <p
        style={{
          fontSize: "32px",
          fontWeight: "bold",
          color: "#000000",
          marginBottom: "20px",
          textAlign: "center",
        }}
      >
        What are you doing today?
      </p>

      <p
        style={{
          fontSize: "24px",
          color: "#8F8F8F",
          marginBottom: "30px",
          textAlign: "center",
        }}
      >
        (Please fill out the form below)
      </p>

      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        {/* Name Fields */}
        <div style={{ marginBottom: "20px" }}>
          <label
            htmlFor="firstName"
            className="block font-bold mb-2"
            style={{
              fontFamily: "PT Sans, sans-serif",
              fontSize: "24px",
              color: "#00723B",
            }}
          >
            First Name:
          </label>
          <input
            type="text"
            id="firstName"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full px-4 py-3 text-gray-700"
            style={{
              backgroundColor: "#EEEEEE",
              border: "1px solid #ACACAC",
              borderRadius: "16px",
              fontFamily: "PT Sans, sans-serif",
              fontSize: "20px",
              color: "#8F8F8F",
            }}
            required
          />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label
            htmlFor="lastName"
            className="block font-bold mb-2"
            style={{
              fontFamily: "PT Sans, sans-serif",
              fontSize: "24px",
              color: "#00723B",
            }}
          >
            Last Name:
          </label>
          <input
            type="text"
            id="lastName"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full px-4 py-3 text-gray-700"
            style={{
              backgroundColor: "#EEEEEE",
              border: "1px solid #ACACAC",
              borderRadius: "16px",
              fontFamily: "PT Sans, sans-serif",
              fontSize: "20px",
              color: "#8F8F8F",
            }}
            required
          />
        </div>

        <div style={{ marginBottom: "30px" }}>
          <label
            htmlFor="email"
            className="block font-bold mb-2"
            style={{
              fontFamily: "PT Sans, sans-serif",
              fontSize: "24px",
              color: "#00723B",
            }}
          >
            Email Address:
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 text-gray-700"
            style={{
              backgroundColor: "#EEEEEE",
              border: "1px solid #ACACAC",
              borderRadius: "16px",
              fontFamily: "PT Sans, sans-serif",
              fontSize: "20px",
              color: "#8F8F8F",
            }}
            placeholder="example@email.com"
            required
          />
          <p
            style={{
              fontSize: "14px",
              color: "#8F8F8F",
              marginTop: "5px",
              fontFamily: "PT Sans, sans-serif",
            }}
          >
            Used to uniquely identify volunteers with similar names
          </p>
        </div>

        {/* Task Selection */}
        <div style={{ marginBottom: "30px" }}>
          <p
            style={{
              fontSize: "24px",
              fontWeight: "bold",
              color: "#000000",
              marginBottom: "15px",
              textAlign: "center",
            }}
          >
            Select a Task to Perform:
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
            {taskOptions.map((task, i) => {
              const selectedFill = selectedTask === task.id ? "#37BA58" : "#FFFFFF";
              
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => setSelectedTask(task.id)}
                  style={{
                    width: "100%",
                    height: "65px",
                    borderRadius: "26px",
                    backgroundColor: selectedFill,
                    border: "1px solid #00723B",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  <span
                    style={{
                      fontSize: "20px",
                      fontWeight: "bold",
                      color: "#000000",
                      fontFamily: "PT Sans, sans-serif",
                    }}
                  >
                    {task.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {message && (
          <div
            style={{
              marginBottom: "20px",
              textAlign: "center",
              color: message.includes("Error") ? "#FB3939" : "#37BA58",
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
        disabled={!isFormValid}
        className="flex items-center justify-center gap-4 shadow-md mb-4"
        style={{
          width: "100%",
          height: "118px",
          backgroundColor: !isFormValid ? "#E0E0E0" : "#FFFFFF",
          border: "2px solid #37BA58",
          borderRadius: "69px",
          cursor: !isFormValid ? "not-allowed" : "pointer",
          opacity: !isFormValid ? 0.6 : 1,
        }}
      >
        <span
          style={{
            fontFamily: "Lalezar, sans-serif",
            fontSize: "64px",
            color: "#37BA58",
            lineHeight: "79px",
            textAlign: "center",
          }}
        >
          NEXT
        </span>
        <FaArrowRight
          style={{
            width: "70px",
            height: "65px",
            color: "#37BA58",
          }}
        />
      </button>

      {/* Clear saved data button */}
      <button
        type="button"
        onClick={clearSavedData}
        style={{
          width: "100%",
          height: "60px",
          backgroundColor: "#8F8F8F",
          border: "2px solid #ACACAC",
          borderRadius: "30px",
          color: "#FFFFFF",
          fontFamily: "PT Sans, sans-serif",
          fontSize: "20px",
          fontWeight: "bold",
          cursor: "pointer",
        }}
      >
        Clear Saved Data
      </button>
    </div>
  );
}