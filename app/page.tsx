import { Suspense } from "react";
import { CatalogSections } from "@/components/home/catalog";
import { Hero } from "@/components/home/hero";
import { AboutSection, ContactSection, FaqSection, FeaturesSection, StepsSection } from "@/components/home/info-sections";
import { PromoCards } from "@/components/home/promo-cards";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCatalog } from "@/lib/catalog";

export default async function HomePage() {
  const { categories, courses, studentCount } = await getCatalog();

  return (
    <>
      <SiteHeader categories={categories} courses={courses} />
      <main>
        <Hero studentCount={studentCount} />
        {/* Tanlangan yo'nalish URL (?cat=...) dan o'qiladi, shuning uchun Suspense kerak */}
        <Suspense fallback={<div className="h-[900px]" />}>
          {/* Tartib rasmdagidek: yo'nalishlar -> 2 ta karta -> kurslar */}
          <CatalogSections categories={categories} courses={courses} promo={<PromoCards />} />
        </Suspense>
        <AboutSection />
        <StepsSection />
        <FeaturesSection />
        <FaqSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
