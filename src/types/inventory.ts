export type LabId = 'FISIKA' | 'KIMIA' | 'BIOLOGI' | 'SMP_TERPADU';

export interface LabInfo {
  id: LabId;
  name: string;
  shortName: string;
  schoolLevel: 'SMA' | 'SMP';
  color: string;
  badgeBg: string;
  borderColor: string;
  roomLocation: string;
  leadPerson: string;
}

export const LAB_DEFINITIONS: Record<LabId, LabInfo> = {
  FISIKA: {
    id: 'FISIKA',
    name: 'Laboratorium Fisika (SMA)',
    shortName: 'Fisika SMA',
    schoolLevel: 'SMA',
    color: 'text-sky-700',
    badgeBg: 'bg-sky-50 text-sky-700 border-sky-200',
    borderColor: 'border-sky-300',
    roomLocation: 'Gedung B Lt. 2 . R. Physics Lab',
    leadPerson: 'Oktaviawan Arif Sudarsono, M. Pd., Gr.',
  },
  KIMIA: {
    id: 'KIMIA',
    name: 'Laboratorium Kimia (SMA)',
    shortName: 'Kimia SMA',
    schoolLevel: 'SMA',
    color: 'text-amber-700',
    badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
    borderColor: 'border-amber-300',
    roomLocation: 'Gedung B Lt. 1 . R. Chemistry Lab',
    leadPerson: 'Ilham Nurkholis Majid, S. Pd., Gr.',
  },
  BIOLOGI: {
    id: 'BIOLOGI',
    name: 'Laboratorium Biologi (SMA)',
    shortName: 'Biologi SMA',
    schoolLevel: 'SMA',
    color: 'text-emerald-700',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    borderColor: 'border-emerald-300',
    roomLocation: 'Gedung B Lt. 1 . R. Biology Lab',
    leadPerson: 'Siti Aminatuh Juhriah, M. Si., Gr.',
  },
  SMP_TERPADU: {
    id: 'SMP_TERPADU',
    name: 'Laboratorium IPA Terpadu (SMP)',
    shortName: 'IPA SMP Terpadu',
    schoolLevel: 'SMP',
    color: 'text-indigo-700',
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    borderColor: 'border-indigo-300',
    roomLocation: 'Gedung B Lt. 1 & 2 . R. Science Lab',
    leadPerson: 'Farkhatul Amaliya, S. Pd',
  },
};

export type ItemCategory =
  | 'Alat Ukur & Neraca'
  | 'Alat Gelas & Keramik'
  | 'Bahan Kimia & Reagen'
  | 'Instrumen Optik'
  | 'Model & Preparat Biologi'
  | 'Kit Praktikum Terpadu'
  | 'Perkakas & Keselamatan Kerja';

export interface LabStockDistribution {
  FISIKA: number;
  KIMIA: number;
  BIOLOGI: number;
  SMP_TERPADU: number;
}

export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  category: ItemCategory;
  primaryLab: LabId | 'ALL';
  unit: string;
  initialStock2026: number;
  totalIn: number;
  totalOut: number;
  currentTotalStock: number;
  minStockAlert: number;
  conditionGood: number;
  conditionLightDamage: number;
  conditionHeavyDamage: number;
  distribution: LabStockDistribution;
  storageRack: string;
  brandOrSpec: string;
  expiredDate?: string; // Tanggal Kadaluarsa (Khusus Bahan Kimia / Reagen)
  calibrationStatus?: 'Bagus' | 'Rusak' | 'Perlu Kalibrasi'; // Status Kondisi & Kalibrasi Alat
  notes?: string;
  lastUpdated: string;
}

export type TransactionType = 'IN' | 'OUT' | 'TRANSFER';

export interface StockTransaction {
  id: string;
  itemId: string;
  itemCode: string;
  itemName: string;
  type: TransactionType;
  quantity: number;
  date: string;
  targetLab: LabId;
  fromLab?: LabId;
  purpose: string;
  userId?: string;
  picName: string;
  studentClassOrBatch?: string;
  conditionStatus: 'Baik' | 'Rusak Ringan' | 'Rusak Berat';
  notes?: string;
  createdAt: string;
}

// ==============================================================================
// MODUL PEMINJAMAN & PENGEMBALIAN ALAT PRAKTIKUM SERTA LAPORAN PECAH / RUSAK
// ==============================================================================

export type LoanBorrowerType = 'GURU' | 'SISWA';
export type LoanStatus = 'DIPINJAM' | 'KEMBALI_BAIK' | 'KEMBALI_RUSAK_PECAH';

export interface ToolLoanRecord {
  id: string;
  code: string;
  itemId: string;
  itemCode: string;
  itemName: string;
  quantity: number;
  borrowerType: LoanBorrowerType;
  borrowerName: string;
  borrowerClassOrDept: string;
  schoolLevel: 'SMP' | 'SMA';
  targetLab: LabId;
  borrowDate: string;
  expectedReturnDate: string;
  actualReturnDate?: string;
  purpose: string;
  status: LoanStatus;
  returnedCondition?: 'Baik' | 'Rusak Ringan' | 'Pecah / Rusak Berat' | 'Hilang';
  damagedQuantity?: number;
  damageIncidentReport?: string;
  actionTaken?: string;
  picOfficer: string;
  notes?: string;
  createdAt: string;
}

// ==============================================================================
// MODUL KALIBRASI ALAT PRAKTIKUM & SENSOR PRESISI LABORATORIUM
// ==============================================================================

export type CalibrationStatus =
  | 'TERKALIBRASI'
  | 'MENDEKATI_JATUH_TEMPO'
  | 'KADALUARSA'
  | 'PERLU_PERBAIKAN';

export type CalibrationResult = 'LULUS' | 'LULUS_BERSYARAT' | 'GAGAL' | 'BELUM_DIUJI';

export interface CalibrationRecord {
  id: string;
  itemId: string;
  itemCode: string;
  itemName: string;
  lab: LabId;
  instrumentType: string; // Misal: 'Neraca Digital / Analitik', 'Sensor pH Digital', 'Sensor Suhu / Termometer', dsb.
  serialNumber: string;
  brandOrModel: string;
  locationRack: string;
  lastCalibrationDate: string; // YYYY-MM-DD
  calibrationIntervalMonths: number; // 3, 6, atau 12 bulan
  nextCalibrationDueDate: string; // YYYY-MM-DD
  calibratedBy: string; // Laboran / Teknisi / Lembaga Kalibrasi
  certificateNumber?: string;
  result: CalibrationResult;
  status: CalibrationStatus;
  measuredDeviation?: string; // misal: "+0.002 g" atau "-0.04 pH"
  standardReference?: string; // misal: "Anak Timbangan Standar E2" / "Larutan Buffer pH 4.01 & 7.00"
  actionTaken?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type UserRole =
  | 'KEPALA_LAB'
  | 'LABORAN_FISIKA'
  | 'LABORAN_KIMIA'
  | 'LABORAN_BIOLOGI'
  | 'GURU_IPA_SMP'
  | 'LABORAN';

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  roleTitle: string;
  assignedLab: LabId | 'ALL';
  avatarInitials: string;
  avatarUrl?: string; // Data URL Base64 or image URL (PNG / JPG)
  schoolIdNumber: string;
  nip?: string;
  password?: string;
  status?: 'aktif' | 'nonaktif';
  phone?: string;
  createdAt?: string;
  lastPasswordChangedAt?: string;
}

export interface PasswordChangeLog {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userRole: UserRole;
  requestedAt: string;
  completedAt?: string;
  verificationCode: string; // 6-digit OTP
  status: 'PENDING' | 'VERIFIED' | 'EXPIRED';
  newPasswordMasked?: string;
  device?: string;
}

export interface PengaturanSistem {
  id: number;
  nama_sistem: string;
  nama_sekolah: string;
  logo_url?: string; // URL gambar atau Base64 data logo resmi instansi pada sidebar & aplikasi
  teks_pengumuman: string;
  tipe_pengumuman: 'info' | 'warning' | 'success';
  tampilkan_pengumuman: boolean;
  tahun_ajaran: string;
  sub_judul_dashboard?: string;
  kontak_bantuan?: string;
  updated_at: string;
  updated_by?: string;
}

export const DEFAULT_PENGATURAN_SISTEM: PengaturanSistem = {
  id: 1,
  nama_sistem: 'SIMLAB AR-RAHMAH CENDEKIA',
  nama_sekolah: 'SMP dan SMA IT Ar-Rahmah Cendekia',
  logo_url: '/src/assets/images/arcss_logo_official.svg',
  teks_pengumuman: 'PENGUMUMAN RESMI: Rekapitulasi terpusat stok barang inventaris laboratorium IPA Terpadu Tahun 2026 telah disinkronkan realtime dengan Laboratorium Fisika, Kimia, Biologi, dan IPA Terpadu SMP. Harap seluruh penanggung jawab memeriksa berkala kondisi alat praktikum.',
  tipe_pengumuman: 'info',
  tampilkan_pengumuman: true,
  tahun_ajaran: '2026',
  sub_judul_dashboard: 'Sistem Rekapitulasi Stok Barang Inventaris Laboratorium IPA Terpadu SMP dan SMA IT Ar-Rahmah Cendekia',
  kontak_bantuan: 'ilham.nurkholis114@guru.sma.belajar.id',
  updated_at: '2026-10-14 20:00:00',
  updated_by: 'Ilham Nurkholis Majid, S. Pd., Gr.',
};

export interface KopBeritaAcaraConfig {
  logoUrl?: string; // Data URL Base64 logo instansi (PNG / JPG)
  namaYayasan: string;
  namaSekolah: string;
  unitLaboratorium: string;
  alamat: string;
  kotaPenetapan: string;
  tanggalPenetapan: string;
  // Penandatangan 1: Penanggung Jawab Laboratorium
  pjTitle: string;
  pjInstansi: string;
  pjNama: string;
  pjNip: string;
  // Penandatangan 2: Kepala Laboratorium IPA Terpadu
  kepalaLabTitle: string;
  kepalaLabInstansi: string;
  kepalaLabNama: string;
  kepalaLabNip: string;
  // Penandatangan 3: Mengetahui, Kepala Sekolah
  kepalaSekolahTitle: string;
  kepalaSekolahInstansi: string;
  kepalaSekolahNama: string;
  kepalaSekolahNip: string;
}

export const DEFAULT_KOP_CONFIG: KopBeritaAcaraConfig = {
  logoUrl: '', // Kosong = gunakan logo default sistem
  namaYayasan: 'YAYASAN BAYTU RAHMAH MADANIA',
  namaSekolah: 'SMP dan SMA IT Ar-Rahmah Cendekia',
  unitLaboratorium: 'UNIT LABORATORIUM IPA TERPADU SMP DAN SMA IT AR-RAHMAH CENDEKIA',
  alamat:
    'Gedung B Unit Laboratorium IPA Terpadu SMP dan SMA IT Ar-Rahmah Cendekia, Jl. Raya Merdeka No.338, RT.003/RW.002, Cimone Jaya, Kec. Karawaci, Kota Tangerang, Banten 15114',
  kotaPenetapan: 'Kota Tangerang',
  tanggalPenetapan: '', // Kosong = otomatis tanggal sistem saat ini
  // Slot 1 (Kiri): Kepala Laboratorium IPA Terpadu
  pjTitle: 'Kepala Laboratorium IPA Terpadu',
  pjInstansi: 'SMP dan SMA IT Ar-Rahmah Cendekia',
  pjNama: 'Ilham Nurkholis Majid, S. Pd., Gr.',
  pjNip: 'NIP. 2025.14.02.03',
  // Slot 2 (Tengah): Mengetahui, Kepala Sekolah SMP IT
  kepalaLabTitle: 'Mengetahui, Kepala Sekolah SMP IT',
  kepalaLabInstansi: 'SMP IT Ar-Rahmah',
  kepalaLabNama: 'Putranto Bayu Aji, S. Pd. I., M. Ed.', // <-- Ganti dengan nama asli
  kepalaLabNip: 'NIP. 2025.04.04.41 ', // <-- Ganti dengan NIPY asli
  // Slot 3 (Kanan): Mengetahui, Kepala Sekolah SMA IT
  kepalaSekolahTitle: 'Mengetahui, Kepala Sekolah SMA IT',
  kepalaSekolahInstansi: 'SMA IT Ar-Rahmah Cendekia',
  kepalaSekolahNama: 'Narendra Ichiputra Hariyanto, S. Si., S. Pd.,M. Biomed.',
  kepalaSekolahNip: 'NIP. 0925.0214.01',
};



// ==============================================================================
// MODUL BUKU KENDALI PRAKTIKUM GURU & BERITA ACARA OTOMATIS (2026)
// ==============================================================================

export type SchoolUnit = 'SMP' | 'SMA';

export interface LabClass {
  id: number;
  nama_kelas: string;
  tahun_ajaran: string;
  unit?: SchoolUnit;
  created_at?: string;
}

export type StudentStatus = 'aktif' | 'pindah' | 'keluar';

export interface LabStudent {
  id: number;
  nama_siswa: string;
  kelas_id: number;
  nisn?: string;
  unit?: SchoolUnit;
  gender?: 'Laki-laki' | 'Perempuan' | string;
  status?: StudentStatus;
  status_keterangan?: string;
  created_at?: string;
}

export interface ParsedExcelStudent {
  nama_siswa: string;
  nisn?: string;
  nama_kelas: string;
  tingkat_sekolah?: SchoolUnit;
  jenis_kelamin?: 'Laki-laki' | 'Perempuan';
  status_keaktifan?: string;
  tahun_ajaran?: string;
  isNisnFallback?: boolean;
}

export type StudentAttendanceStatus = 'Hadir' | 'Sakit' | 'Izin' | 'Alpa';

export interface StudentScoreEntry {
  student_id: number;
  nama: string;
  nisn?: string;
  nilai_kinerja: number;
  nilai_laporan: number;
  nilai_akhir: number;
  status: StudentAttendanceStatus;
  catatan?: string;
}

export interface LabActivityRecord {
  id: number;
  tanggal_kegiatan: string;
  laboratorium: LabId;
  kelas_id: number;
  judul_percobaan: string;
  materi_pokok?: string;
  jumlah_hadir: number;
  jumlah_absen: number;
  nama_absen?: string;
  rekap_nilai_json: string; // JSON String of StudentScoreEntry[]
  catatan_kejadian?: string;
  guru_id?: number;
  nama_guru?: string;
  created_at?: string;
}

export interface NewLabActivityInput {
  tanggal_kegiatan: string;
  laboratorium: LabId;
  kelas_id: number;
  judul_percobaan: string;
  materi_pokok?: string;
  catatan_kejadian?: string;
  guru_id?: number;
  nama_guru?: string;
  student_scores?: StudentScoreEntry[];
  rekap_nilai_json?: string;
  jumlah_hadir?: number;
  jumlah_absen?: number;
  nama_absen?: string;
}

export interface LabActivityLabSummary {
  laboratorium: LabId;
  nama_lab: string;
  total_aktivitas: number;
  total_siswa_hadir: number;
  total_siswa_absen: number;
  nilai_rata_rata: number;
}

export interface LabActivitiesGroupedSummary {
  byLab: Record<LabId, LabActivityLabSummary>;
  totalAktivitasAll: number;
  rataRataSemuaLab: number;
}

export const INITIAL_LAB_CLASSES: LabClass[] = [];

export const INITIAL_LAB_STUDENTS: LabStudent[] = [];

export const INITIAL_LAB_ACTIVITIES: LabActivityRecord[] = [];

// ==============================================================================
// TOAST NOTIFICATIONS (NON-INTRUSIVE USER FEEDBACK & ACL ALERTS)
// ==============================================================================

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number; // in milliseconds, default 4500
  timestamp?: number;
}

