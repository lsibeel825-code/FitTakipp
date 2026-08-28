import { Gender, ActivityLevel, DietGoal } from '../types';

export const calculateBMR = (weight: number, height: number, age: number, gender: Gender): number => {
  if (gender === 'erkek') {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
};

export const getActivityMultiplier = (level: ActivityLevel): number => {
  switch (level) {
    case 'sedanter': return 1.2;
    case 'hafif': return 1.375;
    case 'orta': return 1.55;
    case 'aktif': return 1.725;
    case 'cok_aktif': return 1.9;
    default: return 1.2;
  }
};

export const getActivityLevelLabel = (level: ActivityLevel): string => {
  switch (level) {
    case 'sedanter': return 'Sedanter (Hareketsiz yaşam)';
    case 'hafif': return 'Hafif Aktif (Haftada 1-3 gün hafif egzersiz)';
    case 'orta': return 'Orta Aktif (Haftada 3-5 gün orta egzersiz)';
    case 'aktif': return 'Çok Aktif (Haftada 6-7 gün ağır egzersiz)';
    case 'cok_aktif': return 'Aşırı Aktif (Günde 2 kez ağır egzersiz/sporcu)';
    default: return '';
  }
};

export const calculateTDEE = (bmr: number, level: ActivityLevel): number => {
  return Math.round(bmr * getActivityMultiplier(level));
};

export const calculateDailyCalorieTarget = (tdee: number, goal: DietGoal, gender: Gender): number => {
  let target = tdee;
  if (goal === 'kilo_ver') {
    target = tdee - 500;
    // Safe minimum calorie limits
    const minSafe = gender === 'kadın' ? 1200 : 1500;
    if (target < minSafe) target = minSafe;
  } else if (goal === 'kilo_al') {
    target = tdee + 400;
  }
  return Math.round(target);
};

export const calculateBMI = (weight: number, heightCm: number): number => {
  const heightM = heightCm / 100;
  if (heightM === 0) return 0;
  return Math.round((weight / (heightM * heightM)) * 10) / 10;
};

export interface BMIInfo {
  bmi: number;
  label: string;
  color: string; // Tailwind class
  bgColor: string;
  idealWeightRange: { min: number; max: number };
}

export const getBMIInfo = (weight: number, heightCm: number): BMIInfo => {
  const bmi = calculateBMI(weight, heightCm);
  const heightM = heightCm / 100;
  const minIdeal = Math.round(18.5 * (heightM * heightM) * 10) / 10;
  const maxIdeal = Math.round(24.9 * (heightM * heightM) * 10) / 10;

  let label = 'Normal';
  let color = 'text-emerald-500';
  let bgColor = 'bg-emerald-50 dark:bg-emerald-950/20';

  if (bmi < 18.5) {
    label = 'Zayıf';
    color = 'text-blue-500';
    bgColor = 'bg-blue-50 dark:bg-blue-950/20';
  } else if (bmi >= 18.5 && bmi <= 24.9) {
    label = 'Normal Kilolu';
    color = 'text-emerald-500';
    bgColor = 'bg-emerald-50 dark:bg-emerald-950/20';
  } else if (bmi >= 25 && bmi <= 29.9) {
    label = 'Fazla Kilolu';
    color = 'text-amber-500';
    bgColor = 'bg-amber-50 dark:bg-amber-950/20';
  } else if (bmi >= 30 && bmi <= 34.9) {
    label = 'Obez (Sınıf 1)';
    color = 'text-orange-500';
    bgColor = 'bg-orange-50 dark:bg-orange-950/20';
  } else if (bmi >= 35 && bmi <= 39.9) {
    label = 'Aşırı Obez (Sınıf 2)';
    color = 'text-red-500';
    bgColor = 'bg-red-50 dark:bg-red-950/20';
  } else {
    label = 'Morbid Obez (Sınıf 3)';
    color = 'text-purple-600';
    bgColor = 'bg-purple-50 dark:bg-purple-950/20';
  }

  return {
    bmi,
    label,
    color,
    bgColor,
    idealWeightRange: { min: minIdeal, max: maxIdeal }
  };
};
