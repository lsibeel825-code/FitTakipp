import React, { useState } from 'react';
import { 
  FileText, 
  ShieldAlert, 
  ShoppingBag, 
  Copy, 
  Check, 
  Heart, 
  Globe, 
  FileCheck,
  Smartphone,
  ExternalLink
} from 'lucide-react';

interface StoreAssetsAndLegalsProps {
  onClose?: () => void;
  defaultTab?: 'store' | 'privacy' | 'terms';
}

export const StoreAssetsAndLegals: React.FC<StoreAssetsAndLegalsProps> = ({ 
  onClose,
  defaultTab = 'store'
}) => {
  const [activeTab, setActiveTab] = useState<'store' | 'privacy' | 'terms'>(defaultTab);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const storeMetadata = {
    appName: "FitTakip - Akıllı Sağlık, Kalori ve Su Takipçisi",
    subtitle: "Yapay Zeka Koçu & Form Günlüğü",
    shortDescription: "Günlük kalori, su, kilo ve adımlarınızı kolayca takip edin. Yapay Zeka Sağlık Koçu ile hedeflerinize hızlı ve eğlenceli şekilde ulaşın!",
    longDescription: `Sağlıklı bir yaşam ve hayalinizdeki forma kavuşmak artık çok daha kolay! FitTakip, günlük kalori ihtiyacınızı hesaplayan, besin tüketiminizi, su alımınızı, kilo değişimlerinizi ve günlük adımlarınızı pratik bir şekilde kaydeden modern ve akıllı bir sağlık günlüğüdür.

ÖNE ÇIKAN ÖZELLİKLERİMİZ:
• Detaylı Kalori ve Makro Takibi: Kahvaltı, öğle, akşam yemekleri ve ara öğünlerinizi kaydedin. Protein, karbonhidrat ve yağ dengenizi anlık görün.
• Akıllı Su Hatırlatıcı: Günlük su içme hedefinizi kilonuza göre otomatik hesaplayın, gün içinde pratik su ekleme kısayolları ile hidrasyonunuzu koruyun.
• Yapay Zeka Sağlık Koçu: Yapay zeka destekli koçunuzla sohbet edin. Size özel sağlıklı yemek tarifleri, egzersiz önerileri ve motivasyon mesajları alın!
• Adım Sayar ve Aktif Kalori: Günlük adımlarınızı girin, hareketliliğinize göre yakılan kaloriyi otomatik hesaplayarak net kalori dengenizi görün.
• Motivasyon Kartları & Rozetler: Her gün yeni bir motivasyon şans kartı çekin. Su şampiyonu, adım kralı gibi rozetleri toplayarak seviye atlayın!
• Tatlı Yarışmalar & Liderlik Tablosu: Arkadaşlarınızla veya diğer kullanıcılarla haftalık sağlıklı yaşam yarışmalarına katılın, puan tablosunda zirveye oynayın!
• Tamamen Güvenli ve Çevrimdışı: Kişisel verileriniz ve sağlık bilgileriniz cihazınızda güvenle depolanır, izniniz olmadan üçüncü şahıslarla asla paylaşılmaz.

FitTakip ile vücudunuza hak ettiği özeni gösterin. Şimdi indirin ve sağlıklı yaşam yolculuğunuza bugün başlayın!`,
    keywords: "kalori sayacı, diyet uygulaması, su takibi, su hatırlatıcı, kilo takip, adım sayar, yapay zeka diyetisyen, zayıflama günlüğü, makro hesaplama, sağlıklı tarifler, fitness takip",
    category: "Sağlık ve Fitness (Health & Fitness)",
    ageRating: "4+ (Herkes İçin Uygun)"
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs max-w-4xl mx-auto space-y-6">
      
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <FileText size={20} />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-800 dark:text-slate-100 font-display text-lg">
              Yayınlama Materyalleri & Yasal Bilgiler
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Uygulama marketleri (App Store / Play Store) için hazır metinler, gizlilik politikası ve kullanım şartları.
            </p>
          </div>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl"
          >
            Kapat
          </button>
        )}
      </div>

      {/* INTERNAL TABS */}
      <div className="flex bg-slate-50 dark:bg-slate-950/80 p-1.5 rounded-2xl gap-2 border border-slate-100/50 dark:border-slate-800/40">
        <button
          onClick={() => setActiveTab('store')}
          className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'store'
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          <ShoppingBag size={14} />
          <span>Mağaza Sayfası Metinleri</span>
        </button>
        <button
          onClick={() => setActiveTab('privacy')}
          className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'privacy'
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          <ShieldAlert size={14} />
          <span>Gizlilik Politikası</span>
        </button>
        <button
          onClick={() => setActiveTab('terms')}
          className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'terms'
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          <FileCheck size={14} />
          <span>Kullanım Şartları</span>
        </button>
      </div>

      {/* TAB CONTENT AREAS */}
      <div className="space-y-4">
        
        {/* TAB 1: STORE METADATA */}
        {activeTab === 'store' && (
          <div className="space-y-5 animate-fade-in">
            <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/10 rounded-2xl border border-indigo-100 dark:border-indigo-900/30 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <span className="font-extrabold text-indigo-700 dark:text-indigo-400 block uppercase tracking-wider text-[10px]">💡 YAYINLAMA TAVSİYESİ</span>
              <p>Aşağıdaki metinler Google Play Store ve Apple App Store mağaza giriş standartlarına tam uyumlu olarak hazırlanmıştır. Kopyalama ikonunu kullanarak dilediğiniz alanı doğrudan panoya kopyalayabilirsiniz.</p>
            </div>

            <div className="space-y-4">
              
              {/* APP NAME */}
              <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Uygulama Adı (App Name) - Maks 50 Karakter</span>
                  <button 
                    onClick={() => handleCopy(storeMetadata.appName, 'name')}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1 text-[10px] font-bold"
                  >
                    {copiedText === 'name' ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                    <span>{copiedText === 'name' ? 'Kopyalandı' : 'Kopyala'}</span>
                  </button>
                </div>
                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{storeMetadata.appName}</p>
              </div>

              {/* APP SUBTITLE */}
              <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Alt Başlık (Subtitle) - Maks 30 Karakter</span>
                  <button 
                    onClick={() => handleCopy(storeMetadata.subtitle, 'sub')}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1 text-[10px] font-bold"
                  >
                    {copiedText === 'sub' ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                    <span>{copiedText === 'sub' ? 'Kopyalandı' : 'Kopyala'}</span>
                  </button>
                </div>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{storeMetadata.subtitle}</p>
              </div>

              {/* SHORT DESCRIPTION */}
              <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Kısa Açıklama (Short Description) - Maks 80 Karakter</span>
                  <button 
                    onClick={() => handleCopy(storeMetadata.shortDescription, 'short')}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1 text-[10px] font-bold"
                  >
                    {copiedText === 'short' ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                    <span>{copiedText === 'short' ? 'Kopyalandı' : 'Kopyala'}</span>
                  </button>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">{storeMetadata.shortDescription}</p>
              </div>

              {/* FULL DESCRIPTION */}
              <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-2">
                <div className="flex justify-between items-center border-b border-slate-200/50 dark:border-slate-800 pb-2">
                  <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Uzun Açıklama (Full Description) - Maks 4000 Karakter</span>
                  <button 
                    onClick={() => handleCopy(storeMetadata.longDescription, 'long')}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1 text-[10px] font-bold"
                  >
                    {copiedText === 'long' ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                    <span>{copiedText === 'long' ? 'Kopyalandı' : 'Kopyala'}</span>
                  </button>
                </div>
                <pre className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-sans whitespace-pre-wrap pt-1 font-medium">
                  {storeMetadata.longDescription}
                </pre>
              </div>

              {/* KEYWORDS */}
              <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Mağaza Etiketleri & Anahtar Kelimeler (Keywords)</span>
                  <button 
                    onClick={() => handleCopy(storeMetadata.keywords, 'keywords')}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1 text-[10px] font-bold"
                  >
                    {copiedText === 'keywords' ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                    <span>{copiedText === 'keywords' ? 'Kopyalandı' : 'Kopyala'}</span>
                  </button>
                </div>
                <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">{storeMetadata.keywords}</p>
              </div>

              {/* CATEGORY & DETAILS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                  <span className="block text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">ÖNERİLEN KATEGORİ</span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1 block">{storeMetadata.category}</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                  <span className="block text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">YAŞ DERECELENDİRMESİ</span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1 block">{storeMetadata.ageRating}</span>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: PRIVACY POLICY */}
        {activeTab === 'privacy' && (
          <div className="space-y-4 animate-fade-in text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            <div className="bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/10 flex items-center gap-3">
              <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-600 shrink-0">
                <Globe size={18} />
              </div>
              <p className="text-[11px]">Bu Gizlilik Politikası, FitTakip mobil uygulamasının yerel veri güvenliği taahhütlerini gösteren yasal şablondur.</p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-4 max-h-[400px] overflow-y-auto">
              <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 font-display">GİZLİLİK POLİTİKASI</h4>
              <p className="text-[10px] text-slate-400">Son Güncelleme: 20 Temmuz 2026</p>
              
              <p>FitTakip ekibi olarak gizliliğinize son derece önem veriyoruz. Bu politika, FitTakip mobil uygulamasını ("Uygulama") kullandığınızda kişisel verilerinizin nasıl işlendiği ve korunduğu hakkında sizi bilgilendirmeyi amaçlamaktadır.</p>

              <h5 className="font-bold text-slate-800 dark:text-slate-200">1. Toplanan Veriler ve Amacı</h5>
              <p>Uygulamamız, kalori ihtiyacınızın hesaplanması, su tüketiminizin izlenmesi ve kilo değişim grafiğinizin sunulması amacıyla şu verileri talep edebilir: Yaş, boy, kilo, hedef kilo, cinsiyet, fiziksel aktivite seviyesi ve beslenme hedefleri. Bu veriler sadece size özel sağlık profili oluşturmak ve analiz yapmak için kullanılır.</p>

              <h5 className="font-bold text-slate-800 dark:text-slate-200">2. Verilerin Yerel Olarak Depolanması</h5>
              <p><strong>Kritik Taahhüt:</strong> FitTakip uygulamasında girdiğiniz tüm günlük yiyecek kayıtları, su miktarları, kilo geçmişiniz ve kişisel profil verileriniz <strong>tamamen yerel olarak (cihazınızın LocalStorage / Secure Sandboxing alanında)</strong> saklanmaktadır. Verileriniz hiçbir şekilde uzak bir sunucuya yüklenmez, depolanmaz veya izniniz dışında paylaşılmaz.</p>

              <h5 className="font-bold text-slate-800 dark:text-slate-200">3. Üçüncü Taraf Entegrasyonları ve Yapay Zeka Hizmetleri</h5>
              <p>Uygulama içerisinde yer alan "Yapay Zeka Sağlık Koçu" ile paylaştığınız sohbet metinleri, yapay zeka modelinin (Gemini API) size yanıt üretebilmesi için geçici ve anonim olarak işlenmektedir. Bu sohbetlerde adınız, e-postanız gibi hassas kişisel verilerinizi paylaşmamanızı öneririz.</p>

              <h5 className="font-bold text-slate-800 dark:text-slate-200">4. Çocukların Gizliliği</h5>
              <p>Uygulama, 13 yaşın altındaki çocuklara yönelik değildir. Ebeveyn denetimi olmaksızın çocukların uygulamayı kullanması durumunda, cihazda saklanan verilerin kontrolü tamamen veliye aittir.</p>

              <h5 className="font-bold text-slate-800 dark:text-slate-200">5. İletişim</h5>
              <p>Gizlilik politikamız ile ilgili soru veya geri bildirimleriniz için support@fittakip.com adresi üzerinden bizimle iletişime geçebilirsiniz.</p>
            </div>
          </div>
        )}

        {/* TAB 3: TERMS OF USE */}
        {activeTab === 'terms' && (
          <div className="space-y-4 animate-fade-in text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            <div className="bg-amber-500/5 p-4 rounded-2xl border border-amber-500/10 flex items-center gap-3">
              <div className="p-2 bg-amber-500/10 rounded-xl text-amber-600 shrink-0">
                <FileCheck size={18} />
              </div>
              <p className="text-[11px]">Kullanım Şartları, FitTakip uygulamasının tıbbi bir tavsiye niteliği taşımadığını ve genel bilgilendirme amaçlı olduğunu beyan eder.</p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-4 max-h-[400px] overflow-y-auto">
              <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 font-display">KULLANIM ŞARTLARI VE SÖZLEŞMESİ</h4>
              <p className="text-[10px] text-slate-400">Son Güncelleme: 20 Temmuz 2026</p>

              <p>FitTakip mobil uygulamasını ("Uygulama") cihazınıza indirerek veya kullanarak, bu Kullanım Şartları'nı kabul etmiş sayılırsınız. Şartları kabul etmiyorsanız lütfen uygulamayı kullanmayınız.</p>

              <h5 className="font-bold text-slate-800 dark:text-slate-200">1. Tıbbi Sorumluluk Reddi (Disclaimer)</h5>
              <p><strong>ÖNEMLİ BEYAN:</strong> FitTakip bir tıbbi tanı, tedavi veya klinik diyetisyenlik hizmeti değildir. Uygulama içerisinde hesaplanan günlük kalori hedefleri, ideal kilolar ve Yapay Zeka Sağlık Koçu tarafından verilen tüm tavsiyeler <strong>yalnızca genel bilgilendirme ve motivasyon amaçlıdır</strong>. Kronik bir hastalığınız, hamilelik durumunuz veya özel bir alerjiniz varsa beslenme planınızı değiştirmeden önce mutlaka uzman bir hekime veya lisanslı bir diyetisyene danışmalısınız.</p>

              <h5 className="font-bold text-slate-800 dark:text-slate-200">2. Kullanım Amacı ve Sorumluluk</h5>
              <p>Uygulamayı yalnızca kendi kişisel, ticari olmayan amaçlarınız doğrultusunda kullanabilirsiniz. Uygulamaya kaydettiğiniz verilerin ve yapılan aktivitelerin tüm sorumluluğu size aittir.</p>

              <h5 className="font-bold text-slate-800 dark:text-slate-200">3. Fikri Mülkiyet</h5>
              <p>Uygulamanın tasarımı, logosu, kaynak kodları ve tüm görsel ögeleri FitTakip markasına aittir ve telif hakları kanunları ile korunmaktadır. İzinsiz kopyalanması veya dağıtılması yasaktır.</p>

              <h5 className="font-bold text-slate-800 dark:text-slate-200">4. Değişiklikler ve Hizmet Kesintisi</h5>
              <p>FitTakip, dilediği zaman uygulamayı güncelleme, belirli özellikleri değiştirme veya duraklatma hakkını saklı tutar. Yerel verilerinizin silinmemesi için tarayıcı çerezlerinizi veya uygulama verilerinizi temizlerken dikkatli olmanızı öneririz.</p>
            </div>
          </div>
        )}

      </div>

      {/* FOOTER ACCENTS */}
      <div className="flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-50 dark:border-slate-800/60 pt-4">
        <span className="flex items-center gap-1">
          <Heart size={10} className="text-rose-500 fill-rose-500" />
          <span>FitTakip ile Sağlıklı Kalın</span>
        </span>
        <span className="flex items-center gap-1">
          <Smartphone size={10} />
          <span>Sürüm 1.0.0 (Global Release)</span>
        </span>
      </div>

    </div>
  );
};
