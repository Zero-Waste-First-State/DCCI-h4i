#!/usr/bin/env python3
"""
CSV Data Organization Script for DCCI Compost Data (FIXED VERSION)
Organizes the messy Google Forms CSV into clean datasets for Supabase import
- Fixed: Added red line status for browns bins
- Removed: Issues and litter tables (not needed)
"""

import pandas as pd
import numpy as np
from datetime import datetime
import re

def clean_numeric_value(value):
    """Clean and convert numeric values, handling various formats"""
    if pd.isna(value) or value == '' or value == '0':
        return 0
    
    # Convert to string and clean
    value_str = str(value).strip()
    
    # Handle common text patterns
    if 'lbs' in value_str.lower() or 'pounds' in value_str.lower():
        # Extract number before lbs/pounds
        match = re.search(r'(\d+\.?\d*)', value_str)
        return float(match.group(1)) if match else 0
    
    if 'gal' in value_str.lower() or 'gallons' in value_str.lower():
        # Extract number before gal/gallons
        match = re.search(r'(\d+\.?\d*)', value_str)
        return float(match.group(1)) if match else 0
    
    # Handle fractions and decimals
    if '/' in value_str:
        try:
            return float(eval(value_str))
        except:
            return 0
    
    # Try direct conversion
    try:
        return float(value_str)
    except:
        return 0

def extract_name_parts(full_name):
    """Extract first and last name from full name"""
    if pd.isna(full_name) or full_name == '':
        return '', ''
    
    name_parts = str(full_name).strip().split()
    if len(name_parts) >= 2:
        return name_parts[0], ' '.join(name_parts[1:])
    elif len(name_parts) == 1:
        return name_parts[0], ''
    else:
        return '', ''

def parse_red_line_status(red_line_text):
    """Parse the red line status text to determine which bins are at red line"""
    if pd.isna(red_line_text) or red_line_text == '':
        return False, False
    
    text = str(red_line_text).lower()
    
    # Check for specific bin mentions
    bin_a_at_red = 'bin a' in text and ('red' in text or 'line' in text)
    bin_b_at_red = 'bin b' in text and ('red' in text or 'line' in text)
    
    # Check for "neither" which means both are false
    if 'neither' in text:
        return False, False
    
    # If no specific bin mentioned but red line is mentioned, assume both
    if 'red' in text or 'line' in text:
        if not bin_a_at_red and not bin_b_at_red:
            # If red line is mentioned but no specific bin, check the context
            return 'red' in text, 'red' in text
    
    return bin_a_at_red, bin_b_at_red

def process_csv_data(csv_file_path):
    """Process the CSV file and organize data by Supabase table structure"""
    
    print("Loading CSV data...")
    df = pd.read_csv(csv_file_path)
    
    print(f"Loaded {len(df)} rows of data")
    print(f"Date range: {df['Timestamp'].min()} to {df['Timestamp'].max()}")
    
    # Initialize result dictionaries for each table (removed issues and litter)
    form_submissions = []
    adding_material = []
    browns_bin = []
    measurements = []
    finished_compost = []
    moving_day = []
    
    # Process each row
    for idx, row in df.iterrows():
        if idx % 50 == 0:
            print(f"Processing row {idx + 1}/{len(df)}")
        
        # Extract basic info
        timestamp = row['Timestamp']
        full_name = row['First & Last Name']
        task_type = row['What are you doing?']
        
        first_name, last_name = extract_name_parts(full_name)
        
        # Create unique submission ID (using row index + timestamp hash)
        submission_id = idx + 1
        
        # Create base form submission record
        form_submission = {
            'submission_id': submission_id,
            'timestamp': timestamp,
            'first_name': first_name,
            'last_name': last_name,
            'user_email': '',  # Placeholder as requested
            'site_id': 1,  # Default site ID - you may need to adjust this
            'task_type': task_type
        }
        form_submissions.append(form_submission)
        
        # Process based on task type
        if task_type == 'Adding material to the Browns Bins':
            # Browns Bin data (columns 4-8)
            browns_a_weight = clean_numeric_value(row.iloc[4])  # Column E
            browns_a_gallons = clean_numeric_value(row.iloc[5])  # Column F
            browns_b_weight = clean_numeric_value(row.iloc[6])  # Column G
            browns_b_gallons = clean_numeric_value(row.iloc[7])  # Column H
            red_line_status = row.iloc[8]  # Column I - "Are either Browns Bin piles at the red, NO FILL LINE?"
            
            if browns_a_gallons > 0 or browns_b_gallons > 0:
                # Parse red line status
                bin_a_at_red, bin_b_at_red = parse_red_line_status(red_line_status)
                
                browns_record = {
                    'browns_id': len(browns_bin) + 1,
                    'submission_id': submission_id,
                    'bin_a_browns_gallons': browns_a_gallons,
                    'bin_b_browns_gallons': browns_b_gallons,
                    'bin_a_at_red_line': bin_a_at_red,
                    'bin_b_at_red_line': bin_b_at_red
                }
                browns_bin.append(browns_record)
        
        elif task_type == 'Adding material to Bin 1 ( aka the lasagna layer pile)':
            # Adding Material data (columns 9-13)
            greens_pounds = clean_numeric_value(row.iloc[9])   # Column J
            greens_gallons = clean_numeric_value(row.iloc[10]) # Column K
            browns_pounds = clean_numeric_value(row.iloc[11])  # Column L
            browns_gallons = clean_numeric_value(row.iloc[12]) # Column M
            
            if greens_pounds > 0 or greens_gallons > 0 or browns_gallons > 0:
                adding_record = {
                    'bin_id': len(adding_material) + 1,
                    'submission_id': submission_id,
                    'bin_type': 1,  # Bin 1
                    'greens_pounds': greens_pounds,
                    'greens_gallons': greens_gallons,
                    'browns_gallons': browns_gallons,
                    'red_line': row.iloc[13] == 'Yes' if pd.notna(row.iloc[13]) else False
                }
                adding_material.append(adding_record)
        
        elif task_type == 'Bin 2 Measurements':
            # Measurements data (columns 14-23)
            temp_left = clean_numeric_value(row.iloc[14])    # Column O
            temp_middle = clean_numeric_value(row.iloc[15])  # Column P
            temp_right = clean_numeric_value(row.iloc[16])   # Column Q
            
            # Check if these are actually temperature readings or extra greens data
            # Temperature readings are typically 50-150°F
            is_temperature = (50 <= temp_left <= 150) or (50 <= temp_middle <= 150) or (50 <= temp_right <= 150)
            
            if is_temperature:
                measurement_record = {
                    'measurement_id': len(measurements) + 1,
                    'submission_id': submission_id,
                    'bin_type': 'bin_2',
                    'temp_left': temp_left if 50 <= temp_left <= 150 else None,
                    'temp_middle': temp_middle if 50 <= temp_middle <= 150 else None,
                    'temp_right': temp_right if 50 <= temp_right <= 150 else None,
                    'left_squeeze': row.iloc[17] if pd.notna(row.iloc[17]) else None,
                    'middle_squeeze': row.iloc[19] if pd.notna(row.iloc[19]) else None,
                    'left_corrective_actions': row.iloc[18] if pd.notna(row.iloc[18]) else None,
                    'middle_corrective_actions': row.iloc[20] if pd.notna(row.iloc[20]) else None,
                    'mix': row.iloc[21] if pd.notna(row.iloc[21]) else None
                }
                measurements.append(measurement_record)
            else:
                # This might be extra greens data (columns O & P from your instructions)
                # Add as additional Adding Material record for Bin 2
                if temp_left > 0 or temp_middle > 0:
                    adding_record = {
                        'bin_id': len(adding_material) + 1,
                        'submission_id': submission_id,
                        'bin_type': 2,  # Bin 2
                        'greens_pounds': temp_left,   # Column O - extra greens weight
                        'greens_gallons': temp_middle, # Column P - extra greens gallons
                        'browns_gallons': 0,
                        'red_line': False
                    }
                    adding_material.append(adding_record)
        
        elif task_type == 'Picking Up Finished Compost':
            # Finished Compost data (column 39)
            gallons_taken = clean_numeric_value(row.iloc[38])  # Column AM (39th column, 0-indexed)
            
            if gallons_taken > 0:
                compost_record = {
                    'compost_id': len(finished_compost) + 1,
                    'submission_id': submission_id,
                    'gallons_compost_taken': gallons_taken
                }
                finished_compost.append(compost_record)
        
        elif task_type == "It's moving day for the piles!":
            # Moving Day data (column 3)
            piles_moved = row.iloc[3] if pd.notna(row.iloc[3]) else ''
            
            if piles_moved:
                moving_record = {
                    'moving_id': len(moving_day) + 1,
                    'submission_id': submission_id,
                    'move_bin1_bin2': 'Pile in Bin 1 to Bin 2' in piles_moved,
                    'move_bin2_bin3': 'Pile in Bin 2 to Bin 3' in piles_moved,
                    'move_bin3_bin4': 'Pile in Bin 3 to Bin 4' in piles_moved,
                    'move_bin4_steel': 'Pile in Bin 4 to Steel Bins' in piles_moved
                }
                moving_day.append(moving_record)
    
    # Convert to DataFrames
    print("\nCreating organized datasets...")
    
    form_submissions_df = pd.DataFrame(form_submissions)
    adding_material_df = pd.DataFrame(adding_material)
    browns_bin_df = pd.DataFrame(browns_bin)
    measurements_df = pd.DataFrame(measurements)
    finished_compost_df = pd.DataFrame(finished_compost)
    moving_day_df = pd.DataFrame(moving_day)
    
    # Save to CSV files
    print("Saving organized datasets...")
    
    form_submissions_df.to_csv('organized_form_submissions.csv', index=False)
    adding_material_df.to_csv('organized_adding_material.csv', index=False)
    browns_bin_df.to_csv('organized_browns_bin.csv', index=False)
    measurements_df.to_csv('organized_measurements.csv', index=False)
    finished_compost_df.to_csv('organized_finished_compost.csv', index=False)
    moving_day_df.to_csv('organized_moving_day.csv', index=False)
    
    # Print summary
    print("\n" + "="*50)
    print("DATA ORGANIZATION SUMMARY (FIXED VERSION)")
    print("="*50)
    print(f"Form Submissions: {len(form_submissions_df)} records")
    print(f"Adding Material: {len(adding_material_df)} records")
    print(f"Browns Bin: {len(browns_bin_df)} records")
    print(f"Measurements: {len(measurements_df)} records")
    print(f"Finished Compost: {len(finished_compost_df)} records")
    print(f"Moving Day: {len(moving_day_df)} records")
    
    print("\nFiles created:")
    print("- organized_form_submissions.csv")
    print("- organized_adding_material.csv")
    print("- organized_browns_bin.csv (NOW WITH RED LINE STATUS)")
    print("- organized_measurements.csv")
    print("- organized_finished_compost.csv")
    print("- organized_moving_day.csv")
    print("\nRemoved: issues.csv and litter.csv (not needed)")
    
    return {
        'form_submissions': form_submissions_df,
        'adding_material': adding_material_df,
        'browns_bin': browns_bin_df,
        'measurements': measurements_df,
        'finished_compost': finished_compost_df,
        'moving_day': moving_day_df
    }

if __name__ == "__main__":
    # Process the CSV file
    csv_file = "Form Submissions DCCI - Sheet1.csv"
    
    try:
        organized_data = process_csv_data(csv_file)
        print("\n✅ Data organization completed successfully!")
        print("\nNext steps:")
        print("1. Review the generated CSV files")
        print("2. Import each CSV into the corresponding Supabase table")
        print("3. Verify data integrity after import")
        
    except Exception as e:
        print(f"❌ Error processing data: {e}")
        import traceback
        traceback.print_exc()
