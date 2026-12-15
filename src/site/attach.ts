// Photo attachments for the quote request: images only, previews via FileReader, nothing uploaded.

export interface AttachLabels {
  label: string;
  hint: string;
  remove: string;
  count: string;
  none: string;
  typeError: string;
  sizeError: string;
  limitError: string;
  previewOf: string;
}

const MAX_FILES = 5;
const MAX_BYTES = 5 * 1024 * 1024;

interface Item {
  id: string;
  name: string;
  url: string;
}

const readAsUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });

export function initAttachments(root: HTMLElement, L: AttachLabels) {
  const input = root.querySelector<HTMLInputElement>('#hb-f-files');
  const err = root.querySelector<HTMLElement>('#hb-e-files');
  const list = root.querySelector<HTMLUListElement>('[data-thumbs]');
  const countEl = root.querySelector<HTMLElement>('[data-thumbs-count]');
  if (!input || !err || !list || !countEl) return { count: () => 0 };

  const items: Item[] = [];

  const showErr = (msg: string) => {
    err.textContent = msg;
    err.hidden = false;
  };
  const clearErr = () => {
    err.textContent = '';
    err.hidden = true;
  };

  const sync = () => {
    list.replaceChildren();
    items.forEach((it) => {
      const li = document.createElement('li');
      li.className = 'hb-thumb';

      const img = document.createElement('img');
      img.src = it.url;
      img.alt = `${L.previewOf} ${it.name}`;
      img.width = 96;
      img.height = 96;
      img.decoding = 'async';

      const cap = document.createElement('span');
      cap.className = 'hb-thumb__name';
      cap.textContent = it.name;

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'hb-thumb__x';
      del.textContent = L.remove;
      del.setAttribute('aria-label', `${L.remove} ${it.name}`);
      del.addEventListener('click', () => {
        const i = items.findIndex((x) => x.id === it.id);
        if (i >= 0) items.splice(i, 1);
        clearErr();
        sync();
        input.focus({ preventScroll: true });
      });

      li.append(img, cap, del);
      list.append(li);
    });
    countEl.textContent = items.length ? `${items.length} ${L.count}` : L.none;
  };

  input.addEventListener('change', async () => {
    clearErr();
    const picked = [...(input.files ?? [])];
    input.value = ''; // allow re-picking the same file later
    const room = MAX_FILES - items.length;
    const ok: File[] = [];
    let problem = '';
    for (const f of picked) {
      if (!f.type.startsWith('image/')) {
        problem = L.typeError;
        continue;
      }
      if (f.size > MAX_BYTES) {
        problem = L.sizeError;
        continue;
      }
      if (ok.length >= room) {
        problem = L.limitError;
        break;
      }
      ok.push(f);
    }
    if (problem) showErr(problem);
    if (!ok.length) return;
    try {
      const urls = await Promise.all(ok.map(readAsUrl));
      ok.forEach((f, i) =>
        items.push({ id: `${Date.now().toString(36)}-${i}-${Math.random().toString(36).slice(2, 7)}`, name: f.name, url: urls[i] })
      );
      sync();
    } catch {
      showErr(L.typeError);
    }
  });

  sync();
  return { count: () => items.length };
}
