import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON payload parser with a limit for base64 images
  app.use(express.json({ limit: "15mb" }));

  // Food Photo analysis endpoint
  app.post("/api/analyze-food", async (req, res) => {
    try {
      const { image, mimeType } = req.body;

      if (!image || !mimeType) {
        return res.status(400).json({ error: "Görsel verisi ve MIME türü gereklidir." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      const hasApiKey = apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "";

      if (!hasApiKey) {
        console.log("No GEMINI_API_KEY detected. Running mock dietician simulation for analyze-food...");
        
        const mockPlates = [
          {
            foods: [
              {
                name: "Izgara Tavuk Göğsü",
                calories: 245,
                protein: 31.0,
                carbs: 0.0,
                fat: 4.2,
                servingSize: "150g"
              },
              {
                name: "Zeytinyağlı Basmati Pilavı",
                calories: 135,
                protein: 2.8,
                carbs: 29.0,
                fat: 2.5,
                servingSize: "100g"
              },
              {
                name: "Fırınlanmış Brokoli ve Kuşkonmaz",
                calories: 45,
                protein: 3.2,
                carbs: 6.0,
                fat: 1.1,
                servingSize: "1 porsiyon (80g)"
              }
            ]
          },
          {
            foods: [
              {
                name: "Izgara Somon Balığı",
                calories: 360,
                protein: 36.0,
                carbs: 0.0,
                fat: 22.0,
                servingSize: "180g"
              },
              {
                name: "Avokadolu Akdeniz Salatası",
                calories: 125,
                protein: 2.1,
                carbs: 7.2,
                fat: 9.5,
                servingSize: "1 büyük kase"
              },
              {
                name: "Haşlanmış Siyah Kinoa",
                calories: 95,
                protein: 3.5,
                carbs: 17.0,
                fat: 1.6,
                servingSize: "60g"
              }
            ]
          },
          {
            foods: [
              {
                name: "Lor Peynirli Omlet (2 Yumurtalı)",
                calories: 220,
                protein: 19.5,
                carbs: 2.1,
                fat: 14.2,
                servingSize: "1 porsiyon"
              },
              {
                name: "Domates, Salatalık ve Mevsim Yeşillikleri Söğüş",
                calories: 35,
                protein: 1.2,
                carbs: 6.5,
                fat: 0.2,
                servingSize: "1 tabak"
              },
              {
                name: "Çavdar Ekmeği",
                calories: 68,
                protein: 2.5,
                carbs: 13.5,
                fat: 0.5,
                servingSize: "1 ince dilim"
              }
            ]
          },
          {
            foods: [
              {
                name: "Çilekli ve Muzlu Yulaf Ezmesi Lapası",
                calories: 230,
                protein: 8.5,
                carbs: 34.0,
                fat: 4.8,
                servingSize: "1 kase"
              },
              {
                name: "Çiğ Badem ve Ceviz İçi Karışımı",
                calories: 110,
                protein: 3.8,
                carbs: 3.6,
                fat: 9.2,
                servingSize: "20g"
              }
            ]
          }
        ];

        // Pick one plate randomly
        const selectedPlate = mockPlates[Math.floor(Math.random() * mockPlates.length)];
        return res.json(selectedPlate);
      }

      // Initialize Gemini Client
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // Prepare multi-part content
      const imagePart = {
        inlineData: {
          mimeType: mimeType,
          data: image,
        },
      };

      const promptPart = {
        text: `Bu yemek fotoğrafını analiz et ve içindeki yiyecekleri tespit et. Her yiyecek için Türkçe isim, yaklaşık kalori, protein, karbonhidrat, yağ ve porsiyon boyutunu tahmin et.
Tahminlerin makul ve gerçekçi olmasını sağla. Çıktıyı kesinlikle belirtilen JSON formatında ver.`,
      };

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: { parts: [imagePart, promptPart] },
        config: {
          systemInstruction: "Sen profesyonel bir diyetisyen ve beslenme uzmanısın. Yemek fotoğraflarından yiyecekleri, porsiyonlarını ve makro değerlerini (kalori, protein, karbonhidrat, yağ) son derece gerçekçi ve doğru tahmin edersin. Tüm çıktıları Türkçe verirsin.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              foods: {
                type: Type.ARRAY,
                description: "Fotoğrafta tespit edilen yiyeceklerin listesi",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: {
                      type: Type.STRING,
                      description: "Yiyeceğin Türkçe adı (Örn: Izgara Tavuk Göğsü, Pirinç Pilavı, Mevsim Salatası)",
                    },
                    calories: {
                      type: Type.INTEGER,
                      description: "Yiyeceğin porsiyon başına tahmini kalori değeri (kcal)",
                    },
                    protein: {
                      type: Type.NUMBER,
                      description: "Yiyeceğin tahmini protein değeri (gram)",
                    },
                    carbs: {
                      type: Type.NUMBER,
                      description: "Yiyeceğin tahmini karbonhidrat değeri (gram)",
                    },
                    fat: {
                      type: Type.NUMBER,
                      description: "Yiyeceğin tahmini yağ değeri (gram)",
                    },
                    servingSize: {
                      type: Type.STRING,
                      description: "Tahmini porsiyon boyutu veya miktarı (Örn: 150g, 1 porsiyon, 1 kase, 1 tabak)",
                    }
                  },
                  required: ["name", "calories", "protein", "carbs", "fat", "servingSize"],
                },
              },
            },
            required: ["foods"],
          },
        },
      });

      if (!response.text) {
        throw new Error("Gemini API'den boş yanıt alındı.");
      }

      const results = JSON.parse(response.text.trim());
      res.json(results);
    } catch (error: any) {
      console.error("Yemek fotoğrafı analiz hatası:", error);
      res.status(500).json({ 
        error: "Yemek fotoğrafı analiz edilirken bir hata oluştu: " + (error.message || error) 
      });
    }
  });

  // AI Health Coach advice and shopping list endpoint
  app.post("/api/coach-advice", async (req, res) => {
    try {
      const { mode, profile, trackingData } = req.body;

      const apiKey = process.env.GEMINI_API_KEY;
      const hasApiKey = apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "";

      if (!hasApiKey) {
        console.log("No GEMINI_API_KEY detected. Running mock dietician simulation for coach-advice...");
        const goal = profile?.goal || "kilo_koru";

        if (mode === "shopping") {
          let shoppingList: any[] = [];
          if (goal === "kilo_ver") {
            shoppingList = [
              {
                category: "Yağsız Protein Kaynakları",
                items: [
                  { name: "Tavuk Göğsü (Derisiz)", reason: "Yüksek protein ve çok düşük yağ oranı ile kas kaybını önler ve tok tutar." },
                  { name: "Yağsız Lor Peyniri", reason: "Mükemmel bir kazein protein kaynağıdır, gece acıkmalarını önler." },
                  { name: "Hindi Füme", reason: "Pratik, düşük kalorili ve yüksek proteinli harika bir sandviç alternatifidir." }
                ]
              },
              {
                category: "Mevsim Sebzeleri & Lif Kaynakları",
                items: [
                  { name: "Brokoli ve Ispanak", reason: "Yüksek lifli yapıları ve düşük kalorileri ile mide hacmini doldurarak tokluk sağlar." },
                  { name: "Yeşil Elma", reason: "Düşük glisemik indeksli lif deposudur, tatlı krizlerini sağlıklı yatıştırır." }
                ]
              },
              {
                category: "Sağlıklı Kompleks Karbonhidratlar",
                items: [
                  { name: "Yulaf Ezmesi", reason: "Beta-glukan lifi içerir, sindirimi yavaştır ve gün boyu enerjinizi dengeler." },
                  { name: "Siyah Kinoa veya Karabuğday", reason: "Glutensiz, proteinli ve lifli kompleks karbonhidrat alternatifi." }
                ]
              }
            ];
          } else if (goal === "kilo_al") {
            shoppingList = [
              {
                category: "Yüksek Enerjili Proteinler",
                items: [
                  { name: "Dana Kıyma (%15-%20 Yağlı)", reason: "Kalori fazlası oluşturmak ve demir/çinko desteği sağlamak için idealdir." },
                  { name: "Taze Somon veya Ton Balığı", reason: "Sağlıklı Omega-3 yağ asitleri ve kaliteli protein ile sağlıklı hacim kazandırır." },
                  { name: "Doğal Fıstık Ezmesi", reason: "Sağlıklı yağlar ve protein yönünden aşırı zengin, kalori artırmayı kolaylaştıran besin." }
                ]
              },
              {
                category: "Enerji Yoğun Sağlıklı Karbonhidratlar",
                items: [
                  { name: "Basmati Pirinç", reason: "Sindirimi kolay, temiz bir glikojen deposudur. Antrenman sonrası için idealdir." },
                  { name: "Olgun Muz", reason: "Kalorisi yüksek, potasyum zengini ve shake tarifleri için harika bir tatlandırıcıdır." }
                ]
              },
              {
                category: "Sağlıklı Yağlar & Kuruyemişler",
                items: [
                  { name: "Çiğ Kaju ve Badem", reason: "Hacmi küçük fakat kalorisi yüksek sağlıklı atıştırmalıklardır." },
                  { name: "Sızma Zeytinyağı", reason: "Yemeklerin kalori yoğunluğunu artırmanın en sağlıklı ve temiz yoludur." }
                ]
              }
            ];
          } else {
            shoppingList = [
              {
                category: "Dengeli Proteinler",
                items: [
                  { name: "Taze Yumurta", reason: "Örnek protein kaynağıdır, tüm elzem amino asitleri dengeli biçimde içerir." },
                  { name: "Süzme Yoğurt", reason: "Zengin kalsiyum ve probiyotik kaynağıdır, sindirimi ve kasları destekler." }
                ]
              },
              {
                category: "Mevsim Yeşillikleri & Renkli Sebzeler",
                items: [
                  { name: "Roka, Maydanoz ve Domates", reason: "C vitamini ve antioksidan deposudur, hücresel sağlığı korur." },
                  { name: "Kabak ve Havuç", reason: "Lif ve beta-karoten zenginidir, fırın yemekleri için idealdir." }
                ]
              },
              {
                category: "Sağlıklı Karbonhidratlar & Yağlar",
                items: [
                  { name: "Tam Buğday veya Çavdar Ekmeği", reason: "Kan şekerini dalgalandırmayan, B vitamini deposu kaliteli ekmek seçeneği." },
                  { name: "Çiğ Ceviz İçi", reason: "Beyin sağlığı ve hormonal denge için gerekli omega-3 ve sağlıklı yağları sağlar." }
                ]
              }
            ];
          }
          return res.json({ shoppingList });
        } else {
          // advice mode
          const heightM = (profile?.height || 170) / 100;
          const weight = profile?.weight || 70;
          const bmi = weight / (heightM * heightM);
          
          let bmiCategory = "Normal";
          if (bmi < 18.5) bmiCategory = "Zayıf";
          else if (bmi < 25) bmiCategory = "Normal / Sağlıklı";
          else if (bmi < 30) bmiCategory = "Fazla Kilolu";
          else bmiCategory = "Obez";

          let dailyMotivation = "";
          let bmiAnalysis = "";
          let nutritionPlan = "";
          let sampleMeals: any[] = [];

          if (goal === "kilo_ver") {
            dailyMotivation = "Harika gidiyorsun! Bugün hedefine bir adım daha yaklaşmak için mükemmel bir gün. Unutma, küçük adımlar büyük değişimler getirir. Su içmeyi ve adımlarını tamamlamayı ihmal etme! 💪";
            bmiAnalysis = `Vücut Kitle Endeksiniz (VKE): ${bmi.toFixed(1)} (${bmiCategory}). Kilo verme sürecinde kas kütlenizi koruyarak yağ yakımını hedefliyoruz.`;
            nutritionPlan = "Bugün lifli gıdalar ve yağsız proteinlere ağırlık verin. Bu sayede tokluk süreniz uzayacak ve metabolizmanız daha hızlı çalışacaktır. Akşam yemeğini hafif geçirmeye çalışın.";
            sampleMeals = [
              {
                mealType: "Sabah Kahvaltısı",
                foodSuggestion: "Lor peynirli maydanozlu omlet (2 yumurtalı), söğüş yeşillik ve 1 dilim çavdar ekmeği",
                portion: "2 yumurta ile hazırlanmış 1 porsiyon",
                benefits: "Yüksek protein içeriği ile güne zinde başlamanızı sağlar ve uzun süre tok tutar.",
                calories: 310
              },
              {
                mealType: "Öğle Yemeği",
                foodSuggestion: "Izgara tavuklu Akdeniz salatası, 1 bardak yağsız ayran",
                portion: "150g tavuk göğsü içeren 1 kase salata",
                benefits: "Kas kütlesini korumak için gerekli proteini sağlarken düşük kalori sunar.",
                calories: 380
              },
              {
                mealType: "Akşam Yemeği",
                foodSuggestion: "Fırınlanmış zeytinyağlı kabak ve patlıcan, 4 yemek kaşığı süzme yoğurt",
                portion: "1 tabak fırın sebze + 100g yoğurt",
                benefits: "Sindirim sistemini yormayan, düşük kalorili ve yüksek lifli harika bir akşam yemeği alternatifi.",
                calories: 290
              },
              {
                mealType: "Sağlıklı Ara Öğün",
                foodSuggestion: "1 adet yeşil elma ve 8 adet çiğ badem",
                portion: "1 adet orta boy elma + 1 avuç kuruyemiş",
                benefits: "Kan şekerini dengeler ve tatlı krizlerinin önüne geçer.",
                calories: 150
              }
            ];
          } else if (goal === "kilo_al") {
            dailyMotivation = "Güçlenmek ve sağlıklı bir şekilde hacim kazanmak sabır gerektirir! Her gün düzenli beslenerek kaslarına ihtiyaç duyduğu enerjiyi veriyorsun. Israrcı ol, sonuçlar seninle olacak! 🏋️‍♂️";
            bmiAnalysis = `Vücut Kitle Endeksiniz (VKE): ${bmi.toFixed(1)} (${bmiCategory}). Sağlıklı kilo alımı için kalori fazlası oluşturarak kas kütlesini artırmaya odaklanıyoruz.`;
            nutritionPlan = "Besin değeri yüksek, hacmi küçük ama kalorisi yoğun gıdaları tercih edin. Öğün aralarında kuruyemiş, muz ve fıstık ezmesi gibi sağlıklı enerji kaynakları ekleyin.";
            sampleMeals = [
              {
                mealType: "Sabah Kahvaltısı",
                foodSuggestion: "3 yumurtalı kaşarlı omlet, 2 dilim tam buğday ekmeği, 1 yemek kaşığı süzme bal",
                portion: "3 yumurtalı zengin omlet porsiyonu",
                benefits: "Güne yüksek kalori ve proteinle başlayarak anabolik süreci destekler.",
                calories: 580
              },
              {
                mealType: "Öğle Yemeği",
                foodSuggestion: "Bol soslu ızgara somon, fırınlanmış patates püre ve kinoa",
                portion: "180g somon filato + 1 kase püre",
                benefits: "Sağlıklı yağ asitleri (Omega-3) ve kompleks karbonhidratlarla temiz kilo alımı sağlar.",
                calories: 650
              },
              {
                mealType: "Akşam Yemeği",
                foodSuggestion: "Kıymalı mercimek yemeği, tereyağlı basmati pirinç pilavı, tam yağlı yoğurt",
                portion: "1 büyük tabak mercimek + 1 kase pilav",
                benefits: "Kas onarımı için yüksek protein ve enerji depolarını doldurmak için zengin karbonhidrat.",
                calories: 720
              },
              {
                mealType: "Sağlıklı Ara Öğün",
                foodSuggestion: "Fıstık ezmeli muzlu yulaf shake (süt ile)",
                portion: "1 büyük bardak (400ml)",
                benefits: "Hacmi küçük fakat yüksek kalorili, kilo almayı kolaylaştıran harika bir tarif.",
                calories: 420
              }
            ];
          } else {
            dailyMotivation = "Dengeli yaşam ve sürdürülebilir form en büyük kazanımdır. Bugün de aktif kalarak ve vücudunu doğru besleyerek harika bir denge kuruyorsun. Kendine inanmaya devam et! 🌟";
            bmiAnalysis = `Vücut Kitle Endeksiniz (VKE): ${bmi.toFixed(1)} (${bmiCategory}). Mevcut formunuzu korumak için aldığınız kalori ile yaktığınız kaloriyi dengede tutuyoruz.`;
            nutritionPlan = "Makro besin dengesine (Karbonhidrat, Protein, Yağ) dikkat edin. İşlenmiş gıladardan uzak durup aktif yaşantınızı destekleyecek temiz kaynaklar tüketin.";
            sampleMeals = [
              {
                mealType: "Sabah Kahvaltısı",
                foodSuggestion: "Muzlu ve yulaf ezmeli pancake (yumurta beyazı ile), yeşil çay",
                portion: "3 adet küçük pancake",
                benefits: "Günün erken saatlerinde kaslara temiz glikojen ve kaliteli protein sağlar.",
                calories: 380
              },
              {
                mealType: "Öğle Yemeği",
                foodSuggestion: "Izgara köfte, buharda pişmiş brokoli ve esmer pirinç pilavı",
                portion: "4 adet köfte + 1 kase pilav",
                benefits: "Klasik ve son derece dengeli bir sporcu öğünü; makroları tam kıvamında.",
                calories: 490
              },
              {
                mealType: "Akşam Yemeği",
                foodSuggestion: "Zeytinyağlı taze fasulye, fırınlanmış çipura, mevsim salatası",
                portion: "1 porsiyon balık + zeytinyağlı yemek",
                benefits: "Hafif, omega-3 yönünden zengin ve lif oranı yüksek dengeli akşam yemeği.",
                calories: 450
              },
              {
                mealType: "Sağlıklı Ara Öğün",
                foodSuggestion: "1 kase süzme yoğurt, üzerine 1 tatlı kaşığı chia tohumu ve yaban mersini",
                portion: "1 kase yoğurt + 30g yaban mersini",
                benefits: "Probiyotik desteği sağlar ve akşam yemeğine kadar tok kalmanıza yardım eder.",
                calories: 180
              }
            ];
          }

          return res.json({
            dailyMotivation,
            bmiAnalysis,
            nutritionPlan,
            sampleMeals
          });
        }
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      if (mode === "shopping") {
        const prompt = `Kullanıcı Bilgileri:
- Boy: ${profile?.height || 170} cm
- Kilo: ${profile?.weight || 70} kg
- Yaş: ${profile?.age || 28}
- Cinsiyet: ${profile?.gender || "belirtilmemiş"}
- Hedef: ${profile?.goal || "kilo_koru"} (kilo_ver: Kilo Verme, kilo_al: Kilo Alma, kilo_koru: Formu Koruma)
- Günlük Kalori Hedefi: ${profile?.dailyCalorieTarget || 2000} kcal

Bu kullanıcı için sağlıklı, pratik ve hedefiyle uyumlu bir haftalık sağlıklı alışveriş listesi oluştur. 
Kategoriler (örn: Protein Kaynakları, Sebzeler ve Meyveler, Sağlıklı Atıştırmalıklar) altında toparla. Her yiyecek için neden bu hedefe uygun olduğunu açıkla (kısaca).`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction: "Sen profesyonel bir diyetisyen, beslenme koçu ve yemek planlama uzmanısın. Kullanıcı hedefine uygun, tamamen Türkçe, motive edici ve pratik sağlıklı alışveriş listeleri oluşturursun.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                shoppingList: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      category: { type: Type.STRING, description: "Alışveriş kategorisinin adı (Örn: Taze Yeşillikler & Sebzeler, Sağlıklı Proteinler)" },
                      items: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            name: { type: Type.STRING, description: "Yiyeceğin adı (Örn: Süzme Yoğurt, Çiğ Badem, Brokoli)" },
                            reason: { type: Type.STRING, description: "Bu yiyeceğin kullanıcı hedefine katkısı ve seçilme nedeni (kısa açıklama)" }
                          },
                          required: ["name", "reason"]
                        }
                      }
                    },
                    required: ["category", "items"]
                  }
                }
              },
              required: ["shoppingList"]
            }
          }
        });

        return res.json(JSON.parse(response.text?.trim() || "{}"));
      } else {
        // advice mode
        const prompt = `Kullanıcı Bilgileri:
- Boy: ${profile?.height || 170} cm
- Kilo: ${profile?.weight || 70} kg
- Yaş: ${profile?.age || 28}
- Cinsiyet: ${profile?.gender || "belirtilmemiş"}
- Hedef: ${profile?.goal || "kilo_koru"}
- Günlük Kalori Hedefi: ${profile?.dailyCalorieTarget || 2000} kcal
- Günlük Su Hedefi: ${profile?.dailyWaterTarget || 2500} ml

Takip Verileri:
- Bugün içilen su: ${trackingData?.currentWater || 0} ml
- Bugün atılan adım: ${trackingData?.stepCount || 0} adım
- Alınan kalori: ${trackingData?.consumedCalories || 0} kcal

Kullanıcı profilini ve bugünkü ilerlemesini analiz et. Onu motive edecek, Türkçe, samimi ve uzman kalitesinde günlük kişiselleştirilmiş koçluk önerileri oluştur. Ayrıca sağlıklı yemek önerileri içeren örnek bir öğün planı sun.`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction: "Sen cana yakın, profesyonel, son derece motive edici bir yapay zeka kişisel sağlık koçusun. Kullanıcıların boy, kilo, hedeflerini değerlendirip onlara birebir uyumlu beslenme, motivasyon ve yaşam tavsiyeleri verirsin. Cevapların tamamı samimi bir Türkçe olmalıdır.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                dailyMotivation: { type: Type.STRING, description: "Günün özel motivasyon mesajı. Güler yüzlü, samimi, teşvik edici." },
                bmiAnalysis: { type: Type.STRING, description: "Kullanıcının boy/kilo ve hedefine dair kısa, yapıcı bir değerlendirme." },
                nutritionPlan: { type: Type.STRING, description: "Bugüne ve hedeflerine özel genel beslenme tavsiyesi (Örn: protein alımına özen göster vb.)" },
                sampleMeals: {
                  type: Type.ARRAY,
                  description: "Kullanıcının hedefine uygun günlük örnek lezzetli öğün listesi",
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      mealType: { type: Type.STRING, description: "Öğün çeşidi (Örn: Sabah Kahvaltısı, Öğle Yemeği, Akşam Yemeği, Sağlıklı Ara Öğün)" },
                      foodSuggestion: { type: Type.STRING, description: "Yemek önerisi (Örn: Lor peynirli maydanozlu omlet ve 1 dilim çavdar ekmeği)" },
                      portion: { type: Type.STRING, description: "Miktar / Porsiyon tarifi (Örn: 2 yumurta ile hazırlanmış 1 porsiyon)" },
                      benefits: { type: Type.STRING, description: "Bu yemeğin kullanıcı hedefine faydası (Örn: Yüksek protein içeriğiyle kas gelişimini destekler ve tok tutar)" },
                      calories: { type: Type.INTEGER, description: "Tahmini kalori değeri (kcal)" }
                    },
                    required: ["mealType", "foodSuggestion", "portion", "benefits", "calories"]
                  }
                }
              },
              required: ["dailyMotivation", "bmiAnalysis", "nutritionPlan", "sampleMeals"]
            }
          }
        });

        return res.json(JSON.parse(response.text?.trim() || "{}"));
      }
    } catch (error: any) {
      console.error("AI Coach API hatası:", error);
      res.status(500).json({ error: "Yapay Zeka Sağlık Koçu yanıt üretemedi: " + (error.message || error) });
    }
  });

  // AI Health Assistant Chat Q&A endpoint
  app.post("/api/chat-coach", async (req, res) => {
    try {
      const { message, history, profile } = req.body;

      const apiKey = process.env.GEMINI_API_KEY;
      const hasApiKey = apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "";

      if (!hasApiKey) {
        console.log("No GEMINI_API_KEY detected. Running mock dietician simulation for chat-coach...");
        
        const text = (message || "").toLowerCase();
        let reply = "";

        if (text.includes("su") || text.includes("water") || text.includes("hidrasyon")) {
          reply = "Su tüketimi vücudumuzun metabolik faaliyetleri, eklemlerin kayganlığı, toksinlerin atılması ve sindirim sağlığı için hayati öneme sahiptir. Günde en az 2-2.5 litre su içmeyi hedeflemelisiniz. Egzersiz yaptığınız günlerde bu miktarı daha da artırın. İdrar renginizin açık sarı veya şeffaf olması, yeterli su içtiğinizin en pratik göstergesidir. Baş ucumuzda her zaman bir matara bulundurmak içmeyi hatırlatacaktır! 💧";
        } else if (text.includes("kilo ver") || text.includes("zayıf") || text.includes("yağ yak") || text.includes("diyet") || text.includes("kalori açığı")) {
          reply = "Kilo vermek ve yağ yakmak için temel kural sağlıklı bir kalori açığı oluşturmaktır (aldığınız kalorinin yaktığınızdan az olması). Bunu yaparken kas kütlesini kaybetmemek için protein alımınızı yüksek tutmalı, direnç/ağırlık antrenmanları yapmalı ve günlük hareketliliğinizi (en az 8,000 - 10,000 adım) tamamlamalısınız. Hızlı diyetler yerine sürdürülebilir beslenmeyi alışkanlık haline getirmeliyiz. Haftada 0.5 - 1 kg kayıp en sağlıklı olanıdır. 📉";
        } else if (text.includes("kilo al") || text.includes("hacim") || text.includes("kas yap") || text.includes("kütle") || text.includes("protein")) {
          reply = "Sağlıklı kilo almak ve kas kütlesi kazanmak için temiz bir kalori fazlası oluşturmanız gerekir. Günlük kalori ihtiyacınızın yaklaşık 300-500 kcal üzerine çıkın. Protein kaynaklarını (tavuk, balık, yumurta, baklagiller) her öğüne yayın ve ağırlık antrenmanlarında progresif yüklenme uygulayın. Fıstık ezmesi, çiğ badem, ceviz ve avokado gibi hacmi küçük fakat sağlıklı yağ/kalori oranı yüksek besinler eklemek işinizi oldukça kolaylaştıracaktır. 🏋️‍♂️";
        } else if (text.includes("yulaf") || text.includes("tarif") || text.includes("yemek") || text.includes("ara öğün") || text.includes("ne yiyebilirim")) {
          reply = "Yulaf ezmesi, beta-glukan adı verilen harika bir çözünür lif kaynağıdır ve kan şekerini dengeler. Pratik bir tarif: 4 yemek kaşığı yulafı 1 su bardağı süt/su ile pişirin. Üzerine yarım muz, tarçın ve 5-6 adet çiğ badem ekleyerek mükemmel bir kahvaltı veya ara öğün elde edebilirsiniz! Akşamüstü için ise süzme yoğurt içine chia tohumu ve yaban mersini eklemek harika bir tok tutucudur. 🌾";
        } else if (text.includes("uyku") || text.includes("dinlen") || text.includes("yorgun") || text.includes("halsiz")) {
          reply = "Kaliteli uyku; kas gelişimi, yağ yakımı, zihinsel berraklık ve hormonal denge için beslenme kadar kritiktir. Her gün ortalama 7-8 saat kaliteli uyumaya özen gösterin. Uykudan en az 1 saat önce mavi ekranları (telefon, tablet) kapatmak ve karanlık, serin bir odada uyumak melatonin hormonunun salgılanmasını artıracaktır. Yorgunluğunuzun bir diğer sebebi de su eksikliği olabilir, su içmeyi de unutmayın! 😴";
        } else if (text.includes("motivasyon") || text.includes("mod") || text.includes("canım sık") || text.includes("zor") || text.includes("bırakmak")) {
          reply = "Motivasyon gelip geçicidir, bizi hedefe ulaştıran şey disiplindir! Bugün spor yapmak veya sağlıklı beslenmek zor gelse bile, bittiğinde hissedeceğiniz o harika tatmini ve hafifliği düşünün. Kendinizi başkalarıyla değil, sadece dünkü kendinizle kıyaslayın. Sen bu güzel yolculuğa sağlığın ve kendin için çıktın, her geçen gün daha güçlü bir versiyonuna ulaşıyorsun! Kendine inan! ✨";
        } else {
          reply = `Merhaba! FitTakip Yapay Zeka Sağlık Koçu olarak buradayım. Sorunuzu memnuniyetle yanıtlamak isterim. 

Kullanıcı profilinizi incelediğimde hedefinize (${profile?.goal === 'kilo_ver' ? 'Kilo Verme' : profile?.goal === 'kilo_al' ? 'Kilo Alma' : 'Formu Koruma'}) ulaşmanız için beslenme, aktif yaşam (günlük adımlar), düzenli uyku ve yeterli su tüketiminin bir bütün olduğunu hatırlatmak isterim.

Bana beslenme planınız, antrenman rutinleriniz, sağlıklı tarifler veya merak ettiğiniz herhangi bir sağlıklı yaşam konusu hakkında dilediğinizi sorabilirsiniz. Size destek olmak için sabırsızlanıyorum! 🍏`;
        }

        return res.json({ text: reply });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const userProfileText = profile 
        ? `Kullanıcı Profil Bilgileri:
- Boy: ${profile.height || 170} cm
- Kilo: ${profile.weight || 70} kg
- Yaş: ${profile.age || 28}
- Cinsiyet: ${profile.gender || "belirtilmemiş"}
- Günlük Hedef: ${profile.goal || "kilo_koru"} (kilo_ver: Kilo Verme, kilo_al: Kilo Alma, kilo_koru: Formu Koruma)
- Günlük Kalori Hedefi: ${profile.dailyCalorieTarget || 2000} kcal`
        : "Kullanıcı profil bilgileri henüz girilmemiş.";

      // Map history to contents structure for generateContent or standard chat
      const chatHistory = (history || []).map((msg: any) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }]
      }));

      // Add user message at the end
      chatHistory.push({
        role: "user",
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: chatHistory,
        config: {
          systemInstruction: `Sen cana yakın, profesyonel, son derece bilgili bir yapay zeka kişisel sağlık asistanı ve diyetisyenisin. 
Kullanıcının profil bilgilerini göz önünde bulundurarak onun beslenme, spor, uyku, su tüketimi ve motivasyonla ilgili sorularını yanıtla.
Tüm yanıtlarını tamamen Türkçe, samimi, anlaşılır ve yapıcı bir dille ver. Tıbbi teşhis koyma, ancak sağlıklı yaşam tavsiyelerini bilimsel temellere dayandırarak sun.
Soru soran kullanıcının adını, boyunu, kilosunu ve hedeflerini her zaman aklında tutarak kişiselleştirilmiş cevaplar üret.

${userProfileText}`,
        }
      });

      res.json({ text: response.text || "Üzgünüm, şu anda yanıt veremiyorum." });
    } catch (error: any) {
      console.error("AI Chat Coach hatası:", error);
      res.status(500).json({ error: "Yapay zeka asistanı yanıt veremedi: " + (error.message || error) });
    }
  });

  // Vite development / production serving logic
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
