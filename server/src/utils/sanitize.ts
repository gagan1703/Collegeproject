/**
 * Escapes characters that spreadsheets (Excel, Google Sheets, LibreOffice Calc)
 * interpret as formulas (=, +, -, @, tab, carriage return).
 */
export function sanitizeSpreadsheetField(val: unknown): string {
  if (val === null || val === undefined) return '';
  const str = String(val).trim();
  const dangerousPrefixes = ['=', '+', '-', '@', '\t', '\r'];
  if (dangerousPrefixes.some((prefix) => str.startsWith(prefix))) {
    return `'${str}`;
  }
  return str;
}
