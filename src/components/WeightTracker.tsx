import React, { useState } from 'react';
import { WeightHistoryEntry } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Scale, Plus, Calendar, Trash2, TrendingDown, Target, Award } from 'lucide-react';

interface WeightTrackerProps {
  weightHistory: WeightHistoryEntry[];
  currentWeight: number;
  targetWeight: number;
  onAddWeight: (weight: number, date: string) => void;
  onDeleteWeight: (id: string) => void;
}

export const WeightTracker: React.FC<WeightTrackerProps> = ({
  weightHistory,
  currentWeight,
  targetWeight,
  onAddWeight,
  onDeleteWeight,
}) => {
  const [newWeight, setNewWeight] = useState<string>('');
  const [logDate, setLogDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const wt = parseFloat(newWeight);
    if (!isNaN(wt) && wt > 20 && wt < 300) {
      onAddWeight(wt, logDate);
      setNewWeight('');
    }
  };

  const [timeFilter, setTimeFilter] = useState<'weekly' | 'monthly' | 'all'>('all');

  // Sort history chronologically for chart
  const sortedHistory = [...weightHistory].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Filter history based on selected range
  const filteredHistory = sortedHistory.filter((item) => {
    if (timeFilter === 'all') return true;
    const itemDate = new Date(item.date).getTime();
    const now = new Date().getTime();
    const diffDays = (now - itemDate) / (1000 * 60 * 60 * 24);
    if (timeFilter === 'weekly') return diffDays <= 7;
    if (timeFilter === 'monthly') return diffDays <= 30;
    return true;
  });

  // Format data for Recharts
  const chartData = filteredHistory.map((item) => {
    const formattedDate = new Date(item.date).toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'short',
    });
    return {
      tarih: formattedDate,
      kilo: item.weight,
    };
  });

  // Calculate remaining target
  const weightDiff = Math.abs(currentWeight - targetWeight);
  const isLossGoal = targetWeight < currentWeight;
  const isGoalReached = isLossGoal ? currentWeight <= targetWeight : currentWeight >= targetWeight;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-6">
      
      {/* Title block */}
      <div className="flex justify-between items-start border-b border-slate-50 dark:border-slate-800/60 pb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 dark:text-amber-400">
            <Scale size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 font-display">Kilo Takibi</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Kilo değişim grafiği ve hedefler</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: New logs and targets */}
        <div className="lg:col-span-4 space-y-5">
          {/* Target box */}
          <div className="p-4 rounded-2xl bg-amber-50/30 dark:bg-amber-950/10 border border-amber-500/10 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider">
              <Target size={14} /> Kilo Hedefi
            </div>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="bg-white dark:bg-slate-900/60 p-2.5 rounded-xl border border-amber-500/5">
                <span className="block text-[10px] text-slate-400 font-medium">Güncel Kilo</span>
                <span className="text-lg font-black text-slate-800 dark:text-slate-100 font-mono">{currentWeight} kg</span>
              </div>
              <div className="bg-white dark:bg-slate-900/60 p-2.5 rounded-xl border border-amber-500/5">
                <span className="block text-[10px] text-slate-400 font-medium">Hedef Kilo</span>
                <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono">{targetWeight} kg</span>
              </div>
            </div>

            <div className="pt-1 text-center">
              {isGoalReached ? (
                <div className="flex items-center justify-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 py-1.5 px-3 rounded-lg">
                  <Award size={14} /> Hedefine Ulaştın! Tebrikler! 🎉
                </div>
              ) : (
                <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center justify-center gap-1">
                  <TrendingDown size={14} className="text-amber-500" />
                  Hedefe kalan: <span className="font-bold text-slate-800 dark:text-slate-200">{weightDiff.toFixed(1)} kg</span>
                </p>
              )}
            </div>
          </div>

          {/* Form to log weight */}
          <form onSubmit={handleSubmit} className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-3">
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Yeni Kilo Kaydet</p>
            
            <div className="space-y-2.5">
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  required
                  min="20"
                  max="300"
                  placeholder="Kilo girin (örn: 68.4)"
                  value={newWeight}
                  onChange={(e) => setNewWeight(e.target.value)}
                  className="w-full pl-3 pr-8 py-2 border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl text-sm focus:border-amber-500 focus:outline-hidden font-mono text-slate-800 dark:text-slate-100"
                />
                <span className="absolute right-3 top-2.5 text-xs font-bold text-slate-400">kg</span>
              </div>

              <div className="relative">
                <Calendar size={14} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="date"
                  required
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 border border-slate-200 dark:border-slate-800 bg-transparent rounded-xl text-xs focus:border-amber-500 focus:outline-hidden text-slate-800 dark:text-slate-100"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-amber-500 hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1 transition-all"
              >
                <Plus size={14} /> Tartım Kaydet
              </button>
            </div>
          </form>
        </div>

        {/* Right column: Chart or Empty history */}
        <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-50 dark:border-slate-800/40 pb-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Kilo Değişim Grafiği</span>
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setTimeFilter('weekly')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  timeFilter === 'weekly' 
                    ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-400 shadow-xs' 
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Son 1 Hafta
              </button>
              <button
                type="button"
                onClick={() => setTimeFilter('monthly')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  timeFilter === 'monthly' 
                    ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-400 shadow-xs' 
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Son 1 Ay
              </button>
              <button
                type="button"
                onClick={() => setTimeFilter('all')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  timeFilter === 'all' 
                    ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-400 shadow-xs' 
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Tümü
              </button>
            </div>
          </div>

          <div className="h-64 w-full bg-slate-50/50 dark:bg-slate-900/40 rounded-2xl p-3 border border-slate-50 dark:border-slate-800/40">
            {chartData.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.1)" />
                  <XAxis 
                    dataKey="tarih" 
                    tick={{ fontSize: 10 }} 
                    stroke="rgba(148, 163, 184, 0.5)" 
                  />
                  <YAxis 
                    domain={['dataMin - 2', 'dataMax + 2']} 
                    tick={{ fontSize: 10 }} 
                    stroke="rgba(148, 163, 184, 0.5)" 
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(30, 41, 59, 0.9)', 
                      borderRadius: '12px',
                      border: 'none',
                      color: '#f8fafc',
                      fontSize: '11px',
                      fontFamily: 'sans-serif'
                    }} 
                    labelStyle={{ fontWeight: 'bold', color: '#10b981' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="kilo" 
                    stroke="#f59e0b" 
                    strokeWidth={3} 
                    activeDot={{ r: 6 }} 
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <TrendingDown size={32} className="text-slate-300 dark:text-slate-700 mb-2" />
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                  Grafiği görebilmek için en az 2 farklı kilo tartımı girmelisiniz.
                </p>
              </div>
            )}
          </div>

          {/* Quick history logs */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Son Tartım Geçmişi</span>
            <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
              {sortedHistory.length > 0 ? (
                [...sortedHistory].reverse().slice(0, 8).map((item) => (
                  <div 
                    key={item.id}
                    className="flex-none p-2 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-100 dark:border-slate-800/50 flex items-center gap-2"
                  >
                    <div className="text-[10px]">
                      <p className="font-bold text-slate-800 dark:text-slate-200 font-mono">{item.weight} kg</p>
                      <p className="text-slate-400 font-medium">
                        {new Date(item.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                    <button
                      onClick={() => onDeleteWeight(item.id)}
                      className="p-1 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md text-slate-400 hover:text-red-500 transition-colors"
                      title="Sil"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 dark:text-slate-500 italic">Henüz tartım girilmedi.</p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
