import { FoodItem } from '../types';

export const presetFoods: FoodItem[] = [
  // Kahvaltılıklar
  { id: '1', name: 'Haşlanmış Yumurta (1 adet)', calories: 75, protein: 6.3, carbs: 0.6, fat: 5.3, servingSize: 'Adet' },
  { id: '2', name: 'Ezine Peyniri (Tam yağlı, 30g)', calories: 93, protein: 5.2, carbs: 0.7, fat: 7.8, servingSize: 'Dilim (30g)' },
  { id: '3', name: 'Siyah Zeytin (1 adet)', calories: 8, protein: 0.1, carbs: 0.3, fat: 0.8, servingSize: 'Adet' },
  { id: '4', name: 'Yeşil Zeytin (1 adet)', calories: 6, protein: 0.1, carbs: 0.2, fat: 0.6, servingSize: 'Adet' },
  { id: '5', name: 'Süzme Bal (1 tatlı kaşığı)', calories: 30, protein: 0.0, carbs: 8.2, fat: 0.0, servingSize: 'Tatlı Kaşığı' },
  { id: '6', name: 'Tereyağı (1 tatlı kaşığı)', calories: 36, protein: 0.0, carbs: 0.0, fat: 4.0, servingSize: 'Tatlı Kaşığı' },
  { id: '7', name: 'Menemen (1 porsiyon)', calories: 175, protein: 9.0, carbs: 7.0, fat: 12.0, servingSize: 'Porsiyon' },
  { id: '8', name: 'Simit (1 adet)', calories: 275, protein: 8.5, carbs: 57.0, fat: 3.5, servingSize: 'Adet' },
  { id: '9', name: 'Yulaf Ezmesi (40g)', calories: 150, protein: 5.0, carbs: 26.0, fat: 2.8, servingSize: 'Porsiyon (40g)' },
  { id: '10', name: 'Kaşar Peyniri (30g)', calories: 110, protein: 8.0, carbs: 0.8, fat: 8.5, servingSize: 'Dilim (30g)' },

  // Ana Yemekler
  { id: '11', name: 'Tavuk Izgara (Göğüs, 150g)', calories: 165, protein: 31.0, carbs: 0.0, fat: 3.6, servingSize: 'Porsiyon (150g)' },
  { id: '12', name: 'Köfte Izgara (4 adet)', calories: 200, protein: 18.0, carbs: 6.0, fat: 12.0, servingSize: 'Porsiyon' },
  { id: '13', name: 'Etli Kuru Fasulye (1 porsiyon)', calories: 280, protein: 16.0, carbs: 32.0, fat: 9.0, servingSize: 'Porsiyon' },
  { id: '14', name: 'Mercimek Çorbası (1 kepçe)', calories: 120, protein: 6.5, carbs: 18.0, fat: 2.5, servingSize: 'Kepçe' },
  { id: '15', name: 'Pirinc Pilavı (1 porsiyon)', calories: 250, protein: 4.0, carbs: 53.0, fat: 2.5, servingSize: 'Porsiyon (150g)' },
  { id: '16', name: 'Bulgur Pilavı (1 porsiyon)', calories: 180, protein: 5.5, carbs: 35.0, fat: 1.8, servingSize: 'Porsiyon (150g)' },
  { id: '17', name: 'Somon Izgara (150g)', calories: 260, protein: 28.0, carbs: 0.0, fat: 15.0, servingSize: 'Porsiyon' },
  { id: '18', name: 'Zeytinyağlı Taze Fasulye (1 porsiyon)', calories: 110, protein: 2.5, carbs: 12.0, fat: 6.0, servingSize: 'Porsiyon' },
  { id: '19', name: 'Lahmacun (1 adet)', calories: 240, protein: 12.0, carbs: 32.0, fat: 8.0, servingSize: 'Adet' },
  { id: '20', name: 'Ev Yapımı Çorba (Sebze)', calories: 85, protein: 2.0, carbs: 14.0, fat: 2.0, servingSize: 'Kase' },

  // Meyveler & Tatlılar
  { id: '21', name: 'Elma (Orta boy)', calories: 95, protein: 0.5, carbs: 25.0, fat: 0.3, servingSize: 'Adet' },
  { id: '22', name: 'Muz (Orta boy)', calories: 105, protein: 1.3, carbs: 27.0, fat: 0.4, servingSize: 'Adet' },
  { id: '23', name: 'Mandalin (Orta boy)', calories: 45, protein: 0.6, carbs: 11.0, fat: 0.1, servingSize: 'Adet' },
  { id: '24', name: 'Çilek (100g)', calories: 32, protein: 0.7, carbs: 7.7, fat: 0.3, servingSize: 'Porsiyon' },
  { id: '25', name: 'Ceviz İçi (1 adet / bütün)', calories: 26, protein: 0.6, carbs: 0.5, fat: 2.6, servingSize: 'Adet' },
  { id: '26', name: 'Çiğ Badem (10 adet)', calories: 70, protein: 2.5, carbs: 2.5, fat: 6.0, servingSize: 'Porsiyon' },
  { id: '27', name: 'Fıstık Ezmesi (1 yemek kaşığı)', calories: 94, protein: 4.0, carbs: 3.0, fat: 8.0, servingSize: 'Yemek Kaşığı' },
  { id: '28', name: 'Baklava (1 dilim)', calories: 165, protein: 2.0, carbs: 22.0, fat: 8.0, servingSize: 'Dilim' },
  { id: '29', name: 'Sütlaç (1 porsiyon)', calories: 265, protein: 6.0, carbs: 48.0, fat: 5.5, servingSize: 'Kase' },

  // İçecekler & Süt Ürünleri
  { id: '30', name: 'Yoğurt (Yarım yağlı, 150g)', calories: 90, protein: 6.0, carbs: 7.0, fat: 4.5, servingSize: 'Kase' },
  { id: '31', name: 'Yarım Yağlı Süt (200ml)', calories: 94, protein: 6.0, carbs: 9.4, fat: 3.0, servingSize: 'Bardak (200ml)' },
  { id: '32', name: 'Ayran (200ml)', calories: 76, protein: 3.2, carbs: 4.0, fat: 3.2, servingSize: 'Bardak (200ml)' },
  { id: '33', name: 'Şekersiz Filtre Kahve', calories: 2, protein: 0.2, carbs: 0.0, fat: 0.0, servingSize: 'Fincan' },
  { id: '34', name: 'Şekersiz Türk Kahvesi', calories: 2, protein: 0.2, carbs: 0.1, fat: 0.1, servingSize: 'Fincan' },
  { id: '35', name: 'Siyah Çay (Şekersiz)', calories: 1, protein: 0.0, carbs: 0.2, fat: 0.0, servingSize: 'Bardak' },
  { id: '36', name: 'Yeşil Çay (Şekersiz)', calories: 2, protein: 0.0, carbs: 0.2, fat: 0.0, servingSize: 'Kupa' }
];

export const getMealTypeTurkishLabel = (type: string): string => {
  switch (type) {
    case 'breakfast': return 'Kahvaltı';
    case 'lunch': return 'Öğle Yemeği';
    case 'dinner': return 'Akşam Yemeği';
    case 'snack': return 'Ara Öğün';
    default: return 'Öğün';
  }
};
