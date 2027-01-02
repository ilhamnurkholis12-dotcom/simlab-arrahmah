import React, { useState, useMemo } from 'react';
import { useInventory } from '../context/InventoryContext';
import { EditLogoModal } from './EditLogoModal';
import {
  LayoutDashboard,
  FlaskConical,
  Boxes,
  CalendarDays,
  GraduationCap,
  FileSpreadsheet,
  Users,
  LogOut,
  X,
  PackageCheck,
  Camera,
  ChevronRight,
  PanelLeftClose,
  BookOpenCheck,
  Gauge,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenLowStockModal: () => void;
  onOpenProfileModal?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpenMobile,
  onCloseMobile,
  onOpenProfileModal,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  const { currentUser, logout, settings, lowStockItems, loans, isHeadOfLab, isAdmin, dueCalibrations } = useInventory();
  const [isEditLogoOpen, setIsEditLogoOpen] = useState(false);

  const isActualAdmin = Boolean(currentUser?.role === 'KEPALA_LAB' || isHeadOfLab || isAdmin);

  const activeLoansCount = useMemo(
    () => loans.filter((l) => l.status === 'DIPINJAM').length,
    [loans]
  );

  const navigationItems = useMemo(
    () => [
      {
        id: 'dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        badge: null,
      },
      {
        id: 'sync',
        label: 'Manajemen Lab',
        icon: FlaskConical,
        badge: '4',
        badgeColor: 'bg-white/10 text-slate-300',
        dotColor: 'bg-teal-400',
      },
      {
        id: 'inventory',
        label: 'Inventaris & Stok',
        icon: Boxes,
        badge: lowStockItems.length > 0 ? `${lowStockItems.length}` : null,
        badgeColor: 'bg-amber-500/20 text-amber-300 border border-amber-400/30',
        dotColor: 'bg-amber-400',
      },
      {
        id: 'loans',
        label: 'Peminjaman Alat',
        icon: PackageCheck,
        badge: activeLoansCount > 0 ? `${activeLoansCount}` : null,
        badgeColor: 'bg-white/10 text-slate-300',
        dotColor: 'bg-emerald-400',
      },
      {
        id: 'calibration',
        label: 'Kalibrasi Alat',
        icon: Gauge,
        badge: dueCalibrations.length > 0 ? `${dueCalibrations.length}` : null,
        badgeColor: 'bg-rose-500/20 text-rose-300 border border-rose-400/30',
        dotColor: 'bg-rose-400',
      },
      {
        id: 'practicum',
        label: 'Jadwal & Jurnal',
        icon: CalendarDays,
        badge: null,
      },
      {
        id: 'eraport',
        label: 'Rekap E-Raport',
        icon: BookOpenCheck,
        badge: null,
      },
      {
        id: 'students',
        label: 'Data Siswa & Kelas',
        icon: GraduationCap,
        badge: null,
      },
      {
        id: 'reports',
        label: 'Laporan Resmi',
        icon: FileSpreadsheet,
        badge: null,
      },
      ...(isActualAdmin
        ? [
            {
              id: 'settings',
              label: 'Kelola Pengguna',
              icon: Users,
              badge: null,
            },
          ]
        : []),
    ],
    [isActualAdmin, activeLoansCount, lowStockItems.length, dueCalibrations.length]
  );

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    onCloseMobile();
  };

  const sidebarContent = (
    <aside
      className={`${
        isCollapsed
          ? 'w-[72px] min-w-[72px] max-w-[72px]'
          : 'w-[256px] min-w-[256px] max-w-[256px]'
      } h-screen bg-[#0B2229] text-slate-300 flex flex-col justify-between border-r border-white/5 transition-all duration-300 ease-in-out select-none relative z-30`}
    >
      {/* Top Part: Brand / Logo */}
      <div className="flex flex-col">
        <div
          className={`px-4 py-4 border-b border-white/10 flex items-center ${
            isCollapsed ? 'justify-center flex-col gap-2' : 'justify-between gap-2'
          }`}
        >
          <div
            onClick={() => handleSelectTab('dashboard')}
            className={`flex items-center gap-3 cursor-pointer group min-w-0 ${
              isCollapsed ? 'justify-center' : ''
            }`}
            title={isCollapsed ? 'SIMLAB Ar-Rahmah Cendekia' : undefined}
          >
            <div className="relative shrink-0 group/logo">
              <img
                src={settings.logo_url || '/src/assets/images/arcss_logo_official.svg'}
                alt="Logo SIMLAB"
                referrerPolicy="no-referrer"
                className="w-9 h-9 object-contain p-1 rounded-full bg-white shadow-sm"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/src/assets/images/arcss_logo_official.svg';
                }}
              />
              {isAdmin && !isCollapsed && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsEditLogoOpen(true);
                  }}
                  title="Ubah Logo Sidebar"
                  className="absolute -bottom-0.5 -right-0.5 p-1 rounded-full bg-teal-600 hover:bg-teal-500 text-white shadow-xs border border-[#0B2229] opacity-0 group-hover/logo:opacity-100 transition-opacity cursor-pointer"
                >
                  <Camera className="w-2.5 h-2.5" />
                </button>
              )}
            </div>

            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-[13px] font-semibold text-white tracking-tight leading-snug">
                  SIMLAB AR-RAHMAH
                </span>
                <span className="text-[11px] text-teal-300/80 font-normal">
                  TA {settings.tahun_ajaran || '2026/2027'} · Sistem Aktif
                </span>
              </div>
            )}
          </div>

          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              className="hidden lg:flex items-center justify-center p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title={isCollapsed ? 'Perluas Sidebar' : 'Kecilkan Sidebar'}
            >
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          )}

          <button
            onClick={onCloseMobile}
            className="lg:hidden text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div
          className={`py-4 space-y-1 overflow-y-auto max-h-[calc(100vh-190px)] ${
            isCollapsed ? 'px-2.5' : 'px-3'
          }`}
        >
          {!isCollapsed && (
            <div className="px-3 pb-2 text-[10px] font-semibold text-slate-400/80 uppercase tracking-wider">
              Menu Utama
            </div>
          )}

          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <div key={item.id} className="relative group">
                <button
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center rounded-lg text-[13px] transition-all cursor-pointer ${
                    isCollapsed
                      ? 'justify-center p-2.5'
                      : 'justify-between px-3 py-2.5'
                  } ${
                    isActive
                      ? 'bg-teal-600/25 text-white font-semibold border border-teal-400/25'
                      : 'text-slate-300 font-normal hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <div className={`flex items-center truncate ${isCollapsed ? 'justify-center relative' : 'gap-3'}`}>
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-teal-300' : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    />

                    {isCollapsed && item.badge && (
                      <span
                        className={`absolute -top-1 -right-1 w-2 h-2 rounded-full ${
                          item.dotColor || 'bg-amber-400'
                        }`}
                      />
                    )}

                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </div>

                  {!isCollapsed && item.badge && (
                    <span
                      className={`text-[10.5px] font-medium px-1.5 py-0.5 rounded-md tabular-nums shrink-0 ml-1.5 ${
                        isActive
                          ? 'bg-white/15 text-white'
                          : item.badgeColor || 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>

                {isCollapsed && (
                  <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg shadow-xl border border-slate-700 whitespace-nowrap z-50 pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    {item.label}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Part: User Profile & Logout */}
      <div className={`border-t border-white/10 space-y-1.5 ${isCollapsed ? 'p-2.5' : 'p-3'}`}>
        <div
          onClick={onOpenProfileModal}
          className={`rounded-lg hover:bg-white/5 flex items-center cursor-pointer transition-colors ${
            isCollapsed ? 'justify-center p-2' : 'justify-between p-2 gap-2.5'
          }`}
          title="Kelola profil & akun"
        >
          <div className={`flex items-center truncate ${isCollapsed ? 'justify-center' : 'gap-2.5'}`}>
            {currentUser?.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover border border-white/20 shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-teal-600/30 text-teal-200 flex items-center justify-center font-semibold text-xs shrink-0">
                {currentUser?.avatarInitials || 'ARC'}
              </div>
            )}

            {!isCollapsed && (
              <div className="truncate">
                <div className="text-xs font-medium text-white truncate">
                  {currentUser?.name || 'Petugas Lab'}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {currentUser?.roleTitle || 'Petugas'}
                </div>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={() => {
            logout();
            onCloseMobile();
          }}
          className={`w-full flex items-center rounded-lg text-xs font-medium text-slate-300 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer ${
            isCollapsed ? 'justify-center p-2' : 'gap-2.5 px-3 py-2'
          }`}
        >
          <LogOut className="w-4 h-4" />
          {!isCollapsed && <span>Keluar Sistem</span>}
        </button>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block shrink-0 no-print">
        {sidebarContent}
      </div>

      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex no-print">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          />
          <div className="relative z-10">
            {sidebarContent}
          </div>
        </div>
      )}

      <EditLogoModal
        isOpen={isEditLogoOpen}
        onClose={() => setIsEditLogoOpen(false)}
      />
    </>
  );
};