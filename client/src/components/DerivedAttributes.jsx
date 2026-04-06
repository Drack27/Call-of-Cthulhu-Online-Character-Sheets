import React from 'react';

/** Clickable pip tracker (filled / unfilled circles) */
function PipTracker({ current, max, onChange, colorClass = 'bg-cthulhu-accent border-cthulhu-accent' }) {
  const safeMax = Math.max(1, max || 1);
  const safeCur = Math.min(current || 0, safeMax);
  return (
    <div className="flex flex-wrap gap-1 mt-1">
      {Array.from({ length: safeMax }).map((_, i) => (
        <button
          key={i}
          type="button"
          title={`Set to ${i + 1}`}
          onClick={() => onChange(i < safeCur ? i : i + 1)}
          className={`tracker-pip ${
            i < safeCur
              ? colorClass
              : 'bg-transparent border-cthulhu-muted'
          }`}
        />
      ))}
    </div>
  );
}

/** Single derived attribute panel */
function AttrPanel({ label, children }) {
  return (
    <div className="stat-box gap-2 min-w-0">
      <span className="section-title w-full text-center border-none pb-0 mb-0">{label}</span>
      {children}
    </div>
  );
}

export default function DerivedAttributes({ inv, derived, setDerived }) {
  const da = inv.derivedAttributes;

  return (
    <div className="sheet-card">
      <h2 className="section-title">Derived Attributes</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">

        {/* Hit Points */}
        <AttrPanel label="Hit Points">
          <div className="flex gap-2 items-center font-mono text-sm">
            <div className="flex flex-col items-center">
              <span className="stat-derived">Cur.</span>
              <input
                type="number" min="0"
                className="sheet-input text-center w-12 text-base font-bold"
                value={da.hp.current}
                onChange={e => setDerived('hp', 'current', e.target.value)}
              />
            </div>
            <span className="text-cthulhu-text-faint">/</span>
            <div className="flex flex-col items-center">
              <span className="stat-derived">Max</span>
              <div className="sheet-input text-center w-12 text-base font-bold text-cthulhu-accent bg-transparent border-cthulhu-accent/30">
                {derived.maxHP || '—'}
              </div>
            </div>
          </div>
          <PipTracker
            current={da.hp.current}
            max={derived.maxHP}
            onChange={v => setDerived('hp', 'current', v)}
            colorClass="bg-red-700 border-red-700"
          />
        </AttrPanel>

        {/* Magic Points */}
        <AttrPanel label="Magic Points">
          <div className="flex gap-2 items-center font-mono text-sm">
            <div className="flex flex-col items-center">
              <span className="stat-derived">Cur.</span>
              <input
                type="number" min="0"
                className="sheet-input text-center w-12 text-base font-bold"
                value={da.mp.current}
                onChange={e => setDerived('mp', 'current', e.target.value)}
              />
            </div>
            <span className="text-cthulhu-text-faint">/</span>
            <div className="flex flex-col items-center">
              <span className="stat-derived">Max</span>
              <div className="sheet-input text-center w-12 text-base font-bold text-cthulhu-accent bg-transparent border-cthulhu-accent/30">
                {derived.maxMP || '—'}
              </div>
            </div>
          </div>
          <PipTracker
            current={da.mp.current}
            max={derived.maxMP}
            onChange={v => setDerived('mp', 'current', v)}
            colorClass="bg-blue-600 border-blue-600"
          />
        </AttrPanel>

        {/* Sanity */}
        <AttrPanel label="Sanity">
          <div className="flex flex-col gap-1 font-mono text-xs w-full">
            <div className="flex justify-between">
              <span className="stat-derived">Start:</span>
              <span className="text-cthulhu-text-dim">{derived.startSan || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="stat-derived">Max:</span>
              <span className="text-cthulhu-text-dim">{derived.maxSan}</span>
            </div>
          </div>
          <div className="flex gap-2 items-center font-mono text-sm mt-1">
            <div className="flex flex-col items-center">
              <span className="stat-derived">Cur.</span>
              <input
                type="number" min="0" max="99"
                className="sheet-input text-center w-12 text-base font-bold"
                value={da.sanity.current}
                onChange={e => setDerived('sanity', 'current', e.target.value)}
              />
            </div>
          </div>
        </AttrPanel>

        {/* Luck */}
        <AttrPanel label="Luck">
          <div className="flex gap-2 items-center font-mono text-sm">
            <div className="flex flex-col items-center">
              <span className="stat-derived">Cur.</span>
              <input
                type="number" min="0"
                className="sheet-input text-center w-12 text-base font-bold"
                value={da.luck.current}
                onChange={e => setDerived('luck', 'current', e.target.value)}
              />
            </div>
            <span className="text-cthulhu-text-faint">/</span>
            <div className="flex flex-col items-center">
              <span className="stat-derived">Max</span>
              <input
                type="number" min="0"
                className="sheet-input text-center w-12 text-base font-bold"
                value={da.luck.max}
                onChange={e => setDerived('luck', 'max', e.target.value)}
              />
            </div>
          </div>
        </AttrPanel>

        {/* Movement Rate */}
        <AttrPanel label="Move Rate">
          <div className="flex flex-col items-center gap-1">
            <div className="text-3xl font-mono font-bold text-cthulhu-gold-light">
              {derived.moveRate || '—'}
            </div>
            <span className="stat-derived">Auto-calculated</span>
            <span className="text-[9px] text-cthulhu-text-faint font-mono text-center">
              (override below)
            </span>
            <input
              type="number" min="1" max="20"
              className="sheet-input text-center w-16 text-sm"
              value={da.movementRate}
              onChange={e => setDerived('movementRate', null, e.target.value)}
              placeholder={derived.moveRate}
            />
          </div>
        </AttrPanel>

        {/* Build / Damage Bonus */}
        <AttrPanel label="Build & DB">
          <div className="flex flex-col items-center gap-2 font-mono text-sm w-full">
            <div className="flex justify-between w-full">
              <span className="stat-derived">Build:</span>
              <span className="text-cthulhu-gold-light font-bold">
                {derived.build > 0 ? `+${derived.build}` : derived.build}
              </span>
            </div>
            <div className="flex justify-between w-full">
              <span className="stat-derived">Dmg Bonus:</span>
              <span className="text-cthulhu-gold-light font-bold text-xs">
                {derived.damageBonus}
              </span>
            </div>
          </div>
        </AttrPanel>

      </div>
    </div>
  );
}
