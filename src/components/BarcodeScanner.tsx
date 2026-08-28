import React, { useState, useRef, useEffect } from 'react';
import { 
  Barcode, 
  Camera, 
  CameraOff, 
  Plus, 
  Search, 
  Sparkles, 
  Check, 
  AlertCircle, 
  Info,
  ChevronRight,
  Flame,
  ArrowRight
} from 'lucide-react';
import { FoodItem, MealType } from '../types';

interface BarcodeScannerProps {
  onAddFood: (mealType: MealType, food: FoodItem, quantity: number) => void;
  onTriggerNotification?: (title: string, body: string, type: 'water' | 'meal' | 'weight') => void;
}

interface BarcodedProduct {
  barcode: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  salt: number;
  servingSize: string;
  brand: string;
  imageIcon: string;
}

const BARCODE_DATABASE: Record<string, BarcodedProduct> = {
  '8690504033221': {
    barcode: '8690504033221',
    name: 'Sütaş Tam Yağlı Süt',
    brand: 'Sütaş',
    calories: 62,
    protein: 3.2,
    carbs: 4.7,
    fat: 3.3,
    fiber: 0,
    sugar: 4.7,
    salt: 0.1,
    servingSize: '100ml',
    imageIcon: '🥛'
  },
  '8691234567890': {
    barcode: '8691234567890',
    name: 'Wasa Sade Çavdar Gevreği',
    brand: 'Wasa',
    calories: 360,
    protein: 13,
    carbs: 61,
    fat: 2,
    fiber: 15,
    sugar: 1.5,
    salt: 1,
    servingSize: '100g',
    imageIcon: '🍞'
  },
  '8680123456781': {
    barcode: '8680123456781',
    name: 'Züber Kakaolu Protein Bar',
    brand: 'Züber',
    calories: 145,
    protein: 10,
    carbs: 16,
    fat: 4.5,
    fiber: 4,
    sugar: 9,
    salt: 0.05,
    servingSize: '40g (1 Bar)',
    imageIcon: '🍫'
  },
  '8690624102142': {
    barcode: '8690624102142',
    name: 'Dardanel Ton Balığı (Sızma Yağlı)',
    brand: 'Dardanel',
    calories: 186,
    protein: 24,
    carbs: 0,
    fat: 10,
    fiber: 0,
    sugar: 0,
    salt: 1.2,
    servingSize: '100g',
    imageIcon: '🐟'
  },
  '8690526011313': {
    barcode: '8690526011313',
    name: 'Yörükoğlu Doğal Süzme Yoğurt',
    brand: 'Yörükoğlu',
    calories: 97,
    protein: 7.5,
    carbs: 4.2,
    fat: 5.5,
    fiber: 0,
    sugar: 3.8,
    salt: 0.15,
    servingSize: '100g',
    imageIcon: '🥣'
  },
  '8690756001221': {
    barcode: '8690756001221',
    name: 'Eti Lifalif Yulaf Ezmesi',
    brand: 'Eti',
    calories: 356,
    protein: 12.5,
    carbs: 60,
    fat: 7,
    fiber: 10,
    sugar: 1.2,
    salt: 0.02,
    servingSize: '100g',
    imageIcon: '🌾'
  },
  '8690504001010': {
    barcode: '8690504001010',
    name: 'Sütaş Süzme Peynir',
    brand: 'Sütaş',
    calories: 215,
    protein: 11.5,
    carbs: 2.5,
    fat: 17.5,
    fiber: 0,
    sugar: 2.1,
    salt: 1.8,
    servingSize: '100g',
    imageIcon: '🧀'
  }
};

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({
  onAddFood,
  onTriggerNotification
}) => {
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [manualBarcode, setManualBarcode] = useState<string>('');
  const [scannedProduct, setScannedProduct] = useState<BarcodedProduct | null>(null);
  const [selectedMeal, setSelectedMeal] = useState<MealType>('breakfast');
  const [quantity, setQuantity] = useState<number>(1);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop camera helper
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  };

  // Start camera helper
  const startCamera = async () => {
    setError(null);
    setScannedProduct(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setHasCameraPermission(true);
      setIsScanning(true);

      // Auto scan simulation: mock decode after 3.5 seconds
      setTimeout(() => {
        if (streamRef.current) {
          // pick a random product to simulate successful barcode scan
          const keys = Object.keys(BARCODE_DATABASE);
          const randomKey = keys[Math.floor(Math.random() * keys.length)];
          handleBarcodeSuccess(randomKey);
          stopCamera();
        }
      }, 3500);

    } catch (err) {
      console.error('Kamera açılırken hata:', err);
      setHasCameraPermission(false);
      setIsScanning(false);
      setError('Kameraya erişilemedi. Lütfen izin verildiğinden emin olun.');
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleBarcodeSuccess = (barcode: string) => {
    const product = BARCODE_DATABASE[barcode];
    if (product) {
      setScannedProduct(product);
      setError(null);
      if (onTriggerNotification) {
        onTriggerNotification(
          'Barkod Başarıyla Okundu! 📸',
          `"${product.brand} ${product.name}" tespit edildi ve besin değerleri yüklendi.`,
          'meal'
        );
      }
    } else {
      setError(`Barkod veritabanında bulunamadı (${barcode}). Lütfen örnek barkodları deneyin!`);
      setScannedProduct(null);
    }
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualBarcode.trim()) return;
    handleBarcodeSuccess(manualBarcode.trim());
  };

  const handleAddProduct = () => {
    if (!scannedProduct) return;
    
    // map BarcodedProduct to FoodItem
    const foodItem: FoodItem = {
      id: `barcode_${scannedProduct.barcode}_${Date.now()}`,
      name: `${scannedProduct.brand} ${scannedProduct.name}`,
      calories: scannedProduct.calories,
      protein: scannedProduct.protein,
      carbs: scannedProduct.carbs,
      fat: scannedProduct.fat,
      servingSize: scannedProduct.servingSize
    };

    onAddFood(selectedMeal, foodItem, quantity);
    
    if (onTriggerNotification) {
      onTriggerNotification(
        'Öğün Eklendi! 🥗',
        `"${foodItem.name}" (${quantity} porsiyon) günlük ${selectedMeal === 'breakfast' ? 'Kahvaltı' : selectedMeal === 'lunch' ? 'Öğle Yemeği' : selectedMeal === 'dinner' ? 'Akşam Yemeği' : 'Ara Öğün'} günlüğünüze başarıyla eklendi!`,
        'meal'
      );
    }

    // Reset scanned product state
    setScannedProduct(null);
    setManualBarcode('');
    setQuantity(1);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-50 dark:border-slate-800 pb-4">
        <div>
          <h3 className="font-extrabold text-slate-800 dark:text-slate-100 font-display flex items-center gap-2 text-lg">
            <Barcode className="text-emerald-500" size={24} />
            <span>Kamera ile Akıllı Barkod Okuma</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Paketli gıdaların barkodunu telefon kamerasıyla taratıp saniyeler içinde kalori ve besin değerlerini listenize ekleyin.
          </p>
        </div>

        {/* Action button */}
        {!isScanning ? (
          <button
            onClick={startCamera}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Camera size={14} />
            <span>Kamerayı Başlat</span>
          </button>
        ) : (
          <button
            onClick={stopCamera}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <CameraOff size={14} />
            <span>Kamerayı Kapat</span>
          </button>
        )}
      </div>

      {/* Camera Live/Simulation Container */}
      {isScanning && (
        <div className="relative w-full max-w-md mx-auto aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex flex-col items-center justify-center">
          
          {/* Real video if stream active, otherwise simulator */}
          {hasCameraPermission ? (
            <video 
              ref={videoRef} 
              className="absolute inset-0 w-full h-full object-cover" 
              playsInline 
              muted 
            />
          ) : (
            <div className="text-center p-4 z-10 text-slate-400 space-y-2">
              <Camera size={28} className="mx-auto text-emerald-500 animate-pulse" />
              <p className="text-xs font-bold">Kamera Yayını Başlatılıyor...</p>
              <p className="text-[10px] text-slate-500">Kamera izni istendi. İzin verilmezse simülasyon çalışacaktır.</p>
            </div>
          )}

          {/* Scanning Box Guide and Laser Overlay */}
          <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
            {/* Box overlay */}
            <div className="w-64 h-32 border-2 border-dashed border-emerald-400 rounded-lg relative flex items-center justify-center">
              <div className="absolute -top-1.5 -left-1.5 w-4 h-4 border-t-4 border-l-4 border-emerald-500" />
              <div className="absolute -top-1.5 -right-1.5 w-4 h-4 border-t-4 border-r-4 border-emerald-500" />
              <div className="absolute -bottom-1.5 -left-1.5 w-4 h-4 border-b-4 border-l-4 border-emerald-500" />
              <div className="absolute -bottom-1.5 -right-1.5 w-4 h-4 border-b-4 border-r-4 border-emerald-500" />
              
              {/* Laser line animation */}
              <div className="w-full h-0.5 bg-red-500 absolute animate-scan-laser shadow-md shadow-red-500/50" />
            </div>
          </div>

          <div className="absolute bottom-3 left-3 z-30 bg-black/60 backdrop-blur-xs px-2.5 py-1 rounded-lg text-[9px] text-emerald-400 font-bold tracking-widest uppercase flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>KOD ARANIYOR...</span>
          </div>
        </div>
      )}

      {/* Manual Barcode Search & Predefined Samples */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left Search input */}
        <div className="md:col-span-5 space-y-4">
          <form onSubmit={handleManualSearch} className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Manuel Barkod No veya Arama
            </label>
            <div className="relative">
              <input
                type="text"
                value={manualBarcode}
                onChange={(e) => setManualBarcode(e.target.value)}
                placeholder="Örn: 8690756001221"
                className="w-full pl-9 pr-20 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-emerald-500 font-mono"
              />
              <Barcode size={14} className="absolute left-3 top-3 text-slate-400" />
              <button
                type="submit"
                className="absolute right-1.5 top-1.5 px-3 py-1 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 text-white rounded-lg text-[10px] font-bold cursor-pointer transition-all"
              >
                Sorgula
              </button>
            </div>
          </form>

          {/* Sample Barcode Carousel for Demo Preview inside iFrame */}
          <div className="space-y-2">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
              💡 DENEMEK İÇİN ÖRNEK GIDALAR
            </span>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
              {Object.values(BARCODE_DATABASE).map((prod) => (
                <button
                  key={prod.barcode}
                  onClick={() => handleBarcodeSuccess(prod.barcode)}
                  className="p-2 bg-slate-50 dark:bg-slate-950 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 border border-slate-100 dark:border-slate-850 rounded-xl text-left transition-all flex items-center gap-2 group cursor-pointer"
                >
                  <span className="text-lg shrink-0">{prod.imageIcon}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-extrabold text-slate-700 dark:text-slate-200 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                      {prod.name}
                    </p>
                    <p className="text-[8px] text-slate-400 font-mono truncate">
                      {prod.barcode}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Result Display and Diary Injection */}
        <div className="md:col-span-7">
          {error && (
            <div className="p-4 bg-rose-50 dark:bg-rose-950/10 border border-rose-100 dark:border-rose-900/30 rounded-2xl flex items-start gap-2 text-rose-800 dark:text-rose-300 text-xs">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Ürün Bulunamadı</p>
                <p className="text-[10px] mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {scannedProduct ? (
            <div className="bg-slate-50/40 dark:bg-slate-950/10 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 space-y-4 animate-fade-in">
              {/* Product title card */}
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-850 pb-3">
                <div className="w-11 h-11 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl flex items-center justify-center text-2xl shadow-xs">
                  {scannedProduct.imageIcon}
                </div>
                <div>
                  <span className="text-[9px] font-black tracking-wider text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-md uppercase">
                    {scannedProduct.brand}
                  </span>
                  <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">{scannedProduct.name}</h4>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">Barkod: {scannedProduct.barcode}</p>
                </div>
              </div>

              {/* Nutritional facts sheet */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  <span>Porsiyon Başına Değerler ({scannedProduct.servingSize})</span>
                  <span className="text-amber-500 flex items-center gap-1 font-black"><Flame size={11} /> {scannedProduct.calories} Kcal</span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
                    <span className="block text-[8px] font-bold text-slate-400 uppercase">Protein</span>
                    <span className="text-xs font-black text-slate-800 dark:text-slate-100">{scannedProduct.protein} g</span>
                  </div>
                  <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
                    <span className="block text-[8px] font-bold text-slate-400 uppercase">Karbonhidrat</span>
                    <span className="text-xs font-black text-slate-800 dark:text-slate-100">{scannedProduct.carbs} g</span>
                  </div>
                  <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
                    <span className="block text-[8px] font-bold text-slate-400 uppercase">Yağ</span>
                    <span className="text-xs font-black text-slate-800 dark:text-slate-100">{scannedProduct.fat} g</span>
                  </div>
                  <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
                    <span className="block text-[8px] font-bold text-slate-400 uppercase">Lif (Fiber)</span>
                    <span className="text-xs font-black text-slate-800 dark:text-slate-100">{scannedProduct.fiber} g</span>
                  </div>
                  <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
                    <span className="block text-[8px] font-bold text-slate-400 uppercase">Şeker</span>
                    <span className="text-xs font-black text-slate-800 dark:text-slate-100">{scannedProduct.sugar} g</span>
                  </div>
                  <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-850">
                    <span className="block text-[8px] font-bold text-slate-400 uppercase">Tuz / Sodyum</span>
                    <span className="text-xs font-black text-slate-800 dark:text-slate-100">{scannedProduct.salt} g</span>
                  </div>
                </div>
              </div>

              {/* Add form */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-slate-100 dark:border-slate-850">
                <div className="flex-1 space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hangi Öğüne Eklenecek?</label>
                  <select
                    value={selectedMeal}
                    onChange={(e) => setSelectedMeal(e.target.value as MealType)}
                    className="w-full p-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="breakfast">Breakfast (Kahvaltı)</option>
                    <option value="lunch">Lunch (Öğle Yemeği)</option>
                    <option value="dinner">Dinner (Akşam Yemeği)</option>
                    <option value="snack">Snack (Ara Öğün)</option>
                  </select>
                </div>

                <div className="w-24 space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Miktar / Adet</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full p-2 text-xs text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <button
                  onClick={handleAddProduct}
                  className="sm:self-end h-9 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus size={14} />
                  <span>Günlüğe Ekle</span>
                </button>
              </div>

            </div>
          ) : (
            <div className="h-full border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <Barcode size={36} className="text-slate-300 dark:text-slate-700 mb-2 stroke-[1.5]" />
              <p className="text-xs font-bold text-slate-500">Barkod Okunmadı</p>
              <p className="text-[10px] max-w-xs mt-1">
                Kamerayı başlatıp paketi gösterin ya da sol taraftaki örnek paketlerden birine tıklayıp anında test edin.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
