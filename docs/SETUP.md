# Yong‘oq Hub — sozlash qo‘llanmasi

Bu qo‘llanma loyihani kompyuteringizda ishga tushirish va Supabase'ni ulash uchun. Hozirgi bosqichda **loyiha poydevori, bosh sahifa va ma’lumotlar bazasi sxemasi** tayyor. Kirish (autentifikatsiya), kurslar, mashqlar va admin panel keyingi bosqichlarda quriladi — shunda ularni ulash uchun 3–7-qadamlar kerak bo‘ladi.

---

## 1. Loyihani ishga tushirish (lokal)

Kerak: **Node.js 20 yoki yangiroq** (hozir 26 o‘rnatilgan).

```bash
npm install
```

`.env.example` faylidan nusxa oling:

```bash
copy .env.example .env.local
```

Dizaynni namuna kurslar bilan ko‘rish uchun `.env.local` ichida shuni qoldiring:

```
DEMO_SAMPLE_DATA=1
```

Haqiqiy kurslar qo‘shilgach, uni `0` qiling (yoki o‘chiring).

```bash
npm run dev
```

Brauzerda: <http://localhost:3000>

Foydali buyruqlar: `npm run lint` (kod tekshiruvi), `npm run build` (production yig‘ish).

---

## 2. Papkalar tuzilmasi

| Papka | Nima uchun |
|---|---|
| `app/` | Sahifalar va (keyinroq) server API yo‘llari |
| `components/` | Header, footer, kurs kartasi va boshqa qismlar |
| `lib/` | Yordamchi funksiyalar, ma’lumot turlari |
| `supabase/migrations/` | Ma’lumotlar bazasi sxemasi (SQL) |
| `docs/` | Qo‘llanmalar |
| `design-demo/` | Eski HTML/CSS/JS dizayn namunasi (faqat ko‘rish uchun, ishlamaydi) |

---

## 3. Supabase loyihasini yaratish

1. <https://supabase.com> ga kiring va hisob oching (Google yoki email bilan).
2. **New project** bosing. Nom: `yongoq-hub`. Ma’lumotlar bazasi paroli uchun **kuchli parol** o‘ylab toping va uni xavfsiz joyda saqlang (kodga yozilmaydi).
3. Region sifatida o‘zingizga yaqinini tanlang (masalan, Frankfurt).
4. Loyiha tayyor bo‘lguncha 1–2 daqiqa kuting.

## 4. Ma’lumotlar bazasini yaratish (migratsiya)

1. Supabase'da chap menyudan **SQL Editor** → **New query**.
2. [`supabase/migrations/20261112000000_initial_schema.sql`](../supabase/migrations/20261112000000_initial_schema.sql) faylini ochib, **to‘liq nusxalab** tahrirlagichga qo‘ying.
3. **Run** bosing. «Success» chiqishi kerak.
4. **Table Editor** da `users`, `courses`, `modules`, `lessons`, `exercises` va boshqa jadvallar paydo bo‘lganini tekshiring.

> Xato chiqsa, xato matnini menga yuboring — tuzatib beraman. Faylni ikki marta ishga tushirmang (jadvallar allaqachon bo‘ladi).

## 5. Kalitlarni `.env.local` ga yozish

Supabase'da **Project Settings → API** bo‘limida:

| Supabase'dagi nom | `.env.local` dagi nom | Maxfiylik |
|---|---|---|
| Project URL | `NEXT_PUBLIC_SUPABASE_URL` | ochiq |
| `anon` / publishable key | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ochiq |
| `service_role` / secret key | `SUPABASE_SERVICE_ROLE_KEY` | **MAXFIY** |

**`service_role` kalitini hech kimga bermang, GitHub'ga yuklamang va chatga yozmang.** U butun bazaga to‘liq ruxsat beradi. Faqat serverda ishlatiladi. `.env.local` fayli `.gitignore` orqali himoyalangan.

## 6. Kirish usullarini sozlash

Kod tayyor (`/kirish`, `/royxatdan-otish`, `/auth/callback`, `/profil`). Supabase tomonida quyidagilar sozlanadi.

**Qaytish manzillari (MAJBURIY):** Supabase → **Authentication → URL Configuration**:
- **Site URL:** `http://localhost:3000` (productionda: `https://yongoqhub.uz`)
- **Redirect URLs → Add URL:** `http://localhost:3000/**` (productionda: `https://yongoqhub.uz/**`)

Oxiridagi `/**` kerak: kirishdan keyin qaytish manzili `?next=...` qismini o‘z ichiga oladi.

**Email/parol:** Supabase → **Authentication → Providers → Email** yoqilgan bo‘lsin. **Confirm email** yoqilgan bo‘lsin (hisobni boshqa birov egallab olishining oldini oladi). Parol uchun **Authentication → Sign In / Providers → Email** dagi minimal uzunlikni **8** qiling (kod ham 8 ta belgi, harf va raqam talab qiladi).

**Tasdiqlash xatlari haqida:** Supabase'ning o‘rnatilgan pochta xizmati bepul tarifda **juda kam xat** yuboradi (soatiga bir necha dona). Ko‘p foydalanuvchi ro‘yxatdan o‘tadigan paytda xatlar kelmay qolishi mumkin. Productionda o‘zingizning SMTP xizmatingizni ulash tavsiya etiladi (**Authentication → Emails → SMTP Settings**).

**Hisoblarni birlashtirish:** bir xil tasdiqlangan email bilan Google va parol orqali kirsa, Supabase ularni bitta foydalanuvchiga bog‘laydi. Bazadagi `users` jadvali `auth.users` ga bog‘langani uchun dublikat yozuv bo‘lmaydi.

**Google OAuth:**
1. <https://console.cloud.google.com> → yangi loyiha → **APIs & Services → Credentials → Create credentials → OAuth client ID** (turi: Web application).
2. **Authorized redirect URIs** ga Supabase bergan manzilni qo‘ying. U Supabase'da **Authentication → Providers → Google** sahifasida ko‘rsatiladi: `https://<loyiha-id>.supabase.co/auth/v1/callback`.
3. Google bergan **Client ID** va **Client secret** ni Supabase'dagi Google provayderiga kiriting va yoqing.

Google yoqilmaguncha sayt «Google orqali kirish hali yoqilmagan» deb xabar beradi, email bilan kirish esa ishlayveradi.

## 7. Birinchi administrator hisobi

Administrator **bitta** — siz. Ommaviy admin ro‘yxatdan o‘tish yo‘q, login va parol kodda yozilmaydi.

1. Avval oddiy hisob yarating: Supabase → **Authentication → Users → Add user → Create new user**. O‘zingizning emailingiz va **kuchli parol** kiriting, **Auto Confirm User** belgilang.
2. **SQL Editor** da quyidagini ishga tushiring (emailni o‘zingiznikiga almashtiring):

```sql
update public.users set role = 'admin' where email = 'SIZNING_EMAILINGIZ@example.com';
```

3. Tekshiring: `select email, role from public.users;` — sizning qatoringizda `admin` bo‘lishi kerak.

Rolni faqat shu yo‘l bilan (SQL Editor orqali) berish mumkin. Oddiy foydalanuvchi o‘z rolini o‘zgartira olmaydi — buni baza o‘zi bloklaydi.

## 8. Fayl omborlari va hajm chegaralari

Migratsiya 3 ta ombor yaratadi:

| Ombor | Nima uchun | Chegara |
|---|---|---|
| `course-covers` | Kurs muqova rasmlari | 5 MB |
| `lesson-videos` | MP4 videolar | **50 MB** |
| `lesson-files` | PDF va CPP fayllar | 20 MB |

**Muhim:** Supabase **bepul** tarifida har bir fayl uchun umumiy chegara **50 MB**. Topshiriqda katta MP4 yuklash nazarda tutilgan — undan katta videolar uchun:
- yoki Supabase'ning pulli tarifiga o‘tish (**Storage → Settings → Global file size limit** ni oshirish va `lesson-videos` chegarasini ham oshirish);
- yoki katta videolarni YouTube orqali joylash (platforma buni to‘liq qo‘llab-quvvatlaydi).

## 9. C++ ishga tushirish (Piston API)

`.env.example` da tayyor: `PISTON_API_URL=https://emkc.org/api/v2/piston/execute`, til `cpp`, versiya `10.2.0`. Kod brauzerdan emas, **server orqali** yuboriladi. Bu qism mashqlar bosqichida ulanadi.

## 10. AI yordamchi

AI provayderi hali tanlanmagan. Tanlangach, kalit **faqat** `.env.local` dagi `AI_API_KEY` ga yoziladi va server orqali ishlatiladi — brauzerga chiqmaydi.

## 11. Productionga chiqarish (keyinroq)

- Hosting: Vercel yoki boshqa mos muhit.
- Domen: `yongoqhub.uz` (vaqtincha nom).
- Productionda alohida `.env` qiymatlari kiritiladi: `NEXT_PUBLIC_SITE_URL=https://yongoqhub.uz`, `DEMO_SAMPLE_DATA=0`.
- Supabase'da Site URL va Redirect URLs, Google OAuth'da redirect manzillarni production manzillariga moslang.

## 12. Xavfsizlik qisqacha

- Barcha jadvallarda **RLS** yoqilgan. Mehmonlar faqat **nashr qilingan** kontentni ko‘radi.
- **To‘g‘ri javoblar** (`correct_answer`, `expected_output`) ustun darajasida yopilgan: brauzer ularni o‘qiy olmaydi, tekshiruv serverda bajariladi.
- **Progress va urinishlarni** faqat server (service_role) yozadi — talaba o‘ziga «dars ko‘rildi» yozib qo‘ya olmaydi.
- `exercises` jadvalidan ma’lumot olishda `select *` emas, **ustunlarni aniq yozish** kerak (aks holda ruxsat xatosi chiqadi).
- Admin sahifalari va amallari serverda tekshiriladi, shunchaki havolani yashirish yetarli emas.
