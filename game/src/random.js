// Aurora Post — seeded random stream so screenshots and replays are reproducible.
'use strict';
var AuroraPost = window.AuroraPost || (window.AuroraPost = {});

AuroraPost.makeRandom = function makeRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  function nextFloat() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  }
  function nextInt(limit) {
    return Math.floor(nextFloat() * limit);
  }
  function pick(list) {
    return list[nextInt(list.length)];
  }
  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = nextInt(i + 1);
      const held = copy[i];
      copy[i] = copy[j];
      copy[j] = held;
    }
    return copy;
  }
  return { nextFloat, nextInt, pick, shuffle };
};

AuroraPost.seedFromText = function seedFromText(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};
