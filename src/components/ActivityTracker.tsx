import React, { useState } from 'react';
import { 
  Footprints, 
  Flame, 
  MapPin, 
  CheckCircle, 
  Smartphone, 
  RefreshCw, 
  Sparkles, 
  History, 
  TrendingUp, 
  Settings,
  Plus,
  Compass
} from 'lucide-react';
import { StepLogEntry } from '../types';

interface ActivityTrackerProps {
  stepCount: number;
  onUpdateSteps: (steps: number) => void;
  stepHistory: StepLogEntry[];
  onAddStepHistoryEntry: (date: string, steps: number) => void;
  onTriggerNotification?: (title: string, body: string, type: 'water' | 'meal' | 'weight') => void;
}

export const ActivityTracker: React.FC<ActivityTrackerProps> = ({
  stepCount,
  onUpdateSteps,
  stepHistory,
  onAddStepHistoryEntry,
  onTriggerNotification
}) => {
  const [stepGoal, setStepGoal] = useState<number>(8000);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isHealthConnected, setIsHealthConnected] = useState<boolean>(true);
  const [inputSteps, setInputSteps] = useState<string>('');
  const [historyStepsInput, setHistoryStepsInput] = useState<string>('');
  const [historyDateInput, setHistoryDateInput] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  // Conversion Helpers
  const stepLengthInMeters = 0.75; // average stride length in meters
  const distanceInKm = ((stepCount * stepLengthInMeters) / 1000).toFixed(2);
  const caloriesBurned = Math.round(stepCount * 0.04); // average active calories burned per step

  const handleSyncHealthData = () => {
    setIsSyncing(true);
    setTimeout(() => {
      // Simulate random step increase
      const simulatedSteps = stepCount + Math.floor(Math.random() * 1500) + 500;
      onUpdateSteps(simulatedSteps);
      setIsSyncing(false);
      
      if (onTriggerNotification) {
        onTriggerNotification(
          'Sağlık Verileri Senkronize Edildi! 📲',
          `Apple Health / Google Fit ile başarıyla bağlanıldı. Yeni adım sayınız: ${simulatedSteps.toLocaleString('tr-TR')}`,
          'meal'
        );
      }
    }, 1500);
  };

  const handleManualStepUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(inputSteps);
    if (isNaN(val) || val < 0) return;
    onUpdateSteps(val);
    setInputSteps('');
    
    if (onTriggerNotification) {
      onTriggerNotification(
        'Adım Sayısı Güncellendi! 🏃',
        `Bugünkü adım sayınız ${val.toLocaleString('tr-TR')} olarak güncellendi.`,
        'meal'
      );
    }
  };

  const handleAddHistorySteps = (e: React.FormEvent) => {
    e.preventDefault();
    const steps = parseInt(historyStepsInput);
    if (isNaN(steps) || steps < 0 || !historyDateInput) return;
    onAddStepHistoryEntry(historyDateInput, steps);
    setHistoryStepsInput('');
    
    if (onTriggerNotification) {
      onTriggerNotification(
        'Geçmiş Adım Eklendi! 📅',
        `${historyDateInput} tarihi için ${steps.toLocaleString('tr-TR')} adım kaydedildi.`,
        'meal'
      );
    }
  };

  const progressPercent = Math.min(100, Math.round((stepCount / stepGoal) * 100));

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-6">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-50 dark:border-slate-800 pb-4">
        <div>
          <h3 className="font-extrabold text-slate-800 dark:text-slate-100 font-display flex items-center gap-2 text-lg">
            <Footprints className="text-emerald-500" size={24} />
            <span>Adım ve Günlük Aktivite Takibi</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Günlük adımlarınızı takip edin, mesafenizi hesaplayın ve yakılan aktif kalorilerinizi görün.
          </p>
        </div>

        {/* HEALTH KIT INTEGRATION STATUS SHIELD */}
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 px-3.5 py-1.5 rounded-2xl border border-slate-150 dark:border-slate-800/80">
          <Smartphone size={14} className={isHealthConnected ? 'text-emerald-500' : 'text-slate-400'} />
          <div className="text-left">
            <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest">SAĞLIK BAĞLANTISI</span>
            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">
              {isHealthConnected ? 'Google Fit / Apple Health Entegre' : 'Bağlı Değil'}
            </span>
          </div>
          <button 
            disabled={isSyncing}
            onClick={handleSyncHealthData}
            className="ml-2 p-1.5 bg-white dark:bg-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-750 transition-colors cursor-pointer text-slate-600 dark:text-slate-300"
            title="Şimdi Senkronize Et"
          >
            <RefreshCw size={12} className={isSyncing ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* CORE STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* STAT 1: TOTAL STEPS & PROGRESS RINGS */}
        <div className="p-5 bg-linear-to-br from-emerald-500/5 to-teal-500/5 dark:from-emerald-500/10 dark:to-teal-500/10 border border-emerald-500/10 rounded-2xl space-y-4">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">TOPLAM ADIM</span>
            <span className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold">
              %{progressPercent} Hedef
            </span>
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="text-3.5xl font-black font-display text-slate-800 dark:text-slate-100">
              {stepCount.toLocaleString('tr-TR')}
            </span>
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
              / {stepGoal.toLocaleString('tr-TR')} adım
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div 
                className="bg-linear-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            
            {progressPercent >= 100 ? (
              <p className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle size={10} />
                <span>Harika! Bugünün adım hedefini tamamladınız! 🎉</span>
              </p>
            ) : (
              <p className="text-[9px] text-slate-400 dark:text-slate-500">
                Hedefinize ulaşmak için {(stepGoal - stepCount > 0 ? stepGoal - stepCount : 0).toLocaleString('tr-TR')} adım daha atın.
              </p>
            )}
          </div>
        </div>

        {/* STAT 2: DISTANCE ESTIMATION */}
        <div className="p-5 bg-linear-to-br from-blue-500/5 to-sky-500/5 dark:from-blue-500/10 dark:to-sky-500/10 border border-blue-500/10 rounded-2xl space-y-4">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">TAHMİNİ MESAFE</span>
            <div className="w-6 h-6 bg-blue-500/10 text-blue-500 rounded-lg flex items-center justify-center">
              <MapPin size={12} />
            </div>
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="text-3.5xl font-black font-display text-slate-800 dark:text-slate-100">
              {distanceInKm}
            </span>
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
              kilometre (km)
            </span>
          </div>

          <p className="text-[9px] text-slate-400 dark:text-slate-500 leading-normal">
            Ortalama bir adımı 75 cm olarak hesapladık. Yürüyüş mesafesi sağlığınızı doğrudan destekler.
          </p>
        </div>

        {/* STAT 3: ESTIMATED ACTIVE CALORIES */}
        <div className="p-5 bg-linear-to-br from-orange-500/5 to-amber-500/5 dark:from-orange-500/10 dark:to-amber-500/10 border border-orange-500/10 rounded-2xl space-y-4">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">AKTİF YAKILAN KALORİ</span>
            <div className="w-6 h-6 bg-orange-500/10 text-orange-500 rounded-lg flex items-center justify-center">
              <Flame size={12} />
            </div>
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="text-3.5xl font-black font-display text-slate-800 dark:text-slate-100">
              {caloriesBurned}
            </span>
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
              kcal aktif kalori
            </span>
          </div>

          <p className="text-[9px] text-slate-400 dark:text-slate-500 leading-normal">
            Bu değer bazal metabolizmanıza ek olarak sadece bugünkü adımlarınızla yakılan enerjiyi gösterir.
          </p>
        </div>

      </div>

      {/* UPDATE CONTROLS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-850">
        
        {/* Manual Step update */}
        <form onSubmit={handleManualStepUpdate} className="space-y-1.5">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Adım Sayısını Güncelle
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              value={inputSteps}
              onChange={(e) => setInputSteps(e.target.value)}
              placeholder="Örn: 9500"
              className="flex-1 p-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden font-mono"
            />
            <button
              type="submit"
              className="px-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
            >
              Kaydet
            </button>
          </div>
        </form>

        {/* Change Step Goal */}
        <div className="space-y-1.5">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Günlük Adım Hedefi
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              min="1000"
              step="500"
              value={stepGoal}
              onChange={(e) => setStepGoal(Math.max(1000, parseInt(e.target.value) || 8000))}
              className="flex-1 p-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden font-mono"
            />
            <span className="px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-[10px] text-slate-500 font-bold flex items-center">
              Adım
            </span>
          </div>
        </div>

        {/* Add Historical Entry */}
        <form onSubmit={handleAddHistorySteps} className="space-y-1.5">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Geçmiş Günlük Adım Ekle
          </label>
          <div className="flex gap-1">
            <input
              type="date"
              value={historyDateInput}
              onChange={(e) => setHistoryDateInput(e.target.value)}
              className="w-24 p-2 text-[10px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden"
            />
            <input
              type="number"
              min="0"
              placeholder="Adım"
              value={historyStepsInput}
              onChange={(e) => setHistoryStepsInput(e.target.value)}
              className="flex-1 p-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden font-mono"
            />
            <button
              type="submit"
              className="px-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors flex items-center justify-center"
              title="Geçmişe Ekle"
            >
              <Plus size={14} />
            </button>
          </div>
        </form>

      </div>

      {/* ADIM GEÇMİŞİ LİSTESİ */}
      <div className="space-y-3">
        <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 font-display flex items-center gap-1.5 uppercase tracking-wider">
          <History size={14} className="text-emerald-500" />
          <span>Son Aktivite Geçmişiniz</span>
        </h4>

        {stepHistory.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {stepHistory.map((entry) => {
              const km = ((entry.steps * 0.75) / 1000).toFixed(1);
              const kcal = Math.round(entry.steps * 0.04);
              return (
                <div 
                  key={entry.id}
                  className="p-3 bg-slate-50/50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-850 rounded-xl space-y-1"
                >
                  <span className="block text-[8px] font-bold text-slate-400 font-mono">
                    {entry.date}
                  </span>
                  <span className="block text-sm font-black text-slate-700 dark:text-slate-200">
                    {entry.steps.toLocaleString('tr-TR')} <span className="text-[10px] text-slate-400 font-normal">adım</span>
                  </span>
                  <div className="flex justify-between text-[8px] text-slate-400 font-bold pt-1 border-t border-slate-100 dark:border-slate-800/60">
                    <span>{km} km</span>
                    <span>{kcal} kcal</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl text-center text-xs text-slate-400">
            Kayıtlı adım geçmişi bulunmuyor.
          </div>
        )}
      </div>

    </div>
  );
};
