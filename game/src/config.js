// Aurora Post — shared tuning: lanes, targets, suits, difficulty, scoring caps.
'use strict';
var AuroraPost = window.AuroraPost || (window.AuroraPost = {});

AuroraPost.Config = {
  title: 'AURORA POST',
  subtitle: 'Reindeer Courier Card Duel',
  handSize: 6,
  laneNames: ['Pine Route', 'Aurora Route', 'Harbour Route'],
  laneTargets: [11, 14, 17],
  targetFloor: 8,
  targetCeiling: 20,
  playerHearts: 28,
  postageStart: 3,
  postageMax: 6,
  exactDamage: 6,
  laneWinCap: 5,
  bustDamage: 3,
  pairBonus: 2,
  suits: {
    stamp:  { label: 'Stamp',  color: '#e4572e', soft: '#ffe3d3', trait: 'Pair in a lane: +2 total' },
    snow:   { label: 'Snow',   color: '#1d7fb8', soft: '#d9f1ff', trait: 'Exact target: +1 Postage' },
    ribbon: { label: 'Ribbon', color: '#c2257a', soft: '#ffd9ec', trait: 'In a run: refund 1 Postage' },
    bell:   { label: 'Bell',   color: '#b8860b', soft: '#fff0c2', trait: 'Exact target: +2 damage' },
    parcel: { label: 'Parcel', color: '#5b4bc4', soft: '#e2dcff', trait: 'Special delivery card' },
  },
  difficulties: {
    cozy:     { label: 'Cozy',     postmasterHearts: 26, aiSharpness: 0.45, note: 'A gentle first shift' },
    brisk:    { label: 'Brisk',    postmasterHearts: 32, aiSharpness: 0.85,  note: 'The regular night route' },
    blizzard: { label: 'Blizzard', postmasterHearts: 36, aiSharpness: 1.0,  note: 'He counts every stamp' },
  },
  defaultDifficulty: 'brisk',
};

AuroraPost.costForValue = function costForValue(value) {
  if (value <= 2) return 0;
  if (value <= 5) return 1;
  if (value <= 7) return 2;
  return 3;
};
