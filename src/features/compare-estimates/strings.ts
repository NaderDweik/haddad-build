// Every string the comparison shows. The Arabic object must have the same shape.
const en = {
  title: 'Compare saved estimates',
  intro: 'Pick two or three estimates you saved to see them side by side. Rows that differ are marked.',
  pickLabel: 'Estimates to compare',
  fewer: 'Save at least two estimates above to compare them.',
  pickOne: 'Choose one more estimate to compare.',
  full: 'You can compare up to three estimates. Untick one to swap it.',
  column: 'Estimate {n}',
  caption: 'Saved estimates side by side',
  rows: {
    type: 'Type',
    area: 'Area',
    finish: 'Finish',
    extras: 'Extras',
    base: 'Base works',
    supervision: 'Supervision',
    total: 'Total',
    range: 'Price range',
    weeks: 'Duration',
  },
  noExtras: 'None',
  differs: 'Differs',
  summary: {
    higher: '{name} is {amount} {cur} ({pct}%) more than {ref} in total.',
    lower: '{name} is {amount} {cur} ({pct}%) less than {ref} in total.',
    same: '{name} has the same total as {ref}.',
  },
  demo: 'Demo: saved estimates are read from this browser only.',
};

const ar: typeof en = {
  title: 'مقارنة التقديرات المحفوظة',
  intro: 'اختر تقديرين أو ثلاثة حفظتها لترى كل منها بجانب الآخر. الصفوف المختلفة معلّمة.',
  pickLabel: 'التقديرات للمقارنة',
  fewer: 'احفظ تقديرين على الأقل في القائمة أعلاه لتقارنهما.',
  pickOne: 'اختر تقديراً آخر للمقارنة.',
  full: 'يمكنك مقارنة ثلاثة تقديرات كحد أقصى. ألغِ اختيار واحد لتستبدله.',
  column: 'التقدير {n}',
  caption: 'التقديرات المحفوظة جنباً إلى جنب',
  rows: {
    type: 'النوع',
    area: 'المساحة',
    finish: 'مستوى التشطيب',
    extras: 'الإضافات',
    base: 'أعمال البناء',
    supervision: 'الإشراف',
    total: 'المجموع',
    range: 'نطاق السعر',
    weeks: 'المدة',
  },
  noExtras: 'لا شيء',
  differs: 'مختلف',
  summary: {
    higher: '{name} أعلى من {ref} في المجموع بمقدار {amount} {cur} ({pct}%).',
    lower: '{name} أقل من {ref} في المجموع بمقدار {amount} {cur} ({pct}%).',
    same: 'مجموع {name} هو نفسه مجموع {ref}.',
  },
  demo: 'نسخة تجريبية: تُقرأ التقديرات المحفوظة من هذا المتصفح فقط.',
};

export { en, ar };
