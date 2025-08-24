"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";

interface LitterPageProps {
  searchParams: URLSearchParams;
}

interface LitterData {
    contamination: boolean | null; // null = not answered yet
    bin1Contam: boolean;
    bin2Contam: boolean;
    bin3Contam: boolean;
    bin4Contam: boolean;
    plasticTrash: boolean;
    foodStickers: boolean;
    prohibitedOr: boolean;
    otherTrash: boolean;
    otherTrashText: string;
    contaminationRemoved: boolean | null; // null = not answered yet
}

export default function LitterPage({ searchParams }: LitterPageProps) {
    const [formData, setFormData] = useState<FormData | null>(null);
    const [litterData, setLitterData] = useState<LitterData>({
        contamination: null,
        bin1Contam: false,
        bin2Contam: false,
        bin3Contam: false,
        bin4Contam: false,
        plasticTrash: false,
        foodStickers: false,
        prohibitedOr: false,
        otherTrash: false,
        otherTrashText: "",
        contaminationRemoved: null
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

        // Check if user is coming from issue corner (wanting to correct contamination assessment)
        const referrer = document.referrer;
        const isComingFromIssueCorner = referrer.includes('/issue-corner');
        
        // Load saved litter data from localStorage
        const savedLitterData = localStorage.getItem(`litter_${data.submissionId}`);
        if (savedLitterData) {
            try {
                const loadedData = JSON.parse(savedLitterData);
                console.log("Loaded saved litter data:", loadedData);
                
                // If coming from issue corner, always start with initial question
                if (isComingFromIssueCorner) {
                    setLitterData(prev => ({ 
                        ...prev, 
                        ...loadedData,
                        contamination: null // Reset to initial question
                    }));
                } else {
                    setLitterData(prev => ({ ...prev, ...loadedData }));
                }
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

    const handleInitialResponse = (contamination: boolean) => {
        setLitterData(prev => ({ ...prev, contamination }));
        
        if (!contamination) {
            // If no contamination, skip directly to issue corner
            router.push(`/compost-form/issue-corner?${searchParams.toString()}`);
        }
    };

    const handleSubmit = () => {
        // Validate that at least one bin is selected
        const hasBinSelection = litterData.bin1Contam || litterData.bin2Contam || litterData.bin3Contam || litterData.bin4Contam;

        if (!hasBinSelection) {
            setMessage("Please select at least one bin that had contamination");
            return;
        }

        // Validate that at least one contamination type is selected
        const hasContaminationType = litterData.plasticTrash || litterData.foodStickers || litterData.prohibitedOr || litterData.otherTrash;

        if (!hasContaminationType) {
            setMessage("Please select at least one type of contamination observed");
            return;
        }

        // Validate that contamination removal question is answered
        if (litterData.contaminationRemoved === null) {
            setMessage("Please indicate whether you removed and disposed of the contamination");
            return;
        }

        // Validate that if "Other trash" is selected, text is provided
        if (litterData.otherTrash && !litterData.otherTrashText.trim()) {
            setMessage("Please describe the other contamination type");
            return;
        }

        setMessage("");
        // Navigate to issue corner
        router.push(`/compost-form/issue-corner?${searchParams.toString()}`);
    };

    const handleBack = () => {
        if (!formData) return;
        
        // If we're on the detailed form (contamination is true), go back to the initial question
        if (litterData.contamination === true) {
            setLitterData(prev => ({ ...prev, contamination: null }));
            return;
        }
        
        // If we're on the initial question, go back to additional tasks page
        router.push(`/compost-form/additional-tasks?${searchParams.toString()}`);
    };

    const updateLitterData = (field: keyof LitterData, value: boolean | string) => {
        console.log(`Updating ${field} to: ${value}`);
        setLitterData(prev => ({ ...prev, [field]: value }));
    };

    const handleCheckboxChange = (field: keyof LitterData, checked: boolean) => {
        updateLitterData(field, checked);
    };
    


    if (!formData) {
        return (
            <div className="w-full max-w-md bg-grey rounded shadow p-6">
                <h1 className="text-2xl font-bold mb-4">Error</h1>
                <p className="text-red-600">{message}</p>
            </div>
        );
    }

    // Step 1: Initial question about contamination presence
    if (litterData.contamination === null) {
        return (
            <div className="w-full max-w-md bg-grey rounded shadow p-6">
                <h1 className="text-2xl font-bold mb-4">Contamination Assessment</h1>
                
                {/* Progress indicator */}
                <div className="mb-4">
                    <p className="text-sm text-gray-600">
                        {formData.firstName} {formData.lastName} - Site {formData.site}
                    </p>
                    <p className="text-sm text-gray-600">
                        Email: {formData.email}
                    </p>
                    <p className="text-sm text-gray-600">
                        Task: Contamination Assessment
                    </p>
                </div>

                <div className="mb-6">
                    <p className="mb-4 font-medium">
                        Did you observe contamination in the bins today?
                    </p>
                    
                    <div className="space-y-3">
                        <button
                            type="button"
                            onClick={() => handleInitialResponse(true)}
                            className="w-full bg-green-600 text-white py-2 rounded font-semibold hover:bg-green-700"
                        >
                            Yes, I found contamination
                        </button>
                        
                        <button
                            type="button"
                            onClick={() => handleInitialResponse(false)}
                            className="w-full bg-gray-500 text-white py-2 rounded font-semibold hover:bg-gray-600"
                        >
                            No, no contamination found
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

    // Step 2: Detailed contamination form (only shown if contamination is true)
    return (
        <div className="w-full max-w-md bg-grey rounded shadow p-6">
            <h1 className="text-2xl font-bold mb-4">Contamination Details</h1>
            
            {/* Progress indicator */}
            <div className="mb-4">
                <p className="text-sm text-gray-600">
                    {formData.firstName} {formData.lastName} - Site {formData.site}
                </p>
                <p className="text-sm text-gray-600">
                    Email: {formData.email}
                </p>
                <p className="text-sm text-gray-600">
                    Task: Contamination Assessment
                </p>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
                <div className="mb-6">
                    <h2 className="text-lg font-semibold mb-4">Which bins had contamination?</h2>
                    
                    <div className="space-y-3">
                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={litterData.bin1Contam}
                                onChange={(e) => handleCheckboxChange('bin1Contam', e.target.checked)}
                                className="mr-3"
                            />
                            Bin 1
                        </label>

                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={litterData.bin2Contam}
                                onChange={(e) => handleCheckboxChange('bin2Contam', e.target.checked)}
                                className="mr-3"
                            />
                            Bin 2
                        </label>

                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={litterData.bin3Contam}
                                onChange={(e) => handleCheckboxChange('bin3Contam', e.target.checked)}
                                className="mr-3"
                            />
                            Bin 3
                        </label>

                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={litterData.bin4Contam}
                                onChange={(e) => handleCheckboxChange('bin4Contam', e.target.checked)}
                                className="mr-3"
                            />
                            Bin 4
                        </label>
                    </div>
                </div>

                <div className="mb-6">
                    <h2 className="text-lg font-semibold mb-4">What type of contamination was observed?</h2>
                    
                    <div className="space-y-3">
                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={litterData.plasticTrash}
                                onChange={(e) => handleCheckboxChange('plasticTrash', e.target.checked)}
                                className="mr-3"
                            />
                            Plastic trash
                        </label>

                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={litterData.foodStickers}
                                onChange={(e) => handleCheckboxChange('foodStickers', e.target.checked)}
                                className="mr-3"
                            />
                            Food stickers
                        </label>

                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={litterData.prohibitedOr}
                                onChange={(e) => handleCheckboxChange('prohibitedOr', e.target.checked)}
                                className="mr-3"
                            />
                            Prohibited organics (meat, bones, dairy, etc.)
                        </label>

                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={litterData.otherTrash}
                                onChange={(e) => handleCheckboxChange('otherTrash', e.target.checked)}
                                className="mr-3"
                            />
                            Other trash
                        </label>

                        {litterData.otherTrash && (
                            <div className="ml-6 mt-2">
                                <textarea
                                    value={litterData.otherTrashText}
                                    onChange={(e) => updateLitterData('otherTrashText', e.target.value)}
                                    placeholder="Please describe the other contamination..."
                                    className="w-full border rounded px-3 py-2 text-sm"
                                    rows={2}
                                />
                            </div>
                        )}
                    </div>
                </div>

                <div className="mb-6">
                    <h2 className="text-lg font-semibold mb-4">Did you remove and dispose of the contamination?</h2>
                    
                    <div className="space-y-3">
                        <label className="flex items-center">
                            <input
                                type="radio"
                                name="contaminationRemoved"
                                checked={litterData.contaminationRemoved === true}
                                onChange={() => updateLitterData('contaminationRemoved', true)}
                                className="mr-3"
                            />
                            Yes
                        </label>

                        <label className="flex items-center">
                            <input
                                type="radio"
                                name="contaminationRemoved"
                                checked={litterData.contaminationRemoved === false}
                                onChange={() => updateLitterData('contaminationRemoved', false)}
                                className="mr-3"
                            />
                            No
                        </label>
                    </div>
                </div>

                {/* Navigation buttons */}
                <div className="flex space-x-2">
                    <button
                        type="button"
                        onClick={() => setLitterData(prev => ({ ...prev, contamination: null }))}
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