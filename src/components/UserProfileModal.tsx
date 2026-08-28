import React, { useState, useEffect } from 'react';
import { UserProfile, Gender, ActivityLevel, DietGoal } from '../types';
import { calculateBMR, calculateTDEE, calculateDailyCalorieTarget, getBMIInfo, getActivityLevelLabel } from '../utils/calculations';
import { X, Save, User, Scale, Activity, Award, Trophy, Lock, Shield, Star, ShieldAlert, Key, Check } from 'lucide-react';
import { ALL_BADGES, COMPETITIONS } from './CompetitionSection';

interface UserProfileModalProps {
  currentProfile: UserProfile | null;
  onSave: (profile: UserProfile) => void;
  onClose: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  currentProfile,
  onSave,
  onClose,
}) => {
  const [activeModalTab, setActiveModalTab] = useState<'profile' | 'security' | 'feedback'>('profile');

  const [age, setAge] = useState<number>(28);
  const [gender, setGender] = useState<Gender>('kadın');
  const [height, setHeight] = useState<number>(168);
  const [weight, setWeight] = useState<number>(65);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('orta');
  const [goal, setGoal] = useState<DietGoal>('kilo_ver');
  const [targetWeight, setTargetWeight] = useState<number>(60);
  const [dailyCalorieTarget, setDailyCalorieTarget] = useState<number>(1800);
  const [dailyWaterTarget, setDailyWaterTarget] = useState<number>(2500);

  // Security & Privacy states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [isPrivateProfile, setIsPrivateProfile] = useState(false);
  const [shareSteps, setShareSteps] = useState(true);
  const [cookiesAllowed, setCookiesAllowed] = useState(true);

  // Feedback states
  const [userRating, setUserRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  // Initialize form with current profile values if available
  useEffect(() => {
    if (currentProfile) {
      setAge(currentProfile.age);
      setGender(currentProfile.gender);
      setHeight(currentProfile.height);
      setWeight(currentProfile.weight);
      setActivityLevel(currentProfile.activityLevel);
      setGoal(currentProfile.goal);
      setTargetWeight(currentProfile.targetWeight || currentProfile.weight);
      setDailyCalorieTarget(currentProfile.dailyCalorieTarget);
      setDailyWaterTarget(currentProfile.dailyWaterTarget);
    }

    // Load custom privacy options from localStorage
    const savedPrivacy = localStorage.getItem('fittakip_privacy_settings');
    if (savedPrivacy) {
      try {
        const parsed = JSON.parse(savedPrivacy);
        setIsPrivateProfile(!!parsed.isPrivateProfile);
        setShareSteps(!!parsed.shareSteps);
        setCookiesAllowed(!!parsed.cookiesAllowed);
      } catch (e) {
        console.error(e);
      }
    }
  }, [currentProfile]);

  // Recalculate automatic targets when inputs change
  useEffect(() => {
    const bmr = calculateBMR(weight, height, age, gender);
    const tdee = calculateTDEE(bmr, activityLevel);
    const calTarget = calculateDailyCalorieTarget(tdee, goal, gender);
    setDailyCalorieTarget(calTarget);

    // Calculate water target: 35ml per kg of body weight
    const waterTarget = Math.round((weight * 35) / 100) * 100;
    setDailyWaterTarget(Math.max(2000, waterTarget)); // Minimum 2L
  }, [age, gender, height, weight, activityLevel, goal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bmr = calculateBMR(weight, height, age, gender);
    const tdee = calculateTDEE(bmr, activityLevel);
    const computedCalorieTarget = calculateDailyCalorieTarget(tdee, goal, gender);

    const updatedProfile: UserProfile = {
      age,
      gender,
      height,
      weight,
      activityLevel,
      goal,
      bmr: Math.round(bmr),
      tdee,
      dailyCalorieTarget: computedCalorieTarget,
      dailyWaterTarget,
      targetWeight: targetWeight || weight,
    };
    onSave(updatedProfile);
  };

  const handleSavePrivacySettings = () => {
    const settings = { isPrivateProfile, shareSteps, cookiesAllowed };
    localStorage.setItem('fittakip_privacy_settings', JSON.stringify(settings));
    alert('Gizlilik ayarlarınız başarıyla güncellendi!');
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);

    if (!currentPassword) {
      setPasswordStatus({ type: 'error', message: 'Mevcut şifrenizi girmeniz gerekmektedir.' });
      return;
    }
    if (newPassword !== newPasswordConfirm) {
      setPasswordStatus({ type: 'error', message: 'Yeni şifreler eşleşmiyor.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordStatus({ type: 'error', message: 'Yeni şifre en az 6 karakter olmalıdır.' });
      return;
    }

    // Save password
    localStorage.setItem('fittakip_user_password', newPassword);
    setPasswordStatus({ type: 'success', message: 'Şifreniz başarıyla değiştirildi!' });
    setCurrentPassword('');
    setNewPassword('');
    setNewPasswordConfirm('');
  };

  const handleDeleteAccount = () => {
    const firstConfirm = confirm('HESABINIZI SİLMEK ÜZERESİNİZ!\n\nBu işlem geri alınamaz. Tüm kayıtlı verileriniz, kalori, su ve kilo geçmişiniz kalıcı olarak silinecektir. Devam etmek istiyor musunuz?');
    if (firstConfirm) {
      const secondConfirm = confirm('SON UYARI!\n\nTüm ilerleme verileriniz kaybolacak. Hesabınızı kalıcı olarak silmek istediğinize emin misiniz?');
      if (secondConfirm) {
        localStorage.clear();
        alert('Hesabınız ve tüm verileriniz başarıyla silindi. Sayfa yenileniyor...');
        window.location.reload();
      }
    }
  };

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (userRating === 0) {
      alert('Lütfen öncelikle bir yıldız derecelendirmesi seçin!');
      return;
    }
    if (!feedbackText.trim()) {
      alert('Lütfen geri bildiriminizi yazın!');
      return;
    }

    const feedbackObj = {
      rating: userRating,
      text: feedbackText.trim(),
      timestamp: new Date().toISOString()
    };

    // Save to localStorage list of feedbacks
    const existingStr = localStorage.getItem('fittakip_user_feedbacks') || '[]';
    try {
      const parsed = JSON.parse(existingStr);
      parsed.push(feedbackObj);
      localStorage.setItem('fittakip_user_feedbacks', JSON.stringify(parsed));
    } catch (err) {
      localStorage.setItem('fittakip_user_feedbacks', JSON.stringify([feedbackObj]));
    }

    setFeedbackSuccess(true);
    setFeedbackText('');
  };

  const bmiInfo = getBMIInfo(weight, height);

  return (
    <div id="profile-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400">
              <User size={22} id="modal-title-icon" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100">Kullanıcı İşlemleri Paneli</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Profil ayarları, gizlilik, güvenlik ve değerlendirme</p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
          >
            <X size={20} id="modal-close-icon" />
          </button>
        </div>

        {/* Modal Tab Selector */}
        <div className="flex border-b border-slate-100 dark:border-slate-800 px-6 bg-slate-50/50 dark:bg-slate-900/50 shrink-0">
          <button
            type="button"
            onClick={() => setActiveModalTab('profile')}
            className={`flex-1 py-3 text-center text-xs font-bold transition-all border-b-2 cursor-pointer ${
              activeModalTab === 'profile'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-extrabold'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            Profil & Hedefler
          </button>
          <button
            type="button"
            onClick={() => setActiveModalTab('security')}
            className={`flex-1 py-3 text-center text-xs font-bold transition-all border-b-2 cursor-pointer ${
              activeModalTab === 'security'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-extrabold'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            Gizlilik & Güvenlik
          </button>
          <button
            type="button"
            onClick={() => setActiveModalTab('feedback')}
            className={`flex-1 py-3 text-center text-xs font-bold transition-all border-b-2 cursor-pointer ${
              activeModalTab === 'feedback'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-extrabold'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            Puan Ver & Geri Bildirim
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* TAB 1: PROFILE & GOALS */}
          {activeModalTab === 'profile' && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Left Side: Demographic Inputs */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
                    <User size={16} /> Kişisel Bilgiler
                  </h3>

                  {/* Gender (Cinsiyet) */}
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Cinsiyet</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setGender('kadın')}
                        className={`py-2 px-4 rounded-xl border text-sm font-medium transition-all duration-200 cursor-pointer ${
                          gender === 'kadın'
                            ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 ring-2 ring-emerald-500/10'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        Kadın
                      </button>
                      <button
                        type="button"
                        onClick={() => setGender('erkek')}
                        className={`py-2 px-4 rounded-xl border text-sm font-medium transition-all duration-200 cursor-pointer ${
                          gender === 'erkek'
                            ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 ring-2 ring-emerald-500/10'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        Erkek
                      </button>
                    </div>
                  </div>

                  {/* Age & Height */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="input-age" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Yaş (Yıl)</label>
                      <input
                        id="input-age"
                        type="number"
                        min="1"
                        max="120"
                        required
                        value={age}
                        onChange={(e) => setAge(parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100 transition-colors"
                      />
                    </div>
                    <div>
                      <label htmlFor="input-height" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Boy (cm)</label>
                      <input
                        id="input-height"
                        type="number"
                        min="50"
                        max="250"
                        required
                        value={height}
                        onChange={(e) => setHeight(parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Current & Target Weight */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="input-weight" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Güncel Kilo (kg)</label>
                      <input
                        id="input-weight"
                        type="number"
                        step="0.1"
                        min="20"
                        max="300"
                        required
                        value={weight}
                        onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100 transition-colors"
                      />
                    </div>
                    <div>
                      <label htmlFor="input-target-weight" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Hedef Kilo (kg)</label>
                      <input
                        id="input-target-weight"
                        type="number"
                        step="0.1"
                        min="20"
                        max="300"
                        required
                        value={targetWeight}
                        onChange={(e) => setTargetWeight(parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Activity Level */}
                  <div>
                    <label htmlFor="input-activity" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Aktivite Seviyesi</label>
                    <select
                      id="input-activity"
                      value={activityLevel}
                      onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100 transition-colors"
                    >
                      <option value="sedanter">Sedanter (Hareketsiz / Ofis çalışanı)</option>
                      <option value="hafif">Hafif Aktif (Haftada 1-3 gün spor)</option>
                      <option value="orta">Orta Aktif (Haftada 3-5 gün spor)</option>
                      <option value="aktif">Çok Aktif (Haftada 6-7 gün yoğun spor)</option>
                      <option value="cok_aktif">Profesyonel Aktif (Günde çift antrenman)</option>
                    </select>
                  </div>
                </div>

                {/* Right Side: Goals & Summary Calculations */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
                    <Award size={16} /> Hedef & Plan
                  </h3>

                  {/* Diet Goal (Kilo Hedefi) */}
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Haftalık Hedef</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setGoal('kilo_ver')}
                        className={`py-2 px-2 rounded-xl border text-xs font-medium text-center transition-all duration-200 cursor-pointer ${
                          goal === 'kilo_ver'
                            ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 ring-2 ring-emerald-500/10'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        Kilo Ver
                      </button>
                      <button
                        type="button"
                        onClick={() => setGoal('kilo_koru')}
                        className={`py-2 px-2 rounded-xl border text-xs font-medium text-center transition-all duration-200 cursor-pointer ${
                          goal === 'kilo_koru'
                            ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 ring-2 ring-emerald-500/10'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        Kilo Koru
                      </button>
                      <button
                        type="button"
                        onClick={() => setGoal('kilo_al')}
                        className={`py-2 px-2 rounded-xl border text-xs font-medium text-center transition-all duration-200 cursor-pointer ${
                          goal === 'kilo_al'
                            ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 ring-2 ring-emerald-500/10'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        Kilo Al
                      </button>
                    </div>
                  </div>

                  {/* Calculated Outputs / BMI Box */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500 dark:text-slate-400">Vücut Kitle Endeksi (VKE / BMI)</span>
                      <span className={`text-sm font-bold ${bmiInfo.color}`}>{bmiInfo.bmi}</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400">Durum</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${bmiInfo.bgColor} ${bmiInfo.color}`}>
                        {bmiInfo.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400">İdeal Kilo Aralığı</span>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {bmiInfo.idealWeightRange.min} - {bmiInfo.idealWeightRange.max} kg
                      </span>
                    </div>
                  </div>

                  {/* Goal Targets Preview */}
                  <div className="p-4 rounded-2xl bg-emerald-50/40 dark:bg-emerald-950/10 border border-emerald-500/15 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider mb-1">
                      <Scale size={13} /> Hesaplanan Günlük İhtiyaçlar
                    </div>
                    <div className="flex justify-between items-center text-xs text-slate-600 dark:text-slate-400">
                      <span>Bazal Metabolizma Hızı (BMR):</span>
                      <span className="font-mono font-medium text-slate-800 dark:text-slate-300">
                        {Math.round(calculateBMR(weight, height, age, gender))} kcal
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-slate-600 dark:text-slate-400">
                      <span>Toplam Enerji Harcaması (TDEE):</span>
                      <span className="font-mono font-medium text-slate-800 dark:text-slate-300">
                        {calculateTDEE(calculateBMR(weight, height, age, gender), activityLevel)} kcal
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-bold text-slate-800 dark:text-slate-200 border-t border-emerald-500/10 pt-2">
                      <span className="flex items-center gap-1">Hedef Kalori Alımı:</span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400 text-sm">
                        {dailyCalorieTarget} kcal/gün
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-bold text-slate-800 dark:text-slate-200">
                      <span className="flex items-center gap-1">Hedef Su Alımı:</span>
                      <span className="font-mono text-blue-600 dark:text-blue-400 text-sm">
                        {(dailyWaterTarget / 1000).toFixed(1)} L/gün
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Explicit Overrides */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="input-calorie-target" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Özel Kalori Hedefi (İsteğe Bağlı)</label>
                  <input
                    id="input-calorie-target"
                    type="number"
                    min="500"
                    max="10000"
                    value={dailyCalorieTarget}
                    onChange={(e) => setDailyCalorieTarget(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100 font-mono transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="input-water-target" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Özel Su Hedefi (ml, İsteğe Bağlı)</label>
                  <input
                    id="input-water-target"
                    type="number"
                    step="100"
                    min="500"
                    max="10000"
                    value={dailyWaterTarget}
                    onChange={(e) => setDailyWaterTarget(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100 font-mono transition-colors"
                  />
                </div>
              </div>

              {/* ENHANCED SECTIONS: Yarışmalarım, Sıralamam, Hedeflerim ve Kazandığım Rozetler */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-6">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
                  <Trophy size={16} className="text-amber-500" /> Yarışma & Başarı İstatistiklerim
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Column 1: Yarışmalarım & Sıralamam */}
                  <div className="space-y-4">
                    {/* 1. Yarışmalarım */}
                    <div className="bg-slate-50/50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800/60 p-4 rounded-2xl space-y-2">
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Yarışmalarım</span>
                      {currentProfile?.joinedCompetitions && currentProfile.joinedCompetitions.length > 0 ? (
                        <div className="space-y-1.5">
                          {COMPETITIONS.filter(c => currentProfile.joinedCompetitions?.includes(c.id)).map(comp => (
                            <div key={comp.id} className="flex items-center justify-between p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800/40">
                              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{comp.name}</span>
                              <span className="text-[9px] font-black uppercase text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-md">AKTİF</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 dark:text-slate-500 italic">Aktif katıldığınız bir yarışma bulunmamaktadır.</p>
                      )}
                    </div>

                    {/* 2. Sıralamam */}
                    <div className="bg-slate-50/50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800/60 p-4 rounded-2xl space-y-2">
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Sıralamam</span>
                      {currentProfile?.joinedCompetitions && currentProfile.joinedCompetitions.length > 0 ? (
                        <div className="space-y-1.5">
                          {COMPETITIONS.filter(c => currentProfile.joinedCompetitions?.includes(c.id)).map((comp, idx) => {
                            const rank = idx === 0 ? 3 : idx === 1 ? 2 : 4;
                            return (
                              <div key={comp.id + '_rank'} className="flex items-center justify-between p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800/40">
                                <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">{comp.name.split(' ').slice(1).join(' ')}</span>
                                <span className="text-xs font-mono font-black text-amber-600 dark:text-amber-400">
                                  {rank}. Sıra / 7 Kişi
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 dark:text-slate-500 italic">Sıralamanızın görünmesi için bir yarışmaya katılın.</p>
                      )}
                    </div>
                  </div>

                  {/* Column 2: Hedeflerim & Kazandığım Rozetler */}
                  <div className="space-y-4">
                    {/* 3. Hedeflerim */}
                    <div className="bg-slate-50/50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800/60 p-4 rounded-2xl space-y-2">
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Hedeflerim</span>
                      <div className="grid grid-cols-2 gap-2 text-center">
                        <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800/40">
                          <span className="block text-[8px] text-slate-400 uppercase tracking-wider font-bold">Kilo Hedefi</span>
                          <span className="text-sm font-black font-mono text-slate-700 dark:text-slate-200">{targetWeight || weight} kg</span>
                        </div>
                        <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800/40">
                          <span className="block text-[8px] text-slate-400 uppercase tracking-wider font-bold">Kalori Hedefi</span>
                          <span className="text-sm font-black font-mono text-emerald-600 dark:text-emerald-400">{dailyCalorieTarget} kcal</span>
                        </div>
                        <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800/40 col-span-2">
                          <span className="block text-[8px] text-slate-400 uppercase tracking-wider font-bold">Su Tüketim Hedefi</span>
                          <span className="text-sm font-black font-mono text-blue-500">{(dailyWaterTarget / 1000).toFixed(1)} Litre ({dailyWaterTarget} ml)</span>
                        </div>
                      </div>
                    </div>

                    {/* 4. Kazandığım Rozetler */}
                    <div className="bg-slate-50/50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800/60 p-4 rounded-2xl space-y-2">
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Kazandığım Rozetler</span>
                      {currentProfile?.earnedBadges && currentProfile.earnedBadges.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {ALL_BADGES.filter(b => currentProfile.earnedBadges?.includes(b.id)).map(badge => (
                            <div
                              key={badge.id}
                              className="px-2.5 py-1.5 rounded-xl border bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 flex items-center gap-1.5 shadow-2xs"
                              title={badge.description}
                            >
                              <span className="text-base">{badge.icon}</span>
                              <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">{badge.name}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 dark:text-slate-500 italic">Henüz rozet kazanılmadı. Yarışmalara katılarak ilk rozetinizi kazanın!</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Action Buttons */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 dark:bg-emerald-500 hover:bg-emerald-700 dark:hover:bg-emerald-600 text-white text-sm font-semibold flex items-center gap-1.5 shadow-md shadow-emerald-500/15 dark:shadow-none hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
                >
                  <Save size={16} /> Değişiklikleri Kaydet
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: PRIVACY & SECURITY */}
          {activeModalTab === 'security' && (
            <div className="space-y-6">
              
              {/* Password Change Form */}
              <div className="bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800/80 pb-2">
                  <Key size={14} className="text-emerald-500" /> Şifre Güncelleme
                </h4>
                <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Mevcut Şifre</label>
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••"
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-slate-800 dark:text-slate-100 focus:border-emerald-500 focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Yeni Şifre</label>
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="En az 6 karakter"
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-slate-800 dark:text-slate-100 focus:border-emerald-500 focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Yeni Şifre (Tekrar)</label>
                      <input
                        type="password"
                        required
                        value={newPasswordConfirm}
                        onChange={(e) => setNewPasswordConfirm(e.target.value)}
                        placeholder="••••••"
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-slate-800 dark:text-slate-100 focus:border-emerald-500 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  {passwordStatus && (
                    <div className={`p-2.5 rounded-xl text-[11px] font-medium text-center ${
                      passwordStatus.type === 'success' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' : 'bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400'
                    }`}>
                      {passwordStatus.message}
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      Şifreyi Değiştir
                    </button>
                  </div>
                </form>
              </div>

              {/* Data Privacy Settings */}
              <div className="bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800/80 pb-2">
                  <Shield size={14} className="text-emerald-500" /> Veri Gizliliği Tercihleri
                </h4>
                <div className="space-y-3.5 text-xs">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPrivateProfile}
                      onChange={(e) => setIsPrivateProfile(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    <div>
                      <span className="block font-bold text-slate-700 dark:text-slate-200">Profilimi Yarışmalarda Gizli Tut</span>
                      <span className="text-[10px] text-slate-400 leading-normal">Aktif olduğunda diğer kullanıcılar liderlik tablosunda adınızı veya sıralamanızı göremez.</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer border-t border-slate-100 dark:border-slate-800/60 pt-3">
                    <input
                      type="checkbox"
                      checked={shareSteps}
                      onChange={(e) => setShareSteps(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    <div>
                      <span className="block font-bold text-slate-700 dark:text-slate-200">Günlük Adımlarımı Paylaş</span>
                      <span className="text-[10px] text-slate-400 leading-normal">Adım sayınız yarışmalarda aktif olarak hesaplanır ve arkadaşlarınızla yarışmanızı sağlar.</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer border-t border-slate-100 dark:border-slate-800/60 pt-3">
                    <input
                      type="checkbox"
                      checked={cookiesAllowed}
                      onChange={(e) => setCookiesAllowed(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    <div>
                      <span className="block font-bold text-slate-700 dark:text-slate-200">Çerezler ve Yerel Depolamayı Etkinleştir</span>
                      <span className="text-[10px] text-slate-400 leading-normal">Verilerinizin cihazınızda güvenli bir şekilde saklanmasını sağlar (Kapatılırsa ilerlemeniz kaydedilmeyebilir).</span>
                    </div>
                  </label>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={handleSavePrivacySettings}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Save size={14} /> Tercihleri Kaydet
                    </button>
                  </div>
                </div>
              </div>

              {/* Account Deletion */}
              <div className="bg-red-50/20 dark:bg-red-950/10 border border-red-500/10 rounded-3xl p-5 space-y-3.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-red-600 dark:text-red-400 flex items-center gap-1.5 border-b border-red-500/10 pb-2">
                  <ShieldAlert size={15} /> Tehlikeli Bölge
                </h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Hesabınızı sildiğinizde, kalori logs, su tüketim kayıtları, boy/kilo geçmişiniz ve kazandığınız rozetler dahil olmak üzere tüm verileriniz kalıcı olarak kaldırılır.
                </p>
                <div>
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-98"
                  >
                    Kullanıcı Hesabını ve Verileri Kalıcı Olarak Sil
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: RATING & FEEDBACK */}
          {activeModalTab === 'feedback' && (
            <div className="space-y-6">
              <div className="bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 text-center space-y-4">
                
                {feedbackSuccess ? (
                  <div className="py-8 space-y-4 flex flex-col items-center animate-fade-in">
                    <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-950/60 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 mx-auto">
                      <Check size={28} />
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">Geri Bildiriminiz Alındı!</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                        Değerlendirmeniz ve yorumlarınız sistemimize kaydedildi. Uygulamamızı her gün daha da mükemmelleştirmek için canla başla çalışıyoruz. Teşekkür ederiz!
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFeedbackSuccess(false);
                        setUserRating(0);
                      }}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                    >
                      Yeni Bir Değerlendirme Yap
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitFeedback} className="space-y-5 text-left">
                    <div className="text-center space-y-1.5">
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Uygulamayı Değerlendirin</h4>
                      <p className="text-xs text-slate-400">FitTakip deneyiminizi derecelendirin ve bize destek olun!</p>
                    </div>

                    {/* Interactive Rating Stars */}
                    <div className="flex justify-center items-center gap-2 py-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setUserRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="p-1 cursor-pointer transition-transform hover:scale-125 focus:outline-hidden"
                        >
                          <Star
                            size={32}
                            className={`transition-all duration-150 ${
                              star <= (hoverRating || userRating)
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-200 dark:text-slate-800'
                            }`}
                          />
                        </button>
                      ))}
                    </div>

                    {/* Descriptive Emoji Banner */}
                    <div className="text-center">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        {userRating === 1 ? '😞 Çok Kötü' :
                         userRating === 2 ? '😐 İdare Eder' :
                         userRating === 3 ? '🙂 Güzel' :
                         userRating === 4 ? '😊 Çok İyi' :
                         userRating === 5 ? '🤩 Muhteşem!' :
                         'Derecelendirme seçin'}
                      </span>
                    </div>

                    {/* Feedback details */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Görüş ve Önerileriniz</label>
                      <textarea
                        required
                        rows={4}
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                        placeholder="Uygulamayı nasıl daha iyi yapabiliriz? Yorumlarınızı yazın..."
                        className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl text-xs text-slate-800 dark:text-slate-100 focus:border-emerald-500 focus:outline-hidden leading-relaxed"
                      />
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer transition-colors"
                      >
                        Değerlendirmeyi Gönder
                      </button>
                    </div>
                  </form>
                )}

              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
