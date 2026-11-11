import React, { useState } from 'react';
import { ShieldCheck, Lock, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';

interface DisguisedEntryGateProps {
  onVerified: () => void;
}

// Fold Azerbaijani letters so "Nazəni", "NAZƏNİ" and "nazeni" all match.
const foldName = (value: string) =>
  value
    .trim()
    .toLocaleLowerCase('az')
    .replace(/̇/g, '')
    .replace(/ə/g, 'e')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/\s+/g, ' ');

const isExpectedName = (value: string) => foldName(value) === 'nazeni';

// Accepts 12.11.2002, 12/11/2002, 12-11-2002, 12 11 2002 and 12112002.
const isExpectedBirthday = (value: string) => {
  const v = value.trim();
  const parts = v.match(/^(\d{1,2})\D+(\d{1,2})\D+(\d{4})$/);
  if (parts) return Number(parts[1]) === 12 && Number(parts[2]) === 11 && Number(parts[3]) === 2002;
  return v === '12112002';
};

export const DisguisedEntryGate: React.FC<DisguisedEntryGateProps> = ({ onVerified }) => {
  const [firstDate, setFirstDate] = useState('');
  const [birthday, setBirthday] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);

  const showError = (text: string) => {
    setError(text);
    setTimeout(() => setError(''), 3500);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !birthday.trim()) {
      showError('Zəhmət olmasa ad və doğum tarixini daxil edin.');
      return;
    }

    // Only the name and the birthday decide whether the gate opens.
    if (!isExpectedName(name) || !isExpectedBirthday(birthday)) {
      showError('Daxil etdiyiniz məlumatlar uyğun gəlmir. Zəhmət olmasa yenidən yoxlayın.');
      return;
    }

    setError('');
    setIsVerifying(true);

    // Simulate clean, sleek security verification transition
    setTimeout(() => {
      setIsVerifying(false);
      setVerifiedSuccess(true);
      setTimeout(() => {
        onVerified();
      }, 700);
    }, 900);
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 bg-gradient-to-b from-[#FAF9F6] via-[#F6F5F0] to-[#EFECE6] text-stone-800 font-sans select-none relative overflow-hidden">
      {/* Subtle, neutral ambient texture */}
      <div className="absolute inset-0 bg-[radial-gradient(#d6d3d130_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />

      {/* Main Verification Card */}
      <div className="relative w-full max-w-md bg-white/95 backdrop-blur-md rounded-2xl p-6 sm:p-8 shadow-xl shadow-stone-200/60 border border-stone-200/90 z-10 transition-all duration-500">
        {/* Card Header (Completely Neutral & Professional) */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-700 shadow-xs mb-3">
            {verifiedSuccess ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-600 animate-scaleIn" />
            ) : (
              <ShieldCheck className="w-6 h-6 text-stone-700" />
            )}
          </div>

          <h1 className="text-xl sm:text-2xl font-semibold text-stone-900 tracking-tight">
            Şəxsi Giriş Portalı
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1 max-w-xs leading-relaxed">
            Sistemə keçid üçün tələb olunan 3 məlumatı daxil edərək kimliyinizi təsdiqləyin.
          </p>
        </div>

        {/* Verification Form */}
        <form onSubmit={handleVerify} className="space-y-4">
          {/* Field 1: First Date */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-stone-700 flex items-center justify-between">
              <span>1. İlkin başlanğıc / qeydiyyat tarixi:</span>
              <span className="text-[10px] text-stone-400 font-normal">İstəyə bağlı</span>
            </label>
            <input
              type="text"
              value={firstDate}
              onChange={(e) => setFirstDate(e.target.value)}
              placeholder="Tarixi daxil edin (məs: 10.11.2024)"
              disabled={isVerifying || verifiedSuccess}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-stone-50/80 border border-stone-200 text-stone-900 placeholder:text-stone-400 outline-none focus:border-stone-500 focus:bg-white transition-all shadow-inner disabled:opacity-60"
            />
          </div>

          {/* Field 2: Birthday */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-stone-700 flex items-center justify-between">
              <span>2. Doğum tarixi:</span>
              <span className="text-[10px] text-stone-400 font-normal">Tələb olunur</span>
            </label>
            <input
              type="text"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
              placeholder="Doğum tarixinizi daxil edin"
              disabled={isVerifying || verifiedSuccess}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-stone-50/80 border border-stone-200 text-stone-900 placeholder:text-stone-400 outline-none focus:border-stone-500 focus:bg-white transition-all shadow-inner disabled:opacity-60"
            />
          </div>

          {/* Field 3: Name / User identifier */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-stone-700 flex items-center justify-between">
              <span>3. Ad və ya istifadəçi xitabı:</span>
              <span className="text-[10px] text-stone-400 font-normal">Tələb olunur</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Adınızı və ya xitabınızı daxil edin"
              disabled={isVerifying || verifiedSuccess}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-stone-50/80 border border-stone-200 text-stone-900 placeholder:text-stone-400 outline-none focus:border-stone-500 focus:bg-white transition-all shadow-inner disabled:opacity-60"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs animate-shake">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Success Message */}
          {verifiedSuccess && (
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Kimlik təsdiqləndi. Giriş icazəsi verildi...</span>
            </div>
          )}

          {/* Action Button (No skip button) */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isVerifying || verifiedSuccess}
              className="w-full py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-medium shadow-md shadow-stone-400/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-75 cursor-pointer"
            >
              {isVerifying ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Məlumatlar yoxlanılır...</span>
                </>
              ) : verifiedSuccess ? (
                <span>Giriş icazəsi verildi ✓</span>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-stone-300" />
                  <span>Təsdiqlə və Daxil Ol</span>
                  <ArrowRight className="w-4 h-4 text-stone-300" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Quiet Footer Note */}
        <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-center text-center">
          <span className="text-[11px] text-stone-400">
            Təhlükəsiz Şəxsi İdentifikasiya · Bütün hüquqlar qorunur
          </span>
        </div>
      </div>
    </div>
  );
};
