-- Test script to verify table names and check for data
-- Run this in your Supabase SQL Editor to debug the issue

-- 1. Check what tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%Bin%' OR table_name LIKE '%Material%' OR table_name LIKE '%Moving%' OR table_name LIKE '%Finished%' OR table_name LIKE '%Issue%' OR table_name LIKE '%Measurement%';

-- 2. Check if "Adding Material" table exists
SELECT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'Adding Material'
) as "Adding Material exists";

-- 3. Check if "Bin 1 (Lasagna Layer) / Bin 2" table exists
SELECT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'Bin 1 (Lasagna Layer) / Bin 2'
) as "Bin 1 (Lasagna Layer) / Bin 2 exists";

-- 4. Check sample data from Form Submission table
SELECT submission_id, first_name, last_name, timestamp 
FROM "Form Submission" 
ORDER BY timestamp DESC 
LIMIT 5;

-- 5. Try to query each table to see which ones work
-- Test Adding Material table
SELECT 'Adding Material' as table_name, COUNT(*) as record_count 
FROM "Adding Material" 
UNION ALL
SELECT 'Bin 1 (Lasagna Layer) / Bin 2' as table_name, COUNT(*) as record_count 
FROM "Bin 1 (Lasagna Layer) / Bin 2"
UNION ALL
SELECT 'Measurements' as table_name, COUNT(*) as record_count 
FROM "Measurements"
UNION ALL
SELECT 'Moving Day' as table_name, COUNT(*) as record_count 
FROM "Moving Day"
UNION ALL
SELECT 'Finished Compost' as table_name, COUNT(*) as record_count 
FROM "Finished Compost"
UNION ALL
SELECT 'Browns Bin' as table_name, COUNT(*) as record_count 
FROM "Browns Bin"
UNION ALL
SELECT 'Issues' as table_name, COUNT(*) as record_count 
FROM "Issues";

-- 6. Check for any data in the related tables
SELECT 
    'Adding Material' as table_name,
    submission_id,
    COUNT(*) as records
FROM "Adding Material" 
GROUP BY submission_id
LIMIT 5;
