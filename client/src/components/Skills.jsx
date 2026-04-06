import React, { useState } from 'react';
import { half, fifth } from '../utils/calculations';

export default function Skills({ skills, onValueChange, onToggleImproved }) {
  const [filter, setFilter] = useState('');

  const filtered = skills
    .map((s, i) => ({ ...s, originalIndex: i }))
    .filter(s => s.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="sheet-card">
      <div className="flex items-center justify-between mb-2">
        <h2 className="section-title mb-0 border-none pb-0">Skills</h2>
        <input
          className="sheet-input w-40 text-xs"
          placeholder="Filter skills…"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
      </div>
      <div className="border-b border-cthulhu-border mb-2" />

      {/* Column headers */}
      <div className="grid grid-cols-[1fr_56px_44px_44px_24px] gap-x-2 px-1 mb-1">
        <span className="stat-label">Skill</span>
        <span className="stat-label text-center">Total</span>
        <span className="stat-label text-center">½</span>
        <span className="stat-label text-center">⅕</span>
        <span className="stat-label text-center">✓</span>
      </div>

      <div className="flex flex-col gap-0.5 max-h-[520px] overflow-y-auto pr-1">
        {filtered.map(skill => {
          const total = parseInt(skill.total, 10) || 0;
          return (
            <div
              key={skill.originalIndex}
              className={`grid grid-cols-[1fr_56px_44px_44px_24px] gap-x-2 items-center
                          px-1 py-0.5 rounded hover:bg-cthulhu-surface/60 transition-colors
                          ${skill.improved ? 'bg-cthulhu-accent/5' : ''}`}
            >
              {/* Skill name */}
              <span
                className={`text-xs font-mono truncate ${
                  skill.improved ? 'text-cthulhu-gold-light' : 'text-cthulhu-text'
                }`}
                title={skill.name}
              >
                {skill.baseValue > 0 && (
                  <span className="text-cthulhu-text-faint mr-1">({skill.baseValue})</span>
                )}
                {skill.name}
              </span>

              {/* Total input */}
              <input
                type="number"
                min="0"
                max="99"
                className="sheet-input text-center text-xs py-0.5 font-mono font-semibold"
                value={skill.total || ''}
                onChange={e => onValueChange(skill.originalIndex, e.target.value)}
                placeholder={skill.baseValue || '0'}
              />

              {/* Half */}
              <div className="text-center text-xs font-mono text-cthulhu-text-dim">
                {total > 0 ? half(total) : '—'}
              </div>

              {/* Fifth */}
              <div className="text-center text-xs font-mono text-cthulhu-text-faint">
                {total > 0 ? fifth(total) : '—'}
              </div>

              {/* Improvement checkbox */}
              <div className="flex justify-center">
                <input
                  type="checkbox"
                  checked={skill.improved}
                  onChange={() => onToggleImproved(skill.originalIndex)}
                  className="w-3.5 h-3.5 cursor-pointer accent-cthulhu-gold-light"
                  title="Mark for improvement"
                />
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-cthulhu-text-faint text-xs font-mono text-center py-4">
            No skills match "{filter}"
          </p>
        )}
      </div>
    </div>
  );
}
