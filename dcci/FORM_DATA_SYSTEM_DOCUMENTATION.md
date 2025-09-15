# Volunteer Form Data System Documentation

## Overview

This document explains the architecture and implementation of the volunteer form data system in the DCCI application. The system manages multi-step form data collection for various composting tasks while maintaining data persistence across page navigation.

## Architecture Overview

The application uses a **hybrid storage approach** combining URL parameters and localStorage to maintain form data throughout the user journey:

### Storage Strategy

1. **URL Parameters (Primary Navigation)**
   - **Purpose**: Maintains core form data across page navigation
   - **Data**: `site`, `firstName`, `lastName`, `tasks`, `submissionId`
   - **Persistence**: Survives page refreshes and browser navigation
   - **Usage**: Passed through Next.js `searchParams`

2. **localStorage (Task-Specific Data)**
   - **Purpose**: Stores detailed task-specific form data
   - **Keys**: 
     - `volunteer_form_${siteId}` - Basic volunteer info
     - `task_${taskType}_${submissionId}` - Task-specific data
   - **Persistence**: Survives page refreshes, cleared on submission

## Data Flow

```
1. Site Selection → 2. Task Selection → 3. Task Form → 4. Submit
     ↓                    ↓                ↓           ↓
URL: site=1        URL: +name/task    URL: +taskData  Database
localStorage: -    localStorage: +    localStorage: + localStorage: +
```

### Step-by-Step Flow

1. **Site Selection** (`/volunteer-form`)
   - User selects a composting site
   - Data passed via URL to task selection

2. **Task Selection** (`/volunteer-form/task-selection`)
   - User enters name and selects task
   - Basic info saved to localStorage
   - All data passed via URL to specific task

3. **Task Form** (`/volunteer-form/task-selection/{task}`)
   - Receives core data via URL
   - Loads/saves task-specific data to localStorage
   - Validates and collects task-specific information

4. **Submit** (`/volunteer-form/submit`)
   - Combines URL data and localStorage data
   - Saves to database
   - Clears localStorage

## Core Components

### 1. Data Management Utilities (`lib/utils.ts`)

```typescript
// Core form data interface
interface FormData {
  site: number;
  firstName: string;
  lastName: string;
  tasks: string;
  submissionId: string;
}

// Parse URL parameters into FormData
parseFormDataFromURL(searchParams: URLSearchParams): FormData | null

// Create URL with form data
createFormDataURL(formData: FormData, taskPath?: string): string
```

### 2. Initial Form (`components/volunteer-form.tsx`)
- Collects site selection from database
- Navigates to task selection with site parameter
- No localStorage usage (just URL navigation)

### 3. Task Selection (`components/task-selection.tsx`)
- Collects name and task choice
- **localStorage**: Saves volunteer info (`volunteer_form_${siteId}`)
- **URL**: Passes all data to task-specific page

### 4. Task Components (e.g., `measuring-bin.tsx`)
- **URL**: Receives core form data via `searchParams`
- **localStorage**: 
  - Loads existing task data on mount
  - Saves task data on every change
  - Key: `task_${taskType}_${submissionId}`

### 5. Submit Page (`app/volunteer-form/submit/page.tsx`)
- **URL**: Receives all core form data
- **localStorage**: Loads task-specific data
- **Database**: Saves everything and clears localStorage

## Database Schema

The system saves data to multiple Supabase tables:

### Main Tables
- **Form Submission**: Core volunteer information
- **Measurements**: Measuring bin task data
- **Bin 1 (Lasagna Layer) / Bin 2**: Adding material task data
- **Moving Day**: Moving bins task data
- **Finished Compost**: Finished compost task data

### Table Relationships
- All task tables reference `submission_id` from Form Submission
- One submission can have one task record

## Adding New Tasks

### Step 1: Define Task Interface

Create a TypeScript interface for your task data:

```typescript
interface YourTaskData {
  field1: string;
  field2: string;
  // ... your specific fields
}
```

### Step 2: Create Task Component

Create `components/your-task.tsx`:

```typescript
"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseFormDataFromURL, type FormData } from "@/lib/utils";

interface YourTaskProps {
  searchParams: URLSearchParams;
}

interface YourTaskData {
  field1: string;
  field2: string;
  // ... your fields
}

export default function YourTask({ searchParams }: YourTaskProps) {
  const [formData, setFormData] = useState<FormData | null>(null);
  const [taskData, setTaskData] = useState<YourTaskData>({
    field1: "",
    field2: "",
    // ... initialize your fields
  });
  const [message, setMessage] = useState("");
  const router = useRouter();

  // Parse URL data on mount
  useEffect(() => {
    const data = parseFormDataFromURL(searchParams);
    if (!data) {
      setMessage("Error: Missing form data. Please start over.");
      return;
    }
    setFormData(data);

    // Load saved task data
    const savedData = localStorage.getItem(`task_your_task_${data.submissionId}`);
    if (savedData) {
      try {
        const loadedData = JSON.parse(savedData);
        setTaskData(prev => ({ ...prev, ...loadedData }));
      } catch (error) {
        console.error("Error loading saved task data:", error);
      }
    }
  }, [searchParams]);

  // Save task data on changes
  useEffect(() => {
    if (formData) {
      localStorage.setItem(`task_your_task_${formData.submissionId}`, JSON.stringify(taskData));
    }
  }, [taskData, formData]);

  const handleSubmit = () => {
    // Your validation logic
    let isValid = true;
    let errorMessage = "";

    if (!taskData.field1.trim()) {
      isValid = false;
      errorMessage = "Please fill in field1";
    }

    if (!isValid) {
      setMessage(errorMessage);
      return;
    }

    setMessage("");
    // Navigate to final submission
    router.push(`/volunteer-form/submit?${searchParams.toString()}`);
  };

  const handleBack = () => {
    if (!formData) return;
    // Go back to task selection
    const params = new URLSearchParams({
      site: formData.site.toString(),
      firstName: formData.firstName,
      lastName: formData.lastName,
      tasks: formData.tasks,
      submissionId: formData.submissionId
    });
    router.push(`/volunteer-form/task-selection?${params.toString()}`);
  };

  const updateTaskData = (field: keyof YourTaskData, value: string) => {
    setTaskData(prev => ({ ...prev, [field]: value }));
  };

  if (!formData) {
    return (
      <div className="w-full max-w-md bg-grey rounded shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Error</h1>
        <p className="text-red-600">{message}</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md bg-grey rounded shadow p-6">
      <h1 className="text-2xl font-bold mb-4">Your Task Name</h1>
      
      {/* Your form fields */}
      <div className="mb-4">
        <label className="block mb-2 font-medium">Field 1</label>
        <input
          type="text"
          value={taskData.field1}
          onChange={(e) => updateTaskData('field1', e.target.value)}
          className="w-full border rounded px-3 py-2"
          required
        />
      </div>

      {/* Add more fields as needed */}

      <div className="flex space-x-2">
        <button
          type="button"
          onClick={handleBack}
          className="flex-1 bg-gray-500 text-white py-2 rounded font-semibold hover:bg-gray-600"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="flex-1 bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700"
        >
          Continue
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
```

### Step 3: Create Page Route

Create `app/volunteer-form/task-selection/your-task/page.tsx`:

```typescript
"use client";
import { useSearchParams } from "next/navigation";
import YourTask from "@/components/your-task";

export default function YourTaskPage() {
  const searchParams = useSearchParams();
  return <YourTask searchParams={searchParams} />;
}
```

### Step 4: Update Task Selection

Add your task to the `taskOptions` array in `components/task-selection.tsx`:

```typescript
const taskOptions = [
  { id: "add_material", label: "Add Material to Bin", path: "adding-material" },
  { id: "measure_bin", label: "Measure Bin", path: "measuring-bin" },
  { id: "move_bins", label: "Move Bins", path: "moving-bins" },
  { id: "finished_compost", label: "Finished Compost", path: "finished-compost" },
  { id: "your_task", label: "Your Task Name", path: "your-task" }, // Add this line
];
```

### Step 5: Update Submit Page

Add your task handling in the switch statement in `app/volunteer-form/submit/page.tsx`:

```typescript
case 'your_task':
  // Insert into your table
  insertData = {
    submission_id: newSubmissionId,
    field1: (data as any).field1 || null,
    field2: (data as any).field2 || null,
    // Map your task data to database fields
  };
  await supabase.from("YourTable").insert(insertData);
  break;
```

### Step 6: Update Utils (Optional)

If needed, add your task to the `taskPathMap` in `lib/utils.ts`:

```typescript
export const taskPathMap: Record<string, string> = {
  'add_material': 'adding-material',
  'measure_bin': 'measuring-bin',
  'move_bins': 'moving-bins',
  'finished_compost': 'finished-compost',
  'your_task': 'your-task', // Add this line
};
```

## Best Practices

### 1. Data Validation
- Always validate required fields before submission
- Provide clear error messages to users
- Consider conditional validation based on task type

### 2. Error Handling
- Handle localStorage parsing errors gracefully
- Provide fallbacks for missing form data
- Log errors for debugging

### 3. User Experience
- Save data frequently to prevent loss
- Provide clear navigation (back/continue buttons)
- Show loading states during submission

### 4. Code Organization
- Keep task logic in separate components
- Use consistent naming conventions
- Document complex validation logic

## Troubleshooting

### Common Issues

1. **Data Loss on Refresh**
   - Check localStorage key naming
   - Verify useEffect dependencies
   - Ensure data is saved on every change

2. **Navigation Issues**
   - Verify URL parameter construction
   - Check task path mapping
   - Ensure proper route creation

3. **Database Insertion Errors**
   - Verify table schema matches data structure
   - Check field type compatibility
   - Ensure required fields are provided

### Debug Tools

- Use browser DevTools to inspect localStorage
- Check Network tab for API calls
- Monitor console logs for error messages
- Verify URL parameters in browser address bar

## File Structure Reference

```
app/volunteer-form/
├── page.tsx                    # Site selection
├── task-selection/
│   ├── page.tsx               # Task selection
│   ├── adding-material/
│   │   └── page.tsx
│   ├── measuring-bin/
│   │   └── page.tsx
│   ├── moving-bins/
│   │   └── page.tsx
│   ├── finished-compost/
│   │   └── page.tsx
│   └── your-task/             # New task
│       └── page.tsx
└── submit/
    └── page.tsx               # Final submission

components/
├── volunteer-form.tsx         # Site selection logic
├── task-selection.tsx         # Task selection form
├── adding-material.tsx        # Task components
├── measuring-bin.tsx
├── moving-bins.tsx
├── finished-compost.tsx
└── your-task.tsx             # New task component

lib/
└── utils.ts                  # Data management utilities
```

This documentation should help future maintainers understand the system architecture and easily add new tasks to the volunteer form system. 