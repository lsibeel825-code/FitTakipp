# FitTakip - Google Play & Android Yayınlama Kılavuzu

Bu kılavuz, **FitTakip** uygulamasını Android cihazlar için nasıl derleyeceğinizi, imzalayacağınızı ve Google Play Store'da nasıl yayınlayacağınızı adım adım açıklamaktadır.

## 🚀 Hızlı Başlangıç

Proje, modern ve yüksek performanslı **Capacitor** altyapısı ile Android'e tam uyumlu hale getirilmiştir.

### 1. Web Projesini Derleme ve Senkronizasyon

Her kod değişikliğinden sonra web arayüzünü derleyip Android dosyaları ile eşitlemek için aşağıdaki komutu çalıştırmanız yeterlidir:

```bash
npm run android:build
```

Bu komut:
1. React & Vite uygulamasını optimize edilmiş statik dosyalar halinde `dist/` klasörüne derler.
2. Statik dosyaları `/android` yerel (native) klasörüne kopyalar ve plugin'leri günceller.

---

## 🛠️ Android Studio ile Derleme ve Çalıştırma

### 1. Projeyi Açma
- **Android Studio** uygulamasını açın.
- **Open an Existing Project** seçeneğini seçin.
- Projenizin ana dizininde bulunan **`/android`** klasörünü seçip açın.
- Android Studio, Gradle bağımlılıklarını otomatik olarak indirecek ve projeyi senkronize edecektir.

### 2. Emülatör veya Fiziksel Cihazda Çalıştırma
- Android Studio'nun üst menüsünden bir sanal cihaz (Emülatör) seçin veya fiziksel bir Android telefonu bilgisayarınıza USB ile bağlayın (Geliştirici Seçenekleri -> USB Hata Ayıklama açık olmalıdır).
- **Run (Yeşil Oynat İkonu)** butonuna basarak uygulamayı doğrudan cihazınızda test edebilirsiniz.

---

## 🔑 Google Play Store İçin İmzalı APK / AAB (Android App Bundle) Üretimi

Google Play Store artık yeni uygulamalar için **Android App Bundle (.aab)** formatını zorunlu kılmaktadır.

### Adım 1: Keystore Dosyası Oluşturma (Eğer yoksa)
Terminalden veya Android Studio aracılığıyla bir imzalama anahtarı oluşturun:

```bash
keytool -genkey -v -keystore release-key.keystore -alias fittakip-key -keyalg RSA -keysize 2048 -validity 10000
```

### Adım 2: İmzalama Bilgilerini Yapılandırma
Projede imzalama yapılandırması güvenli ve esnek olacak şekilde ayarlanmıştır. Şifrelerinizi doğrudan kaynak koduna yazmak yerine, `/android/gradle.properties` dosyasına aşağıdaki satırları ekleyerek veya derleme sırasında belirterek güvenli bir şekilde imzalayabilirsiniz:

`/android/gradle.properties` dosyasının sonuna ekleyin:
```properties
RELEASE_STORE_FILE=../release-key.keystore
RELEASE_STORE_PASSWORD=ANAHTAR_DEPOSU_SIFRENIZ
RELEASE_KEY_ALIAS=fittakip-key
RELEASE_KEY_PASSWORD=ANAHTAR_SIFRENIZ
```

### Adım 3: İmzalı AAB (Android App Bundle) Üretme

#### Yöntem A: Android Studio Arayüzü ile (Önerilen)
1. Üst menüden **Build** > **Generate Signed Bundle / APK...** seçeneğine tıklayın.
2. **Android App Bundle** seçeneğini seçip **Next** deyin.
3. Adım 1'de oluşturduğunuz keystore dosyasını, alias'ı ve şifreleri girin.
4. Build Variant olarak **release** seçin ve **Finish** butonuna tıklayın.
5. Dosyanız `android/app/release/app-release.aab` adresinde üretilecektir.

#### Yöntem B: Terminal / Gradle CLI ile
Android klasörünün içerisine girip terminalden şu komutu çalıştırın:
```bash
cd android
./gradlew bundleRelease
```
Eğer bilgileri `gradle.properties` dosyasına yazdıysanız, otomatik imzalanmış AAB dosyanız hazır olacaktır.

---

## 📋 Google Play Store Gereksinimleri ve Uyumluluk

- **Target SDK**: Google Play Store politikalarına uygun olarak en güncel sürüm olan **Android 16 (API 36 / targetSdkVersion = 36)** hedeflenmiştir.
- **Minimum SDK**: Uygulamanın geniş bir cihaz kitlesine ulaşabilmesi için **Android 7.0 (API 24 / minSdkVersion = 24)** olarak ayarlanmıştır.
- **Kamera İzni**: Yemek tanıma ve barkod tarama özellikleri için gerekli olan kamera izinleri `AndroidManifest.xml` dosyasında tanımlanmıştır. Ayrıca kamerası olmayan tabletlerin de uygulamayı indirebilmesi için kamera donanımı **isteğe bağlı (android:required="false")** olarak işaretlenmiştir.

Uygulamanız şu anda sorunsuz derlenmekte, çalışmakta ve Google Play'de yayınlanmaya hazır durumdadır!
