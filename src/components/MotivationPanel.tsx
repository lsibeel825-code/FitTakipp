import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Heart, 
  Flame, 
  Droplets, 
  Trophy, 
  Calendar, 
  RefreshCw, 
  Star, 
  CheckCircle, 
  Smile, 
  HelpCircle, 
  Award, 
  Compass, 
  MessageCircleHeart,
  Zap,
  TrendingDown,
  UserCheck,
  Check
} from 'lucide-react';
import { UserProfile, DailyLog, WeightHistoryEntry } from '../types';
import { ALL_BADGES } from './CompetitionSection';

interface MotivationPanelProps {
  profile: UserProfile | null;
  dailyLogs: Record<string, DailyLog>;
  currentWater: number;
  waterTarget: number;
  stepCount: number;
  weightHistory: WeightHistoryEntry[];
  onTriggerNotification?: (title: string, body: string, type: 'water' | 'meal' | 'weight') => void;
  onEarnBadge?: (badgeId: string) => void;
}

export const MotivationPanel: React.FC<MotivationPanelProps> = ({
  profile,
  dailyLogs,
  currentWater,
  waterTarget,
  stepCount,
  weightHistory,
  onTriggerNotification,
  onEarnBadge,
}) => {
  // Active dynamic messages based on real calculations
  const [messages, setMessages] = useState<{ id: string; type: string; title: string; text: string; icon: string; bgClass: string; textClass: string }[]>([]);
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [drawnCard, setDrawnCard] = useState<{ quote: string; author: string; color: string; challenge: string } | null>(null);
  const [completedManualChallenges, setCompletedManualChallenges] = useState<Record<string, boolean>>({});

  // Inspirational quotes list
  const motivationalQuotes = [
    {
      quote: "Sağlık, insanın en değerli hazinesidir. Onu küçük adımlarla koruyun.",
      author: "Hipokrat",
      color: "from-emerald-500 to-teal-600",
      challenge: "Bugün fazladan 2 bardak su içerek güne can kat!"
    },
    {
      quote: "Bugün yapacağınız yatırımlar, yarın size zindelik ve enerji olarak geri geri dönecek.",
      author: "FitTakip Rehberi",
      color: "from-blue-500 to-indigo-600",
      challenge: "Yemeklerin arasına 15 dakikalık hafif bir yürüyüş sıkıştır!"
    },
    {
      quote: "Büyük başarılar, her gün tekrarlanan küçük disiplinlerin toplamıdır.",
      author: "Robert Collier",
      color: "from-amber-500 to-orange-600",
      challenge: "Bugün asansör yerine merdivenleri tercih et!"
    },
    {
      quote: "Vücudun senin tek gerçek evindir. Ona iyi bak ve temiz tut.",
      author: "Jim Rohn",
      color: "from-rose-500 to-pink-600",
      challenge: "Bugün işlenmiş şekerli atıştırmalıklar yerine bir meyve tercih et!"
    },
    {
      quote: "Yarın bambaşka bir insan olmak istiyorsan, bugün ilk adımı at.",
      author: "Konfüçyüs",
      color: "from-purple-500 to-violet-600",
      challenge: "Bugün dik duruş egzersizleri için kendine 2 dakika ayır!"
    }
  ];

  // Load completed manual challenges from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('fittakip_completed_manual_challenges');
    if (saved) {
      try {
        setCompletedManualChallenges(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
    // Set a default card if not drawn yet
    const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
    setDrawnCard(motivationalQuotes[randomIndex]);
  }, []);

  // Compute today's dynamic/automatic tasks state
  const todayStr = new Date().toISOString().split('T')[0];
  const todayLog = dailyLogs[todayStr];
  const hasLoggedMealsToday = todayLog ? (Object.values(todayLog.meals) as any[]).some(mealArray => mealArray.length > 0) : false;
  const hasLoggedWeightToday = weightHistory.some(w => w.date === todayStr);

  const autoTasks = [
    {
      id: 'task_water',
      name: `Su Hedefini Yakala 💧`,
      description: `Hedef su tüketimini tamamla (${currentWater}/${waterTarget} ml)`,
      points: 15,
      isCompleted: currentWater >= waterTarget && waterTarget > 0,
      icon: '💧'
    },
    {
      id: 'task_meal',
      name: `Sağlıklı Bir Öğün Kaydet 🥗`,
      description: todayLog ? 'Bugün en az bir ana veya ara öğün kaydettin' : 'Uygulamaya bugün tükettiğin yiyecekleri gir',
      points: 15,
      isCompleted: hasLoggedMealsToday,
      icon: '🥗'
    },
    {
      id: 'task_steps',
      name: `Adım Hedefine Ulaş 🏃‍♂️`,
      description: `Günde en az 8,000 adımı tamamla (${stepCount}/8000 adım)`,
      points: 20,
      isCompleted: stepCount >= 8000,
      icon: '🏃‍♂️'
    },
    {
      id: 'task_weight',
      name: `Kilo Değerini Tartıl & Gir ⚖️`,
      description: hasLoggedWeightToday ? 'Bugün kilonu başarıyla kaydettin!' : 'Kilo takibi grafiği için kilonu güncelle',
      points: 15,
      isCompleted: hasLoggedWeightToday,
      icon: '⚖️'
    }
  ];

  const manualTasks = [
    {
      id: 'task_breathing',
      name: `5 Dakika Derin Nefes Egzersizi 🌬️`,
      description: 'Zihnini boşalt, burnundan derin nefesler al ve sakinleş',
      points: 10,
      icon: '🌬️'
    },
    {
      id: 'task_screentime',
      name: `Uyumadan 1 Saat Önce Ekranı Kapat 📵`,
      description: 'Daha kaliteli bir uyku için telefon ve tablet kullanımını bırak',
      points: 15,
      icon: '📵'
    }
  ];

  // Toggle manual challenge status
  const toggleManualTask = (id: string, name: string) => {
    const nextState = !completedManualChallenges[id];
    const updated = { ...completedManualChallenges, [id]: nextState };
    setCompletedManualChallenges(updated);
    localStorage.setItem('fittakip_completed_manual_challenges', JSON.stringify(updated));

    if (nextState && onTriggerNotification) {
      onTriggerNotification(
        'Görev Başarıyla Tamamlandı! 🎉',
        `"${name}" alışkanlık görevinizi başarıyla tamamladınız ve puan kazandınız!`,
        'weight'
      );
    }
  };

  // Streak calculation: count back consecutive active days
  const getStreak = (): number => {
    let streak = 0;
    let dateCursor = new Date();
    
    const isDayActive = (dateStr: string) => {
      const log = dailyLogs[dateStr];
      if (!log) return false;
      const hasMeals = (Object.values(log.meals) as any[]).some(m => m.length > 0);
      const hasWater = log.waterIntake > 0;
      return hasMeals || hasWater;
    };

    let todayStr = dateCursor.toISOString().split('T')[0];
    let yesterdayCursor = new Date();
    yesterdayCursor.setDate(yesterdayCursor.getDate() - 1);
    let yesterdayStr = yesterdayCursor.toISOString().split('T')[0];

    let startFromToday = isDayActive(todayStr);
    let startFromYesterday = isDayActive(yesterdayStr);

    if (!startFromToday && !startFromYesterday) {
      return 0;
    }

    if (!startFromToday) {
      dateCursor = yesterdayCursor;
    }

    // Protection to avoid infinite loop
    for (let i = 0; i < 365; i++) {
      const dateStr = dateCursor.toISOString().split('T')[0];
      if (isDayActive(dateStr)) {
        streak++;
        dateCursor.setDate(dateCursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  const currentStreak = getStreak();

  // Compute dynamic messages on dependency changes
  useEffect(() => {
    const newMessages = [];
    const logArray = Object.values(dailyLogs) as DailyLog[];

    // 1. Water Progress Message
    if (currentWater >= waterTarget && waterTarget > 0) {
      newMessages.push({
        id: 'msg_water',
        type: 'water',
        title: 'Harika Hidrasyon! 💧',
        text: 'Harika! Bugün vücuduna ihtiyacı olan desteği verdin 💧 Su hedefini başarıyla tamamladın.',
        icon: '🌊',
        bgClass: 'bg-blue-50/70 dark:bg-blue-950/20 border-blue-100 dark:border-blue-800/40',
        textClass: 'text-blue-800 dark:text-blue-300'
      });
    } else if (currentWater > 0 && currentWater < waterTarget) {
      const remainingWater = waterTarget - currentWater;
      newMessages.push({
        id: 'msg_water_active',
        type: 'water',
        title: 'Su İçmeye Devam! 💧',
        text: `Adım adım hedefe! Bugün ${currentWater} ml su içtin. Hedefine sadece ${remainingWater} ml kaldı. Hadi bir bardak su daha!`,
        icon: '🥛',
        bgClass: 'bg-sky-50/70 dark:bg-sky-950/20 border-sky-100 dark:border-sky-800/40',
        textClass: 'text-sky-800 dark:text-sky-300'
      });
    }

    // 2. Weight Loss/Progress Message
    if (weightHistory && weightHistory.length >= 2) {
      const sortedHistory = [...weightHistory].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      const firstWeight = sortedHistory[0].weight;
      const lastWeight = sortedHistory[sortedHistory.length - 1].weight;
      const difference = lastWeight - firstWeight;

      if (profile?.goal === 'kilo_ver' && difference < 0) {
        newMessages.push({
          id: 'msg_weight',
          type: 'weight',
          title: 'Zayıflama İlerlemesi! 🎯',
          text: `Tebrikler! Her küçük adım seni hedeflerine yaklaştırıyor 🎯 Başlangıçtan bu yana ${Math.abs(difference).toFixed(1)} kg verdin!`,
          icon: '📉',
          bgClass: 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-800/40',
          textClass: 'text-emerald-800 dark:text-emerald-300'
        });
      } else if (profile?.goal === 'kilo_al' && difference > 0) {
        newMessages.push({
          id: 'msg_weight',
          type: 'weight',
          title: 'Kütle Artışı İlerlemesi! 💪',
          text: `Harika gidiyorsun! Hedefine doğru istikrarlı ilerliyorsun. Başlangıçtan beri +${difference.toFixed(1)} kg kazandın!`,
          icon: '📈',
          bgClass: 'bg-violet-50/70 dark:bg-violet-950/20 border-violet-100 dark:border-violet-800/40',
          textClass: 'text-violet-800 dark:text-violet-300'
        });
      } else {
        newMessages.push({
          id: 'msg_weight_keep',
          type: 'weight',
          title: 'Kilonuzu Koruyorsunuz! ⚖️',
          text: 'Tebrikler! Her küçük adım seni hedeflerine yaklaştırıyor 🎯 Dengeli beslenme ve aktif yaşam tarzını harika koruyorsun.',
          icon: '🎯',
          bgClass: 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-100 dark:border-amber-800/40',
          textClass: 'text-amber-800 dark:text-amber-300'
        });
      }
    }

    // 3. Activity Consistency
    if (currentStreak >= 3) {
      newMessages.push({
        id: 'msg_streak',
        type: 'streak',
        title: 'İstikrar Abidesi! 🏆',
        text: `Süper gidiyorsun! İstikrar başarının anahtarı 🏆 FitTakip günlüğünü üst üste ${currentStreak} gündür düzenli kullanıyorsun!`,
        icon: '📅',
        bgClass: 'bg-rose-50/70 dark:bg-rose-950/20 border-rose-100 dark:border-rose-800/40',
        textClass: 'text-rose-800 dark:text-rose-300'
      });
    }

    // Fallback/Generic message if empty
    if (newMessages.length === 0) {
      newMessages.push({
        id: 'msg_generic',
        type: 'generic',
        title: 'Sağlıklı Yaşam Yolculuğu! ✨',
        text: 'Bugün harika bir şeyler yapmak için mükemmel bir gün. Günlük besinlerini kaydet ve su içerek vücudunu canlandır.',
        icon: '🧘',
        bgClass: 'bg-slate-50/70 dark:bg-slate-950/20 border-slate-100 dark:border-slate-800/40',
        textClass: 'text-slate-800 dark:text-slate-300'
      });
    }

    setMessages(newMessages);
  }, [dailyLogs, currentWater, waterTarget, weightHistory, profile, currentStreak]);

  // Check Badge triggers dynamically on change and dispatch callback
  useEffect(() => {
    if (!profile) return;
    
    // 1. First Competition
    if (profile.joinedCompetitions && profile.joinedCompetitions.length > 0) {
      onEarnBadge?.('badge_first_competition');
    }
    // 2. Water master (water target completed)
    if (currentWater >= waterTarget && waterTarget > 0) {
      onEarnBadge?.('badge_water_master');
    }
    // 3. Step champion
    if (stepCount >= 10000) {
      onEarnBadge?.('badge_step_king');
    }
    // 4. Weight tracker
    if (weightHistory.length > 0) {
      onEarnBadge?.('badge_weight_achiever');
    }
    // 5. Habit legend (computed based on high level)
    const pointsFromAuto = autoTasks.filter(t => t.isCompleted).reduce((sum, t) => sum + t.points, 0);
    const pointsFromManual = manualTasks.filter(t => !!completedManualChallenges[t.id]).reduce((sum, t) => sum + t.points, 0);
    const totalXP = pointsFromAuto + pointsFromManual + (profile.earnedBadges?.length || 0) * 50;
    if (totalXP >= 100) {
      onEarnBadge?.('badge_habit_legend');
    }
  }, [profile, currentWater, waterTarget, stepCount, weightHistory, completedManualChallenges]);

  const drawNewCard = () => {
    setIsFlipped(true);
    setTimeout(() => {
      let nextIndex = currentQuoteIndex + 1;
      if (nextIndex >= motivationalQuotes.length) {
        nextIndex = 0;
      }
      setCurrentQuoteIndex(nextIndex);
      setDrawnCard(motivationalQuotes[nextIndex]);
      setIsFlipped(false);
      
      if (onTriggerNotification) {
        onTriggerNotification(
          'Yeni Motivasyon Çekildi! ✨',
          'Sizin için hazırladığımız motive edici sözü okuyun ve bugünün görevini tamamlayın.',
          'meal'
        );
      }
    }, 400);
  };

  // Points & Levels Calculation
  const pointsFromAuto = autoTasks.filter(t => t.isCompleted).reduce((sum, t) => sum + t.points, 0);
  const pointsFromManual = manualTasks.filter(t => !!completedManualChallenges[t.id]).reduce((sum, t) => sum + t.points, 0);
  const badgePoints = (profile?.earnedBadges?.length || 0) * 50;
  
  const totalXP = pointsFromAuto + pointsFromManual + badgePoints;
  const currentLevel = Math.floor(totalXP / 100) + 1;
  const currentLevelXP = totalXP % 100;
  const xpNeededForNextLevel = 100 - currentLevelXP;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-6">
      
      {/* HEADER SECTION WITH LEVEL-UP & XP PROGRESS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 dark:border-slate-800/60 pb-4">
        <div>
          <h3 className="font-extrabold text-slate-800 dark:text-slate-100 font-display flex items-center gap-2 text-lg">
            <MessageCircleHeart className="text-rose-500 animate-pulse" size={22} />
            <span>Kişisel Motivasyon & Gelişim Sistemi</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Günlük logs, adımlar ve alışkanlıklarınızı takip ederek XP toplayın, seviye atlayın ve rozetler kazanın!
          </p>
        </div>
        
        {/* Level and XP Indicators */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Level Badge */}
          <div className="flex items-center gap-1.5 bg-indigo-600 text-white px-3.5 py-1.5 rounded-full shadow-md shadow-indigo-600/15">
            <Zap size={14} className="fill-white" />
            <span className="text-xs font-black uppercase tracking-wider">SEVİYE {currentLevel}</span>
          </div>

          {/* XP Progress indicator */}
          <div className="flex flex-col min-w-[140px]">
            <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              <span>Gelişim XP: {totalXP} Puan</span>
              <span>Lvl {currentLevel + 1} için {xpNeededForNextLevel} XP</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-indigo-500 h-full transition-all duration-500 rounded-full" 
                style={{ width: `${currentLevelXP}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: DAILY CHECKS & STREAKS */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* STREAK & SUMMARY STATUS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* 1. STREAK (HEDEF SERİSİ) */}
            <div className="bg-amber-500/10 border border-amber-500/20 dark:border-amber-500/10 rounded-2xl p-4 flex items-center gap-4">
              <div className="relative flex items-center justify-center">
                <Flame size={38} className="text-orange-500 fill-orange-500 animate-bounce" />
                <div className="absolute top-2 text-white font-mono font-black text-xs">{currentStreak}</div>
              </div>
              <div>
                <span className="block text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-500">Hedef Serisi (Streak)</span>
                <span className="text-base font-black text-slate-800 dark:text-slate-100">
                  {currentStreak > 0 ? `${currentStreak} Günlük Seri! 🔥` : 'Seriye Başla! 🚀'}
                </span>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {currentStreak >= 5 
                    ? 'Muazzam gidiyorsun, sağlıklı yaşam liderisin! ⭐' 
                    : currentStreak >= 3 
                    ? 'İstikrar ateşi yandı, devam et! ⚡' 
                    : currentStreak > 0 
                    ? 'Harika bir başlangıç! Yarın da log girin.' 
                    : 'Bugün su içerek veya yemek girerek seriyi başlat!'}
                </p>
              </div>
            </div>

            {/* 2. STATS FEEDBACK SUMMARY */}
            <div className="bg-emerald-500/10 border border-emerald-500/20 dark:border-emerald-500/10 rounded-2xl p-4 flex items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-lg font-black shrink-0">
                {autoTasks.filter(t => t.isCompleted).length + manualTasks.filter(t => !!completedManualChallenges[t.id]).length}
              </div>
              <div>
                <span className="block text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-500">Bugünkü Başarı</span>
                <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  {autoTasks.filter(t => t.isCompleted).length + manualTasks.filter(t => !!completedManualChallenges[t.id]).length} / 6 Görev Tamamlandı
                </span>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Her tamamlanan görev hedefinize giden yolu kısaltır.
                </p>
              </div>
            </div>

          </div>

          {/* DYNAMIC & AUTOMATIC TASKS */}
          <div className="bg-slate-50/40 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/60 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Compass size={14} className="text-teal-500 animate-spin-slow" /> Günlük Sağlıklı Yaşam Görevleri
              </span>
              <span className="text-[10px] font-bold text-teal-600 bg-teal-50 dark:bg-teal-950/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Otomatik Eşleşir
              </span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {autoTasks.map((task) => (
                <div 
                  key={task.id}
                  className={`p-3 rounded-2xl border flex gap-3 transition-all ${
                    task.isCompleted 
                      ? 'bg-emerald-500/5 dark:bg-emerald-950/10 border-emerald-500/20 dark:border-emerald-500/10' 
                      : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800/40 hover:border-slate-200/60 dark:hover:border-slate-800'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-base shrink-0 ${
                    task.isCompleted ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}>
                    {task.icon}
                  </div>
                  <div className="space-y-0.5 flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1.5">
                      <h4 className={`text-xs font-bold truncate ${task.isCompleted ? 'text-slate-500 dark:text-slate-400 line-through' : 'text-slate-800 dark:text-slate-100'}`}>
                        {task.name}
                      </h4>
                      {task.isCompleted ? (
                        <Check size={14} className="text-emerald-500 shrink-0 stroke-[3px]" />
                      ) : (
                        <span className="text-[9px] font-mono font-bold text-slate-400 shrink-0">+{task.points}XP</span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-normal truncate">
                      {task.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* INTERACTIVE/MANUAL WELLNESS HABITS */}
          <div className="bg-slate-50/40 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/60 rounded-2xl p-5 space-y-3">
            <span className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider">
              🧠 İnteraktif Alışkanlık Rutinleri
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {manualTasks.map((task) => {
                const isCompleted = !!completedManualChallenges[task.id];
                return (
                  <div 
                    key={task.id}
                    onClick={() => toggleManualTask(task.id, task.name)}
                    className={`p-3 rounded-2xl border flex gap-3 cursor-pointer transition-all ${
                      isCompleted 
                        ? 'bg-indigo-500/5 dark:bg-indigo-950/10 border-indigo-500/20 dark:border-indigo-500/10' 
                        : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800/40 hover:border-slate-200/60'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-base shrink-0 ${
                      isCompleted ? 'bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}>
                      {task.icon}
                    </div>
                    <div className="space-y-0.5 flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1.5">
                        <h4 className={`text-xs font-bold truncate ${isCompleted ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-slate-100'}`}>
                          {task.name}
                        </h4>
                        <div className={`w-4 h-4 rounded-md flex items-center justify-center transition-all ${
                          isCompleted ? 'bg-indigo-500 text-white' : 'border border-slate-300 dark:border-slate-700'
                        }`}>
                          {isCompleted && <Check size={10} className="stroke-[3px]" />}
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-normal truncate">
                        {task.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* DYNAMIC USER FEEDBACK & LIVE ADVICE (SLIDER) */}
          <div className="space-y-3">
            <span className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider">
              Anlık Durum Bildirimleri & Tavsiyeler
            </span>
            <div className="space-y-3">
              {messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`p-4 rounded-2xl border flex gap-3.5 transition-all duration-300 hover:shadow-xs ${msg.bgClass}`}
                >
                  <div className="text-2xl select-none mt-0.5">{msg.icon}</div>
                  <div className="space-y-1 flex-1">
                    <h4 className="text-xs font-black tracking-wide text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      {msg.title}
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    </h4>
                    <p className="text-xs leading-relaxed font-medium text-slate-600 dark:text-slate-300">
                      {msg.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: INTERACTIVE MOTIVATION CARD & BADGE SHELF */}
        <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
          
          {/* BADGES SHELF (ROZET RAFI) */}
          <div className="bg-slate-50/40 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/60 rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                <Trophy size={13} className="text-yellow-500" /> Rozet Koleksiyonum
              </span>
              <span className="text-[10px] font-black text-amber-600 font-mono">
                {profile?.earnedBadges?.length || 0} / {ALL_BADGES.length}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {ALL_BADGES.map((badge) => {
                const isEarned = !!profile?.earnedBadges?.includes(badge.id);
                return (
                  <div 
                    key={badge.id}
                    className={`p-2 rounded-2xl border flex flex-col items-center justify-center text-center transition-all duration-300 relative group cursor-pointer ${
                      isEarned 
                        ? 'bg-white dark:bg-slate-900 border-amber-200 dark:border-amber-900/40 shadow-xs hover:scale-105' 
                        : 'bg-slate-100/50 dark:bg-slate-950/20 border-slate-100 dark:border-slate-850 opacity-40 grayscale'
                    }`}
                    title={`${badge.name}: ${badge.description}`}
                  >
                    <span className="text-2xl mb-1">{badge.icon}</span>
                    <span className="text-[9px] font-black leading-tight text-slate-700 dark:text-slate-300 truncate w-full px-0.5">
                      {badge.name}
                    </span>

                    {/* Tooltip on hover */}
                    <div className="absolute bottom-full mb-2 hidden group-hover:block w-40 bg-slate-900 dark:bg-slate-800 text-white text-[9px] p-2 rounded-xl shadow-xl z-50 pointer-events-none leading-normal">
                      <p className="font-extrabold text-amber-400">{badge.name}</p>
                      <p className="mt-0.5 text-slate-200">{badge.description}</p>
                      <p className="mt-1 font-bold text-slate-400">Kriter: {badge.criteria}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* MOTIVATION LUCK CARD */}
          <div className="bg-slate-50/40 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/60 rounded-3xl p-5 space-y-4">
            <div className="space-y-1">
              <span className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                Motivasyon Kartı Çek
              </span>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Günün ilhamını ve özel önerisini öğrenmek için şans kartını çekin.
              </p>
            </div>

            {/* FLIP CARD CONTAINER */}
            <div className="perspective-1000 w-full min-h-52 relative">
              <div className={`w-full h-full rounded-2xl p-5 bg-linear-to-br ${drawnCard?.color || 'from-emerald-500 to-teal-600'} text-white shadow-md flex flex-col justify-between relative overflow-hidden transition-all duration-300 ${isFlipped ? 'scale-95 opacity-50 blur-xs' : ''}`}>
                
                {/* Visual highlights */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -mr-6 -mt-6 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/5 rounded-full -ml-6 -mb-6 pointer-events-none" />
                
                {/* Card Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-[9px] font-black uppercase tracking-widest bg-white/15 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Sparkles size={10} className="text-yellow-200" /> ŞANS KARTI
                  </span>
                  <Heart size={14} className="text-white/80 fill-white/20 animate-pulse" />
                </div>

                {/* Main Quote */}
                <div className="my-4 space-y-1">
                  <p className="text-xs font-extrabold font-display italic leading-relaxed text-slate-50">
                    "{drawnCard?.quote}"
                  </p>
                  <p className="text-[9px] font-bold text-right text-teal-100 tracking-wider">
                    — {drawnCard?.author}
                  </p>
                </div>

                {/* Challenge extra */}
                <div className="bg-white/10 backdrop-blur-xs rounded-xl p-2 text-[9px] border border-white/5 space-y-0.5">
                  <span className="font-extrabold uppercase tracking-wide text-yellow-200 block">KART GÖREVİ:</span>
                  <p className="font-medium text-slate-100 leading-tight">{drawnCard?.challenge}</p>
                </div>

              </div>
            </div>

            {/* Draw card button */}
            <button
              onClick={drawNewCard}
              disabled={isFlipped}
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl font-bold text-[11px] flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md active:scale-98 disabled:opacity-50"
            >
              <RefreshCw size={12} className={isFlipped ? 'animate-spin' : ''} />
              <span>Yeni Şans Kartı Çek</span>
            </button>
          </div>

          {/* Cheerup encouragement quote snippet */}
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-100/50 dark:border-emerald-800/40 text-center text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
            ☀️ "Kendine iyi bak, çünkü senden sadece bir tane var!"
          </div>

        </div>

      </div>

    </div>
  );
};
