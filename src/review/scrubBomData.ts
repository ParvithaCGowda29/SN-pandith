// Golden UI template: placeholder rows for the Skill 1 review grid.
// 12 generic rows x 20 columns; replace with real content.
export type ScrubRow = {
  fg: string;
  level: string;
  assembly: string;
  cpn: string;
  desc: string;
  mfr: string;
  mpn: string;
  commodity: string;
  qty: string;
  uom: string;
  status: string;
  ce: string;
  drawing: string;
  designators: string;
  item: string;
  ptype: string;
  ltb: string;
  common: string;
  chg: string;
  stock: string;
  caseFlag?: boolean;
};

export const SCRUB_ROWS: ScrubRow[] = [
  { fg: "Product A", level: "0", assembly: "Product A", cpn: "Product A", desc: "Top-level assembly", mfr: "", mpn: "Product A", commodity: "Assembly", qty: "1", uom: "NUM", status: "Active", ce: "", drawing: "", designators: "", item: "", ptype: "", ltb: "", common: "", chg: "", stock: "" },
  { fg: "Product A", level: "1", assembly: "Product A", cpn: "SUB-001", desc: "Sub-assembly A", mfr: "", mpn: "SUB-001", commodity: "Assembly", qty: "1", uom: "NUM", status: "Active", ce: "", drawing: "DRW-001", designators: "", item: "", ptype: "", ltb: "", common: "", chg: "", stock: "" },
  { fg: "Product A", level: "1", assembly: "Product A", cpn: "SUB-002", desc: "Sub-assembly B", mfr: "", mpn: "SUB-002", commodity: "Assembly", qty: "1", uom: "NUM", status: "Active", ce: "", drawing: "DRW-002", designators: "", item: "", ptype: "", ltb: "", common: "", chg: "", stock: "", caseFlag: true },
  { fg: "Product A", level: "2", assembly: "SUB-001", cpn: "PART-001", desc: "Component A", mfr: "Maker A", mpn: "MA-100", commodity: "ACTIVE", qty: "2", uom: "NUM", status: "Active", ce: "", drawing: "", designators: "U1, U2", item: "", ptype: "Type A", ltb: "", common: "Match", chg: "", stock: "" },
  { fg: "Product A", level: "2", assembly: "SUB-001", cpn: "PART-002", desc: "Component B", mfr: "Maker B", mpn: "MB-200", commodity: "PASSIVE", qty: "10", uom: "NUM", status: "Active", ce: "", drawing: "", designators: "R1-R10", item: "", ptype: "Type B", ltb: "", common: "Match", chg: "", stock: "" },
  { fg: "Product A", level: "2", assembly: "SUB-001", cpn: "PART-003", desc: "Component C", mfr: "Maker A", mpn: "MA-300", commodity: "ACTIVE", qty: "1", uom: "NUM", status: "flagged", ce: "Check availability", drawing: "", designators: "U3", item: "", ptype: "Type A", ltb: "2027-03-31", common: "", chg: "", stock: "" },
  { fg: "Product A", level: "2", assembly: "SUB-002", cpn: "PART-004", desc: "Component D", mfr: "Maker C", mpn: "MC-400", commodity: "MECH", qty: "4", uom: "NUM", status: "Active", ce: "", drawing: "DRW-003", designators: "", item: "", ptype: "Type C", ltb: "", common: "", chg: "", stock: "" },
  { fg: "Product A", level: "2", assembly: "SUB-002", cpn: "PART-005", desc: "Component E", mfr: "Maker B", mpn: "MB-500", commodity: "PASSIVE", qty: "6", uom: "NUM", status: "Active", ce: "", drawing: "", designators: "C1-C6", item: "", ptype: "Type B", ltb: "", common: "Match", chg: "", stock: "" },
  { fg: "Product A", level: "2", assembly: "SUB-002", cpn: "PART-006", desc: "Component F", mfr: "Maker D", mpn: "MD-600", commodity: "MECH", qty: "1", uom: "NUM", status: "Active", ce: "", drawing: "DRW-004", designators: "", item: "", ptype: "Type C", ltb: "", common: "", chg: "", stock: "" },
  { fg: "Product A", level: "1", assembly: "Product A", cpn: "PACK-001", desc: "Packaging A", mfr: "", mpn: "PACK-001", commodity: "Packing", qty: "1", uom: "NUM", status: "Not Required", ce: "", drawing: "", designators: "", item: "", ptype: "", ltb: "", common: "", chg: "", stock: "" },
  { fg: "Product A", level: "1", assembly: "Product A", cpn: "PACK-002", desc: "Packaging B", mfr: "", mpn: "PACK-002", commodity: "Packing", qty: "1", uom: "NUM", status: "Not Required", ce: "", drawing: "", designators: "", item: "", ptype: "", ltb: "", common: "", chg: "", stock: "" },
  { fg: "Product A", level: "1", assembly: "Product A", cpn: "DOC-001", desc: "Documentation", mfr: "", mpn: "DOC-001", commodity: "Doc", qty: "1", uom: "NUM", status: "Not Required", ce: "", drawing: "", designators: "", item: "", ptype: "", ltb: "", common: "", chg: "", stock: "" },
];
