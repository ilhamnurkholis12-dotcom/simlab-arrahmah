import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { INITIAL_ACCOUNTS } from '../data/initialInventory';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  X,
  Building2,
} from 'lucide-react';

import officialLogoSvg from '../assets/images/arcss_logo_official.svg';

// ============================================================================
// KONFIGURASI GAMBAR LATAR BELAKANG & LOGO LOGIN (SPLIT BACKGROUND CONFIG)
// Anda dapat mengganti link URL foto Gedung Sekolah dan Lab IPA di bawah ini:
// ============================================================================
export const DEFAULT_BUILDING_IMAGE = 'https://lh3.googleusercontent.com/d/1u4eCdMdtcNPNj87jFO5XDqSjxFaxY4Fo';
export const DEFAULT_LAB_IMAGE = 'https://lh3.googleusercontent.com/d/17JSXiw02JISFZNr-cTNRuYPTWmSuIsTw';
export const DEFAULT_LOGO_IMAGE = officialLogoSvg || '/src/assets/images/arcss_logo_official.svg';

// Fallback lokal jika jaringan memblokir Google Direct URL
export const FALLBACK_BUILDING_IMAGE = '/assets/aistudio/Gedung_Sekolah_Ar_Rahmah_6e9459bb.jpeg';
export const FALLBACK_LAB_IMAGE = '/assets/aistudio/WhatsApp_Image_2025-05-22_at_17.13.57_642e654d.jpeg';

export interface LoginScreenProps {
  onLoginSuccess?: () => void;
  buildingImageUrl?: string;
  labImageUrl?: string;
  logoImageUrl?: string;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginSuccess,
  buildingImageUrl = DEFAULT_BUILDING_IMAGE,
  labImageUrl = DEFAULT_LAB_IMAGE,
  logoImageUrl = DEFAULT_LOGO_IMAGE,
}) => {
  const { loginAsync, settings, accounts } = useInventory();
  const activeAccounts = accounts && accounts.length > 0 ? accounts : INITIAL_ACCOUNTS;

  // Background image state with graceful fallback
  const [buildingSrc, setBuildingSrc] = useState(buildingImageUrl);
  const [labSrc, setLabSrc] = useState(labImageUrl);

  // Form input states — HARUS KOSONG (EMPTY) secara default demi keamanan & kebersihan
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const resolvedLogoUrl = settings?.logo_url || logoImageUrl;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!identifier.trim()) {
      setErrorMsg('Silakan masukkan Alamat Email, NIP, atau ID Akun Anda.');
      return;
    }

    if (!password) {
      setErrorMsg('Silakan masukkan Kata Sandi Anda.');
      return;
    }

    setIsLoading(true);

    try {
      const cleanInput = identifier.toLowerCase().trim();
      const matched = activeAccounts.find(
        (a) =>
          a.email.toLowerCase().trim() === cleanInput ||
          (a.schoolIdNumber && a.schoolIdNumber.toLowerCase().trim() === cleanInput) ||
          (a.nip && a.nip.replace(/\D/g, '') === cleanInput.replace(/\D/g, ''))
      );

      const targetEmail = matched ? matched.email : identifier.trim();

      // Verifikasi langsung ke Firebase Authentication
      const remoteAuth = await loginAsync(targetEmail, password);
      setIsLoading(false);

      if (remoteAuth.success) {
        if (onLoginSuccess) {
          onLoginSuccess();
        }
      } else {
        setErrorMsg(remoteAuth.message || 'Email / NIP atau kata sandi tidak cocok.');
      }
    } catch {
      setIsLoading(false);
      setErrorMsg('Terjadi kendala saat memeriksa kredensial ke Firebase.');
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between selection:bg-emerald-500 selection:text-white bg-slate-950 font-sans">
      {/* =========================================================================
          1. SPLIT BACKGROUND (GEDUNG SEKOLAH KIRI | INTERIOR LAB KANAN)
          Seamless Blend menggunakan mask gradasi halus agar tidak ada garis potong
          ========================================================================= */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
        
        {/* Sisi Kiri: Foto Gedung Sekolah dengan Fade Out ke Tengah-Kanan */}
        <div 
          className="absolute inset-y-0 left-0 w-[62%] h-full overflow-hidden"
          style={{
            maskImage: 'linear-gradient(to right, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)',
          }}
        >
          <img
            src={buildingSrc}
            alt="Gedung Sekolah Ar-Rahmah Cendekia"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center filter brightness-[0.88] contrast-[1.02] saturate-[1.05]"
            onError={() => {
              if (buildingSrc !== FALLBACK_BUILDING_IMAGE) {
                setBuildingSrc(FALLBACK_BUILDING_IMAGE);
              }
            }}
          />
        </div>

        {/* Sisi Kanan: Foto Interior Laboratorium dengan Fade In dari Tengah-Kiri */}
        <div 
          className="absolute inset-y-0 right-0 w-[62%] h-full overflow-hidden"
          style={{
            maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)',
          }}
        >
          <img
            src={labSrc}
            alt="Laboratorium IPA Terpadu Ar-Rahmah Cendekia"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center filter brightness-[0.85] contrast-[1.02] saturate-[1.02]"
            onError={() => {
              if (labSrc !== FALLBACK_LAB_IMAGE) {
                setLabSrc(FALLBACK_LAB_IMAGE);
              }
            }}
          />
        </div>

        {/* Dark Slate-Teal Central Wash overlay untuk menyatukan area tengah */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/40 via-slate-950/75 to-slate-950/40 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-transparent to-slate-950/70 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(11,34,41,0.25)_0%,rgba(2,6,23,0.65)_100%)] pointer-events-none" />

        {/* Subtle Tech Grid Overlay */}
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(16, 185, 129, 0.25) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(14, 165, 233, 0.25) 1px, transparent 1px)
            `,
            backgroundSize: '48px 48px',
          }}
        />

        {/* Ambient Soft Glows */}
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-emerald-500/12 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-cyan-500/12 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* =========================================================================
          TOP BAR CONTROL
          ========================================================================= */}
      <header className="relative z-20 w-full px-4 sm:px-8 pt-5 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/65 border border-emerald-400/30 backdrop-blur-md shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-300 tracking-wide">
              SISTEM AKTIF • TA 2026/2027
            </span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-200 bg-slate-950/55 border border-white/15 px-3.5 py-1.5 rounded-full backdrop-blur-md">
            <Building2 className="w-3.5 h-3.5 text-teal-400" />
            <span>SMP &amp; SMA IT Ar-Rahmah Cendekia</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-950/65 border border-emerald-400/30 text-emerald-300 text-xs backdrop-blur-md shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline font-medium">Portal Terproteksi</span>
          </div>
        </div>
      </header>

      {/* =========================================================================
          2. FORM LOGIN (GLASSMORPHISM CARD)
          ========================================================================= */}
      <main className="relative z-20 flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-[430px] relative">
          <div className="absolute -inset-1 rounded-[30px] bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-cyan-500/20 blur-xl opacity-75 -z-10 pointer-events-none" />

          <div className="relative rounded-3xl bg-slate-950/65 backdrop-blur-xl border border-white/15 p-7 sm:p-9 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.85)]">
            <div className="absolute top-0 left-12 right-12 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent" />

            <div className="text-center mb-7">
              {/* Logo Bersih & Tegas tanpa kotak hijau & ikon bintang */}
              <div className="inline-flex items-center justify-center mb-4">
                <div className="w-20 h-20 rounded-full bg-white p-2 shadow-xl shadow-slate-950/60 ring-2 ring-emerald-400/40 flex items-center justify-center">
                  <img
                    src={resolvedLogoUrl}
                    alt="Logo Resmi SIMLAB Ar-Rahmah Cendekia"
                    className="w-full h-full object-contain rounded-full"
                    onError={(e) => {
                      if (officialLogoSvg && e.currentTarget.src !== officialLogoSvg) {
                        e.currentTarget.src = officialLogoSvg;
                      } else {
                        e.currentTarget.style.display = 'none';
                      }
                    }}
                  />
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white uppercase">
                SIMLAB AR-RAHMAH CENDEKIA
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-emerald-100/80 font-medium leading-relaxed">
                Laboratorium IPA Terpadu
                <br />
                SMP &amp; SMA IT Ar-Rahmah Cendekia
              </p>
            </div>

            {errorMsg && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-950/75 border border-red-500/40 text-red-200 text-xs flex items-start gap-2.5 backdrop-blur-md">
                <X className="w-4 h-4 text-red-400 shrink-0 mt-0.5 cursor-pointer" onClick={() => setErrorMsg('')} />
                <span className="leading-snug">{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Alamat Email / NIP Petugas
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-400 transition-colors">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="nama@guru.sma.belajar.id / NIP"
                    autoComplete="username"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/70 border border-white/15 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/30 transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-200">
                    Kata Sandi (Password)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setErrorMsg('Silakan hubungi Kepala Lab / Administrator sekolah untuk permohonan reset kata sandi.')
                    }
                    className="text-[11px] text-emerald-400 hover:text-emerald-300 hover:underline transition-colors"
                  >
                    Lupa Sandi?
                  </button>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-400 transition-colors">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Masukkan kata sandi..."
                    autoComplete="current-password"
                    required
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-slate-900/70 border border-white/15 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/30 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 transition-colors"
                    title={showPassword ? 'Sembunyikan Kata Sandi' : 'Tampilkan Kata Sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 text-xs">
                <label className="flex items-center gap-2 text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded bg-slate-900 border-white/20 text-emerald-600 focus:ring-emerald-500/40 focus:ring-offset-0"
                  />
                  <span>Ingat saya di perangkat ini</span>
                </label>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-600 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 shadow-lg shadow-emerald-950/60 border border-emerald-400/30 transition-all disabled:opacity-60 disabled:cursor-not-allowed group active:scale-[0.99] cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Memverifikasi Akun...</span>
                    </>
                  ) : (
                    <>
                      <span>Masuk Sistem SIMLAB</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-center gap-2 text-[11px] text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Sesi Terenkripsi &amp; Otorisasi Multi-Level (RBAC)</span>
            </div>
          </div>
        </div>
      </main>

      {/* =========================================================================
          FOOTER
          ========================================================================= */}
      <footer className="relative z-20 w-full px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-300 border-t border-white/10 bg-slate-950/65 backdrop-blur-md">
        <div className="flex items-center gap-2 mb-2 sm:mb-0">
          <span>&copy; 2026/2027 Laboratorium IPA Terpadu Ar-Rahmah Cendekia</span>
          <span className="hidden sm:inline text-slate-500">•</span>
          <span className="hidden sm:inline text-slate-400">Kota Tangerang</span>
        </div>

        <div className="flex items-center gap-3 text-[11px]">
          <span className="text-emerald-400 font-medium">Fisika • Kimia • Biologi • IPA SMP</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400">Ver. 2026.1</span>
        </div>
      </footer>
    </div>
  );
};