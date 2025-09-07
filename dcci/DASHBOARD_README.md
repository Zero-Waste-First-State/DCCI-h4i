# Staff Dashboard

## Overview
The Staff Dashboard is a protected page that allows authenticated staff members to view and manage form submissions from the compost form system.

## Features

### 📊 Summary Statistics
- **Total Submissions**: Shows the total number of form submissions
- **Measurements**: Count of submissions with measurement data
- **Adding Material**: Count of submissions with material addition data
- **Issues Reported**: Count of submissions with reported issues

### 📋 Form Submissions Table
The main table displays:
- **Date/Time**: When the submission was made
- **Volunteer**: First and last name of the volunteer
- **Site**: The site where the work was performed
- **Tasks**: Types of tasks completed (Measurements, Adding Material, Moving Day, etc.)
- **Actions**: "View Details" button to see full submission data

### 🔍 Detailed View Modal
Clicking "View Details" opens a modal showing:
- **Basic Information**: Date/time and site
- **Measurements**: Temperature readings, squeeze tests, corrective actions
- **Adding Material**: Greens/browns amounts, red line status
- **Issues**: Any problems reported (broken tools, odors, litter, etc.)
- **Other Task Data**: Moving day, finished compost, browns bin data

## Database Tables Accessed

The dashboard fetches data from these Supabase tables:
- `Form Submission` - Main submission records
- `Site` - Site information
- `Measurements` - Bin measurement data
- `Bin 1 (Lasagna Layer) / Bin 2` - Adding material data
- `Moving Day` - Moving operations data
- `Finished Compost` - Compost collection data
- `Browns Bin` - Browns bin data
- `Issues` - Problem reports

## Access Control

- **Authentication Required**: Only authenticated users can access `/dashboard`
- **Login Redirect**: Unauthenticated users are redirected to `/auth/login`
- **Public Forms**: The compost form remains publicly accessible at `/compost-form`

## Navigation

- **Home Page**: Link to "Staff Dashboard" button
- **Login Form**: Automatically redirects to dashboard after successful login
- **Direct URL**: Navigate directly to `/dashboard`

## Technical Implementation

### Components
- `app/dashboard/page.tsx` - Main dashboard page with authentication check
- `components/form-submissions-table.tsx` - Table component with data fetching and display

### Data Fetching
- Uses Supabase client to fetch data
- Joins related tables using `submission_id` foreign keys
- Orders submissions by timestamp (newest first)
- Handles loading states and error conditions

### Styling
- Uses Tailwind CSS for responsive design
- Modal overlay for detailed views
- Hover effects and accessibility features
- Mobile-responsive table layout

## Future Enhancements

Potential improvements:
- **Filtering**: Filter by date range, site, or task type
- **Export**: Download data as CSV/Excel
- **Search**: Search by volunteer name or site
- **Real-time Updates**: Live data refresh
- **Bulk Actions**: Select multiple submissions for actions
- **Analytics**: Charts and graphs for data visualization
