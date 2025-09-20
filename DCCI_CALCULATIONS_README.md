# DCCI Composting Calculations Guide

## 📊 How We Calculate Composting Data

This guide explains how the DCCI composting application calculates weights, volumes, and environmental impact. All calculations follow DCCI's proven methods for accurate reporting.

---

## 🎯 **What We Track**

The DCCI system tracks three main types of materials:

1. **🌱 Greens** - Food scraps, kitchen waste, fresh plant material
2. **🍂 Browns** - Dry leaves, wood chips, straw, dry yard waste
3. **🌿 Finished Compost** - The final product ready for use

---

## ⚖️ **Weight Calculation Methods**

### **🌱 Greens Weight Calculation**

**What we measure:** Food scraps and fresh plant material added to compost bins

**How we calculate it:**
```
Final Greens Weight = Raw Weight - Bucket Weight
```

**Example:**
- Someone brings 10.5 pounds of food scraps
- The bucket weighs 1.8 pounds
- **Final weight = 10.5 - 1.8 = 8.7 pounds**

**Why we subtract bucket weight:** We only want to count the actual compostable material, not the container.

### **🍂 Browns Weight Calculation**

**What we measure:** Dry leaves, wood chips, straw, and other dry yard waste

**How we calculate it:**
```
Final Browns Weight = (Gallons × 1.2) - Bucket Weight
```

**Example:**
- Someone adds 15 gallons of dry leaves
- Convert to pounds: 15 × 1.2 = 18 pounds
- Subtract bucket weight: 18 - 1.8 = 16.2 pounds
- **Final weight = 16.2 pounds**

**Why 1.2 pounds per gallon:** Dry leaves and wood chips are lighter than water, so 1 gallon weighs about 1.2 pounds.

### **🌿 Finished Compost Weight**

**What we measure:** Compost taken from the site for use

**How we calculate it:**
```
Compost Weight = Gallons × 8 pounds per gallon
```

**Example:**
- Someone takes 5 gallons of finished compost
- **Weight = 5 × 8 = 40 pounds**

**Why 8 pounds per gallon:** Finished compost is dense and heavy compared to raw materials.

---

## 📈 **Dashboard Statistics**

### **Daily Weight Tracking**

**File Location:** `components/weight-distribution-graph.tsx`, `components/daily-calendar.tsx`

The dashboard shows daily activity with two main numbers:

- **📥 Added:** Total weight of greens + browns added that day
- **📤 Removed:** Total weight of finished compost taken that day
- **📊 Net:** Added weight minus removed weight

### **Environmental Impact Calculations**

**File Location:** `components/impact-statistics.tsx`

The system calculates environmental benefits using conservative estimates and EPA data:

#### **🌱 Food Scraps Diverted Calculation**
```
Food Scraps Diverted = Greens Processed × 70% × 80%
```
- **70%** = Estimated percentage of greens that are food scraps (vs. grass clippings, plant trimmings)
- **80%** = Estimated percentage that would have gone to landfills without composting
- **Example:** 100 lbs greens → 100 × 0.7 × 0.8 = **56 lbs food scraps diverted**

#### **🌍 CO₂ Saved Calculation**
```
CO₂ Saved = Food Scraps Diverted × 0.5 lbs CO₂ per lb
```
- **0.5 lbs CO₂ per lb** = EPA estimate for methane reduction from food waste diversion
- **Example:** 56 lbs food scraps → 56 × 0.5 = **28 lbs CO₂ saved**

#### **⛽ Gas Conserved Calculation**
```
Gas Conserved = Food Scraps Diverted × 0.1 gallons per lb
```
- **0.1 gallons per lb** = Estimated transportation fuel savings from local composting
- **Example:** 56 lbs food scraps → 56 × 0.1 = **5.6 gallons gas conserved**

#### **🗑️ Waste Diverted**
- **Total Material:** All greens + browns processed (with bucket adjustments)
- **Browns:** Dry leaves, wood chips, straw, and dry yard waste
- **Compost Created:** Finished compost taken from sites (in gallons)

---

## 🔢 **Key Numbers We Use**

| Material | Conversion Rate | Bucket Weight | File Location |
|----------|----------------|---------------|---------------|
| **Greens** | 1:1 (weighed directly) | 1.8 pounds | `components/impact-statistics.tsx` |
| **Browns** | 1 gallon = 1.2 pounds | 1.8 pounds | `components/weight-distribution-graph.tsx` |
| **Compost** | 1 gallon = 8 pounds | N/A | `components/finished-compost-table.tsx` |

### **Environmental Impact Constants**

| Factor | Value | Source | File Location |
|--------|-------|--------|---------------|
| **Food Scraps %** | 70% of greens | DCCI estimate | `components/impact-statistics.tsx` |
| **Landfill Diversion %** | 80% would go to landfill | Conservative estimate | `components/impact-statistics.tsx` |
| **CO₂ per lb food scraps** | 0.5 lbs CO₂ | EPA estimate | `components/impact-statistics.tsx` |
| **Gas per lb food scraps** | 0.1 gallons | Transportation estimate | `components/impact-statistics.tsx` |

---

## 📋 **How Data Flows Through the System**

### **1. Data Collection**
**File Location:** `components/submit-form.tsx`
- Volunteers record their activities using the mobile form
- System captures: weights, volumes, dates, and locations
- Data is validated and stored in Supabase database

### **2. Data Processing**
**File Location:** `components/impact-statistics.tsx`, `components/weight-distribution-graph.tsx`
- Raw data is cleaned and organized
- Weight calculations are applied using DCCI methods
- Bucket weights are automatically subtracted
- Environmental impact calculations are performed

### **3. Dashboard Display**
**File Location:** `components/daily-calendar.tsx`, `components/impact-statistics.tsx`
- Daily, weekly, and monthly summaries
- Environmental impact calculations
- Site-specific and organization-wide statistics
- Real-time updates as new data is added

### **4. DNREC Reporting**
**File Location:** `app/api/dnrec/pdf/route.tsx`, `app/api/dnrec/pdf/DnrecPdf.tsx`
- Quarterly reports for regulatory compliance
- Same calculation methods
- Automatic generation from DNREC button

---

## 🔍 **Example: Complete Calculation**

**Scenario:** A volunteer visits the composting site

**What they do:**
1. Adds 12.3 pounds of food scraps (greens)
2. Adds 8 gallons of dry leaves (browns)  
3. Takes 3 gallons of finished compost

**How we calculate:**

**Greens:**
- Raw weight: 12.3 pounds
- Minus bucket: 12.3 - 1.8 = **10.5 pounds**

**Browns:**
- Volume: 8 gallons
- Convert to weight: 8 × 1.2 = 9.6 pounds
- Minus bucket: 9.6 - 1.8 = **7.8 pounds**

**Compost taken:**
- Volume: 3 gallons
- Convert to weight: 3 × 8 = **24 pounds**

**Daily totals:**
- **Added:** 10.5 + 7.8 = **18.3 pounds**
- **Removed:** **24 pounds**
- **Net:** 18.3 - 24 = **-5.7 pounds** (more taken than added)

**Environmental Impact Calculation:**
- **Food Scraps Diverted:** 10.5 × 0.7 × 0.8 = **5.88 pounds**
- **CO₂ Saved:** 5.88 × 0.5 = **2.94 pounds**
- **Gas Conserved:** 5.88 × 0.1 = **0.59 gallons**

---

## 🛠️ **Technical Details**

### **Database Structure**
**File Location:** `lib/supabase/client.ts`, `SUPABASE_README.md`
- All calculations are stored in Supabase database
- Data is organized by submission, site, and date
- Relationships ensure data integrity
- Tables: Form Submission, Adding Material, Browns Bin, Finished Compost, Measurements

### **Real-time Updates**
**File Location:** `components/impact-statistics.tsx`, `components/weight-distribution-graph.tsx`
- Dashboard updates automatically as new data is added
- Calculations happen in real-time using React hooks
- No manual processing required
- Data is fetched from Supabase on component mount

### **Data Validation**
**File Location:** `components/submit-form.tsx`
- System checks for reasonable values
- Prevents data entry errors
- Maintains calculation accuracy
- Form validation ensures data quality

### **DNREC Report Generation**
**File Location:** `app/api/dnrec/pdf/route.tsx`, `components/dnrec-report-button.tsx`
- SQL function `public.dnrec_report()` calculates quarterly data
- PDF generation using `@react-pdf/renderer`
- Automatic bucket weight adjustments
- Regulatory compliance reporting

---

## 📞 **Questions or Issues?**

If you have questions about the calculations or notice any discrepancies:

1. **Check the data entry** - Make sure weights and volumes are recorded correctly
2. **Verify the math** - Use the formulas above to double-check calculations
3. **Review the code** - Check the specific file locations listed above
4. **Contact support** - Reach out if you need help understanding the numbers

## 📁 **Key File Locations Summary**

| Component | File Path | Purpose |
|-----------|-----------|---------|
| **Impact Statistics** | `components/impact-statistics.tsx` | Main dashboard statistics and environmental calculations |
| **Weight Distribution Graph** | `components/weight-distribution-graph.tsx` | Daily weight tracking with DCCI calculations |
| **Daily Calendar** | `components/daily-calendar.tsx` | Daily activity display with weight calculations |
| **Submit Form** | `components/submit-form.tsx` | Data collection and validation |
| **Finished Compost Table** | `components/finished-compost-table.tsx` | Compost weight calculations |
| **DNREC Report Button** | `components/dnrec-report-button.tsx` | Report generation interface |
| **DNREC PDF Route** | `app/api/dnrec/pdf/route.tsx` | Backend report generation |
| **DNREC PDF Component** | `app/api/dnrec/pdf/DnrecPdf.tsx` | PDF layout and formatting |
| **Supabase Client** | `lib/supabase/client.ts` | Database connection |
| **Database Schema** | `SUPABASE_README.md` | Database structure documentation |