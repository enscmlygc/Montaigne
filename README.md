# 🤝 Ortak Takip — ECY & YG

Enes Cemil Yağcı (**ECY**) ve Yusuf Güder (**YG**) için tasarlanmış,
**paylaşımlı ve interaktif** bir iş takip çizelgesi.

Ortak işleri, haberleri, iş görüşmelerini, beklenen ödemeleri ve potansiyel
müşterileri tek bir renkli panelde toplar. Her iş bir **issue** gibi açılır;
karşılıklı **yorumlaşırsınız**, birbirinize **atarsınız**, iş bitince
**kapatırsınız**.

![Görünümler: Kanban · Liste · Takvim](https://img.shields.io/badge/G%C3%B6r%C3%BCn%C3%BCmler-Kanban%20%C2%B7%20Liste%20%C2%B7%20Takvim-f43f5e)

---

## ✨ Neler var?

- **3 görünüm (sekmeli):**
  - 🟪 **Kanban** — Açık → Devam Ediyor → Kapandı sütunları, kartları sürükle-bırak
  - 📋 **Liste** — filtrelenebilir tablo (atanan, kategori, durum, tarih, tutar)
  - 📅 **Takvim** — haftalık / aylık görünümde son tarihler, ödeme ve görüşme günleri
- **Issue akışı:** her iş açılır, karşılıklı yorumlaşılır (sohbet baloncukları), kapatılır
- **Atama:** her iş **ECY** veya **YG**'ye atanır (ya da boş bırakılır)
- **5 kategori:** 🤝 Ortak İşler · 📰 Haberler · 💬 İş Görüşmeleri · 💰 Beklenen Ödemeler · 🎯 Potansiyel Müşteriler
- **Öncelik, son tarih, tutar** alanları + üstte canlı **özet kartları**
- **Canlı senkron:** Supabase ile ikiniz de değişiklikleri **anında** görürsünüz
- **Kimlik seçimi:** "Sen kimsin?" → yorumlar ve atamalar doğru kişiye işlenir
- **Renkli & enerjik** tasarım, mobil uyumlu

---

## 🚀 Hızlı başlangıç (önce demo, kurulumsuz)

```bash
npm install
npm run dev
```

Tarayıcıda <http://localhost:3000> açın. Supabase bağlamadan **Demo modunda**
(tarayıcı hafızası + örnek verilerle) hemen çalışır. Önce tasarımı görmek için
idealdir; ama veriler yalnızca o tarayıcıda kalır, ortak olmaz.

---

## 🌍 Gerçek/ortak moda geçiş (Supabase)

İkinizin de aynı verileri görmesi için ücretsiz bir Supabase projesi bağlayın.

1. **Proje oluşturun:** <https://supabase.com> → yeni proje açın (ücretsiz plan yeterli).
2. **Tabloları kurun:** Supabase panelinde **SQL Editor → New query** açın,
   `supabase/schema.sql` dosyasının içeriğini yapıştırıp **Run** deyin.
3. **Anahtarları alın:** **Project Settings → API** sayfasından:
   - `Project URL`
   - `anon` `public` anahtarı
4. **Ortam değişkenleri:** `.env.local.example` dosyasını `.env.local` olarak
   kopyalayıp değerleri girin:

   ```bash
   cp .env.local.example .env.local
   ```

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
   ```

5. `npm run dev` ile yeniden başlatın. Üstteki rozet **"Demo"** yerine
   **"Canlı"** olunca hazırsınız. 🎉

> Değerler tanımlıysa uygulama otomatik olarak Supabase'e bağlanır; tanımsızsa
> demo moduna düşer. Kod tarafında hiçbir şey değiştirmenize gerek yok.

---

## ☁️ Yayına alma (Vercel)

1. Bu repoyu Vercel'e import edin (**New Project**).
2. **Environment Variables** kısmına `NEXT_PUBLIC_SUPABASE_URL` ve
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` ekleyin.
3. Deploy. Çıkan adresi Yusuf Bey ile paylaşın — ikiniz de aynı panele
   girer, aynı anda çalışırsınız.

---

## 🔐 Güvenlik notu

Bu sürüm, iki kişilik özel kullanım için anonim anahtarla okuma/yazmaya izin
verir (paylaşılan bağlantıyı bilen herkes düzenleyebilir). Erişimi
sınırlamak isterseniz Supabase **Auth** ekleyip `supabase/schema.sql`
içindeki RLS politikalarını `authenticated` rolüyle daraltabilirsiniz.

---

## 🧱 Teknik

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** (renkli & enerjik tema)
- **Supabase** (Postgres + Realtime) · demo modda `localStorage`
- **date-fns** (Türkçe tarih biçimlendirme) · **lucide-react** (ikonlar)

### Proje yapısı

```
app/            → layout + ana sayfa (sekmeler, durum yönetimi)
components/     → Header, Kanban, Liste, Takvim, IssueDrawer, NewIssueModal, ...
lib/            → tipler, sabitler (kategori/kişi renkleri), veri katmanı (store)
supabase/       → schema.sql (tablolar + RLS + realtime)
```

Veri katmanı (`lib/store.ts`) tek bir arayüz sunar; arkasında Supabase **veya**
demo (localStorage) çalışır. Uygulama hangisinin aktif olduğunu bilmez.
