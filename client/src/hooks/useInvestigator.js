import { useState, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  calcMaxHP, calcMaxMP, calcStartSan, calcMaxSan,
  calcBuildAndDB, calcMovementRate,
} from '../utils/calculations';
import { buildDefaultSkills } from '../data/defaultSkills';

const EMPTY_WEAPON = () => ({
  id: uuidv4(),
  name: '',
  skillPercent: '',
  damage: '',
  range: '',
  attacksPerRound: '',
  ammo: '',
  malfunction: '',
});

export function blankInvestigator() {
  return {
    id: null,
    meta: { createdAt: null, updatedAt: null },
    identity: {
      name: '', player: '', occupation: '', age: '',
      sex: '', residence: '', birthplace: '',
    },
    characteristics: {
      STR: '', CON: '', SIZ: '', DEX: '',
      APP: '', INT: '', POW: '', EDU: '',
    },
    derivedAttributes: {
      hp:           { max: 0, current: 0 },
      mp:           { max: 0, current: 0 },
      sanity:       { start: 0, max: 99, current: 0 },
      luck:         { max: '', current: '' },
      movementRate: '',
      damageBonus:  '0',
      build:        0,
      cthulhuMythos: 0,
    },
    skills: buildDefaultSkills(0, 0),
    weapons: [EMPTY_WEAPON()],
    background: {
      backstory: '',
      personalDescription: '',
      traits: '',
      ideologyAndBeliefs: '',
      significantPeople: '',
      meaningfulLocations: '',
      treasuredPossessions: '',
      injuriesAndScars: '',
      phobiasAndManias: '',
      arcaneTomesAndSpells: '',
      encountersWithStrangeEntities: '',
    },
    gear: { items: '', spendingLevel: '', cash: '', assets: '' },
  };
}

export default function useInvestigator() {
  const [inv, setInv] = useState(blankInvestigator);
  const [saveStatus, setSaveStatus] = useState('idle'); // idle | saving | saved | error
  const [savedList, setSavedList] = useState([]);

  // ─── Derived auto-calculations ────────────────────────────────────────────
  const derived = useMemo(() => {
    const c = inv.characteristics;
    const num = (v) => parseInt(v, 10) || 0;
    const maxHP  = calcMaxHP(num(c.CON), num(c.SIZ));
    const maxMP  = calcMaxMP(num(c.POW));
    const startSan = calcStartSan(num(c.POW));
    const cthulhu  = inv.skills.find(s => s.name === 'Cthulhu Mythos')?.total || 0;
    const maxSan = calcMaxSan(cthulhu);
    const { build, damageBonus } = calcBuildAndDB(num(c.STR), num(c.SIZ));
    const moveRate = calcMovementRate(num(c.STR), num(c.DEX), num(c.SIZ));
    return { maxHP, maxMP, startSan, maxSan, build, damageBonus, moveRate };
  }, [inv.characteristics, inv.skills]);

  // ─── Setters ──────────────────────────────────────────────────────────────
  const setIdentity = useCallback((field, value) => {
    setInv(prev => ({ ...prev, identity: { ...prev.identity, [field]: value } }));
  }, []);

  const setCharacteristic = useCallback((stat, value) => {
    setInv(prev => ({
      ...prev,
      characteristics: { ...prev.characteristics, [stat]: value },
    }));
  }, []);

  const setDerived = useCallback((field, subfield, value) => {
    setInv(prev => ({
      ...prev,
      derivedAttributes: {
        ...prev.derivedAttributes,
        [field]: subfield
          ? { ...prev.derivedAttributes[field], [subfield]: value }
          : value,
      },
    }));
  }, []);

  const setSkillValue = useCallback((index, value) => {
    setInv(prev => {
      const skills = [...prev.skills];
      skills[index] = { ...skills[index], total: parseInt(value, 10) || 0 };
      return { ...prev, skills };
    });
  }, []);

  const toggleSkillImproved = useCallback((index) => {
    setInv(prev => {
      const skills = [...prev.skills];
      skills[index] = { ...skills[index], improved: !skills[index].improved };
      return { ...prev, skills };
    });
  }, []);

  const setWeaponField = useCallback((id, field, value) => {
    setInv(prev => ({
      ...prev,
      weapons: prev.weapons.map(w => w.id === id ? { ...w, [field]: value } : w),
    }));
  }, []);

  const addWeapon = useCallback(() => {
    setInv(prev => ({ ...prev, weapons: [...prev.weapons, EMPTY_WEAPON()] }));
  }, []);

  const removeWeapon = useCallback((id) => {
    setInv(prev => ({
      ...prev,
      weapons: prev.weapons.filter(w => w.id !== id),
    }));
  }, []);

  const setBackground = useCallback((field, value) => {
    setInv(prev => ({ ...prev, background: { ...prev.background, [field]: value } }));
  }, []);

  const setGear = useCallback((field, value) => {
    setInv(prev => ({ ...prev, gear: { ...prev.gear, [field]: value } }));
  }, []);

  // ─── API calls ────────────────────────────────────────────────────────────
  const fetchSavedList = useCallback(async () => {
    try {
      const res = await fetch('/api/investigators');
      if (!res.ok) throw new Error('Network error');
      setSavedList(await res.json());
    } catch {
      setSavedList([]);
    }
  }, []);

  const loadInvestigator = useCallback(async (id) => {
    try {
      const res = await fetch(`/api/investigators/${id}`);
      if (!res.ok) throw new Error('Not found');
      const data = await res.json();
      setInv(data);
    } catch (err) {
      console.error('Load failed', err);
    }
  }, []);

  const saveInvestigator = useCallback(async () => {
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/investigators', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inv),
      });
      if (!res.ok) throw new Error('Save failed');
      const { id, updatedAt } = await res.json();
      setInv(prev => ({
        ...prev,
        id,
        meta: { ...prev.meta, updatedAt },
      }));
      setSaveStatus('saved');
      await fetchSavedList();
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (err) {
      console.error(err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  }, [inv, fetchSavedList]);

  const newInvestigator = useCallback(() => {
    setInv(blankInvestigator());
  }, []);

  const deleteInvestigator = useCallback(async (id) => {
    try {
      await fetch(`/api/investigators/${id}`, { method: 'DELETE' });
      await fetchSavedList();
      if (inv.id === id) setInv(blankInvestigator());
    } catch (err) {
      console.error('Delete failed', err);
    }
  }, [inv.id, fetchSavedList]);

  return {
    inv,
    derived,
    saveStatus,
    savedList,
    setIdentity,
    setCharacteristic,
    setDerived,
    setSkillValue,
    toggleSkillImproved,
    setWeaponField,
    addWeapon,
    removeWeapon,
    setBackground,
    setGear,
    fetchSavedList,
    loadInvestigator,
    saveInvestigator,
    newInvestigator,
    deleteInvestigator,
  };
}
