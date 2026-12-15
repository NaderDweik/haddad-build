// Links in the tools row of the footer. Each tool adds one line.
export interface ToolLink { hash: string; en: string; ar: string }

export const toolLinks: ToolLink[] = [
  { hash: '#/comfort', en: 'Comfort settings', ar: 'إعدادات الراحة' },
  { hash: '#/offline', en: 'Use offline', ar: 'الاستخدام دون إنترنت' },
  { hash: '#/privacy', en: 'Your data', ar: 'بياناتك' },
  { hash: '#/payments', en: 'Payment schedule', ar: 'جدول الدفعات' },
  { hash: '#/warranty', en: 'Warranty', ar: 'الضمان' },
  { hash: '#/share', en: 'Share an estimate', ar: 'مشاركة تقدير' },
  { hash: '#/sessions', en: 'Site sessions', ar: 'جلسات الموقع' },
  { hash: '#/manage', en: 'My session booking', ar: 'حجز الجلسة' },
  { hash: '#/desk', en: 'Team sign-in', ar: 'دخول الفريق' },
];
