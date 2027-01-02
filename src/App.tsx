import React, { useState, useEffect, useRef } from 'react';
import { InventoryProvider, useInventory } from './context/InventoryContext';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { LabBannerSlideshow } from './components/LabBannerSlideshow';
import { StatsHighlights } from './components/StatsHighlights';
import { MonthlyTrendsChart } from './components/MonthlyTrendsChart';
import { LabDistributionChart } from './components/LabDistributionChart';
import { InventoryTable } from './components/InventoryTable';
import { SyncMatrix } from './components/SyncMatrix';
import { TransactionHistory } from './components/TransactionHistory';
import { PeriodicReports } from './components/PeriodicReports';
import { LabActivityReport } from './components/LabActivityReport';
import { ERaportRecap } from './components/ERaportRecap';
import { StudentClassRecords } from './components/StudentClassRecords';
import { ToolLoanManagement } from './components/ToolLoanManagement';
import { ToolCalibrationManagement } from './components/ToolCalibrationManagement';
import { UserProfileModal } from './components/UserProfileModal';
import { SettingsPanel } from './components/SettingsPanel';
import { LowStockModal } from './components/LowStockModal';
import { TransactionModal } from './components/TransactionModal';
import { ItemModal } from './components/ItemModal';
import { TransferModal } from './components/TransferModal';
import { QRScannerModal } from './components/QRScannerModal';
import { ItemDetailModal } from './components/ItemDetailModal';
import { ExcelImportModal } from './components/ExcelImportModal';
import { LoginScreen } from './components/LoginScreen';
import { PrintReportHeader } from './components/PrintReportHeader';
import { ToastContainer } from './components/ToastNotification';
import { InventoryItem, LabId, TransactionType } from './types/inventory';
import {
  Download,
  Upload,
  RotateCcw,
  Plus,
  FileSpreadsheet,
  AlertTriangle,
  Boxes,
  ArrowDownLeft,
  ArrowUpRight,
  QrCode,
  Settings,
  Megaphone,
  CheckCircle2,
  Printer,
  Gauge,
  X,
} from 'lucide-react';

const MainAppContent: React.FC = () => {
  const {
    currentUser,
    isHeadOfLab,
    items,
    transactions,
    lowStockItems,
    resetToDefaultData,
    exportDatabaseJson,
    importDatabaseJson,
    settings,
    toasts,
    removeToast,
    showToast,
    schoolLevelFilter,
    setSchoolLevelFilter,
    dueCalibrations,
    overdueCalibrationsCount,
    dueSoonCalibrationsCount,
  } = useInventory();

  // Sinkronisasi otomatis favicon di tab browser dengan logo / favicon dari Firestore
  useEffect(() => {
    const dynamicFavicon =
      (settings as any)?.faviconUrl ||
      (settings as any)?.logoUrl ||
      (settings as any)?.logo_url ||
      (settings as any)?.favicon;

    if (!dynamicFavicon || typeof dynamicFavicon !== 'string') return;

    let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = dynamicFavicon;
  }, [settings]);

  // Manual Notification Dismissal State (Khusus Admin / Kepala Lab)
  const [dismissedNotifications, setDismissedNotifications] = useState<{
    announcement?: boolean;
    lowStock?: boolean;
    calibration?: boolean;
  }>(() => {
    try {
      const saved = sessionStorage.getItem('simlab_dismissed_notifications');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {};
  });

  const handleDismissNotification = (type: 'announcement' | 'lowStock' | 'calibration') => {
    if (!isHeadOfLab && currentUser?.role !== 'KEPALA_LAB' && (currentUser as any)?.role !== 'admin') {
      showToast({
        type: 'warning',
        title: 'Akses Ditolak',
        message: 'Hanya Kepala Laboratorium (Admin) yang dapat menutup notifikasi sistem.',
      });
      return;
    }

    setDismissedNotifications((prev) => {
      const next = { ...prev, [type]: true };
      try {
        sessionStorage.setItem('simlab_dismissed_notifications', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });

    const labels = {
      announcement: 'Pengumuman Resmi',
      lowStock: 'Peringatan Stok Minimum',
      calibration: 'Pengingat Kalibrasi Alat',
    };

    showToast({
      type: 'info',
      title: 'Notifikasi Ditutup',
      message: `Kartu ${labels[type]} telah disembunyikan dari dashboard.`,
    });
  };

  // Navigation tab (defaults to dashboard)
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedLabFilter, setSelectedLabFilter] = useState<LabId | 'ALL'>('ALL');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('simlab_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleSidebarCollapse = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('simlab_sidebar_collapsed', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Modals state
  const [isLowStockModalOpen, setIsLowStockModalOpen] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [isItemDetailModalOpen, setIsItemDetailModalOpen] = useState(false);
  const [isExcelImportOpen, setIsExcelImportOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isResetDefaultConfirmOpen, setIsResetDefaultConfirmOpen] = useState(false);

  // Global Search Bar state
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setIsSearchOpen(true);
        setTimeout(() => {
          searchInputRef.current?.focus();
          searchInputRef.current?.select();
        }, 50);
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
        searchInputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Selected item for modals
  const [modalItem, setModalItem] = useState<InventoryItem | null>(null);
  const [detailItem, setDetailItem] = useState<InventoryItem | null>(null);
  const [transactionType, setTransactionType] = useState<TransactionType>('IN');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSelectSearchResult = (result: any) => {
    setSearchQuery('');
    setIsSearchOpen(false);

    if (result.type === 'MENU') {
      setActiveTab(result.route);
    } else if (result.type === 'ACTION') {
      switch (result.actionId) {
        case 'add-item':
          handleOpenAddItem();
          break;
        case 'qr-scanner':
          setIsQRScannerOpen(true);
          break;
        case 'tx-in':
          setModalItem(null);
          setTransactionType('IN');
          setIsTransactionModalOpen(true);
          break;
        case 'tx-out':
          setModalItem(null);
          setTransactionType('OUT');
          setIsTransactionModalOpen(true);
          break;
        case 'transfer':
          handleOpenTransfer();
          break;
        case 'print-report':
          setActiveTab('reports');
          break;
        case 'import-excel':
          setIsExcelImportOpen(true);
          break;
        case 'low-stock':
          setIsLowStockModalOpen(true);
          break;
        case 'calibration':
          setActiveTab('calibration');
          break;
        case 'filter-all':
          setSchoolLevelFilter('ALL');
          break;
        case 'filter-smp':
          setSchoolLevelFilter('SMP');
          break;
        case 'filter-sma':
          setSchoolLevelFilter('SMA');
          break;
        default:
          break;
      }
    } else if (result.type === 'ITEM') {
      setActiveTab('inventory');
      setSelectedLabFilter('ALL');
      setTimeout(() => {
        const el = document.getElementById(`item-row-${result.item.id}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('ring-2', 'ring-teal-500', 'bg-teal-50/70', 'transition-all', 'duration-500');
          setTimeout(() => {
            el.classList.remove('ring-2', 'ring-teal-500', 'bg-teal-50/70');
          }, 2200);
        }
      }, 220);
      handleOpenItemDetail(result.item);
    } else if (result.type === 'PRACTICUM') {
      setActiveTab('practicum');
      setTimeout(() => {
        const el = document.getElementById(`activity-row-${result.activity.id}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('ring-2', 'ring-teal-500', 'bg-teal-50/70', 'transition-all', 'duration-500');
          setTimeout(() => {
            el.classList.remove('ring-2', 'ring-teal-500', 'bg-teal-50/70');
          }, 2200);
        }
      }, 220);
    } else if (result.type === 'STUDENT') {
      setActiveTab('students');
      setTimeout(() => {
        const el = document.getElementById(`student-row-${result.student.id}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('ring-2', 'ring-teal-500', 'bg-teal-50/70', 'transition-all', 'duration-500');
          setTimeout(() => {
            el.classList.remove('ring-2', 'ring-teal-500', 'bg-teal-50/70');
          }, 2200);
        }
      }, 220);
    }
  };

  if (!currentUser) {
    return (
      <>
        <ToastContainer toasts={toasts} onDismiss={removeToast} />
        <LoginScreen
          onLoginSuccess={() => {
            showToast({
              type: 'success',
              title: 'Selamat Datang di SIMLAB',
              message: 'Beralih ke Dashboard Utama Laboratorium.',
            });
          }}
        />
      </>
    );
  }

  const handleOpenAddItem = () => {
    setModalItem(null);
    setIsItemModalOpen(true);
  };

  const handleOpenEditItem = (item: InventoryItem) => {
    setModalItem(item);
    setIsItemModalOpen(true);
  };

  const handleQuickTransaction = (item: InventoryItem, type: 'IN' | 'OUT') => {
    setModalItem(item);
    setTransactionType(type);
    setIsTransactionModalOpen(true);
  };

  const handleOpenTransfer = (item?: InventoryItem) => {
    setModalItem(item || null);
    setIsTransferModalOpen(true);
  };

  const handleOpenItemDetail = (item: InventoryItem) => {
    setDetailItem(item);
    setIsItemDetailModalOpen(true);
  };

  const handleItemFoundFromScan = (item: InventoryItem) => {
    setDetailItem(item);
    setIsItemDetailModalOpen(true);
  };

  const handleSelectLabFromDashboard = (labId: LabId | 'ALL') => {
    setSelectedLabFilter(labId);
    setActiveTab('inventory');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          const success = importDatabaseJson(text);
          if (success) {
            showToast({
              type: 'success',
              title: 'Impor Berhasil',
              message: 'Data inventaris dan backup JSON berhasil dipulihkan!',
            });
          } else {
            showToast({
              type: 'error',
              title: 'Impor Gagal',
              message: 'Format file JSON tidak sesuai struktur SIMLAB.',
            });
          }
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="flex h-screen bg-[#F5F8F8] text-slate-900 overflow-hidden font-sans">
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onOpenLowStockModal={() => setIsLowStockModalOpen(true)}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleSidebarCollapse}
      />

      <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden bg-[#F5F8F8]">
        <TopBar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenLowStockModal={() => setIsLowStockModalOpen(true)}
          onOpenQRScanner={() => setIsQRScannerOpen(true)}
          onOpenProfileModal={() => setIsProfileModalOpen(true)}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={handleToggleSidebarCollapse}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          isSearchOpen={isSearchOpen}
          setIsSearchOpen={setIsSearchOpen}
          searchInputRef={searchInputRef}
          onSelectSearchResult={handleSelectSearchResult}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 space-y-5">
          {/* Compact Announcement Banner */}
          {settings.tampilkan_pengumuman &&
            settings.teks_pengumuman &&
            activeTab !== 'settings' &&
            !dismissedNotifications.announcement && (
              <div
                className={`no-print bg-white rounded-xl px-4 py-3 border border-slate-200/80 border-l-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  settings.tipe_pengumuman === 'warning'
                    ? 'border-l-amber-500'
                    : settings.tipe_pengumuman === 'success'
                    ? 'border-l-teal-600'
                    : 'border-l-emerald-600'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                      settings.tipe_pengumuman === 'warning'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-teal-50 text-teal-700'
                    }`}
                  >
                    {settings.tipe_pengumuman === 'warning' ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : settings.tipe_pengumuman === 'success' ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Megaphone className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-slate-900 mr-2">
                      {settings.tipe_pengumuman === 'warning'
                        ? 'Peringatan Resmi:'
                        : 'Pengumuman Resmi:'}
                    </span>
                    <span className="text-xs text-slate-600 leading-relaxed">
                      {settings.teks_pengumuman}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                  {currentUser?.role === 'KEPALA_LAB' && (
                    <button
                      onClick={() => setActiveTab('settings')}
                      className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700 border border-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Settings className="w-3 h-3 text-slate-500" />
                      <span>Ubah</span>
                    </button>
                  )}
                  {isHeadOfLab && (
                    <button
                      type="button"
                      onClick={() => handleDismissNotification('announcement')}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Tutup pengumuman"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

          {/* Compact Low Stock Warning Banner */}
          {lowStockItems.length > 0 &&
            activeTab !== 'reports' &&
            activeTab !== 'settings' &&
            !dismissedNotifications.lowStock && (
              <div className="no-print bg-amber-50/70 rounded-xl px-4 py-3 border border-amber-200/80 border-l-4 border-l-amber-500 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <p className="text-xs text-amber-950 truncate">
                    <span className="font-semibold">Peringatan Stok:</span> {lowStockItems.length} barang mencapai / di bawah ambang batas minimum.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 self-start sm:self-auto shrink-0">
                  <button
                    onClick={() => setIsLowStockModalOpen(true)}
                    className="px-3 py-1.5 bg-white hover:bg-amber-50 text-amber-900 border border-amber-300/80 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Kelola Ambang Batas &amp; Restock →
                  </button>
                  {isHeadOfLab && (
                    <button
                      type="button"
                      onClick={() => handleDismissNotification('lowStock')}
                      className="p-1.5 rounded-lg text-amber-700 hover:text-rose-600 hover:bg-white/70 transition-colors cursor-pointer"
                      title="Tutup peringatan stok"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

          {/* Compact Calibration Reminder Banner */}
          {dueCalibrations.length > 0 &&
            activeTab !== 'reports' &&
            activeTab !== 'settings' &&
            !dismissedNotifications.calibration && (
              <div className="no-print bg-rose-50/60 rounded-xl px-4 py-3 border border-rose-200/80 border-l-4 border-l-rose-500 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Gauge className="w-4 h-4 text-rose-600 shrink-0" />
                  <p className="text-xs text-rose-950 truncate">
                    <span className="font-semibold">Pengingat Kalibrasi:</span> {dueCalibrations.length} alat ukur memerlukan kalibrasi ({overdueCalibrationsCount} kadaluarsa, {dueSoonCalibrationsCount} mendekati batas).
                  </p>
                </div>
                <div className="flex items-center gap-1.5 self-start sm:self-auto shrink-0">
                  <button
                    onClick={() => setActiveTab('calibration')}
                    className="px-3 py-1.5 bg-white hover:bg-rose-50 text-rose-900 border border-rose-300/80 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Buka Kalibrasi Alat →
                  </button>
                  {isHeadOfLab && (
                    <button
                      type="button"
                      onClick={() => handleDismissNotification('calibration')}
                      className="p-1.5 rounded-lg text-rose-700 hover:text-rose-900 hover:bg-white/70 transition-colors cursor-pointer"
                      title="Tutup pengingat kalibrasi"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

          {/* Tombol Pulihkan Notifikasi */}
          {isHeadOfLab &&
            (dismissedNotifications.announcement ||
              dismissedNotifications.lowStock ||
              dismissedNotifications.calibration) && (
              <div className="no-print flex items-center justify-end -mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setDismissedNotifications({});
                    try {
                      sessionStorage.removeItem('simlab_dismissed_notifications');
                    } catch {
                      // ignore
                    }
                    showToast({
                      type: 'info',
                      title: 'Notifikasi Dipulihkan',
                      message: 'Seluruh notifikasi dashboard ditampilkan kembali.',
                    });
                  }}
                  className="text-[11px] font-medium text-slate-500 hover:text-teal-700 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Tampilkan notifikasi yang ditutup</span>
                </button>
              </div>
            )}

          {/* 1. Dashboard View */}
          {activeTab === 'dashboard' && (
            <div className="space-y-5 sm:space-y-6">
              <PrintReportHeader
                title="Ringkasan Eksekutif & Statistik Inventaris Laboratorium"
                subtitle={`Laporan Posisi Stok, Nilai Aset Alat Praktikum & Rekapitulasi Mutasi Laboratorium IPA Terpadu SMP dan SMA IT Ar-Rahmah Cendekia TA ${settings.tahun_ajaran || '2026/2027'}`}
                selectedLab="ALL"
                extraMetadata={[
                  { label: 'Total Katalog Barang', value: `${items.length} item` },
                  { label: 'Stok Minimum Kritis', value: `${lowStockItems.length} barang` },
                ]}
              />

              {/* Clean Light Welcome Card & Action Bar */}
              <div className="no-print bg-white rounded-2xl border border-slate-200/80 border-l-4 border-l-teal-600 p-4 sm:p-5 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.name}
                      className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-[#0B2229] text-white flex items-center justify-center font-semibold text-sm shrink-0">
                      {currentUser.avatarInitials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
                      Selamat Datang, {currentUser.name}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {schoolLevelFilter === 'ALL' ? 'SMP & SMA Terpadu' : `Jenjang ${schoolLevelFilter}`} · TA {settings.tahun_ajaran || '2026/2027'} · Sinkronisasi Realtime
                    </p>
                  </div>
                </div>

                {/* Quick Actions: 1 Primary Solid, Rest Clean Outline */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={handleOpenAddItem}
                    className="px-3.5 py-2 bg-[#0B2229] hover:bg-teal-900 text-white text-xs font-medium rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Barang</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('loans')}
                    className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Boxes className="w-3.5 h-3.5 text-slate-500" />
                    <span>Peminjaman</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('calibration')}
                    className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Gauge className="w-3.5 h-3.5 text-slate-500" />
                    <span>Kalibrasi</span>
                  </button>
                  <button
                    onClick={() => setIsQRScannerOpen(true)}
                    className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5 text-teal-700" />
                    <span>Pindai QR</span>
                  </button>
                  <button
                    onClick={() => {
                      setModalItem(null);
                      setTransactionType('IN');
                      setIsTransactionModalOpen(true);
                    }}
                    className="px-3 py-2 bg-white hover:bg-emerald-50 text-emerald-800 border border-slate-200 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Catat Masuk</span>
                  </button>
                  <button
                    onClick={() => {
                      setModalItem(null);
                      setTransactionType('OUT');
                      setIsTransactionModalOpen(true);
                    }}
                    className="px-3 py-2 bg-white hover:bg-amber-50 text-amber-800 border border-slate-200 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5 text-amber-600" />
                    <span>Catat Keluar</span>
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-500" />
                    <span>Cetak</span>
                  </button>
                </div>
              </div>

              {/* KPI Cards & Multi-Lab Grid FIRST */}
              <StatsHighlights
                onSelectLabFilter={handleSelectLabFromDashboard}
                onOpenLowStockModal={() => setIsLowStockModalOpen(true)}
              />

              {/* Gallery Slideshow moved BELOW KPI for cleaner hierarchy */}
              <LabBannerSlideshow />

              {/* Charts */}
              <LabDistributionChart onSelectLabFilter={handleSelectLabFromDashboard} />
              <MonthlyTrendsChart />

              {/* Quick Preview of Recent Transactions & Critical Items */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="text-sm font-semibold text-slate-900">Aktivitas Mutasi Terkini</h3>
                    <button
                      onClick={() => setActiveTab('transactions')}
                      className="text-xs font-medium text-teal-700 hover:text-teal-900 hover:underline cursor-pointer"
                    >
                      Lihat Semua →
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {transactions.slice(0, 5).map((tx) => (
                      <div key={tx.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                        <div className="truncate">
                          <div className="font-medium text-slate-900 truncate">{tx.itemName}</div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <span>{tx.date}</span>
                            <span aria-hidden="true">·</span>
                            <span>{tx.purpose}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-slate-600">{tx.picName}</span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span
                            className={`font-mono font-semibold text-[11px] tabular-nums px-2 py-0.5 rounded-md ${
                              tx.type === 'IN'
                                ? 'bg-emerald-50 text-emerald-700'
                                : tx.type === 'OUT'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-sky-50 text-sky-700'
                            }`}
                          >
                            {tx.type === 'IN' ? `+${tx.quantity}` : tx.type === 'OUT' ? `-${tx.quantity}` : `${tx.quantity}`} unit
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Status Ambang Batas Minimum
                    </h3>
                    <button
                      onClick={() => setIsLowStockModalOpen(true)}
                      className="text-xs font-medium text-teal-700 hover:text-teal-900 hover:underline cursor-pointer"
                    >
                      Atur Ambang Batas →
                    </button>
                  </div>

                  {lowStockItems.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 text-xs">
                      Semua barang berada di atas ambang batas aman.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {lowStockItems.slice(0, 5).map((item) => (
                        <div
                          key={item.id}
                          className="py-3 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="truncate">
                            <div className="font-medium text-slate-900 truncate">{item.name}</div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                              <span className="font-mono">{item.code}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.storageRack}</span>
                            </div>
                          </div>
                          <div className="text-right shrink-0 flex items-center gap-2">
                            <div className="font-mono text-[11px] tabular-nums text-amber-800 font-semibold bg-amber-50 px-2 py-0.5 rounded-md">
                              {item.currentTotalStock} / {item.minStockAlert} {item.unit}
                            </div>
                            <button
                              onClick={() => handleQuickTransaction(item, 'IN')}
                              className="px-2.5 py-1 bg-white hover:bg-emerald-50 text-emerald-700 border border-slate-200 rounded-md text-[11px] font-medium transition-colors cursor-pointer"
                            >
                              + Masuk
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. Laboratory Management */}
          {activeTab === 'sync' && <SyncMatrix onOpenTransfer={handleOpenTransfer} />}

          {/* 3. Stock Inventory */}
          {activeTab === 'inventory' && (
            <InventoryTable
              selectedLab={selectedLabFilter}
              onSelectLab={setSelectedLabFilter}
              onOpenAddItem={handleOpenAddItem}
              onOpenEditItem={handleOpenEditItem}
              onQuickTransaction={handleQuickTransaction}
              onOpenTransfer={handleOpenTransfer}
              onOpenItemDetail={handleOpenItemDetail}
              onOpenQRScanner={() => setIsQRScannerOpen(true)}
              onOpenExcelImport={() => setIsExcelImportOpen(true)}
            />
          )}

          {/* 3b. Mutasi Barang */}
          {activeTab === 'transactions' && (
            <TransactionHistory
              onOpenNewTransaction={() => {
                setModalItem(null);
                setTransactionType('IN');
                setIsTransactionModalOpen(true);
              }}
            />
          )}

          {/* 3c. Peminjaman & Pengembalian Alat Praktikum */}
          {activeTab === 'loans' && <ToolLoanManagement />}

          {/* 3d. Kalibrasi Alat Presisi */}
          {activeTab === 'calibration' && <ToolCalibrationManagement />}

          {/* 4. Schedule & Practicum */}
          {activeTab === 'practicum' && <LabActivityReport />}

          {/* 4b. Rekap E-Raport */}
          {activeTab === 'eraport' && <ERaportRecap />}

          {/* 5. Student & Class Records */}
          {activeTab === 'students' && <StudentClassRecords />}

          {/* 6. Reports */}
          {activeTab === 'reports' && <PeriodicReports />}

          {/* 7. User Management & Pengaturan Sistem */}
          {activeTab === 'settings' && (
            <SettingsPanel onNavigateToDashboard={() => setActiveTab('dashboard')} />
          )}

          {/* Quiet Footer */}
          <footer className="no-print border-t border-slate-200/80 bg-white px-5 py-4 rounded-xl text-xs text-slate-500 mt-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-center sm:text-left">
                <span className="font-medium text-slate-700">
                  Laboratorium IPA Terpadu SMP dan SMA IT Ar-Rahmah Cendekia
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-slate-300">·</span>
                <span>TA {settings.tahun_ajaran || '2026/2027'}</span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => setActiveTab('settings')}
                  className="flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium transition-colors cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Pengaturan</span>
                </button>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <button
                  onClick={exportDatabaseJson}
                  className="flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Backup JSON</span>
                </button>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <button
                  onClick={() => setIsExcelImportOpen(true)}
                  className="flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium transition-colors cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Import Excel</span>
                </button>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Import JSON</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleImportFile}
                  className="hidden"
                />
                <span aria-hidden="true" className="text-slate-300">·</span>
                <button
                  onClick={() => setIsResetDefaultConfirmOpen(true)}
                  className="flex items-center gap-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Default</span>
                </button>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* All Interactive Modals */}
      <LowStockModal
        isOpen={isLowStockModalOpen}
        onClose={() => setIsLowStockModalOpen(false)}
        onQuickRestock={(item) => handleQuickTransaction(item, 'IN')}
      />
      <TransactionModal
        isOpen={isTransactionModalOpen}
        onClose={() => setIsTransactionModalOpen(false)}
        selectedItem={modalItem}
        defaultType={transactionType}
      />
      <ItemModal
        isOpen={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        editingItem={modalItem}
      />
      <TransferModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        selectedItem={modalItem}
      />
      <QRScannerModal
        isOpen={isQRScannerOpen}
        onClose={() => setIsQRScannerOpen(false)}
        onItemFound={handleItemFoundFromScan}
      />
      <ItemDetailModal
        isOpen={isItemDetailModalOpen}
        onClose={() => setIsItemDetailModalOpen(false)}
        item={detailItem}
        onQuickTransaction={handleQuickTransaction}
        onOpenTransfer={handleOpenTransfer}
        onOpenEditItem={handleOpenEditItem}
      />
      <ExcelImportModal
        isOpen={isExcelImportOpen}
        onClose={() => setIsExcelImportOpen(false)}
        onSuccessNavigate={(tab) => setActiveTab(tab)}
      />
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />

      {/* Dialog Konfirmasi Reset Default Database In-App */}
      {isResetDefaultConfirmOpen && (
        <div className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center">
                <RotateCcw className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 text-sm">Reset ke Kondisi Awal?</h4>
                <p className="text-xs text-slate-500">SIMLAB SMP &amp; SMA IT Ar-Rahmah Cendekia</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-5">
              Apakah Anda yakin ingin mereset seluruh data inventaris dan pengaturan ke kondisi awal TA 2026/2027? Perubahan manual yang belum dibackup ke JSON akan tergantikan.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsResetDefaultConfirmOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  resetToDefaultData();
                  setIsResetDefaultConfirmOpen(false);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ya, Reset Data Default</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <InventoryProvider>
      <MainAppContent />
    </InventoryProvider>
  );
}