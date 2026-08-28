import React, { useState } from 'react';
import { Bell, Clock, Sparkles, Check, CheckCircle2, Play, Volume2 } from 'lucide-react';

export interface ReminderItem {
  id: string;
  title: string;
  time: string;
  enabled: boolean;
  type: 'water' | 'meal' | 'weight';
  message: string;
}

interface RemindersProps {
  onTriggerNotification: (title: string, body: string, type: 'water' | 'meal' | 'weight') => void;
}

export const Reminders: React.FC<RemindersProps> = ({ onTriggerNotification }) => {
  const [reminders, setReminders] = useState<ReminderItem[]>([
    { id: 'rem-1', title: 'Sabah Suyu', time: '08:30', enabled: true, type: 'water', message: 'Güne taze bir başlangıç yap! 1 bardak su iç.' },
    { id: 'rem-2', title: 'Kahvaltı Zamanı', time: '09:00', enabled: true, type: 'meal', message: 'Kahvaltını kaydetmeyi unutma! Günün en önemli öğünü.' },
    { id: 'rem-3', title: 'Öğle Yemeği Hatırlatıcı', time: '13:00', enabled: true, type: 'meal', message: 'Öğle yemeği saati geldi. Sağlıklı seçimler yapmaya odaklan!' },
    { id: 'rem-4', title: 'Su Tüketim Hatırlatıcı', time: '15:30', enabled: true, type: 'water', message: 'Hidrasyonu koru! Şimdi bir büyük bardak su içme zamanı.' },
    { id: 'rem-5', title: 'Akşam Yemeği Kontrolü', time: '19:00', enabled: true, type: 'meal', message: 'Hafif ve lezzetli bir akşam yemeği. Öğününü kaydetmeyi unutma.' },
    { id: 'rem-6', title: 'Kilo Kontrolü', time: '08:00', enabled: false, type: 'weight', message: 'Haftalık tartım zamanı! Sabah aç karnına tartılmayı dene.' }
  ]);

  const toggleReminder = (id: string) => {
    setReminders(prev => prev.map(rem => {
      if (rem.id === id) {
        return { ...rem, enabled: !rem.enabled };
      }
      return rem;
    }));
  };

  const handleTimeChange = (id: string, newTime: string) => {
    setReminders(prev => prev.map(rem => {
      if (rem.id === id) {
        return { ...rem, time: newTime };
      }
      return rem;
    }));
  };

  const triggerTestNotification = (rem: ReminderItem) => {
    onTriggerNotification(rem.title, rem.message, rem.type);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-5">
      
      {/* Title */}
      <div className="flex justify-between items-start border-b border-slate-50 dark:border-slate-800/60 pb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400">
            <Bell size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 font-display">Hatırlatıcılar</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Sağlıklı alışkanlıklar için bildirimler</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Uygulama arka plandayken veya aktifken belirlediğiniz saatlerde size özel bildirimler gönderilir. Aşağıdan dilediğiniz saati güncelleyebilir veya test edebilirsiniz:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {reminders.map((rem) => (
            <div 
              key={rem.id}
              className={`p-3 rounded-2xl border transition-all duration-200 flex items-center justify-between ${
                rem.enabled 
                  ? 'bg-slate-50/50 dark:bg-slate-800/30 border-slate-200/60 dark:border-slate-800' 
                  : 'bg-slate-100/20 dark:bg-slate-950/20 border-slate-100 dark:border-slate-900/60 opacity-60'
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Checkbox toggle */}
                <button
                  type="button"
                  onClick={() => toggleReminder(rem.id)}
                  className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                    rem.enabled 
                      ? 'bg-emerald-500 border-emerald-500 text-white' 
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {rem.enabled && <Check size={12} strokeWidth={3} />}
                </button>

                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{rem.title}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 line-clamp-1">{rem.message}</p>
                </div>
              </div>

              {/* Time Selector and Test Trigger */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2 py-1 rounded-lg">
                  <Clock size={11} className="text-slate-400" />
                  <input
                    type="text"
                    value={rem.time}
                    onChange={(e) => handleTimeChange(rem.id, e.target.value)}
                    className="w-10 text-[10px] text-center font-mono font-bold bg-transparent border-none outline-hidden text-slate-800 dark:text-slate-200"
                    placeholder="HH:MM"
                  />
                </div>
                
                <button
                  type="button"
                  onClick={() => triggerTestNotification(rem)}
                  title="Bildirimi Test Et"
                  className="p-1.5 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-600 hover:text-white rounded-lg text-purple-600 dark:text-purple-400 transition-colors"
                >
                  <Play size={11} fill="currentColor" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="p-3 bg-purple-50/20 dark:bg-purple-950/10 border border-purple-500/10 rounded-2xl flex items-center gap-2">
          <Volume2 size={16} className="text-purple-500 flex-shrink-0" />
          <p className="text-[11px] text-slate-600 dark:text-slate-400">
            <strong>İpucu:</strong> Test butonuna tıklayarak bildirimlerin ekranınızın üst kısmında nasıl belirdiğini canlı görebilirsiniz.
          </p>
        </div>

      </div>

    </div>
  );
};
