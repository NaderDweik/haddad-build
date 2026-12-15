import type { DemoMeta } from '../types';

export const meta: DemoMeta = {
  slug: 'haddad-build',
  domain: 'haddadbuild.jo',
  name: { en: 'Haddad Build', ar: 'حداد للمقاولات' },
  type: { en: 'Renovation & fit-out contractor', ar: 'مقاولات ترميم وتشطيب' },
  tagline: {
    en: 'Kitchens, bathrooms and whole homes, measured twice and built once — since 1998.',
    ar: 'مطابخ وحمّامات وبيوت كاملة، نقيس مرّتين ونبني مرّة واحدة — منذ ١٩٩٨.',
  },
  brief: {
    en: 'A trusted family contractor that won most of its work by word of mouth, but lost online leads to cheaper competitors because people could not tell what a job would cost or see the quality of past work.',
    ar: 'مقاول عائلي موثوق يأتيه معظم عمله بالتوصية، لكنه كان يخسر الزبائن على الإنترنت لصالح منافسين أرخص لأن الناس لا يعرفون كم ستكلّف الشغلة ولا يرون جودة الأعمال السابقة.',
  },
  solution: {
    en: 'An architectural, blueprint-styled site with an instant quote estimator that gives an honest price range in seconds, and a before/after project gallery that shows the craft.',
    ar: 'موقع بطابع المخططات الهندسية، فيه حاسبة تسعير فورية تعطي نطاق سعر صادق خلال ثوانٍ، ومعرض مشاريع بمقارنة قبل وبعد يُظهر جودة التنفيذ.',
  },
  features: {
    en: [
      'Instant quote estimator with live JOD range',
      'Before / after comparison slider on every project',
      'Filterable project gallery by category',
      'Site-visit request with a formatted summary',
      'Blueprint drawings that animate in',
      'Full Arabic RTL version',
      'Saved estimates with load, print and remove',
      'Site photo attachments with previews',
      'Material mood board, saved on this device',
      'Renovation timeline, week by week',
      'Paint and tile calculator with waste',
      'Blueprint dark theme, follows the device',
      'Style quiz that matches you to projects',
      'Compare saved estimates side by side',
    ],
    ar: [
      'حاسبة تسعير فورية بنطاق سعر مباشر بالدينار',
      'مقارنة قبل وبعد بالسحب في كل مشروع',
      'معرض مشاريع مع تصفية حسب الفئة',
      'طلب زيارة موقع مع ملخص منسّق',
      'مخططات هندسية تُرسم أمامك',
      'نسخة عربية كاملة من اليمين لليسار',
      'تقديرات محفوظة مع تحميل وطباعة وحذف',
      'مرفقات صور للموقع مع معاينة',
      'لوحة مواد تُحفظ على هذا الجهاز',
      'جدول زمني للترميم أسبوعاً بأسبوع',
      'حاسبة للدهان والبلاط مع الهدر',
      'مظهر داكن بطابع المخطط يتبع الجهاز',
      'اختبار أسلوب يقترح مشاريع مناسبة',
      'مقارنة التقديرات المحفوظة جنباً إلى جنب',
    ],
  },
  views: ['', 'projects', 'services', 'quote', 'materials', 'timeline', 'calculator', 'style'],
  pages: {
    en: ['Home', 'Projects', 'Services', 'Get a quote', 'Material board', 'Timeline', 'Calculator', 'Style quiz'],
    ar: ['الرئيسية', 'المشاريع', 'الخدمات', 'احسب السعر', 'لوحة المواد', 'الجدول الزمني', 'الحاسبة', 'اختبار الأسلوب'],
  },
  palette: [
    { name: { en: 'Site ink', ar: 'حبر الموقع' }, hex: '#13233a' },
    { name: { en: 'Caution yellow', ar: 'أصفر التحذير' }, hex: '#f5b700' },
    { name: { en: 'Concrete', ar: 'خرسانة' }, hex: '#e6e5e1' },
    { name: { en: 'Blueprint', ar: 'أزرق المخطط' }, hex: '#2b5ea7' },
    { name: { en: 'Drafting paper', ar: 'ورق الرسم' }, hex: '#f7f6f2' },
  ],
  fonts: [
    { role: { en: 'Headings & body', ar: 'العناوين والنصوص' }, family: 'Space Grotesk' },
    { role: { en: 'Labels & dimensions', ar: 'التسميات والقياسات' }, family: 'JetBrains Mono' },
    { role: { en: 'Arabic', ar: 'العربية' }, family: 'IBM Plex Sans Arabic' },
  ],
  fontsUrl:
    'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap',
  themeColor: '#e6e5e1',
};
