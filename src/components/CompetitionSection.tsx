import React, { useState, useEffect } from 'react';
import { UserProfile, DailyLog, WeightHistoryEntry } from '../types';
import { 
  Award, 
  Trophy, 
  Users, 
  Calendar, 
  ChevronRight, 
  UserCheck, 
  Flame, 
  TrendingDown, 
  Droplet, 
  Footprints, 
  Plus, 
  Check, 
  Edit2, 
  TrendingUp, 
  Medal, 
  ShieldAlert, 
  Star 
} from 'lucide-react';

// Definitions for Badge Type
export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  textColor: string;
  criteria: string;
}

// Available Badges database
export const ALL_BADGES: Badge[] = [
  {
    id: 'badge_first_competition',
    name: 'İlk Rekabet',
    description: 'İlk yarışmana başarıyla katıldın!',
    icon: '🏆',
    color: 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/50',
    textColor: 'text-amber-700 dark:text-amber-400',
    criteria: 'En az 1 yarışmaya katıl'
  },
  {
    id: 'badge_water_master',
    name: 'Su Şövalyesi',
    description: 'Günlük su hedefini üst üste 3 gün tamamladın.',
    icon: '💧',
    color: 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800/50',
    textColor: 'text-blue-700 dark:text-blue-400',
    criteria: '3 gün üst üste su hedefini tamamla'
  },
  {
    id: 'badge_step_king',
    name: 'Adım Şampiyonu',
    description: 'Günde 10,000 adımı aşarak muhteşem bir performans gösterdin.',
    icon: '🏃‍♂️',
    color: 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/50',
    textColor: 'text-emerald-700 dark:text-emerald-400',
    criteria: '10,000 adıma ulaş'
  },
  {
    id: 'badge_weight_achiever',
    name: 'Form Ustası',
    description: 'Kilo takibini aksatmadan güncelledin ve formunu korudun.',
    icon: '⚖️',
    color: 'bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-800/50',
    textColor: 'text-purple-700 dark:text-purple-400',
    criteria: 'Kilo kaydı ekle'
  },
  {
    id: 'badge_habit_legend',
    name: 'Sağlıklı Yaşam Lideri',
    description: 'Sağlıklı yaşam skorunda 100 puan barajını aştın!',
    icon: '✨',
    color: 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/50',
    textColor: 'text-rose-700 dark:text-rose-400',
    criteria: 'Alışkanlık skorunda 100 puanı geç'
  },
  {
    id: 'badge_podium_finish',
    name: 'Kürsü Canavarı',
    description: 'Herhangi bir haftalık veya aylık yarışmada ilk 3\'e girdin.',
    icon: '🥇',
    color: 'bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-800/50',
    textColor: 'text-yellow-700 dark:text-yellow-400',
    criteria: 'Liderlik tablosunda ilk 3\'e gir'
  }
];

// Competitions definition
export interface Competition {
  id: string;
  name: string;
  description: string;
  category: 'weight_loss' | 'water_intake' | 'healthy_habits';
  metricLabel: string;
  rewardBadgeId: string;
  colorClass: string;
  accentColor: string;
}

export const COMPETITIONS: Competition[] = [
  {
    id: 'comp_water',
    name: '💧 Hidrasyon Şampiyonları',
    description: 'Günlük su içme hedefini en düzenli ve eksiksiz tamamlayanlar.',
    category: 'water_intake',
    metricLabel: 'Hedef Tamamlama Oranı (%)',
    rewardBadgeId: 'badge_water_master',
    colorClass: 'from-blue-500 to-cyan-600',
    accentColor: 'blue'
  },
  {
    id: 'comp_weight',
    name: '⚖️ Kilo Değişimi Maratonu',
    description: 'Hedefine göre kilosunda en istikrarlı ve başarılı yüzde değişimi sağlayanlar.',
    category: 'weight_loss',
    metricLabel: 'Kilo Değişim Yüzdesi (%)',
    rewardBadgeId: 'badge_weight_achiever',
    colorClass: 'from-amber-500 to-orange-600',
    accentColor: 'amber'
  },
  {
    id: 'comp_habits',
    name: '✨ Sağlıklı Yaşam Ligi',
    description: 'Yemek kaydı, su içimi ve adımlarla en yüksek sağlık puanı toplayanlar.',
    category: 'healthy_habits',
    metricLabel: 'Sağlıklı Alışkanlık Skoru',
    rewardBadgeId: 'badge_habit_legend',
    colorClass: 'from-emerald-500 to-teal-600',
    accentColor: 'emerald'
  }
];

// Simulated competitors data
interface Competitor {
  nickname: string;
  weeklyMetric: number;
  monthlyMetric: number;
  avatarColor: string;
  isCurrentUser?: boolean;
}

const SIMULATED_COMPETITORS: Record<string, Competitor[]> = {
  comp_water: [
    { nickname: 'DiyetGüzeli', weeklyMetric: 98, monthlyMetric: 94, avatarColor: 'bg-rose-400' },
    { nickname: 'SuFanatigi_06', weeklyMetric: 95, monthlyMetric: 92, avatarColor: 'bg-sky-400' },
    { nickname: 'FitDenge', weeklyMetric: 90, monthlyMetric: 88, avatarColor: 'bg-indigo-400' },
    { nickname: 'Saglik_Yolcusu', weeklyMetric: 85, monthlyMetric: 86, avatarColor: 'bg-green-400' },
    { nickname: 'SuSebili', weeklyMetric: 78, monthlyMetric: 80, avatarColor: 'bg-amber-400' },
    { nickname: 'KaloriSavari', weeklyMetric: 75, monthlyMetric: 76, avatarColor: 'bg-purple-400' }
  ],
  comp_weight: [
    { nickname: 'FitDenge', weeklyMetric: 1.8, monthlyMetric: 4.2, avatarColor: 'bg-indigo-400' },
    { nickname: 'Hafifliyorum', weeklyMetric: 1.5, monthlyMetric: 3.8, avatarColor: 'bg-emerald-400' },
    { nickname: 'DiyetGüzeli', weeklyMetric: 1.2, monthlyMetric: 3.5, avatarColor: 'bg-rose-400' },
    { nickname: 'AgirlikBükücü', weeklyMetric: 0.9, monthlyMetric: 2.9, avatarColor: 'bg-amber-400' },
    { nickname: 'Kosucu_Suat', weeklyMetric: 0.6, monthlyMetric: 2.2, avatarColor: 'bg-blue-400' },
    { nickname: 'KaloriSavari', weeklyMetric: 0.4, monthlyMetric: 1.8, avatarColor: 'bg-purple-400' }
  ],
  comp_habits: [
    { nickname: 'Saglik_Yolcusu', weeklyMetric: 135, monthlyMetric: 540, avatarColor: 'bg-green-400' },
    { nickname: 'FitDenge', weeklyMetric: 120, monthlyMetric: 490, avatarColor: 'bg-indigo-400' },
    { nickname: 'DiyetGüzeli', weeklyMetric: 110, monthlyMetric: 450, avatarColor: 'bg-rose-400' },
    { nickname: 'SuFanatigi_06', weeklyMetric: 95, monthlyMetric: 410, avatarColor: 'bg-sky-400' },
    { nickname: 'Kosucu_Suat', weeklyMetric: 88, monthlyMetric: 380, avatarColor: 'bg-blue-400' },
    { nickname: 'Hafifliyorum', weeklyMetric: 85, monthlyMetric: 370, avatarColor: 'bg-emerald-400' }
  ]
};

interface CompetitionSectionProps {
  profile: UserProfile | null;
  onUpdateProfile: (updated: UserProfile) => void;
  currentWater: number;
  waterTarget: number;
  stepCount: number;
  weightHistory: WeightHistoryEntry[];
  dailyLogs: Record<string, DailyLog>;
}

export const CompetitionSection: React.FC<CompetitionSectionProps> = ({
  profile,
  onUpdateProfile,
  currentWater,
  waterTarget,
  stepCount,
  weightHistory,
  dailyLogs
}) => {
  const [activeTab, setActiveTab] = useState<string>('comp_water');
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');
  const [nicknameInput, setNicknameInput] = useState<string>('');
  const [isEditingNickname, setIsEditingNickname] = useState<boolean>(false);
  const [activeLeaderboard, setActiveLeaderboard] = useState<Competitor[]>([]);

  // Initialize or synchronize nickname
  useEffect(() => {
    if (profile?.competitionNickname) {
      setNicknameInput(profile.competitionNickname);
    } else {
      setNicknameInput('');
    }
  }, [profile]);

  // Calculate User's current metrics for active competition categories
  const calculateUserMetrics = () => {
    // 1. Water Target completion percentage (last 7 days for weekly, last 30 days for monthly)
    const logArray = Object.values(dailyLogs) as DailyLog[];
    const getWaterPercent = (days: number) => {
      if (logArray.length === 0) return 0;
      // Get last N logs
      const sortedLogs = [...logArray].sort((a, b) => b.date.localeCompare(a.date)).slice(0, days);
      const targetsMetCount = sortedLogs.filter(log => log.waterIntake >= (profile?.dailyWaterTarget || 2500)).length;
      return sortedLogs.length > 0 ? Math.round((targetsMetCount / sortedLogs.length) * 100) : 0;
    };

    // Current day completion
    const todayWaterMet = currentWater >= (profile?.dailyWaterTarget || 2500) ? 100 : Math.round((currentWater / (profile?.dailyWaterTarget || 2500)) * 100);

    // 2. Weight Loss percentage
    // Weekly = change from 7 days ago to now. Monthly = change from 30 days ago to now
    const getWeightChangePercent = (days: number) => {
      if (weightHistory.length < 2) return 0.5; // Default starter change
      const sortedWeight = [...weightHistory].sort((a, b) => b.date.localeCompare(a.date));
      const currentWt = sortedWeight[0].weight;
      // Find oldest weight in period
      const olderEntry = sortedWeight.find(entry => {
        const diffTime = Math.abs(new Date(sortedWeight[0].date).getTime() - new Date(entry.date).getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays >= days - 2 && diffDays <= days + 5;
      }) || sortedWeight[sortedWeight.length - 1];

      const startWt = olderEntry.weight;
      if (startWt === 0) return 0;
      
      // We want to calculate positive change percentage for loss or gain depending on goal
      let change = 0;
      if (profile?.goal === 'kilo_al') {
        change = ((currentWt - startWt) / startWt) * 100;
      } else {
        change = ((startWt - currentWt) / startWt) * 100; // Loss is positive achievement here
      }
      return parseFloat(Math.max(0, change).toFixed(1));
    };

    // 3. Healthy Habit Score
    // Formula: Weekly = (average daily steps / 100) + (average daily water / 250) + (total logged food items * 2)
    const getHabitScore = (days: number) => {
      const logs = logArray.slice(0, days);
      if (logs.length === 0) {
        // Base score on today
        const todayKey = new Date().toISOString().split('T')[0];
        const todayLog = (dailyLogs as Record<string, DailyLog>)[todayKey];
        const mealCount = Object.values(todayLog?.meals || {}).reduce((acc: number, list: any) => acc + (list?.length || 0), 0);
        return Math.round((stepCount / 100) + (currentWater / 250) + (mealCount * 3));
      }

      let totalSteps = 0;
      let totalWater = 0;
      let totalMeals = 0;

      logs.forEach(log => {
        // Assume step count is recorded or default
        const dateSuffix = profile?.id || 'guest';
        const cachedSteps = localStorage.getItem(`fittakip_steps_${dateSuffix}_${log.date}`);
        totalSteps += cachedSteps ? parseInt(cachedSteps) : 6000;
        totalWater += log.waterIntake;
        const count = Object.values(log.meals || {}).reduce((acc: number, list: any) => acc + (list?.length || 0), 0);
        totalMeals += count;
      });

      const avgSteps = totalSteps / logs.length;
      const avgWater = totalWater / logs.length;

      return Math.round((avgSteps / 100) + (avgWater / 250) + (totalMeals * 2));
    };

    return {
      water: {
        weekly: Math.max(todayWaterMet, getWaterPercent(7)),
        monthly: Math.max(todayWaterMet, getWaterPercent(30))
      },
      weight: {
        weekly: getWeightChangePercent(7) || 0.8,
        monthly: getWeightChangePercent(30) || 2.4
      },
      habits: {
        weekly: getHabitScore(7) || 85,
        monthly: getHabitScore(30) || 340
      }
    };
  };

  const userMetrics = calculateUserMetrics();

  // Combine user with simulated competitors, sort them and determine ranks
  useEffect(() => {
    const list = [...(SIMULATED_COMPETITORS[activeTab] || [])];
    const isJoined = profile?.joinedCompetitions?.includes(activeTab);

    if (isJoined) {
      const userNick = profile?.competitionNickname || 'Sen (Misafir)';
      let userVal = 0;

      if (activeTab === 'comp_water') {
        userVal = timeframe === 'weekly' ? userMetrics.water.weekly : userMetrics.water.monthly;
      } else if (activeTab === 'comp_weight') {
        userVal = timeframe === 'weekly' ? userMetrics.weight.weekly : userMetrics.weight.monthly;
      } else if (activeTab === 'comp_habits') {
        userVal = timeframe === 'weekly' ? userMetrics.habits.weekly : userMetrics.habits.monthly;
      }

      list.push({
        nickname: userNick,
        weeklyMetric: activeTab === 'comp_water' || activeTab === 'comp_habits' ? userMetrics[activeTab === 'comp_water' ? 'water' : 'habits'].weekly : userMetrics.weight.weekly,
        monthlyMetric: activeTab === 'comp_water' || activeTab === 'comp_habits' ? userMetrics[activeTab === 'comp_water' ? 'water' : 'habits'].monthly : userMetrics.weight.monthly,
        avatarColor: 'bg-emerald-500 ring-4 ring-emerald-400/30 font-bold',
        isCurrentUser: true
      });
    }

    // Sort descending based on timeframe metric
    list.sort((a, b) => {
      const metricA = timeframe === 'weekly' ? a.weeklyMetric : a.monthlyMetric;
      const metricB = timeframe === 'weekly' ? b.weeklyMetric : b.monthlyMetric;
      return metricB - metricA;
    });

    setActiveLeaderboard(list);

    // Dynamic Badge check: check if user is first or in top 3 in any active category
    if (isJoined) {
      const userIndex = list.findIndex(c => c.isCurrentUser);
      if (userIndex !== -1 && userIndex < 3) {
        triggerBadgeAward('badge_podium_finish');
      }

      // Check for custom metric criteria
      if (activeTab === 'comp_water' && userMetrics.water.weekly >= 100) {
        triggerBadgeAward('badge_water_master');
      }
      if (activeTab === 'comp_habits' && userMetrics.habits.weekly >= 100) {
        triggerBadgeAward('badge_habit_legend');
      }
    }
  }, [activeTab, timeframe, profile, currentWater, stepCount, weightHistory, dailyLogs]);

  // Handle Nickname Save
  const handleSaveNickname = () => {
    if (!nicknameInput.trim()) return;
    if (!profile) return;

    const updatedProfile = {
      ...profile,
      competitionNickname: nicknameInput.trim()
    };
    onUpdateProfile(updatedProfile);
    setIsEditingNickname(false);
  };

  // Opt-in / Opt-out handler
  const handleToggleJoin = (compId: string) => {
    if (!profile) return;

    // Must have nickname to join
    if (!profile.competitionNickname && !nicknameInput.trim()) {
      setIsEditingNickname(true);
      alert('Lütfen liderlik tablosunda gizli görünecek bir takma ad belirleyin!');
      return;
    }

    const nextNickname = profile.competitionNickname || nicknameInput.trim();
    const currentJoined = profile.joinedCompetitions || [];
    let nextJoined = [...currentJoined];

    const isJoining = !currentJoined.includes(compId);

    if (isJoining) {
      nextJoined.push(compId);
      // Award first competition badge if not already awarded
      triggerBadgeAward('badge_first_competition');
    } else {
      nextJoined = nextJoined.filter(id => id !== compId);
    }

    const updatedProfile = {
      ...profile,
      competitionNickname: nextNickname,
      joinedCompetitions: nextJoined
    };
    onUpdateProfile(updatedProfile);
  };

  // Badge trigger logic
  const triggerBadgeAward = (badgeId: string) => {
    if (!profile) return;
    const currentBadges = profile.earnedBadges || [];
    if (currentBadges.includes(badgeId)) return;

    const nextBadges = [...currentBadges, badgeId];
    onUpdateProfile({
      ...profile,
      earnedBadges: nextBadges
    });
  };

  const currentCompetition = COMPETITIONS.find(c => c.id === activeTab) || COMPETITIONS[0];
  const userJoinedThis = profile?.joinedCompetitions?.includes(activeTab);

  // User stats in active category
  const getUserValue = () => {
    if (activeTab === 'comp_water') return timeframe === 'weekly' ? `${userMetrics.water.weekly}%` : `${userMetrics.water.monthly}%`;
    if (activeTab === 'comp_weight') return timeframe === 'weekly' ? `${userMetrics.weight.weekly}%` : `${userMetrics.weight.monthly}%`;
    return timeframe === 'weekly' ? `${userMetrics.habits.weekly} Puan` : `${userMetrics.habits.monthly} Puan`;
  };

  const userRankIndex = activeLeaderboard.findIndex(c => c.isCurrentUser);
  const userRank = userRankIndex !== -1 ? userRankIndex + 1 : null;

  return (
    <div id="competition-section-card" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-5">
        <div className="flex items-start gap-3">
          <div className="p-3 bg-amber-500/10 text-amber-500 dark:text-amber-400 rounded-2xl flex-shrink-0">
            <Trophy size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <span>Sağlıklı Yaşam Yarışmaları</span>
              <span className="bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                YENİ
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Takma adınızla diğer kullanıcılarla yarışın, hedefleri tamamlayıp özel başarı rozetleri kazanın!
            </p>
          </div>
        </div>

        {/* Competition Alias (Takma Ad) Configurator */}
        <div className="bg-slate-50 dark:bg-slate-950/50 p-2.5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4 min-w-[240px]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-xs font-bold font-mono">
              @
            </div>
            {isEditingNickname ? (
              <input
                type="text"
                maxLength={15}
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value.replace(/\s+/g, ''))}
                placeholder="Takma ad..."
                className="bg-white dark:bg-slate-900 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-100 w-28 focus:outline-hidden"
              />
            ) : (
              <div className="text-left">
                <span className="block text-[9px] text-slate-400 font-bold uppercase">Yarışma Kimliğiniz</span>
                <span className="text-xs font-black text-slate-700 dark:text-slate-300 font-mono">
                  {profile?.competitionNickname || 'Belirlenmedi'}
                </span>
              </div>
            )}
          </div>

          <div>
            {isEditingNickname ? (
              <button
                onClick={handleSaveNickname}
                className="p-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors flex items-center gap-1"
                title="Kaydet"
              >
                <Check size={12} />
              </button>
            ) : (
              <button
                onClick={() => setIsEditingNickname(true)}
                className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg transition-colors"
                title="Değiştir"
              >
                <Edit2 size={12} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* TABS & CONTROLS */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        {/* Category switcher */}
        <div className="grid grid-cols-3 gap-1 bg-slate-100/80 dark:bg-slate-950 p-1 rounded-2xl">
          {COMPETITIONS.map((comp) => {
            const isTabActive = activeTab === comp.id;
            return (
              <button
                key={comp.id}
                onClick={() => setActiveTab(comp.id)}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 ${
                  isTabActive
                    ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-xs border border-slate-100 dark:border-slate-800/50'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <span className="text-xs">{comp.name.split(' ')[0]}</span>
                <span className="hidden md:inline">{comp.name.split(' ').slice(1).join(' ')}</span>
              </button>
            );
          })}
        </div>

        {/* Timeframe selector */}
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950/80 p-1 rounded-xl border border-slate-100 dark:border-slate-800/40 self-end sm:self-auto">
          <button
            onClick={() => setTimeframe('weekly')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              timeframe === 'weekly'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Haftalık
          </button>
          <button
            onClick={() => setTimeframe('monthly')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              timeframe === 'monthly'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Aylık
          </button>
        </div>
      </div>

      {/* ACTIVE COMPETITION DESCRIPTION & PARTICIPATE ACTION */}
      <div className={`p-5 rounded-2xl bg-linear-to-r ${currentCompetition.colorClass} text-white flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-sm`}>
        <div className="space-y-1.5">
          <h4 className="font-black text-lg">{currentCompetition.name}</h4>
          <p className="text-xs text-white/90 max-w-xl font-medium">{currentCompetition.description}</p>
          <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-white/80 font-bold">
            <span className="flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded-md">
              <Award size={12} /> Ödül: {ALL_BADGES.find(b => b.id === currentCompetition.rewardBadgeId)?.name} Rozeti
            </span>
            <span className="flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded-md">
              <Users size={12} /> 7 Aktif Katılımcı
            </span>
          </div>
        </div>

        <div>
          <button
            onClick={() => handleToggleJoin(activeTab)}
            className={`w-full md:w-auto px-6 py-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-black/10 hover:scale-[1.01] active:scale-[0.99] ${
              userJoinedThis
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-white hover:bg-slate-50 text-slate-800'
            }`}
          >
            {userJoinedThis ? (
              <>
                <UserCheck size={14} /> Yarışmadan Ayrıl
              </>
            ) : (
              <>
                <Plus size={14} /> Yarışmaya Katıl
              </>
            )}
          </button>
        </div>
      </div>

      {/* LEADERBOARD AND ROZETLER DIVISION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Leaderboard panel (7 cols) */}
        <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-950/30 rounded-2xl border border-slate-100 dark:border-slate-800/60 p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Users size={13} /> Sıralama Listesi ({timeframe === 'weekly' ? 'Bu Hafta' : 'Bu Ay'})
            </h4>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-md font-bold font-mono">
              Metrik: {currentCompetition.metricLabel}
            </span>
          </div>

          {!userJoinedThis ? (
            <div className="py-12 px-4 text-center space-y-3 bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              <ShieldAlert size={36} className="text-slate-300 dark:text-slate-600 mx-auto" />
              <div className="space-y-1">
                <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300">Yarışmada Aktif Değilsiniz</h5>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 max-w-xs mx-auto">
                  Sıralamada yerinizi almak ve rozet kazanmak için yukarıdaki "Yarışmaya Katıl" düğmesine tıklayın.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {activeLeaderboard.map((competitor, index) => {
                const rank = index + 1;
                const isUser = competitor.isCurrentUser;
                const value = timeframe === 'weekly' ? competitor.weeklyMetric : competitor.monthlyMetric;

                return (
                  <div
                    key={competitor.nickname + rank}
                    className={`p-3 rounded-xl flex items-center justify-between transition-all ${
                      isUser
                        ? 'bg-emerald-500/10 dark:bg-emerald-500/5 border border-emerald-500/20 shadow-xs'
                        : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/40'
                    }`}
                  >
                    {/* Left: Rank & Competitor Nickname */}
                    <div className="flex items-center gap-3">
                      {/* Rank badge */}
                      <span className={`w-6 h-6 rounded-lg text-xs font-mono font-black flex items-center justify-center ${
                        rank === 1 
                          ? 'bg-yellow-400 text-white' 
                          : rank === 2 
                            ? 'bg-slate-300 text-slate-800' 
                            : rank === 3 
                              ? 'bg-amber-600 text-white' 
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}>
                        {rank}
                      </span>

                      {/* Avatar & Alias */}
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white uppercase ${competitor.avatarColor}`}>
                          {competitor.nickname.slice(0, 2)}
                        </div>
                        <div className="text-left">
                          <span className={`block text-xs font-bold ${isUser ? 'text-emerald-700 dark:text-emerald-400 font-black' : 'text-slate-700 dark:text-slate-300'}`}>
                            {competitor.nickname} {isUser && ' (Siz)'}
                          </span>
                          <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500">
                            {isUser ? 'Kişisel Veriler Gizlendi' : 'Katılımcı'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Metric Value */}
                    <div className="text-right">
                      <span className={`font-mono text-xs font-black ${isUser ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}`}>
                        {activeTab === 'comp_weight' ? `${value}%` : activeTab === 'comp_water' ? `%${value}` : `${value} P`}
                      </span>
                      <span className="block text-[8px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-bold">
                        {activeTab === 'comp_weight' ? 'Değişim' : activeTab === 'comp_water' ? 'Uyum' : 'Skor'}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Quick standing hint */}
              {userRank && (
                <p className="text-[10px] text-slate-500 dark:text-slate-400 text-center pt-2">
                  Tebrikler! Şu an liderlik tablosunda <strong>{userRank}. sıradasınız</strong>. Günlük hedefleri tamamlayarak yükselmeye devam edin!
                </p>
              )}
            </div>
          )}
        </div>

        {/* Badges and milestones panel (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Medal size={14} className="text-emerald-500" /> Başarı Rozetlerim
            </h4>
            <span className="text-[10px] text-slate-400 font-bold font-mono">
              {profile?.earnedBadges?.length || 0} / {ALL_BADGES.length} Rozet
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {ALL_BADGES.map((badge) => {
              const hasEarned = profile?.earnedBadges?.includes(badge.id);

              return (
                <div
                  key={badge.id}
                  className={`p-3.5 rounded-xl border flex flex-col items-center text-center justify-between gap-2.5 transition-all relative ${
                    hasEarned
                      ? `${badge.color} shadow-xs ring-1 ring-black/5`
                      : 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 opacity-40 filter grayscale-[50%]'
                  }`}
                >
                  {/* Badge Icon */}
                  <div className="relative">
                    <span className="text-3xl filter drop-shadow-md inline-block transform hover:scale-110 transition-transform">
                      {badge.icon}
                    </span>
                    {hasEarned && (
                      <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 flex items-center justify-center border border-white dark:border-slate-900">
                        <Check size={8} className="stroke-[4]" />
                      </span>
                    )}
                  </div>

                  {/* Badge Text details */}
                  <div className="space-y-1">
                    <span className={`block text-xs font-bold ${hasEarned ? badge.textColor : 'text-slate-500 dark:text-slate-400'}`}>
                      {badge.name}
                    </span>
                    <p className="text-[9px] text-slate-400 dark:text-slate-500 leading-normal max-w-[120px] mx-auto font-medium">
                      {badge.description}
                    </p>
                  </div>

                  {/* Status Indicator */}
                  <div className="w-full pt-1.5 border-t border-slate-100 dark:border-slate-800/80">
                    <span className={`block text-[8px] font-bold uppercase tracking-wider ${hasEarned ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                      {hasEarned ? 'KAZANILDI' : 'KİLİTLİ'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};
