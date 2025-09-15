# Row Level Security (RLS) Setup Guide

## Problem
The staff dashboard is showing basic submission information but not the detailed task data (measurements, issues, etc.) because Row Level Security policies are blocking access to the related tables.

## Solution
You need to run the SQL commands in `staff_rls_policies.sql` in your Supabase SQL Editor.

## Steps to Fix

### 1. Open Supabase Dashboard
1. Go to your Supabase project dashboard
2. Navigate to the **SQL Editor** section

### 2. Run the RLS Policies
1. Copy the contents of `staff_rls_policies.sql`
2. Paste it into the SQL Editor
3. Click **Run** to execute the commands

### 3. What the Policies Do
- **Enable RLS** on all form-related tables
- **Create SELECT policies** that allow authenticated users to view all data
- **Log errors** in the browser console to help debug any remaining issues

### 4. Test the Dashboard
1. Refresh your dashboard page
2. Click "View Details" on any submission
3. You should now see all the detailed information

## Alternative: Quick Fix
If you want to temporarily disable RLS for testing, you can run:

```sql
-- Temporarily disable RLS on all tables (for testing only)
ALTER TABLE "Form Submission" DISABLE ROW LEVEL SECURITY;
ALTER TABLE "Site" DISABLE ROW LEVEL SECURITY;
ALTER TABLE "Measurements" DISABLE ROW LEVEL SECURITY;
ALTER TABLE "Bin 1 (Lasagna Layer) / Bin 2" DISABLE ROW LEVEL SECURITY;
ALTER TABLE "Moving Day" DISABLE ROW LEVEL SECURITY;
ALTER TABLE "Finished Compost" DISABLE ROW LEVEL SECURITY;
ALTER TABLE "Browns Bin" DISABLE ROW LEVEL SECURITY;
ALTER TABLE "Issues" DISABLE ROW LEVEL SECURITY;
```

**⚠️ Warning**: Only use this for testing. Re-enable RLS and add proper policies for production.

## Debugging
If you're still having issues after implementing the policies:

1. **Check Browser Console**: Open Developer Tools and look for error messages
2. **Check Supabase Logs**: Go to your Supabase dashboard → Logs to see any database errors
3. **Verify Authentication**: Make sure you're logged in when accessing the dashboard
4. **Test Individual Queries**: Try running the queries directly in the SQL Editor to see if they work

## Security Notes
- The current policies allow any authenticated user to view all data
- For production, consider implementing role-based access control
- You may want to add more restrictive policies based on your specific needs
