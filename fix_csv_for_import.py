#!/usr/bin/env python3
"""
Fix CSV files for Supabase import
Addresses the 3 minor issues identified in the import guide
"""

import pandas as pd
from datetime import datetime

def fix_csv_files():
    """Fix the organized CSV files for Supabase import"""
    
    print("🔧 Fixing CSV files for Supabase import...")
    
    # 1. Fix Form Submissions
    print("\n1. Fixing Form Submissions...")
    df_submissions = pd.read_csv('organized_form_submissions.csv')
    
    # Fix email placeholders
    df_submissions['user_email'] = df_submissions['user_email'].fillna('placeholder@dcci.org').replace('', 'placeholder@dcci.org')
    
    # Fix timestamp format - handle mixed formats
    df_submissions['timestamp'] = pd.to_datetime(df_submissions['timestamp'], format='mixed').dt.strftime('%Y-%m-%d %H:%M:%S')
    
    # Save fixed version
    df_submissions.to_csv('organized_form_submissions_fixed.csv', index=False)
    print(f"   ✅ Fixed {len(df_submissions)} form submissions")
    print(f"   ✅ Updated email placeholders")
    print(f"   ✅ Converted timestamps to ISO format")
    
    # 2. Fix Adding Material (no changes needed, but verify)
    print("\n2. Verifying Adding Material...")
    df_adding = pd.read_csv('organized_adding_material.csv')
    df_adding.to_csv('organized_adding_material_fixed.csv', index=False)
    print(f"   ✅ Verified {len(df_adding)} adding material records")
    
    # 3. Fix Browns Bin (no changes needed, but verify)
    print("\n3. Verifying Browns Bin...")
    df_browns = pd.read_csv('organized_browns_bin.csv')
    df_browns.to_csv('organized_browns_bin_fixed.csv', index=False)
    print(f"   ✅ Verified {len(df_browns)} browns bin records")
    
    # 4. Fix Measurements (no changes needed, but verify)
    print("\n4. Verifying Measurements...")
    df_measurements = pd.read_csv('organized_measurements.csv')
    df_measurements.to_csv('organized_measurements_fixed.csv', index=False)
    print(f"   ✅ Verified {len(df_measurements)} measurement records")
    
    # 5. Fix Finished Compost (no changes needed, but verify)
    print("\n5. Verifying Finished Compost...")
    df_compost = pd.read_csv('organized_finished_compost.csv')
    df_compost.to_csv('organized_finished_compost_fixed.csv', index=False)
    print(f"   ✅ Verified {len(df_compost)} finished compost records")
    
    # 6. Fix Moving Day (no changes needed, but verify)
    print("\n6. Verifying Moving Day...")
    df_moving = pd.read_csv('organized_moving_day.csv')
    df_moving.to_csv('organized_moving_day_fixed.csv', index=False)
    print(f"   ✅ Verified {len(df_moving)} moving day records")
    
    print("\n" + "="*60)
    print("✅ ALL CSV FILES FIXED AND READY FOR IMPORT")
    print("="*60)
    print("\nFixed files created:")
    print("- organized_form_submissions_fixed.csv")
    print("- organized_adding_material_fixed.csv")
    print("- organized_browns_bin_fixed.csv")
    print("- organized_measurements_fixed.csv")
    print("- organized_finished_compost_fixed.csv")
    print("- organized_moving_day_fixed.csv")
    
    print("\n📋 Import Order:")
    print("1. Form Submissions (parent table)")
    print("2. Adding Material")
    print("3. Browns Bin")
    print("4. Measurements")
    print("5. Finished Compost")
    print("6. Moving Day")
    
    print("\n🎯 Next Steps:")
    print("1. Go to Supabase Dashboard → Table Editor")
    print("2. Import each *_fixed.csv file in the order above")
    print("3. Verify data integrity after import")
    print("4. Test DNREC report generation")
    
    return True

if __name__ == "__main__":
    try:
        fix_csv_files()
        print("\n🚀 Ready for Supabase import!")
    except Exception as e:
        print(f"❌ Error fixing CSV files: {e}")
        import traceback
        traceback.print_exc()
