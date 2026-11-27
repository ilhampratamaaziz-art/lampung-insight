/**
 * Strict RFC 4180 CSV parser & spreadsheet formula-injection scanner.
 * Handles UTF-8 BOM, quoted fields with internal commas, escaped quotes (""),
 * and both CRLF and LF line endings without mutating numeric precision.
 */

export interface ParsedCsvDocument {
  readonly hasBom: boolean;
  readonly headers: readonly string[];
  readonly rows: readonly Readonly<Record<string, string>>[];
  readonly rawLineRows: readonly (readonly string[])[];
}

export function parseCsvText(csvText: string): ParsedCsvDocument {
  const hasBom = csvText.startsWith("\uFEFF");
  const content = hasBom ? csvText.slice(1) : csvText;

  const records: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < content.length; i += 1) {
    const ch = content[i];
    const next = content[i + 1];

    if (inQuotes) {
      if (ch === '"') {
        if (next === '"') {
          currentField += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentField);
      currentField = "";
    } else if (ch === "\r" && next === "\n") {
      currentRow.push(currentField);
      records.push(currentRow);
      currentRow = [];
      currentField = "";
      i += 1;
    } else if (ch === "\n") {
      currentRow.push(currentField);
      records.push(currentRow);
      currentRow = [];
      currentField = "";
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    records.push(currentRow);
  }

  // Drop trailing empty lines if any
  const nonEmptyRecords = records.filter(
    (row) => !(row.length === 1 && row[0]?.trim() === "")
  );

  if (nonEmptyRecords.length === 0) {
    return { hasBom, headers: [], rows: [], rawLineRows: [] };
  }

  const headers = nonEmptyRecords[0] ?? [];
  const dataLines = nonEmptyRecords.slice(1);
  const rows: Readonly<Record<string, string>>[] = dataLines.map((cells) => {
    const obj: Record<string, string> = {};
    for (let c = 0; c < headers.length; c += 1) {
      const key = headers[c];
      if (key !== undefined) {
        obj[key] = cells[c] ?? "";
      }
    }
    return Object.freeze(obj);
  });

  return {
    hasBom,
    headers,
    rows,
    rawLineRows: dataLines,
  };
}

/**
 * Checks whether a CSV cell value could trigger spreadsheet formula injection
 * when opened in Excel / Calc / Sheets (OWASP CSV Injection characters: =, +, -, @, \t, \r).
 */
export function hasSpreadsheetFormulaInjection(cellValue: string): boolean {
  if (cellValue.length === 0) {
    return false;
  }
  const firstChar = cellValue[0];
  return (
    firstChar === "=" ||
    firstChar === "+" ||
    firstChar === "-" ||
    firstChar === "@" ||
    firstChar === "\t" ||
    firstChar === "\r"
  );
}
