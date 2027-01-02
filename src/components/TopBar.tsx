import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useInventory } from '../context/InventoryContext';
import {
  MOCK_FALLBACK_LAB_ITEMS,
  SEARCH_MENUS,
  SEARCH_ACTIONS,
} from '../data/mockSearchData';
import { LAB_DEFINITIONS, LabId } from '../types/inventory';
import {
  Menu,
  Search,
  Bell,
  QrCode,
  ChevronDown,
  Settings,
  LogOut,
  CheckCircle2,
  SlidersHorizontal,
  Sparkles,
  Camera,
  X,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRightLeft,
  Printer,
  FileSpreadsheet,
  Boxes,
  BookOpen,
  Users,
  AlertTriangle,
  ArrowRight,
  LayoutDashboard,
  Building2,
  FileText,
} from 'lucide-react';

interface TopBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenMobileSidebar: () => void;
  onOpenLowStockModal: () => void;
  onOpenQRScanner: () => void;
  onOpenProfileModal?: () => void;
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onSelectSearchResult: (result: any) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  setActiveTab,
  onOpenMobileSidebar,
  onOpenLowStockModal,
  onOpenQRScanner,
  onOpenProfileModal,
  onToggleSidebar,
  searchQuery,
  setSearchQuery,
  isSearchOpen,
  setIsSearchOpen,
  searchInputRef,
  onSelectSearchResult,
}) => {
  const {
    currentUser,
    logout,
    lowStockItems,
    schoolLevelFilter,
    setSchoolLevelFilter,
    items,
    labActivities,
    students,
    classes,
    isAdmin,
  } = useInventory();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<
    'ALL' | 'ACTIONS' | 'MENUS' | 'ITEMS' | 'PRACTICUM' | 'STUDENTS'
  >('ALL');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const listContainerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const getTabInfo = (tab: string) => {
    switch (tab) {
      case 'dashboard':
        return { title: 'Dashboard Utama', category: 'Ringkasan & Metrik' };
      case 'sync':
        return { title: 'Manajemen Laboratorium', category: 'Sinkronisasi Ruang Kerja' };
      case 'inventory':
        return { title: 'Inventaris & Stok', category: 'Katalog Barang & Mutasi' };
      case 'loans':
        return { title: 'Peminjaman & Pengembalian Alat', category: 'Sirkulasi & Kendali Harian' };
      case 'calibration':
        return { title: 'Kalibrasi Alat', category: 'Presisi & Kelayakan Alat' };
      case 'practicum':
        return { title: 'Jadwal & Jurnal Praktikum', category: 'Buku Kendali & Absensi' };
      case 'eraport':
        return { title: 'Rekap E-Raport', category: 'Penilaian Akhir Praktikum' };
      case 'students':
        return { title: 'Data Siswa & Kelas', category: 'Rombel & Anggota Lab' };
      case 'reports':
        return { title: 'Laporan Resmi & Berita Acara', category: 'Dokumen & Ekspor' };
      case 'settings':
        return { title: 'Kelola Pengguna & Otoritas', category: 'Pengaturan Sistem' };
      default:
        return { title: 'Dashboard', category: 'SIMLAB' };
    }
  };

  const currentInfo = getTabInfo(activeTab);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };

    if (isSearchOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSearchOpen, setIsSearchOpen]);

  const effectiveInventoryItems = useMemo(() => {
    if (items && items.length > 0) return items;
    return MOCK_FALLBACK_LAB_ITEMS;
  }, [items]);

  const getMenuIcon = (route: string) => {
    switch (route) {
      case 'dashboard':
        return <LayoutDashboard className="w-4 h-4 text-teal-700" />;
      case 'sync':
        return <Building2 className="w-4 h-4 text-teal-700" />;
      case 'inventory':
        return <Boxes className="w-4 h-4 text-emerald-700" />;
      case 'loans':
        return <CheckCircle2 className="w-4 h-4 text-indigo-700" />;
      case 'practicum':
        return <BookOpen className="w-4 h-4 text-amber-700" />;
      case 'students':
        return <Users className="w-4 h-4 text-sky-700" />;
      case 'reports':
        return <FileText className="w-4 h-4 text-emerald-800" />;
      case 'settings':
        return <Settings className="w-4 h-4 text-slate-700" />;
      default:
        return <LayoutDashboard className="w-4 h-4 text-teal-700" />;
    }
  };

  const getActionIcon = (actionId: string) => {
    switch (actionId) {
      case 'add-item':
        return <Plus className="w-4 h-4 text-emerald-700" />;
      case 'qr-scanner':
        return <QrCode className="w-4 h-4 text-teal-700" />;
      case 'tx-in':
        return <ArrowDownLeft className="w-4 h-4 text-emerald-700" />;
      case 'tx-out':
        return <ArrowUpRight className="w-4 h-4 text-amber-700" />;
      case 'transfer':
        return <ArrowRightLeft className="w-4 h-4 text-sky-700" />;
      case 'print-report':
        return <Printer className="w-4 h-4 text-slate-700" />;
      case 'import-excel':
        return <FileSpreadsheet className="w-4 h-4 text-emerald-700" />;
      case 'low-stock':
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case 'filter-all':
      case 'filter-smp':
      case 'filter-sma':
        return <SlidersHorizontal className="w-4 h-4 text-teal-700" />;
      default:
        return <Sparkles className="w-4 h-4 text-teal-700" />;
    }
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const actionsResults = SEARCH_ACTIONS.filter((act) => {
      if (!q) return true;
      return (
        act.title.toLowerCase().includes(q) ||
        act.description.toLowerCase().includes(q) ||
        act.keywords.some((k) => k.toLowerCase().includes(q))
      );
    }).map((act) => ({
      id: act.id,
      type: 'ACTION' as const,
      category: 'ACTIONS' as const,
      categoryLabel: 'AKSI CEPAT & TOMBOL',
      title: act.title,
      subtitle: act.description,
      meta: act.badge,
      badge: {
        text: act.badge,
        bg: 'bg-emerald-50',
        textCol: 'text-emerald-800',
        borderCol: 'border-emerald-200',
      },
      icon: getActionIcon(act.actionId),
      actionId: act.actionId,
    }));

    const menusResults = SEARCH_MENUS.filter((menu) => {
      if (!isAdmin && menu.route === 'settings') return false;
      if (!q) return true;
      return (
        menu.title.toLowerCase().includes(q) ||
        menu.description.toLowerCase().includes(q) ||
        menu.keywords.some((k) => k.toLowerCase().includes(q))
      );
    }).map((menu) => ({
      id: menu.id,
      type: 'MENU' as const,
      category: 'MENUS' as const,
      categoryLabel: 'MENU & HALAMAN',
      title: menu.title,
      subtitle: menu.description,
      meta: menu.category,
      badge: {
        text: menu.category,
        bg: 'bg-slate-100',
        textCol: 'text-slate-700',
        borderCol: 'border-slate-200',
      },
      icon: getMenuIcon(menu.route),
      route: menu.route,
    }));

    const itemsResults = effectiveInventoryItems
      .filter((item: any) => {
        if (!q) {
          const stock = item.currentTotalStock ?? item.stok ?? 0;
          const minStock = item.minStockAlert ?? 5;
          return stock <= minStock;
        }
        const name = (item.name || item.nama || '').toLowerCase();
        const code = (item.code || item.kode || '').toLowerCase();
        const category = (item.category || item.kategori || '').toLowerCase();
        const rack = (item.storageRack || item.lokasi || '').toLowerCase();
        const brand = (item.brandOrSpec || item.spesifikasi || '').toLowerCase();
        const lab = (item.primaryLab || item.lab || '').toLowerCase();

        return (
          name.includes(q) ||
          code.includes(q) ||
          category.includes(q) ||
          rack.includes(q) ||
          brand.includes(q) ||
          lab.includes(q)
        );
      })
      .slice(0, 25)
      .map((item: any) => {
        const name = item.name || item.nama;
        const code = item.code || item.kode;
        const category = item.category || item.kategori;
        const rack = item.storageRack || item.lokasi;
        const stock = item.currentTotalStock ?? item.stok ?? 0;
        const unit = item.unit || item.satuan || 'Unit';
        const lab = item.primaryLab || item.lab || 'ALL';
        const labShort =
          lab !== 'ALL' && LAB_DEFINITIONS[lab as LabId]
            ? LAB_DEFINITIONS[lab as LabId].shortName
            : 'Semua Lab';
        const isLow = stock <= (item.minStockAlert ?? 5);

        return {
          id: `item-${item.id}`,
          type: 'ITEM' as const,
          category: 'ITEMS' as const,
          categoryLabel: 'DATA INVENTARIS & ALAT/BAHAN',
          title: name,
          subtitle: `Kode: ${code} · ${category} · Lokasi: ${rack || '-'}`,
          meta: `Stok: ${stock} ${unit}`,
          badge: {
            text: isLow ? `Stok Kritis (${labShort})` : labShort,
            bg: isLow ? 'bg-amber-50' : 'bg-slate-100',
            textCol: isLow ? 'text-amber-800 font-semibold' : 'text-slate-700',
            borderCol: isLow ? 'border-amber-200' : 'border-slate-200',
          },
          icon: isLow ? (
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          ) : (
            <Boxes className="w-4 h-4 text-emerald-700" />
          ),
          item,
        };
      });

    const practicumResults = (labActivities || [])
      .filter((act) => {
        if (!q) return false;
        const matchedClass = classes?.find((c) => c.id === act.kelas_id);
        const className = matchedClass ? matchedClass.nama_kelas.toLowerCase() : '';
        return (
          act.judul_percobaan.toLowerCase().includes(q) ||
          (act.materi_pokok && act.materi_pokok.toLowerCase().includes(q)) ||
          (act.nama_guru && act.nama_guru.toLowerCase().includes(q)) ||
          act.tanggal_kegiatan.includes(q) ||
          className.includes(q)
        );
      })
      .slice(0, 10)
      .map((act) => {
        const matchedClass = classes?.find((c) => c.id === act.kelas_id);
        const labShort = LAB_DEFINITIONS[act.laboratorium]?.shortName || act.laboratorium;

        return {
          id: `practicum-${act.id}`,
          type: 'PRACTICUM' as const,
          category: 'PRACTICUM' as const,
          categoryLabel: 'JADWAL & JURNAL PRAKTIKUM',
          title: act.judul_percobaan,
          subtitle: `Guru: ${act.nama_guru || '-'} · ${act.tanggal_kegiatan} · Kelas #${act.kelas_id}`,
          meta: `${matchedClass?.nama_kelas || 'Kelas'}`,
          badge: {
            text: labShort,
            bg: 'bg-amber-50',
            textCol: 'text-amber-800 font-semibold',
            borderCol: 'border-amber-200',
          },
          icon: <BookOpen className="w-4 h-4 text-amber-700" />,
          activity: act,
        };
      });

    const studentsResults = (students || [])
      .filter((s) => {
        if (!q) return false;
        const matchedClass = classes?.find((c) => c.id === s.kelas_id);
        const className = matchedClass ? matchedClass.nama_kelas.toLowerCase() : '';
        return (
          s.nama_siswa.toLowerCase().includes(q) ||
          (s.nisn && s.nisn.includes(q)) ||
          className.includes(q)
        );
      })
      .slice(0, 15)
      .map((s) => {
        const matchedClass = classes?.find((c) => c.id === s.kelas_id);

        return {
          id: `student-${s.id}`,
          type: 'STUDENT' as const,
          category: 'STUDENTS' as const,
          categoryLabel: 'DATA SISWA & KELAS',
          title: s.nama_siswa,
          subtitle: `NISN: ${s.nisn || '-'} · ${matchedClass?.nama_kelas || 'Santri Lab'}`,
          meta: `Kelas ${matchedClass?.nama_kelas || '-'}`,
          badge: {
            text: matchedClass?.nama_kelas || 'Siswa',
            bg: 'bg-sky-50',
            textCol: 'text-sky-800',
            borderCol: 'border-sky-200',
          },
          icon: <Users className="w-4 h-4 text-sky-700" />,
          student: s,
        };
      });

    if (!q) {
      return [...actionsResults.slice(0, 6), ...menusResults.slice(0, 4), ...itemsResults.slice(0, 4)];
    }

    return [
      ...actionsResults,
      ...menusResults,
      ...itemsResults,
      ...practicumResults,
      ...studentsResults,
    ];
  }, [searchQuery, effectiveInventoryItems, labActivities, classes, students, isAdmin]);

  const filteredResults = useMemo(() => {
    if (selectedCategoryTab === 'ALL') return searchResults;
    return searchResults.filter((r) => r.category === selectedCategoryTab);
  }, [searchResults, selectedCategoryTab]);

  const groupedResults = useMemo(() => {
    const groups: { [key: string]: typeof filteredResults } = {};
    filteredResults.forEach((item) => {
      if (!groups[item.category]) {
        groups[item.category] = [];
      }
      groups[item.category].push(item);
    });
    return groups;
  }, [filteredResults]);

  const flattenedList = useMemo(() => {
    const list: typeof filteredResults = [];
    const order = ['ACTIONS', 'MENUS', 'ITEMS', 'PRACTICUM', 'STUDENTS'];
    order.forEach((cat) => {
      if (groupedResults[cat]) {
        list.push(...groupedResults[cat]);
      }
    });
    return list;
  }, [groupedResults]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flattenedList.length > 0) {
        const next = (selectedIndex + 1) % flattenedList.length;
        setSelectedIndex(next);
        itemRefs.current[next]?.scrollIntoView({ block: 'nearest' });
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flattenedList.length > 0) {
        const prev = (selectedIndex - 1 + flattenedList.length) % flattenedList.length;
        setSelectedIndex(prev);
        itemRefs.current[prev]?.scrollIntoView({ block: 'nearest' });
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (flattenedList[selectedIndex]) {
        onSelectSearchResult(flattenedList[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsSearchOpen(false);
      searchInputRef.current?.blur();
    }
  };

  return (
    <>
      {isSearchOpen && (
        <div
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-[1px] z-30 transition-opacity"
          onClick={() => setIsSearchOpen(false)}
        />
      )}

      <header className="no-print relative h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-4 shrink-0 z-40">
        {/* Left: Sidebar Toggle & Breadcrumb Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => {
              if (window.innerWidth >= 1024) {
                if (onToggleSidebar) onToggleSidebar();
              } else {
                onOpenMobileSidebar();
              }
            }}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors shrink-0 lg:hidden"
            title="Buka Navigasi"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-semibold text-slate-900 truncate tracking-tight">
                {currentInfo.title}
              </h1>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[11px] font-medium">
                {currentInfo.category}
              </span>
            </div>
            <span className="text-[11px] text-slate-500 truncate max-w-[200px] sm:max-w-md hidden sm:block">
              Laboratorium IPA Terpadu SMP &amp; SMA IT Ar-Rahmah Cendekia
            </span>
          </div>
        </div>

        {/* Right: Filter, Search, QR, Bell, User Menu */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* School Level Filter (Clean Segmented Control) */}
          <div className="hidden md:flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200/70">
            {(['ALL', 'SMP', 'SMA'] as const).map((level) => {
              const label = level === 'ALL' ? 'Terpadu' : level;
              const active = schoolLevelFilter === level;
              return (
                <button
                  key={level}
                  onClick={() => setSchoolLevelFilter(level)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Universal Search */}
          <div ref={searchContainerRef} className="relative">
            <div className="relative flex items-center w-44 sm:w-60 lg:w-72">
              <Search className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                  setSelectedIndex(0);
                }}
                onFocus={() => {
                  setIsSearchOpen(true);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Cari alat, menu... (Ctrl+K)"
                className="w-full pl-9 pr-12 py-1.5 bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 focus:border-teal-600 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/15 transition-all"
              />

              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  className="absolute right-2 p-1 text-slate-400 hover:text-slate-700 rounded-md"
                  title="Hapus pencarian"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <div className="hidden sm:flex items-center gap-0.5 absolute right-2 px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-mono text-slate-400 pointer-events-none">
                  <span>⌘K</span>
                </div>
              )}
            </div>

            {isSearchOpen && (
              <div className="absolute right-0 mt-2 w-[92vw] max-w-[92vw] sm:w-[540px] lg:w-[660px] bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50 flex flex-col max-h-[75vh]">
                <div className="px-3 py-2 bg-slate-50 border-b border-slate-200/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-xs">
                  {([
                    { id: 'ALL', label: `Semua (${searchResults.length})` },
                    { id: 'ACTIONS', label: 'Aksi Cepat' },
                    { id: 'MENUS', label: 'Menu' },
                    { id: 'ITEMS', label: 'Inventaris' },
                    { id: 'PRACTICUM', label: 'Jadwal' },
                    { id: 'STUDENTS', label: 'Siswa' },
                  ] as const).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategoryTab(tab.id);
                        setSelectedIndex(0);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                        selectedCategoryTab === tab.id
                          ? 'bg-[#0B2229] text-white'
                          : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div ref={listContainerRef} className="flex-1 overflow-y-auto p-2.5 space-y-3">
                  {flattenedList.length === 0 ? (
                    <div className="py-10 text-center space-y-2">
                      <Search className="w-6 h-6 mx-auto text-slate-300" />
                      <p className="text-xs font-medium text-slate-700">
                        Tidak ada hasil yang cocok dengan "{searchQuery}"
                      </p>
                    </div>
                  ) : (
                    (() => {
                      let runningIdx = 0;
                      const order = [
                        { key: 'ACTIONS', label: 'Aksi Cepat & Tombol' },
                        { key: 'MENUS', label: 'Menu & Halaman' },
                        { key: 'ITEMS', label: 'Data Inventaris & Alat/Bahan' },
                        { key: 'PRACTICUM', label: 'Jadwal & Jurnal Praktikum' },
                        { key: 'STUDENTS', label: 'Data Siswa & Kelas' },
                      ];

                      return order.map(({ key, label }) => {
                        const itemsInGroup = groupedResults[key];
                        if (!itemsInGroup || itemsInGroup.length === 0) return null;

                        return (
                          <div key={key} className="space-y-1">
                            <div className="flex items-center justify-between px-2 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                              <span>{label}</span>
                              <span className="font-mono text-[10px]">{itemsInGroup.length}</span>
                            </div>

                            <div className="space-y-1">
                              {itemsInGroup.map((item) => {
                                const currentIndex = runningIdx++;
                                const isSelected = currentIndex === selectedIndex;

                                return (
                                  <button
                                    key={item.id}
                                    ref={(el) => {
                                      itemRefs.current[currentIndex] = el;
                                    }}
                                    type="button"
                                    onClick={() => onSelectSearchResult(item)}
                                    onMouseEnter={() => setSelectedIndex(currentIndex)}
                                    className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2.5 cursor-pointer ${
                                      isSelected
                                        ? 'bg-teal-50/70 border-teal-300 text-slate-900'
                                        : 'bg-white hover:bg-slate-50 border-slate-100 text-slate-800'
                                    }`}
                                  >
                                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                      <div className="p-1.5 rounded-lg bg-slate-100 border border-slate-200/70 shrink-0 mt-0.5">
                                        {item.icon}
                                      </div>

                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          <span className="text-xs font-semibold text-slate-900 truncate">
                                            {item.title}
                                          </span>
                                          {item.badge && (
                                            <span
                                              className={`px-1.5 py-0.5 rounded text-[10px] font-medium border ${item.badge.bg} ${item.badge.textCol} ${item.badge.borderCol}`}
                                            >
                                              {item.badge.text}
                                            </span>
                                          )}
                                        </div>
                                        {item.subtitle && (
                                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                            {item.subtitle}
                                          </p>
                                        )}
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                      {item.meta && (
                                        <span className="hidden sm:inline-block text-[10px] font-mono text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                                          {item.meta}
                                        </span>
                                      )}
                                      <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      });
                    })()
                  )}
                </div>

                <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
                  <span>Gunakan ↑ ↓ untuk navigasi, Enter untuk memilih, Esc untuk menutup</span>
                  <span className="font-medium text-teal-800 hidden sm:inline">Realtime Search</span>
                </div>
              </div>
            )}
          </div>

          {/* QR Scanner Button (Clean Outline) */}
          <button
            onClick={onOpenQRScanner}
            className="h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors flex items-center gap-1.5 font-medium text-xs cursor-pointer"
            title="Pindai QR Code Alat/Bahan"
          >
            <QrCode className="w-4 h-4 text-teal-700" />
            <span className="hidden md:inline">Pindai QR</span>
          </button>

          {/* Low Stock Notification Bell */}
          <button
            onClick={onOpenLowStockModal}
            className={`relative h-9 w-9 rounded-lg border transition-colors flex items-center justify-center cursor-pointer ${
              lowStockItems.length > 0
                ? 'border-amber-200 bg-amber-50/70 text-amber-700 hover:bg-amber-100/70'
                : 'border-slate-200 bg-white text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
            title="Peringatan Stok Minimum"
          >
            <Bell className="w-4 h-4" />
            {lowStockItems.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-amber-600 text-white font-mono text-[9.5px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center border-2 border-white tabular-nums">
                {lowStockItems.length}
              </span>
            )}
          </button>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors h-9 cursor-pointer"
            >
              {currentUser?.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-6 h-6 rounded-md object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="w-6 h-6 rounded-md bg-[#0B2229] text-white text-[10px] font-semibold flex items-center justify-center">
                  {currentUser?.avatarInitials || 'ARC'}
                </div>
              )}
              <span className="hidden sm:inline text-xs font-medium text-slate-800 truncate max-w-[120px]">
                {currentUser?.name || 'Petugas'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50">
                <div className="px-3 py-2.5 bg-slate-50 rounded-lg border border-slate-100 mb-2">
                  <div className="flex items-center gap-2.5">
                    {currentUser?.avatarUrl ? (
                      <img
                        src={currentUser.avatarUrl}
                        alt={currentUser.name}
                        className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-lg bg-[#0B2229] text-white font-semibold flex items-center justify-center text-xs shrink-0">
                        {currentUser?.avatarInitials || 'ARC'}
                      </div>
                    )}
                    <div className="truncate">
                      <p className="text-xs font-semibold text-slate-900 truncate">{currentUser?.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{currentUser?.email}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      if (onOpenProfileModal) onOpenProfileModal();
                    }}
                    className="w-full mt-2.5 py-1.5 px-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5 text-teal-700" />
                    <span>Kelola Foto &amp; Profil Saya</span>
                  </button>
                </div>

                <div className="space-y-0.5">
                  {isAdmin && (
                    <button
                      onClick={() => {
                        setActiveTab('settings');
                        setShowUserMenu(false);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Settings className="w-3.5 h-3.5 text-slate-500" />
                        <span>Kelola Pengguna &amp; Pengaturan</span>
                      </div>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar Sistem</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
};