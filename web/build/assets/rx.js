// RX inventory skin: decorative frame + fixed description/stats panel.
// Reads the inventory store exposed by the patched index.js (window.__oxStore).
(() => {
  const S = (inner, vb = '0 0 24 24') =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

  const ICON = {
    diamond: S('<path d="M12 3l9 9-9 9-9-9z"/><path d="M12 8.5l3.5 3.5-3.5 3.5-3.5-3.5z" stroke-width="1.2"/>'),
    coin: S('<circle cx="12" cy="12" r="9.5" stroke-width="1.8"/><path d="M15.5 9.2a4.2 4.2 0 1 0 0 5.6" stroke-width="2.2"/><path d="M12 4.5v2.2M12 17.3v2.2" stroke-width="1.8"/>'),
    // tab bar
    map: S('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3.2"/><path d="M12 1.5v5M12 17.5v5M1.5 12h5M17.5 12h5M6.7 6.7l1.6 1.6M15.7 15.7l1.6 1.6M17.3 6.7l-1.6 1.6M8.3 15.7l-1.6 1.6"/>'),
    case: S('<rect x="2.5" y="7" width="19" height="13" rx="1.2" fill="currentColor" fill-opacity=".85"/><path d="M8.5 7V4.8h7V7"/><path d="M2.5 11.5h19" stroke="#3c3c3c" stroke-width=".8"/>'),
    gears: S('<circle cx="9" cy="14" r="3"/><path d="M9 7.5v2M9 18.5v2M2.5 14h2M13.5 14h2M4.4 9.4l1.4 1.4M12.2 17.2l1.4 1.4M13.6 9.4l-1.4 1.4M5.8 17.2l-1.4 1.4"/><circle cx="16.5" cy="7" r="2.2"/><path d="M16.5 2.5v1.6M16.5 9.9v1.6M12 7h1.6M19.4 7H21M13.3 3.8l1.1 1.1M18.6 9.1l1.1 1.1M19.7 3.8l-1.1 1.1"/>'),
    files: S('<path d="M7 3.5h9l3 3v10H7z" fill="currentColor" fill-opacity=".35"/><path d="M4.5 7h9l3 3v10.5h-12z" fill="currentColor" fill-opacity=".8"/>'),
    // stats
    durability: S('<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5"/><path d="M14.5 6.5l3-3a4 4 0 0 1 3 3l-3 3"/><path d="M3 21h5"/>'),
    ammo: S('<path d="M9 21l6-18"/><path d="M14 21l6-18" stroke-opacity=".0"/>'),
    ammotype: S('<path d="M4 8v8M7 8v8M10 8v8M13 8v8M16 8v8M19 8v8" stroke-width="1.8"/>'),
    weight: S('<path d="M7 20l1.5-10h7L17 20z"/><circle cx="12" cy="6.5" r="2.5"/><path d="M3 20h18"/>'),
    count: S('<path d="M12 3l9 4.5-9 4.5-9-4.5z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5l9 4.5 9-4.5"/>'),
    serial: S('<path d="M9 3L7 21M17 3l-2 18M4 8.5h17M3 15.5h17"/>'),
    components: S('<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>'),
    tint: S('<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>'),
    type: S('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>'),
    craft: S('<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7 15h10"/>'),
    clock: S('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>'),
    price: S('<circle cx="12" cy="12" r="9"/><path d="M14.8 9a3 3 0 0 0-2.8-1.5c-1.7 0-3 1-3 2.3 0 3 6 1.7 6 4.6 0 1.3-1.3 2.3-3 2.3A3 3 0 0 1 9.2 15M12 5.5v2M12 16.7v2"/>'),
    info: S('<rect x="4" y="4" width="16" height="16"/><path d="M8 9h8M8 13h8M8 17h5"/>'),
  };
  // the reference "Ammo Capacity" glyph is a single slanted bar – draw it filled
  ICON.ammo = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M14 3h4l-8 18H6z" fill="currentColor"/></svg>';

  const el = (cls, html = '') => { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html; return d; };

  // ---------------------------------------------------------------- frame
  const frame = el('', '');
  frame.id = 'rx-frame';
  frame.innerHTML = `
    <div class="rx-bg"></div>
    <div class="rx-side-shade l"></div><div class="rx-side-shade r"></div>
    <div class="rx-guides"></div>
    <div class="rx-dots"></div>
    <div class="rx-rail l"></div><div class="rx-rail l2"></div>
    <div class="rx-rail r"></div><div class="rx-rail r2"></div>

    <div class="rx-title">${ICON.diamond}<span id="rx-title-text"></span></div>
    <div class="rx-title-line"></div>

    
    <div class="rx-tab t1">${ICON.map}</div>
    <div class="rx-tab t2 active">${ICON.case}</div>
    <div class="rx-tab t3">${ICON.gears}</div>
    <div class="rx-tab t4">${ICON.files}</div>
    
    <div class="rx-tab-label">ITEMS</div>

    <div class="rx-money">${ICON.coin}<span id="rx-money">0</span></div>

    
    
    

    <div class="rx-hr top"></div>
    <div class="rx-desc"><div class="rx-desc-head"><div class="rx-desc-title" id="rx-desc-title"></div><div class="rx-tag" id="rx-tag"></div></div><div class="rx-desc-text" id="rx-desc-text"></div></div>
    <div class="rx-stats" id="rx-stats"></div>
    <div class="rx-hr bottom"></div>`;

  const mount = () => document.body.insertBefore(frame, document.body.firstChild);
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  const $ = (id) => document.getElementById(id);

  // ------------------------------------------------------------- helpers
  const L = (k, fb) => (window.__oxLocale && window.__oxLocale[k]) || fb;
  const items = () => window.__oxItems || {};

  const fmtWeight = (w) => {
    if (!w || w <= 0) return null;
    return w >= 1000
      ? `${(w / 1000).toLocaleString('en-us', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}kg`
      : `${w.toLocaleString('en-us')}g`;
  };

  const plain = (md) => String(md || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__|\*|_|~~|`)/g, '')
    .replace(/^\s{0,3}(#{1,6}|>|[-+*]\s)\s*/gm, '')
    .trim();

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const statBar = (icon, label, pct) => `
    <div class="rx-stat"><div class="rx-stat-head">${ICON[icon]}<span>${esc(label)}</span></div>
    <div class="rx-stat-bar"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div></div>`;
  const statVal = (icon, label, value, wide) => `
    <div class="rx-stat${wide ? ' wide' : ''}"><div class="rx-stat-head">${ICON[icon]}<span>${esc(label)}</span></div>
    <div class="rx-stat-value">${esc(value)}</div></div>`;
  const statInline = (icon, label, value) => `
    <div class="rx-stat inline"><div class="rx-stat-head">${ICON[icon]}<span>${esc(label)}</span></div>
    <div class="rx-stat-value">${esc(value)}</div></div>`;

  // --------------------------------------------------------------- panel
  let shown = null; // { item, inventoryType }

  const renderPanel = () => {
    const titleEl = $('rx-desc-title'), textEl = $('rx-desc-text'), statsEl = $('rx-stats');
    if (!titleEl) return;
    if (!shown || !shown.item || !shown.item.name) {
      titleEl.textContent = ''; textEl.textContent = ''; $('rx-tag').textContent = '';
      statsEl.innerHTML = '';
      return;
    }
    const { item, inventoryType } = shown;
    const data = items()[item.name] || {};
    const md = item.metadata || {};

    titleEl.textContent = md.label || data.label || item.name;
    $('rx-tag').textContent = inventoryType === 'shop' ? 'Shop'
      : inventoryType === 'crafting' ? 'Craft'
      : (data.weapon || /^WEAPON_/i.test(item.name)) ? 'Weapon'
      : /^ammo/i.test(item.name) ? 'Ammo'
      : (data.component || /^at_/i.test(item.name)) ? 'Attachment'
      : item.name === 'money' || item.name === 'black_money' ? 'Cash'
      : 'Item';
    textEl.textContent = plain(md.description || data.description) || '';

    const out = [];
    const caption = data.weapon || md.ammo !== undefined ? 'Ammo & health' : 'Item data';

    if (item.durability !== undefined) out.push(statBar('durability', L('ui_durability', 'Durability'), item.durability));
    if (md.ammo !== undefined) out.push(statInline('ammo', L('ui_ammo', 'Ammo'), md.ammo));
    if (data.ammoName) out.push(statInline('ammotype', 'Caliber', items()[data.ammoName]?.label || data.ammoName));
    if (md.type) out.push(statInline('type', 'Type', md.type));
    if (md.weapontint) out.push(statInline('tint', L('ui_tint', 'Tint'), md.weapontint));
    if (inventoryType === 'shop' && item.price !== undefined) {
      const cur = item.currency && item.currency !== 'money' ? (items()[item.currency]?.label || item.currency) : '$';
      out.push(statInline('price', 'Price', cur === '$' ? `$${item.price.toLocaleString('en-us')}` : `${item.price.toLocaleString('en-us')} ${cur}`));
    }
    if (inventoryType === 'crafting') {
      out.push(statInline('clock', 'Time', `${(item.duration === undefined ? 3000 : item.duration) / 1000}s`));
    }
    const w = fmtWeight(item.weight);
    if (w) out.push(statInline('weight', 'Weight', w));
    if (item.count) out.push(statInline('count', 'Amount', item.count.toLocaleString('en-us')));
    if (md.serial) out.push(statInline('serial', 'Serial', md.serial));
    if (Array.isArray(md.components) && md.components.length) {
      out.push(statVal('components', L('ui_components', 'Components'), md.components.map((c) => items()[c]?.label || c).join(', '), true));
    }
    if (inventoryType === 'crafting' && item.ingredients) {
      const ing = Object.entries(item.ingredients).sort((a, b) => a[1] - b[1]).map(([n, c]) => {
        const lbl = items()[n]?.label || n;
        return c >= 1 ? `${c}x ${lbl}` : c === 0 ? lbl : `${c * 100}% ${lbl}`;
      });
      out.push(statVal('craft', 'Ingredients', ing.join(', '), true));
    }

    // 3 rows x 2 columns; wide tiles take a full row
    let cells = 0; const fit = [];
    for (const h of out) { const w = h.includes('rx-stat wide') ? 2 : 1; if (w === 2 && cells % 2) cells++; if (cells + w > 6) continue; fit.push(h); cells += w; }
    statsEl.innerHTML = fit.join('');
  };

  // --------------------------------------------------------------- store
  let lastTip = null, lastLeft = null;

  const onState = () => {
    const st = window.__oxStore.getState();
    const tip = st.tooltip;
    if (tip !== lastTip) {
      lastTip = tip;
      if (tip.open && tip.item) { shown = { item: tip.item, inventoryType: tip.inventoryType }; renderPanel(); }
      document.body.classList.toggle('rx-panel', !!(tip.open && tip.item));
      placePanel();
    }
    const left = st.inventory && st.inventory.leftInventory;
    if (left && left !== lastLeft) {
      lastLeft = left;
      $('rx-title-text').textContent = left.label || '';
      let money = 0;
      for (const it of left.items || []) if (it && it.name === 'money' && it.count) money += it.count;
      $('rx-money').textContent = money.toLocaleString('en-us');
      // keep the panel in sync if the shown item changed in place (ammo, durability, count…)
      if (shown && shown.inventoryType === 'player') {
        const fresh = (left.items || []).find((i) => i && i.slot === shown.item.slot);
        if (fresh && fresh.name === shown.item.name) { shown = { ...shown, item: fresh }; renderPanel(); }
      }
    }
  };

  const hookStore = () => {
    if (!window.__oxStore) return setTimeout(hookStore, 50);
    window.__oxStore.subscribe(onState);
    onState();
    renderPanel();
  };
  hookStore();

  // ------------------------------------------ keep panel under the grids
  function placePanel() {
    let bottom = 0;
    document.querySelectorAll('.inventory-grid-container').forEach((g) => { bottom = Math.max(bottom, g.getBoundingClientRect().bottom); });
    if (bottom > 0) frame.style.setProperty('--rx-panel-top', bottom + 'px');
  }
  window.addEventListener('resize', placePanel);

  // ------------------------------------------- show frame with inventory
  let wasOpen = false;
  const syncOpen = () => {
    const w = document.querySelector('.inventory-wrapper');
    const open = !!w && !(w.parentElement && /transition-fade-exit/.test(w.parentElement.className));
    if (open) placePanel();
    if (open !== wasOpen) {
      wasOpen = open;
      document.body.classList.toggle('rx-open', open);
      if (!open) { shown = null; renderPanel(); document.body.classList.remove('rx-panel'); }
    }
  };
  const startObserver = () => {
    const root = document.getElementById('root');
    if (!root) return setTimeout(startObserver, 50);
    new MutationObserver(syncOpen).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    syncOpen();
  };
  startObserver();
})();
