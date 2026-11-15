export type Category = {
  id: string;
  slug: string;
  title: string;
  /** lucide-react ikonka nomi (kebab-case), masalan "code-xml" */
  icon: string;
};

export type CourseSummary = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  categorySlug: string | null;
  coverUrl: string | null;
  moduleCount: number;
  lessonCount: number;
};

export type Catalog = {
  categories: Category[];
  courses: CourseSummary[];
  /** Ro'yxatdan o'tgan talabalar soni (bosh sahifadagi karta uchun) */
  studentCount: number;
};
