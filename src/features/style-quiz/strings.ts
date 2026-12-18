// Every string the quiz shows. The Arabic object must have the same shape.
const en = {
  label: 'Style quiz',
  title: 'Which style suits your home?',
  intro: 'Six quick choices between two ideas. At the end you get a style and projects we have built in that palette.',
  count: 'Question {n} of {total}',
  back: 'Back',
  restart: 'Start again',
  yourStyle: 'Your style',
  matches: 'Projects in this style',
  noMatch: 'See all projects',
  note: 'A starting point only. We look at your space, light and budget on a site visit before we suggest anything.',
  demo: 'Demo: your answers stay in your browser and are not sent.',
  open: 'Take the style quiz',
  questions: [
    { q: 'Which floor would you rather walk on?', a: 'Warm timber and natural stone', b: 'Polished concrete and dark steel' },
    { q: 'Which walls do you want?', a: 'Soft white or pale sand', b: 'One deep colour, like navy or charcoal' },
    { q: 'How should the living space work?', a: 'Open, one room for cooking and talking', b: 'Separate rooms with doors' },
    { q: 'Which light do you like in the evening?', a: 'Warm lamps and brass fittings', b: 'Clean ceiling lines and black fittings' },
    { q: 'Which kitchen would you rather cook in?', a: 'Panelled doors with a marble top', b: 'Plain doors with no handles and a quartz top' },
    { q: 'Which bathroom sounds better?', a: 'Soft textures and a rounded bath', b: 'Large plain tiles and a walk-in shower' },
  ],
  styles: {
    warm: {
      name: 'Warm modern',
      text: 'Timber, warm white and brass. Soft light and natural materials that make a home feel lived in.',
    },
    calm: {
      name: 'Calm minimal',
      text: 'Clean lines, pale colours and few objects on show. Quiet rooms that stay easy to keep.',
    },
    classic: {
      name: 'Amman stone',
      text: 'Stone, arches and patterned tile, with proportions that suit traditional houses.',
    },
    bold: {
      name: 'Bold contemporary',
      text: 'Dark colour, strong edges and black metal. A confident look that works best in a few well-chosen places.',
    },
  },
};

const ar: typeof en = {
  label: 'اختبار الأسلوب',
  title: 'أي أسلوب يناسب بيتك؟',
  intro: 'ست اختيارات سريعة بين فكرتين. في النهاية تحصل على أسلوب ومشاريع نفّذناها بهذه الألوان.',
  count: 'السؤال {n} من {total}',
  back: 'السابق',
  restart: 'ابدأ من جديد',
  yourStyle: 'أسلوبك',
  matches: 'مشاريع بهذا الأسلوب',
  noMatch: 'اعرض كل المشاريع',
  note: 'هذه بداية فقط. ننظر إلى مساحتك وإضاءتك وميزانيتك في زيارة الموقع قبل أن نقترح أي شيء.',
  demo: 'نسخة تجريبية: تبقى إجاباتك في متصفحك ولا تُرسل.',
  open: 'جرّب اختبار الأسلوب',
  questions: [
    { q: 'أي أرضية تفضّل أن تمشي عليها؟', a: 'خشب دافئ وحجر طبيعي', b: 'خرسانة مصقولة وفولاذ داكن' },
    { q: 'أي جدران تريد؟', a: 'أبيض ناعم أو رملي فاتح', b: 'لون واحد عميق، مثل الكحلي أو الفحمي' },
    { q: 'كيف تريد أن تعمل غرفة المعيشة؟', a: 'مفتوحة، غرفة واحدة للطبخ والجلسة', b: 'غرف منفصلة بأبواب' },
    { q: 'أي إضاءة تحبها في المساء؟', a: 'مصابيح دافئة وتركيبات نحاسية', b: 'خطوط سقف نظيفة وتركيبات سوداء' },
    { q: 'أي مطبخ تفضّل أن تطبخ فيه؟', a: 'أبواب بألواح خشبية وسطح من الرخام', b: 'أبواب بسيطة بلا مقابض وسطح من الكوارتز' },
    { q: 'أي حمّام يبدو أفضل لك؟', a: 'ملمس ناعم وحوض مستدير', b: 'بلاط كبير بسيط ودش بلا حاجز' },
  ],
  styles: {
    warm: {
      name: 'دفء عصري',
      text: 'خشب وأبيض دافئ ونحاس. ضوء ناعم ومواد طبيعية تجعل البيت مألوفاً ومريحاً.',
    },
    calm: {
      name: 'هدوء بسيط',
      text: 'خطوط نظيفة وألوان فاتحة وقطع قليلة ظاهرة. غرف هادئة وسهلة في الحفاظ عليها.',
    },
    classic: {
      name: 'حجر عمّاني',
      text: 'حجر وأقواس وبلاط بنقوش، بنسب تناسب البيوت التقليدية.',
    },
    bold: {
      name: 'جريء معاصر',
      text: 'لون داكن وحواف قوية ومعادن سوداء. مظهر واثق يناسب أماكن قليلة مختارة بعناية.',
    },
  },
};

export { en, ar };
