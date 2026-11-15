/**
 * FAQAT dizaynni ko'rish uchun namuna ma'lumotlar.
 * .env.local da DEMO_SAMPLE_DATA=1 bo'lgandagina ishlatiladi.
 * Haqiqiy kurslarni administrator admin panel orqali qo'shadi.
 */
import type { Catalog } from "./types";

const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&q=75`;

export const sampleCatalog: Catalog = {
  studentCount: 248,
  categories: [
    { id: "c1", slug: "dasturlash", title: "Dasturlash", icon: "code-xml" },
    { id: "c2", slug: "algoritmlar", title: "Algoritmlar", icon: "git-branch" },
    { id: "c3", slug: "veb", title: "Veb-dasturlash", icon: "globe" },
    { id: "c4", slug: "bazalar", title: "Ma’lumotlar bazasi", icon: "database" },
    { id: "c5", slug: "savodxonlik", title: "Kompyuter savodxonligi", icon: "monitor" },
    { id: "c6", slug: "xavfsizlik", title: "Kiberxavfsizlik", icon: "shield-check" },
    { id: "c7", slug: "ai", title: "Sun’iy intellekt", icon: "bot" },
    { id: "c8", slug: "mobil", title: "Mobil ilovalar", icon: "smartphone" },
  ],
  courses: [
    { id: "k1", slug: "cpp-asoslari", title: "C++ dasturlash asoslari", description: null, categorySlug: "dasturlash", coverUrl: photo("photo-1555066931-4365d14bab8c"), moduleCount: 3, lessonCount: 9 },
    { id: "k2", slug: "algoritmlar-va-mantiq", title: "Algoritmlar va mantiq", description: null, categorySlug: "algoritmlar", coverUrl: photo("photo-1531403009284-440f080d1e12"), moduleCount: 2, lessonCount: 5 },
    { id: "k3", slug: "html-css", title: "Veb-dasturlash: HTML va CSS", description: null, categorySlug: "veb", coverUrl: photo("photo-1547658719-da2b51169166"), moduleCount: 2, lessonCount: 5 },
    { id: "k4", slug: "sql", title: "Ma’lumotlar bazasi va SQL", description: null, categorySlug: "bazalar", coverUrl: photo("photo-1558494949-ef010cbdcc31"), moduleCount: 2, lessonCount: 4 },
    { id: "k5", slug: "kompyuter-savodxonligi", title: "Kompyuter savodxonligi", description: null, categorySlug: "savodxonlik", coverUrl: photo("photo-1587831990711-23ca6441447b"), moduleCount: 2, lessonCount: 4 },
    { id: "k6", slug: "kiberxavfsizlik", title: "Kiberxavfsizlik asoslari", description: null, categorySlug: "xavfsizlik", coverUrl: photo("photo-1550751827-4bd374c3f58b"), moduleCount: 1, lessonCount: 3 },
    { id: "k7", slug: "sun-iy-intellekt", title: "Sun’iy intellektga kirish", description: null, categorySlug: "ai", coverUrl: photo("photo-1677442136019-21780ecad995"), moduleCount: 1, lessonCount: 3 },
    { id: "k8", slug: "mobil-ilovalar", title: "Mobil ilovalar yaratish asoslari", description: null, categorySlug: "mobil", coverUrl: photo("photo-1512941937669-90a1b58e7e9c"), moduleCount: 1, lessonCount: 3 },
  ],
};
