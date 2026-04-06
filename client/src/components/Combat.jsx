import React from 'react';
import { PlusCircle, Trash2 } from 'lucide-react';

const WEAPON_COLS = [
  { key: 'name',            label: 'Weapon / Attack',   placeholder: 'Revolver .38',   width: 'flex-[2]'  },
  { key: 'skillPercent',    label: 'Skill %',           placeholder: '45',             width: 'w-16'      },
  { key: 'damage',          label: 'Damage',            placeholder: '1D8',            width: 'w-20'      },
  { key: 'range',           label: 'Range',             placeholder: '15 yds',         width: 'w-20'      },
  { key: 'attacksPerRound', label: 'Atk/Rd',            placeholder: '1',              width: 'w-14'      },
  { key: 'ammo',            label: 'Ammo',              placeholder: '6',              width: 'w-14'      },
  { key: 'malfunction',     label: 'Malf.',             placeholder: '100',            width: 'w-14'      },
];

export default function Combat({ inv, derived, onWeaponField, onAddWeapon, onRemoveWeapon }) {
  return (
    <div className="sheet-card">
      <h2 className="section-title">Combat</h2>

      {/* Build & Damage Bonus summary */}
      <div className="flex gap-4 mb-4 font-mono text-sm">
        <div className="flex items-center gap-2">
          <span className="stat-label">Damage Bonus:</span>
          <span className="text-cthulhu-gold-light font-bold">{derived.damageBonus}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="stat-label">Build:</span>
          <span className="text-cthulhu-gold-light font-bold">
            {derived.build > 0 ? `+${derived.build}` : derived.build}
          </span>
        </div>
      </div>

      {/* Weapons table — scrolls horizontally on small screens */}
      <div className="overflow-x-auto">
        <div className="min-w-[640px]">
          {/* Header row */}
          <div className="flex gap-2 px-1 mb-1">
            {WEAPON_COLS.map(col => (
              <span key={col.key} className={`stat-label ${col.width}`}>{col.label}</span>
            ))}
            <span className="w-7" /> {/* delete button col */}
          </div>

          {/* Weapon rows */}
          <div className="flex flex-col gap-1">
            {inv.weapons.map(weapon => (
              <div key={weapon.id} className="flex gap-2 items-center px-1">
                {WEAPON_COLS.map(col => (
                  <input
                    key={col.key}
                    className={`sheet-input text-sm ${col.width}`}
                    value={weapon[col.key] || ''}
                    placeholder={col.placeholder}
                    onChange={e => onWeaponField(weapon.id, col.key, e.target.value)}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => onRemoveWeapon(weapon.id)}
                  disabled={inv.weapons.length <= 1}
                  className="text-cthulhu-text-faint hover:text-cthulhu-danger transition-colors disabled:opacity-20 disabled:cursor-not-allowed flex-shrink-0"
                  title="Remove weapon"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onAddWeapon}
        className="btn-ghost mt-3 flex items-center gap-2 text-xs"
      >
        <PlusCircle size={14} />
        Add Weapon
      </button>
    </div>
  );
}
