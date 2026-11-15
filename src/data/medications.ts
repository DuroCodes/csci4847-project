import type { Medication } from "../lib/types";

export const medications: Medication[] = [
  {
    id: "metoprolol",
    name: "Metoprolol succinate ER",
    brand: "Toprol-XL",
    form: "Extended-release tablet",
    purpose: "Helps control heart rate and blood pressure",
    prescriber: "Dr. Marcus Ellery",
    prescriberRole: "Cardiologist",
    orgId: "lakeside",
    status: "active",
    verification: "conflict",
    updated: "2026-10-19T20:14:00-04:00",
    refill: {
      pharmacy: "Cedar Pharmacy #214",
      rxNumber: "6620418",
      lastFilled: "2026-09-28",
      quantity: "30 tablets (25 mg)",
      refillsLeft: 3,
      nextRefill: "2026-10-28",
    },
    sources: [
      {
        id: "metoprolol-lakeside",
        orgId: "lakeside",
        label: "Medication action plan",
        kind: "action-plan",
        author: "Dr. Marcus Ellery, MD · Cardiology",
        updated: "2026-10-06T11:20:00-04:00",
        dose: "50 mg",
        frequency: "Once daily, in the morning",
        instruction:
          "Take 1 tablet (50 mg) by mouth once daily in the morning.",
        note: "The plan notes a dose change made at your Oct 6 visit.",
        via: "connected",
        original: `LAKESIDE SPECIALTY CLINIC — CARDIOLOGY
Medication Action Plan            Printed: 10/06/2026 11:20
Patient: MORGAN, ALEX   DOB: 03/14/1984   MRN: LSC-0049217

ACTIVE MEDICATIONS
1. Metoprolol succinate ER 50 mg tablet
   Take 1 tablet by mouth once daily in the morning.
   ** CHANGED 10/06/2026: increased from 25 mg daily **
2. Lisinopril 10 mg tablet
   Take 1 tablet by mouth once daily.
3. Atorvastatin 20 mg tablet
   Take 1 tablet by mouth at bedtime.

Prescriber: Marcus Ellery, MD
Questions: (555) 016-7340`,
      },
      {
        id: "metoprolol-northstar",
        orgId: "northstar",
        label: "Medication list",
        kind: "medication-list",
        author: "Dr. Priya Raman, MD · Primary care",
        updated: "2026-08-12T09:05:00-04:00",
        dose: "25 mg",
        frequency: "Once daily",
        instruction: "Take 1 tablet (25 mg) by mouth once daily.",
        note: "Last changed Aug 12. Your Oct 14 physical reused this list.",
        via: "connected",
        original: `NORTHSTAR MEDICAL CENTER — PRIMARY CARE
Current Medication List           Last reviewed: 08/12/2026
Patient: Morgan, Alex             DOB: 03/14/1984

metoprolol succinate ER (TOPROL-XL) 25 MG 24 hr tablet
  Sig: Take 1 tablet (25 mg total) by mouth daily.
  Prescriber: Marcus Ellery, MD (outside provider)
  Start: 03/04/2026

lisinopril (ZESTRIL) 10 MG tablet
  Sig: Take 1 tablet (10 mg total) by mouth daily.
atorvastatin (LIPITOR) 20 MG tablet
  Sig: Take 1 tablet (20 mg total) by mouth at bedtime.
albuterol HFA (PROAIR HFA) 90 mcg/actuation inhaler
  Sig: Inhale 2 puffs every 4-6 hours as needed.`,
      },
      {
        id: "metoprolol-bottle",
        orgId: "cedar",
        label: "Prescription bottle label",
        kind: "pharmacy-label",
        author: "Entered by you from the bottle · Cedar Pharmacy #214",
        updated: "2026-10-19T20:14:00-04:00",
        dose: "25 mg",
        frequency: "Once daily",
        instruction: "Take 1 tablet by mouth daily.",
        note: "Rx #6620418 · filled Sep 28 · 30 tablets · 3 refills left.",
        via: "entered-by-you",
        original: `CEDAR PHARMACY #214  (555) 012-8890
Rx# 6620418          Filled: 09/28/2026
ALEX MORGAN
METOPROLOL SUCC ER 25MG TAB
TAKE 1 TABLET BY MOUTH DAILY
Qty: 30   Refills: 3   Dr. M. Ellery
Do not crush or chew.`,
      },
    ],
    history: [
      {
        date: "2026-10-19",
        text: "You entered the prescription bottle label (25 mg) from Cedar Pharmacy.",
      },
      {
        date: "2026-10-06",
        text: "Lakeside’s action plan changed to 50 mg once daily after your cardiology visit.",
      },
      {
        date: "2026-09-28",
        text: "Cedar Pharmacy filled 25 mg tablets, 30-day supply.",
      },
      {
        date: "2026-08-12",
        text: "Northstar’s medication list was last reviewed: 25 mg once daily.",
      },
      {
        date: "2026-03-04",
        text: "Started by Dr. Ellery at 25 mg once daily.",
      },
    ],
  },
  {
    id: "lisinopril",
    name: "Lisinopril",
    brand: "Zestril",
    form: "Tablet",
    purpose: "Lowers blood pressure",
    dosage: "10 mg · once daily",
    prescriber: "Dr. Priya Raman",
    prescriberRole: "Primary care",
    orgId: "northstar",
    status: "active",
    verification: "reconciled",
    updated: "2026-10-06T11:20:00-04:00",
    refill: {
      pharmacy: "Cedar Pharmacy #214",
      rxNumber: "6610277",
      lastFilled: "2026-10-02",
      quantity: "30 tablets",
      refillsLeft: 2,
      nextRefill: "2026-11-01",
    },
    sources: [
      {
        id: "lisinopril-northstar",
        orgId: "northstar",
        label: "Medication list",
        kind: "medication-list",
        author: "Dr. Priya Raman, MD · Primary care",
        updated: "2026-08-12T09:05:00-04:00",
        dose: "10 mg",
        frequency: "Once daily",
        instruction: "Take 1 tablet (10 mg) by mouth once daily.",
        via: "connected",
        original: `lisinopril (ZESTRIL) 10 MG tablet
  Sig: Take 1 tablet (10 mg total) by mouth daily.
  Prescriber: Priya Raman, MD
  Start: 06/18/2021`,
      },
      {
        id: "lisinopril-lakeside",
        orgId: "lakeside",
        label: "Medication action plan",
        kind: "action-plan",
        author: "Dr. Marcus Ellery, MD · Cardiology",
        updated: "2026-10-06T11:20:00-04:00",
        dose: "10 mg",
        frequency: "Once daily",
        instruction: "Take 1 tablet by mouth once daily.",
        via: "connected",
        original: `2. Lisinopril 10 mg tablet
   Take 1 tablet by mouth once daily.
   (Prescribed by your primary care clinician)`,
      },
    ],
    history: [
      {
        date: "2026-10-06",
        text: "Lakeside’s action plan lists 10 mg once daily — matches Northstar.",
      },
      { date: "2026-10-02", text: "Cedar Pharmacy filled 30 tablets." },
      { date: "2021-06-18", text: "Started by Dr. Raman." },
    ],
  },
  {
    id: "atorvastatin",
    name: "Atorvastatin",
    brand: "Lipitor",
    form: "Tablet",
    purpose: "Lowers cholesterol",
    dosage: "20 mg · once daily at bedtime",
    prescriber: "Dr. Priya Raman",
    prescriberRole: "Primary care",
    orgId: "northstar",
    status: "active",
    verification: "reconciled",
    updated: "2026-10-06T11:20:00-04:00",
    refill: {
      pharmacy: "Cedar Pharmacy #214",
      rxNumber: "6604930",
      lastFilled: "2026-09-15",
      quantity: "90 tablets",
      refillsLeft: 1,
      nextRefill: "2026-12-14",
    },
    sources: [
      {
        id: "atorvastatin-northstar",
        orgId: "northstar",
        label: "Medication list",
        kind: "medication-list",
        author: "Dr. Priya Raman, MD · Primary care",
        updated: "2026-08-12T09:05:00-04:00",
        dose: "20 mg",
        frequency: "Once daily at bedtime",
        instruction: "Take 1 tablet (20 mg) by mouth at bedtime.",
        via: "connected",
        original: `atorvastatin (LIPITOR) 20 MG tablet
  Sig: Take 1 tablet (20 mg total) by mouth at bedtime.
  Prescriber: Priya Raman, MD
  Start: 02/09/2023`,
      },
      {
        id: "atorvastatin-lakeside",
        orgId: "lakeside",
        label: "Medication action plan",
        kind: "action-plan",
        author: "Dr. Marcus Ellery, MD · Cardiology",
        updated: "2026-10-06T11:20:00-04:00",
        dose: "20 mg",
        frequency: "Once daily at bedtime",
        instruction: "Take 1 tablet by mouth at bedtime.",
        via: "connected",
        original: `3. Atorvastatin 20 mg tablet
   Take 1 tablet by mouth at bedtime.`,
      },
    ],
    history: [
      {
        date: "2026-10-06",
        text: "Lakeside’s action plan lists 20 mg at bedtime — matches Northstar.",
      },
      { date: "2026-09-15", text: "Cedar Pharmacy filled a 90-day supply." },
      { date: "2023-02-09", text: "Started by Dr. Raman." },
    ],
  },
  {
    id: "albuterol",
    name: "Albuterol HFA inhaler",
    brand: "ProAir HFA",
    form: "Inhaler · 90 mcg per puff",
    purpose: "Opens airways during asthma symptoms",
    dosage: "2 puffs every 4–6 hours as needed",
    prescriber: "Dr. Priya Raman",
    prescriberRole: "Primary care",
    orgId: "northstar",
    status: "active",
    verification: "incomplete",
    updated: "2025-02-11T10:00:00-05:00",
    incompleteReason:
      "Only one source lists this medication, it was last updated more than 18 months ago, and no pharmacy fill is on record.",
    sources: [
      {
        id: "albuterol-northstar",
        orgId: "northstar",
        label: "Medication list",
        kind: "medication-list",
        author: "Dr. Priya Raman, MD · Primary care",
        updated: "2025-02-11T10:00:00-05:00",
        dose: "90 mcg per puff",
        frequency: "2 puffs every 4–6 hours as needed",
        instruction:
          "Inhale 2 puffs every 4–6 hours as needed for wheezing or shortness of breath.",
        via: "connected",
        original: `albuterol HFA (PROAIR HFA) 90 mcg/actuation inhaler
  Sig: Inhale 2 puffs every 4-6 hours as needed for wheezing.
  Prescriber: Priya Raman, MD
  Last ordered: 02/11/2025   Refills: 0`,
      },
    ],
    history: [
      {
        date: "2025-02-11",
        text: "Last ordered by Dr. Raman. No refills remaining.",
      },
      { date: "2016-09-01", text: "First recorded on Northstar’s list." },
    ],
  },
  {
    id: "amlodipine",
    name: "Amlodipine",
    brand: "Norvasc",
    form: "Tablet",
    purpose: "Lowered blood pressure",
    dosage: "5 mg · once daily (stopped)",
    prescriber: "Dr. Priya Raman",
    prescriberRole: "Primary care",
    orgId: "northstar",
    status: "discontinued",
    verification: "reconciled",
    updated: "2026-08-12T09:05:00-04:00",
    discontinued: {
      on: "2026-08-12",
      by: "Dr. Priya Raman",
      reason:
        "Stopped because of ankle swelling. Not listed on Lakeside’s Oct 6 plan, which matches.",
    },
    sources: [
      {
        id: "amlodipine-northstar",
        orgId: "northstar",
        label: "Medication list (discontinued)",
        kind: "medication-list",
        author: "Dr. Priya Raman, MD · Primary care",
        updated: "2026-08-12T09:05:00-04:00",
        dose: "5 mg",
        frequency: "Once daily",
        instruction: "Discontinued 08/12/2026.",
        via: "connected",
        original: `amlodipine (NORVASC) 5 MG tablet — DISCONTINUED 08/12/2026
  Reason: Adverse effect (peripheral edema)
  Discontinued by: Priya Raman, MD`,
      },
    ],
    history: [
      {
        date: "2026-08-12",
        text: "Stopped by Dr. Raman because of ankle swelling.",
      },
      { date: "2024-01-22", text: "Started by Dr. Raman." },
    ],
  },
];
