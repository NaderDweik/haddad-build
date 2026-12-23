// Every string the glossary shows. The Arabic object must have the same shape.
import type { TermId } from './logic';

type Term = { name: string; def: string };
type Terms = Record<TermId, Term>;

const en = {
  label: 'Building words',
  title: 'Building words, explained',
  intro: 'Plain explanations of words you will hear on site, in English and Arabic. Search by either language.',
  search: {
    label: 'Search words',
    placeholder: 'Type a word in English or Arabic',
    count: '{n} of {total} words shown',
    none: 'No word matches. Try a shorter word, or check the spelling.',
    clear: 'Clear search',
  },
  see: 'See the {page}',
  pages: { permits: 'permit guide', calculator: 'paint and tile calculator' },
  note: 'These are general explanations, not advice for your job. For wiring, structure or water, ask a licensed professional before you act.',
  open: 'Look up a building word',
  footer: 'Building words',
  terms: {
    architrave: { name: 'Architrave', def: 'The trim that frames a door or window on the wall.' },
    consumerUnit: { name: 'Consumer unit', def: 'The main electrical board with the switches that cut power to each circuit. Only a licensed electrician should work in it.' },
    dampCourse: { name: 'Damp-proof course', def: 'A layer that stops ground water rising up a wall. Without it, the base of the wall stays damp.' },
    grout: { name: 'Grout', def: 'The filler between tiles. Wet rooms need a grout that resists water.' },
    lintel: { name: 'Lintel', def: 'A beam over a door or window opening. It carries the wall above the opening.' },
    loadBearing: { name: 'Load-bearing wall', def: 'A wall that carries the weight of floors or the roof. Do not open or remove one without a structural engineer.' },
    mortar: { name: 'Mortar', def: 'The mix of sand, cement and water that holds bricks or blocks together.' },
    plaster: { name: 'Plaster', def: 'A smooth layer of cement or gypsum put on a wall before it is painted.' },
    screed: { name: 'Screed', def: 'A thin layer of cement laid over the floor slab to make it level before the tiles go down.' },
    sill: { name: 'Window sill', def: 'The ledge at the bottom of a window opening. It sheds water away from the wall.' },
    skirting: { name: 'Skirting board', def: 'The board fixed along the bottom of a wall, where it meets the floor.' },
    snag: { name: 'Snag list', def: 'A list of small faults found at handover, such as a chip in a tile or a door that does not close well.' },
    studWall: { name: 'Stud wall', def: 'A light partition made from a frame of timber or steel, covered with board on both sides.' },
    threshold: { name: 'Threshold', def: 'The strip at the bottom of a doorway, where two floor finishes meet.' },
    trap: { name: 'Trap', def: 'The U-bend under a sink or drain. It holds water that blocks smells from coming back.' },
  } as Terms,
};

const ar: typeof en = {
  label: 'مفردات البناء',
  title: 'مفردات البناء، مشروحة',
  intro: 'شرح بسيط لكلمات تسمعها في الموقع، بالعربية والإنجليزية. ابحث بأي اللغتين.',
  search: {
    label: 'ابحث عن كلمة',
    placeholder: 'اكتب كلمة بالعربية أو بالإنجليزية',
    count: 'تظهر {n} من {total} كلمة',
    none: 'لا توجد كلمة مطابقة. جرّب كلمة أقصر، أو تحقّق من الكتابة.',
    clear: 'امسح البحث',
  },
  see: 'انظر إلى {page}',
  pages: { permits: 'دليل التصاريح', calculator: 'حاسبة الدهان والبلاط' },
  note: 'هذه شروح عامة وليست نصيحة لعملك. في الكهرباء أو الإنشاء أو المياه، استشر مختصاً مرخّصاً قبل أن تتصرف.',
  open: 'ابحث عن مصطلح بناء',
  footer: 'مفردات البناء',
  terms: {
    architrave: { name: 'إطار الباب', def: 'الشريط الذي يحيط بالباب أو النافذة على الجدار.' },
    consumerUnit: { name: 'لوحة التوزيع', def: 'لوحة الكهرباء الرئيسية التي تحتوي على قواطع تقطع التيار عن كل دائرة. لا يعمل فيها إلا كهربائي مرخّص.' },
    dampCourse: { name: 'طبقة عزل الرطوبة', def: 'طبقة تمنع مياه التربة من الصعود داخل الجدار. بدونها يبقى أسفل الجدار رطباً.' },
    grout: { name: 'الفواصل', def: 'المادة التي تملأ الفراغ بين البلاط. الحمّامات تحتاج فاصلاً يقاوم الماء.' },
    lintel: { name: 'العتبة العلوية', def: 'عارضة تُوضع فوق فتحة الباب أو النافذة، وتحمل الجدار الذي فوقها.' },
    loadBearing: { name: 'جدار حامل', def: 'جدار يحمل وزن الأرضيات أو السقف. لا تفتحه أو تزله دون مهندس إنشائي.' },
    mortar: { name: 'المونة', def: 'خليط من الرمل والإسمنت والماء يربط الطوب أو البلوك ببعضه.' },
    plaster: { name: 'المحارة', def: 'طبقة ناعمة من الجص أو الإسمنت تُوضع على الجدار قبل دهانه.' },
    screed: { name: 'طبقة التسوية', def: 'طبقة إسمنتية رقيقة فوق بلاطة الأرضية لتسويتها قبل تركيب البلاط.' },
    sill: { name: 'عتبة النافذة', def: 'الحافة السفلية لفتحة النافذة، تُبعد الماء عن الجدار.' },
    skirting: { name: 'لوحة القاعدة', def: 'لوحة تُثبّت على أسفل الجدار حيث يلتقي بالأرضية.' },
    snag: { name: 'قائمة العيوب', def: 'قائمة بالعيوب الصغيرة التي تُكتشف عند التسليم، مثل شظية في البلاط أو باب لا يُغلق جيداً.' },
    studWall: { name: 'جدار خفيف بهيكل', def: 'جدار فاصل خفيف، هيكله من الخشب أو المعدن، ومغطّى بألواح من الجانبين.' },
    threshold: { name: 'عتبة الباب', def: 'الشريحة عند أسفل الباب، حيث تلتقي أرضيتان مختلفتان.' },
    trap: { name: 'المصيدة', def: 'الانحناءة على شكل U تحت المغسلة أو المصرف. تحبس الماء فتمنع الروائح من الرجوع.' },
  } as Terms,
};

export { en, ar };
