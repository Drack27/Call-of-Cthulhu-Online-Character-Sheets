/**
 * Standard Call of Cthulhu 7th Edition skill list.
 * baseValue = default starting percentage before occupation/personal points.
 */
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
  { name: 'Dodge',                  baseValue: 0  }, // Calculated as DEX/2 — set dynamically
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
  { name: 'Language (Own)',         baseValue: 0  }, // EDU — set dynamically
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
