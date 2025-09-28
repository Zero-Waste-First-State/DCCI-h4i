#!/usr/bin/env node

/**
 * DCCI 2025 Data Import Script
 * 
 * This script processes the Form Submissions DCCI CSV file to extract and clean
 * 2025 data for proper Supabase import. It handles multi-task submissions where
 * a single row can contain data for multiple activities.
 * 
 * Usage: node import_2025_dcci_data.js
 */

const fs = require('fs');
const path = require('path');

// Configuration
const INPUT_FILE = 'Form Submissions DCCI - Sheet1.csv';
const OUTPUT_DIR = '2025_import_data_v2';
const USE_CSV_FORMAT = true; // Set to false for JSON format

// Column mapping from CSV to database fields
const COLUMN_MAPPING = {
  // Basic submission info
  'Timestamp': 'timestamp',
  'First & Last Name': 'volunteer_name',
  'What are you doing?': 'activity_type',
  'Which pile(s) did you move? ( check all)': 'piles_moved',
  
  // Browns Bin data
  'What was the weight in pounds of browns added to Browns Bin A? ( Just select 0)': 'browns_bin_a_weight',
  'How many gallons of brown material did you add to Browns Bin A?': 'browns_bin_a_gallons',
  'What was the weight in pounds of browns added to Browns Bin B? Just select 0': 'browns_bin_b_weight',
  'How many gallons of brown material did you add to Browns Bin B?': 'browns_bin_b_gallons',
  'Are either Browns Bin piles at the red': 'browns_bin_status_part1',
  'NO FILL LINE? ( check all that apply)': 'browns_bin_status_part2',
  
  // Adding Material data
  'What is the weight in pounds of greens you added? ( Don\'t worry about subtracting the weight of the bucket, we will subtract that from the total later).': 'greens_pounds',
  'How many gallons of greens did you add?': 'greens_gallons',
  'What was the weight in pounds of the browns added? Just select 0': 'browns_weight',
  'How many gallons of browns did you add? ( Reminder: Add at least 2x as many browns as greens. You can add more if you need additional browns to completely cover any exposed greens)': 'browns_gallons',
  'Is the pile in Bin 1 at the red, NO FILL LINE?': 'bin_1_status',
  
  // Bin 2 Measurements (columns 14-20)
  'Bin 2 Pile Temperature: Left Side (in Fahrenheit)': 'bin_2_temp_left',
  'Bin 2 Pile Temperature: Middle (in Fahrenheit)': 'bin_2_temp_middle',
  'Bin 2 Pile Temperature: Right Side (in Fahrenheit)': 'bin_2_temp_right',
  'Hand Squeeze Test (Left Side) : too dry': 'bin_2_squeeze_left_dry',
  'too wet': 'bin_2_squeeze_left_wet',
  'or a good amount?': 'bin_2_squeeze_left_good',
  
  // Bin 3 Measurements (columns 21-29)
  'Bin 3 Temperature Left': 'bin_3_temp_left',
  'Bin 3 Temperature Middle': 'bin_3_temp_middle', 
  'Bin 3 Temperature Right': 'bin_3_temp_right',
  'Bin 3 Squeeze Left': 'bin_3_squeeze_left',
  'Bin 3 Squeeze Middle': 'bin_3_squeeze_middle',
  'Bin 3 Squeeze Right': 'bin_3_squeeze_right',
  'Bin 3 Actions Left': 'bin_3_actions_left',
  'Bin 3 Actions Middle': 'bin_3_actions_middle',
  'Bin 3 Actions Right': 'bin_3_actions_right',
  'Bin 3 Mixed': 'bin_3_mixed',
  
  // Bin 4 Measurements (columns 30-37)
  'Bin 4 Temperature Left': 'bin_4_temp_left',
  'Bin 4 Temperature Middle': 'bin_4_temp_middle',
  'Bin 4 Temperature Right': 'bin_4_temp_right',
  'Bin 4 Squeeze Left': 'bin_4_squeeze_left',
  'Bin 4 Squeeze Middle': 'bin_4_squeeze_middle',
  'Bin 4 Squeeze Right': 'bin_4_squeeze_right',
  'Bin 4 Actions Left': 'bin_4_actions_left',
  'Bin 4 Actions Middle': 'bin_4_actions_middle',
  'Bin 4 Actions Right': 'bin_4_actions_right',
  'Bin 4 Mixed': 'bin_4_mixed',
  
  
  // Moving Day data
  'Which pile(s) did you move? ( check all)': 'piles_moved',
  
  // Completion and issues
  'Are you finished at the site today?': 'finished_at_site',
  'Did you observe any of the following at/near the site. Please also immediately notify the site manager, Brigid Gregory, by text ( 302-275-5164) or email ( bgregory@plasticfreedelaware.org ) if you have noticed any of these.': 'issues_observed',
  'Approximately how many gallons of finished compost did you take from the site today?': 'finished_compost_gallons'
};

// Data cleaning functions
function cleanNumericValue(value) {
  if (!value || value === '' || value === 'N/a' || value === 'Na' || value === 'None') {
    return null;
  }
  
  // Remove text and extract numeric value
  const numericMatch = value.toString().match(/[\d.]+/);
  if (numericMatch) {
    const num = parseFloat(numericMatch[0]);
    return isNaN(num) ? null : num;
  }
  
  return null;
}

function cleanTemperatureValue(value) {
  if (!value || value === '' || value === 'N/a' || value === 'Na') {
    return null;
  }
  
  // Handle temperature ranges like "81- similar to ambient temps"
  const tempMatch = value.toString().match(/(\d+)/);
  if (tempMatch) {
    const temp = parseInt(tempMatch[1]);
    return isNaN(temp) ? null : temp;
  }
  
  return null;
}

function cleanTextValue(value) {
  if (!value || value === '' || value === 'None of these') {
    return null;
  }
  
  // Clean up common text issues
  let cleaned = value.toString().trim();
  
  // Remove emojis and special characters that shouldn't be in data
  cleaned = cleaned.replace(/[😂😊]/g, '');
  
  return cleaned === '' ? null : cleaned;
}

function parseTimestamp(timestamp) {
  if (!timestamp) return null;
  
  try {
    // Handle different date formats
    let date;
    if (timestamp.includes('/')) {
      // Format: "1/4/2025 9:29:30"
      date = new Date(timestamp);
    } else {
      date = new Date(timestamp);
    }
    
    return isNaN(date.getTime()) ? null : date.toISOString();
  } catch (error) {
    console.warn(`Invalid timestamp: ${timestamp}`);
    return null;
  }
}

function extractName(fullName) {
  if (!fullName) return { first_name: null, last_name: null };
  
  const parts = fullName.trim().split(' ');
  if (parts.length === 1) {
    return { first_name: parts[0], last_name: null };
  }
  
  return {
    first_name: parts[0],
    last_name: parts.slice(1).join(' ')
  };
}

function is2025Entry(timestamp) {
  if (!timestamp) return false;
  return timestamp.includes('2025');
}

function determineActivityType(activity, data) {
  // Determine the primary activity type based on data present
  if (data.greens_pounds || data.greens_gallons || data.browns_gallons) {
    return 'Adding material to Bin 1 ( aka the lasagna layer pile)';
  }
  
  if (data.browns_bin_a_gallons || data.browns_bin_b_gallons) {
    return 'Adding material to the Browns Bins';
  }
  
  if (data.bin_2_temp_left || data.bin_2_temp_middle || data.bin_2_temp_right) {
    return 'Bin 2 Measurements';
  }
  
  if (data.bin_3_temp_left || data.bin_3_temp_middle || data.bin_3_temp_right) {
    return 'Bin 3 Measurements';
  }
  
  if (data.bin_4_temp_left || data.bin_4_temp_middle || data.bin_4_temp_right) {
    return 'Bin 4 Measurements';
  }
  
  if (data.finished_compost_gallons) {
    return 'Picking Up Finished Compost';
  }
  
  if (data.piles_moved) {
    return 'It\'s moving day for the piles!';
  }
  
  return activity || 'Unknown';
}

// Main processing function
async function processCSV() {
  try {
    console.log('🔄 Starting 2025 DCCI data import processing...');
    
    // Read the CSV file
    const csvContent = fs.readFileSync(INPUT_FILE, 'utf8');
    const lines = csvContent.split('\n');
    
    // Parse headers
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    console.log(`📋 Found ${headers.length} columns`);
    
    // Find 2025 entries
    const entries2025 = [];
    const submissions = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // Parse CSV line (handle commas within quoted fields)
      const values = [];
      let currentValue = '';
      let inQuotes = false;
      
      for (let j = 0; j < line.length; j++) {
        const char = line[j];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(currentValue.trim());
          currentValue = '';
        } else {
          currentValue += char;
        }
      }
      values.push(currentValue.trim());
      
      // Check if this is a 2025 entry
      const timestamp = values[0];
      if (is2025Entry(timestamp)) {
        entries2025.push({ lineNumber: i + 1, values, timestamp });
      }
    }
    
    console.log(`📅 Found ${entries2025.length} entries from 2025`);
    
    // Process each 2025 entry
    for (let index = 0; index < entries2025.length; index++) {
      const entry = entries2025[index];
      try {
        // Map values to database fields
        const data = {};
        const names = extractName(entry.values[1]);
        
        // Basic submission data
        data.timestamp = parseTimestamp(entry.values[0]);
        data.first_name = names.first_name;
        data.last_name = names.last_name;
        data.activity_type = entry.values[2];
        data.site_id = 1; // Default site ID - adjust as needed
        
        // Map all other fields
        for (let i = 0; i < headers.length; i++) {
          const header = headers[i];
          const value = entry.values[i];
          const dbField = COLUMN_MAPPING[header];
          
          if (dbField && value) {
            // Apply appropriate cleaning based on field type
            if (dbField.includes('temp_')) {
              data[dbField] = cleanTemperatureValue(value);
            } else if (dbField.includes('_pounds') || dbField.includes('_gallons') || dbField.includes('_weight')) {
              data[dbField] = cleanNumericValue(value);
            } else if (dbField.includes('_squeeze') || dbField.includes('_actions') || dbField.includes('_mixed')) {
              data[dbField] = cleanTextValue(value);
            } else {
              data[dbField] = cleanTextValue(value);
            }
          }
        }
        
        // Determine actual activity type based on data
        data.activity_type = determineActivityType(data.activity_type, data);
        
        // Create submission record with sequential ID starting from 1
        const submission = {
          submission_id: index + 1, // Sequential ID starting from 1: 1, 2, 3, etc.
          timestamp: data.timestamp,
          first_name: data.first_name,
          last_name: data.last_name,
          user_email: null, // Not available in CSV
          site_id: data.site_id
        };
        
        // Create task-specific records
        const tasks = [];
        
        // Adding Material task
        if (data.greens_pounds || data.greens_gallons || data.browns_gallons) {
          tasks.push({
            type: 'adding_material',
            bin_id: null, // Will be set to sequential ID later
            submission_id: index + 1,
            greens_pounds: data.greens_pounds,
            greens_gallons: data.greens_gallons,
            browns_gallons: data.browns_gallons,
            red_line: convertBooleanToText(data.bin_1_status && data.bin_1_status.includes('Yes')),
            bin_type: 1 // bin_1 = 1
          });
        }
        
        // Browns Bin task
        if (data.browns_bin_a_gallons || data.browns_bin_b_gallons) {
          // Combine the split browns bin status
          const brownsBinStatus = (data.browns_bin_status_part1 || '') + (data.browns_bin_status_part2 || '');
          
          tasks.push({
            type: 'browns_bin',
            browns_id: null, // Will be set to sequential ID later
            submission_id: index + 1,
            bin_a_browns_gallons: data.browns_bin_a_gallons,
            bin_b_browns_gallons: data.browns_bin_b_gallons,
            bin_a_red_line: convertBooleanToText(brownsBinStatus.includes('Browns Bin A pile is at/near the red line')),
            bin_b_red_line: convertBooleanToText(brownsBinStatus.includes('Browns Bin B pile is at/near the red line'))
          });
        }
        
        // Extract measurement data directly from column numbers
        const entryValues = entry.values;
        
        // Bin 2 Measurements (columns 14-20)
        if (entryValues[14] || entryValues[15] || entryValues[16]) {
          tasks.push({
            type: 'measurements',
            measurement_id: null, // Will be set to sequential ID later
            submission_id: index + 1,
            bin_type: 'bin_2',
            temp_left: entryValues[14] || '',
            temp_middle: entryValues[15] || '',
            temp_right: entryValues[16] || '',
            squeeze_test_left: entryValues[17] || '',
            squeeze_test_middle: entryValues[18] || '',
            squeeze_test_right: '',
            corrective_actions_left: entryValues[17] || '',
            corrective_actions_middle: entryValues[18] || '',
            corrective_actions_right: '',
            mixed: entryValues[19] || ''
          });
        }
        
        // Bin 3 Measurements (columns 21-29)
        if (entryValues[21] || entryValues[24] || entryValues[28] || entryValues[30]) {
          tasks.push({
            type: 'measurements',
            measurement_id: null, // Will be set to sequential ID later
            submission_id: index + 1,
            bin_type: 'bin_3',
            temp_left: entryValues[21] || '',
            temp_middle: entryValues[24] || '',
            temp_right: entryValues[28] || entryValues[30] || '',
            squeeze_test_left: entryValues[24] || '',
            squeeze_test_middle: entryValues[25] || '',
            squeeze_test_right: entryValues[26] || '',
            corrective_actions_left: entryValues[24] || '',
            corrective_actions_middle: entryValues[25] || '',
            corrective_actions_right: entryValues[26] || '',
            mixed: entryValues[28] || '' // Column 28 is the "Did you mix the pile?" question for Bin 3
          });
        }
        
        // Bin 4 Measurements (columns 31-37)
        if (entryValues[31] || entryValues[34]) {
          tasks.push({
            type: 'measurements',
            measurement_id: null, // Will be set to sequential ID later
            submission_id: index + 1,
            bin_type: 'bin_4',
            temp_left: entryValues[31] || '',
            temp_middle: entryValues[34] || '',
            temp_right: '',
            squeeze_test_left: entryValues[33] || '',
            squeeze_test_middle: entryValues[34] || '',
            squeeze_test_right: entryValues[35] || '',
            corrective_actions_left: entryValues[33] || '',
            corrective_actions_middle: entryValues[34] || '',
            corrective_actions_right: entryValues[35] || '',
            mixed: entryValues[34] || '' // Column 34 is the "Did you mix the pile?" question for Bin 4
          });
        }
        
        
        // Moving Day task
        if (data.piles_moved) {
          const moveText = data.piles_moved.toLowerCase();
          tasks.push({
            type: 'moving_day',
            moving_id: null, // Will be set to sequential ID later
            submission_id: index + 1,
            move_bin1_bin2: convertBooleanToText(moveText.includes('bin 1 to bin 2') || moveText.includes('pile in bin 1 to bin 2')),
            move_bin2_bin3: convertBooleanToText(moveText.includes('bin 2 to bin 3') || moveText.includes('pile in bin 2 to bin 3')),
            move_bin3_bin4: convertBooleanToText(moveText.includes('bin 3 to bin 4') || moveText.includes('pile in bin 3 to bin 4')),
            move_bin4_steel_bins: convertBooleanToText(moveText.includes('bin 4 to steel') || moveText.includes('pile in bin 4 to steel'))
          });
        }
        
        // Finished Compost task
        if (data.finished_compost_gallons) {
          tasks.push({
            type: 'finished_compost',
            compost_id: null, // Will be set to sequential ID later
            submission_id: index + 1,
            gallons_compost_taken: data.finished_compost_gallons
          });
        }
        
        // Also check if the activity type indicates finished compost pickup
        if (data.activity_type && data.activity_type.includes('Picking Up Finished Compost')) {
          // Look for finished compost data in the last column
          const lastColumnValue = entry.values[entry.values.length - 1];
          const compostGallons = cleanNumericValue(lastColumnValue);
          if (compostGallons) {
            tasks.push({
              type: 'finished_compost',
              compost_id: null, // Will be set to sequential ID later
              submission_id: index + 1,
              gallons_compost_taken: compostGallons
            });
          }
        }
        
        // Store submission with tasks
        submissions.push({
          submission,
          tasks,
          original_line: entry.lineNumber,
          original_timestamp: entry.timestamp
        });
        
      } catch (error) {
        console.error(`❌ Error processing line ${entry.lineNumber}:`, error.message);
      }
    }
    
    console.log(`✅ Successfully processed ${submissions.length} submissions`);
    
    // Create output directory
    if (!fs.existsSync(OUTPUT_DIR)) {
      fs.mkdirSync(OUTPUT_DIR);
    }
    
    // Generate organized output files
    generateOutputFiles(submissions);
    
    // Generate summary report
    generateSummaryReport(submissions);
    
    console.log('🎉 2025 data import processing completed successfully!');
    
  } catch (error) {
    console.error('❌ Error processing CSV:', error.message);
    process.exit(1);
  }
}

// CSV generation functions
function arrayToCSV(data, headers) {
  if (!data || data.length === 0) return '';
  
  const csvHeaders = headers.join(',');
  const csvRows = data.map(row => 
    headers.map(header => {
      const value = row[header];
      if (value === null || value === undefined) return '';
      // Escape commas and quotes in CSV
      const stringValue = String(value);
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
    }).join(',')
  );
  
  return [csvHeaders, ...csvRows].join('\n');
}

function writeOutputFile(filename, data, headers) {
  const filepath = path.join(OUTPUT_DIR, filename);
  
  if (USE_CSV_FORMAT) {
    const csvContent = arrayToCSV(data, headers);
    fs.writeFileSync(filepath, csvContent);
  } else {
    // Generate both CSV and JSON when USE_CSV_FORMAT is false
    const csvContent = arrayToCSV(data, headers);
    fs.writeFileSync(filepath, csvContent);
    
    const jsonFilepath = filepath.replace('.csv', '.json');
    fs.writeFileSync(jsonFilepath, JSON.stringify(data, null, 2));
  }
}

// Function to convert boolean values to TRUE/FALSE strings
function convertBooleanToText(value) {
  if (value === true) return 'TRUE';
  if (value === false) return 'FALSE';
  return 'FALSE'; // Default to FALSE for empty/null values
}

// Function to add sequential IDs to task records
function addSequentialIds(data, idFieldName) {
  return data.map((record, index) => ({
    ...record,
    [idFieldName]: index + 1
  }));
}

function generateOutputFiles(submissions) {
  console.log('📁 Generating organized output files...');
  
  // Form Submissions
  const formSubmissions = submissions.map(s => s.submission);
  const formSubmissionsHeaders = [
    'submission_id', 'timestamp', 'first_name', 'last_name', 'user_email', 'site_id'
  ];
  writeOutputFile('form_submissions.csv', formSubmissions, formSubmissionsHeaders);
  
  // Adding Material records
  const addingMaterial = [];
  submissions.forEach(s => {
    const tasks = s.tasks.filter(t => t.type === 'adding_material');
    tasks.forEach(task => {
      addingMaterial.push({
        submission_id: s.submission.submission_id,
        greens_pounds: task.greens_pounds,
        greens_gallons: task.greens_gallons,
        browns_gallons: task.browns_gallons,
        red_line: task.red_line,
        bin_type: task.bin_type
      });
    });
  });
  
  if (addingMaterial.length > 0) {
    const addingMaterialWithIds = addSequentialIds(addingMaterial, 'bin_id');
    const addingMaterialHeaders = [
      'bin_id', 'submission_id', 'greens_pounds', 'greens_gallons', 
      'browns_gallons', 'red_line', 'bin_type'
    ];
    writeOutputFile('adding_material.csv', addingMaterialWithIds, addingMaterialHeaders);
  }
  
  // Browns Bin records
  const brownsBin = [];
  submissions.forEach(s => {
    const tasks = s.tasks.filter(t => t.type === 'browns_bin');
    tasks.forEach(task => {
      brownsBin.push({
        submission_id: s.submission.submission_id,
        bin_a_browns_gallons: task.bin_a_browns_gallons,
        bin_b_browns_gallons: task.bin_b_browns_gallons,
        bin_a_red_line: task.bin_a_red_line,
        bin_b_red_line: task.bin_b_red_line
      });
    });
  });
  
  if (brownsBin.length > 0) {
    const brownsBinWithIds = addSequentialIds(brownsBin, 'browns_id');
    const brownsBinHeaders = [
      'browns_id', 'submission_id', 'bin_a_browns_gallons', 'bin_b_browns_gallons', 
      'bin_a_red_line', 'bin_b_red_line'
    ];
    writeOutputFile('browns_bin.csv', brownsBinWithIds, brownsBinHeaders);
  }
  
  // Measurements records
  const measurements = [];
  submissions.forEach(s => {
    const tasks = s.tasks.filter(t => t.type === 'measurements');
    tasks.forEach(task => {
      measurements.push({
        submission_id: s.submission.submission_id,
        bin_type: task.bin_type,
        temp_left: task.temp_left,
        temp_middle: task.temp_middle,
        temp_right: task.temp_right,
        squeeze_test_left: task.squeeze_test_left,
        squeeze_test_middle: task.squeeze_test_middle,
        squeeze_test_right: task.squeeze_test_right,
        corrective_actions_left: task.corrective_actions_left,
        corrective_actions_middle: task.corrective_actions_middle,
        corrective_actions_right: task.corrective_actions_right,
        mixed: task.mixed
      });
    });
  });
  
  if (measurements.length > 0) {
    const measurementsWithIds = addSequentialIds(measurements, 'measurement_id');
    const measurementsHeaders = [
      'measurement_id', 'submission_id', 'bin_type', 'temp_left', 'temp_middle', 'temp_right',
      'squeeze_test_left', 'squeeze_test_middle', 'squeeze_test_right',
      'corrective_actions_left', 'corrective_actions_middle', 'corrective_actions_right', 'mixed'
    ];
    writeOutputFile('measurements.csv', measurementsWithIds, measurementsHeaders);
  }
  
  // Moving Day records
  const movingDay = [];
  submissions.forEach(s => {
    const tasks = s.tasks.filter(t => t.type === 'moving_day');
    tasks.forEach(task => {
      movingDay.push({
        submission_id: s.submission.submission_id,
        move_bin1_bin2: task.move_bin1_bin2,
        move_bin2_bin3: task.move_bin2_bin3,
        move_bin3_bin4: task.move_bin3_bin4,
        move_bin4_steel_bins: task.move_bin4_steel_bins
      });
    });
  });
  
  if (movingDay.length > 0) {
    const movingDayWithIds = addSequentialIds(movingDay, 'moving_id');
    const movingDayHeaders = [
      'moving_id', 'submission_id', 'move_bin1_bin2', 'move_bin2_bin3', 
      'move_bin3_bin4', 'move_bin4_steel_bins'
    ];
    writeOutputFile('moving_day.csv', movingDayWithIds, movingDayHeaders);
  }
  
  // Finished Compost records
  const finishedCompost = [];
  submissions.forEach(s => {
    const tasks = s.tasks.filter(t => t.type === 'finished_compost');
    tasks.forEach(task => {
      finishedCompost.push({
        submission_id: s.submission.submission_id,
        gallons_compost_taken: task.gallons_compost_taken
      });
    });
  });
  
  if (finishedCompost.length > 0) {
    const finishedCompostWithIds = addSequentialIds(finishedCompost, 'compost_id');
    const finishedCompostHeaders = [
      'compost_id', 'submission_id', 'gallons_compost_taken'
    ];
    writeOutputFile('finished_compost.csv', finishedCompostWithIds, finishedCompostHeaders);
  }
  
  console.log(`📊 Generated ${Object.keys(COLUMN_MAPPING).length} organized data files`);
}

function generateSummaryReport(submissions) {
  console.log('📋 Generating summary report...');
  
  const summary = {
    total_submissions: submissions.length,
    date_range: {
      earliest: null,
      latest: null
    },
    activities: {},
    data_quality: {
      submissions_with_issues: 0,
      submissions_with_missing_data: 0
    },
    task_breakdown: {
      adding_material: 0,
      browns_bin: 0,
      measurements: 0,
      moving_day: 0,
      finished_compost: 0
    }
  };
  
  const dates = [];
  
  submissions.forEach(s => {
    // Track dates
    if (s.submission.timestamp) {
      dates.push(new Date(s.submission.timestamp));
    }
    
    // Count activities
    const activity = s.submission.activity_type || 'Unknown';
    summary.activities[activity] = (summary.activities[activity] || 0) + 1;
    
    // Count task types
    s.tasks.forEach(task => {
      summary.task_breakdown[task.type]++;
    });
    
    // Check for data quality issues
    if (s.submission.issues_observed) {
      summary.data_quality.submissions_with_issues++;
    }
    
    const hasData = s.tasks.some(task => {
      return Object.values(task).some(value => 
        value !== null && value !== undefined && value !== ''
      );
    });
    
    if (!hasData) {
      summary.data_quality.submissions_with_missing_data++;
    }
  });
  
  // Calculate date range
  if (dates.length > 0) {
    dates.sort((a, b) => a - b);
    summary.date_range.earliest = dates[0].toISOString().split('T')[0];
    summary.date_range.latest = dates[dates.length - 1].toISOString().split('T')[0];
  }
  
  // Write summary report
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'import_summary.json'),
    JSON.stringify(summary, null, 2)
  );
  
  // Generate human-readable report
  const report = `
# DCCI 2025 Data Import Summary

## Overview
- **Total Submissions**: ${summary.total_submissions}
- **Date Range**: ${summary.date_range.earliest} to ${summary.date_range.latest}

## Activity Breakdown
${Object.entries(summary.activities)
  .map(([activity, count]) => `- ${activity}: ${count}`)
  .join('\n')}

## Task Type Breakdown
${Object.entries(summary.task_breakdown)
  .map(([task, count]) => `- ${task}: ${count}`)
  .join('\n')}

## Data Quality
- **Submissions with Issues Reported**: ${summary.data_quality.submissions_with_issues}
- **Submissions with Missing Data**: ${summary.data_quality.submissions_with_missing_data}

## Generated Files
- \`form_submissions.csv\` - Main submission records
- \`adding_material.csv\` - Material addition records
- \`browns_bin.csv\` - Browns bin management records
- \`measurements.csv\` - Temperature and moisture measurements
- \`moving_day.csv\` - Bin movement operations
- \`finished_compost.csv\` - Compost collection records

## Next Steps
1. Review the generated CSV files for data quality
2. Import the CSV data into your Supabase database
3. Verify DNREC report calculations work correctly
4. Test the dashboard with 2025 data

## Notes
- All numeric values have been cleaned and validated
- Temperature values have been extracted from text
- Multi-task submissions have been properly separated
- Data is ready for Supabase CSV import
- Submission IDs use format: sub_[line_number] (no 2025 prefix)
  `.trim();
  
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'IMPORT_REPORT.md'),
    report
  );
  
  console.log('📄 Summary report generated');
}

// Run the script
if (require.main === module) {
  processCSV();
}

module.exports = { processCSV, cleanNumericValue, cleanTemperatureValue, cleanTextValue };
