"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

    // Step 1: Initial question about litter presence
    if (litterData.hasLitter === null) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4">
                <div className="max-w-2xl mx-auto">
                    <Card className="shadow-lg">
                        <CardHeader>
                            <CardTitle className="text-2xl font-bold text-center text-green-800">
                                Litter Assessment
                            </CardTitle>
                            <CardDescription className="text-center text-gray-600">
                                Let&apos;s start by checking for any litter or contamination
                            </CardDescription>
                        </CardHeader>
                        
                        <CardContent className="space-y-6">
                            <div className="text-center space-y-4">
                                <h3 className="text-lg font-semibold text-gray-800">
                                    Did you observe any litter or contamination in the composting area?
                                </h3>
                                
                                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                    <Button
                                        onClick={() => handleInitialResponse(true)}
                                        className="px-8 py-3 bg-green-600 hover:bg-green-700 text-lg"
                                    >
                                        Yes, I found litter
                                    </Button>
                                    
                                    <Button
                                        onClick={() => handleInitialResponse(false)}
                                        variant="outline"
                                        className="px-8 py-3 text-lg"
                                    >
                                        No, no litter found
                                    </Button>
                                </div>
                            </div>

                            <div className="flex justify-center pt-6">
                                <Button
                                    variant="outline"
                                    onClick={handleBack}
                                    className="px-6"
                                >
                                    ← Back
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    // Step 2: Detailed litter form (only shown if hasLitter is true)
    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4">
            <div className="max-w-2xl mx-auto">
                <Card className="shadow-lg">
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold text-center text-green-800">
                            Litter Details
                        </CardTitle>
                        <CardDescription className="text-center text-gray-600">
                            Please provide details about the litter found
                        </CardDescription>
                    </CardHeader>
                    
                    <CardContent className="space-y-6">
                        {message && (
                            <div className="p-3 bg-red-100 border border-red-300 rounded-md">
                                <p className="text-red-700 text-sm">{message}</p>
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h3 className="text-lg font-semibold text-gray-800">
                                    Where was the litter found?
                                </h3>
                                
                                <div className="space-y-3">
                                    <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                                        <Checkbox
                                            id="presentInSite"
                                            checked={litterData.presentInSite}
                                            onCheckedChange={(checked) => 
                                                handleCheckboxChange("presentInSite", checked as boolean)
                                            }
                                        />
                                        <Label 
                                            htmlFor="presentInSite" 
                                            className="text-base font-medium cursor-pointer flex-1"
                                        >
                                            Litter present in the composting site
                                        </Label>
                                    </div>

                                    <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                                        <Checkbox
                                            id="presentInCompost"
                                            checked={litterData.presentInCompost}
                                            onCheckedChange={(checked) => 
                                                handleCheckboxChange("presentInCompost", checked as boolean)
                                            }
                                        />
                                        <Label 
                                            htmlFor="presentInCompost" 
                                            className="text-base font-medium cursor-pointer flex-1"
                                        >
                                            Litter present in the compost material
                                        </Label>
                                    </div>
                                </div>
                            </div>

                            {(litterData.presentInSite || litterData.presentInCompost) && (
                                <div className="space-y-3">
                                    <Label htmlFor="explanation" className="text-base font-semibold text-gray-800">
                                        Details about the litter found
                                    </Label>
                                    <Input
                                        id="explanation"
                                        type="text"
                                        placeholder="Please describe the type and amount of litter found..."
                                        value={litterData.explanation}
                                        onChange={(e) => handleExplanationChange(e.target.value)}
                                        className="min-h-[80px] resize-none"
                                    />
                                    <p className="text-sm text-gray-600">
                                        Include details such as type of litter, approximate amount, and location
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-between pt-6">
                            <Button
                                variant="outline"
                                onClick={() => setLitterData(prev => ({ ...prev, hasLitter: null }))}
                                className="px-6"
                            >
                                ← Back
                            </Button>
                            
                            <Button
                                onClick={handleSubmit}
                                className="px-6 bg-green-600 hover:bg-green-700"
                            >
                                Continue to Issue Corner →
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}