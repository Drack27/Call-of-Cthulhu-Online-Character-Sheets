# Frontend Task: Write `client/index.html`

This file is a prompt for a future Claude session to write the self-contained frontend
for the Call of Cthulhu investigator sheet.

---

## Context

The project is a Call of Cthulhu 7th Edition digital character sheet.
**The npm registry is blocked in this environment** — no `npm install` is possible.

The server (`server/server.js`) is complete and runs with **zero external dependencies**:
```bash
node server/server.js   # starts on http://localhost:3001
```

The server does two things:
1. Serves `client/index.html` (and any sibling static files) for all non-API routes
2. Handles REST API routes under `/api/investigators`

**Your task is to write `client/index.html`** — a completely self-contained single HTML file
with all CSS and JavaScript inline. No external CDN links, no `<script src>` to other files.
It must work the moment `node server/server.js` is started.

---

## API Reference

The server runs on port 3001. From the browser's perspective all requests are same-origin.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/investigators` | Returns `[{id, name, occupation, player, updatedAt}]` |
| GET | `/api/investigators/:id` | Returns full investigator JSON |
| POST | `/api/investigators` | Body = full investigator JSON. Returns `{ok, id, updatedAt}` |
| DELETE | `/api/investigators/:id` | Deletes one. Returns `{ok}` |

---

## Investigator State Object

```js
{
  id: null,  // null = unsaved; string uuid after first save
  meta: { createdAt: null, updatedAt: null },

  identity: {
    name: '', player: '', occupation: '', age: '',
    sex: '', residence: '', birthplace: ''
  },

  characteristics: {
    STR: '', CON: '', SIZ: '', DEX: '',
    APP: '', INT: '', POW: '', EDU: ''
  },

  derivedAttributes: {
    hp:     { max: 0, current: 0 },
    mp:     { max: 0, current: 0 },
    sanity: { start: 0, max: 99, current: 0 },
    luck:   { max: '', current: '' },
    movementRate: '',   // user-overridable
    damageBonus: '0',  // auto-calculated string e.g. "+1D4"
    build: 0           // auto-calculated integer
  },

  skills: [
    // 58 entries — see full list below
    { name: 'Accounting', baseValue: 5, total: 5, improved: false }
  ],

  weapons: [
    { id: '<uuid>', name: '', skillPercent: '', damage: '',
      range: '', attacksPerRound: '', ammo: '', malfunction: '' }
  ],

  background: {
    backstory: '', personalDescription: '', traits: '',
    ideologyAndBeliefs: '', significantPeople: '',
    meaningfulLocations: '', treasuredPossessions: '',
    injuriesAndScars: '', phobiasAndManias: '',
    arcaneTomesAndSpells: '', encountersWithStrangeEntities: ''
  },

  gear: { items: '', spendingLevel: '', cash: '', assets: '' }
}
```

---

## Auto-Calculation Rules (must be live as user types)

### Characteristics
Every characteristic `x` displays three values:
- **Normal** — the raw input
- **½ Hard** — `Math.floor(x / 2)`
- **⅕ Extreme** — `Math.floor(x / 5)`

### Derived Attributes
```
HP max       = Math.floor((CON + SIZ) / 10)
MP max       = Math.floor(POW / 5)
Sanity start = POW
Sanity max   = 99 - (Cthulhu Mythos skill total)
```

### Build & Damage Bonus (STR + SIZ lookup)
```
sum ≤  64  →  build: -2,  damageBonus: '-2'
sum ≤  84  →  build: -1,  damageBonus: '-1'
sum ≤ 124  →  build:  0,  damageBonus: '0'
sum ≤ 164  →  build: +1,  damageBonus: '+1D4'
sum ≤ 204  →  build: +2,  damageBonus: '+1D6'
sum ≤ 284  →  build: +3,  damageBonus: '+2D6'
sum ≤ 364  →  build: +4,  damageBonus: '+3D6'
sum ≤ 444  →  build: +5,  damageBonus: '+4D6'
sum >  444 →  build: +6,  damageBonus: '+5D6'
```

### Movement Rate (auto, user can override)
```
STR < SIZ  AND  DEX < SIZ  →  7
STR >= SIZ  OR  DEX >= SIZ →  8
STR > SIZ  AND  DEX > SIZ  →  9
```

### Skills
- `Dodge` base = `Math.floor(DEX / 2)` — recompute when DEX changes
- `Language (Own)` base = `EDU` — recompute when EDU changes
- Each skill row shows: total input | ½ = `Math.floor(total/2)` | ⅕ = `Math.floor(total/5)`

---

## Full Skills List

```js
const DEFAULT_SKILLS = [
  { name: 'Accounting',              baseValue: 5  },
  { name: 'Anthropology',            baseValue: 1  },
  { name: 'Appraise',                baseValue: 5  },
  { name: 'Archaeology',             baseValue: 1  },
  { name: 'Art/Craft (Acting)',       baseValue: 5  },
  { name: 'Art/Craft (Fine Art)',     baseValue: 5  },
  { name: 'Art/Craft (Photography)', baseValue: 5  },
  { name: 'Art/Craft (Other)',        baseValue: 5  },
  { name: 'Charm',                   baseValue: 15 },
  { name: 'Climb',                   baseValue: 20 },
  { name: 'Credit Rating',           baseValue: 0  },
  { name: 'Cthulhu Mythos',          baseValue: 0  },  // affects Sanity max
  { name: 'Disguise',                baseValue: 5  },
  { name: 'Dodge',                   baseValue: 0  },  // = floor(DEX/2) dynamically
  { name: 'Drive Auto',              baseValue: 20 },
  { name: 'Electrical Repair',       baseValue: 10 },
  { name: 'Fast Talk',               baseValue: 5  },
  { name: 'Fighting (Brawl)',        baseValue: 25 },
  { name: 'Firearms (Handgun)',      baseValue: 20 },
  { name: 'Firearms (Rifle/Shotgun)',baseValue: 25 },
  { name: 'First Aid',               baseValue: 30 },
  { name: 'History',                 baseValue: 5  },
  { name: 'Intimidate',              baseValue: 15 },
  { name: 'Jump',                    baseValue: 20 },
  { name: 'Language (Latin)',        baseValue: 1  },
  { name: 'Language (Other)',        baseValue: 1  },
  { name: 'Language (Own)',          baseValue: 0  },  // = EDU dynamically
  { name: 'Law',                     baseValue: 5  },
  { name: 'Library Use',             baseValue: 20 },
  { name: 'Listen',                  baseValue: 20 },
  { name: 'Locksmith',               baseValue: 1  },
  { name: 'Mechanical Repair',       baseValue: 10 },
  { name: 'Medicine',                baseValue: 1  },
  { name: 'Natural World',           baseValue: 10 },
  { name: 'Navigate',                baseValue: 10 },
  { name: 'Occult',                  baseValue: 5  },
  { name: 'Operate Heavy Machinery', baseValue: 1  },
  { name: 'Persuade',                baseValue: 10 },
  { name: 'Pilot (Aircraft)',        baseValue: 1  },
  { name: 'Pilot (Boat)',            baseValue: 1  },
  { name: 'Psychology',              baseValue: 10 },
  { name: 'Psychoanalysis',          baseValue: 1  },
  { name: 'Ride',                    baseValue: 5  },
  { name: 'Science (Astronomy)',     baseValue: 1  },
  { name: 'Science (Biology)',       baseValue: 1  },
  { name: 'Science (Chemistry)',     baseValue: 1  },
  { name: 'Science (Geology)',       baseValue: 1  },
  { name: 'Science (Mathematics)',   baseValue: 10 },
  { name: 'Science (Physics)',       baseValue: 1  },
  { name: 'Sleight of Hand',         baseValue: 10 },
  { name: 'Spot Hidden',             baseValue: 25 },
  { name: 'Stealth',                 baseValue: 20 },
  { name: 'Survival (Desert)',       baseValue: 10 },
  { name: 'Survival (Sea)',          baseValue: 10 },
  { name: 'Swim',                    baseValue: 20 },
  { name: 'Throw',                   baseValue: 20 },
  { name: 'Track',                   baseValue: 10 },
];
```

---

## UI Design Spec

### Colour Palette
```css
--bg:           #0d0d0f;   /* page background */
--surface:      #141418;   /* nav/inputs */
--card:         #1a1a20;   /* section cards */
--border:       #2a2a35;
--muted:        #3a3a48;
--accent:       #7c3aed;   /* purple highlight */
--accent-dim:   #5b21b6;
--danger:       #dc2626;
--gold:         #b45309;
--gold-light:   #d97706;
--text:         #e2e0e8;
--text-dim:     #9d9bad;
--text-faint:   #5c5a6a;
```

### Typography
- Body / labels: `Georgia, "Palatino Linotype", serif`
- Stats / numbers / monospaced labels: `"Courier New", Courier, monospace`

### Layout
Tabbed interface with four tabs:
1. **Sheet** — identity + characteristics + derived attributes + quick-reference sidebar
2. **Skills** — full skill list with filter input
3. **Combat** — weapons table + build/damage bonus summary
4. **Background & Gear** — collapsible background fields + gear/assets

Sticky top navbar containing the tab buttons and Save/Load controls.

### Key UI Components

**Characteristic block** (8 stats in a grid):
- Large number input (1–99)
- Below it: "½ Hard: N" and "⅕ Ext: N" auto-calculated

**Derived Attributes row** (6 panels):
- HP: current input / max (auto), clickable red pip dots for current
- MP: current input / max (auto), clickable blue pip dots for current
- Sanity: start (auto), max (auto), current (editable input), colour bar
- Luck: current input / max input (manual)
- Move Rate: auto-calculated number, editable override input below
- Build & DB: auto-calculated, displayed as text

**Sanity colour bar**: green if current/max > 60%, amber if > 30%, red if ≤ 30%

**Skills tab**:
- Filter input at top right
- Column headers: Skill | Total | ½ | ⅕ | ✓
- Each row: skill name with base value in parens, total input, half (auto), fifth (auto), improvement checkbox
- Improved skills highlighted in gold

**Quick Reference sidebar** (Sheet tab, right column):
Shows Spot Hidden, Listen, Dodge, Stealth, First Aid, Library Use, Persuade, Psychology
with normal / ½ / ⅕ values read live from skill state.

**Combat tab**:
- Build & DB summary at top
- Scrollable weapons table columns: Weapon/Attack | Skill% | Damage | Range | Atk/Rd | Ammo | Malf.
- Add Weapon / Remove Weapon buttons

**Background tab**:
- Backstory — always-visible textarea
- 10 collapsible detail fields (click label to expand textarea)
- Gear panel: items textarea, spending level, cash, assets

**Save/Load controls** (in navbar):
- New button — clears sheet (confirm if unsaved)
- Save button — POST /api/investigators, show "Saving…" / "Saved ✓" / "Error!"
- Load dropdown — GET /api/investigators, list with Load/Delete per row
- Footer shows "Last saved: <datetime>" when inv.meta.updatedAt is set

---

## Implementation Guidance

Use a minimal vanilla JS architecture:
```js
// Single state object
let state = { inv: blankInvestigator(), tab: 'sheet', saveStatus: 'idle', savedList: [] };

// One recompute function called after every state mutation
function recompute(inv) { /* update all derived values in-place */ }

// One render function, re-renders the active tab's innerHTML
function render() { document.getElementById('tab-content').innerHTML = buildTabHTML(); }

// Input event delegation on #tab-content
document.getElementById('tab-content').addEventListener('input', e => {
  const field = e.target.dataset.field; // e.g. "identity.name", "skills.3.total"
  if (!field) return;
  setNestedValue(state.inv, field, e.target.value);
  recompute(state.inv);
  renderDerived(); // lightweight re-render of just the derived/calculated display elements
});
```

Use `data-field="path.to.value"` on every input, where the path uses dot notation
and array indices (e.g. `skills.7.total`, `weapons.0.damage`).

For pip trackers (HP/MP), use `data-pip-type="hp"` and `data-pip-index="N"` click handlers.

Generate UUIDs with:
```js
const uuid = () => crypto.randomUUID();
```

---

## Reference Files Already in the Repo

These React implementations show the exact logic — port them to vanilla JS:

| File | What to port |
|------|-------------|
| `client/src/utils/calculations.js` | All math functions |
| `client/src/data/defaultSkills.js` | Skill list + `buildDefaultSkills(dex, edu)` |
| `client/src/hooks/useInvestigator.js` | State shape + `blankInvestigator()` |
| `client/src/components/Characteristics.jsx` | Stat box UI |
| `client/src/components/DerivedAttributes.jsx` | HP/MP/Sanity panels |
| `client/src/components/Skills.jsx` | Skill rows with filter |
| `client/src/components/Combat.jsx` | Weapons table |
| `client/src/components/Background.jsx` | Collapsible fields |
| `client/src/components/SaveLoad.jsx` | API calls + load panel |

---

## How to Test

```bash
# 1. Start the server (no install needed)
node server/server.js

# 2. Open browser
open http://localhost:3001

# 3. Fill in a character, click Save
# 4. Verify file appears in server/data/*.json
# 5. Reload page, click Load, confirm the character reloads correctly
# 6. Verify all auto-calculations update live as you type stats
```
