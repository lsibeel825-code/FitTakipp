import React, { useState, useRef } from 'react';
import { Camera, Upload, Sparkles, Loader2, Edit2, Check, Trash2, HelpCircle, AlertCircle, RefreshCw, Plus } from 'lucide-react';
import { FoodItem } from '../types';

interface AIFoodAnalyzerProps {
  onAddAnalyzedItems: (items: FoodItem[]) => void;
  onTriggerNotification?: (title: string, body: string, type: 'water' | 'meal' | 'weight') => void;
}

export const AIFoodAnalyzer: React.FC<AIFoodAnalyzerProps> = ({
  onAddAnalyzedItems,
  onTriggerNotification,
}) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzedFoods, setAnalyzedFoods] = useState<FoodItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<Record<string, boolean>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  // Form states for manual inline editing
  const [editName, setEditName] = useState('');
  const [editCalories, setEditCalories] = useState(0);
  const [editProtein, setEditProtein] = useState(0);
  const [editCarbs, setEditCarbs] = useState(0);
  const [editFat, setEditFat] = useState(0);
  const [editServingSize, setEditServingSize] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to convert base64 image and extract MIME type
  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Lütfen geçerli bir görsel dosyası seçin.');
      return;
    }

    setErrorMessage(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
      setAnalyzedFoods([]); // Clear old results
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleAnalyze = async () => {
    if (!imagePreview) return;

    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      // Split base64 prefix
      const commaIndex = imagePreview.indexOf(',');
      const base64Data = imagePreview.substring(commaIndex + 1);
      const mimeType = imagePreview.substring(5, imagePreview.indexOf(';'));

      const response = await fetch('/api/analyze-food', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: base64Data,
          mimeType: mimeType,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Yapay zeka analiz isteği başarısız oldu.');
      }

      const data = await response.json();
      
      if (data.foods && Array.isArray(data.foods)) {
        const itemsWithId: FoodItem[] = data.foods.map((food: any, idx: number) => ({
          id: `ai_${Date.now()}_${idx}`,
          name: food.name,
          calories: Math.round(food.calories) || 0,
          protein: Math.round(food.protein * 10) / 10 || 0,
          carbs: Math.round(food.carbs * 10) / 10 || 0,
          fat: Math.round(food.fat * 10) / 10 || 0,
          servingSize: food.servingSize || '1 porsiyon',
        }));

        setAnalyzedFoods(itemsWithId);
        
        // Auto select all predicted items
        const initialSelection: Record<string, boolean> = {};
        itemsWithId.forEach((item) => {
          initialSelection[item.id] = true;
        });
        setSelectedItems(initialSelection);

        if (onTriggerNotification) {
          onTriggerNotification(
            'Yemek Çözümlendi! 🍳',
            'Yapay zeka tabağındaki besinleri başarıyla tahmin etti.',
            'meal'
          );
        }
      } else {
        throw new Error('Yanıt biçimi uyumsuz.');
      }
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error.message || 'Görsel analiz edilirken bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleItemSelection = (id: string) => {
    setSelectedItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const startEditing = (index: number, item: FoodItem) => {
    setEditingIndex(index);
    setEditName(item.name);
    setEditCalories(item.calories);
    setEditProtein(item.protein);
    setEditCarbs(item.carbs);
    setEditFat(item.fat);
    setEditServingSize(item.servingSize);
  };

  const saveEdit = (index: number) => {
    const updated = [...analyzedFoods];
    updated[index] = {
      ...updated[index],
      name: editName,
      calories: editCalories,
      protein: editProtein,
      carbs: editCarbs,
      fat: editFat,
      servingSize: editServingSize,
    };
    setAnalyzedFoods(updated);
    setEditingIndex(null);
  };

  const deleteItem = (index: number) => {
    const updated = [...analyzedFoods];
    updated.splice(index, 1);
    setAnalyzedFoods(updated);
  };

  const handleAddToMeal = () => {
    const itemsToAdd = analyzedFoods.filter((item) => selectedItems[item.id]);
    if (itemsToAdd.length === 0) {
      setErrorMessage('Lütfen eklenecek en az bir yiyecek seçin.');
      return;
    }

    onAddAnalyzedItems(itemsToAdd);

    if (onTriggerNotification) {
      onTriggerNotification(
        'Yiyecekler Eklendi! 🎉',
        `${itemsToAdd.length} adet yiyecek günlük öğününüze başarıyla kaydedildi.`,
        'meal'
      );
    }

    // Reset component state
    setImagePreview(null);
    setAnalyzedFoods([]);
    setSelectedItems({});
  };

  const handleClear = () => {
    setImagePreview(null);
    setAnalyzedFoods([]);
    setSelectedItems({});
    setErrorMessage(null);
  };

  return (
    <div className="bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 md:p-5 space-y-4">
      {/* Title block */}
      <div className="flex items-center gap-2">
        <div className="p-2 bg-emerald-100 dark:bg-emerald-950/50 rounded-xl text-emerald-600 dark:text-emerald-400">
          <Sparkles size={18} className="animate-pulse" />
        </div>
        <div>
          <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <span>Yapay Zeka ile Yemek Fotoğrafı Analizi</span>
            <span className="text-[10px] bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 px-2 py-0.5 rounded-full font-black">
              GEMINI-AI
            </span>
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Tabağınızın fotoğrafını çekin veya yükleyin; kalori ve besin değerlerini anında tahmin edelim.
          </p>
        </div>
      </div>

      {/* Main Content split */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        
        {/* Left pane: Upload & Preview */}
        <div className="md:col-span-5 flex flex-col justify-center">
          {!imagePreview ? (
            /* Upload area */
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={triggerFileInput}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[220px] ${
                isDragOver
                  ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 scale-[0.99]'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:border-emerald-400 dark:hover:border-emerald-800'
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-full mb-3 text-slate-400 dark:text-slate-500">
                <Upload size={24} />
              </div>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Fotoğraf Sürükleyin veya Dosya Seçin
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 max-w-[200px] mx-auto">
                Yemek tabağınızın net bir fotoğrafını yükleyerek porsiyon analizi yapın.
              </p>
              <button
                type="button"
                className="mt-4 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold rounded-lg border border-emerald-200/50 hover:bg-emerald-600 hover:text-white transition-all flex items-center gap-1.5"
              >
                <Camera size={12} /> Kamera / Galeri Aç
              </button>
            </div>
          ) : (
            /* Preview area */
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black max-h-[240px] flex items-center justify-center">
                <img
                  src={imagePreview}
                  alt="Meal preview"
                  className="max-h-[240px] w-auto object-contain"
                  referrerPolicy="no-referrer"
                />
                
                {/* Clear preview button overlay */}
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full transition-all"
                  title="Görseli Kaldır"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {analyzedFoods.length === 0 && (
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={handleAnalyze}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm active:scale-98 transition-all disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Yemek Çözümleniyor...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} />
                      <span>Yapay Zeka ile Analiz Et</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right pane: Analysis results */}
        <div className="md:col-span-7 flex flex-col justify-between min-h-[220px]">
          {isAnalyzing ? (
            <div className="flex flex-col items-center justify-center h-full p-8 space-y-3.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl text-center">
              <Loader2 size={32} className="text-emerald-500 animate-spin" />
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Fotoğraf Çözümleniyor...</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-[280px]">
                  Yapay zeka tabağındaki besin çeşitlerini, büyüklüklerini ve tahmini besin değerlerini hesaplıyor. Lütfen bekleyin.
                </p>
              </div>
            </div>
          ) : analyzedFoods.length > 0 ? (
            /* Results list */
            <div className="space-y-3 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-1">
                  <span>BULUNAN YİYECEKLER ({analyzedFoods.length})</span>
                  <span className="text-slate-400 text-[10px] font-normal flex items-center gap-1">
                    <AlertCircle size={10} /> Tahminler yaklaşık değerlerdir
                  </span>
                </div>

                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {analyzedFoods.map((item, idx) => {
                    const isSelected = !!selectedItems[item.id];
                    const isEditing = editingIndex === idx;

                    return (
                      <div
                        key={item.id}
                        className={`p-2.5 rounded-xl border transition-all ${
                          isSelected 
                            ? 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800' 
                            : 'bg-slate-100/50 dark:bg-slate-900/20 border-slate-200/40 dark:border-slate-800/20 opacity-60'
                        }`}
                      >
                        {isEditing ? (
                          /* Edit mode form */
                          <div className="space-y-2 text-xs">
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[10px] font-bold text-slate-400 mb-0.5">Yemek Adı</label>
                                <input
                                  type="text"
                                  value={editName}
                                  onChange={(e) => setEditName(e.target.value)}
                                  className="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-slate-400 mb-0.5">Porsiyon</label>
                                <input
                                  type="text"
                                  value={editServingSize}
                                  onChange={(e) => setEditServingSize(e.target.value)}
                                  className="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-4 gap-1.5 font-mono text-[10px]">
                              <div>
                                <label className="block text-[9px] text-slate-400 text-center">Kalori</label>
                                <input
                                  type="number"
                                  value={editCalories}
                                  onChange={(e) => setEditCalories(parseInt(e.target.value) || 0)}
                                  className="w-full p-1 rounded text-center border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] text-slate-400 text-center">Protein</label>
                                <input
                                  type="number"
                                  step="0.1"
                                  value={editProtein}
                                  onChange={(e) => setEditProtein(parseFloat(e.target.value) || 0)}
                                  className="w-full p-1 rounded text-center border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] text-slate-400 text-center">Karb</label>
                                <input
                                  type="number"
                                  step="0.1"
                                  value={editCarbs}
                                  onChange={(e) => setEditCarbs(parseFloat(e.target.value) || 0)}
                                  className="w-full p-1 rounded text-center border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] text-slate-400 text-center">Yağ</label>
                                <input
                                  type="number"
                                  step="0.1"
                                  value={editFat}
                                  onChange={(e) => setEditFat(parseFloat(e.target.value) || 0)}
                                  className="w-full p-1 rounded text-center border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
                                />
                              </div>
                            </div>
                            <div className="flex justify-end gap-1.5 pt-1">
                              <button
                                type="button"
                                onClick={() => setEditingIndex(null)}
                                className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px]"
                              >
                                Vazgeç
                              </button>
                              <button
                                type="button"
                                onClick={() => saveEdit(idx)}
                                className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] flex items-center gap-0.5"
                              >
                                <Check size={10} /> Kaydet
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* Normal view */
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleItemSelection(item.id)}
                                className="rounded text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5 cursor-pointer"
                              />
                              <div>
                                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                                  {item.name}
                                </p>
                                <p className="text-[10px] text-slate-400 dark:text-slate-500">
                                  Porsiyon: {item.servingSize} | P: <span className="font-mono">{item.protein}g</span> | K: <span className="font-mono">{item.carbs}g</span> | Y: <span className="font-mono">{item.fat}g</span>
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-black font-mono text-slate-700 dark:text-slate-300">
                                {item.calories} kcal
                              </span>
                              
                              {/* Edit & Delete Actions */}
                              <button
                                type="button"
                                onClick={() => startEditing(idx, item)}
                                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-slate-600 transition-all"
                                title="Değerleri Düzenle"
                              >
                                <Edit2 size={11} />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteItem(idx)}
                                className="p-1 hover:bg-red-50 dark:hover:bg-red-950/20 rounded text-slate-400 hover:text-red-500 transition-all"
                                title="Yiyeceği Çıkar"
                              >
                                <Trash2 size={11} />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Import trigger */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between gap-2">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Seçilen Toplam: <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {analyzedFoods.filter(item => selectedItems[item.id]).reduce((sum, item) => sum + item.calories, 0)} kcal
                  </span>
                </div>
                
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleClear}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-xl transition-all"
                  >
                    Yeni Analiz
                  </button>
                  <button
                    type="button"
                    onClick={handleAddToMeal}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1 shadow-sm active:scale-98 transition-all"
                  >
                    <Plus size={12} /> Öğünüme Ekle
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Upload instruction placeholder */
            <div className="flex flex-col items-center justify-center h-full p-8 space-y-3 border-2 border-dashed border-slate-100 dark:border-slate-800/60 rounded-2xl bg-white dark:bg-slate-900/20 text-center">
              <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl text-emerald-600 dark:text-emerald-400">
                <Sparkles size={20} />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Yapay Zeka Analizi Hazır</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-[280px]">
                  Soldaki bölüme tabağınızın bir fotoğrafını ekleyin, ardından analizi başlatarak besin değerlerini saniyeler içinde otomatik olarak çıkarın.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Error display */}
      {errorMessage && (
        <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40 rounded-xl flex items-start gap-2 text-xs text-red-700 dark:text-red-400">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          <p className="leading-relaxed font-semibold">{errorMessage}</p>
        </div>
      )}
    </div>
  );
};
