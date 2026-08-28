import React, { useState, useEffect } from 'react';
import { 
  GlassWater, Plus, Minus, RotateCcw, Droplets, 
  Bell, Settings, Flame, Scale, Sparkles, Check, 
  Trash2, Calendar, TrendingUp, User, Clock, 
  Award, ShieldAlert, Activity 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  AreaChart, Area, Legend
} from 'recharts';
import { UserProfile, DailyLog } from '../types';

interface WaterTrackerProps {
  currentWater: number; // in ml
  waterTarget: number; // in ml
  onUpdateWater: (amount: number) => void;
  userWeight?: number; // in kg
  userHeight?: number; // in cm
  onUpdateWaterTarget?: (target: number) => void;
  onTriggerNotification?: (title: string, body: string, type: 'water' | 'meal' | 'weight') => void;
  profile?: UserProfile | null;
  onUpdateProfile?: (profile: UserProfile) => void;
  dailyLogs?: Record<string, DailyLog>;
  currentDate?: string;
}

export const WaterTracker: React.FC<WaterTrackerProps> = ({
  currentWater,
  waterTarget,
  onUpdateWater,
  userWeight = 70,
  userHeight = 172,
  onUpdateWaterTarget,
  onTriggerNotification,
  profile,
  onUpdateProfile,
  dailyLogs = {},
  currentDate = new Date().toISOString().split('T')[0],
}) => {
  // Tabs management
  const [activeTab, setActiveTab] = useState<'tracker' | 'charts' | 'profile' | 'notifications'>('tracker');
  
  // Custom Addition States
  const [customAmount, setCustomAmount] = useState<string>('300');
  const [customTarget, setCustomTarget] = useState<string>(waterTarget.toString());
  
  // Inline Profile Edit States
  const [profileAge, setProfileAge] = useState<number>(profile?.age || 28);
  const [profileHeight, setProfileHeight] = useState<number>(profile?.height || 172);
  const [profileWeight, setProfileWeight] = useState<number>(profile?.weight || 70);
  const [profileGender, setProfileGender] = useState<'erkek' | 'kadın'>(profile?.gender || 'erkek');

  // Custom Notification Hours States
  const [notificationTimes, setNotificationTimes] = useState<string[]>(['09:00', '12:00', '15:00', '18:00', '21:00']);
  const [newTimeInput, setNewTimeInput] = useState<string>('10:00');
  const [lastTriggeredTime, setLastTriggeredTime] = useState<string>('');

  // Recharts Chart Range (7 or 30 days)
  const [chartRange, setChartRange] = useState<7 | 30>(7);

  // Sync state with profile updates
  useEffect(() => {
    if (profile) {
      setProfileAge(profile.age);
      setProfileHeight(profile.height);
      setProfileWeight(profile.weight);
      setProfileGender(profile.gender);
    }
  }, [profile]);

  // Sync custom target state when waterTarget changes
  useEffect(() => {
    setCustomTarget(waterTarget.toString());
  }, [waterTarget]);

  // Load custom notification times from local storage on mount
  useEffect(() => {
    const key = profile ? `fittakip_water_hours_user` : 'fittakip_water_hours_guest';
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        setNotificationTimes(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse water notification hours', e);
      }
    }
  }, [profile]);

  // Real-time custom hours background check
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      
      if (notificationTimes.includes(timeStr) && lastTriggeredTime !== timeStr) {
        setLastTriggeredTime(timeStr);
        if (onTriggerNotification) {
          onTriggerNotification(
            'Su İçme Zamanı! 💧',
            `Özel saat hatırlatıcınız geldi (${timeStr}). Vücudunu susuz bırakma, sağlıklı bir bardak su iç!`,
            'water'
          );
        }
      }
    }, 15000); // check every 15 seconds

    return () => clearInterval(timer);
  }, [notificationTimes, lastTriggeredTime, onTriggerNotification]);

  // Calculate Streak of target completion (consecutive days)
  const calculateStreak = (): number => {
    if (!dailyLogs || Object.keys(dailyLogs).length === 0) return 0;
    
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];
      
      const log = dailyLogs[dateStr];
      const target = profile?.dailyWaterTarget || waterTarget || 2500;
      
      if (log && log.waterIntake >= target) {
        streak++;
      } else {
        // If it's today and not completed yet, don't break the streak immediately if yesterday was met
        if (i === 0) {
          continue;
        }
        break;
      }
    }
    return streak;
  };

  const streakCount = calculateStreak();

  // Recommended water intake (35ml per kg of body weight)
  const recommendedWater = Math.round(userWeight * 35);

  const percentage = Math.min(100, Math.round((currentWater / waterTarget) * 100));
  const remaining = Math.max(0, waterTarget - currentWater);

  const handleQuickAdd = (amount: number) => {
    onUpdateWater(Math.max(0, currentWater + amount));
  };

  const handleCustomAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(customAmount);
    if (!isNaN(amount) && amount > 0) {
      onUpdateWater(currentWater + amount);
      setCustomAmount('');
      if (onTriggerNotification) {
        onTriggerNotification('Su Eklendi! 💧', `${amount} ml su başarıyla kaydedildi.`, 'water');
      }
    }
  };

  const handleTargetChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseInt(customTarget);
    if (!isNaN(target) && target >= 500 && target <= 10000) {
      if (onUpdateWaterTarget) {
        onUpdateWaterTarget(target);
      }
    }
  };

  const handleQuickTargetAdjust = (amount: number) => {
    const nextTarget = Math.max(500, Math.min(10000, waterTarget + amount));
    if (onUpdateWaterTarget) {
      onUpdateWaterTarget(nextTarget);
    }
  };

  const applyRecommendedAsTarget = () => {
    if (onUpdateWaterTarget) {
      onUpdateWaterTarget(recommendedWater);
      if (onTriggerNotification) {
        onTriggerNotification(
          'Önerilen Hedef Uygulandı',
          `Boyunuz (${userHeight} cm) ve kilonuza (${userWeight} kg) göre hesaplanan ${recommendedWater} ml su hedefi uygulandı.`,
          'water'
        );
      }
    }
  };

  const handleReset = () => {
    if (confirm('Bugünkü su tüketimini sıfırlamak istediğinize emin misiniz?')) {
      onUpdateWater(0);
    }
  };

  // Profile Form Direct Save Handler
  const handleInlineProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateProfile) {
      // Standard formulas for BMR and water
      const bmr = profileGender === 'erkek'
        ? (10 * profileWeight) + (6.25 * profileHeight) - (5 * profileAge) + 5
        : (10 * profileWeight) + (6.25 * profileHeight) - (5 * profileAge) - 161;
      
      const tdee = Math.round(bmr * 1.4); // Standard average activity factor
      const defaultWater = Math.round((profileWeight * 35) / 100) * 100;
      
      const updatedProfile: UserProfile = {
        age: profileAge,
        height: profileHeight,
        weight: profileWeight,
        gender: profileGender,
        activityLevel: profile?.activityLevel || 'orta',
        goal: profile?.goal || 'kilo_koru',
        bmr: Math.round(bmr),
        tdee,
        dailyCalorieTarget: profile?.dailyCalorieTarget || Math.round(tdee),
        dailyWaterTarget: Math.max(2000, defaultWater),
        targetWeight: profile?.targetWeight || profileWeight
      };

      onUpdateProfile(updatedProfile);
      
      if (onTriggerNotification) {
        onTriggerNotification(
          'Profil Kaydedildi 👤',
          `Boy: ${profileHeight} cm, Kilo: ${profileWeight} kg, Yaş: ${profileAge} bilgileri güncellendi. Su hedefi ${Math.max(2000, defaultWater)} ml olarak güncellendi.`,
          'water'
        );
      }
    }
  };

  // Add notification hour helper
  const handleAddNotificationTime = () => {
    if (!newTimeInput || notificationTimes.includes(newTimeInput)) return;
    const updated = [...notificationTimes, newTimeInput].sort();
    setNotificationTimes(updated);
    
    const key = profile ? `fittakip_water_hours_user` : 'fittakip_water_hours_guest';
    localStorage.setItem(key, JSON.stringify(updated));

    if (onTriggerNotification) {
      onTriggerNotification(
        'Yeni Saat Eklendi ⏰',
        `Her gün saat ${newTimeInput} için su içme hatırlatıcısı eklendi.`,
        'water'
      );
    }
  };

  // Delete notification hour helper
  const handleRemoveNotificationTime = (timeToRemove: string) => {
    const updated = notificationTimes.filter(t => t !== timeToRemove);
    setNotificationTimes(updated);
    
    const key = profile ? `fittakip_water_hours_user` : 'fittakip_water_hours_guest';
    localStorage.setItem(key, JSON.stringify(updated));

    if (onTriggerNotification) {
      onTriggerNotification(
        'Hatırlatıcı Kaldırıldı 🗑️',
        `Saat ${timeToRemove} hatırlatıcısı silindi.`,
        'water'
      );
    }
  };

  // Generate beautiful Recharts data for analytics
  const getChartData = (daysCount: number) => {
    const data = [];
    const today = new Date();
    
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      const log = dailyLogs[dateStr];
      const intake = log ? log.waterIntake : 0;
      const target = profile?.dailyWaterTarget || waterTarget || 2500;
      
      let label = '';
      if (daysCount === 7) {
        const daysOfWeek = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
        label = daysOfWeek[d.getDay()];
      } else {
        label = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
      }
      
      data.push({
        dateStr,
        label,
        'İçilen': intake,
        'Hedef': target,
      });
    }
    return data;
  };

  const chartData = getChartData(chartRange);

  // Status message for hydration circle
  let statusMessage = 'Güne su içerek başla! 💧';
  let statusColor = 'text-blue-500';
  if (percentage >= 100) {
    statusMessage = 'Harika! Günlük su hedefine ulaştın! 🎉';
    statusColor = 'text-emerald-500';
  } else if (percentage >= 75) {
    statusMessage = 'Çok iyi gidiyorsun, neredeyse bitti! 🌟';
    statusColor = 'text-teal-500';
  } else if (percentage >= 40) {
    statusMessage = 'Yarı yola yaklaştın, içmeye devam et! 👍';
    statusColor = 'text-blue-500';
  } else if (percentage > 0) {
    statusMessage = 'Güzel bir başlangıç! Suyu ihmal etme. 💧';
    statusColor = 'text-sky-500';
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs relative overflow-hidden flex flex-col justify-between h-full">
      {/* Background soft glow decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-400/5 dark:bg-blue-400/10 rounded-full blur-2xl pointer-events-none" />

      {/* Title, Top controls, & Streak Badge */}
      <div className="mb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-500 dark:text-blue-400">
              <GlassWater size={20} id="water-tracker-icon" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 font-display">Gelişmiş Su Takibi</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Günlük hidrasyon ve analizleriniz</p>
            </div>
          </div>
          
          {/* STREAK COUNTER DISPLAY */}
          <div className="flex items-center gap-1.5 self-start sm:self-center">
            {streakCount > 0 ? (
              <div className="flex items-center gap-1 px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-full border border-amber-500/20 text-xs font-bold animate-pulse">
                <Flame size={14} className="fill-amber-500 text-amber-500" />
                <span>{streakCount} Günlük Seri 🔥</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full text-xs font-medium">
                <Award size={13} />
                <span>Seri Başlat! ✨</span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex bg-slate-100 dark:bg-slate-800/60 p-1 rounded-2xl mb-5 border border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('tracker')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1 ${
              activeTab === 'tracker'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/40 dark:border-slate-800/40'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <GlassWater size={13} /> Takip
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('charts')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1 ${
              activeTab === 'charts'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/40 dark:border-slate-800/40'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <TrendingUp size={13} /> Grafikler
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1 ${
              activeTab === 'profile'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/40 dark:border-slate-800/40'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <User size={13} /> Profilim
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('notifications')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1 ${
              activeTab === 'notifications'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs border border-slate-200/40 dark:border-slate-800/40'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <Clock size={13} /> Saatler
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: SU TAKIBI (The classic water tracker interface) */}
      {/* ======================================================== */}
      {activeTab === 'tracker' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="flex justify-end -mt-3 mb-1">
            {currentWater > 0 && (
              <button
                type="button"
                onClick={handleReset}
                title="Bugünkü tüketimi sıfırla"
                className="flex items-center gap-1 text-[10px] font-bold text-red-500/80 hover:text-red-500 px-2.5 py-1 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw size={11} /> Sıfırla
              </button>
            )}
          </div>

          {/* Big Circular Progress */}
          <div className="flex flex-col items-center my-4">
            <div className="flex items-center gap-4">
              {/* Direct Decrement Button */}
              <button
                type="button"
                onClick={() => handleQuickAdd(-100)}
                disabled={currentWater === 0}
                className="p-2.5 rounded-full border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 disabled:opacity-30 transition-all cursor-pointer shadow-xs disabled:pointer-events-none"
                title="100ml Azalt"
              >
                <Minus size={16} />
              </button>

              <div className="relative w-36 h-36 flex items-center justify-center">
                {/* Outer Circle track */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="64"
                    className="stroke-slate-100 dark:stroke-slate-800"
                    strokeWidth="10"
                    fill="transparent"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="64"
                    className="stroke-blue-500 dark:stroke-blue-400 transition-all duration-500 ease-out"
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray={402}
                    strokeDashoffset={402 - (402 * percentage) / 100}
                    strokeLinecap="round"
                  />
                </svg>

                {/* Inner Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Droplets className="text-blue-400 dark:text-blue-300 animate-bounce mb-1" size={24} />
                  <span className="text-2xl font-black text-slate-800 dark:text-slate-100 font-mono">
                    {currentWater}
                  </span>
                  <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                    / {waterTarget} ml
                  </span>
                </div>
              </div>

              {/* Direct Increment Button */}
              <button
                type="button"
                onClick={() => handleQuickAdd(100)}
                className="p-2.5 rounded-full border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all cursor-pointer shadow-xs"
                title="100ml Ekle"
              >
                <Plus size={16} />
              </button>
            </div>

            <div className="text-center mt-3">
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Mevcut Durum</p>
              <p className={`text-sm font-bold ${statusColor}`}>{statusMessage}</p>
            </div>
          </div>

          {/* Progress Bar & Details */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-100/50 dark:border-slate-800/50 space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-slate-500 dark:text-slate-400">Günlük İlerleme:</span>
              <span className="text-blue-600 dark:text-blue-400 font-mono">%{percentage}</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500 rounded-full transition-all duration-500"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-[11px] pt-1 font-medium">
              <span className="text-slate-500 dark:text-slate-400">Kalan Hedef:</span>
              <span className={`font-bold font-mono ${remaining === 0 ? 'text-emerald-500' : 'text-blue-600 dark:text-blue-400'}`}>
                {remaining === 0 ? 'Hedefe Ulaşıldı! 🎉' : `${remaining} ml`}
              </span>
            </div>
          </div>

          {/* Quick Vessels Actions Grid */}
          <div className="grid grid-cols-3 gap-2">
            {/* Cup 200ml */}
            <div className="flex flex-col border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50/50 dark:bg-slate-950/20">
              <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 text-center pt-1.5">Bardak</span>
              <span className="text-[9px] text-slate-400 font-mono text-center pb-1">200 ml</span>
              <div className="grid grid-cols-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleQuickAdd(-200)}
                  disabled={currentWater === 0}
                  className="flex items-center justify-center py-2 hover:bg-red-50/30 dark:hover:bg-red-950/20 text-red-500 dark:text-red-400 border-r border-slate-100 dark:border-slate-800 transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                  title="200ml Azalt"
                >
                  <Minus size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickAdd(200)}
                  className="flex items-center justify-center py-2 hover:bg-blue-50/30 dark:hover:bg-blue-950/20 text-blue-500 dark:text-blue-400 transition-all cursor-pointer"
                  title="200ml Ekle"
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>

            {/* Small Bottle 330ml */}
            <div className="flex flex-col border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50/50 dark:bg-slate-950/20">
              <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 text-center pt-1.5">Küçük Şişe</span>
              <span className="text-[9px] text-slate-400 font-mono text-center pb-1">330 ml</span>
              <div className="grid grid-cols-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleQuickAdd(-330)}
                  disabled={currentWater === 0}
                  className="flex items-center justify-center py-2 hover:bg-red-50/30 dark:hover:bg-red-950/20 text-red-500 dark:text-red-400 border-r border-slate-100 dark:border-slate-800 transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                  title="330ml Azalt"
                >
                  <Minus size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickAdd(330)}
                  className="flex items-center justify-center py-2 hover:bg-blue-50/30 dark:hover:bg-blue-950/20 text-blue-500 dark:text-blue-400 transition-all cursor-pointer"
                  title="330ml Ekle"
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>

            {/* Large Bottle 500ml */}
            <div className="flex flex-col border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50/50 dark:bg-slate-950/20">
              <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 text-center pt-1.5">Büyük Şişe</span>
              <span className="text-[9px] text-slate-400 font-mono text-center pb-1">500 ml</span>
              <div className="grid grid-cols-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleQuickAdd(-500)}
                  disabled={currentWater === 0}
                  className="flex items-center justify-center py-2 hover:bg-red-50/30 dark:hover:bg-red-950/20 text-red-500 dark:text-red-400 border-r border-slate-100 dark:border-slate-800 transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                  title="500ml Azalt"
                >
                  <Minus size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickAdd(500)}
                  className="flex items-center justify-center py-2 hover:bg-blue-50/30 dark:hover:bg-blue-950/20 text-blue-500 dark:text-blue-400 transition-all cursor-pointer"
                  title="500ml Ekle"
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>
          </div>

          {/* Custom Add Water Form */}
          <form onSubmit={handleCustomAdd} className="flex gap-2">
            <div className="relative flex-1">
              <input
                id="water-input-custom"
                type="number"
                min="10"
                max="3000"
                placeholder="Örn: 250"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-full pl-3 pr-8 py-2 border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl text-xs focus:border-blue-500 focus:outline-hidden font-mono text-slate-800 dark:text-slate-100"
              />
              <span className="absolute right-3 top-2 text-[10px] font-bold text-slate-400">ml</span>
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl flex items-center justify-center gap-1 text-xs font-bold transition-all shadow-xs"
            >
              <Plus size={14} /> Ekle
            </button>
          </form>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: ANALITIK GRAPHIQLER (Weekly & Monthly Water Charts) */}
      {/* ======================================================== */}
      {activeTab === 'charts' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Su Tüketim Raporu</h4>
            
            {/* Chart range toggle pills */}
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg text-[10px] font-bold border border-slate-200/50 dark:border-slate-700/50">
              <button
                type="button"
                onClick={() => setChartRange(7)}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  chartRange === 7 
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs' 
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                Haftalık
              </button>
              <button
                type="button"
                onClick={() => setChartRange(30)}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  chartRange === 30 
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs' 
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                Aylık
              </button>
            </div>
          </div>

          {/* Recharts Chart Container */}
          <div className="p-2 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-100 dark:border-slate-800/80">
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                  <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(30, 41, 59, 0.95)', 
                      borderRadius: '12px', 
                      border: '1px solid #334155', 
                      color: '#f8fafc',
                      fontSize: '11px',
                      padding: '8px'
                    }}
                    itemStyle={{ color: '#38bdf8' }}
                  />
                  <Bar dataKey="İçilen" fill="#3b82f6" radius={[4, 4, 0, 0]} name="İçilen (ml)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Previous Days List (Kullanıcılar önceki günlerde içtikleri su miktarını görebilsin) */}
          <div className="space-y-2">
            <h5 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Calendar size={12} /> Önceki Günlerin Kayıtları
            </h5>
            
            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
              {chartData.slice().reverse().map((day) => {
                const isCompleted = day['İçilen'] >= day['Hedef'];
                const pct = Math.min(100, Math.round((day['İçilen'] / day['Hedef']) * 100));
                
                return (
                  <div 
                    key={day.dateStr} 
                    className="flex justify-between items-center p-2.5 rounded-xl bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-850 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        {day.dateStr === currentDate ? 'Bugün (Seçili Gün)' : day.label}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono font-medium">{day.dateStr}</span>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-mono font-bold text-slate-800 dark:text-slate-200">
                          {day['İçilen']} ml
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Hedef: {day['Hedef']} ml ({pct}%)
                        </p>
                      </div>
                      
                      {isCompleted ? (
                        <div className="w-5 h-5 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-xs animate-scale-up" title="Hedefe Ulaşıldı!">
                          <Check size={11} strokeWidth={3} />
                        </div>
                      ) : (
                        <div className="w-5 h-5 border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-center text-[10px] font-mono font-bold text-slate-400">
                          {pct > 0 ? `${pct}%` : '—'}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: PROFIL BILGILERI (Height, Weight, Age Custom Settings) */}
      {/* ======================================================== */}
      {activeTab === 'profile' && (
        <form onSubmit={handleInlineProfileSubmit} className="space-y-4 animate-in fade-in duration-200">
          <div className="p-3 bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/10 rounded-2xl flex items-start gap-2.5">
            <Sparkles size={16} className="text-blue-500 mt-0.5 flex-shrink-0" />
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Boy, kilo ve yaş bilgilerinizi güncelleyerek günlük su hedefinizi (vücut kütlesi başına 35ml) otomatik olarak yeniden hesaplayabilirsiniz.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Boy (Height) */}
            <div>
              <label htmlFor="water-profile-height" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Boy (cm)</label>
              <input
                id="water-profile-height"
                type="number"
                min="50"
                max="250"
                required
                value={profileHeight}
                onChange={(e) => setProfileHeight(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 focus:border-blue-500 focus:outline-hidden font-mono transition-all"
              />
            </div>

            {/* Kilo (Weight) */}
            <div>
              <label htmlFor="water-profile-weight" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Kilo (kg)</label>
              <input
                id="water-profile-weight"
                type="number"
                step="0.1"
                min="20"
                max="300"
                required
                value={profileWeight}
                onChange={(e) => setProfileWeight(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 focus:border-blue-500 focus:outline-hidden font-mono transition-all"
              />
            </div>

            {/* Yaş (Age) */}
            <div>
              <label htmlFor="water-profile-age" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Yaş (Yıl)</label>
              <input
                id="water-profile-age"
                type="number"
                min="1"
                max="120"
                required
                value={profileAge}
                onChange={(e) => setProfileAge(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 focus:border-blue-500 focus:outline-hidden font-mono transition-all"
              />
            </div>

            {/* Cinsiyet (Gender) */}
            <div>
              <span className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Cinsiyet</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setProfileGender('kadın')}
                  className={`py-2 px-1 rounded-xl border text-xs font-bold text-center transition-all ${
                    profileGender === 'kadın'
                      ? 'border-blue-500 bg-blue-500/5 text-blue-600 dark:text-blue-400'
                      : 'border-slate-200 dark:border-slate-800 text-slate-500'
                  }`}
                >
                  Kadın
                </button>
                <button
                  type="button"
                  onClick={() => setProfileGender('erkek')}
                  className={`py-2 px-1 rounded-xl border text-xs font-bold text-center transition-all ${
                    profileGender === 'erkek'
                      ? 'border-blue-500 bg-blue-500/5 text-blue-600 dark:text-blue-400'
                      : 'border-slate-200 dark:border-slate-800 text-slate-500'
                  }`}
                >
                  Erkek
                </button>
              </div>
            </div>
          </div>

          {/* Quick Target Overrides inside profile tab */}
          <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-slate-850 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-400">Hesaplanan Öneri:</span>
              <span className="font-black font-mono text-blue-600 dark:text-blue-400">{Math.round(profileWeight * 35)} ml</span>
            </div>
            
            <div className="flex items-center gap-2 pt-1 border-t border-slate-200/50 dark:border-slate-800/50">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Özel Hedef (ml)</span>
              <div className="flex-1 flex gap-1">
                <input
                  type="number"
                  min="500"
                  max="10000"
                  value={customTarget}
                  onChange={(e) => setCustomTarget(e.target.value)}
                  className="w-24 text-center px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold font-mono focus:outline-hidden text-slate-800 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={handleTargetChangeSubmit}
                  className="px-2.5 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                >
                  Değiştir
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
          >
            <Check size={14} /> Profil Değişikliklerini Kaydet
          </button>
        </form>
      )}

      {/* ======================================================== */}
      {/* TAB 4: HATIRLATICILAR (Custom notification times list) */}
      {/* ======================================================== */}
      {activeTab === 'notifications' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="p-3 bg-purple-500/5 dark:bg-purple-500/10 border border-purple-500/10 rounded-2xl flex items-start gap-2.5">
            <Clock size={16} className="text-purple-500 mt-0.5 flex-shrink-0" />
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Günün hangi saatlerinde hatırlatıcı bildirimi almak istediğinizi kendiniz seçebilirsiniz. Seçtiğiniz saatlerde size özel sesli ve görsel hatırlatma gönderilecektir.
            </p>
          </div>

          {/* Add custom reminder hour form */}
          <div className="flex gap-2 items-end bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="flex-1">
              <label htmlFor="input-new-time" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Yeni Saat Ekle</label>
              <input
                id="input-new-time"
                type="time"
                value={newTimeInput}
                onChange={(e) => setNewTimeInput(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 focus:border-purple-500 focus:outline-hidden font-mono"
              />
            </div>
            <button
              type="button"
              onClick={handleAddNotificationTime}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs h-[34px]"
            >
              <Plus size={14} /> Saat Ekle
            </button>
          </div>

          {/* List of active custom hours */}
          <div className="space-y-2">
            <h5 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Bell size={12} className="text-purple-500" /> Aktif Bildirim Saatleri
            </h5>

            {notificationTimes.length === 0 ? (
              <div className="text-center py-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-400">
                Hiç hatırlatıcı saati eklenmemiş. Lütfen yukarıdan bir saat ekleyin.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                {notificationTimes.map((time) => (
                  <div 
                    key={time} 
                    className="flex justify-between items-center p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 hover:border-purple-500/20 transition-all group"
                  >
                    <div className="flex items-center gap-2 text-xs font-mono font-black text-slate-700 dark:text-slate-200">
                      <Clock size={12} className="text-purple-500" />
                      <span>{time}</span>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => handleRemoveNotificationTime(time)}
                      className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/5 dark:hover:bg-red-500/10 transition-colors"
                      title="Hatırlatıcıyı Sil"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
