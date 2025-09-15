# DCCI Staff Dashboard

## Overview
The DCCI Staff Dashboard is a comprehensive protected interface that allows authenticated staff members to view, manage, and analyze form submissions from the compost form system. The dashboard provides real-time insights into user activities, site operations, and data trends.

## Dashboard Layout

### 🎛️ Sidebar Navigation
- **Home** (`/dashboard`) - Main dashboard with overview components
- **Reports** (`/dashboard/reports`) - PDF management and DNREC report generation
- **Logs** (`/dashboard/log`) - Detailed form submissions table
- **Settings** (`/dashboard/settings`) - Site management and configuration
- **Back to Website** - Return to public site with logout

### 🏠 Main Dashboard Features

#### 📊 Recent Activity Panel
- **Real-time Activity Feed**: Shows the 50 most recent user activities
- **Activity Types**: Measurements, adding material, moving operations, compost collection, issue reports
- **Details**: Timestamp, user name, site location, specific task performed
- **Interactive**: Click to view detailed submission information

#### 🚨 Alerts Panel
- **Contamination Alerts**: Litter and contamination reports requiring attention
- **Issue Alerts**: Problems like broken tools, odors, pests, or other site issues
- **Alert Management**: Mark alerts as resolved with confirmation workflow
- **Priority System**: Critical issues highlighted for immediate attention

#### 📈 Weight Distribution Graph
- **Visual Analytics**: Interactive chart showing weight distribution across sites
- **Time-based Data**: Historical trends and patterns
- **Site Comparison**: Compare performance across different composting sites
- **Export Capabilities**: Download chart data for external analysis

#### 📅 Daily Calendar
- **Activity Calendar**: Visual representation of daily user activities
- **Site Overview**: See which sites are active on specific dates
- **Event Tracking**: Track special events, maintenance, and peak activity periods
- **Navigation**: Click dates to view detailed daily reports

## Dashboard Pages

### 📄 Reports Page (`/dashboard/reports`)
- **DNREC Report Generator**: Generate official compliance reports by year
- **PDF Manager**: Upload, manage, and organize PDF documents
- **Report Templates**: Pre-built templates for different report types
- **Export Options**: Download reports in various formats

### 📋 Logs Page (`/dashboard/log`)
- **Form Submissions Table**: Comprehensive table of all user submissions
- **Advanced Filtering**: Filter by date, site, user, or task type
- **Detailed Views**: Expandable rows with full submission details
- **Search Functionality**: Search by user name, site, or keywords
- **Bulk Operations**: Select multiple submissions for batch actions

### ⚙️ Settings Page (`/dashboard/settings`)
- **Site Manager**: Add, edit, and configure composting sites
- **User Management**: Manage staff accounts and permissions
- **System Configuration**: Configure email settings, notifications, and preferences
- **Data Management**: Backup, restore, and maintenance operations

### 📊 Individual Task Data Tables
These pages display data from specific database tables organized by task type:
- **Adding Material** (`/dashboard/adding-material`) - All entries from the "Adding Material" table
- **Measurements** (`/dashboard/measurements`) - All entries from the "Measurements" table
- **Moving Bins** (`/dashboard/moving-bins`) - All entries from the "Moving Day" table
- **Finished Compost** (`/dashboard/finished-compost`) - All entries from the "Finished Compost" table
- **Issues** (`/dashboard/issues`) - All entries from the "Issues" table
- **Contamination** (`/dashboard/contamination`) - All entries from the "Litter" table
- **Browns Bin** (`/dashboard/browns-bin`) - All entries from the "Browns Bin" table

Each page displays a dedicated table showing all entries from that specific database table, making it easier to focus on particular aspects of user activities.

## Database Tables Accessed

The dashboard fetches data from these Supabase tables:
- `Form Submission` - Main submission records
- `Site` - Site information and configuration
- `Measurements` - Bin temperature and moisture measurements
- `Adding Material` - Material addition tracking (greens/browns)
- `Moving Day` - Moving operations between bins
- `Finished Compost` - Compost collection data
- `Browns Bin` - Browns bin management
- `Issues` - Problem reports and resolutions
- `Litter` - Contamination and litter tracking

## Access Control

- **Authentication Required**: Only authenticated users can access `/dashboard/*`
- **Login Redirect**: Unauthenticated users are redirected to `/auth/login`
- **Public Forms**: The compost form remains publicly accessible at `/compost-form`
- **Session Management**: Automatic logout after inactivity

## Navigation

- **Home Page**: "Staff Login" button redirects to dashboard
- **Login Form**: Automatically redirects to dashboard after successful authentication
- **Direct URLs**: Navigate directly to any dashboard page
- **Sidebar Navigation**: Persistent navigation between dashboard sections

## Technical Implementation

### Core Components

#### Main Dashboard (`app/dashboard/page.tsx`)
- **Function**: `DashboardPage()` - Server component with authentication check
- **Key Variables**: `user` from `supabase.auth.getUser()`
- **Layout**: Flex layout with `DashboardSidebar` and main content area
- **Grid Structure**: `grid-cols-1 lg:grid-cols-3` for responsive layout

#### Navigation Sidebar (`components/dashboard-sidebar.tsx`)
- **Function**: `DashboardSidebar({ user })` - Client component
- **Key Functions**: 
  - `handleBackToWebsite()` - Handles logout and navigation
  - `navigation` array - Defines sidebar menu items
- **Props**: `user` object with `name` and `email`
- **Styling**: `bg-earthyGreen` with active state highlighting

#### Recent Activity (`components/recent-activity.tsx`)
- **Function**: `RecentActivity()` - Client component with state management
- **Key Variables**: 
  - `activities` state array
  - `loading` state boolean
- **Key Functions**: 
  - `fetchRecentActivity()` - Fetches last 50 submissions
  - `generateActivityText()` - Creates human-readable activity descriptions
- **Query**: Joins multiple tables with specific select fields

#### Alerts Panel (`components/alerts-panel.tsx`)
- **Function**: `AlertsPanel()` - Complex client component with modal management
- **Key Variables**: 
  - `alerts` state array
  - `resolving` state for loading states
  - `showConfirmModal` boolean for modal control
- **Key Functions**: 
  - `fetchAlerts()` - Fetches contamination and issue alerts
  - `showResolveConfirmation()` - Shows resolution modal with details
  - `resolveAlert()` - Marks alerts as resolved
- **Alert Types**: `'contamination' | 'issue'`

#### Weight Distribution Graph (`components/weight-distribution-graph.tsx`)
- **Function**: `WeightDistributionGraph()` - Data visualization component
- **Key Variables**: 
  - `chartData` state for processed data
  - `selectedSite` for filtering
- **Key Functions**: 
  - `fetchWeightData()` - Aggregates weight data by site
  - `processChartData()` - Transforms data for chart display
- **Dependencies**: Chart.js or similar visualization library

#### Daily Calendar (`components/daily-calendar.tsx`)
- **Function**: `DailyCalendar()` - Calendar interface component
- **Key Variables**: 
  - `calendarData` state for events
  - `selectedDate` for navigation
- **Key Functions**: 
  - `fetchCalendarData()` - Gets daily activity summaries
  - `handleDateClick()` - Navigates to daily details

#### Form Submissions Table (`components/form-submissions-table.tsx`)
- **Function**: `FormSubmissionsTable()` - Main data table component
- **Key Variables**: 
  - `submissions` state array
  - `loading` and `error` states
- **Key Functions**: 
  - `fetchSubmissions()` - Complex query with joins
  - `handleViewDetails()` - Opens detailed modal
- **Features**: Pagination, filtering, search functionality

#### PDF Manager (`components/pdf-manager.tsx`)
- **Function**: `PDFManager()` - PDF management component
- **Key Variables**: 
  - `files` state array
  - `uploading` state boolean
- **Key Functions**: 
  - `fetchFiles()` - Lists PDF documents
  - `handleUpload()` - Uploads new documents
  - `handleDelete()` - Removes documents

#### Site Manager (`components/site-manager.tsx`)
- **Function**: `SiteManager()` - Site configuration component
- **Key Variables**: 
  - `sites` state array
  - `editing` state for form control
- **Key Functions**: 
  - `fetchSites()` - Gets all composting sites
  - `handleSave()` - Creates/updates sites
  - `handleDelete()` - Removes sites

### Data Fetching Patterns

#### Supabase Client Usage
The dashboard uses different Supabase clients depending on where the code runs:

- **Server Components** (pages that render on the server): 
  - Use `createClient()` from `@/lib/supabase/server`
  - These run before the page is sent to the user's browser
  - Good for authentication checks and initial data loading

- **Client Components** (interactive components):
  - Use `createClient()` from `@/lib/supabase/client` 
  - These run in the user's browser after the page loads
  - Good for user interactions, real-time updates, and dynamic data

- **Authentication**: `supabase.auth.getUser()` checks if someone is logged in
  - Returns user info if logged in, or redirects to login page if not

#### Common Query Patterns
These examples show how the dashboard fetches data from the database:

```typescript
// Recent Activity Query - Gets the 50 most recent user activities
const { data: submissions } = await supabase
  .from('Form Submission')                    // Start with main submissions table
  .select(`                                   // Choose which columns to get
    submission_id, timestamp, first_name, last_name, site_id,
    Site(site_name),                          // Join with Site table to get site name
    Measurements(bin_type),                   // Join with Measurements table
    "Adding Material"(bin_id),                // Join with Adding Material table
    Issues(issue_id)                          // Join with Issues table
  `)
  .order('timestamp', { ascending: false })   // Sort by newest first
  .limit(50);                                 // Only get 50 records

// Alert Query - Gets specific issue details when user clicks on an alert
const { data: issues } = await supabase
  .from('Issues')                             // Query the Issues table
  .select('*')                                // Get all columns
  .eq('issue_id', issueId)                    // Where issue_id matches clicked alert
  .single();                                  // Expect only one result
```

#### Key Interfaces
These TypeScript interfaces define the structure of data used in the dashboard:

```typescript
// Defines what data structure we expect for activity records
interface ActivityRecord {
  id: string;              // Unique identifier for the activity
  activity: string;        // Human-readable description (e.g., "Added material to Bin 1")
  date_time: string;       // When the activity happened
  site: string;           // Which composting site (e.g., "Site A")
  user: string;           // User's name
  submission_id: number;  // Links back to the original form submission
}

// Defines what data structure we expect for alerts
interface Alert {
  id: string;                    // Unique identifier for the alert
  type: 'contamination' | 'issue'; // Either contamination or issue alert
  site: string;                  // Which site has the problem
  date_time: string;             // When the problem was reported
  user: string;                  // Who reported it
  description: string;           // Details about the problem
  submission_id: number;         // Links back to the original submission
}
```

#### State Management
The dashboard uses React's built-in state management to handle data:

- **React useState**: Each component manages its own data using `useState()`
  - Example: `const [activities, setActivities] = useState([])` stores the activity list
  - When data changes, React automatically re-renders the component

- **Loading States**: Boolean flags that show spinners while data loads
  - Example: `const [loading, setLoading] = useState(true)` shows a loading spinner
  - Set to `false` when data finishes loading

- **Error Handling**: Try-catch blocks that show error messages to users
  - If database query fails, show user-friendly error message instead of crashing
  - Example: "Unable to load data. Please try again."

- **Data Transformation**: Functions that convert raw database data into user-friendly format
  - Database might store "2024-01-15T10:30:00Z", but we display "Jan 15, 2024 at 10:30 AM"
  - Makes the data easier for staff to understand

### Styling & UI
- **Tailwind CSS**: Responsive design system
- **Component Library**: Custom UI components with consistent styling
- **Color Scheme**: Earthy green theme matching DCCI branding
- **Accessibility**: WCAG compliant with keyboard navigation
- **Mobile Responsive**: Optimized for all screen sizes
- **Interactive Elements**: Hover effects, modals, and smooth transitions

## Troubleshooting

### Common Issues

#### Dashboard Not Loading
1. **Check Authentication**: Ensure user is logged in
2. **Verify Database Connection**: Check Supabase connection in browser dev tools
3. **Clear Browser Cache**: Hard refresh (Ctrl+F5) or clear cache
4. **Check RLS Policies**: Verify Row Level Security policies are properly configured

#### Missing Data in Components
1. **Check Database Tables**: Verify all required tables exist in Supabase
2. **Review RLS Policies**: Ensure authenticated users can access all tables
3. **Check Console Errors**: Look for JavaScript errors in browser dev tools
4. **Verify Data Format**: Ensure data matches expected schema

#### Performance Issues
1. **Check Query Performance**: Use Supabase dashboard to monitor slow queries
2. **Reduce Data Limits**: Limit the number of records fetched (currently 50 for activity)
3. **Implement Pagination**: For large datasets, add pagination controls

### Development Notes

#### Adding New Dashboard Components
1. Create component in `components/` directory
2. Import and add to main dashboard page
3. Update this documentation
4. Test with sample data

#### Modifying Database Schema
1. Update Supabase tables
2. Modify RLS policies if needed
3. Update TypeScript interfaces
4. Test all dashboard components
5. Update documentation

### Key Files to Understand
- `app/dashboard/page.tsx` - Main dashboard structure
- `components/dashboard-sidebar.tsx` - Navigation system
- `components/form-submissions-table.tsx` - Core data display
- `lib/supabase/` - Database connection utilities