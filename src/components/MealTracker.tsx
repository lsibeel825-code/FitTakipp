import React, { useState } from 'react';
import { presetFoods, getMealTypeTurkishLabel } from '../data/foodDatabase';
import { FoodItem, MealLogItem, MealType } from '../types';
import { Search, Plus, Trash2, Edit2, Check, Sparkles, PlusCircle } from 'lucide-react';
import { AIFoodAnalyzer } from './AIFoodAnalyzer';

interface MealTrackerProps {
  currentDate: string;
  loggedMeals: {
    breakfast: MealLogItem[];
    lunch: MealLogItem[];
    dinner: MealLogItem[];
    snack: MealLogItem[];
  };
  onAddMealItem: (mealType: MealType, item: MealLogItem) => void;
  onRemoveMealItem: (mealType: MealType, itemId: string) => void;
  onUpdateMealItemQuantity: (mealType: MealType, itemId: string, quantity: number) => void;
  onTriggerNotification?: (title: string, body: string, type: 'water' | 'meal' | 'weight') => void;
}

export const MealTracker: React.FC<MealTrackerProps> = ({
  currentDate,
  loggedMeals,
  onAddMealItem,
  onRemoveMealItem,
  onUpdateMealItemQuantity,
  onTriggerNotification,
}) => {
  const [activeTab, setActiveTab] = useState<MealType>('breakfast');
  const [searchQuery, setSearchQuery] = useState('');
  const [customFoodName, setCustomFoodName] = useState('');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [customServingSize, setCustomServingSize] = useState('Porsiyon');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [showAIAnalyzer, setShowAIAnalyzer] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editQuantity, setEditQuantity] = useState<number>(1);

  // Search through presets
  const filteredFoods = presetFoods.filter((food) =>
    food.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddPresetFood = (food: FoodItem) => {
    const newItem: MealLogItem = {
      ...food,
      quantity: 1,
      loggedAt: new Date().toISOString(),
    };
    onAddMealItem(activeTab, newItem);
    setSearchQuery('');
  };

  const handleImportAnalyzedItems = (items: FoodItem[]) => {
    items.forEach((item) => {
      const newItem: MealLogItem = {
        ...item,
        quantity: 1,
        loggedAt: new Date().toISOString(),
      };
      onAddMealItem(activeTab, newItem);
    });
    setShowAIAnalyzer(false);
  };

  const handleAddCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customFoodName || !customCalories) return;

    const customItem: MealLogItem = {
      id: 'custom_' + Date.now(),
      name: customFoodName,
      calories: parseFloat(customCalories) || 0,
      protein: parseFloat(customProtein) || 0,
      carbs: parseFloat(customCarbs) || 0,
      fat: parseFloat(customFat) || 0,
      servingSize: customServingSize || 'Porsiyon',
      quantity: 1,
      loggedAt: new Date().toISOString(),
    };

    onAddMealItem(activeTab, customItem);
    
    // Reset form
    setCustomFoodName('');
    setCustomCalories('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFat('');
    setCustomServingSize('Porsiyon');
    setShowCustomForm(false);
  };

  const getMealTotalCalories = (mealType: MealType) => {
    return Math.round(
      loggedMeals[mealType].reduce((total, item) => total + item.calories * item.quantity, 0)
    );
  };

  const startEditingQuantity = (item: MealLogItem) => {
    setEditingItemId(item.id);
    setEditQuantity(item.quantity);
  };

  const saveEditingQuantity = (mealType: MealType, itemId: string) => {
    onUpdateMealItemQuantity(mealType, itemId, editQuantity);
    setEditingItemId(null);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-6">
      
      {/* Header and Meal Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 dark:border-slate-800/60 pb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 font-display">Beslenme Günlüğü</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Öğünlerinizi kaydedin ve kalori takibi yapın</p>
        </div>
        
        {/* Meal Selection Tabs */}
        <div className="flex flex-wrap gap-1 p-1 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800">
          {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map((tab) => {
            const isActive = activeTab === tab;
            const totalCals = getMealTotalCalories(tab);
            return (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setSearchQuery('');
                  setShowCustomForm(false);
                }}
                className={`px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {getMealTypeTurkishLabel(tab)}
                {totalCals > 0 && (
                  <span className={`ml-1 px-1.5 py-0.5 text-[10px] rounded-md font-mono ${
                    isActive ? 'bg-emerald-700 text-emerald-100' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}>
                    {totalCals} kcal
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Food Logger Section (Search, Custom & AI Photo) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-50 dark:border-slate-800/40 pb-2">
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
              {getMealTypeTurkishLabel(activeTab)} İçin Yiyecek Ekle
            </h4>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowAIAnalyzer(!showAIAnalyzer);
                  setShowCustomForm(false);
                }}
                className={`text-xs font-bold flex items-center gap-1 py-1 px-2 rounded-lg transition-all cursor-pointer ${
                  showAIAnalyzer
                    ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200/40'
                    : 'text-slate-500 hover:text-indigo-500'
                }`}
              >
                <Sparkles size={13} className="text-indigo-500 animate-pulse" />
                <span>AI Fotoğraf Analizi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCustomForm(!showCustomForm);
                  setShowAIAnalyzer(false);
                }}
                className={`text-xs font-bold flex items-center gap-1 py-1 px-2 rounded-lg transition-all cursor-pointer ${
                  showCustomForm
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/40'
                    : 'text-slate-500 hover:text-emerald-500'
                }`}
              >
                <PlusCircle size={13} className="text-emerald-500" />
                <span>Özel Yiyecek Ekle</span>
              </button>
            </div>
          </div>

          {showAIAnalyzer ? (
            <AIFoodAnalyzer
              onAddAnalyzedItems={handleImportAnalyzedItems}
              onTriggerNotification={onTriggerNotification}
            />
          ) : !showCustomForm ? (
            <div className="space-y-3">
              {/* Search Bar */}
              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Yemek, meyve veya içecek ara... (örn: Yumurta, Tavuk)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-colors"
                />
              </div>

              {/* Search Results */}
              <div className="max-h-64 overflow-y-auto border border-slate-50 dark:border-slate-800/80 rounded-2xl divide-y divide-slate-50 dark:divide-slate-800/50">
                {filteredFoods.length > 0 ? (
                  filteredFoods.map((food) => (
                    <div
                      key={food.id}
                      className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center justify-between transition-colors group"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{food.name}</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500">
                          Ölçü: <span className="text-slate-500 dark:text-slate-400 font-medium">{food.servingSize}</span> | 
                          P: <span className="font-mono text-blue-500">{food.protein}g</span> | 
                          K: <span className="font-mono text-amber-500">{food.carbs}g</span> | 
                          Y: <span className="font-mono text-red-400">{food.fat}g</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                          {food.calories} kcal
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAddPresetFood(food)}
                          className="p-1.5 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-600 hover:text-white rounded-lg text-emerald-600 dark:text-emerald-400 transition-all active:scale-95"
                          title="Öğüne Ekle"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Aramanıza uygun yiyecek bulunamadı.</p>
                    <button
                      onClick={() => setShowCustomForm(true)}
                      className="mt-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 underline"
                    >
                      Yeni bir tane oluşturun
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Custom Food Form */
            <form onSubmit={handleAddCustomFood} className="p-4 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">
                <Sparkles size={14} /> Yeni Özel Yiyecek Kaydı
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Yiyecek Adı</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Yulaf Lapası, Fıstıklı Fit Bar"
                    value={customFoodName}
                    onChange={(e) => setCustomFoodName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Ölçü / Porsiyon Birimi</label>
                  <input
                    type="text"
                    placeholder="Örn: 100g, 1 adet, 1 porsiyon"
                    value={customServingSize}
                    onChange={(e) => setCustomServingSize(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Kalori</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="kcal"
                    value={customCalories}
                    onChange={(e) => setCustomCalories(e.target.value)}
                    className="w-full px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-center font-mono focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Protein</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="g"
                    value={customProtein}
                    onChange={(e) => setCustomProtein(e.target.value)}
                    className="w-full px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-center font-mono focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Karb</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="g"
                    value={customCarbs}
                    onChange={(e) => setCustomCarbs(e.target.value)}
                    className="w-full px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-center font-mono focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Yağ</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="g"
                    value={customFat}
                    onChange={(e) => setCustomFat(e.target.value)}
                    className="w-full px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-center font-mono focus:border-emerald-500 focus:outline-hidden text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomForm(false)}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                >
                  Ekle
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right: Active Tab List (Logged Foods) */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 flex justify-between items-center">
              <span>Günlük {getMealTypeTurkishLabel(activeTab)} Listesi</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                {loggedMeals[activeTab].length} kayıt
              </span>
            </h4>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {loggedMeals[activeTab].length > 0 ? (
                loggedMeals[activeTab].map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100/50 dark:border-slate-800/50 rounded-2xl space-y-2 transition-all hover:border-slate-200 dark:hover:border-slate-700"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                          {item.name}
                        </p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500">
                          {item.servingSize} × {item.quantity}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold font-mono text-slate-800 dark:text-slate-200">
                          {Math.round(item.calories * item.quantity)} kcal
                        </span>
                      </div>
                    </div>

                    {/* Quantity Edit or Action bar */}
                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/60 pt-2 text-[11px]">
                      <div className="flex items-center gap-1 text-slate-500">
                        {editingItemId === item.id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              step="0.1"
                              min="0.1"
                              max="10"
                              value={editQuantity}
                              onChange={(e) => setEditQuantity(parseFloat(e.target.value) || 1)}
                              className="w-12 px-1 py-0.5 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-center text-[11px]"
                            />
                            <button
                              onClick={() => saveEditingQuantity(activeTab, item.id)}
                              className="p-1 bg-emerald-500 text-white rounded-md hover:bg-emerald-600"
                              title="Kaydet"
                            >
                              <Check size={10} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => startEditingQuantity(item)}
                            className="text-slate-500 hover:text-emerald-600 flex items-center gap-0.5 font-medium"
                          >
                            <Edit2 size={10} /> Miktar Düzenle
                          </button>
                        )}
                      </div>

                      <button
                        onClick={() => onRemoveMealItem(activeTab, item.id)}
                        className="text-red-500 hover:text-red-700 flex items-center gap-0.5 font-medium"
                        title="Sil"
                      >
                        <Trash2 size={10} /> Sil
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center border-2 border-dashed border-slate-100 dark:border-slate-800/80 rounded-2xl bg-slate-50/20">
                  <p className="text-xs text-slate-400 dark:text-slate-500">Bu öğün için henüz bir yiyecek eklemediniz.</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick macro summation for the active meal */}
          {loggedMeals[activeTab].length > 0 && (
            <div className="mt-4 p-3 bg-emerald-50/20 dark:bg-emerald-950/5 border border-emerald-500/10 rounded-2xl flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-400">Öğün Toplamı:</span>
              <div className="flex gap-3 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                <span>P: <strong className="text-blue-500">{Math.round(loggedMeals[activeTab].reduce((acc, current) => acc + (current.protein * current.quantity), 0))}g</strong></span>
                <span>K: <strong className="text-amber-500">{Math.round(loggedMeals[activeTab].reduce((acc, current) => acc + (current.carbs * current.quantity), 0))}g</strong></span>
                <span>Y: <strong className="text-red-400">{Math.round(loggedMeals[activeTab].reduce((acc, current) => acc + (current.fat * current.quantity), 0))}g</strong></span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
