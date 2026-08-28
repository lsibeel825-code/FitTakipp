import React, { useState, useEffect } from 'react';
import { Sparkles, Loader2, Apple, CheckSquare, Square, Trash2, Plus, RefreshCw, Calendar, Flame, Droplet, Footprints, AlertCircle, ShoppingCart, Bell, Check, ChevronRight, BookOpen, Send, MessageSquare, ShieldCheck, HelpCircle, Star, Heart } from 'lucide-react';
import { UserProfile, DailyLog } from '../types';
import { Reminders } from './Reminders';

interface AICoachPanelProps {
  profile: UserProfile | null;
  todayLog: DailyLog;
  stepCount: number;
  onTriggerNotification: (title: string, body: string, type: 'water' | 'meal' | 'weight') => void;
  dailyLogs: Record<string, DailyLog>;
  weightHistory: any[];
}

interface CoachAdvice {
  dailyMotivation: string;
  bmiAnalysis: string;
  nutritionPlan: string;
  sampleMeals: Array<{
    mealType: string;
    foodSuggestion: string;
    portion: string;
    benefits: string;
    calories: number;
  }>;
}

interface ShoppingItem {
  id: string;
  name: string;
  reason: string;
  checked: boolean;
}

interface ShoppingCategory {
  category: string;
  items: ShoppingItem[];
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const AICoachPanel: React.FC<AICoachPanelProps> = ({
  profile,
  todayLog,
  stepCount,
  onTriggerNotification,
  dailyLogs,
  weightHistory,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'coach' | 'chat' | 'shopping' | 'reminders' | 'calendar' | 'library'>('coach');
  const [coachAdvice, setCoachAdvice] = useState<CoachAdvice | null>(null);
  const [isCoachLoading, setIsCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);

  // AI Q&A Assistant States
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [currentChatInput, setCurrentChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Health Library States
  const [customArticle, setCustomArticle] = useState<string | null>(null);
  const [isArticleLoading, setIsArticleLoading] = useState(false);
  const [articleError, setArticleError] = useState<string | null>(null);

  // Selected calendar day history details state
  const [selectedHistoryDate, setSelectedHistoryDate] = useState<string>('');

  // Shopping List States
  const [shoppingCategories, setShoppingCategories] = useState<ShoppingCategory[]>([]);
  const [isShoppingLoading, setIsShoppingLoading] = useState(false);
  const [shoppingError, setShoppingError] = useState<string | null>(null);
  const [newCustomItem, setNewCustomItem] = useState('');
  const [newCustomCategory, setNewCustomCategory] = useState('Diğer');

  // Load from LocalStorage on mount
  useEffect(() => {
    const savedCoach = localStorage.getItem('fittakip_coach_advice');
    if (savedCoach) {
      try {
        setCoachAdvice(JSON.parse(savedCoach));
      } catch (e) {
        console.error(e);
      }
    }

    const savedChat = localStorage.getItem('fittakip_chat_messages');
    if (savedChat) {
      try {
        setChatMessages(JSON.parse(savedChat));
      } catch (e) {
        console.error(e);
      }
    } else {
      // Default initial welcome message
      const welcome: ChatMessage[] = [
        {
          id: 'welcome-1',
          role: 'assistant',
          text: 'Merhaba! Ben sizin kişisel yapay zeka sağlık asistanınızım. Beslenme, egzersiz planlaması, kalori hesabı veya sağlıklı yaşamla ilgili merak ettiğiniz her şeyi bana sorabilirsiniz. Nasıl yardımcı olabilirim?',
          timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
        }
      ];
      setChatMessages(welcome);
      localStorage.setItem('fittakip_chat_messages', JSON.stringify(welcome));
    }

    const savedArticle = localStorage.getItem('fittakip_custom_article');
    if (savedArticle) {
      setCustomArticle(savedArticle);
    }

    const savedShopping = localStorage.getItem('fittakip_shopping_list');
    if (savedShopping) {
      try {
        setShoppingCategories(JSON.parse(savedShopping));
      } catch (e) {
        console.error(e);
      }
    } else {
      // Default initial list
      const defaultList: ShoppingCategory[] = [
        {
          category: '🥬 Taze Sebzeler & Yeşillikler',
          items: [
            { id: 'shop-1', name: 'Brokoli', reason: 'Yüksek lif oranı ile sindirimi kolaylaştırır ve tok tutar.', checked: false },
            { id: 'shop-2', name: 'Ispanak', reason: 'Demir ve magnezyum deposu, kas fonksiyonlarını destekler.', checked: false },
            { id: 'shop-3', name: 'Avokado', reason: 'Sağlıklı yağlar barındırır, kalp dostudur.', checked: false },
          ]
        },
        {
          category: '🍳 Kaliteli Proteinler',
          items: [
            { id: 'shop-4', name: 'Yumurta', reason: 'Kas yapımını destekleyen en kaliteli protein kaynağıdır.', checked: false },
            { id: 'shop-5', name: 'Tavuk Göğsü', reason: 'Düşük yağ, yüksek protein oranı ile kilo yönetimine yardımcı olur.', checked: false },
            { id: 'shop-6', name: 'Süzme Lor Peyniri', reason: 'Kazein proteini içerir, uzun süre tok kalmayı sağlar.', checked: false },
          ]
        },
        {
          category: '🌾 Kompleks Karbonhidratlar',
          items: [
            { id: 'shop-7', name: 'Yulaf Ezmesi', reason: 'Yavaş sindirilen lifli karbonhidrat, kan şekerini dengeler.', checked: false },
            { id: 'shop-8', name: 'Kinoa', reason: 'Hem protein hem lif açısından zengin glütensiz bir tahıl.', checked: false },
          ]
        }
      ];
      setShoppingCategories(defaultList);
      localStorage.setItem('fittakip_shopping_list', JSON.stringify(defaultList));
    }
  }, []);

  // Save Shopping List to LocalStorage
  const saveShoppingList = (updated: ShoppingCategory[]) => {
    setShoppingCategories(updated);
    localStorage.setItem('fittakip_shopping_list', JSON.stringify(updated));
  };

  // Calculate Consumed Calories for advice context
  const getConsumedCalories = () => {
    let sum = 0;
    if (todayLog && todayLog.meals) {
      const keys = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
      keys.forEach((key) => {
        const mealItems = todayLog.meals[key] || [];
        mealItems.forEach((item) => {
          sum += (item.calories * (item.quantity || 1));
        });
      });
    }
    return Math.round(sum);
  };

  // Get Diet Goal Turkish Label
  const getGoalLabel = (goal?: string) => {
    switch (goal) {
      case 'kilo_ver': return 'Kilo Verme';
      case 'kilo_al': return 'Kilo Alma';
      case 'kilo_koru': return 'Formu Koruma';
      default: return 'Formu Koruma';
    }
  };

  // Fetch Coach Advice from server
  const fetchCoachAdvice = async (force: boolean = false) => {
    if (isCoachLoading) return;
    if (!force && coachAdvice) return; // Prevent unnecessary calls

    setIsCoachLoading(true);
    setCoachError(null);

    try {
      const consumedCalories = getConsumedCalories();
      const currentWater = todayLog ? todayLog.waterIntake : 0;

      const response = await fetch('/api/coach-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'advice',
          profile,
          trackingData: {
            consumedCalories,
            currentWater,
            stepCount,
          }
        })
      });

      if (!response.ok) {
        throw new Error('Koç tavsiyesi alınırken bir hata oluştu.');
      }

      const data = await response.json();
      setCoachAdvice(data);
      localStorage.setItem('fittakip_coach_advice', JSON.stringify(data));

      onTriggerNotification(
        'Koç Önerileri Güncellendi! 🧠',
        'Yapay zeka koçunuz günlük motivasyonunuzu ve beslenme planınızı hazırladı.',
        'meal'
      );
    } catch (err: any) {
      console.error(err);
      setCoachError(err.message || 'Öneriler yüklenirken bir sorun oluştu. Lütfen daha sonra tekrar deneyin.');
    } finally {
      setIsCoachLoading(false);
    }
  };

  // Generate Healthy Shopping List
  const generateShoppingList = async () => {
    setIsShoppingLoading(true);
    setShoppingError(null);

    try {
      const response = await fetch('/api/coach-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'shopping',
          profile,
        })
      });

      if (!response.ok) {
        throw new Error('Alışveriş listesi oluşturulurken hata meydana geldi.');
      }

      const data = await response.json();
      if (data.shoppingList && Array.isArray(data.shoppingList)) {
        const formatted: ShoppingCategory[] = data.shoppingList.map((cat: any, idx: number) => ({
          category: cat.category,
          items: cat.items.map((item: any, itemIdx: number) => ({
            id: `ai-shop-${Date.now()}-${idx}-${itemIdx}`,
            name: item.name,
            reason: item.reason,
            checked: false,
          }))
        }));

        saveShoppingList(formatted);
        onTriggerNotification(
          'Alışveriş Listesi Hazır! 🛒',
          'Hedeflerinize birebir uyumlu taze alışveriş listeniz yapay zeka tarafından oluşturuldu.',
          'water'
        );
      } else {
        throw new Error('Uyumsuz veri biçimi.');
      }
    } catch (err: any) {
      console.error(err);
      setShoppingError(err.message || 'Alışveriş listesi oluşturulurken hata oluştu.');
    } finally {
      setIsShoppingLoading(false);
    }
  };

  // Toggle checklist item
  const toggleShoppingItem = (categoryId: number, itemId: string) => {
    const updated = [...shoppingCategories];
    const category = updated[categoryId];
    category.items = category.items.map((item) => {
      if (item.id === itemId) {
        return { ...item, checked: !item.checked };
      }
      return item;
    });
    saveShoppingList(updated);
  };

  // Delete checklist item
  const deleteShoppingItem = (categoryId: number, itemId: string) => {
    const updated = [...shoppingCategories];
    updated[categoryId].items = updated[categoryId].items.filter((item) => item.id !== itemId);
    
    // Remove empty categories
    const cleaned = updated.filter((cat) => cat.items.length > 0);
    saveShoppingList(cleaned);
  };

  // Add custom manual item
  const addCustomShoppingItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomItem.trim()) return;

    const newItem: ShoppingItem = {
      id: `custom-shop-${Date.now()}`,
      name: newCustomItem.trim(),
      reason: 'Kullanıcı tarafından el ile eklendi.',
      checked: false,
    };

    const updated = [...shoppingCategories];
    const existingCat = updated.find((cat) => cat.category.toLowerCase().includes(newCustomCategory.toLowerCase()) || cat.category === newCustomCategory);

    if (existingCat) {
      existingCat.items.push(newItem);
    } else {
      updated.push({
        category: newCustomCategory,
        items: [newItem]
      });
    }

    saveShoppingList(updated);
    setNewCustomItem('');
    onTriggerNotification('Öğe Eklendi', `"${newItem.name}" alışveriş listenize eklendi.`, 'water');
  };

  // AI Chat Assistant Send Message
  const sendChatMessage = async (customText?: string) => {
    const textToSend = customText !== undefined ? customText : currentChatInput;
    if (!textToSend.trim() || isChatLoading) return;

    const userMsg: ChatMessage = {
      id: `chat-usr-${Date.now()}`,
      role: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...chatMessages, userMsg];
    setChatMessages(updatedMessages);
    localStorage.setItem('fittakip_chat_messages', JSON.stringify(updatedMessages));
    if (customText === undefined) {
      setCurrentChatInput('');
    }
    setIsChatLoading(true);
    setChatError(null);

    try {
      // Keep only last 10 messages for prompt history context to be efficient
      const historyContext = chatMessages.slice(-10).map(msg => ({
        role: msg.role,
        text: msg.text
      }));

      const response = await fetch('/api/chat-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend.trim(),
          history: historyContext,
          profile
        })
      });

      if (!response.ok) {
        throw new Error('Asistan yanıtı alınırken bir sorun oluştu.');
      }

      const data = await response.json();
      const assistantMsg: ChatMessage = {
        id: `chat-ast-${Date.now()}`,
        role: 'assistant',
        text: data.text,
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      };

      const finalMessages = [...updatedMessages, assistantMsg];
      setChatMessages(finalMessages);
      localStorage.setItem('fittakip_chat_messages', JSON.stringify(finalMessages));
    } catch (err: any) {
      console.error(err);
      setChatError(err.message || 'Yanıt alınamadı. Lütfen internet bağlantınızı ve ayarlarınızı kontrol edin.');
    } finally {
      setIsChatLoading(false);
    }
  };

  const clearChatHistory = () => {
    if (confirm('Sohbet geçmişini silmek istediğinize emin misiniz?')) {
      const welcome: ChatMessage[] = [
        {
          id: 'welcome-1',
          role: 'assistant',
          text: 'Merhaba! Ben sizin kişisel yapay zeka sağlık asistanınızım. Beslenme, egzersiz planlaması, kalori hesabı veya sağlıklı yaşamla ilgili merak ettiğiniz her şeyi bana sorabilirsiniz. Nasıl yardımcı olabilirim?',
          timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
        }
      ];
      setChatMessages(welcome);
      localStorage.setItem('fittakip_chat_messages', JSON.stringify(welcome));
    }
  };

  // Health Library AI Article Generator
  const generateCustomHealthArticle = async (topic: string) => {
    if (!topic.trim() || isArticleLoading) return;
    setIsArticleLoading(true);
    setArticleError(null);

    try {
      const response = await fetch('/api/chat-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Bana "${topic}" hakkında başlıkları, alt başlıkları ve maddeleri olan, son derece detaylı, bilgilendirici, bilimsel temellere dayanan profesyonel bir diyetisyen sağlık makalesi yazar mısın? Çıktıyı düzgün bir biçimlendirmeyle Türkçe olarak ver.`,
          profile
        })
      });

      if (!response.ok) {
        throw new Error('Makale üretilirken bir hata oluştu.');
      }

      const data = await response.json();
      setCustomArticle(data.text);
      localStorage.setItem('fittakip_custom_article', data.text);
      onTriggerNotification(
        'Özel Sağlık Makaleniz Hazır! 📚',
        `"${topic}" konulu kişiselleştirilmiş makaleniz başarıyla oluşturuldu.`,
        'meal'
      );
    } catch (err: any) {
      console.error(err);
      setArticleError(err.message || 'Yapay zeka makaleyi oluşturamadı.');
    } finally {
      setIsArticleLoading(false);
    }
  };

  // Trigger initial fetch of coach advice if empty
  useEffect(() => {
    if (activeSubTab === 'coach' && !coachAdvice) {
      fetchCoachAdvice();
    }
  }, [activeSubTab]);

  return (
    <div className="bg-slate-50/20 dark:bg-slate-900/10 rounded-3xl p-1 space-y-6">
      
      {/* Tab Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl">
            <Sparkles size={20} className="animate-pulse" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-800 dark:text-slate-100 font-display text-base">🤖 AI Kişisel Sağlık Koçu</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Verilerinize göre özelleştirilmiş beslenme ve yaşam koçluğu</p>
          </div>
        </div>

        {/* Sub Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-900/60 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800/60 w-full lg:w-auto">
          <button
            onClick={() => setActiveSubTab('coach')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 flex-1 sm:flex-initial justify-center ${
              activeSubTab === 'coach'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Sparkles size={13} />
            <span>Sağlık Koçu</span>
          </button>
          <button
            onClick={() => setActiveSubTab('chat')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 flex-1 sm:flex-initial justify-center ${
              activeSubTab === 'chat'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <MessageSquare size={13} />
            <span>AI Asistan</span>
          </button>
          <button
            onClick={() => setActiveSubTab('library')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 flex-1 sm:flex-initial justify-center ${
              activeSubTab === 'library'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <BookOpen size={13} />
            <span>Sağlık Kütüphanesi</span>
          </button>
          <button
            onClick={() => setActiveSubTab('calendar')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 flex-1 sm:flex-initial justify-center ${
              activeSubTab === 'calendar'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Calendar size={13} />
            <span>Geçmiş & Takvim</span>
          </button>
          <button
            onClick={() => setActiveSubTab('shopping')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 flex-1 sm:flex-initial justify-center ${
              activeSubTab === 'shopping'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <ShoppingCart size={13} />
            <span>Alışveriş</span>
          </button>
          <button
            onClick={() => setActiveSubTab('reminders')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 flex-1 sm:flex-initial justify-center ${
              activeSubTab === 'reminders'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Bell size={13} />
            <span>Hatırlatıcılar</span>
          </button>
        </div>
      </div>

      {/* 1. HEALTH COACH ADVICE SUB-TAB */}
      {activeSubTab === 'coach' && (
        <div className="space-y-6">
          {/* Quick User Context Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-2xl flex items-center gap-2.5">
              <div className="p-2 bg-amber-50 dark:bg-amber-950/40 text-amber-500 rounded-xl">
                <Flame size={16} />
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 font-bold">ALINAN ENERJİ</span>
                <span className="text-sm font-black text-slate-800 dark:text-slate-200 font-mono">
                  {getConsumedCalories()} / {profile?.dailyCalorieTarget || 2000} kcal
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-2xl flex items-center gap-2.5">
              <div className="p-2 bg-blue-50 dark:bg-blue-950/40 text-blue-500 rounded-xl">
                <Droplet size={16} />
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 font-bold">SU TÜKETİMİ</span>
                <span className="text-sm font-black text-slate-800 dark:text-slate-200 font-mono">
                  {todayLog ? todayLog.waterIntake : 0} / {profile?.dailyWaterTarget || 2500} ml
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-2xl flex items-center gap-2.5">
              <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 rounded-xl">
                <Footprints size={16} />
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 font-bold">BUGÜNKÜ ADIM</span>
                <span className="text-sm font-black text-slate-800 dark:text-slate-200 font-mono">
                  {stepCount.toLocaleString('tr-TR')} adım
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-2xl flex items-center gap-2.5">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 rounded-xl">
                <Calendar size={16} />
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 font-bold">HEDEF SEÇİMİ</span>
                <span className="text-sm font-black text-indigo-600 dark:text-indigo-400 font-sans">
                  {getGoalLabel(profile?.goal)}
                </span>
              </div>
            </div>
          </div>

          {/* Action trigger & loaders */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <AlertCircle size={12} /> Profil bilgileriniz ve günlük gelişiminiz değerlendirilir.
            </span>
            <button
              onClick={() => fetchCoachAdvice(true)}
              disabled={isCoachLoading}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-xs active:scale-98 disabled:opacity-50 cursor-pointer"
            >
              {isCoachLoading ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Öneriler Alınıyor...</span>
                </>
              ) : (
                <>
                  <RefreshCw size={12} />
                  <span>Analiz Et ve Yenile</span>
                </>
              )}
            </button>
          </div>

          {/* Advice Output */}
          {isCoachLoading ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center space-y-3">
              <Loader2 size={36} className="text-indigo-500 animate-spin" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Yapay Zeka Koçunuz Analiz Yapıyor...</p>
              <p className="text-[11px] text-slate-400 max-w-sm">Boy, kilo, günlük içtiğiniz su, attığınız adımlar ve aldığınız kaloriler değerlendiriliyor. Size özel en sağlıklı öğün ve motivasyon tavsiyeleri çıkartılıyor.</p>
            </div>
          ) : coachError ? (
            <div className="p-5 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 rounded-2xl flex items-start gap-2.5 text-xs text-red-700 dark:text-red-400">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Analiz Tamamlanamadı</p>
                <p className="mt-1 font-medium">{coachError}</p>
                <button
                  onClick={() => fetchCoachAdvice(true)}
                  className="mt-2.5 px-2.5 py-1 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 text-[10px]"
                >
                  Tekrar Dene
                </button>
              </div>
            </div>
          ) : coachAdvice ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Side: Text Suggestions */}
              <div className="lg:col-span-6 space-y-4">
                
                {/* Motivation Box */}
                <div className="p-5 bg-linear-to-br from-indigo-500/10 via-purple-500/5 to-transparent rounded-3xl border border-indigo-500/10 space-y-2 relative overflow-hidden">
                  <div className="absolute -top-3 -right-3 p-6 bg-indigo-500/5 rounded-full" />
                  <h4 className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 tracking-wider uppercase flex items-center gap-1.5">
                    <Sparkles size={14} /> GÜNÜN MOTİVASYONU
                  </h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300 font-semibold leading-relaxed">
                    "{coachAdvice.dailyMotivation}"
                  </p>
                </div>

                {/* BMI Analysis */}
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 rounded-3xl space-y-2">
                  <h4 className="text-xs font-extrabold text-amber-600 dark:text-amber-400 tracking-wider uppercase">
                    VÜCUT KONDİSYON DEĞERLENDİRMESİ
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {coachAdvice.bmiAnalysis}
                  </p>
                </div>

                {/* Nutrition Guidance */}
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 rounded-3xl space-y-2">
                  <h4 className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase flex items-center gap-1.5">
                    <Apple size={14} /> KİŞİSELLEŞTİRİLMİŞ BESLENME TAVSİYESİ
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {coachAdvice.nutritionPlan}
                  </p>
                </div>

              </div>

              {/* Right Side: Sample meal plan */}
              <div className="lg:col-span-6 space-y-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 rounded-3xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800/60 pb-2">
                    <h4 className="text-xs font-extrabold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                      🥗 HEDEFİNİZE UYGUN GÜNLÜK ÖRNEK ÖĞÜN PLANINIZ
                    </h4>
                    <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 py-0.5 px-2 rounded-full font-extrabold font-mono">
                      {coachAdvice.sampleMeals.reduce((acc, curr) => acc + curr.calories, 0)} kcal
                    </span>
                  </div>

                  <div className="space-y-3.5">
                    {coachAdvice.sampleMeals.map((meal, index) => (
                      <div 
                        key={index}
                        className="p-3 bg-slate-50/50 dark:bg-slate-950/20 rounded-2xl border border-slate-100 dark:border-slate-800/60 hover:border-indigo-500/20 transition-all flex items-start gap-3"
                      >
                        <div className="p-2 bg-indigo-100/50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl font-bold text-[10px] shrink-0 text-center min-w-[54px]">
                          {meal.mealType}
                        </div>
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <h5 className="text-xs font-extrabold text-slate-800 dark:text-slate-200">{meal.foodSuggestion}</h5>
                            <span className="text-[11px] font-bold font-mono text-indigo-600 dark:text-indigo-400 shrink-0">{meal.calories} kcal</span>
                          </div>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500">Miktar: {meal.portion}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal font-medium mt-1 italic">
                            💡 {meal.benefits}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 bg-emerald-50/30 dark:bg-emerald-950/10 border border-emerald-500/10 rounded-2xl">
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal text-center">
                      Bu öğün planı yapay zeka diyetisyenimiz tarafından <strong>{profile ? profile.weight : 70} kg</strong> ağırlığında, <strong>{profile ? profile.height : 170} cm</strong> boyundaki bir kullanıcının <strong>{getGoalLabel(profile?.goal)}</strong> hedefine göre milisaniyeler içinde özel olarak tasarlanmıştır.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center space-y-4">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 rounded-full text-indigo-500">
                <Sparkles size={28} className="animate-pulse" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-black text-slate-800 dark:text-slate-200">Kişiselleştirilmiş Koç Önerileri Hazır</p>
                <p className="text-xs text-slate-400 max-w-sm">Günlük aktivite ve hedeflerinizi değerlendirip size özel motivasyon ve diyet önerileri sunabilmemiz için aşağıdaki butona tıklayın.</p>
              </div>
              <button
                onClick={() => fetchCoachAdvice(true)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles size={14} /> Analizi Başlat
              </button>
            </div>
          )}
        </div>
      )}

      {/* 2. HEALTHY SHOPPING LIST SUB-TAB */}
      {activeSubTab === 'shopping' && (
        <div className="space-y-5">
          {/* Section Introduction */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-xs">
            <div className="space-y-1">
              <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <ShoppingCart size={16} className="text-indigo-500" />
                <span>Hedefe Uygun Alışveriş Sepeti Planlayıcı</span>
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl">
                Alışverişinizi hedeflerinizle uyumlu hale getirin! Yapay zeka diyetisyeninizden hedefiniz olan <strong>{getGoalLabel(profile?.goal)}</strong> için sağlıklı ve dengeli bir haftalık alışveriş listesi tasarlamasını talep edin.
              </p>
            </div>
            
            <button
              onClick={generateShoppingList}
              disabled={isShoppingLoading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-sm active:scale-98 shrink-0 disabled:opacity-50 cursor-pointer"
            >
              {isShoppingLoading ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>AI Liste Hazırlıyor...</span>
                </>
              ) : (
                <>
                  <Sparkles size={13} />
                  <span>AI ile Liste Oluştur</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left: Shopping List Checklist */}
            <div className="lg:col-span-8 space-y-4">
              {isShoppingLoading ? (
                <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center space-y-3">
                  <Loader2 size={36} className="text-indigo-500 animate-spin" />
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Özel Alışveriş Listeniz Çıkartılıyor...</p>
                  <p className="text-[11px] text-slate-400 max-w-sm">Yapay zeka diyetisyenimiz hedefinize en uygun gıdaları ve sağlık faydalarını hazırlıyor. Lütfen bir saniye bekleyin.</p>
                </div>
              ) : shoppingError ? (
                <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 rounded-2xl text-xs text-red-700 dark:text-red-400">
                  {shoppingError}
                </div>
              ) : shoppingCategories.length > 0 ? (
                <div className="space-y-4">
                  {shoppingCategories.map((cat, catIdx) => (
                    <div 
                      key={catIdx}
                      className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 space-y-3 shadow-xs"
                    >
                      <h5 className="text-xs font-black text-slate-800 dark:text-slate-100 border-b border-slate-50 dark:border-slate-800/60 pb-2 flex justify-between items-center">
                        <span>{cat.category}</span>
                        <span className="text-[10px] text-slate-400 font-bold">
                          {cat.items.filter(i => i.checked).length}/{cat.items.length} Öğe Alındı
                        </span>
                      </h5>

                      <div className="space-y-2.5">
                        {cat.items.map((item) => (
                          <div 
                            key={item.id}
                            className={`p-3 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                              item.checked 
                                ? 'bg-slate-50/50 dark:bg-slate-950/20 border-slate-100 dark:border-slate-800 opacity-50' 
                                : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-indigo-500/10'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 flex-1">
                              {/* Checkbox */}
                              <button
                                type="button"
                                onClick={() => toggleShoppingItem(catIdx, item.id)}
                                className={`mt-0.5 w-4.5 h-4.5 rounded-md flex items-center justify-center border transition-all shrink-0 cursor-pointer ${
                                  item.checked 
                                    ? 'bg-emerald-500 border-emerald-500 text-white' 
                                    : 'border-slate-300 dark:border-slate-700'
                                }`}
                              >
                                {item.checked && <Check size={11} strokeWidth={3} />}
                              </button>

                              <div className="space-y-0.5">
                                <p className={`text-xs font-bold leading-tight ${item.checked ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                                  {item.name}
                                </p>
                                {item.reason && (
                                  <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-normal">
                                    {item.reason}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Delete button */}
                            <button
                              type="button"
                              onClick={() => deleteShoppingItem(catIdx, item.id)}
                              className="p-1 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/15 rounded-lg transition-colors shrink-0"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center">
                  <ShoppingCart size={32} className="text-slate-300 mb-2" />
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Alışveriş Listeniz Boş</p>
                  <p className="text-[10px] text-slate-400 mt-1 max-w-sm">Yapay zeka ile yeni bir liste hazırlayabilir veya sağ taraftan el ile yiyecekler ekleyebilirsiniz.</p>
                </div>
              )}
            </div>

            {/* Right: Manual Item Adder */}
            <div className="lg:col-span-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 space-y-4 shadow-xs sticky top-4">
                <h5 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">El ile Malzeme Ekle</h5>
                
                <form onSubmit={addCustomShoppingItem} className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Malzeme Adı</label>
                    <input
                      type="text"
                      required
                      placeholder="Örn: Laktozsuz Süt, Chia Tohumu"
                      value={newCustomItem}
                      onChange={(e) => setNewCustomItem(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl text-xs focus:border-indigo-500 focus:outline-hidden text-slate-800 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Kategori</label>
                    <select
                      value={newCustomCategory}
                      onChange={(e) => setNewCustomCategory(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs focus:border-indigo-500 focus:outline-hidden text-slate-800 dark:text-slate-100"
                    >
                      <option value="🥬 Taze Sebzeler & Yeşillikler">🥬 Taze Sebzeler & Yeşillikler</option>
                      <option value="🍳 Kaliteli Proteinler">🍳 Kaliteli Proteinler</option>
                      <option value="🌾 Kompleks Karbonhidratlar">🌾 Kompleks Karbonhidratlar</option>
                      <option value="🥛 Süt & Süt Ürünleri">🥛 Süt & Süt Ürünleri</option>
                      <option value="🥜 Sağlıklı Yağlar & Atıştırmalıklar">🥜 Sağlıklı Yağlar & Atıştırmalıklar</option>
                      <option value="Diğer">Diğer / Karışık</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1 transition-all"
                  >
                    <Plus size={14} /> Listeye Ekle
                  </button>
                </form>

                <div className="pt-3 border-t border-slate-50 dark:border-slate-800/60 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Tüm alışveriş listesini temizlemek istediğinize emin misiniz?')) {
                        saveShoppingList([]);
                      }
                    }}
                    className="text-[10px] font-bold text-red-500 hover:underline flex items-center justify-center gap-1 mx-auto"
                  >
                    <Trash2 size={12} /> Listeyi Tamamen Temizle
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. AI CHAT ASSISTANT SUB-TAB */}
      {activeSubTab === 'chat' && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
                  <MessageSquare size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Yapay Zeka Sağlık Asistanı</h4>
                  <p className="text-[11px] text-slate-400">Dilediğiniz sağlık, beslenme, spor sorusunu sorun</p>
                </div>
              </div>
              <button
                onClick={clearChatHistory}
                className="text-[10px] font-bold text-red-500 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={12} /> Geçmişi Temizle
              </button>
            </div>

            {/* Chat message thread */}
            <div className="h-80 overflow-y-auto space-y-3.5 pr-1 text-xs">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role !== 'user' && (
                    <div className="w-7 h-7 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-bold flex items-center justify-center text-[10px] shrink-0">
                      AI
                    </div>
                  )}
                  <div
                    className={`p-3.5 rounded-2xl max-w-[80%] whitespace-pre-line leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-emerald-600 text-white rounded-tr-none font-medium'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-800/40'
                    }`}
                  >
                    <p>{msg.text}</p>
                    <span
                      className={`block text-[9px] text-right mt-1.5 font-mono ${
                        msg.role === 'user' ? 'text-emerald-200' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex gap-2.5 justify-start">
                  <div className="w-7 h-7 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-bold flex items-center justify-center text-[10px] shrink-0 animate-pulse">
                    AI
                  </div>
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800/40 rounded-tl-none text-slate-400 flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin text-emerald-500" />
                    <span>Yazıyor...</span>
                  </div>
                </div>
              )}
              {chatError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-xl text-center font-medium">
                  {chatError}
                </div>
              )}
            </div>

            {/* Quick Templates */}
            <div className="space-y-2 pt-2 border-t border-slate-50 dark:border-slate-800">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Hızlı Sorular:</span>
              <div className="flex flex-wrap gap-2">
                {[
                  'Nasıl sağlıklı ve kalıcı kilo verebilirim? 🏃',
                  'Günlük ideal protein ihtiyacım nedir? 🍳',
                  'Su içmek kilo kaybını nasıl hızlandırır? 💧',
                  'Metabolizmayı hızlandıracak besin önerileri nelerdir? 🥬'
                ].map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => sendChatMessage(q.replace(/ [^ ]+$/, ''))}
                    disabled={isChatLoading}
                    className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 hover:text-emerald-700 dark:hover:text-emerald-400 border border-slate-100 dark:border-slate-800 rounded-xl text-[11px] font-medium text-slate-600 dark:text-slate-300 transition-all cursor-pointer text-left"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Bar */}
            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={currentChatInput}
                onChange={(e) => setCurrentChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendChatMessage()}
                placeholder="Yapay zekaya sağlık, diyet, spor hakkında sorular sorun..."
                disabled={isChatLoading}
                className="flex-1 px-4 py-3 border border-slate-200 dark:border-slate-800 bg-transparent rounded-2xl text-xs focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100 disabled:opacity-50"
              />
              <button
                onClick={() => sendChatMessage()}
                disabled={isChatLoading || !currentChatInput.trim()}
                className="px-4 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 text-white font-bold rounded-2xl flex items-center justify-center transition-all cursor-pointer"
              >
                <Send size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. HEALTH LIBRARY / ARTICLES SUB-TAB */}
      {activeSubTab === 'library' && (
        <div className="space-y-6 animate-fade-in">
          {/* Static Knowledge Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Card 1: Su İçmenin Faydaları */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-500 flex items-center justify-center">
                <Droplet size={18} />
              </div>
              <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide">Su İçmenin Mucizevi Faydaları</h4>
              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                Su, insan metabolizmasının birincil yakıtıdır. Günde en az 2.5-3 litre su tüketmek:
              </p>
              <ul className="text-[10px] space-y-1 text-slate-600 dark:text-slate-300 list-disc list-inside font-medium">
                <li>Metabolizma hızını %24-30 artırır</li>
                <li>Toksinlerin vücuttan kolayca atılmasını sağlar</li>
                <li>Hücresel düzeyde cildi yeniler ve canlandırır</li>
                <li>Öğünlerden önce içildiğinde porsiyon kontrolü sağlar</li>
                <li>Halsizlik ve baş ağrısı riskini ciddi oranda azaltır</li>
              </ul>
            </div>

            {/* Card 2: Dengeli Beslenme Önerileri */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-500 flex items-center justify-center">
                <Apple size={18} />
              </div>
              <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide">Dengeli Beslenme Temelleri</h4>
              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                Sağlıklı bir yaşam ve sürdürülebilir kilo yönetimi için tabak modelinizi şu şekilde kurgulayın:
              </p>
              <ul className="text-[10px] space-y-1 text-slate-600 dark:text-slate-300 list-disc list-inside font-medium">
                <li>Tabağın yarısını taze yeşillikler ve lifli sebzelerle doldurun</li>
                <li>Dörtte birini kaliteli protein kaynaklarına ayırın (tavuk, balık, yumurta)</li>
                <li>Kalan dörtte birinde kompleks karbonhidratlar (yulaf, kinoa, karabuğday)</li>
                <li>İşlenmiş şekerler ve trans yağlardan kesinlikle uzak durun</li>
              </ul>
            </div>

            {/* Card 3: Günlük Sağlık İpuçları */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-3">
              <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-500 flex items-center justify-center">
                <Sparkles size={18} />
              </div>
              <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide">Altın Değerinde Sağlık İpuçları</h4>
              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                Günlük rutininize ekleyeceğiniz küçük değişiklikler sağlığınızı baştan yaratabilir:
              </p>
              <ul className="text-[10px] space-y-1 text-slate-600 dark:text-slate-300 list-disc list-inside font-medium">
                <li>Günde en az 8.000 adım atarak kardiyovasküler sistemi koruyun</li>
                <li>Uyumadan en az 1 saat önce tüm mavi ekranları kapatın</li>
                <li>Her gün en az 7-8 saat kaliteli gece uykusu çekin</li>
                <li>Yemeklerinizi yavaş ve çok çiğneyerek tüketin</li>
                <li>Kahve tüketiminde su dengesini bozmamaya özen gösterin</li>
              </ul>
            </div>
          </div>

          {/* Interactive AI Custom Article Generator */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-3">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-xl">
                <BookOpen size={18} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Yapay Zeka ile Özel Sağlık Makalesi Oluştur</h4>
                <p className="text-[11px] text-slate-400">Bilimsel temelli, kişiselleştirilmiş rehberinizi anında hazırlayın</p>
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Makale / Diyet Konusu Seçin veya Yazın</label>
              <div className="flex flex-wrap gap-2">
                {[
                  'Aralıklı Oruç (Intermittent Fasting) Nedir, Nasıl Yapılır?',
                  'Kardiyo vs. Ağırlık Antrenmanı: Yağ Yakımı İçin Hangisi?',
                  'Kas Kütlesini Artırırken Dikkat Edilmesi Gereken Beslenme Kuralları',
                  'Ketojenik Diyetin Vücuda Etkileri ve Güvenli Uygulama Rehberi'
                ].map((topic, i) => (
                  <button
                    key={i}
                    onClick={() => generateCustomHealthArticle(topic)}
                    disabled={isArticleLoading}
                    className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 text-slate-700 dark:text-slate-300 hover:text-emerald-600 bg-transparent rounded-xl text-[10px] font-bold transition-all cursor-pointer"
                  >
                    {topic}
                  </button>
                ))}
              </div>

              {/* Custom Input Generator */}
              <div className="flex gap-2 pt-2">
                <input
                  id="custom-article-topic-input"
                  type="text"
                  placeholder="Kendi konunuzu yazın (Örn: Masa başı çalışanlar için beslenme rehberi)..."
                  className="flex-1 px-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:border-indigo-500 focus:outline-hidden"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const val = (e.currentTarget as HTMLInputElement).value;
                      if (val.trim()) {
                        generateCustomHealthArticle(val.trim());
                        (e.currentTarget as HTMLInputElement).value = '';
                      }
                    }
                  }}
                />
                <button
                  onClick={() => {
                    const el = document.getElementById('custom-article-topic-input') as HTMLInputElement;
                    if (el && el.value.trim()) {
                      generateCustomHealthArticle(el.value.trim());
                      el.value = '';
                    }
                  }}
                  disabled={isArticleLoading}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {isArticleLoading ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      <span>Hazırlanıyor...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={13} />
                      <span>Oluştur</span>
                    </>
                  )}
                </button>
              </div>

              {articleError && (
                <p className="text-xs text-red-500 font-bold text-center">{articleError}</p>
              )}

              {/* Article Display Area */}
              {customArticle && (
                <div className="mt-4 p-5 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800/80 text-xs text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed max-h-96 overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
                    <span className="font-extrabold uppercase text-[10px] text-emerald-600 tracking-wider flex items-center gap-1">
                      <Sparkles size={11} /> Size Özel Sağlık Kitapçığı
                    </span>
                    <button
                      onClick={() => {
                        setCustomArticle(null);
                        localStorage.removeItem('fittakip_custom_article');
                      }}
                      className="text-[10px] text-red-500 hover:underline font-bold"
                    >
                      Kapat
                    </button>
                  </div>
                  <p>{customArticle}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. HISTORY CALENDAR SUB-TAB */}
      {activeSubTab === 'calendar' && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column: Calendar selector */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
              <div>
                <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar size={14} className="text-emerald-500" /> Son 7 Günlük İlerleme Takvimi
                </h4>
                <p className="text-[10px] text-slate-400 mt-1">Geçmiş günlerin tüketim, kilo ve hedef istatistiklerini inceleyin.</p>
              </div>

              {/* Dynamic list of last 7 calendar days */}
              <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                {Array.from({ length: 7 }).map((_, idx) => {
                  const dateObj = new Date();
                  dateObj.setDate(dateObj.getDate() - idx);
                  const year = dateObj.getFullYear();
                  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
                  const day = String(dateObj.getDate()).padStart(2, '0');
                  const dateKey = `${year}-${month}-${day}`;

                  const rawLog = dailyLogs[dateKey];
                  const logExists = !!rawLog;

                  // Compute calories
                  let consumed = 0;
                  if (logExists && rawLog.meals) {
                    const keys = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
                    keys.forEach((key) => {
                      const mealItems = rawLog.meals[key] || [];
                      mealItems.forEach((item) => {
                        consumed += (item.calories * (item.quantity || 1));
                      });
                    });
                  }

                  const calTarget = profile?.dailyCalorieTarget || 2000;
                  const waterVal = logExists ? rawLog.waterIntake : 0;
                  const waterTarget = profile?.dailyWaterTarget || 2500;

                  // Find logged weight on that date, or use fallback
                  const weightEntry = weightHistory.find((w: any) => w.date === dateKey);
                  const loggedWeight = weightEntry ? weightEntry.weight : (idx === 0 && profile ? profile.weight : null);

                  const isSelected = selectedHistoryDate === dateKey || (!selectedHistoryDate && idx === 0);

                  return (
                    <div
                      key={dateKey}
                      onClick={() => setSelectedHistoryDate(dateKey)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 text-xs ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/20 ring-2 ring-emerald-500/10'
                          : 'bg-slate-50/40 dark:bg-slate-900/40 border-slate-100 dark:border-slate-800 hover:border-slate-200'
                      }`}
                    >
                      <div className="space-y-1">
                        <span className="block font-bold text-slate-700 dark:text-slate-200">
                          {idx === 0 ? 'Bugün' : idx === 1 ? 'Dün' : dateObj.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'short' })}
                        </span>
                        <span className="block text-[10px] text-slate-400 font-mono">{dateKey}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        {/* Calories Badge */}
                        <div className="text-right">
                          <span className="block text-[9px] text-slate-400 font-bold uppercase">Kalori</span>
                          <span className={`text-xs font-mono font-black ${consumed > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                            {consumed} kcal
                          </span>
                        </div>

                        {/* Water Badge */}
                        <div className="text-right border-l border-slate-100 dark:border-slate-800/80 pl-3">
                          <span className="block text-[9px] text-slate-400 font-bold uppercase">Su</span>
                          <span className={`text-xs font-mono font-black ${waterVal > 0 ? 'text-blue-500' : 'text-slate-400'}`}>
                            {waterVal} ml
                          </span>
                        </div>

                        {/* Weight Indicator */}
                        {loggedWeight && (
                          <div className="text-right border-l border-slate-100 dark:border-slate-800/80 pl-3 hidden sm:block">
                            <span className="block text-[9px] text-slate-400 font-bold uppercase">Kilo</span>
                            <span className="text-xs font-mono font-black text-indigo-600 dark:text-indigo-400">
                              {loggedWeight} kg
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Detailed summary of selected date */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
              {(() => {
                const activeKey = selectedHistoryDate || (() => {
                  const today = new Date();
                  const year = today.getFullYear();
                  const month = String(today.getMonth() + 1).padStart(2, '0');
                  const day = String(today.getDate()).padStart(2, '0');
                  return `${year}-${month}-${day}`;
                })();

                const dateObj = new Date(activeKey);
                const isToday = activeKey === new Date().toISOString().split('T')[0];

                const log = dailyLogs[activeKey];
                const logExists = !!log;

                // Calories summary
                let totalCals = 0;
                let bfastCals = 0, lunchCals = 0, dinnerCals = 0, snackCals = 0;
                let bfastItems: any[] = [], lunchItems: any[] = [], dinnerItems: any[] = [], snackItems: any[] = [];

                if (logExists && log.meals) {
                  bfastItems = log.meals.breakfast || [];
                  lunchItems = log.meals.lunch || [];
                  dinnerItems = log.meals.dinner || [];
                  snackItems = log.meals.snack || [];

                  bfastItems.forEach((i: any) => bfastCals += (i.calories * (i.quantity || 1)));
                  lunchItems.forEach((i: any) => lunchCals += (i.calories * (i.quantity || 1)));
                  dinnerItems.forEach((i: any) => dinnerCals += (i.calories * (i.quantity || 1)));
                  snackItems.forEach((i: any) => snackCals += (i.calories * (i.quantity || 1)));

                  totalCals = bfastCals + lunchCals + dinnerCals + snackCals;
                }

                const calTarget = profile?.dailyCalorieTarget || 2000;
                const waterVal = logExists ? log.waterIntake : 0;
                const waterTarget = profile?.dailyWaterTarget || 2500;
                const weightEntry = weightHistory.find((w: any) => w.date === activeKey);
                const dayWeight = weightEntry ? weightEntry.weight : (isToday && profile ? profile.weight : null);

                return (
                  <div className="space-y-5">
                    {/* Header Details */}
                    <div className="border-b border-slate-50 dark:border-slate-800/60 pb-3">
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-md uppercase">
                        Detaylı İnceleme
                      </span>
                      <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 font-display mt-1">
                        {dateObj.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </h4>
                    </div>

                    {/* Calorie & Water visual indicators */}
                    <div className="grid grid-cols-2 gap-4">
                      {/* Calorie Card */}
                      <div className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800 space-y-2">
                        <span className="block text-[10px] text-slate-400 font-bold uppercase">KALORİ DENGESİ</span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-lg font-black font-mono text-emerald-600 dark:text-emerald-400">{totalCals}</span>
                          <span className="text-xs text-slate-400">/ {calTarget} kcal</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${Math.min(100, Math.round((totalCals / calTarget) * 100))}%` }}
                          />
                        </div>
                        <p className="text-[9px] text-slate-400 font-medium">Hedefin %{Math.round((totalCals / calTarget) * 100)}'ı tamamlandı.</p>
                      </div>

                      {/* Water Card */}
                      <div className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800 space-y-2">
                        <span className="block text-[10px] text-slate-400 font-bold uppercase">SU TÜKETİMİ</span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-lg font-black font-mono text-blue-500">{waterVal}</span>
                          <span className="text-xs text-slate-400">/ {waterTarget} ml</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-full"
                            style={{ width: `${Math.min(100, Math.round((waterVal / waterTarget) * 100))}%` }}
                          />
                        </div>
                        <p className="text-[9px] text-slate-400 font-medium">Hedefin %{Math.round((waterVal / waterTarget) * 100)}'ı tamamlandı.</p>
                      </div>
                    </div>

                    {/* Weight display */}
                    {dayWeight ? (
                      <div className="p-3 bg-indigo-50/20 dark:bg-indigo-950/10 border border-indigo-500/10 rounded-2xl flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-600 dark:text-slate-400">Kaydedilen Kilo Değeri:</span>
                        <span className="font-mono font-black text-indigo-600 dark:text-indigo-400 text-sm">{dayWeight} kg</span>
                      </div>
                    ) : (
                      <div className="p-3 bg-slate-50 dark:bg-slate-950/20 rounded-2xl text-[10px] text-slate-400 italic text-center">
                        Bu gün için kaydedilmiş kilo verisi bulunmamaktadır.
                      </div>
                    )}

                    {/* Meal details list */}
                    <div className="space-y-3">
                      <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kayıtlı Öğünler</span>
                      
                      {totalCals > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {/* Breakfast */}
                          {bfastItems.length > 0 && (
                            <div className="p-3 rounded-xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900/60 space-y-1">
                              <span className="block text-[10px] font-extrabold text-emerald-600">Sabah Kahvaltısı ({bfastCals} kcal)</span>
                              <div className="space-y-1 text-[10px] text-slate-600 dark:text-slate-300">
                                {bfastItems.map((item: any, i: number) => (
                                  <div key={i} className="flex justify-between font-medium">
                                    <span>{item.name} x{item.quantity || 1}</span>
                                    <span className="font-mono">{item.calories * (item.quantity || 1)} kcal</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Lunch */}
                          {lunchItems.length > 0 && (
                            <div className="p-3 rounded-xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900/60 space-y-1">
                              <span className="block text-[10px] font-extrabold text-amber-600">Öğle Yemeği ({lunchCals} kcal)</span>
                              <div className="space-y-1 text-[10px] text-slate-600 dark:text-slate-300">
                                {lunchItems.map((item: any, i: number) => (
                                  <div key={i} className="flex justify-between font-medium">
                                    <span>{item.name} x{item.quantity || 1}</span>
                                    <span className="font-mono">{item.calories * (item.quantity || 1)} kcal</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Dinner */}
                          {dinnerItems.length > 0 && (
                            <div className="p-3 rounded-xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900/60 space-y-1">
                              <span className="block text-[10px] font-extrabold text-rose-500">Akşam Yemeği ({dinnerCals} kcal)</span>
                              <div className="space-y-1 text-[10px] text-slate-600 dark:text-slate-300">
                                {dinnerItems.map((item: any, i: number) => (
                                  <div key={i} className="flex justify-between font-medium">
                                    <span>{item.name} x{item.quantity || 1}</span>
                                    <span className="font-mono">{item.calories * (item.quantity || 1)} kcal</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Snacks */}
                          {snackItems.length > 0 && (
                            <div className="p-3 rounded-xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900/60 space-y-1">
                              <span className="block text-[10px] font-extrabold text-purple-500">Sağlıklı Atıştırmalık ({snackCals} kcal)</span>
                              <div className="space-y-1 text-[10px] text-slate-600 dark:text-slate-300">
                                {snackItems.map((item: any, i: number) => (
                                  <div key={i} className="flex justify-between font-medium">
                                    <span>{item.name} x{item.quantity || 1}</span>
                                    <span className="font-mono">{item.calories * (item.quantity || 1)} kcal</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-center text-[11px] text-slate-400 py-6 italic bg-slate-50/40 dark:bg-slate-900/40 border border-dashed border-slate-100 dark:border-slate-800 rounded-2xl">
                          Bu gün için herhangi bir öğün kaydı girilmemiştir.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* 3. SMART REMINDERS SUB-TAB */}
      {activeSubTab === 'reminders' && (
        <div className="space-y-4">
          <Reminders onTriggerNotification={onTriggerNotification} />
        </div>
      )}

    </div>
  );
};
