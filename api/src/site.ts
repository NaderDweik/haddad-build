// What can be booked here, when, for how many people and for how much.
export interface Item {
  id: string;
  name: { en: string; ar: string };
  about: { en: string; ar: string };
  minutes: number;
  /** people per session */
  places: number;
  /** price for one person, in fils (1000 fils = 1 JOD) */
  fils: number;
  /** 0 is Sunday */
  weekdays: number[];
  /** start times in Amman, HH:MM */
  times: string[];
}
export interface Site {
  /** first letters of every booking code */
  code: string;
  /** where the demo keeps its data in the browser */
  store: string;
  name: { en: string; ar: string };
  desk: { en: string; ar: string };
  items: Item[];
}
export const site: Site = {
  code: 'HB',
  store: 'haddad-build:api:',
  name: { en: 'Haddad Build', ar: 'حداد للمقاولات' },
  desk: { en: 'Site office', ar: 'مكتب المواقع' },
  items: [
    {
      id: 'site-walk',
      name: { en: 'Live site walk', ar: 'جولة في موقع قائم' },
      about: { en: 'See foundations, frame and finishes in one house. Helmets are ready.', ar: 'الأساسات والهيكل والتشطيب في بيت واحد. الخوذ جاهزة.' },
      minutes: 60,
      places: 8,
      fils: 0,
      weekdays: [1, 3, 6],
      times: ['09:00', '11:00'],
    },
    {
      id: 'materials',
      name: { en: 'Materials morning', ar: 'صباح المواد' },
      about: { en: 'Stone, tiles and insulation next to each other, with honest prices.', ar: 'الحجر والبلاط والعزل جنباً إلى جنب، مع أسعار صريحة.' },
      minutes: 45,
      places: 6,
      fils: 0,
      weekdays: [0, 2, 4],
      times: ['10:00', '12:00'],
    },
    {
      id: 'drawings',
      name: { en: 'Drawings hour', ar: 'ساعة المخططات' },
      about: { en: 'An engineer reads your drawings and marks what will cost you later.', ar: 'مهندس يقرأ المخططات ويحدّد ما قد يكلّف لاحقاً.' },
      minutes: 60,
      places: 2,
      fils: 15000,
      weekdays: [1, 2, 3, 4],
      times: ['13:00', '15:00'],
    },
  ],
};
