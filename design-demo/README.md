# Yong‘oq Hub — dizayn demosi

Bu papkada platformaning **dizaynini ko‘rsatish uchun** HTML, CSS va JS'da yozilgan demo sayt bor. Haqiqiy platforma keyinroq Next.js + Supabase'da quriladi.

## Qanday ochish kerak
`index.html` faylini ikki marta bosing — sayt brauzerda ochiladi. Shriftlar va ikonkalar internetdan yuklanadi.

## Dizayn (v2)
Rasm namunasi asosida: sariq + to‘q ko‘k ranglar, Outfit shrifti, qorong‘i (boshlang‘ich) va yorug‘ rejim. Ranglar `assets/css/theme.css` faylida, asosiy komponentlar `style.css` da. Header va footer barcha sahifada `assets/js/app.js` orqali chiziladi. Suratlar internetdan (Unsplash, bepul litsenziya) yuklanadi.

## Sahifalar
| Fayl | Nima bor |
|---|---|
| `index.html` | Bosh sahifa: hero, kurslar katalogi, biz haqimizda, qanday ishlaydi, afzalliklar, FAQ, aloqa |
| `kurs.html` | Kurs sahifasi va kurs dasturi (modullar, darslar) |
| `dars.html` | Dars: video, nazariya, fayllar, ABCD test, bo‘sh joy, C++ muharriri, AI izohi, «Dars ko‘rildi» |
| `profil.html` | Talaba profili: statistika, progress, faollik, ochiq/yopiq profil, tahrirlash |
| `admin.html` | Admin panel: analitika, kurslar quruvchisi (sudrab tartiblash), dars muharriri, mashqlar, talabalar |

## Demo haqida muhim
- Kirish (Google ham, email ham) — **namuna**. Ma’lumotlar faqat shu brauzerda saqlanadi.
- C++ kodi haqiqatda kompilyatsiya qilinmaydi — demo oddiy xatolarni (`;`, qo‘shtirnoq, `cout`) aniqlab ko‘rsatadi. Haqiqiy versiyada Piston API ishlatiladi.
- AI tushuntirishlari tayyor namuna matnlar.
- Kurslar, talabalar va statistika raqamlari — namuna.
- Admin panel himoyalanmagan — haqiqiy versiyada faqat administrator kira oladi.

Demo ma’lumotlarni tozalash: brauzerda F12 → Application → Local Storage → tozalash.
