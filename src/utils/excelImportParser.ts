import * as XLSX from 'xlsx';
import { LabId, ItemCategory, InventoryItem, UserAccount } from '../types/inventory';
import {
  ParsedStokAwalRow,
  ParsedStokMasukRow,
  SheetParseResult,
  ExcelImportSummary,
  DetectedLaboranUser,
} from '../types/excelImport';

/**
 * Normalizes text for matching item names
 */
export function normalizeItemName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Builds a strict per-lab composite key so identical item names in different Excel sheets
 * are always kept separate per laboratory.
 */
function getLabItemKey(labId: LabId | 'ALL', name: string): string {
  return `${labId}::${normalizeItemName(name)}`;
}

/**
 * Checks if a unit string represents a chemical/substance netto quantity (volume or mass)
 * rather than physical container/packaging count.
 */
export function isNettoUnit(unitStr?: string): boolean {
  if (!unitStr) return false;
  const clean = unitStr.toLowerCase().trim();
  return /^(gram|gr|g|mg|kg|kilo|ml|milli|liter|l|ltr|cc|ppm|%|mol|molar)$/i.test(clean);
}

/**
 * Calculates the physical packaging unit count (Item Count / Kemasan / Botol / Pcs)
 * for a single inventory item, preventing raw chemical netto (e.g. 1000 gram, 500 ml)
 * from inflating the physical unit metrics.
 */
export function calculatePhysicalPackagingCount(item: InventoryItem, labId?: LabId): number {
  const isNetto = isNettoUnit(item.unit);
  const isChemical = item.category === 'Bahan Kimia & Reagen';

  if (labId) {
    const rawLabStock = item.distribution?.[labId] || 0;
    if (rawLabStock <= 0) return 0;

    if (isNetto || (isChemical && rawLabStock >= 30)) {
      return 1;
    }
    return rawLabStock;
  }

  const rawTotal = item.currentTotalStock;
  if (rawTotal <= 0) return 0;

  if (isNetto || (isChemical && rawTotal >= 30)) {
    const activeLabsCount = Object.values(item.distribution || {}).filter((qty) => (qty || 0) > 0).length;
    return Math.max(1, activeLabsCount);
  }

  return rawTotal;
}

/**
 * Extracts numeric value and standardized unit while preserving:
 * unit, pcs, gram, pack, ml (from mL/ml), set, roll, sheet, botol, kotak, jerigen, kit, lembar, liter, kg
 */
export function extractNumberAndUnit(input: string | number | null | undefined): {
  number: number;
  unit: string;
} {
  if (input === null || input === undefined || input === '') {
    return { number: 0, unit: 'unit' };
  }

  if (typeof input === 'number') {
    return { number: Math.max(0, Math.round(input)), unit: 'unit' };
  }

  const str = String(input).trim();
  const lower = str.toLowerCase();

  // 1. Cek satuan kemasan eksplisit terlebih dahulu (contoh: "4 botol (500ml)", "2 roll", "10 pcs")
  const packagingRegex =
    /(\d+(?:[.,]\d+)?)\s*(botol|btl|pack|pak|kotak|box|set|st|roll|rol|sheet|tube|tabung|jerigen|drigen|vial|lembar|kit|buah|bh|pcs|unit)\b/i;
  const packMatch = lower.match(packagingRegex);

  if (packMatch) {
    const qty = Math.max(0, Math.round(parseFloat(packMatch[1].replace(',', '.'))));
    const rawPackUnit = packMatch[2].toLowerCase();
    let standardizedUnit = 'unit';

    if (['botol', 'btl', 'vial', 'tube', 'tabung'].includes(rawPackUnit)) standardizedUnit = 'botol';
    else if (['pack', 'pak'].includes(rawPackUnit)) standardizedUnit = 'pack';
    else if (['kotak', 'box'].includes(rawPackUnit)) standardizedUnit = 'kotak';
    else if (['set', 'st'].includes(rawPackUnit)) standardizedUnit = 'set';
    else if (['roll', 'rol'].includes(rawPackUnit)) standardizedUnit = 'roll';
    else if (['sheet'].includes(rawPackUnit)) standardizedUnit = 'sheet';
    else if (['jerigen', 'drigen'].includes(rawPackUnit)) standardizedUnit = 'jerigen';
    else if (['kit'].includes(rawPackUnit)) standardizedUnit = 'kit';
    else if (['pcs'].includes(rawPackUnit)) standardizedUnit = 'pcs';
    else if (['lembar'].includes(rawPackUnit)) standardizedUnit = 'lembar';
    else if (['buah', 'bh', 'unit'].includes(rawPackUnit)) standardizedUnit = 'unit';

    return { number: qty, unit: standardizedUnit };
  }

  // 2. Fallback untuk satuan netto / teks umum (contoh: "100 gram", "500 mL", "2,5 liter")
  const numMatch = str.match(/(\d+(?:[.,]\d+)?)/);
  if (!numMatch) {
    return { number: 0, unit: 'unit' };
  }

  const numValue = Math.round(parseFloat(numMatch[1].replace(',', '.'))) || 0;
  const remainder = str.replace(numMatch[0], '').replace(/[()]/g, '').trim().toLowerCase();
  const unitMatch = remainder.match(/[a-zA-Z]+/);
  let unit = unitMatch ? unitMatch[0].toLowerCase() : 'unit';

  if (['bh', 'buah', 'unit'].includes(unit)) unit = 'unit';
  else if (unit === 'pcs') unit = 'pcs';
  else if (['btl', 'botol'].includes(unit)) unit = 'botol';
  else if (['pk', 'pack', 'pak'].includes(unit)) unit = 'pack';
  else if (['kotak', 'box'].includes(unit)) unit = 'kotak';
  else if (['st', 'set'].includes(unit)) unit = 'set';
  else if (['roll', 'rol'].includes(unit)) unit = 'roll';
  else if (['sheet'].includes(unit)) unit = 'sheet';
  else if (['l', 'liter', 'ltr'].includes(unit)) unit = 'liter';
  else if (['ml', 'milli'].includes(unit)) unit = 'ml';
  else if (['gr', 'gram', 'g'].includes(unit)) unit = 'gram';
  else if (['kg', 'kilo'].includes(unit)) unit = 'kg';
  else if (['lembar'].includes(unit)) unit = 'lembar';

  return { number: numValue, unit };
}

/**
 * Maps raw "Jenis Item" text:
 * - 'Jangka panjang' -> 'alat'
 * - 'Habis pakai' -> 'reagen'
 */
export function mapJenisItem(rawJenis: string | null | undefined): 'alat' | 'reagen' {
  if (!rawJenis) return 'alat';
  const lower = String(rawJenis).toLowerCase().trim();

  if (lower.includes('habis') || lower.includes('pakai') || lower.includes('reagen') || lower.includes('kimia')) {
    return 'reagen';
  }
  return 'alat';
}

/**
 * Maps 'alat' or 'reagen' to full ItemCategory in system
 */
export function resolveCategory(jenis: 'alat' | 'reagen', labId: LabId): ItemCategory {
  if (jenis === 'reagen') {
    return 'Bahan Kimia & Reagen';
  }

  switch (labId) {
    case 'FISIKA':
      return 'Alat Ukur & Neraca';
    case 'KIMIA':
      return 'Alat Gelas & Keramik';
    case 'BIOLOGI':
      return 'Model & Preparat Biologi';
    case 'SMP_TERPADU':
    default:
      return 'Kit Praktikum Terpadu';
  }
}

/**
 * Maps sheet name to system LabId
 */
export function mapSheetToLabId(sheetName: string): LabId {
  const upper = sheetName.toUpperCase().trim();
  if (upper.includes('SMP') || upper.includes('TERPADU') || upper.includes('SCIENCE')) {
    return 'SMP_TERPADU';
  }
  if (upper.includes('FISIK') || upper.includes('PHYSIC')) return 'FISIKA';
  if (upper.includes('KIMI') || upper.includes('CHEM')) return 'KIMIA';
  if (upper.includes('BIOLOG') || upper.includes('BIO')) return 'BIOLOGI';
  if (upper.includes('IPA')) return 'SMP_TERPADU';
  return 'FISIKA';
}

export interface OfficialStaffProfile {
  id: string;
  name: string;
  email: string;
  roleTitle: string;
  assignedLab: 'ALL' | 'FISIKA' | 'BIOLOGI' | 'SMP_TERPADU' | 'KIMIA';
  badge: string;
  keywords: string[];
}

export const OFFICIAL_STAFF_ACCOUNTS: OfficialStaffProfile[] = [
  {
    id: 'user-kepala-lab',
    name: 'Ilham Nurkholis Majid, S. Pd., Gr.',
    email: 'Ilham.nurkholis114@guru.sma.belajar.id',
    roleTitle: 'Kepala Laboratorium IPA Terpadu & PJ Lab Kimia',
    assignedLab: 'KIMIA',
    badge: 'Kepala Lab & PJ Lab Kimia (Utama / Fallback)',
    keywords: ['ilham'],
  },
  {
    id: 'user-fisika',
    name: 'Oktaviawan Arif Sudarsono, M. Pd., Gr.',
    email: 'oktaviawan901@guru.smp.belajar.id',
    roleTitle: 'Penanggung Jawab Lab Fisika (SMA)',
    assignedLab: 'FISIKA',
    badge: 'PJ Lab Fisika (SMA)',
    keywords: ['oktaviawan'],
  },
  {
    id: 'user-biologi',
    name: 'Siti Aminatuh Juhriah, M. Si., Gr.',
    email: 'sitijuhriahssi21@guru.sma.belajar.id',
    roleTitle: 'Penanggung Jawab Lab Biologi (SMA)',
    assignedLab: 'BIOLOGI',
    badge: 'PJ Lab Biologi (SMA)',
    keywords: ['siti', 'aminatuh'],
  },
  {
    id: 'user-ipa-smp',
    name: 'Farkhatul Amaliya, S. Pd',
    email: 'farkhatullamaliyaa@gmail.com',
    roleTitle: 'Laboran dan Guru IPA Terpadu (SMP)',
    assignedLab: 'SMP_TERPADU',
    badge: 'PJ Lab IPA Terpadu (SMP)',
    keywords: ['farkhatul'],
  },
];

/**
 * Strict resolver locking PIC mapping exclusively to the 4 official staff accounts
 */
export function resolveOfficialPicAccount(rawText: string | null | undefined): OfficialStaffProfile {
  const str = String(rawText || '').toLowerCase();

  if (str.includes('oktaviawan')) return OFFICIAL_STAFF_ACCOUNTS[1];
  if (str.includes('ilham')) return OFFICIAL_STAFF_ACCOUNTS[0];
  if (str.includes('siti') || str.includes('aminatuh')) return OFFICIAL_STAFF_ACCOUNTS[2];
  if (str.includes('farkhatul')) return OFFICIAL_STAFF_ACCOUNTS[3];

  return OFFICIAL_STAFF_ACCOUNTS[0];
}

export function extractPicName(rawText: string, specificPicColValue?: string): string {
  const combined = `${specificPicColValue || ''} ${rawText || ''}`;
  return resolveOfficialPicAccount(combined).name;
}

export function generateLaboranAccount(
  rawName: string,
  _assignedLab: LabId | 'ALL' = 'ALL',
  _existingUsers: UserAccount[] = []
): DetectedLaboranUser {
  const official = resolveOfficialPicAccount(rawName);
  return {
    name: official.name,
    email: official.email,
    role: 'laboran',
    passwordDefault: 'labarcss2026',
    assignedLab: official.assignedLab,
    isNew: false,
  };
}

interface ColumnMapping {
  namaIndex: number;
  penyimpananIndex: number;
  keteranganIndex: number;
  jenisIndex: number;
  tanggalIndex?: number;
  picIndex?: number;
}

function detectColumns(headerRow: any[], isSection2 = false): ColumnMapping {
  let namaIndex = -1;
  let penyimpananIndex = -1;
  let keteranganIndex = -1;
  let jenisIndex = -1;
  let tanggalIndex = -1;
  let picIndex = -1;

  headerRow.forEach((col, idx) => {
    if (col === null || col === undefined) return;
    const text = String(col).toLowerCase().trim();

    if (/(nama|alat|bahan|barang|item)/i.test(text) && !/(jenis|tipe)/i.test(text)) {
      if (namaIndex === -1) namaIndex = idx;
    }

    if (/(penyimpanan|lokasi|rak|ruang|posisi|tempat)/i.test(text)) {
      if (penyimpananIndex === -1) penyimpananIndex = idx;
    }

    if (/(keterangan|ket|stok|jumlah|qty|vol|volume|kuantitas)/i.test(text)) {
      if (keteranganIndex === -1) keteranganIndex = idx;
    }

    if (/(jenis|tipe|kategori|sifat)/i.test(text)) {
      if (jenisIndex === -1) jenisIndex = idx;
    }

    if (/(tanggal|tgl|waktu|date|ta|tahun)/i.test(text)) {
      if (tanggalIndex === -1) tanggalIndex = idx;
    }

    if (/(pic|penanggung|pj|laboran|petugas|penerima|user|pengadaan\s*oleh)/i.test(text)) {
      if (picIndex === -1) picIndex = idx;
    }
  });

  if (namaIndex === -1) namaIndex = 1;
  if (penyimpananIndex === -1) penyimpananIndex = 3;
  if (keteranganIndex === -1) keteranganIndex = isSection2 ? 2 : 4;
  if (jenisIndex === -1) jenisIndex = 2;

  return { namaIndex, penyimpananIndex, keteranganIndex, jenisIndex, tanggalIndex, picIndex };
}

function isSection2Header(row: any[]): boolean {
  if (!row || !Array.isArray(row)) return false;
  const joined = row.join(' ').toLowerCase();

  return (
    (joined.includes('stok masuk') ||
      joined.includes('masuk baru') ||
      joined.includes('pengadaan baru') ||
      (joined.includes('masuk') && joined.includes('2026')) ||
      (joined.includes('masuk') && joined.includes('2027'))) &&
    !joined.includes('stok awal')
  );
}

/**
 * Parses an entire Excel workbook according to the SIMLAB multi-sheet specification
 */
export function parseExcelInventoryWorkbook(
  workbook: XLSX.WorkBook,
  fileName: string,
  existingItems: InventoryItem[],
  _existingUsers: UserAccount[] = []
): ExcelImportSummary {
  const summary: ExcelImportSummary = {
    fileName,
    fileSizeBytes: 0,
    sheets: [],
    totalStokAwalItems: 0,
    totalStokMasukExisting: 0,
    totalStokMasukNew: 0,
    totalTransactionsCreated: 0,
    detectedPicUsers: [],
    errors: [],
  };

  // Strict per-lab key: barang bernama sama di sheet berbeda tetap dipisahkan sesuai sheet Excel
  const existingItemsMap = new Map<string, InventoryItem>();
  existingItems.forEach((item) => {
    existingItemsMap.set(getLabItemKey(item.primaryLab, item.name), item);
  });

  const currentStokAwalMap = new Map<string, { name: string; labId: LabId; index: number }>();

  workbook.SheetNames.forEach((sheetName) => {
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) return;

    const labId = mapSheetToLabId(sheetName);
    const rawRows: any[][] = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      defval: '',
      blankrows: false,
    });

    if (rawRows.length === 0) return;

    const sheetResult: SheetParseResult = {
      sheetName,
      labId,
      stokAwalRows: [],
      stokMasukRows: [],
      rawRowCount: rawRows.length,
      warnings: [],
    };

    let isSection2 = false;
    let section1Cols: ColumnMapping | null = null;
    let section2Cols: ColumnMapping | null = null;

    for (let r = 0; r < rawRows.length; r++) {
      const row = rawRows[r];
      if (!row || row.length === 0) continue;

      const rowStr = row.map((c) => String(c || '').trim()).join(' ');
      if (!rowStr) continue;

      if (isSection2Header(row)) {
        isSection2 = true;
        section2Cols = null;
        continue;
      }

      if (!isSection2) {
        const hasHeaderKeywords =
          /(nama|alat|bahan)/i.test(rowStr) && /(penyimpanan|keterangan|stok|jenis)/i.test(rowStr);
        if (hasHeaderKeywords && !section1Cols) {
          section1Cols = detectColumns(row, false);
          continue;
        }

        if (!section1Cols) {
          if (/(stok awal|ta 2025|rekapitulasi|daftar inventaris)/i.test(rowStr)) {
            continue;
          }
          section1Cols = detectColumns(['No', 'Nama Alat dan Bahan', 'Jenis Item', 'Penyimpanan', 'Keterangan'], false);
        }

        const rawName = String(row[section1Cols.namaIndex] || '').trim();
        // Lewati baris kosong, header berulang, atau placeholder '-' (seperti di IPA_SMP Tabel 1)
        if (!rawName || rawName === '-' || /^(no|nomor|nama|total|jumlah)$/i.test(rawName)) {
          continue;
        }

        const rawJenis = String(row[section1Cols.jenisIndex] || '').trim();
        const rawPenyimpanan = String(row[section1Cols.penyimpananIndex] || '').trim();
        const rawKeterangan = String(row[section1Cols.keteranganIndex] || '').trim();

        const { number: stokExtracted, unit } = extractNumberAndUnit(rawKeterangan || rawName);
        const jenisItemMapped = mapJenisItem(rawJenis);

        const stokAwalRow: ParsedStokAwalRow = {
          rowNumber: r + 1,
          sheetName,
          labId,
          namaBarang: rawName,
          jenisItemRaw: rawJenis,
          jenisItemMapped,
          penyimpanan: rawPenyimpanan && rawPenyimpanan !== '-' ? rawPenyimpanan : `Rak Lab ${labId}`,
          keteranganRaw: rawKeterangan,
          stokExtracted: stokExtracted > 0 ? stokExtracted : 1,
          unit: unit || 'unit',
        };

        sheetResult.stokAwalRows.push(stokAwalRow);
        currentStokAwalMap.set(getLabItemKey(labId, rawName), {
          name: rawName,
          labId,
          index: sheetResult.stokAwalRows.length - 1,
        });
      } else {
        const hasHeaderKeywords =
          /(nama|alat|bahan)/i.test(rowStr) && /(jumlah|stok|masuk|qty|keterangan)/i.test(rowStr);
        if (hasHeaderKeywords && !section2Cols) {
          section2Cols = detectColumns(row, true);
          continue;
        }

        if (!section2Cols) {
          if (/(stok masuk|ta 2026|pengadaan baru)/i.test(rowStr)) {
            continue;
          }
          section2Cols = detectColumns(['No', 'Nama Alat dan Bahan', 'Jumlah Masuk', 'Penyimpanan', 'Catatan / PIC'], true);
        }

        const rawName = String(row[section2Cols.namaIndex] || '').trim();
        if (!rawName || rawName === '-' || /^(no|nomor|nama|total|jumlah)$/i.test(rawName)) {
          continue;
        }

        const rawJumlah = String(row[section2Cols.keteranganIndex] || '').trim();
        const rawPenyimpanan = String(row[section2Cols.penyimpananIndex] || '').trim();
        const { number: jumlahExtracted, unit: unitExtracted } = extractNumberAndUnit(rawJumlah);

        const specificPicColVal =
          section2Cols.picIndex !== undefined && section2Cols.picIndex !== -1
            ? String(row[section2Cols.picIndex] || '').trim()
            : undefined;

        const picName = extractPicName(rowStr, specificPicColVal);

        const normKey = getLabItemKey(labId, rawName);
        const existingInDb = existingItemsMap.get(normKey);
        const existingInStokAwal = currentStokAwalMap.has(normKey);

        const isExisting = Boolean(existingInDb || existingInStokAwal);
        const matchedItemId = existingInDb?.id;

        const stokMasukRow = {
          rowNumber: r + 1,
          sheetName,
          labId,
          namaBarang: rawName,
          jumlahRaw: rawJumlah,
          jumlahExtracted: jumlahExtracted > 0 ? jumlahExtracted : 1,
          unit: unitExtracted || 'unit',
          penyimpanan: rawPenyimpanan && rawPenyimpanan !== '-' ? rawPenyimpanan : `Rak Lab ${labId}`,
          keterangan: `Stok Masuk Baru (TA 2026/2027) - PIC: ${picName} [${sheetName}]`,
          picName,
          isExisting,
          matchedItemId,
        } as ParsedStokMasukRow;

        sheetResult.stokMasukRows.push(stokMasukRow);
      }
    }

    summary.sheets.push(sheetResult);
    summary.totalStokAwalItems += sheetResult.stokAwalRows.length;
    sheetResult.stokMasukRows.forEach((row) => {
      if (row.isExisting) {
        summary.totalStokMasukExisting++;
      } else {
        summary.totalStokMasukNew++;
      }
      summary.totalTransactionsCreated++;
    });
  });

  summary.detectedPicUsers = OFFICIAL_STAFF_ACCOUNTS.map((acc) => ({
    name: acc.name,
    email: acc.email,
    role: 'laboran' as const,
    passwordDefault: 'labarcss2026',
    assignedLab: acc.assignedLab,
    isNew: false,
  }));

  return summary;
}

/**
 * Generates an official sample Excel file (.xlsx)
 */
export function generateSampleInventoryExcel(): Uint8Array {
  const wb = XLSX.utils.book_new();

  const createSheetData = (labName: string) => [
    [`REKAPITULASI INVENTARIS ${labName.toUpperCase()}`],
    [`SMP DAN SMA IT AR-RAHMAH CENDEKIA`],
    [],
    [`--- TABEL 1: STOK AWAL (TA 2025/2026) ---`],
    ['No', 'Nama Alat dan Bahan', 'Jenis Item', 'Penyimpanan', 'Keterangan'],
    [1, 'Mikroskop Binokuler Digital ARC', 'Jangka panjang', 'Lemari Optik A-1', '5 unit'],
    [2, 'Gelas Ukur Borosilikat 100 mL', 'Jangka panjang', 'Rak Kaca B-2', '15 unit'],
    [3, 'Natrium Klorida (NaCl) 1000 gram', 'Habis pakai', 'Lemari Reagen Kimia R-2', '1000 gram'],
    [4, 'Asam Klorida (HCl) 1 M', 'Habis pakai', 'Lemari Asam Kimia L-3', '4 botol (500ml)'],
    [5, 'Kertas Lakmus Merah & Biru', 'Habis pakai', 'Laci Reagen K-1', '10 pack'],
    [6, 'Termometer Raksa Skala -10 s.d 110 C', 'Jangka panjang', 'Rak Fisika F-04', '8 unit'],
    [],
    [],
    [`--- TABEL 2: STOK MASUK BARU (TA 2026/2027) ---`],
    ['No', 'Nama Alat dan Bahan', 'Keterangan / Jumlah Masuk', 'Penyimpanan', 'Catatan Pengadaan & PIC Penanggung Jawab'],
    [1, 'Mikroskop Binokuler Digital ARC', '2 unit', 'Lemari Optik A-1', 'Pengadaan APBD 2026 (Diterima oleh Ust. Oktaviawan)'],
    [2, 'Gelas Ukur Borosilikat 100 mL', '5 unit', 'Rak Kaca B-2', 'Restok Tambahan (PIC: Ilham Nurkholis)'],
    [3, 'pH Meter Digital Precision 0.01', '3 unit', 'Lemari Instrumen C-2', 'Alat Baru TA 2026/2027 (Penerima: Usth. Siti Aminatuh)'],
    [4, 'Indikator Universal Paper Test', '6 pack', 'Laci Reagen K-1', 'Pengadaan Baru (PIC: Usth. Farkhatul)'],
  ];

  const sheetsConfig = [
    { name: 'FISIKA', title: 'LABORATORIUM FISIKA (SMA)' },
    { name: 'KIMIA', title: 'LABORATORIUM KIMIA (SMA)' },
    { name: 'BIOLOGI', title: 'LABORATORIUM BIOLOGI (SMA)' },
    { name: 'IPA TERPADU (SMP)', title: 'LABORATORIUM IPA TERPADU (SMP)' },
  ];

  sheetsConfig.forEach(({ name, title }) => {
    const ws = XLSX.utils.aoa_to_sheet(createSheetData(title));
    ws['!cols'] = [
      { wch: 6 },
      { wch: 38 },
      { wch: 18 },
      { wch: 24 },
      { wch: 48 },
    ];
    XLSX.utils.book_append_sheet(wb, ws, name);
  });

  return XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
}