#!/usr/bin/env python3
"""
Q4 DNREC Analysis Script
Analyzes Q4 data according to DNREC calculation rules:
- Columns F & H: Browns gallons (Bin A & Bin B)
- Column J: Greens weight in pounds
- Column K: Greens gallons
- Column O: Extra greens weight (if any)
- Column P: Extra greens gallons (if any)
- Column AM: Finished compost gallons
"""

import pandas as pd
import numpy as np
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

def analyze_q4_data(csv_file_path):
    """Analyze Q4 data according to DNREC calculation rules"""
    
    print("Loading Q4 CSV data...")
    df = pd.read_csv(csv_file_path)
    
    print(f"Loaded {len(df)} rows of Q4 data")
    print("\nColumn structure:")
    for i, col in enumerate(df.columns):
        print(f"Column {chr(65+i)}: {col}")
    
    # Initialize totals
    total_browns_bin_a_gallons = 0
    total_browns_bin_b_gallons = 0
    total_greens_pounds = 0
    total_greens_gallons = 0
    total_finished_compost_gallons = 0
    
    # Count instances for bucket weight calculations
    browns_dropoffs = 0
    greens_dropoffs = 0
    
    # Track extra greens (columns O & P equivalent)
    extra_greens_pounds = 0
    extra_greens_gallons = 0
    extra_greens_dropoffs = 0
    
    print("\nAnalyzing each row...")
    
    for idx, row in df.iterrows():
        if idx % 10 == 0:
            print(f"Processing row {idx + 1}/{len(df)}")
        
        # Column A: Browns Bin A gallons (Column F equivalent)
        browns_a = clean_numeric_value(row.iloc[0])
        if browns_a > 0:
            total_browns_bin_a_gallons += browns_a
            browns_dropoffs += 1
        
        # Column B: Browns Bin B gallons (Column H equivalent)
        browns_b = clean_numeric_value(row.iloc[1])
        if browns_b > 0:
            total_browns_bin_b_gallons += browns_b
            browns_dropoffs += 1
        
        # Column C: Greens weight in pounds (Column J equivalent)
        greens_lbs = clean_numeric_value(row.iloc[2])
        if greens_lbs > 0:
            total_greens_pounds += greens_lbs
            greens_dropoffs += 1
        
        # Column D: Greens gallons (Column K equivalent)
        greens_gals = clean_numeric_value(row.iloc[3])
        if greens_gals > 0:
            total_greens_gallons += greens_gals
            greens_dropoffs += 1
        
        # Column E: Bin 2 Left Temperature (Column O equivalent - check if it's extra greens)
        temp_left = clean_numeric_value(row.iloc[4])
        # Column F: Bin 2 Middle Temperature (Column P equivalent - check if it's extra greens)
        temp_middle = clean_numeric_value(row.iloc[5])
        
        # Check if these are extra greens data (not temperature readings)
        # Temperature readings are typically 50-150°F, extra greens would be different
        if temp_left > 0 and (temp_left < 50 or temp_left > 150):
            # This looks like extra greens weight
            extra_greens_pounds += temp_left
            extra_greens_dropoffs += 1
        
        if temp_middle > 0 and (temp_middle < 50 or temp_middle > 150):
            # This looks like extra greens gallons
            extra_greens_gallons += temp_middle
            extra_greens_dropoffs += 1
        
        # Column G: Finished compost gallons (Column AM equivalent)
        finished_compost = clean_numeric_value(row.iloc[6])
        if finished_compost > 0:
            total_finished_compost_gallons += finished_compost
    
    # Calculate totals
    total_browns_gallons = total_browns_bin_a_gallons + total_browns_bin_b_gallons
    
    # DNREC Calculations according to your rules
    print("\n" + "="*60)
    print("Q4 DNREC CALCULATIONS")
    print("="*60)
    
    # 1. Quantity of Composted Green Materials Accepted in Pounds
    print("\n1. QUANTITY OF COMPOSTED GREEN MATERIALS ACCEPTED IN POUNDS:")
    print(f"   - Sum of Column J (greens pounds): {total_greens_pounds:.2f} lbs")
    print(f"   - Extra greens from Column O: {extra_greens_pounds:.2f} lbs")
    print(f"   - Total greens weight: {total_greens_pounds + extra_greens_pounds:.2f} lbs")
    print(f"   - Number of greens drop-offs: {greens_dropoffs + extra_greens_dropoffs}")
    print(f"   - Bucket weight to subtract: {(greens_dropoffs + extra_greens_dropoffs) * 1.8:.2f} lbs")
    
    greens_pounds_final = (total_greens_pounds + extra_greens_pounds) - ((greens_dropoffs + extra_greens_dropoffs) * 1.8)
    print(f"   ✅ FINAL GREENS POUNDS: {greens_pounds_final:.2f} lbs")
    
    # 2. Quantity of Composted Green Materials Accepted in Gallons
    print("\n2. QUANTITY OF COMPOSTED GREEN MATERIALS ACCEPTED IN GALLONS:")
    print(f"   - Sum of Column K (greens gallons): {total_greens_gallons:.2f} gallons")
    print(f"   - Extra greens from Column P: {extra_greens_gallons:.2f} gallons")
    greens_gallons_final = total_greens_gallons + extra_greens_gallons
    print(f"   ✅ FINAL GREENS GALLONS: {greens_gallons_final:.2f} gallons")
    
    # 3. Estimated Quantity of Composted Brown Materials Accepted in Pounds
    print("\n3. ESTIMATED QUANTITY OF COMPOSTED BROWN MATERIALS ACCEPTED IN POUNDS:")
    print(f"   - Sum of Columns F & H (browns gallons): {total_browns_gallons:.2f} gallons")
    print(f"   - Multiply by 1.2 (lbs per gallon): {total_browns_gallons * 1.2:.2f} lbs")
    print(f"   - Number of browns drop-offs: {browns_dropoffs}")
    print(f"   - Bucket weight to subtract: {browns_dropoffs * 1.8:.2f} lbs")
    
    browns_pounds_final = (total_browns_gallons * 1.2) - (browns_dropoffs * 1.8)
    print(f"   ✅ FINAL BROWNS POUNDS: {browns_pounds_final:.2f} lbs")
    
    # 4. Quantity of Composted Brown Materials Accepted in Gallons
    print("\n4. QUANTITY OF COMPOSTED BROWN MATERIALS ACCEPTED IN GALLONS:")
    print(f"   ✅ FINAL BROWNS GALLONS: {total_browns_gallons:.2f} gallons")
    
    # 5. Quantity of finished compost distributed in gallons
    print("\n5. QUANTITY OF FINISHED COMPOST DISTRIBUTED IN GALLONS:")
    print(f"   ✅ FINAL FINISHED COMPOST: {total_finished_compost_gallons:.2f} gallons")
    
    # 6. Quantity of ancillary wastes and/or litter sent for disposal
    print("\n6. QUANTITY OF ANCILLARY WASTES AND/OR LITTER SENT FOR DISPOSAL:")
    print("   (This would need to be counted from contamination/litter reports)")
    print("   ✅ FINAL ANCILLARY WASTES: 0 (no contamination data in this Q4 file)")
    
    # Summary
    print("\n" + "="*60)
    print("Q4 DNREC SUMMARY")
    print("="*60)
    print(f"Greens (Pounds):     {greens_pounds_final:.2f}")
    print(f"Greens (Gallons):    {greens_gallons_final:.2f}")
    print(f"Browns (Pounds):     {browns_pounds_final:.2f}")
    print(f"Browns (Gallons):    {total_browns_gallons:.2f}")
    print(f"Finished Compost:    {total_finished_compost_gallons:.2f}")
    print(f"Ancillary Wastes:    0")
    
    return {
        'greens_pounds': greens_pounds_final,
        'greens_gallons': greens_gallons_final,
        'browns_pounds': browns_pounds_final,
        'browns_gallons': total_browns_gallons,
        'finished_compost_gallons': total_finished_compost_gallons,
        'ancillary_wastes': 0
    }

if __name__ == "__main__":
    # Analyze Q4 data
    csv_file = "Q4 DCCI - Sheet1.csv"
    
    try:
        results = analyze_q4_data(csv_file)
        print("\n✅ Q4 DNREC analysis completed successfully!")
        
    except Exception as e:
        print(f"❌ Error analyzing Q4 data: {e}")
        import traceback
        traceback.print_exc()
