import React, { useState } from 'react';
import { UserProfile, Gender, ActivityLevel, DietGoal } from '../types';
import { LogIn, UserPlus, Heart, Sparkles, Scale, Info } from 'lucide-react';
import { calculateBMR, calculateTDEE, calculateDailyCalorieTarget } from '../utils/calculations';

interface AuthContainerProps {
  onLoginSuccess: (user: { id: string; name: string; email: string }, profile: UserProfile) => void;
  onContinueAsGuest: () => void;
}

export const AuthContainer: React.FC<AuthContainerProps> = ({
  onLoginSuccess,
  onContinueAsGuest,
}) => {
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Sign up profile fields
  const [age, setAge] = useState<number>(28);
  const [gender, setGender] = useState<Gender>('kadın');
  const [height, setHeight] = useState<number>(168);
  const [weight, setWeight] = useState<number>(65);
  const [targetWeight, setTargetWeight] = useState<number>(60);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('orta');
  const [goal, setGoal] = useState<DietGoal>('kilo_ver');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Lütfen tüm alanları doldurun.');
      return;
    }

    // Get registered users list from local storage
    const usersStr = localStorage.getItem('fittakip_registered_users');
    const users = usersStr ? JSON.parse(usersStr) : [];

    const foundUser = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());

    if (!foundUser) {
      setError('E-posta adresi bulunamadı. Lütfen yeni bir hesap oluşturun.');
      return;
    }

    if (foundUser.password !== password) {
      setError('Hatalı şifre. Lütfen tekrar deneyin.');
      return;
    }

    // Load user profile
    const profileKey = `fittakip_profile_${foundUser.id}`;
    const profileStr = localStorage.getItem(profileKey);
    let profile: UserProfile;

    if (profileStr) {
      profile = JSON.parse(profileStr);
    } else {
      // Create a default profile if missing
      const bmr = calculateBMR(65, 168, 28, 'kadın');
      const tdee = calculateTDEE(bmr, 'orta');
      profile = {
        age: 28,
        gender: 'kadın',
        height: 168,
        weight: 65,
        activityLevel: 'orta',
        goal: 'kilo_ver',
        bmr: Math.round(bmr),
        tdee,
        dailyCalorieTarget: calculateDailyCalorieTarget(tdee, 'kilo_ver', 'kadın'),
        dailyWaterTarget: 2500,
        targetWeight: 60,
      };
      localStorage.setItem(profileKey, JSON.stringify(profile));
    }

    onLoginSuccess({ id: foundUser.id, name: foundUser.name, email: foundUser.email }, profile);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password) {
      setError('Lütfen tüm zorunlu alanları doldurun.');
      return;
    }

    const usersStr = localStorage.getItem('fittakip_registered_users');
    const users = usersStr ? JSON.parse(usersStr) : [];

    const emailExists = users.some((u: any) => u.email.toLowerCase() === email.toLowerCase());
    if (emailExists) {
      setError('Bu e-posta adresi zaten kayıtlı.');
      return;
    }

    // Calculate goals
    const bmr = calculateBMR(weight, height, age, gender);
    const tdee = calculateTDEE(bmr, activityLevel);
    const calTarget = calculateDailyCalorieTarget(tdee, goal, gender);
    const waterTarget = Math.max(2000, Math.round((weight * 35) / 100) * 100);

    const newUserId = 'user_' + Date.now();
    const newUserObj = {
      id: newUserId,
      name,
      email,
      password,
    };

    const newUserProfile: UserProfile = {
      age,
      gender,
      height,
      weight,
      activityLevel,
      goal,
      bmr: Math.round(bmr),
      tdee,
      dailyCalorieTarget: calTarget,
      dailyWaterTarget: waterTarget,
      targetWeight: targetWeight || weight,
    };

    // Save user & profile
    users.push(newUserObj);
    localStorage.setItem('fittakip_registered_users', JSON.stringify(users));
    localStorage.setItem(`fittakip_profile_${newUserId}`, JSON.stringify(newUserProfile));

    // Save initial weight log automatically
    const initialWeightHistory = [
      {
        id: 'wt_' + Date.now(),
        date: new Date().toISOString().split('T')[0],
        weight: weight,
      }
    ];
    localStorage.setItem(`fittakip_weight_history_${newUserId}`, JSON.stringify(initialWeightHistory));

    onLoginSuccess({ id: newUserId, name, email }, newUserProfile);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      
      {/* Brand Header */}
      <div className="mb-6 text-center space-y-1 max-w-sm">
        <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-emerald-500 text-white shadow-xl shadow-emerald-500/20 mb-2">
          <Heart size={32} className="animate-pulse" />
        </div>
        <h1 className="text-3xl font-black font-display tracking-tight text-slate-800 dark:text-slate-100">
          Fit<span className="text-emerald-500">Takip</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Kalori hesabı, kilo, su takibi ve sağlıklı beslenme rehberiniz.
        </p>
      </div>

      {/* Main card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xl w-full max-w-md transition-all duration-300">
        
        {/* Toggle tabs */}
        <div className="flex gap-2 p-1 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 mb-6">
          <button
            onClick={() => { setIsLogin(true); setError(''); }}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${
              isLogin 
                ? 'bg-emerald-600 text-white shadow-xs' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            Giriş Yap
          </button>
          <button
            onClick={() => { setIsLogin(false); setError(''); }}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${
              !isLogin 
                ? 'bg-emerald-600 text-white shadow-xs' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            Hesap Oluştur
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/20 border border-red-500/10 text-red-600 dark:text-red-400 text-xs font-semibold rounded-xl flex items-center gap-1.5">
            <Info size={14} /> {error}
          </div>
        )}

        {isLogin ? (
          /* Login Form */
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="auth-email-in" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">E-posta Adresi</label>
              <input
                id="auth-email-in"
                type="email"
                required
                placeholder="Örn: isim@adres.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="auth-password-in" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">Şifre</label>
              <input
                id="auth-password-in"
                type="password"
                required
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/10 transition-all active:scale-[0.99]"
            >
              <LogIn size={16} /> Oturum Aç
            </button>
          </form>
        ) : (
          /* Sign Up Form with multi-step-like setup */
          <form onSubmit={handleRegister} className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Sparkles size={14} /> Temel Bilgiler
              </h3>
              
              <div>
                <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Ad Soyad *</label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  placeholder="Örn: Elif Yılmaz"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="auth-email-up" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">E-posta *</label>
                <input
                  id="auth-email-up"
                  type="email"
                  required
                  placeholder="isim@adres.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="auth-password-up" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Şifre *</label>
                <input
                  id="auth-password-up"
                  type="password"
                  required
                  placeholder="En az 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Calculations & Physical Metrics */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Scale size={14} /> Vücut Analiz Bilgileri
              </h3>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">Cinsiyet</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as Gender)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-xs text-slate-700 dark:text-slate-300 focus:outline-hidden"
                  >
                    <option value="kadın">Kadın</option>
                    <option value="erkek">Erkek</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="input-auth-age" className="block text-[10px] font-semibold text-slate-400 mb-1">Yaş</label>
                  <input
                    id="input-auth-age"
                    type="number"
                    min="10"
                    max="100"
                    value={age}
                    onChange={(e) => setAge(parseInt(e.target.value) || 28)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-xs font-mono focus:outline-hidden text-slate-700 dark:text-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label htmlFor="input-auth-height" className="block text-[10px] font-semibold text-slate-400 mb-1">Boy (cm)</label>
                  <input
                    id="input-auth-height"
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(parseInt(e.target.value) || 168)}
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-xs font-mono focus:outline-hidden text-slate-700 dark:text-slate-300 text-center"
                  />
                </div>
                <div>
                  <label htmlFor="input-auth-weight" className="block text-[10px] font-semibold text-slate-400 mb-1">Kilo (kg)</label>
                  <input
                    id="input-auth-weight"
                    type="number"
                    step="0.1"
                    value={weight}
                    onChange={(e) => setWeight(parseFloat(e.target.value) || 65)}
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-xs font-mono focus:outline-hidden text-slate-700 dark:text-slate-300 text-center"
                  />
                </div>
                <div>
                  <label htmlFor="input-auth-target-weight" className="block text-[10px] font-semibold text-slate-400 mb-1">Hedef (kg)</label>
                  <input
                    id="input-auth-target-weight"
                    type="number"
                    step="0.1"
                    value={targetWeight}
                    onChange={(e) => setTargetWeight(parseFloat(e.target.value) || 60)}
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-xs font-mono focus:outline-hidden text-slate-700 dark:text-slate-300 text-center"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="select-auth-activity" className="block text-[10px] font-semibold text-slate-400 mb-1">Aktivite Seviyesi</label>
                <select
                  id="select-auth-activity"
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-xs text-slate-700 dark:text-slate-300 focus:outline-hidden"
                >
                  <option value="sedanter">Sedanter (Hareketsiz)</option>
                  <option value="hafif">Hafif Egzersiz (1-3 gün/hafta)</option>
                  <option value="orta">Orta Egzersiz (3-5 gün/hafta)</option>
                  <option value="aktif">Yoğun Egzersiz (6-7 gün/hafta)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">Haftalık Hedef</label>
                <div className="grid grid-cols-3 gap-1">
                  {(['kilo_ver', 'kilo_koru', 'kilo_al'] as DietGoal[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGoal(g)}
                      className={`py-1 rounded-md text-[10px] font-bold border transition-all ${
                        goal === g 
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600' 
                          : 'border-slate-200 dark:border-slate-800 text-slate-500'
                      }`}
                    >
                      {g === 'kilo_ver' ? 'Kilo Ver' : g === 'kilo_koru' ? 'Koru' : 'Kilo Al'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/10 transition-all active:scale-[0.99]"
            >
              <UserPlus size={16} /> Kayıt Ol ve Başla
            </button>
          </form>
        )}

        {/* Divider */}
        <div className="relative my-6 flex items-center justify-center">
          <div className="absolute inset-x-0 h-[1px] bg-slate-100 dark:bg-slate-800" />
          <span className="relative bg-white dark:bg-slate-900 px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            veya
          </span>
        </div>

        {/* Continue as Guest */}
        <button
          onClick={onContinueAsGuest}
          className="w-full py-2.5 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          Kayıt Olmadan Misafir Olarak Devam Et
        </button>

      </div>
    </div>
  );
};
