import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

const BACKGROUND_FIELDS = [
  { key: 'personalDescription',        label: 'Personal Description' },
  { key: 'traits',                      label: 'Traits' },
  { key: 'ideologyAndBeliefs',          label: 'Ideology & Beliefs' },
  { key: 'significantPeople',           label: 'Significant People' },
  { key: 'meaningfulLocations',         label: 'Meaningful Locations' },
  { key: 'treasuredPossessions',        label: 'Treasured Possessions' },
  { key: 'injuriesAndScars',            label: 'Injuries & Scars' },
  { key: 'phobiasAndManias',            label: 'Phobias & Manias' },
  { key: 'arcaneTomesAndSpells',        label: 'Arcane Tomes & Spells' },
  { key: 'encountersWithStrangeEntities', label: 'Encounters with Strange Entities' },
];

function CollapsibleField({ label, value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-cthulhu-border rounded overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-3 py-2
                   hover:bg-cthulhu-surface/60 transition-colors text-left"
      >
        <span className="text-xs font-mono text-cthulhu-text-dim uppercase tracking-wider">
          {label}
        </span>
        <span className="text-cthulhu-text-faint">
          {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </span>
      </button>
      {open && (
        <textarea
          className="w-full bg-cthulhu-surface border-t border-cthulhu-border px-3 py-2
                     text-sm text-cthulhu-text font-serif resize-y min-h-[80px]
                     focus:outline-none focus:border-cthulhu-accent/60 transition-colors
                     placeholder:text-cthulhu-text-faint"
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          placeholder={`Enter ${label.toLowerCase()}…`}
        />
      )}
    </div>
  );
}

export default function Background({ background, gear, onBackgroundChange, onGearChange }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

      {/* Backstory — always visible */}
      <div className="sheet-card lg:col-span-2">
        <h2 className="section-title">Backstory</h2>
        <textarea
          className="w-full bg-cthulhu-surface border border-cthulhu-border rounded
                     px-3 py-2 text-sm text-cthulhu-text font-serif resize-y min-h-[100px]
                     focus:outline-none focus:border-cthulhu-accent/60 transition-colors
                     placeholder:text-cthulhu-text-faint"
          value={background.backstory || ''}
          onChange={e => onBackgroundChange('backstory', e.target.value)}
          placeholder="Write your investigator's backstory…"
        />
      </div>

      {/* Background detail fields */}
      <div className="sheet-card flex flex-col gap-2">
        <h2 className="section-title">Investigator Details</h2>
        {BACKGROUND_FIELDS.map(f => (
          <CollapsibleField
            key={f.key}
            label={f.label}
            value={background[f.key]}
            onChange={v => onBackgroundChange(f.key, v)}
          />
        ))}
      </div>

      {/* Gear & Assets */}
      <div className="sheet-card flex flex-col gap-3">
        <h2 className="section-title">Gear & Assets</h2>

        <div>
          <label className="stat-label block mb-1">Possessions & Equipment</label>
          <textarea
            className="w-full bg-cthulhu-surface border border-cthulhu-border rounded
                       px-3 py-2 text-sm text-cthulhu-text font-serif resize-y min-h-[120px]
                       focus:outline-none focus:border-cthulhu-accent/60 transition-colors
                       placeholder:text-cthulhu-text-faint"
            value={gear.items || ''}
            onChange={e => onGearChange('items', e.target.value)}
            placeholder="List equipment, tools, and carried items…"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="stat-label block mb-1">Spending Level</label>
            <input
              className="sheet-input"
              value={gear.spendingLevel || ''}
              onChange={e => onGearChange('spendingLevel', e.target.value)}
              placeholder="e.g. Average"
            />
          </div>
          <div>
            <label className="stat-label block mb-1">Cash on Hand ($)</label>
            <input
              type="number" min="0"
              className="sheet-input"
              value={gear.cash || ''}
              onChange={e => onGearChange('cash', e.target.value)}
              placeholder="0"
            />
          </div>
        </div>

        <div>
          <label className="stat-label block mb-1">Assets & Property</label>
          <textarea
            className="w-full bg-cthulhu-surface border border-cthulhu-border rounded
                       px-3 py-2 text-sm text-cthulhu-text font-serif resize-y min-h-[80px]
                       focus:outline-none focus:border-cthulhu-accent/60 transition-colors
                       placeholder:text-cthulhu-text-faint"
            value={gear.assets || ''}
            onChange={e => onGearChange('assets', e.target.value)}
            placeholder="Real estate, investments, valuable property…"
          />
        </div>
      </div>

    </div>
  );
}
