import React from 'react';
import { 
  Flame, 
  Droplet, 
  Scale, 
  Footprints, 
  TrendingDown, 
  TrendingUp, 
  CheckCircle,
  Plus,
  Compass,
  ChevronRight,
  Info
} from 'lucide-react';
import { UserProfile, DailyLog, WeightHistoryEntry } from '../types';
import { getBMIInfo } from '../utils/calculations';

interface QuickGlanceDashboardProps {
  profile: UserProfile | null;
  dailyLog: DailyLog;
  stepCount: number;
  weightHistory: WeightHistoryEntry[];
  onAddWaterShortcut: (amount: number) => void;
  onOpenProfile: () => void;
}

export const QuickGlanceDashboard: React.FC<QuickGlanceDashboardProps> = ({
  profile,
  dailyLog,
  stepCount,
  weightHistory,
  onAddWaterShortcut,
  onOpenProfile,
}) => {
  // 1. Calories Calculation
  const totalCalorieTarget = profile ? profile.dailyCalorieTarget : 2000;
  
  const caloriesConsumed = Math.round(
    (Object.values(dailyLog.meals) as any[][]).reduce(
      (grandTotal: number, mealList) => 
        grandTotal + mealList.reduce((mealTotal: number, item) => mealTotal + item.calories * item.quantity, 0),
      0
    )
  );

  const caloriesBurnedSteps = Math.round(stepCount * 0.04);
  const netCalories = Math.max(0, caloriesConsumed - caloriesBurnedSteps);
  const caloriesRemaining = Math.max(0, totalCalorieTarget - netCalories);
  const calorieProgressPercent = Math.min(100, Math.round((caloriesConsumed / totalCalorieTarget) * 100));

  // 2. Water Calculation
  const currentWater = dailyLog.waterIntake;
  const waterTarget = profile ? profile.dailyWaterTarget : 2500;
  const waterRemaining = Math.max(0, waterTarget - currentWater);
  const waterProgressPercent = Math.min(100, Math.round((currentWater / waterTarget) * 100));

  // 3. Weight Calculation & Progress
  const currentWeight = profile ? profile.weight : 70;
  const targetWeight = profile ? (profile.targetWeight || profile.weight) : 70;
  const weightDiff = Math.abs(currentWeight - targetWeight);
  const bmiInfo = profile ? getBMIInfo(currentWeight, profile.height) : null;

  // Let's find initial weight to show overall progress
  let startingWeight = currentWeight;
  if (weightHistory && weightHistory.length > 0) {
    const sortedHistory = [...weightHistory].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    startingWeight = sortedHistory[0].weight;
  }
  const overallWeightProgress = startingWeight - currentWeight;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-6">
      
      {/* SECTION HEADER */}
      <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-4">
        <div>
          <h3 className="font-extrabold text-slate-800 dark:text-slate-100 font-display flex items-center gap-2 text-lg">
            <Compass className="text-emerald-500 animate-spin-slow" size={22} />
            <span>Tek Ekranda Durum Özetiniz</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hedefleriniz, hidrasyonunuz, kalori dengeniz ve kilo ilerlemeniz tek bir yerde.
          </p>
        </div>
        
        <button
          onClick={onOpenProfile}
          className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5 cursor-pointer"
        >
          <span>Hedefleri Güncelle</span>
          <ChevronRight size={14} />
        </button>
      </div>

      {/* QUICK GLANCE GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* CARD 1: DAILY CALORIES */}
        <div className="bg-linear-to-br from-amber-500/5 to-orange-500/5 dark:from-amber-500/10 dark:to-orange-500/10 border border-orange-500/10 rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full -mr-8 -mt-8 pointer-events-none" />
          
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="block text-[10px] text-orange-600 dark:text-orange-400 font-black uppercase tracking-wider">GÜNLÜK KALORİ</span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black font-display text-slate-800 dark:text-slate-100">{caloriesRemaining}</span>
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500">kcal kalan</span>
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
              <Flame size={18} className="fill-orange-500/20" />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-[11px] text-slate-400">
              <span className="font-medium">Hedef: {totalCalorieTarget} kcal</span>
              <span className="font-bold text-orange-600 dark:text-orange-400">{caloriesConsumed} kcal alınan</span>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-linear-to-r from-orange-500 to-amber-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${calorieProgressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* CARD 2: WATER AMOUNT */}
        <div className="bg-linear-to-br from-blue-500/5 to-sky-500/5 dark:from-blue-500/10 dark:to-sky-500/10 border border-blue-500/10 rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full -mr-8 -mt-8 pointer-events-none" />
          
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="block text-[10px] text-blue-600 dark:text-blue-400 font-black uppercase tracking-wider">SIVI TÜKETİMİ</span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black font-display text-slate-800 dark:text-slate-100">{currentWater}</span>
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500">/ {waterTarget} ml</span>
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <Droplet size={18} className="fill-blue-500/20" />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex justify-between items-center text-[11px] text-slate-400">
              <span className="font-medium">Kalan: {waterRemaining} ml</span>
              <button
                onClick={() => onAddWaterShortcut(250)}
                className="flex items-center gap-0.5 bg-blue-600 text-white font-bold px-2 py-0.5 rounded-full hover:bg-blue-500 text-[10px] transition-colors"
              >
                <Plus size={10} />
                <span>250ml Ekle</span>
              </button>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-linear-to-r from-blue-500 to-sky-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${waterProgressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* CARD 3: WEIGHT TARGET & PROGRESS */}
        <div className="bg-linear-to-br from-emerald-500/5 to-teal-500/5 dark:from-emerald-500/10 dark:to-teal-500/10 border border-emerald-500/10 rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full -mr-8 -mt-8 pointer-events-none" />
          
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="block text-[10px] text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-wider">KİLO HEDEFİ</span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black font-display text-slate-800 dark:text-slate-100">{currentWeight}</span>
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500">kg (Hedef: {targetWeight} kg)</span>
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Scale size={18} />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex justify-between items-center text-[11px] text-slate-400">
              <span className="font-medium flex items-center gap-1">
                {profile?.goal === 'kilo_ver' ? (
                  <>
                    <TrendingDown size={12} className="text-emerald-500" />
                    <span>Hedefe {weightDiff.toFixed(1)} kg kaldı</span>
                  </>
                ) : profile?.goal === 'kilo_al' ? (
                  <>
                    <TrendingUp size={12} className="text-emerald-500" />
                    <span>Hedefe {weightDiff.toFixed(1)} kg kaldı</span>
                  </>
                ) : (
                  <span>Kilo koruma hedefi</span>
                )}
              </span>
              
              {overallWeightProgress !== 0 && (
                <span className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-black px-1.5 py-0.5 rounded-md">
                  {overallWeightProgress > 0 ? `-${overallWeightProgress.toFixed(1)} kg` : `+${Math.abs(overallWeightProgress).toFixed(1)} kg`}
                </span>
              )}
            </div>
            
            {/* Target alignment progress bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-linear-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
                style={{ 
                  width: `${
                    weightDiff === 0 
                      ? 100 
                      : Math.max(15, Math.min(100, Math.round((1 - (weightDiff / Math.max(10, Math.abs(startingWeight - targetWeight)))) * 100)))
                  }%` 
                }}
              />
            </div>
          </div>
        </div>

        {/* CARD 4: HEALTH SCORE / BMI STATUS */}
        <div className="bg-linear-to-br from-violet-500/5 to-purple-500/5 dark:from-violet-500/10 dark:to-purple-500/10 border border-violet-500/10 rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/5 rounded-full -mr-8 -mt-8 pointer-events-none" />
          
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="block text-[10px] text-violet-600 dark:text-violet-400 font-black uppercase tracking-wider">SAĞLIK DURUMU & ADIM</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black font-display text-slate-800 dark:text-slate-100">{stepCount.toLocaleString('tr-TR')}</span>
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500">adım</span>
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-violet-500/10 text-violet-500 flex items-center justify-center">
              <Footprints size={18} />
            </div>
          </div>

          <div className="mt-4 space-y-1">
            <div className="flex justify-between items-center text-[11px] text-slate-400">
              <span className="font-semibold text-violet-600 dark:text-violet-400 flex items-center gap-1">
                <CheckCircle size={12} />
                <span>BMI: {bmiInfo ? bmiInfo.bmi : 'N/A'}</span>
              </span>
              <span className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                {bmiInfo ? bmiInfo.label : 'Normal'}
              </span>
            </div>
            <p className="text-[9px] text-slate-400 dark:text-slate-500 leading-normal line-clamp-1">
              Vücut Kitle Endeksinize göre sağlıklı kilo aralığındasınız.
            </p>
          </div>
        </div>

      </div>

      {/* QUICK INSIGHT LINE */}
      <div className="flex items-start gap-2 bg-slate-50 dark:bg-slate-950/40 p-3 rounded-2xl border border-slate-100/50 dark:border-slate-800/50 text-xs text-slate-600 dark:text-slate-300">
        <Info size={15} className="text-emerald-500 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Bugünün Analizi:</strong> {caloriesConsumed > totalCalorieTarget ? 'Kalori hedefinizi aştınız. Hafif bir yürüyüşle aktif kalori yakabilirsiniz.' : caloriesRemaining > 500 ? 'Enerjiniz çok iyi! İhtiyacınız olan besinleri ve öğünleri kaydetmeye devam edin.' : 'Hedef kalorinize neredeyse ulaştınız! Günlük dengenizi harika koruyorsunuz.'} 
          {currentWater < waterTarget ? ` Vücudunuzun neme ihtiyacı var, günün kalanında ${waterRemaining} ml daha su içmeye çalışın!` : ' Su tüketim hedefinizi tamamlayarak harika bir hidrasyon sağladınız!'}
        </p>
      </div>

    </div>
  );
};
