import React, { useState } from 'react';
import { 
  Moon, 
  Sparkles, 
  Coffee, 
  Clock, 
  HelpCircle, 
  AlertCircle, 
  Plus, 
  CheckCircle, 
  Calendar, 
  BookOpen,
  TrendingUp,
  BrainCircuit,
  Volume2
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { SleepLogEntry } from '../types';

interface SleepTrackerProps {
  sleepHistory: SleepLogEntry[];
  onAddSleepEntry: (date: string, duration: number, quality: 'iyi' | 'orta' | 'kotu') => void;
  onTriggerNotification?: (title: string, body: string, type: 'water' | 'meal' | 'weight') => void;
}

export const SleepTracker: React.FC<SleepTrackerProps> = ({
  sleepHistory,
  onAddSleepEntry,
  onTriggerNotification
}) => {
  const [durationInput, setDurationInput] = useState<string>('8');
  const [qualityInput, setQualityInput] = useState<'iyi' | 'orta' | 'kotu'>('iyi');
  const [dateInput, setDateInput] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [activeChartTab, setActiveChartTab] = useState<'weekly' | 'monthly'>('weekly');

  const sleepTips = [
    {
      id: 1,
      title: "Kafein Sınırını Belirleyin",
      description: "Uykudan en az 6 saat önce kahve, çay veya asitli içecek tüketimini sonlandırın. Kafein sinir sistemini saatlerce uyarır.",
      icon: <Coffee size={16} className="text-amber-500" />
    },
    {
      id: 2,
      title: "Mavi Işık Filtresi & Ekran Molası",
      description: "Yatağa girmeden 1 saat önce telefon ve tablet ekranını kapatın. Mavi ışık, uyku hormonu melatonin salgılanmasını engeller.",
      icon: <Clock size={16} className="text-indigo-400" />
    },
    {
      id: 3,
      title: "Sirkadiyen Ritim Desteği",
      description: "Hafta sonları dahil her gün aynı saatte uyanmaya çalışın. Bu, vücudunuzun biyolojik saatini dengeler ve uyanmayı kolaylaştırır.",
      icon: <BrainCircuit size={16} className="text-emerald-400" />
    },
    {
      id: 4,
      title: "Yatak Odası Isısı ve Karanlık",
      description: "İdeal uyku oda sıcaklığı 18-20 derecedir. Tamamen karanlık ve sessiz bir ortam, derin uyku (REM) kalitenizi %35 oranında artırır.",
      icon: <Moon size={16} className="text-blue-400" />
    }
  ];

  const handleAddSleep = (e: React.FormEvent) => {
    e.preventDefault();
    const hrs = parseFloat(durationInput);
    if (isNaN(hrs) || hrs <= 0 || hrs > 24) return;
    
    onAddSleepEntry(dateInput, hrs, qualityInput);
    
    if (onTriggerNotification) {
      onTriggerNotification(
        'Uyku Kaydedildi! 💤',
        `${dateInput} tarihi için ${hrs} saatlik (${qualityInput === 'iyi' ? 'İyi Kalite' : qualityInput === 'orta' ? 'Orta Kalite' : 'Kötü Kalite'}) uyku günlüğünüze eklendi!`,
        'meal'
      );
    }
  };

  // Prepare Chart Data
  // Sort history chronologically
  const sortedHistory = [...sleepHistory].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  // Weekly chart data (last 7 entries)
  const weeklyData = sortedHistory.slice(-7).map(entry => ({
    name: entry.date.substring(5), // MM-DD formatted
    sure: entry.duration,
    kalite: entry.quality === 'iyi' ? 10 : entry.quality === 'orta' ? 6 : 3,
    kaliteText: entry.quality === 'iyi' ? 'İyi' : entry.quality === 'orta' ? 'Orta' : 'Kötü'
  }));

  // Monthly chart data (last 30 entries)
  const monthlyData = sortedHistory.slice(-30).map(entry => ({
    name: entry.date.substring(5),
    sure: entry.duration,
  }));

  // Statistics calculation
  const totalEntries = sortedHistory.length;
  const averageSleepDuration = totalEntries > 0 
    ? (sortedHistory.reduce((sum, item) => sum + item.duration, 0) / totalEntries).toFixed(1)
    : '0';

  const goodSleepCount = sortedHistory.filter(item => item.quality === 'iyi').length;
  const goodSleepRatio = totalEntries > 0 
    ? Math.round((goodSleepCount / totalEntries) * 100) 
    : 0;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-6">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-50 dark:border-slate-800 pb-4">
        <div>
          <h3 className="font-extrabold text-slate-800 dark:text-slate-100 font-display flex items-center gap-2 text-lg">
            <Moon className="text-emerald-500 fill-emerald-500/10" size={24} />
            <span>Uyku Düzeni ve Kalite Takibi</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Günlük uyku sürenizi kaydedin, uyku dalgalanmalarınızı grafiklerle izleyin ve sağlıklı dinlenme önerileri alın.
          </p>
        </div>
      </div>

      {/* BODY SPLIT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: LOGGER FORM & STATS */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* STATS PREVIEW CARD */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl">
              <span className="block text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">ORTALAMA UYKU</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl font-black font-display text-slate-800 dark:text-slate-100">{averageSleepDuration}</span>
                <span className="text-xs font-bold text-slate-400">saat / gün</span>
              </div>
            </div>
            
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl">
              <span className="block text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">YÜKSEK KALİTE</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl font-black font-display text-emerald-600 dark:text-emerald-400">%{goodSleepRatio}</span>
                <span className="text-xs font-bold text-slate-400">oranında</span>
              </div>
            </div>
          </div>

          {/* ADD SLEEP LOG FORM */}
          <form onSubmit={handleAddSleep} className="p-4 bg-linear-to-br from-indigo-500/5 to-purple-500/5 border border-indigo-500/10 rounded-2xl space-y-4">
            <span className="text-[10px] font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-widest block">
              ✍️ UYKU GÜNLÜĞÜ KAYIT FORMU
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500">Tarih</label>
                <input
                  type="date"
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="w-full p-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500">Süre (Saat)</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  max="24"
                  value={durationInput}
                  onChange={(e) => setDurationInput(e.target.value)}
                  className="w-full p-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden font-mono text-center font-bold"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500">Nasıl Uyandınız? (Uyku Kalitesi)</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setQualityInput('iyi')}
                  className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    qualityInput === 'iyi'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                  }`}
                >
                  😊 İyi
                </button>
                <button
                  type="button"
                  onClick={() => setQualityInput('orta')}
                  className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    qualityInput === 'orta'
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                  }`}
                >
                  😐 Orta
                </button>
                <button
                  type="button"
                  onClick={() => setQualityInput('kotu')}
                  className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    qualityInput === 'kotu'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                  }`}
                >
                  😪 Kötü
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus size={14} />
              <span>Uykuyu Kaydet</span>
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: RECHARTS CHARTS */}
        <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-850 flex flex-col justify-between space-y-4">
          
          {/* Chart selector header */}
          <div className="flex items-center justify-between border-b border-slate-200/40 dark:border-slate-800/60 pb-3">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <TrendingUp size={14} className="text-emerald-500" />
              <span>Görsel Uyku Analizi</span>
            </span>

            <div className="flex bg-slate-200 dark:bg-slate-800 p-1 rounded-xl text-[10px] font-bold">
              <button
                onClick={() => setActiveChartTab('weekly')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  activeChartTab === 'weekly'
                    ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Haftalık Grafik
              </button>
              <button
                onClick={() => setActiveChartTab('monthly')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  activeChartTab === 'monthly'
                    ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Aylık Grafik
              </button>
            </div>
          </div>

          {/* Actual Chart wrapper */}
          <div className="w-full h-52">
            {sortedHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                {activeChartTab === 'weekly' ? (
                  <AreaChart data={weeklyData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <YAxis domain={[0, 12]} stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                      formatter={(value: any, name: any) => [name === 'sure' ? `${value} saat` : `${value}/10`, name === 'sure' ? 'Süre' : 'Kalite']}
                    />
                    <Area type="monotone" dataKey="sure" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#sleepGrad)" />
                  </AreaChart>
                ) : (
                  <BarChart data={monthlyData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <YAxis domain={[0, 12]} stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                      formatter={(value: any) => [`${value} saat`, 'Uyku']}
                    />
                    <Bar dataKey="sure" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={8} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs">
                <Moon size={24} className="mb-2 text-slate-300 stroke-[1.5]" />
                <span>Grafik için henüz yeterli uyku verisi bulunmuyor.</span>
              </div>
            )}
          </div>

          <p className="text-[10px] text-slate-400 text-center">
            Yetişkinler için tavsiye edilen sağlıklı uyku süresi 7 - 9 saat arasındadır.
          </p>
        </div>

      </div>

      {/* HEALTH TIPS FOR BETTER SLEEP */}
      <div className="space-y-3 pt-2">
        <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 font-display flex items-center gap-1.5 uppercase tracking-wider">
          <BookOpen size={14} className="text-indigo-500" />
          <span>Sağlıklı Uyku İçin Altın Öneriler</span>
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sleepTips.map((tip) => (
            <div 
              key={tip.id}
              className="p-4 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-2xl flex items-start gap-3 hover:shadow-xs transition-shadow"
            >
              <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl shrink-0 border border-slate-100 dark:border-slate-800 shadow-xs">
                {tip.icon}
              </div>
              <div className="space-y-1">
                <h5 className="text-xs font-black text-slate-800 dark:text-slate-100 font-display">
                  {tip.title}
                </h5>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  {tip.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
