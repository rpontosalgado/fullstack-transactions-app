import xlsx from 'xlsx';

interface SpreadsheetRow {
  cpf: string;
  description: string;
  transactionDate: string;
  points: number;
  value: number;
  status: string;
}

function normalizeCPF(cpf: string): string {
  if (!cpf) return '';
  return cpf.replace(/[^\d]/g, '');
}

function formatDate(value: unknown): string {
  if (typeof value === 'number') {
    const parsed = xlsx.SSF.parse_date_code(value);
    const month = String(parsed.m).padStart(2, '0');
    const day = String(parsed.d).padStart(2, '0');
    return `${parsed.y}-${month}-${day}`;
  }

  const str = String(value ?? '').trim();
  if (!str) return '';

  const match = str.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  if (match) {
    return `${match[3]}-${match[2]}-${match[1]}`;
  }

  return str;
}

function isXlsx(buffer: Buffer): boolean {
  return buffer[0] === 0x50 && buffer[1] === 0x4B && buffer[2] === 0x03 && buffer[3] === 0x04;
}

export function parseSpreadsheet(buffer: Buffer): SpreadsheetRow[] {
  const workbook = isXlsx(buffer)
    ? xlsx.read(buffer, { type: 'buffer' })
    : xlsx.read(buffer.toString('utf-8'), { type: 'string' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data: unknown[][] = xlsx.utils.sheet_to_json(sheet, { header: 1 });

  if (data.length < 2) {
    return [];
  }

  const rows = data.slice(1).map((row) => {
    const cpf = normalizeCPF(String(row[0] ?? ''));
    const description = String(row[1] ?? '').trim();
    const transactionDate = formatDate(row[2]);
    const points = Number(row[3]) || 0;
    const value = Number(row[4]) || 0;
    const status = String(row[5] ?? '').trim();

    return { cpf, description, transactionDate, points, value, status };
  });

  return rows;
}
