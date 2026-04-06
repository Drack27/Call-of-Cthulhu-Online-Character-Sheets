import React from 'react';

const FIELDS = [
  { key: 'name',       label: 'Investigator Name', span: 2 },
  { key: 'player',     label: 'Player',             span: 1 },
  { key: 'occupation', label: 'Occupation',         span: 1 },
  { key: 'age',        label: 'Age',                span: 1 },
  { key: 'sex',        label: 'Sex',                span: 1 },
  { key: 'residence',  label: 'Residence',          span: 1 },
  { key: 'birthplace', label: 'Birthplace',         span: 1 },
];

export default function Header({ identity, onChange }) {
  return (
    <div className="sheet-card">
      {/* Title bar */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-serif text-2xl text-cthulhu-gold-light tracking-wide">
            Call of Cthulhu
          </h1>
          <p className="text-xs text-cthulhu-text-dim font-mono uppercase tracking-widest">
            Investigator Sheet — 7th Edition
          </p>
        </div>
        <div className="text-right text-cthulhu-text-faint font-mono text-xs leading-5">
          <p>Chaosium Inc.</p>
          <p className="text-cthulhu-accent text-[10px]">★ Digital Draft ★</p>
        </div>
      </div>

      {/* Identity grid */}
      <div className="grid grid-cols-4 gap-3">
        {FIELDS.map(({ key, label, span }) => (
          <div
            key={key}
            className={`flex flex-col gap-1 ${span === 2 ? 'col-span-2' : 'col-span-1'}`}
          >
            <label className="stat-label">{label}</label>
            <input
              className="sheet-input"
              value={identity[key] || ''}
              onChange={e => onChange(key, e.target.value)}
              placeholder="—"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
