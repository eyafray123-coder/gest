import { strToU8, zipSync } from "fflate";
import type { EvaluationType, StudentDashboardData } from "./soap";

export interface StudentSubjectResult {
  id: number;
  name: string;
  coefficient: number;
  grades: Record<EvaluationType, number | null>;
  legacyNotes: number[];
  average: number | null;
}

type CellValue = string | number | null;

interface WorksheetRow {
  cells: CellValue[];
  styles?: Array<number | undefined>;
  height?: number;
}

const evaluationTypes: EvaluationType[] = ["oral", "tp", "td"];

function xmlEscape(value: string) {
  const xmlSafeValue = Array.from(value)
    .filter((character) => {
      const code = character.charCodeAt(0);
      return code >= 0x20 || code === 0x09 || code === 0x0a || code === 0x0d;
    })
    .join("");

  return xmlSafeValue
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function columnName(index: number) {
  let name = "";
  let current = index;
  while (current > 0) {
    const remainder = (current - 1) % 26;
    name = String.fromCharCode(65 + remainder) + name;
    current = Math.floor((current - 1) / 26);
  }
  return name;
}

function cellXml(address: string, value: CellValue, style?: number) {
  const styleAttribute = style === undefined ? "" : ` s="${style}"`;
  if (value === null) return `<c r="${address}"${styleAttribute}/>`;
  if (typeof value === "number" && Number.isFinite(value)) {
    return `<c r="${address}"${styleAttribute}><v>${value}</v></c>`;
  }
  return `<c r="${address}"${styleAttribute} t="inlineStr"><is><t xml:space="preserve">${xmlEscape(String(value))}</t></is></c>`;
}

function worksheetXml(
  rows: WorksheetRow[],
  widths: number[],
  frozenRows = 0,
  mergeTitle = false
) {
  const lastColumn = columnName(widths.length);
  const rowXml = rows.map((row, rowIndex) => {
    const rowNumber = rowIndex + 1;
    const height = row.height ? ` ht="${row.height}" customHeight="1"` : "";
    const cells = row.cells.map((value, cellIndex) =>
      cellXml(
        `${columnName(cellIndex + 1)}${rowNumber}`,
        value,
        row.styles?.[cellIndex]
      )
    ).join("");
    return `<row r="${rowNumber}"${height}>${cells}</row>`;
  }).join("");
  const columns = widths.map((width, index) =>
    `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`
  ).join("");
  const pane = frozenRows > 0
    ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${frozenRows}" topLeftCell="A${frozenRows + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
    : `<sheetViews><sheetView workbookViewId="0"/></sheetViews>`;
  const merge = mergeTitle
    ? `<mergeCells count="1"><mergeCell ref="A1:${lastColumn}1"/></mergeCells>`
    : "";
  const filter = frozenRows > 0 && rows.length > frozenRows
    ? `<autoFilter ref="A${frozenRows}:${lastColumn}${rows.length}"/>`
    : "";

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:${lastColumn}${rows.length}"/>
  ${pane}
  <sheetFormatPr defaultRowHeight="18"/>
  <cols>${columns}</cols>
  <sheetData>${rowXml}</sheetData>
  ${filter}${merge}
  <pageMargins left="0.35" right="0.35" top="0.5" bottom="0.5" header="0.2" footer="0.2"/>
</worksheet>`;
}

function stylesXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="3">
    <font><sz val="11"/><color rgb="FF302A35"/><name val="Calibri"/><family val="2"/></font>
    <font><b/><sz val="16"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font>
    <font><b/><sz val="11"/><color rgb="FF3A2440"/><name val="Calibri"/><family val="2"/></font>
  </fonts>
  <fills count="4">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF3A2440"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF5DFAC"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border><left/><right/><top/><bottom style="thin"><color rgb="FFDCE2E7"/></bottom><diagonal/></border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="5">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1"/>
    <xf numFmtId="4" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
  </cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;
}

export function buildStudentResults(
  notes: StudentDashboardData["notes"]
): StudentSubjectResult[] {
  const grouped = new Map<number, Omit<StudentSubjectResult, "average">>();

  for (const note of notes) {
    let subject = grouped.get(note.matiere_id);
    if (!subject) {
      subject = {
        id: note.matiere_id,
        name: note.matiere_nom,
        coefficient: Number(note.coefficient),
        grades: { oral: null, tp: null, td: null },
        legacyNotes: [],
      };
      grouped.set(note.matiere_id, subject);
    }

    if (note.evaluation_type) {
      subject.grades[note.evaluation_type] = Number(note.note);
    } else {
      subject.legacyNotes.push(Number(note.note));
    }
  }

  return Array.from(grouped.values())
    .map((subject) => {
      const availableGrades = evaluationTypes
        .map((type) => subject.grades[type])
        .filter((grade): grade is number => grade !== null);
      return {
        ...subject,
        average: availableGrades.length > 0
          ? availableGrades.reduce((sum, grade) => sum + grade, 0) / availableGrades.length
          : null,
      };
    })
    .sort((left, right) => left.name.localeCompare(right.name, "fr"));
}

export function calculateWeightedAverage(subjects: StudentSubjectResult[]) {
  const eligible = subjects.filter(
    (subject) => subject.average !== null && subject.coefficient > 0
  );
  const totalCoefficient = eligible.reduce(
    (sum, subject) => sum + subject.coefficient,
    0
  );
  if (totalCoefficient === 0) return null;

  return eligible.reduce(
    (sum, subject) => sum + (subject.average ?? 0) * subject.coefficient,
    0
  ) / totalCoefficient;
}

export function createStudentWorkbook(
  data: StudentDashboardData,
  subjects: StudentSubjectResult[],
  weightedAverage: number | null
) {
  const details: WorksheetRow[] = [
    { cells: ["RELEVÉ DE NOTES"], styles: [1], height: 30 },
    { cells: ["Étudiant", `${data.student.prenom} ${data.student.nom}`], styles: [3, 0] },
    { cells: ["Email", data.student.email], styles: [3, 0] },
    { cells: ["Classe", data.student.classe], styles: [3, 0] },
    {
      cells: [
        "Moyenne générale pondérée",
        weightedAverage === null ? "Non disponible" : Math.round(weightedAverage * 100) / 100,
      ],
      styles: [3, weightedAverage === null ? 0 : 4],
    },
    { cells: [] },
    {
      cells: ["Matière", "Coefficient", "Oral / 20", "TP / 20", "TD / 20", "Moyenne matière / 20"],
      styles: [2, 2, 2, 2, 2, 2],
    },
    ...subjects.map((subject) => ({
      cells: [
        subject.name,
        subject.coefficient,
        subject.grades.oral,
        subject.grades.tp,
        subject.grades.td,
        subject.average === null ? null : Math.round(subject.average * 100) / 100,
      ],
      styles: [undefined, 4, 4, 4, 4, 4],
    })),
  ];

  const sheets: Array<{ name: string; xml: string }> = [
    {
      name: "Résultats",
      xml: worksheetXml(details, [30, 15, 14, 14, 14, 24], 7, true),
    },
  ];

  const legacyNotes = data.notes.filter((note) => note.evaluation_type === null);
  if (legacyNotes.length > 0) {
    const history: WorksheetRow[] = [
      { cells: ["Matière", "Note / 20", "Information"], styles: [2, 2, 2] },
      ...legacyNotes.map((note) => ({
        cells: [
          note.matiere_nom,
          Number(note.note),
          "Note antérieure sans catégorie; non incluse dans les moyennes.",
        ],
        styles: [undefined, 4, undefined],
      })),
    ];
    sheets.push({
      name: "Notes antérieures",
      xml: worksheetXml(history, [30, 15, 60], 1),
    });
  }

  const sheetContentTypes = sheets.map((_, index) =>
    `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
  ).join("");
  const sheetEntries = sheets.map((sheet, index) =>
    `<sheet name="${xmlEscape(sheet.name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`
  ).join("");
  const sheetRelations = sheets.map((_, index) =>
    `<Relationship Id="rId${index + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`
  ).join("");
  const workbookRelations = `${sheetRelations}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`;
  const sheetFiles = Object.fromEntries(
    sheets.map((sheet, index) => [`xl/worksheets/sheet${index + 1}.xml`, strToU8(sheet.xml)])
  );
  const workbookFiles: Record<string, Uint8Array> = {
    "[Content_Types].xml": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${sheetContentTypes}
</Types>`),
    "_rels/.rels": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`),
    "xl/workbook.xml": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>${sheetEntries}</sheets>
</workbook>`),
    "xl/_rels/workbook.xml.rels": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${workbookRelations}
</Relationships>`),
    "xl/styles.xml": strToU8(stylesXml()),
    ...sheetFiles,
  };

  return zipSync(workbookFiles);
}
