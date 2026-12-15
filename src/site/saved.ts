// DOM rendering for the saved-estimates list and the printable summary sheet.
import type { Extra, Finish, ProjectType } from './pricing';
import type { SavedEstimate } from './estimates';

export interface Labels {
  locale: string;
  currency: string;
  weeks: string;
  unit: string;
  typeName: (k: ProjectType) => string;
  finishName: (k: Finish) => string;
  extraName: (k: Extra) => string;
  notice: Record<string, string>;
  panel: Record<string, string>;
  saved: Record<string, string>;
  sheet: Record<string, string>;
}

export interface ListHandlers {
  onLoad: (e: SavedEstimate) => void;
  onPrint: (e: SavedEstimate) => void;
  onRemove: (e: SavedEstimate) => void;
}

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

function make<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

const dateOf = (iso: string, locale: string) =>
  new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });

export function describe(e: SavedEstimate, L: Labels): string {
  const est = e.estimate;
  return [L.typeName(e.type), `${e.area} ${L.unit}`, L.finishName(e.finish), `${fmt(est.low)}–${fmt(est.high)} ${L.currency}`].join(' · ');
}

export function renderSaved(
  list: HTMLElement,
  empty: HTMLElement,
  items: SavedEstimate[],
  L: Labels,
  h: ListHandlers,
  pendingRemove: string | null
) {
  list.replaceChildren();
  empty.hidden = items.length > 0;

  items.forEach((e) => {
    const label = describe(e, L);
    const li = make('li', 'hb-sv-item');

    const info = make('div', 'hb-sv-item__info');
    info.append(make('p', 'hb-sv-item__title', label));
    info.append(make('p', 'hb-sv-item__meta', `${L.saved.savedOn} ${dateOf(e.savedAt, L.locale)}`));

    const acts = make('div', 'hb-sv-item__acts');
    const btn = (text: string, aria: string, cls: string, fn: () => void) => {
      const b = make('button', `hb-sv-btn ${cls}`, text);
      b.type = 'button';
      b.setAttribute('aria-label', `${aria}: ${label}`);
      b.addEventListener('click', fn);
      return b;
    };
    acts.append(
      btn(L.saved.load, L.saved.load, '', () => h.onLoad(e)),
      btn(L.saved.print, L.saved.print, '', () => h.onPrint(e)),
      btn(
        pendingRemove === e.id ? L.saved.confirmRemove : L.saved.remove,
        L.saved.remove,
        pendingRemove === e.id ? 'is-danger' : '',
        () => h.onRemove(e)
      )
    );

    li.append(info, acts);
    list.append(li);
  });
}

/** Fills the print-only sheet from one estimate. The caller then calls window.print(). */
export function renderSheet(sheet: HTMLElement, e: SavedEstimate, L: Labels) {
  const est = e.estimate;
  sheet.replaceChildren();

  sheet.append(make('p', 'hb-printsheet__code', 'HADDAD BUILD'));
  sheet.append(make('h1', 'hb-printsheet__title', L.sheet.title));
  sheet.append(make('p', 'hb-printsheet__meta', `${L.saved.savedOn}: ${dateOf(e.savedAt, L.locale)}`));

  const table = make('table', 'hb-printsheet__table');
  const body = make('tbody');
  const row = (label: string, value: string, strong = false) => {
    const tr = make('tr', strong ? 'is-total' : '');
    tr.append(make('th', '', label), make('td', '', value));
    body.append(tr);
  };

  row(L.notice.project, L.typeName(e.type));
  row(L.notice.area, `${e.area} ${L.unit}`);
  row(L.notice.finish, L.finishName(e.finish));
  row(L.panel.base, `${fmt(est.base)} ${L.currency}`);
  if (est.extras.length) est.extras.forEach((x) => row(L.extraName(x.key), `+${fmt(x.amount)} ${L.currency}`));
  else row(L.notice.extras, L.panel.none);
  row(L.panel.supervision, `+${fmt(est.supervision)} ${L.currency}`);
  row(L.panel.subtotal, `${fmt(est.total)} ${L.currency}`, true);
  row(L.panel.range, `${fmt(est.low)} – ${fmt(est.high)} ${L.currency}`);
  row(L.panel.duration, `${est.weeks[0]}–${est.weeks[1]} ${L.weeks}`);

  table.append(body);
  sheet.append(table);
  sheet.append(make('p', 'hb-printsheet__basis', L.sheet.basis));
}
