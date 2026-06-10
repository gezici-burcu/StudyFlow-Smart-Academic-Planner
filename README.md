# StudyFlow - Akilli Akademik Planlayici

StudyFlow, akademik calismalari planlamak, teslim tarihlerini yonetmek, Pomodoro odak oturumlari calistirmak ve yerel ilerlemeyi izlemek icin hazirlanan bir Mobile Programming final projesidir.

## Teknolojiler

- React Native
- Expo
- Expo Router
- SQLite
- Gemini API

## Ana Ozellikler

- Akademik gorev ekleme, tamamlama ve silme
- Gorevleri SQLite ile yerelde saklama
- Gorevleri teslim tarihi, onem, zorluk ve tahmini sureye gore onceliklendirme
- Gorev teslim tarihlerini haftalik takvimde gorme
- 10 dakikalik molalarla 60 dakikalik Pomodoro odak oturumlari calistirma
- Tamamlanan odak oturumlarini yerelde kaydetme
- Gorev ve calisma oturumu istatistiklerini izleme
- Gemini API ile kisa bir calisma onerisi olusturma
- Home ekranindan salt okunur uygulama ayarlarini gorme
- Mobil bildirim testi icin teslim tarihi hatirlatici mantigini hazir tutma

## Ekranlar

- Home
- Tasks
- Add Task
- Calendar
- Pomodoro
- Statistics
- API Recommendation
- Settings

## Yerel Veri Yonetimi

StudyFlow gorevleri, kategorileri ve tamamlanan Pomodoro oturumlarini cihazda SQLite ile saklar. Uygulama; panel, takvim, gorev ve istatistik verilerini uzak backend gerektirmeden yerel veritabanindan yukleyebilir.

## Harici API Entegrasyonu

API Recommendation ekrani, kisa bir calisma onerisi olusturmak icin Gemini API kullanir. API anahtari `EXPO_PUBLIC_GEMINI_API_KEY` uzerinden okunur ve kaynak dosyalara sabitlenmemelidir.

## Ortam Yapilandirmasi

`.env.example` dosyasini sablon olarak kullanip yerel bir `.env` dosyasi olusturun:

```bash
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

Gercek `.env` dosyasi yerel kalmali ve commit edilmemelidir.

## Projeyi Calistirma

1. Bagimliliklari yukleyin:

   ```bash
   npm install
   ```

2. Expo gelistirme sunucusunu baslatin:

   ```bash
   npx expo start
   ```

3. Expo CLI seceneklerinden uygulamayi Expo Go veya Android emulator ile acin.

## Android Emulator Notu

Android alt gezinmesi sinirli sayida gorunur ogeyi destekler. StudyFlow 6 gorunur alt sekme tutar:

- Home
- Tasks
- Calendar
- Pomodoro
- Statistics
- API

Settings, Home ekranindan acilir ve alt sekme cubugunda gizlidir.
