import React, { useMemo } from 'react';
import { useInventory } from '../context/InventoryContext';
import { LAB_DEFINITIONS, LabId } from '../types/inventory';
import { calculatePhysicalPackagingCount, isNettoUnit } from '../utils/excelImportParser';
import {
  Boxes,
  ArrowDownLeft,
  ArrowUpRight,
  AlertTriangle,
  CheckCircle2,
  Atom,
  FlaskConical,
  Dna,
  GraduationCap,
  ArrowRight,
  Wrench,
  Ban,
  MapPin,
} from 'lucide-react';

interface StatsHighlightsProps {
  onSelectLabFilter: (labId: LabId | 'ALL') => void;
  onOpenLowStockModal: () => void;
}

export const StatsHighlights: React.FC<StatsHighlightsProps> = ({
  onSelectLabFilter,
  onOpenLowStockModal,
}) => {
  const { items, lowStockItems, schoolLevelFilter } = useInventory();
  const filteredItems = useMemo(() => {
  if (schoolLevelFilter === 'SMP') {
  return items.filter((item) => item.primaryLab === 'SMP_TERPADU');
}
  if (schoolLevelFilter === 'SMA') {
    return items.filter(
      (item) =>
        item.primaryLab === 'FISIKA' ||
        item.primaryLab === 'KIMIA' ||
        item.primaryLab === 'BIOLOGI'
    );
  }
  return items;
}, [items, schoolLevelFilter]);

const filteredLowStockItems = useMemo(() => {
  if (schoolLevelFilter === 'SMP') {
    return lowStockItems.filter((item) => item.primaryLab === 'SMP_TERPADU');
  }
  if (schoolLevelFilter === 'SMA') {
    return lowStockItems.filter((item) => item.primaryLab !== 'SMP_TERPADU');
  }
  return lowStockItems;
}, [lowStockItems, schoolLevelFilter]);

  // Memoized Combined Pass: 1 single pass over items instead of 10 separate reduce passes
  const {
    totalItemTypes,
    grandTotalUnits,
    totalInUnits,
    totalOutUnits,
    totalGood,
    totalLightDamage,
    totalHeavyDamage,
    labTotals,
  } = useMemo(() => {
    let grandUnits = 0;
    let inUnits = 0;
    let outUnits = 0;
    let good = 0;
    let lightDamage = 0;
    let heavyDamage = 0;
    let fisikaUnits = 0;
    let kimiaUnits = 0;
    let biologiUnits = 0;
    let smpUnits = 0;

    items.forEach((curr) => {
      const totalPkg = calculatePhysicalPackagingCount(curr);
      grandUnits += totalPkg;

      if (isNettoUnit(curr.unit) || (curr.category === 'Bahan Kimia & Reagen' && curr.totalIn >= 30)) {
        inUnits += curr.totalIn > 0 ? 1 : 0;
      } else {
        inUnits += curr.totalIn;
      }

      if (isNettoUnit(curr.unit) || (curr.category === 'Bahan Kimia & Reagen' && curr.totalOut >= 30)) {
        outUnits += curr.totalOut > 0 ? 1 : 0;
      } else {
        outUnits += curr.totalOut;
      }

      if (curr.currentTotalStock > 0) {
        const ratioGood = curr.conditionGood / curr.currentTotalStock;
        const ratioLight = curr.conditionLightDamage / curr.currentTotalStock;
        const ratioHeavy = curr.conditionHeavyDamage / curr.currentTotalStock;
        good += Math.round(totalPkg * ratioGood);
        lightDamage += Math.round(totalPkg * ratioLight);
        heavyDamage += Math.round(totalPkg * ratioHeavy);
      }

      fisikaUnits += calculatePhysicalPackagingCount(curr, 'FISIKA');
      kimiaUnits += calculatePhysicalPackagingCount(curr, 'KIMIA');
      biologiUnits += calculatePhysicalPackagingCount(curr, 'BIOLOGI');
      smpUnits += calculatePhysicalPackagingCount(curr, 'SMP_TERPADU');
    });

    return {
      totalItemTypes: items.length,
      grandTotalUnits: grandUnits,
      totalInUnits: inUnits,
      totalOutUnits: outUnits,
      totalGood: good,
      totalLightDamage: lightDamage,
      totalHeavyDamage: heavyDamage,
      labTotals: {
        FISIKA: fisikaUnits,
        KIMIA: kimiaUnits,
        BIOLOGI: biologiUnits,
        SMP_TERPADU: smpUnits,
      },
    };
  }, [items]);

  const getLabVisuals = (id: LabId) => {
    switch (id) {
      case 'FISIKA':
        return {
          icon: <Atom className="w-4 h-4" />,
          badgeStyle: 'bg-sky-50 text-sky-700 border border-sky-200/70',
          barColor: 'bg-sky-600',
          room: 'Gedung B Lt. 2 · R. Physics Lab',
          levelLabel: 'SMA IT · Fisika',
        };
      case 'KIMIA':
        return {
          icon: <FlaskConical className="w-4 h-4" />,
          badgeStyle: 'bg-amber-50 text-amber-700 border border-amber-200/70',
          barColor: 'bg-amber-500',
          room: 'Gedung B Lt. 1 · R. Chemistry Lab',
          levelLabel: 'SMA IT · Kimia',
        };
      case 'BIOLOGI':
        return {
          icon: <Dna className="w-4 h-4" />,
          badgeStyle: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
          barColor: 'bg-emerald-600',
          room: 'Gedung B Lt. 1 · R. Biology Lab',
          levelLabel: 'SMA IT · Biologi',
        };
      case 'SMP_TERPADU':
        return {
          icon: <GraduationCap className="w-4 h-4" />,
          badgeStyle: 'bg-teal-50 text-teal-700 border border-teal-200/70',
          barColor: 'bg-teal-600',
          room: 'Gedung B Lt. 1 & 2 · R. Science Lab',
          levelLabel: 'SMP IT · IPA Terpadu',
        };
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Unit Fisik */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-colors flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500">
              Total Fisik Unit
            </span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-slate-900 tabular-nums tracking-tight">
              {grandTotalUnits.toLocaleString('id-ID')}
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className="font-medium text-slate-700">{totalItemTypes} Katalog SKU</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>Kemasan &amp; Alat</span>
            </div>
          </div>
        </div>

        {/* Card 2: Mutasi Masuk */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-colors flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500">
              Barang Masuk (IN)
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-700">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-emerald-700 tabular-nums tracking-tight">
              +{totalInUnits.toLocaleString('id-ID')}
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className="font-medium text-emerald-800">Pengadaan &amp; Hibah</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>TA 2026/2027</span>
            </div>
          </div>
        </div>

        {/* Card 3: Mutasi Keluar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-colors flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500">
              Barang Keluar (OUT)
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-700">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-amber-700 tabular-nums tracking-tight">
              -{totalOutUnits.toLocaleString('id-ID')}
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className="font-medium text-slate-700">Praktikum Siswa</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>Bahan Habis Pakai</span>
            </div>
          </div>
        </div>

        {/* Card 4: Peringatan Stok Minimum */}
        <button
          onClick={onOpenLowStockModal}
          className={`group text-left p-5 rounded-2xl border shadow-xs transition-colors flex flex-col justify-between cursor-pointer ${
            lowStockItems.length > 0
              ? 'bg-white border-amber-200 hover:border-amber-300 border-l-4 border-l-amber-500'
              : 'bg-white border-slate-200/80 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-3 w-full">
            <span className="text-xs font-medium text-slate-500">
              Peringatan Stok
            </span>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                lowStockItems.length > 0
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div
              className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums tracking-tight ${
                lowStockItems.length > 0 ? 'text-amber-700' : 'text-slate-900'
              }`}
            >
              {lowStockItems.length}{' '}
              <span className="text-xs font-sans font-medium text-slate-500">Barang</span>
            </div>
            <div className="mt-2 flex items-center gap-1 text-[11px] font-medium text-amber-800">
              <span>{lowStockItems.length > 0 ? 'Kelola Ambang Batas' : 'Semua Stok Aman'}</span>
              <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
            </div>
          </div>
        </button>
      </div>

      {/* Synchronized Multi-Lab Breakdown Grid */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-slate-900">
              Ruang Laboratorium IPA Terpadu
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribusi fisik inventaris pada seluruh laboratorium SMP &amp; SMA IT Ar-Rahmah Cendekia
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/70 self-start md:self-auto">
            <span className="text-slate-500">Total Terkonsolidasi:</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {grandTotalUnits.toLocaleString('id-ID')} Unit
            </span>
          </div>
        </div>

        {/* 4 Laboratory Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
          {(Object.keys(LAB_DEFINITIONS) as LabId[]).map((labId) => {
            const lab = LAB_DEFINITIONS[labId];
            const unitsInThisLab = labTotals[labId];
            const percentage = grandTotalUnits > 0 ? Math.round((unitsInThisLab / grandTotalUnits) * 100) : 0;
            const visuals = getLabVisuals(labId);

            return (
              <div
                key={labId}
                onClick={() => onSelectLabFilter(labId)}
                className="group cursor-pointer p-4 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50/60 hover:border-teal-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`p-2 rounded-lg ${visuals.badgeStyle}`}>
                      {visuals.icon}
                    </div>
                    <span className="text-[11px] font-mono font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md tabular-nums">
                      {percentage}%
                    </span>
                  </div>

                  <div className="text-[11px] font-medium text-slate-500">
                    {visuals.levelLabel}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 mt-0.5 group-hover:text-teal-800 transition-colors">
                    {lab.name}
                  </h3>

                  <div
                    className="flex items-center gap-1 mt-1 text-[11px] text-slate-500 min-w-0"
                    title={`Lokasi Ruangan: ${visuals.room}`}
                  >
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate">{visuals.room}</span>
                  </div>

                  <div className="mt-3.5 flex items-baseline gap-1.5">
                    <span className="text-xl font-bold font-mono text-slate-900 tabular-nums">
                      {unitsInThisLab.toLocaleString('id-ID')}
                    </span>
                    <span className="text-[11px] text-slate-500">unit / kemasan</span>
                  </div>

                  <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${visuals.barColor} transition-all duration-500`}
                      style={{ width: `${Math.max(percentage, 4)}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 truncate max-w-[130px]" title={lab.leadPerson}>
                    {lab.leadPerson.split(',')[0]}
                  </span>
                  <span className="font-medium text-teal-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    <span>Detail</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Condition & Health State Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">
              Kondisi Baik (Layak Praktikum)
            </div>
            <div className="text-xl font-bold font-mono text-slate-900 mt-0.5 tabular-nums">
              {totalGood.toLocaleString('id-ID')}{' '}
              <span className="text-xs font-sans font-medium text-emerald-700">
                ({grandTotalUnits > 0 ? Math.round((totalGood / grandTotalUnits) * 100) : 100}%)
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">
              Rusak Ringan (Perlu Servis)
            </div>
            <div className="text-xl font-bold font-mono text-slate-900 mt-0.5 tabular-nums">
              {totalLightDamage.toLocaleString('id-ID')}{' '}
              <span className="text-xs font-sans font-normal text-slate-500">unit</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center text-rose-600 shrink-0">
            <Ban className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">
              Rusak Berat (Usul Afkir)
            </div>
            <div className="text-xl font-bold font-mono text-slate-900 mt-0.5 tabular-nums">
              {totalHeavyDamage.toLocaleString('id-ID')}{' '}
              <span className="text-xs font-sans font-normal text-slate-500">unit</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};