var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json({ limit: "15mb" }));
  app.post("/api/analyze-food", async (req, res) => {
    try {
      const { image, mimeType } = req.body;
      if (!image || !mimeType) {
        return res.status(400).json({ error: "G\xF6rsel verisi ve MIME t\xFCr\xFC gereklidir." });
      }
      const apiKey = process.env.GEMINI_API_KEY;
      const hasApiKey = apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "";
      if (!hasApiKey) {
        console.log("No GEMINI_API_KEY detected. Running mock dietician simulation for analyze-food...");
        const mockPlates = [
          {
            foods: [
              {
                name: "Izgara Tavuk G\xF6\u011Fs\xFC",
                calories: 245,
                protein: 31,
                carbs: 0,
                fat: 4.2,
                servingSize: "150g"
              },
              {
                name: "Zeytinya\u011Fl\u0131 Basmati Pilav\u0131",
                calories: 135,
                protein: 2.8,
                carbs: 29,
                fat: 2.5,
                servingSize: "100g"
              },
              {
                name: "F\u0131r\u0131nlanm\u0131\u015F Brokoli ve Ku\u015Fkonmaz",
                calories: 45,
                protein: 3.2,
                carbs: 6,
                fat: 1.1,
                servingSize: "1 porsiyon (80g)"
              }
            ]
          },
          {
            foods: [
              {
                name: "Izgara Somon Bal\u0131\u011F\u0131",
                calories: 360,
                protein: 36,
                carbs: 0,
                fat: 22,
                servingSize: "180g"
              },
              {
                name: "Avokadolu Akdeniz Salatas\u0131",
                calories: 125,
                protein: 2.1,
                carbs: 7.2,
                fat: 9.5,
                servingSize: "1 b\xFCy\xFCk kase"
              },
              {
                name: "Ha\u015Flanm\u0131\u015F Siyah Kinoa",
                calories: 95,
                protein: 3.5,
                carbs: 17,
                fat: 1.6,
                servingSize: "60g"
              }
            ]
          },
          {
            foods: [
              {
                name: "Lor Peynirli Omlet (2 Yumurtal\u0131)",
                calories: 220,
                protein: 19.5,
                carbs: 2.1,
                fat: 14.2,
                servingSize: "1 porsiyon"
              },
              {
                name: "Domates, Salatal\u0131k ve Mevsim Ye\u015Fillikleri S\xF6\u011F\xFC\u015F",
                calories: 35,
                protein: 1.2,
                carbs: 6.5,
                fat: 0.2,
                servingSize: "1 tabak"
              },
              {
                name: "\xC7avdar Ekme\u011Fi",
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
                name: "\xC7ilekli ve Muzlu Yulaf Ezmesi Lapas\u0131",
                calories: 230,
                protein: 8.5,
                carbs: 34,
                fat: 4.8,
                servingSize: "1 kase"
              },
              {
                name: "\xC7i\u011F Badem ve Ceviz \u0130\xE7i Kar\u0131\u015F\u0131m\u0131",
                calories: 110,
                protein: 3.8,
                carbs: 3.6,
                fat: 9.2,
                servingSize: "20g"
              }
            ]
          }
        ];
        const selectedPlate = mockPlates[Math.floor(Math.random() * mockPlates.length)];
        return res.json(selectedPlate);
      }
      const ai = new import_genai.GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });
      const imagePart = {
        inlineData: {
          mimeType,
          data: image
        }
      };
      const promptPart = {
        text: `Bu yemek foto\u011Fraf\u0131n\u0131 analiz et ve i\xE7indeki yiyecekleri tespit et. Her yiyecek i\xE7in T\xFCrk\xE7e isim, yakla\u015F\u0131k kalori, protein, karbonhidrat, ya\u011F ve porsiyon boyutunu tahmin et.
Tahminlerin makul ve ger\xE7ek\xE7i olmas\u0131n\u0131 sa\u011Fla. \xC7\u0131kt\u0131y\u0131 kesinlikle belirtilen JSON format\u0131nda ver.`
      };
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: { parts: [imagePart, promptPart] },
        config: {
          systemInstruction: "Sen profesyonel bir diyetisyen ve beslenme uzman\u0131s\u0131n. Yemek foto\u011Fraflar\u0131ndan yiyecekleri, porsiyonlar\u0131n\u0131 ve makro de\u011Ferlerini (kalori, protein, karbonhidrat, ya\u011F) son derece ger\xE7ek\xE7i ve do\u011Fru tahmin edersin. T\xFCm \xE7\u0131kt\u0131lar\u0131 T\xFCrk\xE7e verirsin.",
          responseMimeType: "application/json",
          responseSchema: {
            type: import_genai.Type.OBJECT,
            properties: {
              foods: {
                type: import_genai.Type.ARRAY,
                description: "Foto\u011Frafta tespit edilen yiyeceklerin listesi",
                items: {
                  type: import_genai.Type.OBJECT,
                  properties: {
                    name: {
                      type: import_genai.Type.STRING,
                      description: "Yiyece\u011Fin T\xFCrk\xE7e ad\u0131 (\xD6rn: Izgara Tavuk G\xF6\u011Fs\xFC, Pirin\xE7 Pilav\u0131, Mevsim Salatas\u0131)"
                    },
                    calories: {
                      type: import_genai.Type.INTEGER,
                      description: "Yiyece\u011Fin porsiyon ba\u015F\u0131na tahmini kalori de\u011Feri (kcal)"
                    },
                    protein: {
                      type: import_genai.Type.NUMBER,
                      description: "Yiyece\u011Fin tahmini protein de\u011Feri (gram)"
                    },
                    carbs: {
                      type: import_genai.Type.NUMBER,
                      description: "Yiyece\u011Fin tahmini karbonhidrat de\u011Feri (gram)"
                    },
                    fat: {
                      type: import_genai.Type.NUMBER,
                      description: "Yiyece\u011Fin tahmini ya\u011F de\u011Feri (gram)"
                    },
                    servingSize: {
                      type: import_genai.Type.STRING,
                      description: "Tahmini porsiyon boyutu veya miktar\u0131 (\xD6rn: 150g, 1 porsiyon, 1 kase, 1 tabak)"
                    }
                  },
                  required: ["name", "calories", "protein", "carbs", "fat", "servingSize"]
                }
              }
            },
            required: ["foods"]
          }
        }
      });
      if (!response.text) {
        throw new Error("Gemini API'den bo\u015F yan\u0131t al\u0131nd\u0131.");
      }
      const results = JSON.parse(response.text.trim());
      res.json(results);
    } catch (error) {
      console.error("Yemek foto\u011Fraf\u0131 analiz hatas\u0131:", error);
      res.status(500).json({
        error: "Yemek foto\u011Fraf\u0131 analiz edilirken bir hata olu\u015Ftu: " + (error.message || error)
      });
    }
  });
  app.post("/api/coach-advice", async (req, res) => {
    try {
      const { mode, profile, trackingData } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      const hasApiKey = apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "";
      if (!hasApiKey) {
        console.log("No GEMINI_API_KEY detected. Running mock dietician simulation for coach-advice...");
        const goal = profile?.goal || "kilo_koru";
        if (mode === "shopping") {
          let shoppingList = [];
          if (goal === "kilo_ver") {
            shoppingList = [
              {
                category: "Ya\u011Fs\u0131z Protein Kaynaklar\u0131",
                items: [
                  { name: "Tavuk G\xF6\u011Fs\xFC (Derisiz)", reason: "Y\xFCksek protein ve \xE7ok d\xFC\u015F\xFCk ya\u011F oran\u0131 ile kas kayb\u0131n\u0131 \xF6nler ve tok tutar." },
                  { name: "Ya\u011Fs\u0131z Lor Peyniri", reason: "M\xFCkemmel bir kazein protein kayna\u011F\u0131d\u0131r, gece ac\u0131kmalar\u0131n\u0131 \xF6nler." },
                  { name: "Hindi F\xFCme", reason: "Pratik, d\xFC\u015F\xFCk kalorili ve y\xFCksek proteinli harika bir sandvi\xE7 alternatifidir." }
                ]
              },
              {
                category: "Mevsim Sebzeleri & Lif Kaynaklar\u0131",
                items: [
                  { name: "Brokoli ve Ispanak", reason: "Y\xFCksek lifli yap\u0131lar\u0131 ve d\xFC\u015F\xFCk kalorileri ile mide hacmini doldurarak tokluk sa\u011Flar." },
                  { name: "Ye\u015Fil Elma", reason: "D\xFC\u015F\xFCk glisemik indeksli lif deposudur, tatl\u0131 krizlerini sa\u011Fl\u0131kl\u0131 yat\u0131\u015Ft\u0131r\u0131r." }
                ]
              },
              {
                category: "Sa\u011Fl\u0131kl\u0131 Kompleks Karbonhidratlar",
                items: [
                  { name: "Yulaf Ezmesi", reason: "Beta-glukan lifi i\xE7erir, sindirimi yava\u015Ft\u0131r ve g\xFCn boyu enerjinizi dengeler." },
                  { name: "Siyah Kinoa veya Karabu\u011Fday", reason: "Glutensiz, proteinli ve lifli kompleks karbonhidrat alternatifi." }
                ]
              }
            ];
          } else if (goal === "kilo_al") {
            shoppingList = [
              {
                category: "Y\xFCksek Enerjili Proteinler",
                items: [
                  { name: "Dana K\u0131yma (%15-%20 Ya\u011Fl\u0131)", reason: "Kalori fazlas\u0131 olu\u015Fturmak ve demir/\xE7inko deste\u011Fi sa\u011Flamak i\xE7in idealdir." },
                  { name: "Taze Somon veya Ton Bal\u0131\u011F\u0131", reason: "Sa\u011Fl\u0131kl\u0131 Omega-3 ya\u011F asitleri ve kaliteli protein ile sa\u011Fl\u0131kl\u0131 hacim kazand\u0131r\u0131r." },
                  { name: "Do\u011Fal F\u0131st\u0131k Ezmesi", reason: "Sa\u011Fl\u0131kl\u0131 ya\u011Flar ve protein y\xF6n\xFCnden a\u015F\u0131r\u0131 zengin, kalori art\u0131rmay\u0131 kolayla\u015Ft\u0131ran besin." }
                ]
              },
              {
                category: "Enerji Yo\u011Fun Sa\u011Fl\u0131kl\u0131 Karbonhidratlar",
                items: [
                  { name: "Basmati Pirin\xE7", reason: "Sindirimi kolay, temiz bir glikojen deposudur. Antrenman sonras\u0131 i\xE7in idealdir." },
                  { name: "Olgun Muz", reason: "Kalorisi y\xFCksek, potasyum zengini ve shake tarifleri i\xE7in harika bir tatland\u0131r\u0131c\u0131d\u0131r." }
                ]
              },
              {
                category: "Sa\u011Fl\u0131kl\u0131 Ya\u011Flar & Kuruyemi\u015Fler",
                items: [
                  { name: "\xC7i\u011F Kaju ve Badem", reason: "Hacmi k\xFC\xE7\xFCk fakat kalorisi y\xFCksek sa\u011Fl\u0131kl\u0131 at\u0131\u015Ft\u0131rmal\u0131klard\u0131r." },
                  { name: "S\u0131zma Zeytinya\u011F\u0131", reason: "Yemeklerin kalori yo\u011Funlu\u011Funu art\u0131rman\u0131n en sa\u011Fl\u0131kl\u0131 ve temiz yoludur." }
                ]
              }
            ];
          } else {
            shoppingList = [
              {
                category: "Dengeli Proteinler",
                items: [
                  { name: "Taze Yumurta", reason: "\xD6rnek protein kayna\u011F\u0131d\u0131r, t\xFCm elzem amino asitleri dengeli bi\xE7imde i\xE7erir." },
                  { name: "S\xFCzme Yo\u011Furt", reason: "Zengin kalsiyum ve probiyotik kayna\u011F\u0131d\u0131r, sindirimi ve kaslar\u0131 destekler." }
                ]
              },
              {
                category: "Mevsim Ye\u015Fillikleri & Renkli Sebzeler",
                items: [
                  { name: "Roka, Maydanoz ve Domates", reason: "C vitamini ve antioksidan deposudur, h\xFCcresel sa\u011Fl\u0131\u011F\u0131 korur." },
                  { name: "Kabak ve Havu\xE7", reason: "Lif ve beta-karoten zenginidir, f\u0131r\u0131n yemekleri i\xE7in idealdir." }
                ]
              },
              {
                category: "Sa\u011Fl\u0131kl\u0131 Karbonhidratlar & Ya\u011Flar",
                items: [
                  { name: "Tam Bu\u011Fday veya \xC7avdar Ekme\u011Fi", reason: "Kan \u015Fekerini dalgaland\u0131rmayan, B vitamini deposu kaliteli ekmek se\xE7ene\u011Fi." },
                  { name: "\xC7i\u011F Ceviz \u0130\xE7i", reason: "Beyin sa\u011Fl\u0131\u011F\u0131 ve hormonal denge i\xE7in gerekli omega-3 ve sa\u011Fl\u0131kl\u0131 ya\u011Flar\u0131 sa\u011Flar." }
                ]
              }
            ];
          }
          return res.json({ shoppingList });
        } else {
          const heightM = (profile?.height || 170) / 100;
          const weight = profile?.weight || 70;
          const bmi = weight / (heightM * heightM);
          let bmiCategory = "Normal";
          if (bmi < 18.5) bmiCategory = "Zay\u0131f";
          else if (bmi < 25) bmiCategory = "Normal / Sa\u011Fl\u0131kl\u0131";
          else if (bmi < 30) bmiCategory = "Fazla Kilolu";
          else bmiCategory = "Obez";
          let dailyMotivation = "";
          let bmiAnalysis = "";
          let nutritionPlan = "";
          let sampleMeals = [];
          if (goal === "kilo_ver") {
            dailyMotivation = "Harika gidiyorsun! Bug\xFCn hedefine bir ad\u0131m daha yakla\u015Fmak i\xE7in m\xFCkemmel bir g\xFCn. Unutma, k\xFC\xE7\xFCk ad\u0131mlar b\xFCy\xFCk de\u011Fi\u015Fimler getirir. Su i\xE7meyi ve ad\u0131mlar\u0131n\u0131 tamamlamay\u0131 ihmal etme! \u{1F4AA}";
            bmiAnalysis = `V\xFCcut Kitle Endeksiniz (VKE): ${bmi.toFixed(1)} (${bmiCategory}). Kilo verme s\xFCrecinde kas k\xFCtlenizi koruyarak ya\u011F yak\u0131m\u0131n\u0131 hedefliyoruz.`;
            nutritionPlan = "Bug\xFCn lifli g\u0131dalar ve ya\u011Fs\u0131z proteinlere a\u011F\u0131rl\u0131k verin. Bu sayede tokluk s\xFCreniz uzayacak ve metabolizman\u0131z daha h\u0131zl\u0131 \xE7al\u0131\u015Facakt\u0131r. Ak\u015Fam yeme\u011Fini hafif ge\xE7irmeye \xE7al\u0131\u015F\u0131n.";
            sampleMeals = [
              {
                mealType: "Sabah Kahvalt\u0131s\u0131",
                foodSuggestion: "Lor peynirli maydanozlu omlet (2 yumurtal\u0131), s\xF6\u011F\xFC\u015F ye\u015Fillik ve 1 dilim \xE7avdar ekme\u011Fi",
                portion: "2 yumurta ile haz\u0131rlanm\u0131\u015F 1 porsiyon",
                benefits: "Y\xFCksek protein i\xE7eri\u011Fi ile g\xFCne zinde ba\u015Flaman\u0131z\u0131 sa\u011Flar ve uzun s\xFCre tok tutar.",
                calories: 310
              },
              {
                mealType: "\xD6\u011Fle Yeme\u011Fi",
                foodSuggestion: "Izgara tavuklu Akdeniz salatas\u0131, 1 bardak ya\u011Fs\u0131z ayran",
                portion: "150g tavuk g\xF6\u011Fs\xFC i\xE7eren 1 kase salata",
                benefits: "Kas k\xFCtlesini korumak i\xE7in gerekli proteini sa\u011Flarken d\xFC\u015F\xFCk kalori sunar.",
                calories: 380
              },
              {
                mealType: "Ak\u015Fam Yeme\u011Fi",
                foodSuggestion: "F\u0131r\u0131nlanm\u0131\u015F zeytinya\u011Fl\u0131 kabak ve patl\u0131can, 4 yemek ka\u015F\u0131\u011F\u0131 s\xFCzme yo\u011Furt",
                portion: "1 tabak f\u0131r\u0131n sebze + 100g yo\u011Furt",
                benefits: "Sindirim sistemini yormayan, d\xFC\u015F\xFCk kalorili ve y\xFCksek lifli harika bir ak\u015Fam yeme\u011Fi alternatifi.",
                calories: 290
              },
              {
                mealType: "Sa\u011Fl\u0131kl\u0131 Ara \xD6\u011F\xFCn",
                foodSuggestion: "1 adet ye\u015Fil elma ve 8 adet \xE7i\u011F badem",
                portion: "1 adet orta boy elma + 1 avu\xE7 kuruyemi\u015F",
                benefits: "Kan \u015Fekerini dengeler ve tatl\u0131 krizlerinin \xF6n\xFCne ge\xE7er.",
                calories: 150
              }
            ];
          } else if (goal === "kilo_al") {
            dailyMotivation = "G\xFC\xE7lenmek ve sa\u011Fl\u0131kl\u0131 bir \u015Fekilde hacim kazanmak sab\u0131r gerektirir! Her g\xFCn d\xFCzenli beslenerek kaslar\u0131na ihtiya\xE7 duydu\u011Fu enerjiyi veriyorsun. Israrc\u0131 ol, sonu\xE7lar seninle olacak! \u{1F3CB}\uFE0F\u200D\u2642\uFE0F";
            bmiAnalysis = `V\xFCcut Kitle Endeksiniz (VKE): ${bmi.toFixed(1)} (${bmiCategory}). Sa\u011Fl\u0131kl\u0131 kilo al\u0131m\u0131 i\xE7in kalori fazlas\u0131 olu\u015Fturarak kas k\xFCtlesini art\u0131rmaya odaklan\u0131yoruz.`;
            nutritionPlan = "Besin de\u011Feri y\xFCksek, hacmi k\xFC\xE7\xFCk ama kalorisi yo\u011Fun g\u0131dalar\u0131 tercih edin. \xD6\u011F\xFCn aralar\u0131nda kuruyemi\u015F, muz ve f\u0131st\u0131k ezmesi gibi sa\u011Fl\u0131kl\u0131 enerji kaynaklar\u0131 ekleyin.";
            sampleMeals = [
              {
                mealType: "Sabah Kahvalt\u0131s\u0131",
                foodSuggestion: "3 yumurtal\u0131 ka\u015Farl\u0131 omlet, 2 dilim tam bu\u011Fday ekme\u011Fi, 1 yemek ka\u015F\u0131\u011F\u0131 s\xFCzme bal",
                portion: "3 yumurtal\u0131 zengin omlet porsiyonu",
                benefits: "G\xFCne y\xFCksek kalori ve proteinle ba\u015Flayarak anabolik s\xFCreci destekler.",
                calories: 580
              },
              {
                mealType: "\xD6\u011Fle Yeme\u011Fi",
                foodSuggestion: "Bol soslu \u0131zgara somon, f\u0131r\u0131nlanm\u0131\u015F patates p\xFCre ve kinoa",
                portion: "180g somon filato + 1 kase p\xFCre",
                benefits: "Sa\u011Fl\u0131kl\u0131 ya\u011F asitleri (Omega-3) ve kompleks karbonhidratlarla temiz kilo al\u0131m\u0131 sa\u011Flar.",
                calories: 650
              },
              {
                mealType: "Ak\u015Fam Yeme\u011Fi",
                foodSuggestion: "K\u0131ymal\u0131 mercimek yeme\u011Fi, tereya\u011Fl\u0131 basmati pirin\xE7 pilav\u0131, tam ya\u011Fl\u0131 yo\u011Furt",
                portion: "1 b\xFCy\xFCk tabak mercimek + 1 kase pilav",
                benefits: "Kas onar\u0131m\u0131 i\xE7in y\xFCksek protein ve enerji depolar\u0131n\u0131 doldurmak i\xE7in zengin karbonhidrat.",
                calories: 720
              },
              {
                mealType: "Sa\u011Fl\u0131kl\u0131 Ara \xD6\u011F\xFCn",
                foodSuggestion: "F\u0131st\u0131k ezmeli muzlu yulaf shake (s\xFCt ile)",
                portion: "1 b\xFCy\xFCk bardak (400ml)",
                benefits: "Hacmi k\xFC\xE7\xFCk fakat y\xFCksek kalorili, kilo almay\u0131 kolayla\u015Ft\u0131ran harika bir tarif.",
                calories: 420
              }
            ];
          } else {
            dailyMotivation = "Dengeli ya\u015Fam ve s\xFCrd\xFCr\xFClebilir form en b\xFCy\xFCk kazan\u0131md\u0131r. Bug\xFCn de aktif kalarak ve v\xFCcudunu do\u011Fru besleyerek harika bir denge kuruyorsun. Kendine inanmaya devam et! \u{1F31F}";
            bmiAnalysis = `V\xFCcut Kitle Endeksiniz (VKE): ${bmi.toFixed(1)} (${bmiCategory}). Mevcut formunuzu korumak i\xE7in ald\u0131\u011F\u0131n\u0131z kalori ile yakt\u0131\u011F\u0131n\u0131z kaloriyi dengede tutuyoruz.`;
            nutritionPlan = "Makro besin dengesine (Karbonhidrat, Protein, Ya\u011F) dikkat edin. \u0130\u015Flenmi\u015F g\u0131ladardan uzak durup aktif ya\u015Fant\u0131n\u0131z\u0131 destekleyecek temiz kaynaklar t\xFCketin.";
            sampleMeals = [
              {
                mealType: "Sabah Kahvalt\u0131s\u0131",
                foodSuggestion: "Muzlu ve yulaf ezmeli pancake (yumurta beyaz\u0131 ile), ye\u015Fil \xE7ay",
                portion: "3 adet k\xFC\xE7\xFCk pancake",
                benefits: "G\xFCn\xFCn erken saatlerinde kaslara temiz glikojen ve kaliteli protein sa\u011Flar.",
                calories: 380
              },
              {
                mealType: "\xD6\u011Fle Yeme\u011Fi",
                foodSuggestion: "Izgara k\xF6fte, buharda pi\u015Fmi\u015F brokoli ve esmer pirin\xE7 pilav\u0131",
                portion: "4 adet k\xF6fte + 1 kase pilav",
                benefits: "Klasik ve son derece dengeli bir sporcu \xF6\u011F\xFCn\xFC; makrolar\u0131 tam k\u0131vam\u0131nda.",
                calories: 490
              },
              {
                mealType: "Ak\u015Fam Yeme\u011Fi",
                foodSuggestion: "Zeytinya\u011Fl\u0131 taze fasulye, f\u0131r\u0131nlanm\u0131\u015F \xE7ipura, mevsim salatas\u0131",
                portion: "1 porsiyon bal\u0131k + zeytinya\u011Fl\u0131 yemek",
                benefits: "Hafif, omega-3 y\xF6n\xFCnden zengin ve lif oran\u0131 y\xFCksek dengeli ak\u015Fam yeme\u011Fi.",
                calories: 450
              },
              {
                mealType: "Sa\u011Fl\u0131kl\u0131 Ara \xD6\u011F\xFCn",
                foodSuggestion: "1 kase s\xFCzme yo\u011Furt, \xFCzerine 1 tatl\u0131 ka\u015F\u0131\u011F\u0131 chia tohumu ve yaban mersini",
                portion: "1 kase yo\u011Furt + 30g yaban mersini",
                benefits: "Probiyotik deste\u011Fi sa\u011Flar ve ak\u015Fam yeme\u011Fine kadar tok kalman\u0131za yard\u0131m eder.",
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
      const ai = new import_genai.GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });
      if (mode === "shopping") {
        const prompt = `Kullan\u0131c\u0131 Bilgileri:
- Boy: ${profile?.height || 170} cm
- Kilo: ${profile?.weight || 70} kg
- Ya\u015F: ${profile?.age || 28}
- Cinsiyet: ${profile?.gender || "belirtilmemi\u015F"}
- Hedef: ${profile?.goal || "kilo_koru"} (kilo_ver: Kilo Verme, kilo_al: Kilo Alma, kilo_koru: Formu Koruma)
- G\xFCnl\xFCk Kalori Hedefi: ${profile?.dailyCalorieTarget || 2e3} kcal

Bu kullan\u0131c\u0131 i\xE7in sa\u011Fl\u0131kl\u0131, pratik ve hedefiyle uyumlu bir haftal\u0131k sa\u011Fl\u0131kl\u0131 al\u0131\u015Fveri\u015F listesi olu\u015Ftur. 
Kategoriler (\xF6rn: Protein Kaynaklar\u0131, Sebzeler ve Meyveler, Sa\u011Fl\u0131kl\u0131 At\u0131\u015Ft\u0131rmal\u0131klar) alt\u0131nda toparla. Her yiyecek i\xE7in neden bu hedefe uygun oldu\u011Funu a\xE7\u0131kla (k\u0131saca).`;
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction: "Sen profesyonel bir diyetisyen, beslenme ko\xE7u ve yemek planlama uzman\u0131s\u0131n. Kullan\u0131c\u0131 hedefine uygun, tamamen T\xFCrk\xE7e, motive edici ve pratik sa\u011Fl\u0131kl\u0131 al\u0131\u015Fveri\u015F listeleri olu\u015Fturursun.",
            responseMimeType: "application/json",
            responseSchema: {
              type: import_genai.Type.OBJECT,
              properties: {
                shoppingList: {
                  type: import_genai.Type.ARRAY,
                  items: {
                    type: import_genai.Type.OBJECT,
                    properties: {
                      category: { type: import_genai.Type.STRING, description: "Al\u0131\u015Fveri\u015F kategorisinin ad\u0131 (\xD6rn: Taze Ye\u015Fillikler & Sebzeler, Sa\u011Fl\u0131kl\u0131 Proteinler)" },
                      items: {
                        type: import_genai.Type.ARRAY,
                        items: {
                          type: import_genai.Type.OBJECT,
                          properties: {
                            name: { type: import_genai.Type.STRING, description: "Yiyece\u011Fin ad\u0131 (\xD6rn: S\xFCzme Yo\u011Furt, \xC7i\u011F Badem, Brokoli)" },
                            reason: { type: import_genai.Type.STRING, description: "Bu yiyece\u011Fin kullan\u0131c\u0131 hedefine katk\u0131s\u0131 ve se\xE7ilme nedeni (k\u0131sa a\xE7\u0131klama)" }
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
        const prompt = `Kullan\u0131c\u0131 Bilgileri:
- Boy: ${profile?.height || 170} cm
- Kilo: ${profile?.weight || 70} kg
- Ya\u015F: ${profile?.age || 28}
- Cinsiyet: ${profile?.gender || "belirtilmemi\u015F"}
- Hedef: ${profile?.goal || "kilo_koru"}
- G\xFCnl\xFCk Kalori Hedefi: ${profile?.dailyCalorieTarget || 2e3} kcal
- G\xFCnl\xFCk Su Hedefi: ${profile?.dailyWaterTarget || 2500} ml

Takip Verileri:
- Bug\xFCn i\xE7ilen su: ${trackingData?.currentWater || 0} ml
- Bug\xFCn at\u0131lan ad\u0131m: ${trackingData?.stepCount || 0} ad\u0131m
- Al\u0131nan kalori: ${trackingData?.consumedCalories || 0} kcal

Kullan\u0131c\u0131 profilini ve bug\xFCnk\xFC ilerlemesini analiz et. Onu motive edecek, T\xFCrk\xE7e, samimi ve uzman kalitesinde g\xFCnl\xFCk ki\u015Fiselle\u015Ftirilmi\u015F ko\xE7luk \xF6nerileri olu\u015Ftur. Ayr\u0131ca sa\u011Fl\u0131kl\u0131 yemek \xF6nerileri i\xE7eren \xF6rnek bir \xF6\u011F\xFCn plan\u0131 sun.`;
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction: "Sen cana yak\u0131n, profesyonel, son derece motive edici bir yapay zeka ki\u015Fisel sa\u011Fl\u0131k ko\xE7usun. Kullan\u0131c\u0131lar\u0131n boy, kilo, hedeflerini de\u011Ferlendirip onlara birebir uyumlu beslenme, motivasyon ve ya\u015Fam tavsiyeleri verirsin. Cevaplar\u0131n tamam\u0131 samimi bir T\xFCrk\xE7e olmal\u0131d\u0131r.",
            responseMimeType: "application/json",
            responseSchema: {
              type: import_genai.Type.OBJECT,
              properties: {
                dailyMotivation: { type: import_genai.Type.STRING, description: "G\xFCn\xFCn \xF6zel motivasyon mesaj\u0131. G\xFCler y\xFCzl\xFC, samimi, te\u015Fvik edici." },
                bmiAnalysis: { type: import_genai.Type.STRING, description: "Kullan\u0131c\u0131n\u0131n boy/kilo ve hedefine dair k\u0131sa, yap\u0131c\u0131 bir de\u011Ferlendirme." },
                nutritionPlan: { type: import_genai.Type.STRING, description: "Bug\xFCne ve hedeflerine \xF6zel genel beslenme tavsiyesi (\xD6rn: protein al\u0131m\u0131na \xF6zen g\xF6ster vb.)" },
                sampleMeals: {
                  type: import_genai.Type.ARRAY,
                  description: "Kullan\u0131c\u0131n\u0131n hedefine uygun g\xFCnl\xFCk \xF6rnek lezzetli \xF6\u011F\xFCn listesi",
                  items: {
                    type: import_genai.Type.OBJECT,
                    properties: {
                      mealType: { type: import_genai.Type.STRING, description: "\xD6\u011F\xFCn \xE7e\u015Fidi (\xD6rn: Sabah Kahvalt\u0131s\u0131, \xD6\u011Fle Yeme\u011Fi, Ak\u015Fam Yeme\u011Fi, Sa\u011Fl\u0131kl\u0131 Ara \xD6\u011F\xFCn)" },
                      foodSuggestion: { type: import_genai.Type.STRING, description: "Yemek \xF6nerisi (\xD6rn: Lor peynirli maydanozlu omlet ve 1 dilim \xE7avdar ekme\u011Fi)" },
                      portion: { type: import_genai.Type.STRING, description: "Miktar / Porsiyon tarifi (\xD6rn: 2 yumurta ile haz\u0131rlanm\u0131\u015F 1 porsiyon)" },
                      benefits: { type: import_genai.Type.STRING, description: "Bu yeme\u011Fin kullan\u0131c\u0131 hedefine faydas\u0131 (\xD6rn: Y\xFCksek protein i\xE7eri\u011Fiyle kas geli\u015Fimini destekler ve tok tutar)" },
                      calories: { type: import_genai.Type.INTEGER, description: "Tahmini kalori de\u011Feri (kcal)" }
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
    } catch (error) {
      console.error("AI Coach API hatas\u0131:", error);
      res.status(500).json({ error: "Yapay Zeka Sa\u011Fl\u0131k Ko\xE7u yan\u0131t \xFCretemedi: " + (error.message || error) });
    }
  });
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
          reply = "Su t\xFCketimi v\xFCcudumuzun metabolik faaliyetleri, eklemlerin kayganl\u0131\u011F\u0131, toksinlerin at\u0131lmas\u0131 ve sindirim sa\u011Fl\u0131\u011F\u0131 i\xE7in hayati \xF6neme sahiptir. G\xFCnde en az 2-2.5 litre su i\xE7meyi hedeflemelisiniz. Egzersiz yapt\u0131\u011F\u0131n\u0131z g\xFCnlerde bu miktar\u0131 daha da art\u0131r\u0131n. \u0130drar renginizin a\xE7\u0131k sar\u0131 veya \u015Feffaf olmas\u0131, yeterli su i\xE7ti\u011Finizin en pratik g\xF6stergesidir. Ba\u015F ucumuzda her zaman bir matara bulundurmak i\xE7meyi hat\u0131rlatacakt\u0131r! \u{1F4A7}";
        } else if (text.includes("kilo ver") || text.includes("zay\u0131f") || text.includes("ya\u011F yak") || text.includes("diyet") || text.includes("kalori a\xE7\u0131\u011F\u0131")) {
          reply = "Kilo vermek ve ya\u011F yakmak i\xE7in temel kural sa\u011Fl\u0131kl\u0131 bir kalori a\xE7\u0131\u011F\u0131 olu\u015Fturmakt\u0131r (ald\u0131\u011F\u0131n\u0131z kalorinin yakt\u0131\u011F\u0131n\u0131zdan az olmas\u0131). Bunu yaparken kas k\xFCtlesini kaybetmemek i\xE7in protein al\u0131m\u0131n\u0131z\u0131 y\xFCksek tutmal\u0131, diren\xE7/a\u011F\u0131rl\u0131k antrenmanlar\u0131 yapmal\u0131 ve g\xFCnl\xFCk hareketlili\u011Finizi (en az 8,000 - 10,000 ad\u0131m) tamamlamal\u0131s\u0131n\u0131z. H\u0131zl\u0131 diyetler yerine s\xFCrd\xFCr\xFClebilir beslenmeyi al\u0131\u015Fkanl\u0131k haline getirmeliyiz. Haftada 0.5 - 1 kg kay\u0131p en sa\u011Fl\u0131kl\u0131 olan\u0131d\u0131r. \u{1F4C9}";
        } else if (text.includes("kilo al") || text.includes("hacim") || text.includes("kas yap") || text.includes("k\xFCtle") || text.includes("protein")) {
          reply = "Sa\u011Fl\u0131kl\u0131 kilo almak ve kas k\xFCtlesi kazanmak i\xE7in temiz bir kalori fazlas\u0131 olu\u015Fturman\u0131z gerekir. G\xFCnl\xFCk kalori ihtiyac\u0131n\u0131z\u0131n yakla\u015F\u0131k 300-500 kcal \xFCzerine \xE7\u0131k\u0131n. Protein kaynaklar\u0131n\u0131 (tavuk, bal\u0131k, yumurta, baklagiller) her \xF6\u011F\xFCne yay\u0131n ve a\u011F\u0131rl\u0131k antrenmanlar\u0131nda progresif y\xFCklenme uygulay\u0131n. F\u0131st\u0131k ezmesi, \xE7i\u011F badem, ceviz ve avokado gibi hacmi k\xFC\xE7\xFCk fakat sa\u011Fl\u0131kl\u0131 ya\u011F/kalori oran\u0131 y\xFCksek besinler eklemek i\u015Finizi olduk\xE7a kolayla\u015Ft\u0131racakt\u0131r. \u{1F3CB}\uFE0F\u200D\u2642\uFE0F";
        } else if (text.includes("yulaf") || text.includes("tarif") || text.includes("yemek") || text.includes("ara \xF6\u011F\xFCn") || text.includes("ne yiyebilirim")) {
          reply = "Yulaf ezmesi, beta-glukan ad\u0131 verilen harika bir \xE7\xF6z\xFCn\xFCr lif kayna\u011F\u0131d\u0131r ve kan \u015Fekerini dengeler. Pratik bir tarif: 4 yemek ka\u015F\u0131\u011F\u0131 yulaf\u0131 1 su barda\u011F\u0131 s\xFCt/su ile pi\u015Firin. \xDCzerine yar\u0131m muz, tar\xE7\u0131n ve 5-6 adet \xE7i\u011F badem ekleyerek m\xFCkemmel bir kahvalt\u0131 veya ara \xF6\u011F\xFCn elde edebilirsiniz! Ak\u015Fam\xFCst\xFC i\xE7in ise s\xFCzme yo\u011Furt i\xE7ine chia tohumu ve yaban mersini eklemek harika bir tok tutucudur. \u{1F33E}";
        } else if (text.includes("uyku") || text.includes("dinlen") || text.includes("yorgun") || text.includes("halsiz")) {
          reply = "Kaliteli uyku; kas geli\u015Fimi, ya\u011F yak\u0131m\u0131, zihinsel berrakl\u0131k ve hormonal denge i\xE7in beslenme kadar kritiktir. Her g\xFCn ortalama 7-8 saat kaliteli uyumaya \xF6zen g\xF6sterin. Uykudan en az 1 saat \xF6nce mavi ekranlar\u0131 (telefon, tablet) kapatmak ve karanl\u0131k, serin bir odada uyumak melatonin hormonunun salg\u0131lanmas\u0131n\u0131 art\u0131racakt\u0131r. Yorgunlu\u011Funuzun bir di\u011Fer sebebi de su eksikli\u011Fi olabilir, su i\xE7meyi de unutmay\u0131n! \u{1F634}";
        } else if (text.includes("motivasyon") || text.includes("mod") || text.includes("can\u0131m s\u0131k") || text.includes("zor") || text.includes("b\u0131rakmak")) {
          reply = "Motivasyon gelip ge\xE7icidir, bizi hedefe ula\u015Ft\u0131ran \u015Fey disiplindir! Bug\xFCn spor yapmak veya sa\u011Fl\u0131kl\u0131 beslenmek zor gelse bile, bitti\u011Finde hissedece\u011Finiz o harika tatmini ve hafifli\u011Fi d\xFC\u015F\xFCn\xFCn. Kendinizi ba\u015Fkalar\u0131yla de\u011Fil, sadece d\xFCnk\xFC kendinizle k\u0131yaslay\u0131n. Sen bu g\xFCzel yolculu\u011Fa sa\u011Fl\u0131\u011F\u0131n ve kendin i\xE7in \xE7\u0131kt\u0131n, her ge\xE7en g\xFCn daha g\xFC\xE7l\xFC bir versiyonuna ula\u015F\u0131yorsun! Kendine inan! \u2728";
        } else {
          reply = `Merhaba! FitTakip Yapay Zeka Sa\u011Fl\u0131k Ko\xE7u olarak buraday\u0131m. Sorunuzu memnuniyetle yan\u0131tlamak isterim. 

Kullan\u0131c\u0131 profilinizi inceledi\u011Fimde hedefinize (${profile?.goal === "kilo_ver" ? "Kilo Verme" : profile?.goal === "kilo_al" ? "Kilo Alma" : "Formu Koruma"}) ula\u015Fman\u0131z i\xE7in beslenme, aktif ya\u015Fam (g\xFCnl\xFCk ad\u0131mlar), d\xFCzenli uyku ve yeterli su t\xFCketiminin bir b\xFCt\xFCn oldu\u011Funu hat\u0131rlatmak isterim.

Bana beslenme plan\u0131n\u0131z, antrenman rutinleriniz, sa\u011Fl\u0131kl\u0131 tarifler veya merak etti\u011Finiz herhangi bir sa\u011Fl\u0131kl\u0131 ya\u015Fam konusu hakk\u0131nda diledi\u011Finizi sorabilirsiniz. Size destek olmak i\xE7in sab\u0131rs\u0131zlan\u0131yorum! \u{1F34F}`;
        }
        return res.json({ text: reply });
      }
      const ai = new import_genai.GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });
      const userProfileText = profile ? `Kullan\u0131c\u0131 Profil Bilgileri:
- Boy: ${profile.height || 170} cm
- Kilo: ${profile.weight || 70} kg
- Ya\u015F: ${profile.age || 28}
- Cinsiyet: ${profile.gender || "belirtilmemi\u015F"}
- G\xFCnl\xFCk Hedef: ${profile.goal || "kilo_koru"} (kilo_ver: Kilo Verme, kilo_al: Kilo Alma, kilo_koru: Formu Koruma)
- G\xFCnl\xFCk Kalori Hedefi: ${profile.dailyCalorieTarget || 2e3} kcal` : "Kullan\u0131c\u0131 profil bilgileri hen\xFCz girilmemi\u015F.";
      const chatHistory = (history || []).map((msg) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }]
      }));
      chatHistory.push({
        role: "user",
        parts: [{ text: message }]
      });
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: chatHistory,
        config: {
          systemInstruction: `Sen cana yak\u0131n, profesyonel, son derece bilgili bir yapay zeka ki\u015Fisel sa\u011Fl\u0131k asistan\u0131 ve diyetisyenisin. 
Kullan\u0131c\u0131n\u0131n profil bilgilerini g\xF6z \xF6n\xFCnde bulundurarak onun beslenme, spor, uyku, su t\xFCketimi ve motivasyonla ilgili sorular\u0131n\u0131 yan\u0131tla.
T\xFCm yan\u0131tlar\u0131n\u0131 tamamen T\xFCrk\xE7e, samimi, anla\u015F\u0131l\u0131r ve yap\u0131c\u0131 bir dille ver. T\u0131bbi te\u015Fhis koyma, ancak sa\u011Fl\u0131kl\u0131 ya\u015Fam tavsiyelerini bilimsel temellere dayand\u0131rarak sun.
Soru soran kullan\u0131c\u0131n\u0131n ad\u0131n\u0131, boyunu, kilosunu ve hedeflerini her zaman akl\u0131nda tutarak ki\u015Fiselle\u015Ftirilmi\u015F cevaplar \xFCret.

${userProfileText}`
        }
      });
      res.json({ text: response.text || "\xDCzg\xFCn\xFCm, \u015Fu anda yan\u0131t veremiyorum." });
    } catch (error) {
      console.error("AI Chat Coach hatas\u0131:", error);
      res.status(500).json({ error: "Yapay zeka asistan\u0131 yan\u0131t veremedi: " + (error.message || error) });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
