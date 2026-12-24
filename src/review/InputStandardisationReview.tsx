// Skill 1 review screen: a standardised input grid in AG Grid with inline
// editing, shown Excel-style (20 columns, compact rows, pinned row numbers).
// Lives entirely in the RIGHT output pane; the middle pane stays the chat.
import { useMemo, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import {
  AllCommunityModule, ModuleRegistry, themeQuartz, colorSchemeLight, colorSchemeDark,
  type ColDef, type ICellRendererParams,
} from "ag-grid-community";
import { IconAlertTriangle, IconFileCheck, IconPlugConnected } from "@tabler/icons-react";
import { SCRUB_ROWS, type ScrubRow } from "./scrubBomData";

ModuleRegistry.registerModules([AllCommunityModule]);

/* ---------- cell renderers ---------- */

function CpnCell(p: ICellRendererParams<ScrubRow>) {
  return (
    <span>
      {p.value}
      {p.data?.caseFlag && <span className="isr-flag" title="Matches only when case is ignored"> ●</span>}
    </span>
  );
}

function StockCell(p: ICellRendererParams<ScrubRow>) {
  const v = String(p.value ?? "").trim();
  return v === "" ? <span className="isr-chip miss">missing</span> : <span>{v}</span>;
}

/* ---------- component ---------- */

type Row = ScrubRow & { id: string };

const HEADERS: [keyof ScrubRow, string, number, "left" | "right" | "center"][] = [
  ["fg", "Group", 100, "left"],
  ["level", "Level", 56, "center"],
  ["assembly", "Assembly", 140, "left"],
  ["cpn", "Part code", 190, "left"],
  ["desc", "Description", 220, "left"],
  ["mfr", "Manufacturer", 100, "left"],
  ["mpn", "Part number", 170, "left"],
  ["commodity", "Category", 95, "left"],
  ["qty", "Quantity", 74, "right"],
  ["uom", "Unit of measure", 105, "left"],
  ["status", "Status", 92, "left"],
  ["ce", "Remarks", 170, "left"],
  ["drawing", "Reference", 130, "left"],
  ["designators", "Locations", 190, "left"],
  ["item", "Item #", 64, "center"],
  ["ptype", "Type", 96, "left"],
  ["ltb", "Date", 88, "left"],
  ["common", "Common", 105, "left"],
  ["chg", "Change", 120, "left"],
  ["stock", "Stock", 100, "left"],
];

export function InputStandardisationReview({
  dark,
  onApprove,
}: {
  dark: boolean;
  onApprove: () => void;
}) {

  const [rows, setRows] = useState<Row[]>(() => SCRUB_ROWS.map((r, i) => ({ ...r, id: String(i) })));

  const stockMissing = rows.reduce((n, r) => n + (String(r.stock).trim() === "" ? 1 : 0), 0);
  const allResolved = stockMissing === 0;

  const theme = useMemo(() => themeQuartz.withPart(dark ? colorSchemeDark : colorSchemeLight).withParams({
    fontFamily: "Calibri, 'Segoe UI', Inter, sans-serif",
    fontSize: 11.5,
    headerFontSize: 11,
    headerFontWeight: 700,
    rowVerticalPaddingScale: 0.8,
    wrapperBorderRadius: 6,
    cellHorizontalPadding: 6,
    headerBackgroundColor: dark ? "#16263E" : "#E7F0F9",
    headerTextColor: dark ? "#E6EDF7" : "var(--ink)",
    borderColor: dark ? "#22395C" : "#DCE3EE",
    rowBorder: { color: dark ? "#1B2C48" : "#EDF2F8" },
  }), [dark]);

  const colDefs = useMemo<ColDef<Row>[]>(() => {
    const base = { sortable: true, filter: true, suppressHeaderMenuButton: true, suppressMovable: true, cellDataType: false as const, editable: true };
    const defs: ColDef<Row>[] = [
      {
        headerName: "", width: 44, pinned: "left", editable: false, resizable: false,
        cellClass: "isr-rownum", headerClass: "isr-rownum",
        valueGetter: (p) => (p.node?.rowIndex ?? 0) + 1,
        sortable: false, filter: false, suppressHeaderMenuButton: true, suppressMovable: true, cellDataType: false as const,
      },
    ];
    for (const [field, headerName, width, align] of HEADERS) {
      defs.push({
        ...base,
        field, headerName, width, resizable: true,
        ...(align === "right" ? { cellStyle: { textAlign: "right" as const }, headerClass: "ag-right-aligned-header" } : {}),
        ...(align === "center" ? { cellStyle: { textAlign: "center" as const } } : {}),
        ...(field === "cpn" ? { cellRenderer: CpnCell } : {}),
        ...(field === "stock" ? { cellRenderer: StockCell } : {}),
      });
    }
    return defs;
  }, []);

  return (
    <div className="isr">
      <div className="isr-body">
        {!allResolved && (
          <div className="isr-banner warn">
            <IconAlertTriangle size={15} />
            <span>Inventory Stock is empty on {stockMissing} of {rows.length} rows — mandatory per the input instructions. Blanks are never auto-filled; click a cell and type the value (0 is fine).</span>
          </div>
        )}

        <div className="isr-ag">
          <AgGridReact<Row>
            theme={theme}
            columnDefs={colDefs}
            rowData={rows}
            getRowId={(p) => p.data.id}
            onCellValueChanged={(e) => {
              setRows(prev => prev.map(r => (r.id === e.data.id ? ({ ...e.data } as Row) : r)));
            }}
            headerHeight={30}
            rowHeight={26}
            pagination
            paginationPageSize={25}
            paginationPageSizeSelector={[10, 25, 50, 100]}
            scrollbarWidth={12}
            stopEditingWhenCellsLoseFocus
            animateRows={false}
          />
        </div>

      </div>

      {/* fixed action bar - Approve styled exactly as the BAM_UI action button
          (orange-glass pill family). Demo build: approval passes even with
          missing values; blanks stay blank, nothing is fabricated. */}
      <div className="isr-bar">
        <button className="bam-btn isr-approve" onClick={onApprove} title="Approve this output and start Skill 2">
          <span className="bam-ico" aria-hidden><IconFileCheck size={16} /></span>
          <span>Approve</span>
        </button>
      </div>
    </div>
  );
}
