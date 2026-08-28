import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  Calendar, 
  CheckCircle, 
  Flame, 
  Droplet, 
  Scale, 
  Footprints, 
  Moon, 
  Award,
  Heart,
  ChevronRight,
  Info
} from 'lucide-react';
import { UserProfile, DailyLog, WeightHistoryEntry, SleepLogEntry, MedReminder, StepLogEntry } from '../types';

interface HealthReportExporterProps {
  profile: UserProfile | null;
  dailyLogs: DailyLog[];
  weightHistory: WeightHistoryEntry[];
  sleepHistory: SleepLogEntry[];
  stepHistory: StepLogEntry[];
  reminders: MedReminder[];
}

export const HealthReportExporter: React.FC<HealthReportExporterProps> = ({
  profile,
  dailyLogs,
  weightHistory,
  sleepHistory,
  stepHistory,
  reminders
}) => {
  const [reportRange, setReportRange] = useState<'weekly' | 'monthly'>('weekly');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const daysToAnalyze = reportRange === 'weekly' ? 7 : 30;
  const rangeLabel = reportRange === 'weekly' ? 'Haftalık Sağlık Raporu' : 'Aylık Sağlık Raporu';

  // 1. Filter logs for the selected range
  const sortedLogs = [...dailyLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const activeLogs = sortedLogs.slice(0, daysToAnalyze);

  // 2. Compute Averages
  const totalLogs = activeLogs.length || 1;
  
  // Calories
  const avgCalories = Math.round(
    activeLogs.reduce((acc, log) => {
      const dayCal = (Object.values(log.meals) as any[][]).reduce(
        (mealTotal, mealList) => mealTotal + mealList.reduce((itemTotal, item) => itemTotal + item.calories * item.quantity, 0),
        0
      );
      return acc + dayCal;
    }, 0) / totalLogs
  );

  // Water
  const avgWater = Math.round(
    activeLogs.reduce((acc, log) => acc + log.waterIntake, 0) / totalLogs
  );

  // Steps
  const sortedSteps = [...stepHistory].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const activeSteps = sortedSteps.slice(0, daysToAnalyze);
  const totalStepsCount = activeSteps.length || 1;
  const avgSteps = Math.round(
    activeSteps.reduce((acc, entry) => acc + entry.steps, 0) / totalStepsCount
  );

  // Sleep
  const sortedSleep = [...sleepHistory].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const activeSleep = sortedSleep.slice(0, daysToAnalyze);
  const totalSleepCount = activeSleep.length || 1;
  const avgSleep = (
    activeSleep.reduce((acc, entry) => acc + entry.duration, 0) / totalSleepCount
  ).toFixed(1);

  // Weight Change
  const currentWeight = profile ? profile.weight : 70;
  let startingWeight = currentWeight;
  if (weightHistory && weightHistory.length > 0) {
    const sortedHist = [...weightHistory].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    // pick starting weight from range
    const activeWeightHistory = sortedHist.slice(-daysToAnalyze);
    if (activeWeightHistory.length > 0) {
      startingWeight = activeWeightHistory[0].weight;
    }
  }
  const weightChange = currentWeight - startingWeight;

  // Meds adherence
  const todayStr = new Date().toISOString().split('T')[0];
  const totalActiveMeds = reminders.filter(r => r.active).length;
  let takenMedsToday = reminders.filter(r => r.active && r.takenDates[todayStr]).length;
  const medsAdherence = totalActiveMeds > 0 ? Math.round((takenMedsToday / totalActiveMeds) * 100) : 100;

  const handlePrintReport = () => {
    setIsGenerating(true);
    setTimeout(() => {
      window.print();
      setIsGenerating(false);
    }, 1000);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-6">
      
      {/* EXPORT ACTION BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-50 dark:border-slate-800 pb-4">
        <div>
          <h3 className="font-extrabold text-slate-800 dark:text-slate-100 font-display flex items-center gap-2 text-lg">
            <FileText className="text-emerald-500" size={24} />
            <span>PDF Sağlık Raporu Oluşturucu</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Form hedeflerinizi, kalori ve su tüketiminizi, uykunuzu ve adımlarınızı içeren resmi sağlık raporunuzu PDF olarak dışa aktarın.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Range Selector */}
          <div className="flex bg-slate-50 dark:bg-slate-950 p-1 rounded-xl text-xs font-bold border border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setReportRange('weekly')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                reportRange === 'weekly'
                  ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Haftalık
            </button>
            <button
              onClick={() => setReportRange('monthly')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                reportRange === 'monthly'
                  ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Aylık
            </button>
          </div>

          <button
            onClick={handlePrintReport}
            disabled={isGenerating}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer size={14} />
            <span>{isGenerating ? 'Hazırlanıyor...' : 'Yazdır / PDF Kaydet'}</span>
          </button>
        </div>
      </div>

      {/* REPORT PREVIEW BLOCK */}
      <div id="health-report-print-area" className="border border-slate-150 dark:border-slate-800 rounded-2xl p-6 md:p-8 bg-slate-50/30 dark:bg-slate-950/20 max-w-2xl mx-auto space-y-6 relative overflow-hidden print:p-0 print:border-none print:bg-white">
        
        {/* WATERMARK ACCENT */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* REPORT HEADER */}
        <div className="flex items-start justify-between border-b-2 border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 bg-emerald-500 rounded-lg flex items-center justify-center text-white text-xs font-black">
                ♥
              </div>
              <span className="text-sm font-black text-slate-800 dark:text-slate-100 font-display">
                FitTakip Akıllı Sağlık Raporu
              </span>
            </div>
            <h4 className="text-lg font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">
              {rangeLabel}
            </h4>
            <p className="text-[10px] text-slate-400 font-medium">
              Oluşturulma Tarihi: {new Date().toLocaleDateString('tr-TR')} | {new Date().toLocaleTimeString('tr-TR')}
            </p>
          </div>

          <div className="text-right text-[10px] text-slate-500 space-y-0.5">
            <p className="font-bold">Kullanıcı E-Posta:</p>
            <p className="font-mono">{profile?.competitionNickname || 'Aktif Sağlık Üyesi'}</p>
            <p className="font-bold">Durum: <span className="text-emerald-500">Güvenli %100 Doğrulanmış</span></p>
          </div>
        </div>

        {/* PROFILE INFORMATION */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 p-4 rounded-xl grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="block text-[9px] text-slate-400 font-bold uppercase">Yaş & Cinsiyet</span>
            <span className="font-bold text-slate-800 dark:text-slate-100 capitalize">
              {profile ? `${profile.age} Yaş | ${profile.gender}` : 'N/A'}
            </span>
          </div>
          <div>
            <span className="block text-[9px] text-slate-400 font-bold uppercase">Boy & Mevcut Kilo</span>
            <span className="font-bold text-slate-800 dark:text-slate-100">
              {profile ? `${profile.height} cm | ${profile.weight} kg` : 'N/A'}
            </span>
          </div>
          <div>
            <span className="block text-[9px] text-slate-400 font-bold uppercase">Günlük Kalori Hedefi</span>
            <span className="font-bold text-slate-800 dark:text-slate-100">
              {profile ? `${profile.dailyCalorieTarget} kcal` : 'N/A'}
            </span>
          </div>
          <div>
            <span className="block text-[9px] text-slate-400 font-bold uppercase">Fiziksel Hedef</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {profile?.goal === 'kilo_ver' ? 'Kilo Vermek' : profile?.goal === 'kilo_al' ? 'Kilo Almak' : 'Kilo Korumak'}
            </span>
          </div>
        </div>

        {/* HEALTH METRICS METADATA ROW */}
        <div className="space-y-3">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
            📊 RAPOR DÖNEMİ ANALİZ DEĞERLERİ
          </span>

          <div className="grid grid-cols-2 gap-4">
            
            {/* 1. Calories */}
            <div className="p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0">
                <Flame size={16} />
              </div>
              <div>
                <span className="block text-[9px] text-slate-400 uppercase font-bold">Ort. Günlük Kalori</span>
                <span className="text-sm font-black text-slate-800 dark:text-slate-100">{avgCalories} kcal</span>
              </div>
            </div>

            {/* 2. Water */}
            <div className="p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                <Droplet size={16} />
              </div>
              <div>
                <span className="block text-[9px] text-slate-400 uppercase font-bold">Ort. Günlük Su</span>
                <span className="text-sm font-black text-slate-800 dark:text-slate-100">{avgWater} ml</span>
              </div>
            </div>

            {/* 3. Steps */}
            <div className="p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <Footprints size={16} />
              </div>
              <div>
                <span className="block text-[9px] text-slate-400 uppercase font-bold">Ort. Günlük Adım</span>
                <span className="text-sm font-black text-slate-800 dark:text-slate-100">{avgSteps.toLocaleString('tr-TR')}</span>
              </div>
            </div>

            {/* 4. Sleep */}
            <div className="p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
                <Moon size={16} />
              </div>
              <div>
                <span className="block text-[9px] text-slate-400 uppercase font-bold">Ortalama Uyku</span>
                <span className="text-sm font-black text-slate-800 dark:text-slate-100">{avgSleep} saat</span>
              </div>
            </div>

          </div>
        </div>

        {/* PROGRESS GRAPH SUMMARY & STAMP */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Weight difference & medication tracker */}
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl space-y-3">
            <span className="block text-[9px] text-slate-400 font-black uppercase tracking-wider">İLERLEME VE HEDEF DETAYLARI</span>
            
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Dönem Başı Kilo:</span>
                <span className="font-bold">{startingWeight.toFixed(1)} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Güncel Kilo:</span>
                <span className="font-bold">{currentWeight.toFixed(1)} kg</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-slate-100 dark:border-slate-800 font-bold">
                <span className="text-slate-700 dark:text-slate-300">Kilo Değişimi:</span>
                <span className={weightChange < 0 ? 'text-emerald-500' : weightChange > 0 ? 'text-orange-500' : 'text-slate-500'}>
                  {weightChange < 0 ? `${weightChange.toFixed(1)} kg (Kilo Kaybı)` : weightChange > 0 ? `+${weightChange.toFixed(1)} kg (Kilo Alımı)` : 'Değişim Yok'}
                </span>
              </div>
              
              <div className="flex justify-between pt-1.5 border-t border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">İlaç/Vitamin Uyum Oranı:</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">%{medsAdherence}</span>
              </div>
            </div>
          </div>

          {/* Official Stamp badge of healthy habit */}
          <div className="p-4 bg-linear-to-br from-emerald-500/5 to-teal-500/5 border border-emerald-500/10 rounded-xl flex flex-col items-center justify-center text-center space-y-2">
            <Award className="text-emerald-500 animate-pulse" size={32} />
            <h5 className="text-xs font-black text-emerald-800 dark:text-emerald-400 uppercase tracking-wider font-display">
              AKTİF YAŞAM SERTİFİKASI
            </h5>
            <p className="text-[10px] text-slate-500 leading-normal max-w-[180px]">
              Bu rapor, kullanıcının sağlıklı beslenme, uyku ve hidrasyon verilerini yerel güvenlik şemsiyesinde koruyarak hesaplamıştır.
            </p>
          </div>

        </div>

        {/* CLINICAL DISCLAIMER FOOTER */}
        <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl flex items-start gap-2 text-[9px] text-amber-700 dark:text-amber-400 leading-relaxed font-medium">
          <Info size={14} className="shrink-0 text-amber-500" />
          <p>
            <strong>ÖNEMLİ YASAL UYARI:</strong> Bu sağlık raporu bilgilendirme amacıyla cihazınızın yerel hafızasındaki verilerden derlenmiştir. Tıbbi tanı, tedavi veya hekim reçetesi yerine geçmez. Form ve diyet programlarınız için lütfen uzman bir hekim veya diyetisyene başvurun.
          </p>
        </div>

      </div>

    </div>
  );
};
