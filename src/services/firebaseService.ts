import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { db, auth } from './firebaseConfig';
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import {
  InventoryItem,
  StockTransaction,
  ToolLoanRecord,
  LabActivityRecord,
  LabStudent,
  LabClass,
  UserAccount,
  CalibrationRecord,
} from '../types/inventory';

// Nama-nama collection di Cloud Firestore
export const COLLECTIONS = {
  ITEMS: 'inventory_items',
  TRANSACTIONS: 'transactions',
  LOANS: 'loans',
  ACTIVITIES: 'lab_activities',
  STUDENTS: 'students',
  CLASSES: 'classes',
  USERS: 'users',
  CALIBRATIONS: 'calibrations',
  CONFIG: 'app_config', // <-- baru
} as const;

// Helper agar objek tidak mengandung nilai `undefined` (Firestore menolak `undefined`)
const cleanForFirestore = <T extends Record<string, any>>(obj: T): T => {
  return JSON.parse(JSON.stringify(obj));
};

// ============================================================================
// 1. REAL-TIME SUBSCRIBER GENERIC (`onSnapshot`)
// ============================================================================
export const subscribeCollection = <T>(
  collectionName: string,
  onData: (items: T[]) => void,
  onError?: (err: Error) => void
): Unsubscribe => {
  const colRef = collection(db, collectionName);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const data: T[] = [];
      snapshot.forEach((docSnap) => {
        data.push(docSnap.data() as T);
      });
      onData(data);
    },
    (error) => {
      console.error(`[Firestore] Gagal mendengar collection ${collectionName}:`, error);
      if (onError) onError(error);
    }
  );
};

// ============================================================================
// 2. INVENTORY ITEMS (ALAT & BAHAN)
// ============================================================================
export const upsertItemInFirestore = async (item: InventoryItem): Promise<void> => {
  const docId = String(item.code || item.id).trim().replace(/\//g, '-');
  await setDoc(doc(db, COLLECTIONS.ITEMS, docId), cleanForFirestore(item), { merge: true });
};

export const deleteItemFromFirestore = async (itemIdOrCode: string): Promise<void> => {
  const docId = String(itemIdOrCode).trim().replace(/\//g, '-');
  await deleteDoc(doc(db, COLLECTIONS.ITEMS, docId));
};

/**
 * Batch upload semua item inventaris (sangat cepat saat Import Excel!)
 * Firestore membatasi maksimal 500 operasi per batch, jadi kita pecah per 400.
 */
export const batchUpsertItemsInFirestore = async (items: InventoryItem[]): Promise<void> => {
  const CHUNK_SIZE = 400;
  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    const chunk = items.slice(i, i + CHUNK_SIZE);
    chunk.forEach((item) => {
      const docId = String(item.code || item.id).trim().replace(/\//g, '-');
      batch.set(doc(db, COLLECTIONS.ITEMS, docId), cleanForFirestore(item), { merge: true });
    });
    await batch.commit();
  }
};

// ============================================================================
// 3. TRANSACTIONS (MUTASI MASUK / KELUAR / TRANSFER)
// ============================================================================
export const upsertTransactionInFirestore = async (tx: StockTransaction): Promise<void> => {
  await setDoc(doc(db, COLLECTIONS.TRANSACTIONS, String(tx.id)), cleanForFirestore(tx), {
    merge: true,
  });
};

// ============================================================================
// 4. TOOL LOANS (PEMINJAMAN & PENGEMBALIAN ALAT)
// ============================================================================
export const upsertLoanInFirestore = async (loan: ToolLoanRecord): Promise<void> => {
  const docId = String(loan.code || loan.id).trim().replace(/\//g, '-');
  await setDoc(doc(db, COLLECTIONS.LOANS, docId), cleanForFirestore(loan), { merge: true });
};

export const deleteLoanFromFirestore = async (loanIdOrCode: string): Promise<void> => {
  const docId = String(loanIdOrCode).trim().replace(/\//g, '-');
  await deleteDoc(doc(db, COLLECTIONS.LOANS, docId));
};

// ============================================================================
// 5. LAB ACTIVITIES (JURNAL PRAKTIKUM & BERITA ACARA)
// ============================================================================
export const upsertActivityInFirestore = async (act: LabActivityRecord): Promise<void> => {
  await setDoc(doc(db, COLLECTIONS.ACTIVITIES, String(act.id)), cleanForFirestore(act), {
    merge: true,
  });
};

export const deleteActivityFromFirestore = async (actId: number | string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.ACTIVITIES, String(actId)));
};

// ============================================================================
// 6. STUDENTS & CLASSES (DATA SISWA & ROMBEL)
// ============================================================================
export const upsertStudentInFirestore = async (student: LabStudent): Promise<void> => {
  await setDoc(doc(db, COLLECTIONS.STUDENTS, String(student.id)), cleanForFirestore(student), {
    merge: true,
  });
};

export const deleteStudentFromFirestore = async (studentId: number | string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.STUDENTS, String(studentId)));
};

export const upsertClassInFirestore = async (cls: LabClass): Promise<void> => {
  await setDoc(doc(db, COLLECTIONS.CLASSES, String(cls.id)), cleanForFirestore(cls), {
    merge: true,
  });
};

export const deleteClassFromFirestore = async (clsId: number | string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.CLASSES, String(clsId)));
};

// ============================================================================
// 7. USERS (AKUN PETUGAS / GURU)
// ============================================================================
export const upsertUserInFirestore = async (user: UserAccount): Promise<void> => {
  await setDoc(doc(db, COLLECTIONS.USERS, String(user.id)), cleanForFirestore(user), {
    merge: true,
  });
};

export const deleteUserFromFirestore = async (userId: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.USERS, String(userId)));
};

// ============================================================================
// 8. CALIBRATIONS (KALIBRASI ALAT)
// ============================================================================
export const upsertCalibrationInFirestore = async (cal: CalibrationRecord): Promise<void> => {
  await setDoc(doc(db, COLLECTIONS.CALIBRATIONS, String(cal.id)), cleanForFirestore(cal), {
    merge: true,
  });
};

export const deleteCalibrationFromFirestore = async (calId: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.CALIBRATIONS, String(calId)));
};

// ============================================================================
// 9. FIREBASE AUTHENTICATION
// ============================================================================
export const firebaseSignIn = async (email: string, password: string): Promise<FirebaseUser> => {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
};

export const firebaseSignOut = async (): Promise<void> => {
  await signOut(auth);
};

export const subscribeAuthState = (
  callback: (user: FirebaseUser | null) => void
): Unsubscribe => {
  return onAuthStateChanged(auth, callback);
};

// ============================================================================
// 10. APP CONFIG (SETTINGS, LOGO, FAVICON, KOP & SLIDESHOW)
// ============================================================================
export const upsertConfigInFirestore = async (
  docId: 'settings' | 'kop_config' | 'slides',
  data: Record<string, any>
): Promise<void> => {
  await setDoc(doc(db, COLLECTIONS.CONFIG, docId), cleanForFirestore(data), {
    merge: true,
  });
};