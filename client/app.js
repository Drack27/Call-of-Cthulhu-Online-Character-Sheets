import {
  blankInvestigator,
  half,
  fifth,
  calcMaxHP,
  calcMaxMP,
  calcStartSan,
  calcMaxSan,
  calcBuildAndDB,
  calcMovementRate
} from './data.js';

// --- State ---
let state = {
  inv: blankInvestigator(),
  tab: 'sheet',
  saveStatus: 'idle',
  savedList: []
};

// --- DOM Elements ---
const DOM = {
  tabs: document.querySelectorAll('.tab-btn'),
  contents: document.querySelectorAll('.tab-content'),
  saveStatus: document.getElementById('save-status'),
  loadSelect: document.getElementById('load-select'),
  lastSaved: document.getElementById('last-saved'),
  charGrid: document.getElementById('char-grid'),
  skillsContainer: document.getElementById('skills-container'),
  quickRefList: document.getElementById('quick-ref-list'),
  weaponsTbody: document.getElementById('weapons-tbody'),
  backgroundCollapsibles: document.getElementById('background-collapsibles'),
  skillFilter: document.getElementById('skill-filter'),
  appContent: document.getElementById('app-content')
};

const CHARS = ['STR', 'CON', 'SIZ', 'DEX', 'APP', 'INT', 'POW', 'EDU'];
const QUICK_REF_SKILLS = ['Spot Hidden', 'Listen', 'Dodge', 'Stealth', 'First Aid', 'Library Use', 'Persuade', 'Psychology'];
const BG_FIELDS = [
  { key: 'personalDescription', label: 'Personal Description' },
  { key: 'traits', label: 'Traits' },
  { key: 'ideologyAndBeliefs', label: 'Ideology & Beliefs' },
  { key: 'significantPeople', label: 'Significant People' },
  { key: 'meaningfulLocations', label: 'Meaningful Locations' },
  { key: 'treasuredPossessions', label: 'Treasured Possessions' },
  { key: 'injuriesAndScars', label: 'Injuries & Scars' },
  { key: 'phobiasAndManias', label: 'Phobias & Manias' },
  { key: 'arcaneTomesAndSpells', label: 'Arcane Tomes, Spells & Artifacts' },
  { key: 'encountersWithStrangeEntities', label: 'Encounters with Strange Entities' }
];

// --- Helpers ---
const num = (v) => parseInt(v, 10) || 0;
const uuid = () => crypto.randomUUID();

function setNestedValue(obj, path, value) {
  const parts = path.split('.');
  let current = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    current = current[parts[i]];
  }
  current[parts[parts.length - 1]] = value;
}

function getNestedValue(obj, path) {
  return path.split('.').reduce((acc, part) => acc && acc[part], obj);
}

// --- Logic ---
function recompute() {
  const c = state.inv.characteristics;
  const str = num(c.STR), con = num(c.CON), siz = num(c.SIZ), dex = num(c.DEX), pow = num(c.POW), edu = num(c.EDU);

  // Derived
  state.inv.derivedAttributes.hp.max = calcMaxHP(con, siz);
  state.inv.derivedAttributes.mp.max = calcMaxMP(pow);
  state.inv.derivedAttributes.sanity.start = calcStartSan(pow);

  const cthulhu = state.inv.skills.find(s => s.name === 'Cthulhu Mythos')?.total || 0;
  state.inv.derivedAttributes.sanity.max = calcMaxSan(cthulhu);

  const { build, damageBonus } = calcBuildAndDB(str, siz);
  state.inv.derivedAttributes.build = build;
  state.inv.derivedAttributes.damageBonus = damageBonus;

  const baseMove = calcMovementRate(str, dex, siz);
  state.inv.derivedAttributes.movementRate = state.inv.derivedAttributes.movementRate || baseMove;

  // Skills dynamic bases
  const dodgeSkill = state.inv.skills.find(s => s.name === 'Dodge');
  if (dodgeSkill && dodgeSkill.total === dodgeSkill.baseValue) {
      dodgeSkill.total = Math.floor(dex / 2);
  }
  const langSkill = state.inv.skills.find(s => s.name === 'Language (Own)');
  if (langSkill && langSkill.total === langSkill.baseValue) {
      langSkill.total = edu;
  }
}

// --- Renderers ---
function renderInputs() {
  const inputs = DOM.appContent.querySelectorAll('[data-field]');
  inputs.forEach(input => {
    const val = getNestedValue(state.inv, input.dataset.field);
    if (input.type === 'checkbox') {
      input.checked = !!val;
    } else {
      if (input.value !== val) {
        input.value = val === null || val === undefined ? '' : val;
      }
    }
  });
}

function renderChars() {
  DOM.charGrid.innerHTML = CHARS.map(ch => {
    const val = num(state.inv.characteristics[ch]);
    return `
      <div class="char-box">
        <div class="char-label">${ch}</div>
        <input type="text" class="char-input" data-field="characteristics.${ch}" value="${state.inv.characteristics[ch]}">
        <div class="char-sub">
          <span>½ Hard: ${half(val)}</span>
          <span>⅕ Ext: ${fifth(val)}</span>
        </div>
      </div>
    `;
  }).join('');
}

function renderDerived() {
  const d = state.inv.derivedAttributes;

  document.getElementById('val-hp-max').textContent = d.hp.max;
  document.getElementById('val-mp-max').textContent = d.mp.max;
  document.getElementById('val-san-start').textContent = d.sanity.start;
  document.getElementById('val-san-max').textContent = d.sanity.max;

  document.getElementById('val-move').textContent = d.movementRate;
  document.getElementById('val-build').textContent = d.build;
  document.getElementById('val-db').textContent = d.damageBonus;
  document.getElementById('combat-build').textContent = d.build;
  document.getElementById('combat-db').textContent = d.damageBonus;

  // Render Pips
  const hpMax = Math.max(d.hp.max, 1);
  const hpCur = num(d.hp.current);
  let hpHTML = '';
  for(let i=1; i<=hpMax; i++) {
    hpHTML += `<div class="pip hp ${i<=hpCur?'active':''}" data-pip-type="hp" data-pip-index="${i}"></div>`;
  }
  document.getElementById('pips-hp').innerHTML = hpHTML;

  const mpMax = Math.max(d.mp.max, 1);
  const mpCur = num(d.mp.current);
  let mpHTML = '';
  for(let i=1; i<=mpMax; i++) {
    mpHTML += `<div class="pip mp ${i<=mpCur?'active':''}" data-pip-type="mp" data-pip-index="${i}"></div>`;
  }
  document.getElementById('pips-mp').innerHTML = mpHTML;

  // Sanity Bar
  const sanMax = Math.max(d.sanity.max, 1);
  const sanCur = num(d.sanity.current);
  const pct = Math.min(100, Math.max(0, (sanCur / sanMax) * 100));
  const bar = document.getElementById('san-bar');
  bar.style.width = `${pct}%`;
  if (pct > 60) bar.style.backgroundColor = '#10b981'; // Green
  else if (pct > 30) bar.style.backgroundColor = '#f59e0b'; // Amber
  else bar.style.backgroundColor = 'var(--danger)'; // Red
}

function renderSkills() {
  const filter = DOM.skillFilter.value.toLowerCase();

  DOM.skillsContainer.innerHTML = state.inv.skills.map((s, i) => {
    if (filter && !s.name.toLowerCase().includes(filter)) return '';
    const t = num(s.total);
    return `
      <div class="skill-row ${s.improved ? 'improved' : ''}">
        <div class="skill-name">${s.name} <span class="skill-base">(${s.baseValue})</span></div>
        <div class="skill-inputs">
          <input type="text" class="skill-val" data-field="skills.${i}.total" value="${s.total}">
          <div class="skill-sub">${half(t)}</div>
          <div class="skill-sub">${fifth(t)}</div>
          <input type="checkbox" class="skill-check" data-field="skills.${i}.improved" ${s.improved ? 'checked' : ''}>
        </div>
      </div>
    `;
  }).join('');

  // Quick ref
  DOM.quickRefList.innerHTML = QUICK_REF_SKILLS.map(skillName => {
    const s = state.inv.skills.find(x => x.name === skillName);
    if (!s) return '';
    const t = num(s.total);
    return `
      <div class="quick-ref-item">
        <span>${s.name}</span>
        <span>${t} / ${half(t)} / ${fifth(t)}</span>
      </div>
    `;
  }).join('');
}

function renderWeapons() {
  DOM.weaponsTbody.innerHTML = state.inv.weapons.map((w, i) => `
    <tr>
      <td><input type="text" class="combat-input" data-field="weapons.${i}.name" value="${w.name}"></td>
      <td><input type="text" class="combat-input" data-field="weapons.${i}.skillPercent" value="${w.skillPercent}"></td>
      <td><input type="text" class="combat-input" data-field="weapons.${i}.damage" value="${w.damage}"></td>
      <td><input type="text" class="combat-input" data-field="weapons.${i}.range" value="${w.range}"></td>
      <td><input type="text" class="combat-input" data-field="weapons.${i}.attacksPerRound" value="${w.attacksPerRound}"></td>
      <td><input type="text" class="combat-input" data-field="weapons.${i}.ammo" value="${w.ammo}"></td>
      <td><input type="text" class="combat-input" data-field="weapons.${i}.malfunction" value="${w.malfunction}"></td>
      <td><button class="btn btn-remove-weapon" data-index="${i}">X</button></td>
    </tr>
  `).join('');
}

function renderBackground() {
  DOM.backgroundCollapsibles.innerHTML = BG_FIELDS.map(f => `
    <div class="collapsible">
      <div class="collapsible-header">${f.label} <span>▼</span></div>
      <div class="collapsible-content">
        <textarea class="textarea-field" data-field="background.${f.key}">${state.inv.background[f.key]}</textarea>
      </div>
    </div>
  `).join('');
}

function updateLastSaved() {
  const d = state.inv.meta.updatedAt;
  DOM.lastSaved.textContent = d ? new Date(d).toLocaleString() : 'Never';
}

function fullRender() {
  recompute();
  renderChars(); // Inputs will get overwritten here so we do this before renderInputs
  renderDerived();
  renderSkills();
  renderWeapons();
  renderBackground();
  renderInputs(); // Set all input values
  updateLastSaved();
}

function lightweightRender() {
  recompute();
  renderDerived();
  renderSkills();
}

// --- Events ---
DOM.appContent.addEventListener('input', e => {
  const field = e.target.dataset.field;
  if (!field) return;

  const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  setNestedValue(state.inv, field, val);

  if (field.startsWith('characteristics.') || field.startsWith('skills.')) {
    const activeField = document.activeElement?.dataset?.field;
    const cursorStart = document.activeElement?.selectionStart;
    const cursorEnd = document.activeElement?.selectionEnd;

    if (field.startsWith('characteristics.')) {
        renderChars();
        renderInputs();
    }
    lightweightRender();

    if (activeField) {
        const el = document.querySelector(`[data-field="${activeField}"]`);
        if (el) {
            el.focus();
            try {
                if (typeof cursorStart === 'number') el.setSelectionRange(cursorStart, cursorEnd);
            } catch(err) {}
        }
    }
  }
});

DOM.appContent.addEventListener('click', e => {
  // Pips
  const pipType = e.target.dataset.pipType;
  if (pipType) {
    const idx = parseInt(e.target.dataset.pipIndex, 10);
    const cur = num(state.inv.derivedAttributes[pipType].current);
    const val = (idx === cur) ? idx - 1 : idx; // Click current to decrement
    state.inv.derivedAttributes[pipType].current = val;
    renderInputs();
    renderDerived();
  }

  // Collapsibles
  const header = e.target.closest('.collapsible-header');
  if (header) {
    header.parentElement.classList.toggle('open');
    header.querySelector('span').textContent = header.parentElement.classList.contains('open') ? '▲' : '▼';
  }

  // Weapons Remove
  if (e.target.classList.contains('btn-remove-weapon')) {
    const idx = parseInt(e.target.dataset.index, 10);
    state.inv.weapons.splice(idx, 1);
    renderWeapons();
  }
});

document.getElementById('btn-add-weapon').addEventListener('click', () => {
  state.inv.weapons.push({ id: uuid(), name: '', skillPercent: '', damage: '', range: '', attacksPerRound: '', ammo: '', malfunction: '' });
  renderWeapons();
});

DOM.skillFilter.addEventListener('input', renderSkills);

// Tabs
DOM.tabs.forEach(btn => {
  btn.addEventListener('click', () => {
    DOM.tabs.forEach(b => b.classList.remove('active'));
    DOM.contents.forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  });
});

// --- API ---
async function fetchSavedList() {
  try {
    const res = await fetch('/api/investigators');
    state.savedList = await res.json();
    DOM.loadSelect.innerHTML = '<option value="">Load...</option>' +
      state.savedList.map(i => `<option value="${i.id}">${i.name || 'Unnamed'} (${i.player || 'No Player'})</option>`).join('');
    DOM.loadSelect.value = state.inv.id || '';
  } catch (e) {
    console.error('Failed to fetch list', e);
  }
}

async function saveInvestigator() {
  DOM.saveStatus.textContent = 'Saving...';
  DOM.saveStatus.className = 'save-status status-saving';
  try {
    const res = await fetch('/api/investigators', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state.inv)
    });
    if (!res.ok) throw new Error('Save failed');
    const data = await res.json();
    state.inv.id = data.id;
    state.inv.meta.updatedAt = data.updatedAt;

    DOM.saveStatus.textContent = 'Saved ✓';
    DOM.saveStatus.className = 'save-status status-saved';
    updateLastSaved();
    await fetchSavedList();
    setTimeout(() => { DOM.saveStatus.textContent = ''; }, 2000);
  } catch (e) {
    DOM.saveStatus.textContent = 'Error!';
    DOM.saveStatus.className = 'save-status status-error';
    setTimeout(() => { DOM.saveStatus.textContent = ''; }, 3000);
  }
}

async function loadInvestigator(id) {
  if (!id) return;
  try {
    const res = await fetch(`/api/investigators/${id}`);
    if (!res.ok) throw new Error('Load failed');
    state.inv = await res.json();
    fullRender();
  } catch (e) {
    console.error(e);
  }
}

async function deleteInvestigator() {
  const id = DOM.loadSelect.value;
  if (!id) return;
  if (!confirm('Are you sure you want to delete this investigator?')) return;
  try {
    await fetch(`/api/investigators/${id}`, { method: 'DELETE' });
    if (state.inv.id === id) {
      state.inv = blankInvestigator();
      fullRender();
    }
    await fetchSavedList();
  } catch (e) {
    console.error(e);
  }
}

// Nav actions
document.getElementById('btn-new').addEventListener('click', () => {
  if (confirm('Clear current sheet?')) {
    state.inv = blankInvestigator();
    fullRender();
    DOM.loadSelect.value = '';
  }
});
document.getElementById('btn-save').addEventListener('click', saveInvestigator);
document.getElementById('btn-delete').addEventListener('click', deleteInvestigator);
DOM.loadSelect.addEventListener('change', e => loadInvestigator(e.target.value));

// --- Init ---
fullRender();
fetchSavedList();
