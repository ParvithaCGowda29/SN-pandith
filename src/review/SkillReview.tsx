// Skills 2-9 review screens (18 Nov 2026): each skill ends at the human Action button
// (Product document: every skill's End line is "the human Action button; the hook then
// passes..."), so when a skill finishes its automated sub-skills the RIGHT output pane
// shows that skill's output for review, with the same BAM-style Approve pill as Skill 1.
// Right-pane outputs follow her 18 Nov 2026 list:
//   2 Extracted Data (Editable)  3 Supplier data  4 Distributor pricing  5 Report
//   6 Search online for templates  7 Compare  8 Costed parts list sheet
//   9 Superset dashboard (Downloadable 16 reports)
// All content is front-end demo data - the app banner already says "Demo - mock data,
// no backend", the template search visibly says it filters a local sample list, and
// every downloaded report file itself is marked as demo content.
import { Fragment, useMemo, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import {
  AllCommunityModule, ModuleRegistry, themeQuartz, colorSchemeLight, colorSchemeDark,
  type ColDef, type ICellRendererParams,
} from "ag-grid-community";
import { utils, writeFile } from "xlsx";
import {
  IconAlertTriangle, IconCircleCheckFilled, IconDownload, IconFileCheck,
  IconPlugConnected, IconSearch,
} from "@tabler/icons-react";
import { BomGrid } from "../bomgrid";
import { OUTPUTS } from "../data";

ModuleRegistry.registerModules([AllCommunityModule]);

/* ---------- shared review shell: output body + human Action button bar ---------- */

export function ReviewShell({
  nextSkillNo, onApprove, children,
}: {
  nextSkillNo: number;
  onApprove: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="isr">
      <div className="isr-body srv-body">{children}</div>
      <div className="isr-bar">
        <button className="bam-btn isr-approve" onClick={onApprove} title={`Approve this output and start Skill ${nextSkillNo}`}>
          <span className="bam-ico" aria-hidden><IconFileCheck size={16} /></span>
          <span>Approve</span>
        </button>
      </div>
    </div>
  );
}

function OutputTitle({ children }: { children: React.ReactNode }) {
  return <div className="srv-title">{children}</div>;
}

// Dense review-table theme, matching the plain BomGrid look.
// s1: match Skill 1's review grid (blue header band, dense Calibri rows) - Parvitha, 24 Nov.
function useSrvTheme(dark: boolean, s1?: boolean) {
  return useMemo(() => themeQuartz.withPart(dark ? colorSchemeDark : colorSchemeLight).withParams(s1
    ? { fontFamily: "Calibri, 'Segoe UI', Inter, sans-serif", fontSize: 11.5, headerFontSize: 11, headerFontWeight: 700,
        rowVerticalPaddingScale: 0.8, cellHorizontalPadding: 6, wrapperBorderRadius: 6,
        headerBackgroundColor: dark ? "#16263E" : "#E7F0F9",
        headerTextColor: dark ? "#E6EDF7" : "var(--ink)",
        borderColor: dark ? "#22395C" : "#DCE3EE",
        rowBorder: { color: dark ? "#1B2C48" : "#EDF2F8" } }
    : { fontFamily: "inherit", fontSize: 13, headerFontSize: 12, headerFontWeight: 600,
        rowVerticalPaddingScale: 1.2, wrapperBorderRadius: 8, cellHorizontalPadding: 6 }), [dark, s1]);
}

/* ---------- Skill 2: Extracted Data (Editable) ---------- */

interface AttrRow { id: string; assembly: string; attribute: string; value: string; unit: string; source: string; status: string }

const ATTR_ROWS: AttrRow[] = [
  { id: "1", assembly: "Assembly A", attribute: "Board outline", value: "120 x 80", unit: "mm", source: "Drawing sheet 1", status: "Extracted" },
  { id: "2", assembly: "Assembly A", attribute: "Layer count", value: "4", unit: "layers", source: "Drawing stackup", status: "Extracted" },
  { id: "3", assembly: "Assembly A", attribute: "Board thickness", value: "1.6", unit: "mm", source: "Title block", status: "Extracted" },
  { id: "4", assembly: "Assembly A", attribute: "Min hole size", value: "0.3", unit: "mm", source: "Drill table", status: "Extracted" },
  { id: "5", assembly: "Assembly A", attribute: "Surface finish", value: "ENIG", unit: "-", source: "Title block", status: "Extracted" },
  { id: "6", assembly: "Assembly A", attribute: "Impedance control", value: "", unit: "-", source: "-", status: "Gap" },
  { id: "7", assembly: "Assembly A", attribute: "Min trace / space", value: "0.1 / 0.1", unit: "mm", source: "Drawing note 4", status: "Extracted" },
  { id: "8", assembly: "Assembly A", attribute: "Tightest tolerance", value: "±0.05", unit: "mm", source: "Dimension 12", status: "Extracted" },
  { id: "9", assembly: "Assembly A-ESD Cover", attribute: "Material", value: "ABS FR", unit: "-", source: "Drawing sheet 2", status: "Extracted" },
  { id: "10", assembly: "Assembly A-ESD Cover", attribute: "Wall thickness", value: "2.0", unit: "mm", source: "Section A-A", status: "Extracted" },
  { id: "11", assembly: "Assembly A-ESD Cover", attribute: "Surface texture", value: "", unit: "-", source: "-", status: "Gap" },
  { id: "12", assembly: "Assembly A-Pallet", attribute: "Rated load", value: "250", unit: "kg", source: "Drawing sheet 3", status: "Extracted" },
];

function AttrStatusCell(p: ICellRendererParams<AttrRow>) {
  return p.value === "Gap" ? <span className="isr-chip miss">gap</span> : <span>{p.value}</span>;
}

function ExtractedData({ dark }: { dark: boolean }) {
  const [rows, setRows] = useState<AttrRow[]>(ATTR_ROWS);
  const gaps = rows.reduce((n, r) => n + (String(r.value).trim() === "" ? 1 : 0), 0);
  const theme = useMemo(() => themeQuartz.withPart(dark ? colorSchemeDark : colorSchemeLight).withParams({
    fontFamily: "Calibri, 'Segoe UI', Inter, sans-serif", fontSize: 11.5, headerFontSize: 11, headerFontWeight: 700,
    rowVerticalPaddingScale: 0.8, cellHorizontalPadding: 6, wrapperBorderRadius: 6,
    headerBackgroundColor: dark ? "#16263E" : "#E7F0F9",
    headerTextColor: dark ? "#E6EDF7" : "var(--ink)",
    borderColor: dark ? "#22395C" : "#DCE3EE",
    rowBorder: { color: dark ? "#1B2C48" : "#EDF2F8" },
  }), [dark]);
  const colDefs = useMemo<ColDef<AttrRow>[]>(() => {
    const base: Partial<ColDef<AttrRow>> = { editable: true, sortable: true, resizable: true, suppressHeaderMenuButton: true, suppressMovable: true, singleClickEdit: false };
    return [
      { ...base, field: "assembly", headerName: "Assembly", width: 170 },
      { ...base, field: "attribute", headerName: "Attribute", width: 140 },
      { ...base, field: "value", headerName: "Value", flex: 1, minWidth: 90 },
      { ...base, field: "unit", headerName: "Unit", width: 70 },
      { ...base, field: "source", headerName: "Source", width: 130 },
      { ...base, field: "status", headerName: "Status", width: 92, editable: false, cellRenderer: AttrStatusCell },
    ];
  }, []);
  return (
    <>
      <OutputTitle>Extracted Data (Editable)</OutputTitle>
      <div className={`isr-banner ${gaps > 0 ? "warn" : "info"}`}>
        <IconAlertTriangle size={15} />
        <span>{gaps > 0
          ? `${gaps} attribute${gaps === 1 ? " is" : "s are"} still a gap - click a cell and type the value to fill it. Blanks are never auto-filled.`
          : "All gaps filled. Click any cell to correct a value."}</span>
      </div>
      <div className="isr-ag">
        <AgGridReact<AttrRow>
          theme={theme}
          columnDefs={colDefs}
          rowData={rows}
          getRowId={(p) => p.data.id}
          onCellValueChanged={(e) => {
            const nextValue = String(e.data.value ?? "").trim();
            setRows((prev) => prev.map((r) => (r.id === e.data.id
              ? { ...e.data, status: nextValue === "" ? "Gap" : "Extracted" } as AttrRow
              : r)));
          }}
          headerHeight={26}
          rowHeight={23}
          scrollbarWidth={12}
          stopEditingWhenCellsLoseFocus
          animateRows={false}
        />
      </div>
    </>
  );
}

/* ---------- Skill 3: Supplier data ---------- */

function SupplierData({ dark }: { dark: boolean }) {
  return (
    <>
      <OutputTitle>Supplier data</OutputTitle>
      <div className="isr-banner info">
        <IconCircleCheckFilled size={15} />
        <span>5 suppliers selected from the preferred lists and online sources, reliability-scored per part or commodity. Click a cell and type to edit.</span>
      </div>
      <BomGrid dark={dark} plain editable s1Style widths={[82, 104, 146, 56, 72]}
        columns={["Commodity", "Part", "Selected supplier", "Score", "Source"]}
        rows={[
          ["Connectors", "40-pin header", "Vendor A", "96/100", "Preferred"],
          ["MCU", "Component A", "Vendor B", "94/100", "Preferred"],
          ["PMIC", "Component B", "Vendor B", "93/100", "Preferred"],
          ["Passives", "Resistor A", "Vendor C", "92/100", "Online"],
          ["PCB fab", "Board A", "Vendor C", "90/100", "Online"],
          ["Cable/hardware", "M3x8 bolt", "Vendor A", "88/100", "Online"],
          ["Enclosure", "ESD cover", "Vendor D", "84/100", "Preferred"],
          ["Packaging", "Pallet + master", "Vendor E", "82/100", "Preferred"],
        ]} />
    </>
  );
}

/* ---------- Skill 4: Distributor pricing ---------- */

function DistributorPricing({ dark }: { dark: boolean }) {
  return (
    <>
      <OutputTitle>Distributor pricing</OutputTitle>
      <div className="isr-banner info">
        <IconCircleCheckFilled size={15} />
        <span>3 of 5 suppliers replied - Vendor A, Vendor B and Vendor C. The two vendors are still pending. Click a cell and type to edit.</span>
      </div>
      <BomGrid dark={dark} plain editable s1Style widths={[126, 92, 66, 44, 54, 66]}
        columns={["Line", "Supplier", "Price", "MOQ", "Lead", "Status"]}
        rows={[
          ["Item 1 - Component A", "Vendor A", "100", "1", "2 wks", "Replied"],
          ["Item 1 - Component A", "Vendor B", "105", "1", "1 wk", "Replied"],
          ["Item 2 - Component B", "Vendor B", "200", "1", "2 wks", "Replied"],
          ["Item 3 - Connector A", "Vendor A", "50", "10", "14 wks", "Replied"],
          ["Item 4 - Resistor", "Vendor C", "1", "500", "1 wk", "Replied"],
          ["Item 5 - Board A", "Vendor C", "500", "5", "3 wks", "Replied"],
          ["Enclosure ESD cover", "Enclosure A", "-", "-", "-", "Pending"],
          ["Packaging set", "Enclosure B", "-", "-", "-", "Pending"],
        ]} />
    </>
  );
}

/* ---------- Skill 5/6/7 visuals (approved wireframes, 24 Nov 2026) ---------- */

function RiskGauge({ pct, label, note }: { pct: number; label: string; note: string }) {
  const cx = 75, cy = 78, r = 58;
  const pt = (a: number) => { const rad = Math.PI * (1 - a / 100); return [cx + r * Math.cos(rad), cy - r * Math.sin(rad)]; };
  const arc = (a0: number, a1: number, color: string) => {
    const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
    return <path d={`M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${a1 - a0 > 50 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`} stroke={color} strokeWidth={11} fill="none" />;
  };
  const a = Math.PI * (1 - pct / 100);
  const nx = cx + (r - 16) * Math.cos(a), ny = cy - (r - 16) * Math.sin(a);
  return (
    <div className="gauge" role="img" aria-label={`${label} ${pct}%`}>
      <svg viewBox="0 0 150 84">
        {arc(0, 35, "var(--green)")}
        {arc(35.8, 70, "var(--orange)")}
        {arc(70.8, 100, "var(--viz-red)")}
        <line className="gauge-needle" x1={cx} y1={cy} x2={nx.toFixed(1)} y2={ny.toFixed(1)} stroke="var(--ink)" strokeWidth={2.5} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={4} fill="var(--ink)" />
      </svg>
      <div className="gv">{pct}%</div>
      <div className="gl">{label}</div>
      <div className="gn">{note}</div>
    </div>
  );
}

function SourceLogo({ name, color, dot, initial }: { name: string; color?: string; dot?: string; initial?: string }) {
  return initial
    ? <div className="lg"><span className="vico">{initial}</span><span className="vnm">{name}</span></div>
    : <div className="lg">{dot && <span className="dot" style={{ background: dot }} />}<span className="wm" style={{ color }}>{name}</span></div>;
}

const QV_PARTS = [
  { x: "Item 1 - Component A", pct: 98, d: "-2%", v: "Vendor A", over: false },
  { x: "Item 2 - Component B", pct: 105, d: "+5%", v: "Vendor A", over: true },
  { x: "Item 3 - Connector A", pct: 92, d: "-8%", v: "Vendor A", over: false },
  { x: "Item 4 - Resistor A", pct: 88, d: "-12%", v: "Vendor C", over: false },
  { x: "Item 5 - Board A", pct: 94, d: "-6%", v: "Vendor C", over: false },
];

function QuoteChart() {
  const H = 150;
  const hFor = (p: number) => Math.round((H * p) / 130);
  const baseH = hFor(100);
  return (
    <div className="chart">
      <div className="ct">Best quote vs baseline</div>
      <div className="cs">Per part, best valid quote as % of the internal baseline.</div>
      <div className="legend">
        <span><i style={{ background: "var(--chipwait)" }} />Baseline (100%)</span>
        <span><i style={{ background: "var(--green)" }} />Best quote below baseline</span>
        <span><i style={{ background: "var(--viz-red)" }} />Best quote above baseline</span>
      </div>
      <div className="bars">
        <div className="baseline-line" style={{ bottom: baseH }} />
        {QV_PARTS.map((q, i) => (
          <div className="grp" key={q.x}>
            <div className="bar b" style={{ height: baseH, animationDelay: `${i * 0.12}s` }} />
            <div className={"bar v" + (q.over ? " over" : "")} style={{ height: hFor(q.pct), animationDelay: `${i * 0.12 + 0.15}s` }}>
              <span className="bl">{q.d}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="xlab">
        {QV_PARTS.map((q) => (
          <div key={q.x}>{q.x}<br /><span className="vn">{q.v}{q.over ? " - baseline wins" : " - best"}</span></div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Skill 5: Report (feasibility verdict + risk flags) ---------- */

function FeasibilityReport({ dark }: { dark: boolean }) {
  const verdict = OUTPUTS["5.4"]?.[0];
  return (
    <>
      <OutputTitle>Report</OutputTitle>
      <div className="isr-banner info">
        <IconCircleCheckFilled size={15} />
        <span>Feasibility verdict with per-constraint reasons and risk flags. Click a cell and type to edit.</span>
      </div>
      <div className="viz-title">Risk gauges</div>
      <div className="gauges">
        <RiskGauge pct={42} label="Overall risk" note="3 flagged Parts list lines" />
        <RiskGauge pct={17} label="flagged risk" note="2 of 12 parts" />
        <RiskGauge pct={8} label="Lead-time risk" note="1 of 12 parts" />
        <RiskGauge pct={17} label="Input gaps" note="2 of 12 lines" />
      </div>
      <BomGrid dark={dark} plain editable s1Style widths={[190, undefined]}
        columns={["Feasibility verdict", "Result"]}
        rows={[
          ...(verdict?.rows ?? []).map((r) => [r.k, r.v]),
          ["Min hole size (0.3 mm)", "Can build"],
          ["Tightest tolerance (±0.05 mm)", "Can build"],
          ...(verdict?.risks ?? []).map((r) => ["Flagged risk", r]),
        ]} />
      <div style={{ height: 12 }} />
      <BomGrid dark={dark} plain editable s1Style widths={[190, undefined]}
        columns={["Noted for the quote", "Detail"]}
        rows={[
          ["flagged parts", "Item 1, Item 2"],
          ["Long-lead-time", "Item 3 (14 weeks)"],
          ["Input gaps from the drawing", "2"],
        ]} />
    </>
  );
}

/* ---------- Skill 6: Search online for templates (local demo filter) ---------- */

interface TemplateRow { name: string; file: string; source: string }

const TEMPLATES: TemplateRow[] = [
  { name: "PCB fabrication cost template", file: "pcbfab-costs.xlsx", source: "Sample library" },
  { name: "SMT assembly cost template", file: "smt-assembly.xlsx", source: "Sample library" },
  { name: "Cable harness cost template", file: "cable-harness.xlsx", source: "Sample library" },
  { name: "Enclosure tooling cost template", file: "enclosure-tooling.xlsx", source: "Sample library" },
  { name: "Labor rate card template", file: "labor-rates.xlsx", source: "Sample library" },
  { name: "Logistics and packing template", file: "logistics.xlsx", source: "Sample library" },
];

function TemplateSearch({ dark }: { dark: boolean }) {
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState<TemplateRow[]>(TEMPLATES);
  const [selected, setSelected] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const shown = rows.filter((t) => !q || t.name.toLowerCase().includes(q) || t.file.includes(q));
  const theme = useSrvTheme(dark, true);
  const colDefs = useMemo<ColDef<TemplateRow>[]>(() => {
    const base: Partial<ColDef<TemplateRow>> = { editable: true, sortable: false, suppressHeaderMenuButton: true, suppressMovable: true, cellDataType: false };
    return [
      { ...base, field: "name", headerName: "Template", flex: 1, minWidth: 160 },
      { ...base, field: "file", headerName: "File", width: 150 },
      { ...base, field: "source", headerName: "Source", width: 110 },
      {
        headerName: "", width: 96, editable: false, sortable: false, suppressHeaderMenuButton: true, suppressMovable: true, cellDataType: false,
        cellRenderer: (p: ICellRendererParams<TemplateRow>) => {
          const isSel = selected === p.data?.file;
          return (
            <button type="button" className="srv-sel-btn" onClick={() => setSelected(isSel ? null : p.data!.file)}>
              {isSel ? "Selected" : "Select"}
            </button>
          );
        },
      },
    ];
  }, [selected]);
  return (
    <>
      <OutputTitle>Search online for templates</OutputTitle>
      <div className="viz-title">Baseline sources</div>
      <div className="srcrow">
        <div className="srcgroup"><div className="sg-l">ERP</div><div className="sg-r"><SourceLogo name="System A" color="#0070F2" /></div></div>
        <div className="srcgroup"><div className="sg-l">Distributors</div><div className="sg-r">
          <SourceLogo name="Vendor A" color="#004B8D" dot="#00A9CE" />
          <SourceLogo name="Vendor B" color="#CC0000" />
          <SourceLogo name="Vendor C" color="#EE3124" />
        </div></div>
        <div className="srcgroup"><div className="sg-l">Suppliers</div><div className="sg-r">
          <SourceLogo name="Vendor D" initial="A" />
          <SourceLogo name="Vendor E" initial="B" />
        </div></div>
      </div>
      <div className="isr-banner info">
        <IconAlertTriangle size={15} />
        <span>Demo: this filters a local sample list - no online search is connected. Click a cell and type to edit.</span>
      </div>
      <div className="srv-search">
        <IconSearch size={15} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search cost templates"
          aria-label="Search cost templates"
        />
      </div>
      <div className="bom-grid">
        <AgGridReact<TemplateRow>
          theme={theme}
          columnDefs={colDefs}
          rowData={shown}
          domLayout="autoHeight"
          headerHeight={30}
          rowHeight={30}
          suppressCellFocus
          stopEditingWhenCellsLoseFocus
          animateRows={false}
          onCellValueChanged={() => setRows((prev) => [...prev])}
          overlayNoRowsTemplate={`No templates match your search.`}
        />
      </div>
      {selected && (
        <div className="isr-banner info" style={{ marginTop: 8 }}>
          <IconCircleCheckFilled size={15} />
          <span>{rows.find((t) => t.file === selected)?.name} selected for the cost baseline.</span>
        </div>
      )}
    </>
  );
}

/* ---------- Skill 7: Compare (price comparison matrix) ---------- */

function CompareMatrix({ dark }: { dark: boolean }) {
  return (
    <>
      <OutputTitle>Compare</OutputTitle>
      <div className="isr-banner info">
        <IconCircleCheckFilled size={15} />
        <span>Validated quotes lined up against the internal baseline; the most cost-effective path is marked per part. Rejected quotes are auto-quarantined. Click a cell and type to edit.</span>
      </div>
      <div className="isr-banner warn">
        <IconAlertTriangle size={15} />
        <span>1 anomalous quote quarantined - Vendor B Item 1 at 110, marked * in the matrix.</span>
      </div>
      <div className="cards">
        <div className="stat acc-blue"><div className="sv">5</div><div className="sl">Quotes validated</div></div>
        <div className="stat acc-red"><div className="sv">1</div><div className="sl">Quarantined</div></div>
        <div className="stat acc-green"><div className="sv">4</div><div className="sl">Best by vendor</div></div>
        <div className="stat acc-green"><div className="sv">132</div><div className="sl">Saved vs baseline / unit</div></div>
      </div>
      <QuoteChart />
      <BomGrid dark={dark} plain editable s1Style widths={[124, 82, 58, 62, 60, 66]}
        columns={["Part", "Baseline", "Vendor A", "Vendor B", "Vendor C", "Best"]}
        rows={[
          ["Item 1 - Component A", "100", "95", "110*", "98", "Vendor A"],
          ["Item 2 - Component B", "255", "200", "-", "275", "Baseline"],
          ["Item 3 - Connector A", "104", "50", "-", "108", "Vendor A"],
          ["Item 4 - Resistor A", "0.40", "0.38", "-", "1", "Vendor C"],
          ["Item 5 - Board A", "1,950", "-", "-", "500", "Vendor C"],
        ]} />
    </>
  );
}

/* ---------- Skill 8: Costed parts list sheet ---------- */

function CostedBomSheet({ dark }: { dark: boolean }) {
  const grid = OUTPUTS["8.2"]?.[0]?.grid;
  if (!grid) return null;
  return (
    <>
      <OutputTitle>Costed parts list sheet</OutputTitle>
      <div className="isr-banner info">
        <IconCircleCheckFilled size={15} />
        <span>Multi-level costed parts list - material, labor and overhead, 100% auditable price points. Pushed to DataHub. Click a cell and type to edit.</span>
      </div>
      <BomGrid dark={dark} editable s1Style columns={grid.columns} rows={grid.rows} />
    </>
  );
}

/* ---------- Skill 9: Superset dashboard - one Excel workbook ----------
   Output is ONE single .xlsx containing every sheet (her reference workbook,
   19 sheets), downloaded with a single action. The grid below previews the
   workbook's sheets; demo content, marked in the file name and intro sheet. */

interface SheetRow { sheet: string; contents: string }

const WORKBOOK_SHEETS: SheetRow[] = [
  { sheet: "Introduction", contents: "CAM overview with tab links to every sheet" },
  { sheet: "Parts list MATRIX", contents: "Part numbers x volumes with description, commodity, MFG, unit price" },
  { sheet: "Part Num Vs Mfg Num", contents: "Internal part number to manufacturer part number mapping" },
  { sheet: "PCB NRE & FAI Charge", contents: "PCB non-recurring engineering and FAI charges" },
  { sheet: "Mech & EM NRE", contents: "Mechanical and electromechanical NRE charges" },
  { sheet: "Missing Notes", contents: "Uncosted parts with quoted MFR/MPN and remarks" },
  { sheet: "Lead Time (FG Wise)", contents: "Lead time in weeks per finished good, with part counts" },
  { sheet: "Lead Time Consolidated", contents: "Lead time in weeks consolidated with percentages" },
  { sheet: "Sum & Count", contents: "Per-assembly scrub Parts list vs volume sum and count checks" },
  { sheet: "Sum & Count Detailed", contents: "Per-CPN scrub Parts list vs volume sum and count checks" },
  { sheet: "Revision History", contents: "Old vs new system quantities across revisions and volumes" },
  { sheet: "A CLASS PARTS", contents: "A-class parts with extended volume cost splits and suppliers" },
  { sheet: "Price Control", contents: "Price-control sums per manufacturer with percentages" },
  { sheet: "Summary", contents: "CParts list summary - cost per assembly and volume" },
  { sheet: "Batchwise Cashflow", contents: "Payment terms and buy values per batch" },
  { sheet: "7.0 CParts list VL-1", contents: "Awards costed parts list, volume 1 (template, project, currency)" },
  { sheet: "7.0 CParts list VL-2", contents: "Awards costed parts list, volume 2 (template, project, currency)" },
  { sheet: "Ex Inv VL-1", contents: "Excess inventory cost after first batch, volume 1" },
  { sheet: "Ex Inv VL-2", contents: "Excess inventory cost after first batch, volume 2" },
];

// One workbook, 19 sheets, matching her reference file's sheet names and headers.
// Demo content: the file name is suffixed DEMO and the Introduction sheet says so.
function downloadWorkbook() {
  const generated = new Date().toLocaleString();
  const book = utils.book_new();
  const add = (name: string, aoa: (string | number)[][]) => {
    const sheet = utils.aoa_to_sheet(aoa);
    sheet["!cols"] = aoa[0] ? aoa[0].map(() => ({ wch: 22 })) : [];
    utils.book_append_sheet(book, sheet, name.slice(0, 31));
  };
  add("Introduction", [
    ["CAM - ABC 1 Automation Manager", "Demo - mock data, no backend"],
    ["Record", "RECORD-001"],
    ["Generated", generated],
    [],
    ["Tab Name", "Tab Link"],
    ...WORKBOOK_SHEETS.slice(1).map((s) => [s.sheet, "<click here>"]),
  ]);
  add("Parts list MATRIX", [
    ["Part Number", "Assembly A", "Assembly B", "Total", "Vol 1", "Vol 2", "Description", "Commodity", "Mfg Name", "Mfg Part Number", "Unit Price"],
    ["Assembly A", 1, 1, 2, 1, 1, "Main board", "PCBA", "ABC 1", "Assembly A", "4,120"],
    ["CB_PCBA", 1, 0, 1, 1, 0, "Control board PCBA", "PCBA", "ABC 1", "CB_PCBA", "2,860"],
  ]);
  add("Part Num Vs Mfg Num", [
    ["Part Number", "MPN", "In Scrub Parts list"],
    ["Assembly A", "", "true"],
    ["Assembly A-ESD Cover", "", "true"],
  ]);
  add("PCB NRE & FAI Charge", [
    ["Part Number", "Description", "Commodity", "Mfg Name", "Mfg Part Number", "NRE Charge (Conv.)"],
    ["Assembly A", "Board A PCB", "PCB", "PCB vendor", "Assembly A", "$ 0.00"],
    ["", "", "", "", "Total FAI Charge", "$ 0.00"],
  ]);
  add("Mech & EM NRE", [
    ["Part Number", "Description", "Commodity", "Mfg Name", "Mfg Part Number", "NRE Charge (Conv.)"],
    ["Assembly A-ESD Cover", "ESD cover", "Enclosure", "Vendor D", "ESD-CVR-01", "$ 0.00"],
  ]);
  add("Missing Notes", [
    ["1. Uncosted Parts"],
    ["Sl.no", "Part Number", "Description", "Commodity", "Mfg Name", "Mfg Part Number", "x", "Quoted MFR", "Quoted MPN", "Remarks"],
    [1, "X1270WVS-2x05A-6TV01", "Connector_X1270WVS-2x05A-6TV", "ELECTROMECHANICAL", "China Xingkun", "X1270WVS-2x05A-6TV01", "", "", "", ""],
  ]);
  add("Lead Time (FG Wise)", [
    ["Lead time (weeks) - Assembly A", "Count of Part Number", "Lead time (weeks) - Assembly B", "Count of Part Number"],
    [12, 6, 10, 1],
    [14, 2, 12, 3],
  ]);
  add("Lead Time Consolidated", [
    ["Lead time (weeks)", "Count of Part Number", "In %"],
    [10, 1, "0.5%"],
    [12, 6, "3.0%"],
    [14, 2, "1.0%"],
  ]);
  add("Sum & Count", [
    ["Assembly", "Scrub Bom Sum", "Scrub Bom Count", "VL-1 Sum", "VL-1 Count", "VL-2 Sum", "VL-2 Count", "Is Sum Same", "Is Count Same"],
    ["Assembly A", 17, 9, 17, 9, 17, 9, "yes", "yes"],
    ["CB_PCBA", 1020, 144, 1020, 144, 1020, 144, "yes", "yes"],
  ]);
  add("Sum & Count Detailed", [
    ["Assembly", "CPN", "Scrub Bom Sum", "Scrub Bom Count", "VL-1 Sum", "VL-1 Count", "VL-2 Sum", "VL-2 Count", "Is Sum Same", "Is Count Same"],
    ["Assembly A", "Assembly A", 1, 1, 1, 1, 1, 1, "yes", "yes"],
    ["Assembly A", "Assembly A-ESD Cover", 1, 1, 1, 1, 1, 1, "yes", "yes"],
  ]);
  add("Revision History", [
    ["Volume Quantity", "", "", "", "", "", "Cost per Product"],
    ["S. No", "Revision", "Assembly", "CPN", "Description", "Commodity", "Manufacturer", "MPN", "V1 OLD System QTY", "V1 New System QTY", "V1 EAU", "V2 OLD System QTY"],
    [1, "Rev-0", "Assembly A", "Assembly A", "Main board", "PCBA", "ABC 1", "Assembly A", "-", 0, 0, "-"],
  ]);
  add("A CLASS PARTS", [
    ["Part Number", "Description", "Commodity", "Mfg Name", "Mfg Part Number", "Part Qty", "Ext Vol (Splits) #1", "Cost #1", "Ext Price (Splits) #1 (Conv.)", "X", "Ext Vol Cost (Splits) #1", "Supp Name"],
    ["Item 1 - Component A", "MCU", "Semiconductor", "ST", "Component A", 1, 1, "95", "95", "", "95", "Vendor A"],
  ]);
  add("Price Control", [
    ["Price Control", "Sum of Ext Price (Splits) #1", "Sum of Ext Vol Cost (Splits)", "In %"],
    ["ABC 1", "71.08", "44,373.60", "48.1%"],
    ["CNP", 0, 0, "0%"],
  ]);
  add("Summary", [
    ["CParts list Summary"],
    ["0123, Rev-0, 22-Jan-2026"],
    ["Assembly", "Volume-1", "CParts list Cost VL-1", "Volume-2", "CParts list Cost VL-2"],
    ["Assembly A", 1, "1,000", 1, "1,000"],
  ]);
  add("Batchwise Cashflow", [
    ["Payment term details for VL-1"],
    ["Supplier Type", "Sum of Buy value after -B1", "Sum of Final buy value", "Average payment terms for B1", "Average payment terms for Final"],
    ["90 Days", 0, 0, 0, 0],
  ]);
  for (const vol of ["VL-1", "VL-2"]) {
    add(`7.0 CParts list ${vol}`, [
      ["Awards Costed parts list", "Currency", "Value"],
      ["Template:", "ABC 1 Costed parts list_Internal", "EUR", 0.93],
      ["Project:", `5570 - VOL - ${vol === "VL-1" ? 1 : 2}`, "INR", 83.5],
    ]);
  }
  for (const vol of ["VL-1", "VL-2"]) {
    add(`Ex Inv ${vol}`, [
      ["Excess Cost #1", 1, vol === "VL-1" ? 20 : 26],
      [vol === "VL-1" ? "3.425" : "0"],
      ["Excess After 1st batch"],
    ]);
  }
  writeFile(book, "RECORD-001_Output_Workbook_DEMO.xlsx");
}

/* Skill 9 rebuilt (Parvitha, 24 Nov 2026) after her upload-flow video: the Reporting
   via BuLLMind output is one screen with 4 tabs - Reports & charts (KPI cards, cost
   per set by assembly, Parts list triangle matrix), Superset dashboard (CAM Reports &
   Analytics), Review the workbook (human review + changes/versions), Downloads (the
   single 19-sheet workbook). Demo data, like the rest of the app. */

type RepTab = "reports" | "superset" | "review" | "downloads";

const REP_KPIS = [
  { l: "Cost per set (VL-1), Rs", v: "8,42,300", s: "1 assembly, 2 volumes" },
  { l: "Extended volume cost (VL-1), Rs", v: "8,42,300", s: "12.4% of it is MOQ" },
  { l: "Priced rows", v: "138", sub: " of 144", s: "95.8%" },
  { l: "Uncosted parts", v: "1", s: "listed in Missing Notes", warn: true },
  { l: "MOQ cost (VL-1), Rs", v: "3,425", s: "excess over need" },
  { l: "Workbook check", v: "GO", s: "0 error cells in all tabs", ok: true },
];

const COST_BARS = [
  { l: "VL-1", v: "8,42,300", w: 100, c: "b1" },
  { l: "VL-2", v: "8,42,300", w: 100, c: "b2" },
];

// Triangle similarity matrix (qty-only comparison), top parts by total quantity.
const MATRIX: { label: string; vals: number[] }[] = [
  { label: "Assembly A", vals: [100] },
  { label: "CB_PCBA", vals: [47, 100] },
  { label: "Component A", vals: [42, 88, 100] },
  { label: "X1270WVS conn", vals: [39, 82, 93, 100] },
  { label: "ESD Cover", vals: [36, 77, 87, 93, 100] },
  { label: "BSS138LT1G", vals: [28, 59, 67, 71, 77, 100] },
];
const MX_SHADES = ["#D6E9F4", "#9DC9E1", "#7FB2D9", "#5499CB", "#2C7FB8", "#13639E", "#08306B"];
const mxShade = (v: number) => MX_SHADES[Math.min(MX_SHADES.length - 1, Math.floor(v / 15))];

const LEAD_HIST = [4, 8, 28, 10, 18, 24, 14, 80, 12, 16, 100, 9, 13, 11, 5];

const ABC_HEAT = [
  "#19B89A", "#17A78C", "#1ECBA8", "#0E8F78", "#19B89A", "#F2B63C",
  "#8FE3D2", "#19B89A", "#17A78C", "#1ECBA8", "#BFEEE4", "#0E8F78",
  "#F2B63C", "#19B89A", "#F7D38A", "#19B89A", "#17A78C", "#1ECBA8",
];

function ReportsDashboard({ dark }: { dark: boolean }) {
  const [tab, setTab] = useState<RepTab>("reports");
  const [gridOpen, setGridOpen] = useState(false);
  const [rows, setRows] = useState<SheetRow[]>(WORKBOOK_SHEETS);
  const theme = useSrvTheme(dark, true);
  const colDefs = useMemo<ColDef<SheetRow>[]>(() => {
    const base: Partial<ColDef<SheetRow>> = { editable: true, sortable: false, suppressHeaderMenuButton: true, suppressMovable: true, cellDataType: false };
    return [
      { ...base, field: "sheet", headerName: "Sheet", width: 190 },
      { ...base, field: "contents", headerName: "What it holds", flex: 1, minWidth: 220 },
    ];
  }, []);
  const tabs: [RepTab, string][] = [
    ["reports", "Reports & charts"],
    ["superset", "Superset dashboard"],
    ["review", "Review the workbook"],
    ["downloads", "Downloads"],
  ];
  return (
    <>
      <OutputTitle>Reports &amp; analytics - RECORD-001</OutputTitle>
      <div className="srv-tabs" role="tablist" aria-label="Reporting views">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id}
            className={`srv-tab${tab === id ? " on" : ""}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === "reports" && (
        <>
          <div className="srv-reports-head">
            <div className="srv-scope"><span className="on">This Record</span><span>All Records</span></div>
            <button type="button" className="srv-dl" onClick={downloadWorkbook}
              aria-label="Download all reports as one Excel workbook">
              <IconDownload size={14} /> Download all reports
            </button>
          </div>
          <div className="srv-kpis">
            {REP_KPIS.map((k) => (
              <div className="srv-kpi" key={k.l}>
                <span className="k-l">{k.l}</span>
                <span className={`k-v${k.ok ? " ok" : ""}${k.warn ? " warn" : ""}`}>{k.v}{k.sub && <small>{k.sub}</small>}</span>
                <span className="k-s">{k.s}</span>
              </div>
            ))}
          </div>

          <div className="srv-sec">Cost per set by assembly</div>
          <div className="srv-card">
            <div className="srv-card-t">Repel Shield - Assembly A</div>
            {COST_BARS.map((b) => (
              <div className="srv-bar-row" key={b.l}>
                <span className="bl">{b.l}</span>
                <span className={`bar ${b.c}`} style={{ width: `${b.w}%` }} />
                <span className="bv">{b.v}</span>
              </div>
            ))}
          </div>

          <div className="srv-sec">Parts list matrix: quantity of each part in each assembly
            <span className="srv-chiprow"><span>Line chart</span><span>Heat map</span><span>Clustered bubbles</span><span className="on">Triangle matrix</span></span>
            <span className="srv-chiprow"><span>Compare</span><span className="on">Assemblies</span><span>Parts</span></span>
            <span className="srv-sel">Top 10 &#9662;</span>
          </div>
          <div className="srv-card">
            <p className="srv-hint">Top 10 of 116 parts by total quantity, compared on quantity alone (similarity = smaller qty / larger qty). Ordered by Ward clustering into 3 groups.</p>
            <div className="srv-mx" style={{ gridTemplateColumns: `96px repeat(${MATRIX.length}, 1fr)` }}>
              {MATRIX.map((row) => (
                <Fragment key={row.label}>
                  <span className="yl">{row.label}</span>
                  {row.vals.map((v, i) => (
                    <span key={i} className="c" style={{ background: mxShade(v) }}>{v}</span>
                  ))}
                  {Array.from({ length: MATRIX.length - row.vals.length }, (_, i) => <span key={`e${i}`} />)}
                </Fragment>
              ))}
            </div>
            <div className="srv-legend">Similarity <span className="lg" /> 0% &rarr; 100%</div>
          </div>
        </>
      )}

      {tab === "superset" && (
        <>
          <div className="isr-banner info">
            <IconCircleCheckFilled size={15} />
            <span>CAM Reports &amp; Analytics - the Superset dashboard, live from this Record's report data.</span>
          </div>
          <div className="srv-dash">
            <div className="srv-card">
              <div className="srv-card-t">Buy split by source</div>
              <div className="srv-donut" /><div className="srv-donut-l">ABC 1: 96.95%</div>
            </div>
            <div className="srv-card">
              <div className="srv-card-t">Lead time distribution (weeks)</div>
              <div className="srv-hist">
                {LEAD_HIST.map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}
              </div>
            </div>
            <div className="srv-card">
              <div className="srv-card-t">Final buy by payment term</div>
              <div className="srv-gb">
                <span className="grp"><i style={{ height: "95%", background: "var(--viz-teal)" }} /><i style={{ height: "72%", background: "var(--viz-purple)" }} /></span>
                <span className="grp"><i style={{ height: "10%", background: "var(--viz-teal)" }} /><i style={{ height: "8%", background: "var(--viz-purple)" }} /></span>
                <span className="grp"><i style={{ height: "26%", background: "var(--viz-purple)" }} /><i style={{ height: "6%", background: "var(--viz-green)" }} /></span>
              </div>
              <div className="srv-mini-lg">
                <span><b style={{ background: "var(--viz-teal)" }} />45 Days</span>
                <span><b style={{ background: "var(--viz-purple)" }} />30 Days</span>
                <span><b style={{ background: "var(--viz-green)" }} />90 Days</span>
              </div>
            </div>
            <div className="srv-card">
              <div className="srv-card-t">Value by ABC class and commodity</div>
              <div className="srv-heat">
                {ABC_HEAT.map((c, i) => <i key={i} style={{ background: c }} />)}
              </div>
              <div className="srv-legend">Value <span className="lg teal" /> 0.02 &rarr; 829.27</div>
            </div>
          </div>
        </>
      )}

      {tab === "review" && (
        <>
          <div className="srv-card">
            <div className="srv-card-t">Human review of the workbook</div>
            <p className="srv-hint">Open the CParts list workbook in the editor, check the flagged cells, and change what is wrong. A saved change makes a new version; the previous one stays downloadable.</p>
            <button type="button" className="srv-dl on-blue" onClick={() => setGridOpen((v) => !v)}>
              {gridOpen ? "Close the workbook editor" : "Open the workbook for review"}
            </button>
          </div>
          {gridOpen && (
            <>
              <div className="isr-banner info">
                <IconCircleCheckFilled size={15} />
                <span>Workbook sheets - click a cell and type to edit.</span>
              </div>
              <div className="bom-grid">
                <AgGridReact<SheetRow>
                  theme={theme}
                  columnDefs={colDefs}
                  rowData={rows}
                  domLayout="autoHeight"
                  headerHeight={30}
                  rowHeight={26}
                  stopEditingWhenCellsLoseFocus
                  animateRows={false}
                  onCellValueChanged={() => setRows((prev) => [...prev])}
                />
              </div>
            </>
          )}
          <div className="srv-card">
            <div className="srv-card-t">Changes and versions</div>
            <div className="srv-ver"><b>Live changes</b><br />No value changes yet for RECORD-001. Changes appear here as they happen.</div>
            <details className="srv-ver"><summary>Versions</summary>
              <div style={{ marginTop: 6 }}>v1 - generated {new Date().toLocaleDateString()} - the current workbook.</div>
            </details>
          </div>
        </>
      )}

      {tab === "downloads" && (
        <>
          <div className="srv-dlrow">
            <div>
              <div className="t">CParts list workbook</div>
              <div className="f">RECORD-001_Output_Workbook_DEMO.xlsx - all 19 sheets in one Excel file</div>
            </div>
            <button type="button" className="srv-dl on-blue" onClick={downloadWorkbook}
              aria-label="Download the single Excel workbook with all 19 sheets">
              <IconDownload size={14} /> Download
            </button>
          </div>
          <div className="srv-sec">Sheets inside the workbook</div>
          <table className="srv-table">
            <thead><tr><th style={{ width: 190 }}>Sheet</th><th>What it holds</th></tr></thead>
            <tbody>
              {WORKBOOK_SHEETS.map((s) => <tr key={s.sheet}><td>{s.sheet}</td><td>{s.contents}</td></tr>)}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}

/* ---------- dispatcher ---------- */

export function SkillReviewBody({ skillNo, dark }: { skillNo: number; dark: boolean }) {
  switch (skillNo) {
    case 2: return <ExtractedData dark={dark} />;
    case 3: return <SupplierData dark={dark} />;
    case 4: return <DistributorPricing dark={dark} />;
    case 5: return <FeasibilityReport dark={dark} />;
    case 6: return <TemplateSearch dark={dark} />;
    case 7: return <CompareMatrix dark={dark} />;
    case 8: return <CostedBomSheet dark={dark} />;
    case 9: return <ReportsDashboard dark={dark} />;
    default: return null;
  }
}
