import type { HealthRecord, RecordCategory } from "../lib/types";

export const recordCategoryLabels: Record<
  RecordCategory,
  { label: string; plural: string }
> = {
  lab: { label: "Lab result", plural: "Lab results" },
  condition: { label: "Condition", plural: "Conditions" },
  note: { label: "Clinical note", plural: "Clinical notes" },
  immunization: { label: "Immunization", plural: "Immunizations" },
  procedure: { label: "Procedure or imaging", plural: "Procedures & imaging" },
  allergy: { label: "Allergy", plural: "Allergies" },
  visit: { label: "Visit summary", plural: "Visit summaries" },
};

export const records: HealthRecord[] = [
  /* ── Lab results ── */
  {
    id: "lab-lipid-oct14",
    category: "lab",
    title: "Lipid panel",
    plainTitle: "Cholesterol and blood fats",
    date: "2026-10-15T16:40:00-04:00",
    orgId: "northstar",
    clinician: "Ordered by Dr. Priya Raman",
    summary: "3 of 4 results are above the reference range.",
    explain:
      "A lipid panel measures fats in your blood. Results above the range are common and don’t mean something is wrong on their own. Dr. Raman plans to review these with you on Nov 3.",
    results: [
      {
        name: "Total cholesterol",
        value: 221,
        display: "221",
        unit: "mg/dL",
        range: "Below 200",
        high: 200,
        flag: "high",
      },
      {
        name: "LDL cholesterol",
        value: 142,
        display: "142",
        unit: "mg/dL",
        range: "Below 100",
        high: 100,
        flag: "high",
        explain: "Often called “bad” cholesterol.",
      },
      {
        name: "HDL cholesterol",
        value: 48,
        display: "48",
        unit: "mg/dL",
        range: "At least 40",
        low: 40,
        flag: "normal",
        explain: "Often called “good” cholesterol. Higher is generally better.",
      },
      {
        name: "Triglycerides",
        value: 168,
        display: "168",
        unit: "mg/dL",
        range: "Below 150",
        high: 150,
        flag: "high",
      },
    ],
    original: `NORTHSTAR MEDICAL CENTER LABORATORY        Accession: NS-26-1014-3381
Collected: 10/14/2026 08:12   Resulted: 10/15/2026 16:40   Fasting: YES
Ordering: RAMAN, PRIYA MD

TEST                    RESULT   FLAG   UNITS    REF RANGE
CHOLESTEROL, TOTAL      221      H      mg/dL    <200
LDL CHOL (CALC)         142      H      mg/dL    <100
HDL CHOLESTEROL         48              mg/dL    >=40
TRIGLYCERIDES           168      H      mg/dL    <150`,
  },
  {
    id: "lab-a1c-oct14",
    category: "lab",
    title: "Hemoglobin A1c",
    plainTitle: "Average blood sugar over about 3 months",
    date: "2026-10-15T16:40:00-04:00",
    orgId: "northstar",
    clinician: "Ordered by Dr. Priya Raman",
    summary: "Slightly above the reference range.",
    explain:
      "A1c reflects your average blood sugar over the past 2–3 months. This result is a little above the lab’s range. Your clinician can explain what it means for you.",
    results: [
      {
        name: "Hemoglobin A1c",
        value: 5.8,
        display: "5.8",
        unit: "%",
        range: "4.0 – 5.6",
        low: 4,
        high: 5.6,
        flag: "high",
      },
    ],
    original: `NORTHSTAR MEDICAL CENTER LABORATORY        Accession: NS-26-1014-3382
Collected: 10/14/2026 08:12   Resulted: 10/15/2026 16:40

TEST                    RESULT   FLAG   UNITS    REF RANGE
HEMOGLOBIN A1C          5.8      H      %        4.0-5.6`,
  },
  {
    id: "lab-bmp-oct14",
    category: "lab",
    title: "Basic metabolic panel",
    plainTitle: "Kidney function, salts, and blood sugar",
    date: "2026-10-15T16:40:00-04:00",
    orgId: "northstar",
    clinician: "Ordered by Dr. Priya Raman",
    summary:
      "4 of 5 results in range. Fasting glucose is slightly above range.",
    explain:
      "This panel checks kidney function and important salts like potassium. It’s often ordered for people taking blood pressure medicines.",
    results: [
      {
        name: "Sodium",
        value: 139,
        display: "139",
        unit: "mmol/L",
        range: "136 – 145",
        low: 136,
        high: 145,
        flag: "normal",
      },
      {
        name: "Potassium",
        value: 4.3,
        display: "4.3",
        unit: "mmol/L",
        range: "3.5 – 5.1",
        low: 3.5,
        high: 5.1,
        flag: "normal",
      },
      {
        name: "Creatinine",
        value: 0.98,
        display: "0.98",
        unit: "mg/dL",
        range: "0.74 – 1.35",
        low: 0.74,
        high: 1.35,
        flag: "normal",
        explain: "A measure of kidney function.",
      },
      {
        name: "eGFR",
        value: 96,
        display: "96",
        unit: "mL/min",
        range: "At least 60",
        low: 60,
        flag: "normal",
      },
      {
        name: "Glucose (fasting)",
        value: 104,
        display: "104",
        unit: "mg/dL",
        range: "70 – 99",
        low: 70,
        high: 99,
        flag: "high",
      },
    ],
    original: `NORTHSTAR MEDICAL CENTER LABORATORY        Accession: NS-26-1014-3383
Collected: 10/14/2026 08:12   Resulted: 10/15/2026 16:40   Fasting: YES

TEST                    RESULT   FLAG   UNITS       REF RANGE
SODIUM                  139             mmol/L      136-145
POTASSIUM               4.3             mmol/L      3.5-5.1
CREATININE              0.98            mg/dL       0.74-1.35
EGFR (CKD-EPI 2021)     96              mL/min/1.73 >=60
GLUCOSE                 104      H      mg/dL       70-99`,
  },
  {
    id: "lab-tsh-sep30",
    category: "lab",
    title: "Thyroid stimulating hormone (TSH)",
    plainTitle: "Thyroid function",
    date: "2026-09-30T14:10:00-04:00",
    orgId: "lakeside",
    clinician: "Ordered by Dr. Marcus Ellery",
    summary: "Within the reference range.",
    results: [
      {
        name: "TSH",
        value: 2.1,
        display: "2.1",
        unit: "mIU/L",
        range: "0.4 – 4.0",
        low: 0.4,
        high: 4,
        flag: "normal",
      },
    ],
    original: `LAKESIDE SPECIALTY CLINIC — OUTREACH LAB   Accession: LSC-0930-118
Collected: 09/30/2026 09:40   Resulted: 09/30/2026 14:10

TSH                     2.1             mIU/L       0.40-4.00`,
  },
  {
    id: "lab-cbc-jul9",
    category: "lab",
    title: "Complete blood count (CBC)",
    plainTitle: "Blood cells",
    date: "2026-07-09T13:05:00-04:00",
    orgId: "northstar",
    clinician: "Ordered by Owen Castillo, PA-C · Urgent care",
    summary: "All results within the reference range.",
    results: [
      {
        name: "White blood cells",
        value: 10.2,
        display: "10.2",
        unit: "K/µL",
        range: "4.0 – 11.0",
        low: 4,
        high: 11,
        flag: "normal",
      },
      {
        name: "Hemoglobin",
        value: 14.6,
        display: "14.6",
        unit: "g/dL",
        range: "13.2 – 17.1",
        low: 13.2,
        high: 17.1,
        flag: "normal",
      },
      {
        name: "Platelets",
        value: 248,
        display: "248",
        unit: "K/µL",
        range: "150 – 400",
        low: 150,
        high: 400,
        flag: "normal",
      },
    ],
    original: `NORTHSTAR URGENT CARE LAB   Accession: NS-26-0709-0412
WBC     10.2   K/uL   4.0-11.0
HGB     14.6   g/dL   13.2-17.1
PLT     248    K/uL   150-400`,
  },

  /* ── Conditions ── */
  {
    id: "cond-htn",
    category: "condition",
    title: "Essential hypertension",
    plainTitle: "High blood pressure",
    date: "2021-06-18T10:00:00-04:00",
    orgId: "northstar",
    clinician: "Dr. Priya Raman",
    status: "Active",
    summary: "Diagnosed June 2021. Managed with lisinopril and metoprolol.",
    original: `PROBLEM LIST — NORTHSTAR MEDICAL CENTER
I10  Essential (primary) hypertension   Onset: 06/18/2021   Status: Active`,
  },
  {
    id: "cond-lipid",
    category: "condition",
    title: "Hyperlipidemia",
    plainTitle: "High cholesterol",
    date: "2023-02-09T10:00:00-05:00",
    orgId: "northstar",
    clinician: "Dr. Priya Raman",
    status: "Active",
    summary: "Diagnosed February 2023. Managed with atorvastatin.",
    original: `PROBLEM LIST — NORTHSTAR MEDICAL CENTER
E78.5  Hyperlipidemia, unspecified   Onset: 02/09/2023   Status: Active`,
  },
  {
    id: "cond-pvc",
    category: "condition",
    title: "Premature ventricular contractions (PVCs)",
    plainTitle: "Extra heartbeats",
    date: "2026-03-04T15:00:00-05:00",
    orgId: "lakeside",
    clinician: "Dr. Marcus Ellery",
    status: "Active",
    summary:
      "Extra heartbeats that can feel like a flutter or a skipped beat. Being monitored by cardiology.",
    original: `LAKESIDE SPECIALTY CLINIC — ASSESSMENT
I49.3  Ventricular premature depolarization   Onset: 03/04/2026   Status: Active`,
  },
  {
    id: "cond-asthma",
    category: "condition",
    title: "Mild intermittent asthma",
    plainTitle: "Asthma that flares occasionally",
    date: "2016-09-01T10:00:00-04:00",
    orgId: "northstar",
    clinician: "Dr. Priya Raman",
    status: "Active",
    summary: "Recorded since childhood. Uses an albuterol inhaler as needed.",
    original: `PROBLEM LIST — NORTHSTAR MEDICAL CENTER
J45.20  Mild intermittent asthma, uncomplicated   Status: Active`,
  },
  {
    id: "cond-bronchitis",
    category: "condition",
    title: "Acute bronchitis",
    plainTitle: "Chest cold",
    date: "2026-07-09T12:30:00-04:00",
    orgId: "northstar",
    clinician: "Owen Castillo, PA-C",
    status: "Resolved",
    summary: "Seen at urgent care in July. Marked resolved Aug 12.",
    original: `J20.9  Acute bronchitis, unspecified   Onset: 07/09/2026   Resolved: 08/12/2026`,
  },

  /* ── Allergies ── */
  {
    id: "allergy-penicillin",
    category: "allergy",
    title: "Penicillin",
    date: "2019-03-02T10:00:00-05:00",
    orgId: "northstar",
    status: "Moderate · Hives",
    summary: "Reaction: hives. Recorded by Northstar; also listed by Lakeside.",
    original: `ALLERGY: PENICILLINS   Reaction: Hives   Severity: Moderate   Verified: 03/02/2019`,
  },
  {
    id: "allergy-adhesive",
    category: "allergy",
    title: "Medical adhesive tape",
    date: "2026-10-08T10:00:00-04:00",
    orgId: "lakeside",
    status: "Mild · Skin irritation",
    summary:
      "Skin irritation noted when the heart monitor was removed. Only Lakeside lists this so far.",
    original: `ALLERGY: ADHESIVE (MEDICAL TAPE)   Reaction: Contact dermatitis   Severity: Mild   Entered: 10/08/2026`,
  },
  {
    id: "allergy-pollen",
    category: "allergy",
    title: "Seasonal pollen",
    date: "2016-09-01T10:00:00-04:00",
    orgId: "northstar",
    status: "Mild · Sneezing, itchy eyes",
    summary: "Environmental allergy. Worse in spring.",
    original: `ALLERGY: POLLEN EXTRACTS   Reaction: Rhinitis   Severity: Mild`,
  },

  /* ── Immunizations ── */
  {
    id: "imm-flu-2025",
    category: "immunization",
    title: "Influenza vaccine (2025–26 season)",
    date: "2025-10-02T11:00:00-04:00",
    orgId: "northstar",
    summary:
      "Given at Northstar Primary Care. The 2026–27 shot hasn’t been recorded yet.",
    original: `IMMUNIZATION: Influenza, injectable, quadrivalent   Date: 10/02/2025   Site: L deltoid   Lot: FLU25-7731`,
  },
  {
    id: "imm-covid-2025",
    category: "immunization",
    title: "COVID-19 vaccine (2025–26 formula)",
    date: "2025-09-20T11:00:00-04:00",
    orgId: "northstar",
    summary: "Given at Northstar Primary Care.",
    original: `IMMUNIZATION: COVID-19 mRNA 2025-26   Date: 09/20/2025   Site: R deltoid   Lot: CV2526-0193`,
  },
  {
    id: "imm-tdap",
    category: "immunization",
    title: "Tdap (tetanus, diphtheria, whooping cough)",
    date: "2021-05-11T11:00:00-04:00",
    orgId: "northstar",
    summary: "Booster. Next one is usually recommended about every 10 years.",
    original: `IMMUNIZATION: Tdap   Date: 05/11/2021   Site: L deltoid   Lot: TD21-4410`,
  },

  /* ── Procedures & imaging ── */
  {
    id: "proc-echo",
    category: "procedure",
    title: "Echocardiogram",
    plainTitle: "Heart ultrasound",
    date: "2026-09-18T10:30:00-04:00",
    orgId: "lakeside",
    clinician:
      "Performed at Clearview Imaging Partners · Read by Dr. Hana Okafor",
    summary:
      "Report impression: normal heart size and pumping function. Copy received through Lakeside.",
    explain:
      "“Ejection fraction” is the share of blood your heart pumps out with each beat. The report lists it as about 60%. Dr. Ellery reviewed this report at your Oct 6 visit.",
    original: `CLEARVIEW IMAGING PARTNERS — TRANSTHORACIC ECHOCARDIOGRAM REPORT
Date of study: 09/18/2026   Referring: Marcus Ellery, MD (Lakeside)
Reading physician: Hana Okafor, MD

FINDINGS: Left ventricle normal in size with normal wall thickness.
LV ejection fraction estimated 60%. No regional wall motion abnormality.
Valves structurally normal; trace mitral regurgitation.

IMPRESSION: Normal LV size and systolic function. No significant valvular disease.`,
  },
  {
    id: "proc-holter",
    category: "procedure",
    title: "48-hour Holter monitor",
    plainTitle: "Wearable heart rhythm recording",
    date: "2026-10-08T09:00:00-04:00",
    orgId: "lakeside",
    clinician: "Ordered by Dr. Marcus Ellery",
    pending: true,
    summary: "Recording finished Oct 8. Results haven’t been shared yet.",
    explain:
      "Lakeside will add the report when Dr. Ellery has reviewed it. You may hear about it at your Oct 26 visit.",
    original: `LAKESIDE SPECIALTY CLINIC — ORDER STATUS
Ambulatory ECG monitor, 48 hr   Applied: 10/06/2026   Removed: 10/08/2026
Status: RECORDING RECEIVED — PENDING PHYSICIAN REVIEW`,
  },
  {
    id: "proc-cxr",
    category: "procedure",
    title: "Chest X-ray",
    date: "2026-07-09T12:50:00-04:00",
    orgId: "northstar",
    clinician: "Ordered by Owen Castillo, PA-C",
    summary: "Report impression: no signs of pneumonia.",
    original: `NORTHSTAR RADIOLOGY — CHEST, 2 VIEWS   07/09/2026
IMPRESSION: No acute cardiopulmonary process. No focal consolidation.`,
  },

  /* ── Clinical notes ── */
  {
    id: "note-cardio-oct6",
    category: "note",
    title: "Cardiology progress note",
    date: "2026-10-06T11:20:00-04:00",
    orgId: "lakeside",
    clinician: "Dr. Marcus Ellery",
    summary:
      "Reviewed echocardiogram. Started a 48-hour heart monitor. Plan lists metoprolol at 50 mg daily.",
    original: `LAKESIDE SPECIALTY CLINIC — PROGRESS NOTE   10/06/2026
Provider: Marcus Ellery, MD

S: Ongoing intermittent palpitations, ~3x/week, no syncope.
O: BP 138/86, HR 78. Echo 09/18 reviewed: normal LV size and function.
A: Symptomatic PVCs.
P: 1. Increase metoprolol succinate ER to 50 mg daily.
   2. 48-hr Holter monitor applied today.
   3. Follow up in 3 weeks.`,
  },
  {
    id: "note-physical-oct14",
    category: "note",
    title: "Annual physical — clinician note",
    date: "2026-10-14T10:10:00-04:00",
    orgId: "northstar",
    clinician: "Dr. Priya Raman",
    summary: "Routine exam. Labs drawn. Medication list reviewed with you.",
    original: `NORTHSTAR PRIMARY CARE — PREVENTIVE VISIT   10/14/2026
Provider: Priya Raman, MD

Medications reviewed from existing list (last updated 08/12/2026).
Patient reports taking metoprolol as on bottle.
BP 134/84. BMI 26.1.
Plan: fasting labs today; flu vaccine due — patient to schedule.
Follow-up telehealth 11/03 to review labs.`,
  },
  {
    id: "note-referral-echo",
    category: "note",
    title: "Referral & prior authorization — echocardiogram",
    date: "2026-09-09T15:45:00-04:00",
    orgId: "lakeside",
    clinician: "Lakeside referrals office",
    summary:
      "Horizon approved prior authorization PA-77120-H for an echocardiogram at Clearview, valid Sep 9 – Dec 8, 2026.",
    explain:
      "“Prior authorization” means your insurer agreed in advance to cover a test or treatment.",
    original: `LAKESIDE SPECIALTY CLINIC — REFERRAL LETTER   09/09/2026
To: Clearview Imaging Partners
Service: Transthoracic echocardiogram (CPT 93306)
Payer: Horizon Health Insurance   Member ID: HZN-4471-0923
Prior authorization #: PA-77120-H   Status: APPROVED 09/09/2026
Valid: 09/09/2026 – 12/08/2026   Servicing facility: Clearview Imaging Partners`,
  },

  /* ── Visit summaries ── */
  {
    id: "visit-physical-oct14",
    category: "visit",
    title: "Annual physical",
    date: "2026-10-14T10:30:00-04:00",
    orgId: "northstar",
    clinician: "Dr. Priya Raman",
    summary:
      "Fasting labs drawn. Flu vaccine recommended. Telehealth follow-up Nov 3.",
    original: `AFTER VISIT SUMMARY — NORTHSTAR MEDICAL CENTER   10/14/2026
Today you saw Priya Raman, MD.
What's next:
 • Lab results will be released to your portal.
 • Please schedule your flu vaccine.
 • Video visit 11/03/2026 at 2:15 PM to review results.`,
  },
  {
    id: "visit-cardio-oct6",
    category: "visit",
    title: "Cardiology follow-up",
    date: "2026-10-06T11:30:00-04:00",
    orgId: "lakeside",
    clinician: "Dr. Marcus Ellery",
    summary:
      "Heart monitor placed. Medication action plan updated. Return in 3 weeks.",
    original: `AFTER VISIT SUMMARY — LAKESIDE SPECIALTY CLINIC   10/06/2026
Provider: Marcus Ellery, MD
Changes to your medicines: see Medication Action Plan.
Wear your heart monitor for 48 hours, then return it by mail.
Next visit: 10/26/2026 9:30 AM.`,
  },
  {
    id: "visit-urgent-jul9",
    category: "visit",
    title: "Urgent care visit",
    date: "2026-07-09T13:30:00-04:00",
    orgId: "northstar",
    clinician: "Owen Castillo, PA-C",
    summary:
      "Cough and chest congestion. Chest X-ray clear. Rest and fluids advised.",
    original: `AFTER VISIT SUMMARY — NORTHSTAR URGENT CARE   07/09/2026
Diagnosis: Acute bronchitis.
Chest X-ray: no pneumonia.
Return if fever > 101°F lasts more than 3 days or breathing gets worse.`,
  },
  {
    id: "visit-consult-sep2",
    category: "visit",
    title: "Cardiology consultation",
    date: "2026-09-02T14:00:00-04:00",
    orgId: "lakeside",
    clinician: "Dr. Marcus Ellery",
    summary:
      "Discussed palpitations. Echocardiogram ordered; Lakeside to request insurance approval.",
    original: `AFTER VISIT SUMMARY — LAKESIDE SPECIALTY CLINIC   09/02/2026
Tests ordered: Echocardiogram at Clearview Imaging Partners.
Our referrals team will request prior authorization from Horizon.`,
  },
];
