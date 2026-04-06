// Calculations
export const half = (n) => Math.floor((n || 0) / 2);
export const fifth = (n) => Math.floor((n || 0) / 5);

export const calcMaxHP = (con, siz) => Math.floor(((con || 0) + (siz || 0)) / 10);
export const calcMaxMP = (pow) => Math.floor((pow || 0) / 5);
export const calcStartSan = (pow) => pow || 0;
export const calcMaxSan = (cthulhuMythos) => 99 - (cthulhuMythos || 0);

export const calcBuildAndDB = (str, siz) => {
  const sum = (str || 0) + (siz || 0);
  if (sum <= 64)  return { build: -2, damageBonus: '-2' };
  if (sum <= 84)  return { build: -1, damageBonus: '-1' };
  if (sum <= 124) return { build:  0, damageBonus: '0' };
  if (sum <= 164) return { build:  1, damageBonus: '+1D4' };
  if (sum <= 204) return { build:  2, damageBonus: '+1D6' };
  if (sum <= 284) return { build:  3, damageBonus: '+2D6' };
  if (sum <= 364) return { build:  4, damageBonus: '+3D6' };
  if (sum <= 444) return { build:  5, damageBonus: '+4D6' };
  return              { build:  6, damageBonus: '+5D6' };
};

export const calcMovementRate = (str, dex, siz) => {
  if ((str || 0) < (siz || 0) && (dex || 0) < (siz || 0)) return 7;
  if ((str || 0) > (siz || 0) && (dex || 0) > (siz || 0)) return 9;
  return 8;
};

// Data
export const DEFAULT_SKILLS = [
  { name: 'Accounting',            baseValue: 5  },
  { name: 'Anthropology',          baseValue: 1  },
  { name: 'Appraise',              baseValue: 5  },
  { name: 'Archaeology',           baseValue: 1  },
  { name: 'Art/Craft (Acting)',     baseValue: 5  },
  { name: 'Art/Craft (Fine Art)',   baseValue: 5  },
  { name: 'Art/Craft (Photography)',baseValue: 5  },
  { name: 'Art/Craft (Other)',      baseValue: 5  },
  { name: 'Charm',                  baseValue: 15 },
  { name: 'Climb',                  baseValue: 20 },
  { name: 'Credit Rating',          baseValue: 0  },
  { name: 'Cthulhu Mythos',         baseValue: 0  },
  { name: 'Disguise',               baseValue: 5  },
  { name: 'Dodge',                  baseValue: 0  },
  { name: 'Drive Auto',             baseValue: 20 },
  { name: 'Electrical Repair',      baseValue: 10 },
  { name: 'Fast Talk',              baseValue: 5  },
  { name: 'Fighting (Brawl)',       baseValue: 25 },
  { name: 'Firearms (Handgun)',     baseValue: 20 },
  { name: 'Firearms (Rifle/Shotgun)',baseValue: 25},
  { name: 'First Aid',              baseValue: 30 },
  { name: 'History',                baseValue: 5  },
  { name: 'Intimidate',             baseValue: 15 },
  { name: 'Jump',                   baseValue: 20 },
  { name: 'Language (Latin)',       baseValue: 1  },
  { name: 'Language (Other)',       baseValue: 1  },
  { name: 'Language (Own)',         baseValue: 0  },
  { name: 'Law',                    baseValue: 5  },
  { name: 'Library Use',            baseValue: 20 },
  { name: 'Listen',                 baseValue: 20 },
  { name: 'Locksmith',              baseValue: 1  },
  { name: 'Mechanical Repair',      baseValue: 10 },
  { name: 'Medicine',               baseValue: 1  },
  { name: 'Natural World',          baseValue: 10 },
  { name: 'Navigate',               baseValue: 10 },
  { name: 'Occult',                 baseValue: 5  },
  { name: 'Operate Heavy Machinery',baseValue: 1  },
  { name: 'Persuade',               baseValue: 10 },
  { name: 'Pilot (Aircraft)',       baseValue: 1  },
  { name: 'Pilot (Boat)',           baseValue: 1  },
  { name: 'Psychology',             baseValue: 10 },
  { name: 'Psychoanalysis',         baseValue: 1  },
  { name: 'Ride',                   baseValue: 5  },
  { name: 'Science (Astronomy)',    baseValue: 1  },
  { name: 'Science (Biology)',      baseValue: 1  },
  { name: 'Science (Chemistry)',    baseValue: 1  },
  { name: 'Science (Geology)',      baseValue: 1  },
  { name: 'Science (Mathematics)',  baseValue: 10 },
  { name: 'Science (Physics)',      baseValue: 1  },
  { name: 'Sleight of Hand',        baseValue: 10 },
  { name: 'Spot Hidden',            baseValue: 25 },
  { name: 'Stealth',                baseValue: 20 },
  { name: 'Survival (Desert)',      baseValue: 10 },
  { name: 'Survival (Sea)',         baseValue: 10 },
  { name: 'Swim',                   baseValue: 20 },
  { name: 'Throw',                  baseValue: 20 },
  { name: 'Track',                  baseValue: 10 },
];

export const buildDefaultSkills = (dex = 0, edu = 0) =>
  DEFAULT_SKILLS.map(s => {
    let total = s.baseValue;
    if (s.name === 'Dodge')          total = Math.floor(dex / 2);
    if (s.name === 'Language (Own)') total = edu;
    return { ...s, total, improved: false };
  });

export const blankInvestigator = () => ({
  id: null,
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
    movementRate: '',
    damageBonus: '0',
    build: 0
  },
  skills: buildDefaultSkills(),
  weapons: [],
  background: {
    backstory: '', personalDescription: '', traits: '',
    ideologyAndBeliefs: '', significantPeople: '',
    meaningfulLocations: '', treasuredPossessions: '',
    injuriesAndScars: '', phobiasAndManias: '',
    arcaneTomesAndSpells: '', encountersWithStrangeEntities: ''
  },
  gear: { items: '', spendingLevel: '', cash: '', assets: '' }
});
