import { InventoryItem, StockTransaction, UserAccount, ToolLoanRecord, CalibrationRecord } from '../types/inventory';

export const INITIAL_ACCOUNTS: UserAccount[] = [
  {
    id: 'user-kepala-lab',
    email: 'Ilham.nurkholis114@guru.sma.belajar.id',
    name: 'Ilham Nurkholis Majid, S. Pd., Gr.',
    role: 'KEPALA_LAB',
    roleTitle: 'Kepala Laboratorium IPA Terpadu & Penanggung Jawab Lab Kimia',
    assignedLab: 'ALL',
    avatarInitials: 'IM',
    schoolIdNumber: 'ARC-2026-LAB01',
    nip: '2025.14.02.03',
    password: 'kimiamantap123',
    status: 'aktif',
    createdAt: '2026-01-01',
  },
  {
    id: 'user-fisika',
    email: 'oktaviawan901@guru.smp.belajar.id',
    name: 'Oktaviawan Arif Sudarsono, M. Pd., Gr.',
    role: 'LABORAN_FISIKA',
    roleTitle: 'Penanggung Jawab Lab Fisika (SMA)',
    assignedLab: 'FISIKA',
    avatarInitials: 'OA',
    schoolIdNumber: 'ARC-2026-FIS02',
    nip: '2025.14.02.08',
    password: 'labarcss2026',
    status: 'aktif',
    createdAt: '2026-01-01',
  },
  {
    id: 'user-biologi',
    email: 'sitijuhriahssi21@guru.sma.belajar.id',
    name: 'Siti Aminatuh Juhriah, M. Si., Gr.',
    role: 'LABORAN_BIOLOGI',
    roleTitle: 'Penanggung Jawab Lab Biologi (SMA)',
    assignedLab: 'BIOLOGI',
    avatarInitials: 'SA',
    schoolIdNumber: 'ARC-2026-BIO04',
    nip: '2025.14.02.10',
    password: 'labarcss2026',
    status: 'aktif',
    createdAt: '2026-01-01',
  },
  {
    id: 'user-ipa-smp',
    email: 'farkhatullamaliyaa@gmail.com',
    name: 'Farkhatul Amaliya, S. Pd',
    role: 'GURU_IPA_SMP',
    roleTitle: 'Laboran dan Guru IPA Terpadu (SMP)',
    assignedLab: 'SMP_TERPADU',
    avatarInitials: 'FA',
    schoolIdNumber: 'ARC-2026-SMP05',
    nip: '-',
    password: 'labarcss2026',
    status: 'aktif',
    createdAt: '2026-01-01',
  },
];

export const INITIAL_ITEMS: InventoryItem[] = [];

export const INITIAL_TRANSACTIONS: StockTransaction[] = [];

export const INITIAL_TOOL_LOANS: ToolLoanRecord[] = [];

export const INITIAL_CALIBRATIONS: CalibrationRecord[] = [];