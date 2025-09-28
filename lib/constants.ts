// DNREC 2024 Final Results Constants
// Based on 4th Quarter Report - Plastic Free Delaware Talley Day Park Community Composting Site
// Report Period: October-December 2024, Due: January 15, 2025

export const DNREC_2024_FINAL_RESULTS = {
  // Quantity of Composted Green Materials Accepted (food scraps and green plants)
  greens: {
    pounds: 1731.58,
    gallons: 394.94
  },
  
  // Estimated Quantity of Composted Brown Materials Accepted (yard waste)
  browns: {
    pounds: 1600.87,
    gallons: 1664
  },
  
  // Quantity of finished compost distributed (material taken by site member participants)
  finished_compost: {
    gallons: 55
  },
  
  // Quantity of ancillary wastes and/or litter sent for disposal, recycling, or reuse
  ancillary_wastes: 4,
  
  // Description of instances of deviations from or noncompliance with the permit
  permit_deviations: 'n/a'
} as const;

// Helper functions for DNREC calculations
export const DNREC_CALCULATIONS = {
  // Calculate total greens weight (lbs + gallons converted to lbs)
  getTotalGreensWeight: () => {
    // Assuming 1 gallon ≈ 8.34 lbs for water-based materials
    const gallonsToPounds = DNREC_2024_FINAL_RESULTS.greens.gallons * 8.34;
    return DNREC_2024_FINAL_RESULTS.greens.pounds + gallonsToPounds;
  },
  
  // Calculate total browns weight (lbs + gallons converted to lbs)
  getTotalBrownsWeight: () => {
    // Assuming 1 gallon ≈ 8.34 lbs for water-based materials
    const gallonsToPounds = DNREC_2024_FINAL_RESULTS.browns.gallons * 8.34;
    return DNREC_2024_FINAL_RESULTS.browns.pounds + gallonsToPounds;
  },
  
  // Calculate total input weight
  getTotalInputWeight: () => {
    return DNREC_CALCULATIONS.getTotalGreensWeight() + DNREC_CALCULATIONS.getTotalBrownsWeight();
  },
  
  // Calculate composting efficiency (output/input ratio)
  getCompostingEfficiency: () => {
    const totalInput = DNREC_CALCULATIONS.getTotalInputWeight();
    const outputGallons = DNREC_2024_FINAL_RESULTS.finished_compost.gallons;
    const outputPounds = outputGallons * 8.34; // Convert gallons to pounds
    return (outputPounds / totalInput) * 100;
  }
} as const;

// Export for use in DNREC reports and statistics
export default DNREC_2024_FINAL_RESULTS;
