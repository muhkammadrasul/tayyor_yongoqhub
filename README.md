# Yong‘oq Hub

Zamonaviy IT kasblari va dasturlashni o‘zbek tilida, interaktiv usulda o‘rgatadigan bepul ta’lim platformasi.

**Texnologiyalar:** Next.js (App Router, TypeScript), Tailwind CSS, Supabase (PostgreSQL, Auth, Storage), Piston API (C++).

## Tez boshlash

```bash
npm install
copy .env.example .env.local
npm run dev
```

So‘ng <http://localhost:3000> ni oching. To‘liq sozlash (Supabase, Google OAuth, admin hisobi): [`docs/SETUP.md`](docs/SETUP.md).

## Holat

| Bosqich | Holat |
|---|---|
| Poydevor: loyiha, dizayn tizimi, bosh sahifa | Tayyor |
| Ma’lumotlar bazasi sxemasi | Tayyor (Supabase'ga ishga tushirilgan va tekshirilgan) |
| Kirish (email va profil tayyor, Google hali sozlanmagan) | Tayyor va sinalgan |
| Admin panel, 1-qism: yo‘nalish, kurs (muqova), modul, dars (YouTube, nazariya), tartiblash, nashr | Tayyor va sinalgan (`/admin-panel`) |
| Kurs va dars sahifalari (talabalar uchun): kurs dasturi, video, nazariya, «Videoni ko‘rdim» | Tayyor va sinalgan |
| Mashqlar: «bo‘sh joyni to‘ldirish» (admin yaratadi, talaba topshiradi, serverda tekshiriladi, 70% o‘tish chegarasi) | Tayyor va sinalgan |
| Mashqlar: test (ABCD): admin yaratadi (bittalab yoki matndan), talaba «Tekshirish» bilan topshiradi, to‘g‘ri variant yashil | Tayyor va sinalgan |
| Mashqlar: C++ topshiriqlari (Piston) va xatolarni o‘zbekchaga o‘girish | Navbatda |
| MP4, PDF, CPP yuklash; talabalar va statistika (admin) | Navbatda |
| AI yordamchi | Navbatda |

## Muallif

Muallif: Botiroff · Aloqa: +998 50 500 44 25
