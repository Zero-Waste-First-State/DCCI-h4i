"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";

interface LitterPageProps {
  searchParams: URLSearchParams;
}

interface LitterData {
    hasLitter: boolean | null; // null = not answered yet
    presentInSite: boolean;
    presentInCompost: boolean;
    explanation: string;
}

export default function LitterPage({ searchParams }: LitterPageProps) {
    const [formData, setFormData] = useState<FormData | null>(null);
    const [litterData, setLitterData] = useState<LitterData>({
        hasLitter: null,
        presentInSite: false,
        presentInCompost: false,
        explanation: ""
    });
    const [message, setMessage] = useState("");
    const router = useRouter();

    useEffect(() => {
        console.log("Litter Page mounted, searchParams:", searchParams.toString());
        const data = parseFormDataFromURL(searchParams);
        if (!data) {
            setMessage("Error: Missing form data. Please start over.");
            return;
        }
        console.log("Parsed form data:", data);
        setFormData(data);

        // Load saved litter data from localStorage
        const savedLitterData = localStorage.getItem(`litter_${data.submissionId}`);
        if (savedLitterData) {
            try {
                const loadedData = JSON.parse(savedLitterData);
                console.log("Loaded saved litter data:", loadedData);
                setLitterData(prev => ({ ...prev, ...loadedData }));
            } catch (error) {
                console.error("Error loading saved litter data:", error);
            }
        }
    }, [searchParams]);

    useEffect(() => {
        if (formData) {
            console.log("Saving litter data to localStorage:", litterData);
            localStorage.setItem(`litter_${formData.submissionId}`, JSON.stringify(litterData));
        }
    }, [formData, litterData]);

    const handleInitialResponse = (hasLitter: boolean) => {
        setLitterData(prev => ({ ...prev, hasLitter }));
        
        if (!hasLitter) {
            // If no litter, skip directly to issue corner
            router.push(`/volunteer-form/issue-corner?${searchParams.toString()}`);
        }
    };

    const handleSubmit = () => {
        // Validate that at least one option is selected
        const hasSelection = litterData.presentInSite || litterData.presentInCompost;

        if (!hasSelection) {
            setMessage("Please select at least one option");
            return;
        }

        if ((litterData.presentInSite && !litterData.explanation.trim()) || (litterData.presentInCompost && !litterData.explanation.trim())) {
            setMessage("Please provide details for the selected option");
            return;
        }

        setMessage("");
        // Navigate to issue corner
        router.push(`/volunteer-form/issue-corner?${searchParams.toString()}`);
    };

    const handleBack = () => {
        if (!formData) return;
        // Go back to the previous task
        const params = new URLSearchParams({
            site: formData.site.toString(),
            firstName: formData.firstName,
            lastName: formData.lastName,
            tasks: formData.tasks,
            submissionId: formData.submissionId
        });
        
        // Navigate back to the task that was just completed
        const taskPathMap: Record<string, string> = {
            'litter': 'litter',
            'litter_bin': 'litter-bin',
            'litter_compost': 'litter-compost',
            'litter_site': 'litter-site',
            'litter_other': 'litter-other'
        };
        
        const taskPath = taskPathMap[formData.tasks];
        if (taskPath) {
            router.push(`/volunteer-form/task-selection/${taskPath}?${params.toString()}`);
        } else {
            router.push(`/volunteer-form/task-selection?${params.toString()}`);
        }
    };

    const updateLitterData = (field: keyof LitterData, value: boolean | string) => {
        console.log(`Updating ${field} to: ${value}`);
        setLitterData(prev => ({ ...prev, [field]: value }));
    };

    const handleCheckboxChange = (field: keyof LitterData, checked: boolean) => {
        updateLitterData(field, checked);
    };

    const handleExplanationChange = (value: string) => {
        updateLitterData("explanation", value);
    };

    if (!formData) {
        return (
            <div className="w-full max-w-md bg-grey rounded shadow p-6">
                <h1 className="text-2xl font-bold mb-4">Error</h1>
                <p className="text-red-600">{message}</p>
            </div>
        );
    }

    // Step 1: Initial question about litter presence
    if (litterData.hasLitter === null) {
        return (
            <div className="w-full max-w-md bg-grey rounded shadow p-6">
                <h1 className="text-2xl font-bold mb-4">Litter Assessment</h1>
                
                {/* Progress indicator */}
                <div className="mb-4">
                    <p className="text-sm text-gray-600">
                        {formData.firstName} {formData.lastName} - Site {formData.site}
                    </p>
                    <p className="text-sm text-gray-600">
                        Email: {formData.email}
                    </p>
                    <p className="text-sm text-gray-600">
                        Task: Litter Assessment
                    </p>
                </div>

                <div className="mb-6">
                    <p className="mb-4 font-medium">
                        Did you observe any litter or contamination in the composting area?
                    </p>
                    
                    <div className="space-y-3">
                        <button
                            type="button"
                            onClick={() => handleInitialResponse(true)}
                            className="w-full bg-green-600 text-white py-2 rounded font-semibold hover:bg-green-700"
                        >
                            Yes, I found litter
                        </button>
                        
                        <button
                            type="button"
                            onClick={() => handleInitialResponse(false)}
                            className="w-full bg-gray-500 text-white py-2 rounded font-semibold hover:bg-gray-600"
                        >
                            No, no litter found
                        </button>
                    </div>
                </div>

                <div className="flex space-x-2">
                    <button
                        type="button"
                        onClick={handleBack}
                        className="flex-1 bg-gray-500 text-white py-2 rounded font-semibold hover:bg-gray-600"
                    >
                        Back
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

    // Step 2: Detailed litter form (only shown if hasLitter is true)
    return (
        <div className="w-full max-w-md bg-grey rounded shadow p-6">
            <h1 className="text-2xl font-bold mb-4">Litter Details</h1>
            
            {/* Progress indicator */}
            <div className="mb-4">
                <p className="text-sm text-gray-600">
                    {formData.firstName} {formData.lastName} - Site {formData.site}
                </p>
                <p className="text-sm text-gray-600">
                    Email: {formData.email}
                </p>
                <p className="text-sm text-gray-600">
                    Task: Litter Assessment
                </p>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
                <div className="mb-6">
                    <h2 className="text-lg font-semibold mb-4">Where was the litter found?</h2>
                    
                    <div className="space-y-3">
                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={litterData.presentInSite}
                                onChange={(e) => handleCheckboxChange('presentInSite', e.target.checked)}
                                className="mr-3"
                            />
                            Litter present in the composting site
                        </label>

                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={litterData.presentInCompost}
                                onChange={(e) => handleCheckboxChange('presentInCompost', e.target.checked)}
                                className="mr-3"
                            />
                            Litter present in the compost material
                        </label>
                    </div>
                </div>

                {(litterData.presentInSite || litterData.presentInCompost) && (
                    <div className="mb-6">
                        <label className="block mb-1 font-medium" htmlFor="explanation">
                            Details about the litter found
                        </label>
                        <textarea
                            id="explanation"
                            value={litterData.explanation}
                            onChange={(e) => handleExplanationChange(e.target.value)}
                            className="w-full border rounded px-3 py-2"
                            rows={3}
                            placeholder="Please describe the type and amount of litter found..."
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Include details such as type of litter, approximate amount, and location
                        </p>
                    </div>
                )}

                {/* Navigation buttons */}
                <div className="flex space-x-2">
                    <button
                        type="button"
                        onClick={() => setLitterData(prev => ({ ...prev, hasLitter: null }))}
                        className="flex-1 bg-gray-500 text-white py-2 rounded font-semibold hover:bg-gray-600"
                    >
                        Back
                    </button>
                    <button
                        type="submit"
                        className="flex-1 bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700"
                    >
                        Continue to Issue Corner
                    </button>
                </div>
            </form>

            {message && (
                <div className="mt-4 text-center text-red-600">
                    {message}
                </div>
            )}
        </div>
    );
}