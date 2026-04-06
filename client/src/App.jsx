import React, { useState } from 'react';
import useInvestigator from './hooks/useInvestigator';
import Header from './components/Header';
import Characteristics from './components/Characteristics';
import DerivedAttributes from './components/DerivedAttributes';
import Skills from './components/Skills';
import Combat from './components/Combat';
import Background from './components/Background';
import SaveLoad from './components/SaveLoad';

const TABS = [
  { id: 'sheet',      label: 'Character Sheet' },
  { id: 'skills',     label: 'Skills' },
  { id: 'combat',     label: 'Combat' },
  { id: 'background', label: 'Background & Gear' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('sheet');

  const {
    inv, derived, saveStatus, savedList,
    setIdentity, setCharacteristic, setDerived,
    setSkillValue, toggleSkillImproved,
    setWeaponField, addWeapon, removeWeapon,
    setBackground, setGear,
    fetchSavedList, loadInvestigator, saveInvestigator,
    newInvestigator, deleteInvestigator,
  } = useInvestigator();

  return (
    <div className="min-h-screen bg-cthulhu-bg">
      {/* Top nav bar */}
      <nav className="sticky top-0 z-30 bg-cthulhu-surface/95 backdrop-blur
                      border-b border-cthulhu-border shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-2 flex flex-col sm:flex-row
                        sm:items-center gap-2">
          {/* Tab buttons */}
          <div className="flex gap-1 flex-1">
            {TABS.map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider
                             transition-colors
                             ${activeTab === tab.id
                               ? 'bg-cthulhu-accent text-white shadow-glow-sm'
                               : 'text-cthulhu-text-dim hover:text-cthulhu-text hover:bg-cthulhu-card'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Save/Load controls */}
          <div className="flex-shrink-0">
            <SaveLoad
              inv={inv}
              saveStatus={saveStatus}
              savedList={savedList}
              onSave={saveInvestigator}
              onLoad={loadInvestigator}
              onNew={newInvestigator}
              onDelete={deleteInvestigator}
              onFetchList={fetchSavedList}
            />
          </div>
        </div>
      </nav>

      {/* Page body */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-4">

        {/* CHARACTER SHEET TAB */}
        {activeTab === 'sheet' && (
          <>
            <Header identity={inv.identity} onChange={setIdentity} />

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
              <div className="space-y-4">
                <Characteristics
                  characteristics={inv.characteristics}
                  onChange={setCharacteristic}
                />
                <DerivedAttributes
                  inv={inv}
                  derived={derived}
                  setDerived={setDerived}
                />
              </div>

              {/* Quick skill reference sidebar */}
              <div className="space-y-4">
                <div className="sheet-card">
                  <h2 className="section-title">Quick Reference</h2>
                  <div className="space-y-1 font-mono text-xs">
                    {[
                      ['Spot Hidden', inv.skills.find(s => s.name === 'Spot Hidden')?.total || 0],
                      ['Listen',      inv.skills.find(s => s.name === 'Listen')?.total || 0],
                      ['Dodge',       inv.skills.find(s => s.name === 'Dodge')?.total || 0],
                      ['Stealth',     inv.skills.find(s => s.name === 'Stealth')?.total || 0],
                      ['First Aid',   inv.skills.find(s => s.name === 'First Aid')?.total || 0],
                      ['Library Use', inv.skills.find(s => s.name === 'Library Use')?.total || 0],
                      ['Persuade',    inv.skills.find(s => s.name === 'Persuade')?.total || 0],
                      ['Psychology',  inv.skills.find(s => s.name === 'Psychology')?.total || 0],
                    ].map(([name, val]) => (
                      <div key={name} className="flex justify-between items-center
                                                  py-0.5 border-b border-cthulhu-border/40">
                        <span className="text-cthulhu-text-dim">{name}</span>
                        <div className="flex gap-3">
                          <span className="text-cthulhu-text w-8 text-right">{val || '—'}</span>
                          <span className="text-cthulhu-text-faint w-8 text-right">
                            {val ? Math.floor(val / 2) : '—'}
                          </span>
                          <span className="text-cthulhu-text-faint w-8 text-right">
                            {val ? Math.floor(val / 5) : '—'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between mt-2 pt-1">
                    <span className="text-[9px] text-cthulhu-text-faint font-mono">normal</span>
                    <span className="text-[9px] text-cthulhu-text-faint font-mono">½ hard</span>
                    <span className="text-[9px] text-cthulhu-text-faint font-mono">⅕ extreme</span>
                  </div>
                </div>

                {/* Sanity quick-tracker */}
                <div className="sheet-card">
                  <h2 className="section-title">Sanity Tracker</h2>
                  <div className="flex flex-col gap-2 font-mono text-sm">
                    <div className="flex justify-between">
                      <span className="stat-derived">Current SAN:</span>
                      <input
                        type="number" min="0" max="99"
                        className="sheet-input text-center w-16 text-base font-bold"
                        value={inv.derivedAttributes.sanity.current}
                        onChange={e => setDerived('sanity', 'current', e.target.value)}
                      />
                    </div>
                    <div className="flex justify-between">
                      <span className="stat-derived">Max SAN:</span>
                      <span className="text-cthulhu-text">{derived.maxSan}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="stat-derived">Start SAN:</span>
                      <span className="text-cthulhu-text-dim">{derived.startSan || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="stat-derived">Cthulhu Mythos:</span>
                      <span className="text-cthulhu-danger">
                        {inv.skills.find(s => s.name === 'Cthulhu Mythos')?.total || 0}
                      </span>
                    </div>

                    {/* Sanity bar */}
                    <div className="mt-1">
                      <div className="w-full bg-cthulhu-muted rounded-full h-2 overflow-hidden">
                        <div
                          className="h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.min(100, Math.round(
                              ((inv.derivedAttributes.sanity.current || 0) /
                               Math.max(1, derived.maxSan)) * 100
                            ))}%`,
                            background: (() => {
                              const pct = (inv.derivedAttributes.sanity.current || 0) / Math.max(1, derived.maxSan);
                              if (pct > 0.6) return '#16a34a';
                              if (pct > 0.3) return '#d97706';
                              return '#dc2626';
                            })(),
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* SKILLS TAB */}
        {activeTab === 'skills' && (
          <Skills
            skills={inv.skills}
            onValueChange={setSkillValue}
            onToggleImproved={toggleSkillImproved}
          />
        )}

        {/* COMBAT TAB */}
        {activeTab === 'combat' && (
          <Combat
            inv={inv}
            derived={derived}
            onWeaponField={setWeaponField}
            onAddWeapon={addWeapon}
            onRemoveWeapon={removeWeapon}
          />
        )}

        {/* BACKGROUND TAB */}
        {activeTab === 'background' && (
          <Background
            background={inv.background}
            gear={inv.gear}
            onBackgroundChange={setBackground}
            onGearChange={setGear}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-cthulhu-border mt-8 py-4 text-center">
        <p className="text-xs text-cthulhu-text-faint font-mono">
          Call of Cthulhu 7th Edition — Digital Investigator Sheet
          {inv.meta?.updatedAt && (
            <span className="ml-3 text-cthulhu-text-faint/60">
              Last saved: {new Date(inv.meta.updatedAt).toLocaleString()}
            </span>
          )}
        </p>
      </footer>
    </div>
  );
}
