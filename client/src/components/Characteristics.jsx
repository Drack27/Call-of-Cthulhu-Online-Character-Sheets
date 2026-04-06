import React from 'react';
import { half, fifth } from '../utils/calculations';

const STATS = ['STR', 'CON', 'SIZ', 'DEX', 'APP', 'INT', 'POW', 'EDU'];

const STAT_DESCRIPTIONS = {
  STR: 'Strength',
  CON: 'Constitution',
  SIZ: 'Size',
  DEX: 'Dexterity',
  APP: 'Appearance',
  INT: 'Intelligence',
  POW: 'Power',
  EDU: 'Education',
};

export default function Characteristics({ characteristics, onChange }) {
  return (
    <div className="sheet-card">
      <h2 className="section-title">Characteristics</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STATS.map(stat => {
          const val = parseInt(characteristics[stat], 10) || 0;
          return (
            <div key={stat} className="stat-box">
              <span className="stat-label">{stat}</span>
              <span className="text-[9px] text-cthulhu-text-faint font-mono -mt-1">
                {STAT_DESCRIPTIONS[stat]}
              </span>
              <input
                type="number"
                min="0"
                max="99"
                className="sheet-input text-center text-lg font-mono font-bold mt-1 w-16"
                value={characteristics[stat] || ''}
                onChange={e => onChange(stat, e.target.value)}
                placeholder="—"
              />
              <div className="flex gap-3 mt-1">
                <div className="flex flex-col items-center">
                  <span className="stat-derived">½ Hard</span>
                  <span className="text-xs text-cthulhu-text-dim font-mono">
                    {val > 0 ? half(val) : '—'}
                  </span>
                </div>
                <div className="w-px bg-cthulhu-border" />
                <div className="flex flex-col items-center">
                  <span className="stat-derived">⅕ Ext.</span>
                  <span className="text-xs text-cthulhu-text-dim font-mono">
                    {val > 0 ? fifth(val) : '—'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
