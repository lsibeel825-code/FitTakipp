import { useState, useEffect } from 'react';
import { UserProfile, DailyLog, MealLogItem, MealType, WeightHistoryEntry, SleepLogEntry, MedReminder, StepLogEntry } from './types';
import { calculateBMR, calculateTDEE, calculateDailyCalorieTarget, getBMIInfo } from './utils/calculations';
import { WaterTracker } from './components/WaterTracker';
import { MealTracker } from './components/MealTracker';
import { WeightTracker } from './components/WeightTracker';
import { Reminders } from './components/Reminders';
import { UserProfileModal } from './components/UserProfileModal';
import { AuthContainer } from './components/AuthContainer';
import { CompetitionSection } from './components/CompetitionSection';
import { MotivationPanel } from './components/MotivationPanel';
import { AICoachPanel } from './components/AICoachPanel';
import { SplashScreen } from './components/SplashScreen';
import { QuickGlanceDashboard } from './components/QuickGlanceDashboard';
import { StoreAssetsAndLegals } from './components/StoreAssetsAndLegals';
import { BarcodeScanner } from './components/BarcodeScanner';
import { ActivityTracker } from './components/ActivityTracker';
import { SleepTracker } from './components/SleepTracker';
import { MedReminderPanel } from './components/MedReminderPanel';
import { HealthReportExporter } from './components/HealthReportExporter';
import { 
  Flame, 
  Droplet, 
  TrendingUp, 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  User, 
  LogOut, 
  Sun, 
  Moon, 
  Dribbble, 
  Heart,
  Sparkles,
  Info,
  CheckCircle,
  Footprints,
  UserCheck,
  AlertCircle,
  Trophy,
  Activity,
  Pill,
  FileText
} from 'lucide-react';

const getSampleSleep = (userId: string): SleepLogEntry[] => [
  { id: `sl_${userId}_1`, date: new Date(Date.now() - 4*24*60*60*1000).toISOString().split('T')[0], duration: 7.5, quality: 'iyi' },
  { id: `sl_${userId}_2`, date: new Date(Date.now() - 3*24*60*60*1000).toISOString().split('T')[0], duration: 6.0, quality: 'orta' },
  { id: `sl_${userId}_3`, date: new Date(Date.now() - 2*24*60*60*1000).toISOString().split('T')[0], duration: 8.0, quality: 'iyi' },
  { id: `sl_${userId}_4`, date: new Date(Date.now() - 1*24*60*60*1000).toISOString().split('T')[0], duration: 5.5, quality: 'kotu' },
  { id: `sl_${userId}_5`, date: new Date().toISOString().split('T')[0], duration: 7.0, quality: 'iyi' },
];

const getSampleSteps = (userId: string): StepLogEntry[] => [
  { id: `st_${userId}_1`, date: new Date(Date.now() - 4*24*60*60*1000).toISOString().split('T')[0], steps: 8500 },
  { id: `st_${userId}_2`, date: new Date(Date.now() - 3*24*60*60*1000).toISOString().split('T')[0], steps: 6200 },
  { id: `st_${userId}_3`, date: new Date(Date.now() - 2*24*60*60*1000).toISOString().split('T')[0], steps: 10400 },
  { id: `st_${userId}_4`, date: new Date(Date.now() - 1*24*60*60*1000).toISOString().split('T')[0], steps: 7800 },
  { id: `st_${userId}_5`, date: new Date().toISOString().split('T')[0], steps: 6000 },
];

const getSampleReminders = (userId: string): MedReminder[] => [
  { id: `mr_${userId}_1`, name: 'Omega 3 Balık Yağı', dosage: '1 Kapsül', time: '09:00', type: 'vitamin', active: true, takenDates: {} },
  { id: `mr_${userId}_2`, name: 'D3 Vitamini Damla', dosage: '5 Damla', time: '13:00', type: 'vitamin', active: true, takenDates: {} },
  { id: `mr_${userId}_3`, name: 'Magnezyum Kompleks', dosage: '1 Tablet', time: '21:30', type: 'ilac', active: true, takenDates: {} },
];

const sanitizeDailyLogs = (logs: Record<string, any>): Record<string, DailyLog> => {
  const sanitized: Record<string, DailyLog> = {};
  for (const date in logs) {
    const log = logs[date];
    if (!log) continue;
    
    const meals = {
      breakfast: [] as MealLogItem[],
      lunch: [] as MealLogItem[],
      dinner: [] as MealLogItem[],
      snack: [] as MealLogItem[],
    };
    
    if (log.meals) {
      for (const mealType of ['breakfast', 'lunch', 'dinner', 'snack'] as const) {
        if (Array.isArray(log.meals[mealType])) {
          meals[mealType] = log.meals[mealType].filter((item: any) => item && typeof item === 'object' && 'id' in item);
        }
      }
    }
    
    sanitized[date] = {
      date: log.date || date,
      meals,
      waterIntake: typeof log.waterIntake === 'number' ? log.waterIntake : 0,
    };
  }
  return sanitized;
};

export default function App() {
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isGuest, setIsGuest] = useState<boolean>(false);
  
  // Date and Persistence State
  const [currentDate, setCurrentDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [dailyLogs, setDailyLogs] = useState<Record<string, DailyLog>>({});
  const [weightHistory, setWeightHistory] = useState<WeightHistoryEntry[]>([]);
  const [stepCount, setStepCount] = useState<number>(6000); // Default step count
  
  // Advanced features states
  const [sleepHistory, setSleepHistory] = useState<SleepLogEntry[]>([]);
  const [stepHistory, setStepHistory] = useState<StepLogEntry[]>([]);
  const [reminders, setReminders] = useState<MedReminder[]>([]);
  
  // UI controls
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [showStoreLegalsModal, setShowStoreLegalsModal] = useState<boolean>(false);
  const [storeLegalsTab, setStoreLegalsTab] = useState<'store' | 'privacy' | 'terms'>('store');
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [activeAppTab, setActiveAppTab] = useState<'tracker' | 'activity' | 'sleep' | 'reminders' | 'report' | 'competition' | 'coach'>('tracker');
  const [toasts, setToasts] = useState<{ id: string; title: string; body: string; type: string }[]>([]);

  // 1. Initial configuration check (Local Storage)
  useEffect(() => {
    // Check if user was previously logged in
    const cachedUser = localStorage.getItem('fittakip_current_user');
    const cachedGuest = localStorage.getItem('fittakip_guest_mode');

    if (cachedUser) {
      const parsedUser = JSON.parse(cachedUser);
      setUser(parsedUser);
      
      const userProfileStr = localStorage.getItem(`fittakip_profile_${parsedUser.id}`);
      if (userProfileStr) {
        setProfile(JSON.parse(userProfileStr));
      }
      
      // Load user specifics
      loadUserData(parsedUser.id);
    } else if (cachedGuest === 'true') {
      setIsGuest(true);
      loadGuestData();
    }

    // Set dark mode preferred theme
    const savedTheme = localStorage.getItem('fittakip_theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // 2. React to Dark Mode changes
  const toggleTheme = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('fittakip_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('fittakip_theme', 'light');
    }
  };

  // 3. Load data helper routines
  const loadUserData = (userId: string) => {
    const logsStr = localStorage.getItem(`fittakip_daily_logs_${userId}`);
    if (logsStr) {
      try {
        setDailyLogs(sanitizeDailyLogs(JSON.parse(logsStr)));
      } catch (e) {
        console.error('UserData logs parse error:', e);
      }
    }
    
    const weightStr = localStorage.getItem(`fittakip_weight_history_${userId}`);
    if (weightStr) setWeightHistory(JSON.parse(weightStr));

    const stepsCached = localStorage.getItem(`fittakip_steps_${userId}_${currentDate}`);
    setStepCount(stepsCached ? parseInt(stepsCached) : 6000);

    // Advanced Features
    const sleepStr = localStorage.getItem(`fittakip_sleep_history_${userId}`);
    if (sleepStr) {
      setSleepHistory(JSON.parse(sleepStr));
    } else {
      const sampleSleep = getSampleSleep(userId);
      setSleepHistory(sampleSleep);
      localStorage.setItem(`fittakip_sleep_history_${userId}`, JSON.stringify(sampleSleep));
    }

    const stepHistStr = localStorage.getItem(`fittakip_step_history_${userId}`);
    if (stepHistStr) {
      setStepHistory(JSON.parse(stepHistStr));
    } else {
      const sampleStepHist = getSampleSteps(userId);
      setStepHistory(sampleStepHist);
      localStorage.setItem(`fittakip_step_history_${userId}`, JSON.stringify(sampleStepHist));
    }

    const remindersStr = localStorage.getItem(`fittakip_reminders_${userId}`);
    if (remindersStr) {
      setReminders(JSON.parse(remindersStr));
    } else {
      const sampleReminders = getSampleReminders(userId);
      setReminders(sampleReminders);
      localStorage.setItem(`fittakip_reminders_${userId}`, JSON.stringify(sampleReminders));
    }
  };

  const loadGuestData = () => {
    const defaultProfileKey = 'fittakip_profile_guest';
    const profileStr = localStorage.getItem(defaultProfileKey);
    let finalProfile: UserProfile;

    if (profileStr) {
      finalProfile = JSON.parse(profileStr);
    } else {
      const bmr = calculateBMR(70, 172, 28, 'erkek');
      const tdee = calculateTDEE(bmr, 'orta');
      finalProfile = {
        age: 28,
        gender: 'erkek',
        height: 172,
        weight: 70,
        activityLevel: 'orta',
        goal: 'kilo_koru',
        bmr: Math.round(bmr),
        tdee,
        dailyCalorieTarget: calculateDailyCalorieTarget(tdee, 'kilo_koru', 'erkek'),
        dailyWaterTarget: 2500,
        targetWeight: 70
      };
      localStorage.setItem(defaultProfileKey, JSON.stringify(finalProfile));
    }
    setProfile(finalProfile);

    // Logs
    const logsStr = localStorage.getItem('fittakip_daily_logs_guest');
    if (logsStr) {
      try {
        setDailyLogs(sanitizeDailyLogs(JSON.parse(logsStr)));
      } catch (e) {
        console.error('Guest logs parse error:', e);
      }
    }

    // Weight history
    const weightStr = localStorage.getItem('fittakip_weight_history_guest');
    if (weightStr) {
      setWeightHistory(JSON.parse(weightStr));
    } else {
      const sampleWeight = [
        { id: 'wt_g_1', date: new Date(Date.now() - 4*24*60*60*1000).toISOString().split('T')[0], weight: 71.5 },
        { id: 'wt_g_2', date: new Date(Date.now() - 2*24*60*60*1000).toISOString().split('T')[0], weight: 70.8 },
        { id: 'wt_g_3', date: new Date().toISOString().split('T')[0], weight: 70.0 }
      ];
      setWeightHistory(sampleWeight);
      localStorage.setItem('fittakip_weight_history_guest', JSON.stringify(sampleWeight));
    }

    // Steps
    const stepsCached = localStorage.getItem(`fittakip_steps_guest_${currentDate}`);
    setStepCount(stepsCached ? parseInt(stepsCached) : 6000);

    // Advanced Features for guest
    const sleepStr = localStorage.getItem('fittakip_sleep_history_guest');
    if (sleepStr) {
      setSleepHistory(JSON.parse(sleepStr));
    } else {
      const sampleSleep = getSampleSleep('guest');
      setSleepHistory(sampleSleep);
      localStorage.setItem('fittakip_sleep_history_guest', JSON.stringify(sampleSleep));
    }

    const stepHistStr = localStorage.getItem('fittakip_step_history_guest');
    if (stepHistStr) {
      setStepHistory(JSON.parse(stepHistStr));
    } else {
      const sampleStepHist = getSampleSteps('guest');
      setStepHistory(sampleStepHist);
      localStorage.setItem('fittakip_step_history_guest', JSON.stringify(sampleStepHist));
    }

    const remindersStr = localStorage.getItem('fittakip_reminders_guest');
    if (remindersStr) {
      setReminders(JSON.parse(remindersStr));
    } else {
      const sampleReminders = getSampleReminders('guest');
      setReminders(sampleReminders);
      localStorage.setItem('fittakip_reminders_guest', JSON.stringify(sampleReminders));
    }
  };

  // Re-fetch cached steps when date shifts
  useEffect(() => {
    const userId = user?.id || 'guest';
    const stepsCached = localStorage.getItem(`fittakip_steps_${userId}_${currentDate}`);
    setStepCount(stepsCached ? parseInt(stepsCached) : 6000);
  }, [currentDate, user]);

  // Handle Login Event
  const handleLoginSuccess = (loggedInUser: { id: string; name: string; email: string }, userProfile: UserProfile) => {
    setUser(loggedInUser);
    setProfile(userProfile);
    setIsGuest(false);
    
    localStorage.setItem('fittakip_current_user', JSON.stringify(loggedInUser));
    localStorage.removeItem('fittakip_guest_mode');

    loadUserData(loggedInUser.id);
    addNotification('Hoş Geldiniz!', `Oturum başarıyla açıldı. Merhaba, ${loggedInUser.name}!`, 'meal');
  };

  // Handle Guest Sign In
  const handleContinueAsGuest = () => {
    setIsGuest(true);
    localStorage.setItem('fittakip_guest_mode', 'true');
    loadGuestData();
    addNotification('Misafir Girişi', 'Hesap oluşturmadan uygulamayı deneyimliyorsunuz.', 'water');
  };

  // Handle Sign Out
  const handleLogout = () => {
    if (confirm('Oturumu kapatmak istediğinize emin misiniz?')) {
      setUser(null);
      setProfile(null);
      setIsGuest(false);
      setDailyLogs({});
      setWeightHistory([]);
      localStorage.removeItem('fittakip_current_user');
      localStorage.removeItem('fittakip_guest_mode');
    }
  };

  // Notification Toast Simulator
  const addNotification = (title: string, body: string, type: 'water' | 'meal' | 'weight') => {
    const id = 'toast_' + Date.now();
    setToasts((prev) => [...prev, { id, title, body, type }]);
    
    // Auto remove toast in 5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Advanced features state updaters and persistence
  const getUserId = () => user?.id || 'guest';

  const handleUpdateSteps = (steps: number) => {
    setStepCount(steps);
    const userId = getUserId();
    localStorage.setItem(`fittakip_steps_${userId}_${currentDate}`, steps.toString());

    // Also update stepHistory entry for this date if it exists, or create a new one
    setStepHistory(prev => {
      const existingIdx = prev.findIndex(item => item.date === currentDate);
      let nextHist = [...prev];
      if (existingIdx !== -1) {
        nextHist[existingIdx] = { ...nextHist[existingIdx], steps };
      } else {
        nextHist.push({
          id: `st_${userId}_${Date.now()}`,
          date: currentDate,
          steps
        });
      }
      localStorage.setItem(`fittakip_step_history_${userId}`, JSON.stringify(nextHist));
      return nextHist;
    });
  };

  const handleAddStepHistoryEntry = (date: string, steps: number) => {
    const userId = getUserId();
    setStepHistory(prev => {
      const existingIdx = prev.findIndex(item => item.date === date);
      let nextHist = [...prev];
      if (existingIdx !== -1) {
        nextHist[existingIdx] = { ...nextHist[existingIdx], steps };
      } else {
        nextHist.push({
          id: `st_${userId}_${Date.now()}`,
          date,
          steps
        });
      }
      localStorage.setItem(`fittakip_step_history_${userId}`, JSON.stringify(nextHist));
      return nextHist;
    });

    // If adding step history for current date, keep in sync with active stepCount
    if (date === currentDate) {
      setStepCount(steps);
      localStorage.setItem(`fittakip_steps_${userId}_${currentDate}`, steps.toString());
    }
  };

  const handleAddSleepEntry = (date: string, duration: number, quality: 'iyi' | 'orta' | 'kotu') => {
    const userId = getUserId();
    setSleepHistory(prev => {
      const existingIdx = prev.findIndex(item => item.date === date);
      let nextHist = [...prev];
      if (existingIdx !== -1) {
        nextHist[existingIdx] = { ...nextHist[existingIdx], duration, quality };
      } else {
        nextHist.push({
          id: `sl_${userId}_${Date.now()}`,
          date,
          duration,
          quality
        });
      }
      localStorage.setItem(`fittakip_sleep_history_${userId}`, JSON.stringify(nextHist));
      return nextHist;
    });
  };

  const handleAddReminder = (newReminder: Omit<MedReminder, 'id' | 'takenDates'>) => {
    const userId = getUserId();
    setReminders(prev => {
      const nextReminders = [
        ...prev,
        {
          ...newReminder,
          id: `mr_${userId}_${Date.now()}`,
          takenDates: {}
        }
      ];
      localStorage.setItem(`fittakip_reminders_${userId}`, JSON.stringify(nextReminders));
      return nextReminders;
    });
  };

  const handleToggleReminderActive = (id: string) => {
    const userId = getUserId();
    setReminders(prev => {
      const nextReminders = prev.map(item => 
        item.id === id ? { ...item, active: !item.active } : item
      );
      localStorage.setItem(`fittakip_reminders_${userId}`, JSON.stringify(nextReminders));
      return nextReminders;
    });
  };

  const handleToggleReminderTaken = (id: string, date: string) => {
    const userId = getUserId();
    setReminders(prev => {
      const nextReminders = prev.map(item => {
        if (item.id === id) {
          const isTaken = item.takenDates[date] || false;
          return {
            ...item,
            takenDates: {
              ...item.takenDates,
              [date]: !isTaken
            }
          };
        }
        return item;
      });
      localStorage.setItem(`fittakip_reminders_${userId}`, JSON.stringify(nextReminders));
      return nextReminders;
    });
  };

  const handleDeleteReminder = (id: string) => {
    const userId = getUserId();
    setReminders(prev => {
      const nextReminders = prev.filter(item => item.id !== id);
      localStorage.setItem(`fittakip_reminders_${userId}`, JSON.stringify(nextReminders));
      return nextReminders;
    });
  };

  // Fetch current day's log
  const getTodayLog = (): DailyLog => {
    const defaultLog: DailyLog = {
      date: currentDate,
      meals: { breakfast: [], lunch: [], dinner: [], snack: [] },
      waterIntake: 0
    };
    return dailyLogs[currentDate] || defaultLog;
  };

  // Update Daily Log inside LocalStorage
  const updateDailyLog = (updatedLog: DailyLog) => {
    const nextLogs = {
      ...dailyLogs,
      [currentDate]: updatedLog,
    };
    setDailyLogs(nextLogs);

    const suffix = user?.id || 'guest';
    localStorage.setItem(`fittakip_daily_logs_${suffix}`, JSON.stringify(nextLogs));
  };

  // Water logs
  const handleUpdateWater = (amount: number) => {
    const currentLog = getTodayLog();
    const updatedLog: DailyLog = {
      ...currentLog,
      waterIntake: amount,
    };
    updateDailyLog(updatedLog);

    if (profile && amount >= profile.dailyWaterTarget && currentLog.waterIntake < profile.dailyWaterTarget) {
      addNotification('Hedefe Ulaşıldı! 💧', 'Tebrikler, bugünkü su içme hedefinizi tamamladınız!', 'water');
    }
  };

  // Meal logs: Add item
  const handleAddMealItem = (mealType: MealType, item: MealLogItem) => {
    const currentLog = getTodayLog();
    const updatedLog: DailyLog = {
      ...currentLog,
      meals: {
        ...currentLog.meals,
        [mealType]: [...currentLog.meals[mealType], item],
      },
    };
    updateDailyLog(updatedLog);
    addNotification('Yiyecek Eklendi', `${item.name} başarıyla ${mealType === 'breakfast' ? 'Kahvaltı' : mealType === 'lunch' ? 'Öğle' : mealType === 'dinner' ? 'Akşam' : 'Ara Öğün'} öğününe kaydedildi.`, 'meal');
  };

  // Meal logs: Remove item
  const handleRemoveMealItem = (mealType: MealType, itemId: string) => {
    const currentLog = getTodayLog();
    const updatedLog: DailyLog = {
      ...currentLog,
      meals: {
        ...currentLog.meals,
        [mealType]: currentLog.meals[mealType].filter((item) => item.id !== itemId),
      },
    };
    updateDailyLog(updatedLog);
  };

  // Meal logs: Edit Quantity
  const handleUpdateMealItemQuantity = (mealType: MealType, itemId: string, quantity: number) => {
    const currentLog = getTodayLog();
    const updatedLog: DailyLog = {
      ...currentLog,
      meals: {
        ...currentLog.meals,
        [mealType]: currentLog.meals[mealType].map((item) => 
          item.id === itemId ? { ...item, quantity } : item
        ),
      },
    };
    updateDailyLog(updatedLog);
  };

  // Weight logs: Add entry
  const handleAddWeight = (weight: number, dateStr: string) => {
    const newEntry: WeightHistoryEntry = {
      id: 'wt_' + Date.now(),
      date: dateStr,
      weight,
    };
    const nextHistory = [...weightHistory, newEntry];
    setWeightHistory(nextHistory);

    const suffix = user?.id || 'guest';
    localStorage.setItem(`fittakip_weight_history_${suffix}`, JSON.stringify(nextHistory));

    // If date logged is current date, we must update the current weight inside profile
    if (profile) {
      const updatedProfile: UserProfile = {
        ...profile,
        weight: dateStr === currentDate ? weight : profile.weight,
      };
      setProfile(updatedProfile);
      localStorage.setItem(`fittakip_profile_${suffix}`, JSON.stringify(updatedProfile));
    }

    addNotification('Yeni Tartım Kaydı', `${weight} kg başarıyla ${dateStr} tarihine kaydedildi.`, 'weight');
  };

  // Weight logs: Delete entry
  const handleDeleteWeight = (id: string) => {
    const nextHistory = weightHistory.filter((item) => item.id !== id);
    setWeightHistory(nextHistory);
    const suffix = user?.id || 'guest';
    localStorage.setItem(`fittakip_weight_history_${suffix}`, JSON.stringify(nextHistory));
  };

  // Save profile updates
  const handleSaveProfile = (updatedProfile: UserProfile) => {
    setProfile(updatedProfile);
    const suffix = user?.id || 'guest';
    localStorage.setItem(`fittakip_profile_${suffix}`, JSON.stringify(updatedProfile));
    setShowProfileModal(false);
    addNotification('Profil Güncellendi', 'Kişisel bilgileriniz ve hedefleriniz başarıyla güncellendi.', 'meal');
  };

  const handleEarnBadge = (badgeId: string) => {
    if (!profile) return;
    if (profile.earnedBadges?.includes(badgeId)) return;
    const updatedProfile = {
      ...profile,
      earnedBadges: [...(profile.earnedBadges || []), badgeId]
    };
    setProfile(updatedProfile);
    const suffix = user?.id || 'guest';
    localStorage.setItem(`fittakip_profile_${suffix}`, JSON.stringify(updatedProfile));
  };

  // Update water target only
  const handleUpdateWaterTarget = (newTarget: number) => {
    if (profile) {
      const updatedProfile: UserProfile = {
        ...profile,
        dailyWaterTarget: newTarget,
      };
      setProfile(updatedProfile);
      const suffix = user?.id || 'guest';
      localStorage.setItem(`fittakip_profile_${suffix}`, JSON.stringify(updatedProfile));
      addNotification('Su Hedefi Güncellendi 💧', `Günlük su içme hedefiniz ${newTarget} ml olarak güncellendi.`, 'water');
    }
  };

  // Step counter state modifier
  const handleStepChange = (steps: number) => {
    const safeSteps = Math.max(0, steps);
    setStepCount(safeSteps);
    const suffix = user?.id || 'guest';
    localStorage.setItem(`fittakip_steps_${suffix}_${currentDate}`, safeSteps.toString());
  };

  // Calculations for current day values
  const todayLog = getTodayLog();
  const caloriesConsumed = Math.round(
    Object.values(todayLog.meals).reduce(
      (grandTotal, mealList) => 
        grandTotal + mealList.reduce((mealTotal, item) => mealTotal + item.calories * item.quantity, 0),
      0
    )
  );

  // Macros totals
  const proteinConsumed = Math.round(
    Object.values(todayLog.meals).reduce(
      (sum, mealList) => sum + mealList.reduce((acc, item) => acc + item.protein * item.quantity, 0), 0
    )
  );
  const carbsConsumed = Math.round(
    Object.values(todayLog.meals).reduce(
      (sum, mealList) => sum + mealList.reduce((acc, item) => acc + item.carbs * item.quantity, 0), 0
    )
  );
  const fatConsumed = Math.round(
    Object.values(todayLog.meals).reduce(
      (sum, mealList) => sum + mealList.reduce((acc, item) => acc + item.fat * item.quantity, 0), 0
    )
  );

  // Step calorie expenditure calculation (~0.04 calories burned per step)
  const caloriesBurnedSteps = Math.round(stepCount * 0.04);
  const totalCalorieTarget = profile ? profile.dailyCalorieTarget : 2000;
  const netCalories = Math.max(0, caloriesConsumed - caloriesBurnedSteps);
  const caloriesRemaining = Math.max(0, totalCalorieTarget - netCalories);

  // Macro target estimations: Protein 30%, Carbs 40%, Fat 30% of total calories
  // Grams calculation: P = 4 kcal/g, C = 4 kcal/g, F = 9 kcal/g
  const proteinTarget = Math.round((totalCalorieTarget * 0.3) / 4);
  const carbsTarget = Math.round((totalCalorieTarget * 0.4) / 4);
  const fatTarget = Math.round((totalCalorieTarget * 0.3) / 9);

  // Switch Date Helpers
  const shiftDate = (days: number) => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + days);
    setCurrentDate(d.toISOString().split('T')[0]);
  };

  const getFormattedDateLabel = () => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    if (currentDate === today) return 'Bugün';
    if (currentDate === yesterday) return 'Dün';
    
    return new Date(currentDate).toLocaleDateString('tr-TR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const bmiInfo = profile ? getBMIInfo(profile.weight, profile.height) : null;

  // Splash Screen first
  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  // Unauthenticated view
  if (!user && !isGuest) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <AuthContainer 
          onLoginSuccess={handleLoginSuccess}
          onContinueAsGuest={handleContinueAsGuest}
        />
      </div>
    );
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300 pb-16">
        
        {/* TOP BAR / NAVIGATION */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-100 dark:border-slate-800/80 px-4 py-3 md:px-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/10">
                <Heart size={20} id="app-logo-icon" />
              </div>
              <div>
                <span className="text-xl font-black font-display tracking-tight text-slate-800 dark:text-slate-100">
                  Fit<span className="text-emerald-500">Takip</span>
                </span>
                <span className="hidden sm:inline-block ml-2 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 rounded-md">
                  Modern Sağlık Takibi
                </span>
              </div>
            </div>

            {/* Date Switcher */}
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-950/80 px-3 py-1.5 rounded-2xl border border-slate-100 dark:border-slate-800/50">
              <button 
                onClick={() => shiftDate(-1)}
                className="p-1 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="flex items-center gap-1">
                <Calendar size={13} className="text-emerald-500" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 select-none min-w-[70px] text-center">
                  {getFormattedDateLabel()}
                </span>
              </div>
              <button 
                onClick={() => shiftDate(1)}
                className="p-1 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* User details and toggles */}
            <div className="flex items-center gap-3">
              {/* Profile Config */}
              <button
                onClick={() => setShowProfileModal(true)}
                className="p-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-2xl border border-slate-100 dark:border-slate-800/50 flex items-center gap-1.5 text-xs font-bold transition-all"
                title="Profil Ayarları"
              >
                <User size={15} />
                <span className="hidden md:inline">{user ? user.name : 'Misafir Kullanıcı'}</span>
              </button>

              {/* Dark mode switch */}
              <button
                onClick={toggleTheme}
                className="p-2.5 bg-slate-50 dark:bg-slate-800 text-slate-500 hover:text-amber-500 dark:text-slate-400 dark:hover:text-amber-400 rounded-2xl border border-slate-100 dark:border-slate-800/50 transition-colors"
                title="Karanlık/Aydınlık Tema"
              >
                {darkMode ? <Sun size={15} /> : <Moon size={15} />}
              </button>

              {/* Log out */}
              <button
                onClick={handleLogout}
                className="p-2.5 bg-red-50 dark:bg-red-950/20 text-red-500 hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-2xl transition-colors"
                title="Çıkış Yap"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </header>

        {/* IN-APP TOAST NOTIFICATION STREAM */}
        <div id="toast-container" className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-full">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="p-4 bg-slate-900/95 dark:bg-slate-800/95 text-white rounded-2xl shadow-2xl flex items-start gap-3 border border-slate-800/60 transition-all animate-bounce"
            >
              <div className="mt-0.5 text-emerald-400">
                <CheckCircle size={18} />
              </div>
              <div className="flex-1">
                <h4 className="text-xs font-black">{toast.title}</h4>
                <p className="text-[11px] text-slate-300 font-medium leading-normal">{toast.body}</p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-[10px] text-slate-400 hover:text-white font-bold"
              >
                Kapat
              </button>
            </div>
          ))}
        </div>

        {/* MAIN BODY LAYOUT */}
        <main className="max-w-7xl mx-auto px-4 py-6 md:px-8 space-y-6">
          
          {/* WELCOME / SUMMARY HEADER */}
          <section className="bg-linear-to-r from-emerald-600 to-teal-700 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_107%,rgba(255,255,255,0.08)_0%,rgba(255,255,255,0)_50%)] pointer-events-none" />
            
            <div className="space-y-2 z-10">
              <h2 className="text-2xl md:text-3xl font-black font-display tracking-tight flex items-center gap-2">
                <span>Merhaba, {user ? user.name : 'Sağlıklı Yaşam Misafiri'}</span>
                <Sparkles className="text-yellow-300 animate-spin-slow" size={24} />
              </h2>
              <p className="text-sm text-emerald-50/90 max-w-xl font-medium">
                Kilo, kalori ve hidrasyon hedeflerinize emin adımlarla ilerleyin. Bugün attığınız adımlar yarının harika motivasyonudur!
              </p>
            </div>

            {/* Short quick metrics in welcome panel */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 z-10">
              <div className="bg-white/10 backdrop-blur-xs p-3.5 rounded-2xl border border-white/10 text-center">
                <span className="block text-[10px] text-emerald-100 font-semibold uppercase tracking-wider">Hedef Kilo</span>
                <span className="text-lg font-black font-mono">{profile ? profile.targetWeight : 70} kg</span>
              </div>
              <div className="bg-white/10 backdrop-blur-xs p-3.5 rounded-2xl border border-white/10 text-center">
                <span className="block text-[10px] text-emerald-100 font-semibold uppercase tracking-wider">Güncel BMI</span>
                <span className="text-lg font-black font-mono">{bmiInfo ? bmiInfo.bmi : 22}</span>
              </div>
              <div className="bg-white/10 backdrop-blur-xs p-3.5 rounded-2xl border border-white/10 text-center col-span-2 md:col-span-1">
                <span className="block text-[10px] text-emerald-100 font-semibold uppercase tracking-wider">Durum</span>
                <span className="text-xs font-black uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full inline-block mt-1">
                  {bmiInfo ? bmiInfo.label : 'Normal'}
                </span>
              </div>
            </div>
          </section>

          {/* TAB NAVIGATION FOR TRACKER VS COMPETITIONS VS COACH */}
          <div className="flex flex-wrap gap-2 border-b border-slate-100 dark:border-slate-800 pb-1">
            <button
              onClick={() => setActiveAppTab('tracker')}
              className={`pb-3 px-4 font-bold text-sm transition-all relative flex items-center gap-2 cursor-pointer ${
                activeAppTab === 'tracker'
                  ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
              }`}
            >
              <Activity size={16} />
              <span>Diyet & Kalori</span>
              {activeAppTab === 'tracker' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 dark:bg-emerald-400 rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveAppTab('activity')}
              className={`pb-3 px-4 font-bold text-sm transition-all relative flex items-center gap-2 cursor-pointer ${
                activeAppTab === 'activity'
                  ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
              }`}
            >
              <Footprints size={16} />
              <span>Aktivite & Adım</span>
              {activeAppTab === 'activity' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 dark:bg-emerald-400 rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveAppTab('sleep')}
              className={`pb-3 px-4 font-bold text-sm transition-all relative flex items-center gap-2 cursor-pointer ${
                activeAppTab === 'sleep'
                  ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
              }`}
            >
              <Moon size={16} />
              <span>Uyku Düzeni</span>
              {activeAppTab === 'sleep' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 dark:bg-emerald-400 rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveAppTab('reminders')}
              className={`pb-3 px-4 font-bold text-sm transition-all relative flex items-center gap-2 cursor-pointer ${
                activeAppTab === 'reminders'
                  ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
              }`}
            >
              <Pill size={16} />
              <span>İlaç Hatırlatıcı</span>
              {activeAppTab === 'reminders' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 dark:bg-emerald-400 rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveAppTab('report')}
              className={`pb-3 px-4 font-bold text-sm transition-all relative flex items-center gap-2 cursor-pointer ${
                activeAppTab === 'report'
                  ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
              }`}
            >
              <FileText size={16} />
              <span>PDF Raporu</span>
              {activeAppTab === 'report' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 dark:bg-emerald-400 rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveAppTab('coach')}
              className={`pb-3 px-4 font-bold text-sm transition-all relative flex items-center gap-2 cursor-pointer ${
                activeAppTab === 'coach'
                  ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
              }`}
            >
              <Sparkles size={16} className="text-indigo-500 animate-pulse" />
              <span>Yapay Zeka Koçu</span>
              {activeAppTab === 'coach' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 dark:bg-emerald-400 rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveAppTab('competition')}
              className={`pb-3 px-4 font-bold text-sm transition-all relative flex items-center gap-2 cursor-pointer ${
                activeAppTab === 'competition'
                  ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
              }`}
            >
              <Trophy size={16} />
              <span>Yarışmalar</span>
              {activeAppTab === 'competition' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 dark:bg-emerald-400 rounded-full" />
              )}
            </button>
          </div>

          {activeAppTab === 'tracker' ? (
            <>
              {/* TEK EKRANDA SAĞLIK ÖZETİ (QUICK GLANCE DASHBOARD) */}
              <section className="grid grid-cols-1 gap-6">
                <QuickGlanceDashboard
                  profile={profile}
                  dailyLog={getTodayLog()}
                  stepCount={stepCount}
                  weightHistory={weightHistory}
                  onAddWaterShortcut={(amount) => handleUpdateWater(getTodayLog().waterIntake + amount)}
                  onOpenProfile={() => setShowProfileModal(true)}
                />
              </section>

              {/* KİŞİSEL MOTİVASYON VE DESTEK SİSTEMİ */}
              <section className="grid grid-cols-1 gap-6">
                <MotivationPanel
                  profile={profile}
                  dailyLogs={dailyLogs}
                  currentWater={todayLog.waterIntake}
                  waterTarget={profile ? profile.dailyWaterTarget : 2500}
                  stepCount={stepCount}
                  weightHistory={weightHistory}
                  onTriggerNotification={addNotification}
                  onEarnBadge={handleEarnBadge}
                />
              </section>

              {/* DASHBOARD GRID: STATS, MACROS, WATER, STEPS */}
              <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
                
                {/* 1. CALORIE PROGRESS RING (5 cols) */}
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 font-display flex items-center gap-1.5 mb-1">
                      <Flame className="text-emerald-500" size={18} /> Kalori Dengesi
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Hedeflenen ve kalan kalori özeti</p>
                  </div>

                  {/* Big Calorie Progress Visual */}
                  <div className="flex flex-col items-center my-6">
                    <div className="relative w-44 h-44 flex items-center justify-center">
                      {/* Calorie circle progression */}
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="88"
                          cy="88"
                          r="76"
                          className="stroke-slate-100 dark:stroke-slate-800"
                          strokeWidth="11"
                          fill="transparent"
                        />
                        <circle
                          cx="88"
                          cy="88"
                          r="76"
                          className="stroke-emerald-500 dark:stroke-emerald-400 transition-all duration-500 ease-out"
                          strokeWidth="11"
                          fill="transparent"
                          strokeDasharray={477}
                          strokeDashoffset={Math.max(0, 477 - (477 * Math.min(caloriesConsumed, totalCalorieTarget)) / totalCalorieTarget)}
                          strokeLinecap="round"
                        />
                      </svg>
                      
                      {/* Circle inner text */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-black text-slate-800 dark:text-slate-100 font-mono">
                          {caloriesRemaining}
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                          kcal Kalan
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Math Summary */}
                  <div className="grid grid-cols-3 gap-2 text-center border-t border-slate-50 dark:border-slate-800/60 pt-4">
                    <div className="p-1">
                      <span className="block text-[10px] text-slate-400 font-bold uppercase">Hedef</span>
                      <span className="text-sm font-black font-mono text-slate-700 dark:text-slate-200">{totalCalorieTarget}</span>
                    </div>
                    <div className="p-1 border-x border-slate-50 dark:border-slate-800/60">
                      <span className="block text-[10px] text-slate-400 font-bold uppercase">Alınan</span>
                      <span className="text-sm font-black font-mono text-emerald-600 dark:text-emerald-400">{caloriesConsumed}</span>
                    </div>
                    <div className="p-1">
                      <span className="block text-[10px] text-slate-400 font-bold uppercase">Yakılan</span>
                      <span className="text-sm font-black font-mono text-rose-500">{caloriesBurnedSteps}</span>
                    </div>
                  </div>
                </div>

                {/* 2. MACROS PROGRESS BARS (4 cols) */}
                <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 font-display flex items-center gap-1.5 mb-1">
                      <Dribbble className="text-emerald-500" size={18} /> Günlük Makrolar
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Protein, Karbonhidrat ve Yağ dağılımı</p>
                  </div>

                  {/* Macros progress list */}
                  <div className="space-y-5 my-4">
                    {/* Protein */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-700 dark:text-slate-300">Protein (Kas Gelişimi)</span>
                        <span className="font-mono text-slate-500 dark:text-slate-400">
                          <strong className="text-blue-500">{proteinConsumed}g</strong> / {proteinTarget}g
                        </span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.round((proteinConsumed / proteinTarget) * 100))}%` }}
                        />
                      </div>
                    </div>

                    {/* Carbohydrates */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-700 dark:text-slate-300">Karbonhidrat (Enerji)</span>
                        <span className="font-mono text-slate-500 dark:text-slate-400">
                          <strong className="text-amber-500">{carbsConsumed}g</strong> / {carbsTarget}g
                        </span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-amber-500 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.round((carbsConsumed / carbsTarget) * 100))}%` }}
                        />
                      </div>
                    </div>

                    {/* Fats */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-700 dark:text-slate-300">Yağ (Hormon & Beyin)</span>
                        <span className="font-mono text-slate-500 dark:text-slate-400">
                          <strong className="text-red-400">{fatConsumed}g</strong> / {fatTarget}g
                        </span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-red-400 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.round((fatConsumed / fatTarget) * 100))}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-2xl text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1.5 border border-slate-100/50 dark:border-slate-800/50">
                    <Info size={14} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                    <p>Makrolarınız günlük hedef kalorinize ({totalCalorieTarget} kcal) göre sağlıklı oranlarda hesaplanmıştır.</p>
                  </div>
                </div>

                {/* 3. STEP COUNTER & TRACKER (3 cols) */}
                <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 font-display flex items-center gap-1.5 mb-1">
                      <Footprints className="text-emerald-500" size={18} /> Adım Sayacı
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Günlük adım ve yakılan kalori</p>
                  </div>

                  <div className="my-5 text-center space-y-4">
                    <div className="inline-flex p-4 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full">
                      <Footprints size={36} className="animate-pulse" />
                    </div>
                    
                    <div>
                      <span className="block text-2xl font-black font-mono text-slate-800 dark:text-slate-100">
                        {stepCount.toLocaleString('tr-TR')}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                        Adım Atıldı
                      </span>
                    </div>

                    {/* Steps Controller Slider */}
                    <div className="space-y-1 px-2">
                      <input
                        type="range"
                        min="0"
                        max="25000"
                        step="500"
                        value={stepCount}
                        onChange={(e) => handleStepChange(parseInt(e.target.value) || 0)}
                        className="w-full accent-emerald-500 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                        <span>0</span>
                        <span>Hedef: 10k</span>
                        <span>25k</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-rose-500/5 dark:bg-rose-500/10 border border-rose-500/10 rounded-2xl text-center">
                    <span className="block text-[10px] text-rose-500 font-bold uppercase tracking-wider">Yakılan Aktif Kalori</span>
                    <span className="text-sm font-black font-mono text-rose-600 dark:text-rose-400">-{caloriesBurnedSteps} kcal</span>
                  </div>
                </div>

              </section>

              {/* WATER TRACKER PANEL (Drawn on full width dynamically inside grid) */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 space-y-6">
                  {/* MEAL LOGGER INTEGRATION */}
                  <MealTracker
                    currentDate={currentDate}
                    loggedMeals={todayLog.meals}
                    onAddMealItem={handleAddMealItem}
                    onRemoveMealItem={handleRemoveMealItem}
                    onUpdateMealItemQuantity={handleUpdateMealItemQuantity}
                    onTriggerNotification={addNotification}
                  />

                  {/* BARCODE SCANNING INTEGRATION */}
                  <BarcodeScanner
                    onAddFood={(mealType, foodItem, qty) => {
                      const mealItem: MealLogItem = {
                        ...foodItem,
                        quantity: qty || 1,
                        loggedAt: new Date().toISOString()
                      };
                      handleAddMealItem(mealType, mealItem);
                    }}
                  />
                </div>
                
                <div className="lg:col-span-4">
                  {/* WATER INTEGRATION */}
                  <WaterTracker
                    currentWater={todayLog.waterIntake}
                    waterTarget={profile ? profile.dailyWaterTarget : 2500}
                    onUpdateWater={handleUpdateWater}
                    userWeight={profile ? profile.weight : 70}
                    userHeight={profile ? profile.height : 172}
                    onUpdateWaterTarget={handleUpdateWaterTarget}
                    onTriggerNotification={addNotification}
                    profile={profile}
                    onUpdateProfile={handleSaveProfile}
                    dailyLogs={dailyLogs}
                    currentDate={currentDate}
                  />
                </div>
              </section>

              {/* KILO VE İLERLEME GRAFİĞİ */}
              <section className="grid grid-cols-1 gap-6">
                <WeightTracker
                  weightHistory={weightHistory}
                  currentWeight={profile ? profile.weight : 70}
                  targetWeight={profile ? (profile.targetWeight || profile.weight) : 70}
                  onAddWeight={handleAddWeight}
                  onDeleteWeight={handleDeleteWeight}
                />
              </section>

              {/* HATIRLATICILAR & BİLDİRİMLER */}
              <section className="grid grid-cols-1 gap-6">
                <Reminders 
                  onTriggerNotification={addNotification}
                />
              </section>
            </>
          ) : activeAppTab === 'activity' ? (
            <section className="grid grid-cols-1 gap-6 animate-fade-in">
              <ActivityTracker
                stepCount={stepCount}
                onUpdateSteps={handleUpdateSteps}
                stepHistory={stepHistory}
                onAddStepHistoryEntry={handleAddStepHistoryEntry}
                onTriggerNotification={addNotification}
              />
            </section>
          ) : activeAppTab === 'sleep' ? (
            <section className="grid grid-cols-1 gap-6 animate-fade-in">
              <SleepTracker
                sleepHistory={sleepHistory}
                onAddSleepEntry={handleAddSleepEntry}
                onTriggerNotification={addNotification}
              />
            </section>
          ) : activeAppTab === 'reminders' ? (
            <section className="grid grid-cols-1 gap-6 animate-fade-in">
              <MedReminderPanel
                reminders={reminders}
                onAddReminder={handleAddReminder}
                onToggleReminderActive={handleToggleReminderActive}
                onToggleReminderTaken={handleToggleReminderTaken}
                onDeleteReminder={handleDeleteReminder}
                onTriggerNotification={addNotification}
              />
            </section>
          ) : activeAppTab === 'report' ? (
            <section className="grid grid-cols-1 gap-6 animate-fade-in">
              <HealthReportExporter
                profile={profile}
                dailyLogs={Object.values(dailyLogs)}
                weightHistory={weightHistory}
                sleepHistory={sleepHistory}
                stepHistory={stepHistory}
                reminders={reminders}
              />
            </section>
          ) : activeAppTab === 'coach' ? (
            <section className="grid grid-cols-1 gap-6 animate-fade-in">
              <AICoachPanel
                profile={profile}
                todayLog={todayLog}
                stepCount={stepCount}
                onTriggerNotification={addNotification}
                dailyLogs={dailyLogs}
                weightHistory={weightHistory}
              />
            </section>
          ) : (
            <section className="grid grid-cols-1 gap-6">
              <CompetitionSection
                profile={profile}
                onUpdateProfile={handleSaveProfile}
                currentWater={todayLog.waterIntake}
                waterTarget={profile ? profile.dailyWaterTarget : 2500}
                stepCount={stepCount}
                weightHistory={weightHistory}
                dailyLogs={dailyLogs}
              />
            </section>
          )}

        </main>

        {/* PROFESSIONAL FOOTER WITH STORES AND LEGALS LINKS */}
        <footer className="mt-12 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 py-8 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-md">
                <Heart size={16} />
              </div>
              <span className="font-extrabold text-slate-700 dark:text-slate-300">
                Fit<span className="text-emerald-500">Takip</span>
              </span>
              <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full font-semibold">
                v1.0.0
              </span>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 font-bold">
              <button 
                onClick={() => {
                  setStoreLegalsTab('store');
                  setShowStoreLegalsModal(true);
                }}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
              >
                Mağaza Hazırlık Metinleri
              </button>
              <button 
                onClick={() => {
                  setStoreLegalsTab('privacy');
                  setShowStoreLegalsModal(true);
                }}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
              >
                Gizlilik Politikası
              </button>
              <button 
                onClick={() => {
                  setStoreLegalsTab('terms');
                  setShowStoreLegalsModal(true);
                }}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
              >
                Kullanım Şartları
              </button>
            </div>

            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              © 2026 FitTakip. Tüm hakları saklıdır. %100 Güvenli ve Yerel Veri Depolama.
            </p>
          </div>
        </footer>

        {/* PROFILE MODAL POPUP */}
        {showProfileModal && (
          <UserProfileModal
            currentProfile={profile}
            onSave={handleSaveProfile}
            onClose={() => setShowProfileModal(false)}
          />
        )}

        {/* STORE METADATA & LEGALS MODAL POPUP */}
        {showStoreLegalsModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-900 shadow-2xl">
              <StoreAssetsAndLegals 
                defaultTab={storeLegalsTab} 
                onClose={() => setShowStoreLegalsModal(false)} 
              />
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
