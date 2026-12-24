// Workflow content for the Ayurvedic manufacturing demo, in one file.
// Four agents, sixteen steps. Replace names, notes and outputs here; the shell
// reads everything from this file. Mock data only, all identities masked.

export type Mode = "human" | "auto";
export interface Step { name: string; note: string; mode: Mode }
export interface SubSkill { id: string; name: string; steps: Step[] }
export interface Skill { n: number; name: string; icon: string; hook: string; subs: SubSkill[] }

const A = (name: string, note: string): Step => ({ name, note, mode: "auto" });
const H = (name: string, note: string): Step => ({ name, note, mode: "human" });

export const SKILLS: Skill[] = [
  {
    n: 1,
    name: "Agent - Product",
    icon: "inbox",
    hook: "Every answer names the record it came from",
    subs: [
      { id: "1.1", name: "Intake", steps: [A("every paper in, coded and versioned", "148 documents in 6 registers")] },
      { id: "1.2", name: "Classify", steps: [A("what it is, which product, which batch", "BMR, MFR, 2 CoA, 2 QC, 1 GRN")] },
      { id: "1.3", name: "Verify", steps: [H("signed, current, and what is missing", "5 signed · 2 missing")] },
      { id: "1.4", name: "Retrieve", steps: [A("any record and its lineage in one search", "batch record and its lineage opened")] },
    ],
  },
  {
    n: 2,
    name: "Agent - Production",
    icon: "gauge",
    hook: "The batch record writes itself as the batch runs",
    subs: [
      { id: "2.1", name: "Dispense", steps: [A("raw material weighed and issued against the batch", "42 of 42 lots issued at 07:20")] },
      { id: "2.2", name: "Record", steps: [A("the batch manufacturing record, step by step", "step 6 of 9 · extraction 4 h of 6 h")] },
      { id: "2.3", name: "Test", steps: [A("in-process and finished QC against specification", "3 of 5 in-process checks in limit")] },
      { id: "2.4", name: "Release", steps: [H("the QA decision with its sign-off trail", "waits on Test")] },
    ],
  },
  {
    n: 3,
    name: "Agent - Stock",
    icon: "truck",
    hook: "One stock pool behind every channel",
    subs: [
      { id: "3.1", name: "Reconcile", steps: [A("the books against the godown", "books 5,208 · godown 5,196 · 12 short")] },
      { id: "3.2", name: "Expiry", steps: [A("what is near expiry, and what to do with it", "6 lots before March · ₹2,14,800")] },
      { id: "3.3", name: "Trace", steps: [A("which batch went to which party, in one search", "62 batches traced · no lot under recall")] },
      { id: "3.4", name: "Dispatch", steps: [H("orders out with the invoice and the paperwork", "34 open orders · 12 shippable today")] },
    ],
  },
  {
    n: 4,
    name: "Agent - Compliance",
    icon: "clipcheck",
    hook: "Nothing expires without a warning first",
    subs: [
      { id: "4.1", name: "Register", steps: [A("every licence, audit action, deviation and complaint", "7 licences · 5 actions · 2 deviations")] },
      { id: "4.2", name: "Assign", steps: [A("an owner and a date on each", "every open action has both")] },
      { id: "4.3", name: "Watch", steps: [A("a warning before the date, not after", "1 licence due in 7 days · 2 past due")] },
      { id: "4.4", name: "Evidence", steps: [H("the pack an inspector asks for", "9 of 11 documents ready")] },
    ],
  },
];

export interface OutRow { k: string; v: string; tone?: "blue" | "orange" }
export interface OutCard { title: string; icon: string; rows?: OutRow[]; files?: { name: string; meta: string }[]; risks?: string[]; links?: { name: string; meta: string }[]; editor?: string; grid?: { columns: string[]; rows: string[][] } }

export const OUTPUTS: Record<string, OutCard[]> = {
  "1.1": [{ title: "Document register", icon: "sheet", rows: [
    { k: "Documents held", v: "148" }, { k: "Registers", v: "6" },
    { k: "Versioned this month", v: "26", tone: "blue" }, { k: "Missing or overdue", v: "3", tone: "orange" } ] }],
  "1.2": [{ title: "Records for BATCH/2026/0142", icon: "table", grid: {
    columns: ["Record", "Version", "Signed by", "Status"],
    rows: [
      ["BMR/0142", "v3.1", "Production + QA", "In force"],
      ["MFR/01", "v3.1", "QA Head", "In force"],
      ["CoA/GRN/1191", "1.0", "Supplier A", "In force"],
      ["QC/2026/0312", "1.0", "Lab Analyst", "In force"],
      ["CoA/GRN/1188", "-", "-", "Missing"] ] } }],
  "1.3": [{ title: "Sign-off and gaps", icon: "clipcheck", rows: [
    { k: "Prepared", v: "Production Supervisor" }, { k: "Checked", v: "Shift Chemist" },
    { k: "QA review", v: "Waiting", tone: "orange" }, { k: "Release", v: "Blocked", tone: "orange" } ],
    risks: ["CoA for GRN/2026/1188 is 1 day late", "Balance B-04 calibration is 85 days overdue"] }],
  "1.4": [{ title: "Record lineage", icon: "link", links: [
    { name: "GRN/2026/1188", meta: "Goods receipt" }, { name: "QC/2026/0312", meta: "QC result" },
    { name: "INV/2026/0412", meta: "Invoice" }, { name: "Lot B-2211", meta: "Finished goods" } ] }],

  "2.1": [{ title: "Dispensing", icon: "sheet", rows: [
    { k: "Lots issued", v: "42 of 42" }, { k: "Short lots", v: "3", tone: "orange" },
    { k: "Substituted", v: "1 (Amalaki, lot 1191)", tone: "blue" }, { k: "Closed at", v: "07:20" } ] }],
  "2.2": [{ title: "Batch record", icon: "table", grid: {
    columns: ["Step", "Time", "Operator", "Status"],
    rows: [
      ["Weighing", "06:40", "Production Supervisor", "Done"],
      ["Dispensing", "07:20", "Store Keeper", "Done"],
      ["Extraction", "4 h of 6 h", "Production Supervisor", "Running"],
      ["Honey addition", "-", "-", "Pending"] ] } }],
  "2.3": [{ title: "QC parameters", icon: "gauge", rows: [
    { k: "Total ash", v: "3.4% (limit 5.0%)", tone: "blue" },
    { k: "Acid insoluble ash", v: "0.6% (limit 1.0%)", tone: "blue" },
    { k: "Alcohol soluble extract", v: "68% (min 60%)", tone: "blue" },
    { k: "Lead", v: "0.8 ppm (limit 10)", tone: "blue" } ] }],
  "2.4": [{ title: "Release", icon: "clipcheck", rows: [
    { k: "Batch", v: "BATCH/2026/0151" }, { k: "Yield", v: "486.5 kg · 97.3%" },
    { k: "QA decision", v: "Not started", tone: "orange" } ],
    risks: ["Release waits on the finished-product test"] }],

  "3.1": [{ title: "Reconciliation", icon: "table", rows: [
    { k: "Books", v: "5,208 units" }, { k: "Godown", v: "5,196 units" },
    { k: "Difference", v: "12 units", tone: "orange" } ] }],
  "3.2": [{ title: "Expiry before March", icon: "table", grid: {
    columns: ["Formulation", "Lot", "Pack", "Qty", "Expires"],
    rows: [
      ["Maha Narayana Taila", "B-2211", "200 ml", "186", "02-02-2027"],
      ["Kunkumadi Taila", "B-2190", "100 ml", "94", "18-02-2027"],
      ["Ashwagandhadi Lehyam", "B-2177", "500 g", "62", "24-02-2027"],
      ["Triphala Churna", "B-2168", "250 g", "210", "28-02-2027"] ] } }],
  "3.3": [{ title: "Trace", icon: "link", links: [
    { name: "B-2211 · 186 bottles", meta: "In stores" }, { name: "B-2190 · 94 bottles", meta: "Distributor B" },
    { name: "B-2168 · 210 bottles", meta: "Distributor C" } ] }],
  "3.4": [{ title: "Dispatch today", icon: "send", files: [
    { name: "SO-2026-0871.pdf", meta: "Packed" }, { name: "INV-2026-0412.pdf", meta: "Raised" },
    { name: "Eway-2918-4471.pdf", meta: "Attached" } ],
    rows: [{ k: "Orders out", v: "12" }, { k: "Value", v: "₹4,62,900", tone: "blue" }] }],

  "4.1": [{ title: "Register", icon: "table", grid: {
    columns: ["Licence", "Authority", "Number", "Valid till"],
    rows: [
      ["Manufacturing 25-D", "State drug control", "PLACEHOLDER/25D/0000", "31-03-2027"],
      ["GMP 26-D", "State drug control", "PLACEHOLDER/26D/0000", "31-03-2028"],
      ["Factory licence", "Factories department", "PLACEHOLDER/FL/0000", "31-12-2026"] ] } }],
  "4.2": [{ title: "Owners and dates", icon: "clipcheck", rows: [
    { k: "Open actions", v: "5" }, { k: "With an owner", v: "5", tone: "blue" },
    { k: "Past their date", v: "2", tone: "orange" } ] }],
  "4.3": [{ title: "Watch", icon: "alert", rows: [
    { k: "Factory licence", v: "due in 7 days", tone: "orange" },
    { k: "Pest control records", v: "past due 6 days", tone: "orange" },
    { k: "Legal metrology", v: "due 31-01-2027" } ],
    risks: ["Renewal filing has not started"] }],
  "4.4": [{ title: "Inspection pack", icon: "files", files: [
    { name: "Licences.pdf", meta: "7 pages" }, { name: "Audit actions.pdf", meta: "Ready" },
    { name: "Batch records.pdf", meta: "Building" } ] }],
};

export const CHAT_START: [string, string][] = [
  ["ai", "Four agents are ready: Documents, Production, Stock and dispatch, Compliance."],
  ["ai", "Pick one in the rail, or ask a question and I will read the plant's records."],
];
export const REVIEW_LINE: Record<number, string> = {
  1: "Documents is ready. Review the record and approve to file it.",
  2: "Production is ready. Review the batch record and approve the release.",
  3: "Stock and dispatch is ready. Review the lots and approve the dispatch.",
  4: "Compliance is ready. Review the evidence pack and approve it.",
};
export const HOOK_LINE = (fromName: string, toName: string) =>
  `${fromName} approved. The output has passed to ${toName} - starting now.`;

// What the MD asks when an agent starts, and the first thing it says back.
export const AGENT_ASK: Record<number, { q: string; a: string }> = {
  1: { q: "Find everything we hold for batch BATCH/2026/0142 and tell me what is missing before release.",
       a: "Seven records for this batch. Five signed, two missing." },
  2: { q: "Start the next Chyawanprash batch, 500 kg, on the same batch record.",
       a: "BATCH/2026/0151 is open on the same batch record. 42 lots picked, three short." },
  3: { q: "What expires before March, and what can we still ship this week?",
       a: "Six lots expire before March, 2,14,800 at MRP. Four can go this week, two are held." },
  4: { q: "What needs renewing or closing this quarter?",
       a: "The factory licence is due in 7 days. Five audit actions are open, two past their date." },
};

// What the agent says as its steps finish: index 0 is the first answer, 1-3 are
// the turns after the next steps, 4 is the ask at review.
export const AGENT_TALK: Record<number, string[]> = {
  1: [
    "Seven records for this batch. Five signed, two missing.",
    "The batch folder has its batch record, the manufacturing record, two supplier certificates, two QC reports and one goods receipt note.",
    "Five are signed and current. One supplier certificate is missing, and the goods receipt note is on an old version.",
    "Every one of them opens from a single search, with the version it was signed on and who signed it.",
    "The two gaps are listed. Approve and I will file the pack against the batch and hold the release until the missing certificate arrives.",
  ],
  2: [
    "BATCH/2026/0151 is open on the same batch record. 42 lots picked, three short.",
    "Dispense list for 500 kg: 42 lots, three short, two swapped for the same specification.",
    "The batch manufacturing record is filled up to the step we are on. Nothing gets written in after the fact.",
    "In-process results are inside specification. The finished sample is with the analyst.",
    "The batch record and the QC sheet are ready for release. Approve and it goes in with your name on the trail.",
  ],
  3: [
    "Six lots expire before March, 2,14,800 at MRP. Four can go this week, two are held.",
    "The books and the godown disagree on six lots. Four are a location error, two are a real shortfall of 240 packs.",
    "The six lots are listed by batch, pack and value, with what each is worth if it moves this week.",
    "Every dispatch of this batch is listed by party, invoice and date, from one search.",
    "Invoice, e-way and LR are drafted for Distributor A. Approve and they go out with the goods.",
  ],
  4: [
    "The factory licence is due in 7 days. Five audit actions are open, two past their date.",
    "Fourteen open items: licences, audit actions, deviations and complaints.",
    "Each one now has an owner and a date. Two are past their date, both with QA.",
    "The factory licence is due in 7 days and the GMP renewal in 24. Both will warn before the date, not after.",
    "The inspection pack is together: licence, last audit, closed deviations and the complaint log. Approve and I will file it.",
  ],
};

// The right pane is an ERP record: columns, rows, a status column and a sign-off.
// Each row names the step that produces it, so the record fills as the run goes.
// detail is what opens when a row is clicked: versions, who signed, and lineage.
export interface ErpRow { cells: string[]; stage: number; detail?: { k: string; v: string }[] }
export interface ErpRecordDef {
  title: string;
  subtitle: string;
  columns: string[];
  rows: ErpRow[];
  signoff: { role: string; who: string }[];
  recent: string[];
}

export const RECORDS: Record<number, ErpRecordDef> = {
  1: {
    title: "Product and batch record",
    subtitle: "Every paper in, coded and versioned, against BATCH/2026/0142",
    columns: ["Record", "Type", "Version", "Signed by", "Status"],
    rows: [
      { cells: ["BMR/0142", "Batch record", "v3.1", "Production + QA", "In force"], stage: 0,
        detail: [{ k: "Version", v: "v3.1, current" }, { k: "Replaced", v: "v3.0, superseded 12 Nov 26" }, { k: "Signed by", v: "Production Supervisor and QA Head, 12 Nov 26" }, { k: "Covers", v: "BATCH/2026/0142, BATCH/2026/0149" }, { k: "Raised from", v: "MFR/01 v3.1" }] },
      { cells: ["MFR/01", "Manufacturing record", "v3.1", "QA Head", "In force"], stage: 0,
        detail: [{ k: "Version", v: "v3.1, current" }, { k: "Replaced", v: "v3.0, withdrawn 04 Nov 26" }, { k: "Signed by", v: "QA Head, 12 Nov 26" }, { k: "Covers", v: "Chyawanprash 500 g" }, { k: "Raised from", v: "Spec/CP-50 v2.1" }] },
      { cells: ["CoA/GRN/1191", "Supplier CoA", "1.0", "Supplier A", "In force"], stage: 1,
        detail: [{ k: "Version", v: "1.0, current" }, { k: "Replaced", v: "none, first issue" }, { k: "Signed by", v: "Supplier A, 09 Nov 26" }, { k: "Covers", v: "Lot SL/2026/0418" }, { k: "Raised from", v: "GRN/2026/0088" }] },
      { cells: ["QC/2026/0312", "QC report", "1.0", "Lab Analyst", "In force"], stage: 1,
        detail: [{ k: "Version", v: "1.0, current" }, { k: "Replaced", v: "none, first issue" }, { k: "Signed by", v: "Lab Analyst, 14 Nov 26" }, { k: "Covers", v: "BATCH/2026/0142" }, { k: "Raised from", v: "BMR/0142 v3.1" }] },
      { cells: ["Spec/CP-50", "Specification", "v2.1", "QA Head", "In force"], stage: 2,
        detail: [{ k: "Version", v: "v2.1, current" }, { k: "Replaced", v: "v2.0, superseded 02 Aug 26" }, { k: "Signed by", v: "QA Head, 02 Aug 26" }, { k: "Covers", v: "Chyawanprash 500 g" }, { k: "Raised from", v: "product master CP-50" }] },
      { cells: ["Artwork/CP-500", "Artwork", "v1.4", "Marketing", "Superseded"], stage: 2,
        detail: [{ k: "Version", v: "v1.4, superseded" }, { k: "Replaced by", v: "v1.5, in approval" }, { k: "Signed by", v: "Marketing, 21 Jul 26" }, { k: "Covers", v: "Chyawanprash 500 g carton" }, { k: "Raised from", v: "Spec/CP-50 v2.1" }] },
      { cells: ["CoA/GRN/1188", "Supplier CoA", "-", "-", "Missing"], stage: 3,
        detail: [{ k: "Version", v: "none held" }, { k: "Expected", v: "from Supplier A with lot SL/2026/0392" }, { k: "Signed by", v: "not signed" }, { k: "Blocks", v: "release of BATCH/2026/0142" }, { k: "Chased", v: "twice, last on 18 Nov 26" }] },
      { cells: ["GRN/2026/0088", "Goods receipt", "v1.0", "Stores", "Overdue"], stage: 3,
        detail: [{ k: "Version", v: "v1.0, current" }, { k: "Replaced", v: "none, first issue" }, { k: "Signed by", v: "Stores, 06 Nov 26" }, { k: "Overdue", v: "review was due 06 Dec 26" }, { k: "Raised from", v: "purchase order PO/2026/0217" }] },
    ],
    signoff: [
      { role: "Prepared by", who: "Agent - Product" },
      { role: "Checked by", who: "QA Head" },
      { role: "Approved by", who: "Managing Director" },
    ],
    recent: ["BATCH/2026/0151", "BATCH/2026/0149", "BATCH/2026/0142", "BATCH/2026/0139"],
  },
  2: {
    title: "Batch manufacturing",
    subtitle: "Dispensed, recorded and tested against BMR/0142 v3.1",
    columns: ["Batch", "Product", "Dispensed", "Stage", "Status"],
    rows: [
      { cells: ["BATCH/2026/0151", "Chyawanprash 500 g", "486 of 500 kg", "Dispensed", "In progress"], stage: 0,
        detail: [{ k: "Version", v: "BMR/0142 v3.1" }, { k: "Dispensed", v: "42 lots, 3 short, 2 substituted" }, { k: "Signed by", v: "Production Supervisor, today" }, { k: "Next", v: "mixing, step 4 of 12" }] },
      { cells: ["BATCH/2026/0152", "Ashwagandha 250 mg", "250 of 250 kg", "Mfg complete", "Awaiting QC"], stage: 0,
        detail: [{ k: "Version", v: "BMR/0151 v2.0" }, { k: "Dispensed", v: "18 lots, none short" }, { k: "Signed by", v: "Shift Chemist, today" }, { k: "Next", v: "finished goods sample to the lab" }] },
      { cells: ["BATCH/2026/0149", "Chyawanprash 500 g", "500 of 500 kg", "Released", "Released"], stage: 1,
        detail: [{ k: "Version", v: "BMR/0142 v3.0" }, { k: "Dispensed", v: "42 lots, none short" }, { k: "Signed by", v: "QA Head, 18 Nov 26" }, { k: "Next", v: "none, released to stock" }] },
      { cells: ["BATCH/2026/0147", "Triphala 60 tab", "178 of 180 kg", "QC", "In process"], stage: 1,
        detail: [{ k: "Version", v: "BMR/0148 v2.2" }, { k: "Dispensed", v: "16 lots, 2 short" }, { k: "Signed by", v: "Shift Chemist, 16 Nov 26" }, { k: "Next", v: "QC result, due today" }] },
      { cells: ["BATCH/2026/0144", "Brahmi syrup 200 ml", "400 of 400 L", "Released", "Released"], stage: 2,
        detail: [{ k: "Version", v: "BMR/0145 v1.9" }, { k: "Dispensed", v: "12 lots, none short" }, { k: "Signed by", v: "QA Head, 11 Nov 26" }, { k: "Next", v: "none, released to stock" }] },
      { cells: ["BATCH/2026/0142", "Chyawanprash 500 g", "500 of 500 kg", "Released", "Released"], stage: 2,
        detail: [{ k: "Version", v: "BMR/0142 v3.0" }, { k: "Dispensed", v: "42 lots, none short" }, { k: "Signed by", v: "QA Head, 12 Nov 26" }, { k: "Next", v: "none, one supplier certificate still missing" }] },
      { cells: ["BATCH/2026/0138", "Ashwagandha 250 mg", "244 of 250 kg", "Hold", "Deviation"], stage: 3,
        detail: [{ k: "Version", v: "BMR/0151 v1.8" }, { k: "Dispensed", v: "18 lots, 6 kg short" }, { k: "Signed by", v: "Shift Chemist, 02 Nov 26" }, { k: "Next", v: "deviation DEV/2026/07 with QA" }] },
    ],
    signoff: [
      { role: "Prepared by", who: "Agent - Production" },
      { role: "Checked by", who: "Shift Chemist" },
      { role: "Approved by", who: "Managing Director" },
    ],
    recent: ["BATCH/2026/0151", "BATCH/2026/0152", "BATCH/2026/0149", "BATCH/2026/0147"],
  },
  3: {
    title: "Stock and expiry",
    subtitle: "Books against the godown, with what is near expiry",
    columns: ["Batch", "Pack", "Godown", "Expiry", "Qty", "Status"],
    rows: [
      { cells: ["BATCH/2026/0151", "Chyawanprash 500 g", "Godown 1", "Mar 28", "1,240", "In stock"], stage: 0,
        detail: [{ k: "Value at MRP", v: "4,96,000" }, { k: "Last counted", v: "20 Nov 26" }, { k: "Next", v: "none" }] },
      { cells: ["BATCH/2026/0149", "Chyawanprash 500 g", "Godown 1", "Jan 28", "860", "In stock"], stage: 0,
        detail: [{ k: "Value at MRP", v: "3,44,000" }, { k: "Last counted", v: "20 Nov 26" }, { k: "Next", v: "none" }] },
      { cells: ["BATCH/2026/0142", "Chyawanprash 500 g", "Godown 2", "Dec 26", "480", "Near expiry"], stage: 1,
        detail: [{ k: "Value at MRP", v: "1,92,000" }, { k: "Last counted", v: "18 Nov 26" }, { k: "Next", v: "ship before 31 Dec 26" }] },
      { cells: ["BATCH/2026/0139", "Triphala 60 tab", "Godown 2", "Feb 27", "2,400", "In stock"], stage: 1,
        detail: [{ k: "Value at MRP", v: "2,64,000" }, { k: "Last counted", v: "18 Nov 26" }, { k: "Next", v: "none" }] },
      { cells: ["BATCH/2026/0121", "Brahmi syrup 200 ml", "Godown 3", "Jan 27", "610", "Near expiry"], stage: 2,
        detail: [{ k: "Value at MRP", v: "1,52,500" }, { k: "Last counted", v: "17 Nov 26" }, { k: "Next", v: "offer to Distributor C" }] },
      { cells: ["BATCH/2026/0118", "Ashwagandha 250 mg", "Godown 3", "Nov 26", "320", "Quarantine"], stage: 2,
        detail: [{ k: "Value at MRP", v: "96,000" }, { k: "Reason", v: "deviation DEV/2026/07" }, { k: "Next", v: "QA decision" }] },
      { cells: ["BATCH/2026/0114", "Chyawanprash 500 g", "Godown 1", "Oct 26", "140", "Expired"], stage: 3,
        detail: [{ k: "Value at MRP", v: "56,000" }, { k: "Last counted", v: "16 Nov 26" }, { k: "Next", v: "destroy, certificate needed" }] },
    ],
    signoff: [
      { role: "Prepared by", who: "Agent - Stock" },
      { role: "Checked by", who: "Stores In-charge" },
      { role: "Approved by", who: "Managing Director" },
    ],
    recent: ["BATCH/2026/0151", "BATCH/2026/0142", "BATCH/2026/0121", "BATCH/2026/0118"],
  },
  4: {
    title: "Compliance register",
    subtitle: "Licences, audits, deviations and complaints, each with an owner and a date",
    columns: ["Item", "Type", "Owner", "Due", "Status"],
    rows: [
      { cells: ["Factory licence", "Licence", "QA Head", "31 Dec 26", "Due in 7 days"], stage: 0,
        detail: [{ k: "Number", v: "PLACEHOLDER/FL/0000" }, { k: "Issued by", v: "Factories department" }, { k: "Owner", v: "QA Head" }, { k: "Next", v: "renewal filed, receipt awaited" }] },
      { cells: ["GMP certificate", "Licence", "QA Head", "17 Jan 27", "Due in 24 days"], stage: 0,
        detail: [{ k: "Number", v: "PLACEHOLDER/GMP/0000" }, { k: "Issued by", v: "State licensing authority" }, { k: "Owner", v: "QA Head" }, { k: "Next", v: "audit slot to be booked" }] },
      { cells: ["Audit action 12", "Audit", "Production Supervisor", "20 Dec 26", "Overdue"], stage: 1,
        detail: [{ k: "Raised by", v: "internal audit, 04 Nov 26" }, { k: "Owner", v: "Production Supervisor" }, { k: "Evidence", v: "training record not yet filed" }] },
      { cells: ["Audit action 15", "Audit", "Stores In-charge", "05 Jan 27", "Open"], stage: 1,
        detail: [{ k: "Raised by", v: "internal audit, 04 Nov 26" }, { k: "Owner", v: "Stores In-charge" }, { k: "Evidence", v: "godown layout drawing" }] },
      { cells: ["DEV/2026/07", "Deviation", "QA Head", "28 Dec 26", "Closed"], stage: 2,
        detail: [{ k: "Batch", v: "BATCH/2026/0138" }, { k: "Closed by", v: "QA Head, 19 Nov 26" }, { k: "Root cause", v: "weighing balance calibration" }] },
      { cells: ["CMP/2026/03", "Complaint", "QA Head", "30 Dec 26", "Open"], stage: 2,
        detail: [{ k: "Party", v: "Distributor B" }, { k: "Batch", v: "BATCH/2026/0121" }, { k: "Next", v: "reply drafted, awaiting QA" }] },
      { cells: ["Drug licence 20B", "Licence", "Regulatory", "14 Feb 27", "In force"], stage: 3,
        detail: [{ k: "Number", v: "PLACEHOLDER/DL/0000" }, { k: "Issued by", v: "State licensing authority" }, { k: "Owner", v: "Regulatory" }] },
    ],
    signoff: [
      { role: "Prepared by", who: "Agent - Compliance" },
      { role: "Checked by", who: "QA Head" },
      { role: "Approved by", who: "Managing Director" },
    ],
    recent: ["Factory licence", "GMP certificate", "DEV/2026/07", "CMP/2026/03"],
  },
};
