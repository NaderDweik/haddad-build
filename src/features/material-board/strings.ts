// Every string the material board shows. The Arabic object must have the same shape.
const en = {
  label: 'Materials',
  title: 'Material mood board',
  intro: 'Choose a floor, a wall, a counter and a metal finish. See them together, then save the board on this device.',
  cats: {
    floor: { name: 'Floor', hint: 'Where people walk every day' },
    wall: { name: 'Walls', hint: 'Paint, plaster or tile' },
    counter: { name: 'Counter', hint: 'Kitchen or bathroom top' },
    metal: { name: 'Metal', hint: 'Taps, handles and fittings' },
  },
  options: {
    floor: {
      'oak-porcelain': { name: 'Oak-effect porcelain', text: 'Warm wood look. Hard-wearing and easy to clean.' },
      limestone: { name: 'Light limestone', text: 'Calm and light. Needs sealing to resist stains.' },
      cement: { name: 'Matte cement tile', text: 'Simple, modern look. Suits hallways and kitchens.' },
      slate: { name: 'Dark slate', text: 'Strong dark colour. Shows dust more than light tones.' },
    },
    wall: {
      'warm-white': { name: 'Warm white paint', text: 'Soft and bright. Keeps small rooms feeling open.' },
      'sand-plaster': { name: 'Sand plaster', text: 'Natural texture. Works well with timber and stone.' },
      olive: { name: 'Olive paint', text: 'Calm green with some warmth. Good for living rooms and bedrooms.' },
      charcoal: { name: 'Charcoal paint', text: 'Deep and bold. Best on a single accent wall.' },
    },
    counter: {
      'white-quartz': { name: 'White quartz', text: 'Even colour, low maintenance, few seams.' },
      'grey-granite': { name: 'Honed grey granite', text: 'Natural stone with a soft, matte finish.' },
      'oak-block': { name: 'Oak butcher block', text: 'Warm and natural. Needs oiling from time to time.' },
      basalt: { name: 'Black basalt', text: 'Dark and dense. Hides everyday marks well.' },
    },
    metal: {
      'brushed-brass': { name: 'Brushed brass', text: 'Warm gold tone. Softens in colour slightly over the years.' },
      'matt-black': { name: 'Matt black', text: 'Strong contrast on white walls and light counters.' },
      'brushed-steel': { name: 'Brushed steel', text: 'Cool and neutral. Goes with almost any palette.' },
      chrome: { name: 'Polished chrome', text: 'Bright and classic. Shows water marks, so wipe it dry.' },
    },
  },
  board: {
    title: 'Your board',
    note: 'Screen colours are only close. Ask for real samples and look at them in daylight.',
    save: 'Save board',
    clear: 'Clear saved board',
    saved: 'Board saved on this device.',
    unsaved: 'Changes are not saved yet.',
    restored: 'Showing the board you saved on this device.',
    cleared: 'Saved board cleared.',
    failed: 'This browser cannot save boards. The board still works for this visit.',
  },
  open: 'Build a material board',
  demo: 'Demo: boards stay on this device and are never sent anywhere.',
};

const ar: typeof en = {
  label: 'المواد',
  title: 'لوحة مواد التشطيب',
  intro: 'اختر أرضية وجداراً وسطح مطبخ ولوناً للمعادن. شاهدها معاً، ثم احفظ اللوحة على هذا الجهاز.',
  cats: {
    floor: { name: 'الأرضية', hint: 'المكان الذي تمشي عليه يومياً' },
    wall: { name: 'الجدران', hint: 'دهان أو لياسة أو بلاط' },
    counter: { name: 'سطح المطبخ', hint: 'للمطبخ أو الحمّام' },
    metal: { name: 'المعادن', hint: 'الحنفيات والمقابض والتركيبات' },
  },
  options: {
    floor: {
      'oak-porcelain': { name: 'بورسلان بمظهر خشب البلوط', text: 'دافئ بمظهر الخشب، متين وسهل التنظيف.' },
      limestone: { name: 'حجر كلسي فاتح', text: 'هادئ وفاتح، ويحتاج إلى حماية من البقع.' },
      cement: { name: 'بلاط أسمنتي مطفأ', text: 'شكل بسيط وعصري، يناسب الممرات والمطابخ.' },
      slate: { name: 'أردواز داكن', text: 'لون داكن قوي، ويظهر الغبار أكثر من الألوان الفاتحة.' },
    },
    wall: {
      'warm-white': { name: 'دهان أبيض دافئ', text: 'ناعم ومضيء، يجعل الغرف الصغيرة أرحب.' },
      'sand-plaster': { name: 'لياسة رملية', text: 'ملمس طبيعي، وتتناسب جيداً مع الخشب والحجر.' },
      olive: { name: 'دهان زيتوني فاتح', text: 'أخضر هادئ فيه دفء، مناسب لغرف المعيشة والنوم.' },
      charcoal: { name: 'دهان فحمي', text: 'عميق وجريء، والأفضل أن يكون على جدار واحد.' },
    },
    counter: {
      'white-quartz': { name: 'كوارتز أبيض', text: 'لون موحّد، قليل الصيانة، وفواصل قليلة.' },
      'grey-granite': { name: 'جرانيت رمادي بسطح مطفأ', text: 'حجر طبيعي بسطح ناعم غير لامع.' },
      'oak-block': { name: 'خشب بلوط للتقطيع', text: 'دافئ وطبيعي، ويحتاج إلى زيت بين وقت وآخر.' },
      basalt: { name: 'بازلت أسود', text: 'كثيف وداكن، ويخفي الآثار اليومية جيداً.' },
    },
    metal: {
      'brushed-brass': { name: 'نحاس مصقول بالفرشاة', text: 'لون ذهبي دافئ، يبهت قليلاً مع السنين.' },
      'matt-black': { name: 'أسود مطفأ', text: 'تباين قوي على الجدران البيضاء والأسطح الفاتحة.' },
      'brushed-steel': { name: 'فولاذ مصقول بالفرشاة', text: 'بارد ومحايد، يتناسب مع أغلب الألوان.' },
      chrome: { name: 'كروم لامع', text: 'لامع وكلاسيكي، يظهر فيه أثر الماء، فامسحه بعد الاستعمال.' },
    },
  },
  board: {
    title: 'لوحتك',
    note: 'ألوان الشاشة قريبة فقط. اطلب عيّنات حقيقية وانظر إليها في ضوء النهار.',
    save: 'حفظ اللوحة',
    clear: 'حذف اللوحة المحفوظة',
    saved: 'تم حفظ اللوحة على هذا الجهاز.',
    unsaved: 'التغييرات لم تُحفظ بعد.',
    restored: 'تعرض الآن اللوحة التي حفظتها على هذا الجهاز.',
    cleared: 'تم حذف اللوحة المحفوظة.',
    failed: 'المتصفح لا يستطيع حفظ اللوحات. ما زالت اللوحة تعمل خلال هذه الزيارة.',
  },
  open: 'ابنِ لوحة مواد',
  demo: 'نسخة تجريبية: تبقى اللوحات على هذا الجهاز ولا تُرسل إلى أي مكان.',
};

export { en, ar };
