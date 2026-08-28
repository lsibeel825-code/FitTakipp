import React, { useState } from 'react';
import { 
  Bell, 
  Plus, 
  Pill, 
  Check, 
  Trash, 
  Clock, 
  Sparkles, 
  ToggleLeft, 
  ToggleRight, 
  Activity, 
  Heart,
  AlertCircle
} from 'lucide-react';
import { MedReminder } from '../types';

interface MedReminderPanelProps {
  reminders: MedReminder[];
  onAddReminder: (reminder: Omit<MedReminder, 'id' | 'takenDates'>) => void;
  onToggleReminderActive: (id: string) => void;
  onToggleReminderTaken: (id: string, date: string) => void;
  onDeleteReminder: (id: string) => void;
  onTriggerNotification?: (title: string, body: string, type: 'water' | 'meal' | 'weight') => void;
}

export const MedReminderPanel: React.FC<MedReminderPanelProps> = ({
  reminders,
  onAddReminder,
  onToggleReminderActive,
  onToggleReminderTaken,
  onDeleteReminder,
  onTriggerNotification
}) => {
  const [nameInput, setNameInput] = useState<string>('');
  const [dosageInput, setDosageInput] = useState<string>('1 Tablet');
  const [timeInput, setTimeInput] = useState<string>('08:00');
  const [typeInput, setTypeInput] = useState<'ilac' | 'vitamin'>('ilac');
  const [showAddForm, setShowAddForm] = useState<boolean>(false);

  const todayDateStr = new Date().toISOString().split('T')[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;

    onAddReminder({
      name: nameInput.trim(),
      dosage: dosageInput.trim(),
      time: timeInput,
      type: typeInput,
      active: true
    });

    if (onTriggerNotification) {
      onTriggerNotification(
        'Yeni Hatırlatıcı Eklendi! ⏰',
        `Günlük saat ${timeInput} için "${nameInput.trim()} - ${dosageInput}" başarıyla planlandı.`,
        'meal'
      );
    }

    setNameInput('');
    setDosageInput('1 Tablet');
    setTimeInput('08:00');
    setShowAddForm(false);
  };

  const handleTestTrigger = (med: MedReminder) => {
    if (onTriggerNotification) {
      onTriggerNotification(
        `Hatırlatıcı Alarmı: ${med.name} Zamanı! 💊`,
        `Kullanım Saati: ${med.time} | Doz: ${med.dosage}. Sağlığınız için ilacınızı almayı ve işaretlemeyi unutmayın!`,
        'meal'
      );
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-6">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-50 dark:border-slate-800 pb-4">
        <div>
          <h3 className="font-extrabold text-slate-800 dark:text-slate-100 font-display flex items-center gap-2 text-lg">
            <Pill className="text-emerald-500" size={24} />
            <span>İlaç & Vitamin Takip Hatırlatıcısı</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Günlük düzenli ilaç ve vitaminlerinizi ekleyin, saatlik hatırlatıcı kurarak takibini kolaylaştırın.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus size={14} />
          <span>{showAddForm ? 'Vazgeç' : 'Hatırlatıcı Ekle'}</span>
        </button>
      </div>

      {/* ADD FORM INLINE */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="p-5 bg-linear-to-br from-emerald-500/5 to-teal-500/5 border border-emerald-500/10 rounded-2xl space-y-4 animate-fade-in">
          <span className="text-[10px] font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-widest block">
            ➕ YENİ BİLDİRİM & HATIRLATICI EKLE
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            
            {/* Name */}
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-500">İsim (İlaç veya Vitamin)</label>
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Örn: B12, Magnezyum, Aspirin"
                className="w-full p-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden"
              />
            </div>

            {/* Dosage */}
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-500">Dozaj / Ölçü</label>
              <input
                type="text"
                required
                value={dosageInput}
                onChange={(e) => setDosageInput(e.target.value)}
                placeholder="Örn: 1 Tablet, 5 damla, 1 ölçek"
                className="w-full p-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden"
              />
            </div>

            {/* Time */}
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-500">Hatırlatma Saati</label>
              <input
                type="time"
                required
                value={timeInput}
                onChange={(e) => setTimeInput(e.target.value)}
                className="w-full p-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden text-center font-bold font-mono"
              />
            </div>

            {/* Category */}
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-500">Kategori</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTypeInput('ilac')}
                  className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    typeInput === 'ilac'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-slate-900 text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  💊 İlaç
                </button>
                <button
                  type="button"
                  onClick={() => setTypeInput('vitamin')}
                  className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    typeInput === 'vitamin'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-slate-900 text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  ✨ Vitamin
                </button>
              </div>
            </div>

          </div>

          <button
            type="submit"
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Check size={14} />
            <span>Planla & Aktifleştir</span>
          </button>
        </form>
      )}

      {/* TODAY'S DOSES CHECKLIST */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 font-display uppercase tracking-wider flex items-center gap-1.5">
            <Activity size={14} className="text-emerald-500" />
            <span>Bugün Alınması Gerekenler ({todayDateStr})</span>
          </h4>
        </div>

        {reminders.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reminders.map((med) => {
              const isTakenToday = med.takenDates[todayDateStr] || false;
              return (
                <div 
                  key={med.id}
                  className={`p-4 border rounded-2xl flex items-center justify-between gap-4 transition-all ${
                    isTakenToday 
                      ? 'bg-emerald-500/5 border-emerald-500/20 text-slate-500 dark:text-slate-400' 
                      : 'bg-white dark:bg-slate-950/20 border-slate-100 dark:border-slate-850 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {/* Circle badge */}
                    <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center text-lg ${
                      isTakenToday 
                        ? 'bg-emerald-500/10 text-emerald-500' 
                        : med.type === 'ilac' 
                          ? 'bg-amber-500/10 text-amber-500' 
                          : 'bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-500'
                    }`}>
                      {isTakenToday ? <Check size={18} /> : med.type === 'ilac' ? '💊' : '✨'}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h5 className={`text-xs font-black truncate font-display ${isTakenToday ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-100'}`}>
                          {med.name}
                        </h5>
                        <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md ${
                          med.type === 'ilac' 
                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' 
                            : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                        }`}>
                          {med.type === 'ilac' ? 'İLAÇ' : 'VİTAMİN'}
                        </span>
                      </div>

                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium flex items-center gap-2 mt-0.5">
                        <span className="flex items-center gap-0.5 font-mono font-bold"><Clock size={11} /> {med.time}</span>
                        <span>•</span>
                        <span>{med.dosage}</span>
                      </p>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-2 shrink-0">
                    {/* Alert Test button to fire notification */}
                    {med.active && !isTakenToday && (
                      <button
                        onClick={() => handleTestTrigger(med)}
                        className="p-1.5 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
                        title="Zili Test Et"
                      >
                        <Bell size={12} />
                      </button>
                    )}

                    {/* Active state toggle */}
                    <button
                      onClick={() => onToggleReminderActive(med.id)}
                      className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                      title={med.active ? 'Sustur' : 'Aktifleştir'}
                    >
                      {med.active ? (
                        <ToggleRight size={22} className="text-emerald-500" />
                      ) : (
                        <ToggleLeft size={22} className="text-slate-300 dark:text-slate-700" />
                      )}
                    </button>

                    {/* Checkoff Button */}
                    {med.active && (
                      <button
                        onClick={() => onToggleReminderTaken(med.id, todayDateStr)}
                        className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          isTakenToday 
                            ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700' 
                            : 'bg-white dark:bg-slate-900 border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                        title={isTakenToday ? 'Alınmadı Olarak İşaretle' : 'Alındı İşaretle'}
                      >
                        <Check size={12} className={isTakenToday ? 'stroke-[3]' : ''} />
                      </button>
                    )}

                    {/* Delete button */}
                    <button
                      onClick={() => onDeleteReminder(med.id)}
                      className="p-2 text-slate-300 hover:text-rose-500 rounded-xl hover:bg-rose-50/50 dark:hover:bg-rose-950/10 transition-colors cursor-pointer"
                      title="Sil"
                    >
                      <Trash size={12} />
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center text-xs text-slate-400 space-y-2">
            <Pill size={28} className="mx-auto text-slate-300 dark:text-slate-700" />
            <p className="font-bold">Henüz Hatırlatıcı Kurmadınız</p>
            <p className="text-[10px] text-slate-500 max-w-xs mx-auto">
              Sağ üstteki "Hatırlatıcı Ekle" butonuna tıklayarak günlük ilaç ve vitaminlerinizin saatini kaydedin.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};
