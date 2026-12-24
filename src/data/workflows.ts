/**
 * The four workflows, in one place.
 *
 * This file is the only thing that has to change when the flow changes.
 * The shell, the panes, the assistant and the approval behaviour read from
 * here and do not need to be touched.
 *
 * All data is mock. Company, people, suppliers, distributors, licence numbers
 * and document numbers are placeholders.
 */

export type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'mute'

export type Cell = string | { text: string; badge: Tone }

export type Step = { id: string; label: string; line: string }

export type Msg = { from: 'md' | 'ai'; text: string; chips?: string[] }

export type Progress = {
  title: string
  rows: { label: string; detail: string; tone?: Tone }[]
}

export type Approval = {
  title: string
  detail: string
  primary: string
  secondary: string
  note: string
}

export type Block =
  | {
      kind: 'doc'
      title: string
      sub: string
      status: { text: string; tone: Tone }
      fields: { k: string; v: string }[]
      section: { title: string; badge: { text: string; tone: Tone }; body: string; lines: { k: string; v: string }[] }
    }
  | { kind: 'table'; title: string; sub?: string; columns: string[]; rows: Cell[][] }
  | { kind: 'list'; title: string; sub?: string; items: { title: string; detail: string; badge?: { text: string; tone: Tone } }[] }
  | { kind: 'kv'; title: string; sub?: string; items: { k: string; v: string }[] }
  | { kind: 'chips'; title: string; sub?: string; items: string[] }

export type Workflow = {
  id: string
  name: string
  blurb: string
  icon: 'file' | 'flask' | 'truck' | 'badge'
  steps: Step[]
  messages: Msg[]
  progress: Progress
  approval: Approval
  output: Block[]
  askPlaceholder: string
  reply: string
  tabs: string[]
}

export const DOCUMENTS: Workflow = {
  id: 'documents',
  name: 'Documents',
  blurb: 'Find, version and sign off any record',
  icon: 'file',
  tabs: ['Document', 'Versions', 'Missing'],
  askPlaceholder: 'Ask about documents, batches or licences…',
  steps: [
    { id: 'intake', label: 'Intake', line: 'every paper in, coded and versioned' },
    { id: 'classify', label: 'Classify', line: 'what it is, which product, which batch' },
    { id: 'verify', label: 'Verify', line: 'signed, current, and what is missing' },
    { id: 'retrieve', label: 'Retrieve', line: 'any record and its lineage in one search' },
  ],
  messages: [
    { from: 'md', text: 'Find everything we hold for batch BATCH/2026/0142, and tell me what is missing before it can be released.' },
    { from: 'ai', text: 'Seven records exist for that batch. Five are signed and in force, two are missing.', chips: ['7 records found', '5 signed', '2 missing'] },
    {
      from: 'ai',
      text: 'The Ashwagandha CoA for lot GRN/2026/1188 has not arrived from Supplier A. It is 1 day late. Balance B-04 is 85 days past calibration, and it weighed three lots into this batch.',
    },
  ],
  progress: {
    title: 'Checked 148 controlled documents and 42 lot records',
    rows: [
      { label: 'Intake', detail: '148 documents in 6 registers', tone: 'ok' },
      { label: 'Classify', detail: 'BMR, MFR, 2 CoA, 2 QC, 1 GRN', tone: 'ok' },
      { label: 'Verify', detail: '5 signed and in force · 2 missing', tone: 'bad' },
      { label: 'Retrieve', detail: 'Batch record and its lineage opened', tone: 'info' },
    ],
  },
  approval: {
    title: 'Release is blocked until the CoA is filed',
    detail: 'QA cannot sign the batch record without the lot certificate. Chase the supplier, or hold the batch and notify QA now?',
    primary: 'Chase supplier',
    secondary: 'Hold the batch',
    note: 'Nothing is sent until you approve',
  },
  reply: 'I have re-read the register. Nothing else on this batch has changed since 12:41: the same two papers are open, and both are with their owners.',
  output: [
    {
      kind: 'doc',
      title: 'BMR/0142 · Batch record',
      sub: 'Controlled copy · effective 12-12-2026 · 14 pages',
      status: { text: 'Approved', tone: 'ok' },
      fields: [
        { k: 'Product', v: 'Chyawanprash' },
        { k: 'Batch size', v: '500 kg' },
        { k: 'Manufactured', v: '12-12-2026' },
        { k: 'Best before', v: '11-12-2028' },
        { k: 'Batch', v: 'BATCH/2026/0142' },
        { k: 'BMR version', v: 'v3.1' },
        { k: 'Licence', v: 'PLACEHOLDER/25D/0000' },
        { k: 'Pages', v: '14' },
      ],
      section: {
        title: 'Section 3 · Manufacturing instructions',
        badge: { text: 'Signed', tone: 'ok' },
        body: 'Chyawanprash 500 kg · 42 herb and excipient lots traced in. Honey added at 62 degrees after the decoction is reduced to one quarter volume. Saffron and ghee added at the end, below 45 degrees.',
        lines: [
          { k: 'Weighed by', v: 'Production Supervisor · 12-12-2026 06:40' },
          { k: 'Yield', v: '486.5 kg against 500 kg · 97.3%' },
        ],
      },
    },
    {
      kind: 'table',
      title: 'Sign-off trail',
      sub: '3 steps · 1 waiting',
      columns: ['Step', 'Person', 'Date', 'Status'],
      rows: [
        ['Prepared', 'Production Supervisor', '12-12-2026', { text: 'Signed', badge: 'ok' }],
        ['Checked', 'Shift Chemist', '12-12-2026', { text: 'Signed', badge: 'ok' }],
        ['QA review', 'QA Head', '13-12-2026', { text: 'Waiting', badge: 'warn' }],
      ],
    },
    {
      kind: 'list',
      title: 'Version history',
      sub: 'Last 3 changes',
      items: [
        { title: 'v3.1 · Honey quantity revised to 62 kg', detail: '12-12-2026 · Production and QA' },
        { title: 'v3.0 · Annual review, 42-herb blend reconciled', detail: '04-08-2026 · QA Head' },
        { title: 'v2.4 · Decoction time corrected to 6 h', detail: '11-02-2026 · QA Head' },
      ],
    },
    {
      kind: 'table',
      title: 'Missing before release',
      sub: 'Blocks QA release',
      columns: ['Record', 'Owner', 'Due', 'Status'],
      rows: [
        ['CoA · GRN/2026/1188 Ashwagandha root', 'Supplier A', '25-12-2026', { text: '1 day late', badge: 'bad' }],
        ['Calibration · balance B-04', 'Engineering', '30-09-2026', { text: '85 days late', badge: 'bad' }],
      ],
    },
    {
      kind: 'chips',
      title: 'Linked records',
      sub: 'Same batch, other registers',
      items: ['GRN/2026/1188', 'QC/2026/0312', 'MFR/01', 'INV/2026/0412', 'BATCH/2026/0142', 'Lot B-2211'],
    },
  ],
}

export const PRODUCTION: Workflow = {
  id: 'production',
  name: 'Production',
  blurb: 'Raw material in, batch record, QC release',
  icon: 'flask',
  tabs: ['Batch record', 'QC', 'Yield'],
  askPlaceholder: 'Ask about a batch, a lot or a yield…',
  steps: [
    { id: 'dispense', label: 'Dispense', line: 'raw material weighed and issued against the batch' },
    { id: 'record', label: 'Record', line: 'the batch manufacturing record, step by step' },
    { id: 'test', label: 'Test', line: 'in-process and finished QC against specification' },
    { id: 'release', label: 'Release', line: 'the QA decision with its sign-off trail' },
  ],
  messages: [
    { from: 'md', text: 'Start the next Chyawanprash batch, 500 kg, on the same batch record.' },
    {
      from: 'ai',
      text: 'Batch BATCH/2026/0151 is created against BMR/0142 v3.1. 42 herb and excipient lots are allocated. Three are short: Amalaki 12 kg, ghee 8 kg, honey 25 kg.',
      chips: ['42 lots allocated', '3 short', 'BMR v3.1'],
    },
    {
      from: 'ai',
      text: 'Amalaki lot GRN/2026/1204 arrives tomorrow morning. Lot GRN/2026/1191 is in stores now with a CoA valid to 08-2027, and it is the same supplier and grade. Substituting it starts the batch today.',
    },
  ],
  progress: {
    title: 'Batch BATCH/2026/0151 · Chyawanprash 500 kg',
    rows: [
      { label: 'Dispense', detail: '42 of 42 lots weighed and issued at 07:20', tone: 'ok' },
      { label: 'Record', detail: 'batch record step 6 of 9 · extraction 4 h of 6 h', tone: 'info' },
      { label: 'Test', detail: '3 of 5 in-process checks done · all in limit', tone: 'info' },
      { label: 'Release', detail: 'not started · waits on Test', tone: 'mute' },
    ],
  },
  approval: {
    title: 'Substitute lot GRN/2026/1191 for Amalaki',
    detail: 'Same supplier, same grade, CoA in force to 08-2027. Substituting keeps the batch on today\'s plan instead of waiting for tomorrow\'s delivery.',
    primary: 'Use lot 1191',
    secondary: 'Wait for 1204',
    note: 'The change is written into the batch record',
  },
  reply: 'The batch is at the extraction stage, 4 hours in, and the last in-process check was within limit. Nothing has been released: QA release is the next approval.',
  output: [
    {
      kind: 'kv',
      title: 'Batch at a glance',
      sub: 'BATCH/2026/0151 · Chyawanprash 500 kg',
      items: [
        { k: 'Started', v: '24-12-2026 06:40' },
        { k: 'Batch record', v: 'BMR/0142 v3.1' },
        { k: 'Lots traced in', v: '42' },
        { k: 'Expected yield', v: '486 kg' },
        { k: 'Stage', v: 'Extraction' },
        { k: 'Operator', v: 'Production Supervisor' },
      ],
    },
    {
      kind: 'table',
      title: 'In-process checks',
      sub: 'Against BMR/0142 v3.1',
      columns: ['Check', 'Limit', 'Result', 'Status'],
      rows: [
        ['Decoction volume', '1/4 of start', '1/4 at 4 h', { text: 'In limit', badge: 'ok' }],
        ['Temperature', '95–100 °C', '98 °C', { text: 'In limit', badge: 'ok' }],
        ['pH', '4.5–5.5', '4.9', { text: 'In limit', badge: 'ok' }],
        ['Honey addition', 'below 65 °C', 'pending', { text: 'Pending', badge: 'warn' }],
        ['Net weight', '500 kg ± 2%', 'pending', { text: 'Pending', badge: 'mute' }],
      ],
    },
    {
      kind: 'table',
      title: 'QC parameters',
      sub: 'Chyawanprash finished product',
      columns: ['Parameter', 'Specification', 'Result', 'Status'],
      rows: [
        ['Total ash', 'not more than 5.0%', '3.4%', { text: 'Pass', badge: 'ok' }],
        ['Acid insoluble ash', 'not more than 1.0%', '0.6%', { text: 'Pass', badge: 'ok' }],
        ['Alcohol soluble extract', 'not less than 60%', '68%', { text: 'Pass', badge: 'ok' }],
        ['Total plate count', 'not more than 10⁴ cfu/g', '2.1 × 10³', { text: 'Pass', badge: 'ok' }],
        ['Lead', 'not more than 10 ppm', '0.8 ppm', { text: 'Pass', badge: 'ok' }],
      ],
    },
    {
      kind: 'list',
      title: 'Lot allocation',
      sub: 'Short lots at the top',
      items: [
        { title: 'Amalaki · 12 kg short', detail: 'GRN/2026/1204 arrives 25-12 · substitute 1191 available', badge: { text: 'Short', tone: 'warn' } },
        { title: 'Ghee · 8 kg short', detail: 'GRN/2026/1207 in quarantine · CoA pending', badge: { text: 'Short', tone: 'warn' } },
        { title: 'Honey · 25 kg short', detail: 'GRN/2026/1202 in stores, CoA in force', badge: { text: 'Covered', tone: 'ok' } },
        { title: 'Ashwagandha · 18 kg', detail: 'GRN/2026/1188 held · CoA missing', badge: { text: 'Held', tone: 'bad' } },
      ],
    },
  ],
}

export const STOCK: Workflow = {
  id: 'stock',
  name: 'Stock and dispatch',
  blurb: 'Expiry, three channels, orders',
  icon: 'truck',
  tabs: ['Expiry', 'Channels', 'Orders'],
  askPlaceholder: 'Ask about stock, expiry or an order…',
  steps: [
    { id: 'reconcile', label: 'Reconcile', line: 'the books against the godown' },
    { id: 'expiry', label: 'Expiry', line: 'what is near expiry, and what to do with it' },
    { id: 'trace', label: 'Trace', line: 'which batch went to which party, in one search' },
    { id: 'dispatch', label: 'Dispatch', line: 'orders out with the invoice and the paperwork' },
  ],
  messages: [
    { from: 'md', text: 'What expires before March, and what can we still ship this week?' },
    {
      from: 'ai',
      text: 'Six lots expire before March, ₹2,14,800 at MRP. Four can be shipped now. Two are in quarantine and cannot move until their CoA is filed.',
      chips: ['6 lots', '₹2,14,800', '4 shippable', '2 quarantined'],
    },
    {
      from: 'ai',
      text: '186 bottles of Maha Narayana Taila, lot B-2211, expire on 02-02-2027. Distributor B takes that pack size and has an open order for 120. Moving the lot this week clears it before the expiry window closes.',
    },
  ],
  progress: {
    title: 'Scanned 62 batches, 3 channels and 34 open orders',
    rows: [
      { label: 'Reconcile', detail: 'books 5,208 units · godown 5,196 · 12 short', tone: 'warn' },
      { label: 'Expiry', detail: '6 lots before March · ₹2,14,800 at MRP', tone: 'warn' },
      { label: 'Trace', detail: '62 batches traced · no lot under recall', tone: 'ok' },
      { label: 'Dispatch', detail: '34 open orders · 12 shippable today', tone: 'ok' },
    ],
  },
  approval: {
    title: 'Move 186 bottles of Maha Narayana Taila to Distributor B',
    detail: 'Lot B-2211 expires 02-02-2027. The distributor has an open order for 120 bottles; the balance moves to retail. This clears the lot inside the expiry window.',
    primary: 'Move the lot',
    secondary: 'Hold it',
    note: 'Dispatch note is raised after your approval',
  },
  reply: 'Nothing has moved since the scan. The six lots still expire before March, and the two quarantined lots are still waiting on their certificates.',
  output: [
    {
      kind: 'table',
      title: 'Expiry before March',
      sub: '6 lots · ₹2,14,800 at MRP',
      columns: ['Formulation', 'Lot', 'Pack', 'Qty', 'Expires', 'Status'],
      rows: [
        ['Maha Narayana Taila', 'B-2211', '200 ml', '186', '02-02-2027', { text: 'Ship now', badge: 'warn' }],
        ['Kunkumadi Taila', 'B-2190', '100 ml', '94', '18-02-2027', { text: 'Ship now', badge: 'warn' }],
        ['Ashwagandhadi Lehyam', 'B-2177', '500 g', '62', '24-02-2027', { text: 'Ship now', badge: 'warn' }],
        ['Triphala Churna', 'B-2168', '250 g', '210', '28-02-2027', { text: 'Ship now', badge: 'warn' }],
        ['Neelibhringadi Taila', 'B-2202', '100 ml', '48', '11-02-2027', { text: 'Quarantine', badge: 'bad' }],
        ['Shatpala Ghrita', 'B-2199', '150 g', '36', '19-02-2027', { text: 'Quarantine', badge: 'bad' }],
      ],
    },
    {
      kind: 'kv',
      title: 'One pool, three channels',
      sub: 'Finished goods stock, 24-12-2026',
      items: [
        { k: 'Own pharmacy', v: '1,240 units' },
        { k: 'Retail distributors', v: '3,860 units' },
        { k: 'Contract manufacturing', v: '820 units' },
        { k: 'In quarantine', v: '84 units' },
        { k: 'Reserved on orders', v: '612 units' },
        { k: 'Free to sell', v: '4,404 units' },
      ],
    },
    {
      kind: 'list',
      title: 'Orders ready to dispatch',
      sub: 'Stock allocated, paperwork complete',
      items: [
        { title: 'SO/2026/0874 · Distributor A', detail: 'Kochi · 6 items · ₹1,98,350', badge: { text: 'Awaiting stock', tone: 'warn' } },
        { title: 'SO/2026/0871 · Distributor C', detail: 'Bengaluru · 5 items · ₹1,42,850', badge: { text: 'Packed', tone: 'info' } },
        { title: 'SO/2026/0868 · Distributor D', detail: 'Hubballi · 7 items · ₹24,900', badge: { text: 'Dispatched', tone: 'ok' } },
        { title: 'SO/2026/0867 · Distributor E', detail: 'Belagavi · 5 items · ₹1,68,750', badge: { text: 'Invoiced', tone: 'ok' } },
      ],
    },
    {
      kind: 'list',
      title: 'Recall watch',
      sub: 'No lot under recall',
      items: [
        { title: 'Last mock recall · 18-09-2026', detail: '96% of the lot traced in 4 hours', badge: { text: 'Passed', tone: 'ok' } },
        { title: 'Traceability', detail: 'Every pack links to batch, lot and dispatch', badge: { text: 'Live', tone: 'info' } },
      ],
    },
  ],
}

export const COMPLIANCE: Workflow = {
  id: 'compliance',
  name: 'Compliance',
  blurb: 'Licences, audit actions, renewals',
  icon: 'badge',
  tabs: ['Licences', 'Audit', 'Renewals'],
  askPlaceholder: 'Ask about a licence, an audit or a renewal…',
  steps: [
    { id: 'register', label: 'Register', line: 'every licence, audit action, deviation and complaint' },
    { id: 'assign', label: 'Assign', line: 'an owner and a date on each' },
    { id: 'watch', label: 'Watch', line: 'a warning before the date, not after' },
    { id: 'evidence', label: 'Evidence', line: 'the pack an inspector asks for' },
  ],
  messages: [
    { from: 'md', text: 'What needs renewing or closing this quarter?' },
    {
      from: 'ai',
      text: 'The factory licence is due for renewal in 7 days. Five audit actions are still open, two of them past their date.',
      chips: ['7 licences', '1 due', '5 audit actions', '2 past due'],
    },
    {
      from: 'ai',
      text: 'The annual GMP self-inspection has no record this year. Last year\'s report is in the register, and the same eleven sections apply.',
    },
  ],
  progress: {
    title: 'Read 7 licences, 5 audit actions and 148 controlled documents',
    rows: [
      { label: 'Register', detail: '7 licences · 5 audit actions · 2 deviations', tone: 'ok' },
      { label: 'Assign', detail: 'every open action has an owner and a date', tone: 'ok' },
      { label: 'Watch', detail: '1 licence due in 7 days · 2 actions past due', tone: 'bad' },
      { label: 'Evidence', detail: 'inspection pack 9 of 11 documents ready', tone: 'warn' },
    ],
  },
  approval: {
    title: 'Raise this year\'s GMP self-inspection record',
    detail: 'SOP/QA/044 has no record for 2026. Creating it from last year\'s eleven sections gives QA something to sign before the audit.',
    primary: 'Create the record',
    secondary: 'Ask QA to write it',
    note: 'A person signs it; the assistant only prepares it',
  },
  reply: 'The licence dates have not moved. The factory licence is still the next one due, and the two past-due audit actions are still with Engineering.',
  output: [
    {
      kind: 'table',
      title: 'Licences and registrations',
      sub: '7 statutory licences on record',
      columns: ['Licence', 'Authority', 'Number', 'Valid till', 'Status'],
      rows: [
        ['Manufacturing licence · Form 25-D', 'State drug control', 'PLACEHOLDER/25D/0000', '31-03-2027', { text: 'Valid', badge: 'ok' }],
        ['GMP certificate · Form 26-D', 'State drug control', 'PLACEHOLDER/26D/0000', '31-03-2028', { text: 'Valid', badge: 'ok' }],
        ['Drug sale licence · Form 20-B', 'State drug control', 'PLACEHOLDER/20B/0000', '30-06-2027', { text: 'Valid', badge: 'ok' }],
        ['Factory licence', 'Factories department', 'PLACEHOLDER/FL/0000', '31-12-2026', { text: 'Due in 7 days', badge: 'warn' }],
        ['Consent to operate', 'Pollution control board', 'PLACEHOLDER/PCB/0000', '30-09-2027', { text: 'Valid', badge: 'ok' }],
        ['Fire safety certificate', 'Fire services', 'PLACEHOLDER/FS/0000', '14-08-2027', { text: 'Valid', badge: 'ok' }],
      ],
    },
    {
      kind: 'list',
      title: 'Open audit actions',
      sub: 'From the internal audit and the GMP inspection',
      items: [
        { title: 'Pest control records missing for November', detail: 'Internal audit 12-12-2026 · Engineering · due 31-12-2026', badge: { text: 'Open', tone: 'bad' } },
        { title: 'Retention samples not labelled by lot', detail: 'Internal audit 12-12-2026 · Lab Analyst · due 31-12-2026', badge: { text: 'Open', tone: 'bad' } },
        { title: 'Water testing frequency not met', detail: 'Internal audit 12-12-2026 · QA Head · due 15-01-2027', badge: { text: 'In progress', tone: 'info' } },
        { title: 'Weighing room humidity logger', detail: 'GMP inspection 04-09-2026 · Engineering · due 31-01-2027', badge: { text: 'In progress', tone: 'info' } },
      ],
    },
    {
      kind: 'table',
      title: 'Renewals ahead',
      sub: 'Next 100 days',
      columns: ['Date', 'Licence', 'Authority', 'Owner'],
      rows: [
        ['31-12-2026', 'Factory licence', 'Factories department', 'Engineering'],
        ['31-01-2027', 'Legal metrology registration', 'Legal metrology', 'Stores'],
        ['30-03-2027', 'Quarterly water testing', 'QC', 'QA Head'],
        ['31-03-2027', 'Manufacturing licence 25-D', 'State drug control', 'QA Head'],
      ],
    },
    {
      kind: 'kv',
      title: 'Audit readiness',
      sub: 'December 2026',
      items: [
        { k: 'Compliant', v: '92%' },
        { k: 'Licences valid', v: '6 of 7' },
        { k: 'Open actions', v: '5' },
        { k: 'Next renewal', v: '31-12-2026' },
        { k: 'Last inspection', v: '04-09-2026' },
        { k: 'Next inspection', v: 'in 97 days' },
      ],
    },
  ],
}

export const WORKFLOWS: Workflow[] = [DOCUMENTS, PRODUCTION, STOCK, COMPLIANCE]

export const PLANT = {
  company: 'Ayurvedic Manufacturing Co. Pvt Ltd',
  brand: 'AYUR MANUFACTURING',
  product: 'AI driven mini ERP',
  unit: 'Unit 1 · Industrial Estate',
  financialYear: 'FY 2026–27',
  user: 'Managing Director',
  initials: 'MD',
  licence: 'PLACEHOLDER/25D/0000',
  gmp: 'PLACEHOLDER/26D/0000',
  asOf: '24-12-2026 12:41',
}

export const COUNTS = { documents: 148, batches: 62, orders: 34, licences: 7 }
