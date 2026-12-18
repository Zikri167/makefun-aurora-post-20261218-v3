// Aurora Post — procedural SVG art: suit icons, the fox courier, the bear Postmaster.
'use strict';
var AuroraPost = window.AuroraPost || (window.AuroraPost = {});

AuroraPost.suitIcon = function suitIcon(suit, size) {
  const px = size || 28;
  const open = '<svg class="suit-icon" width="' + px + '" height="' + px + '" viewBox="0 0 48 48" aria-hidden="true">';
  if (suit === 'stamp') {
    return open + '<rect x="7" y="7" width="34" height="34" rx="4" fill="#fff" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>' +
      '<circle cx="24" cy="20" r="7" fill="currentColor"/><path d="M12 36 L20 27 L27 33 L31 29 L37 36 Z" fill="currentColor"/></svg>';
  }
  if (suit === 'snow') {
    return open + '<g stroke="currentColor" stroke-width="4" stroke-linecap="round">' +
      '<path d="M24 5 V43 M8 14 L40 34 M40 14 L8 34"/>' +
      '<path d="M24 5 L18 12 M24 5 L30 12 M24 43 L18 36 M24 43 L30 36"/></g></svg>';
  }
  if (suit === 'ribbon') {
    return open + '<path d="M24 22 C10 6 4 16 10 24 C4 32 12 42 24 27 C36 42 44 32 38 24 C44 16 38 6 24 22 Z" fill="currentColor"/>' +
      '<circle cx="24" cy="24" r="5" fill="#fff"/><path d="M20 29 L15 43 L22 39 L25 44 L27 30 Z" fill="currentColor" opacity=".75"/></svg>';
  }
  if (suit === 'bell') {
    return open + '<path d="M24 6 a4 4 0 1 1 0.1 0 M14 34 C14 22 17 14 24 14 C31 14 34 22 34 34 L38 39 H10 Z" fill="currentColor"/>' +
      '<circle cx="24" cy="43" r="4" fill="currentColor"/><path d="M18 22 C19 18 21 16 24 16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
  }
  return open + '<rect x="8" y="14" width="32" height="26" rx="3" fill="currentColor"/>' +
    '<path d="M8 22 H40 M24 14 V40" stroke="#fff" stroke-width="4"/>' +
    '<path d="M24 14 C16 4 8 12 15 15 C20 17 24 14 24 14 C24 14 28 17 33 15 C40 12 32 4 24 14Z" fill="currentColor"/></svg>';
};

AuroraPost.foxArt = function foxArt() {
  return '<svg class="character fox" viewBox="0 0 180 210" role="img" aria-label="Fox courier with a mail satchel">' +
    '<path d="M28 196 C8 150 34 118 62 132 C44 152 52 182 76 196 Z" fill="#e4572e"/>' +
    '<path d="M28 196 C18 172 26 150 44 140 C40 164 52 186 76 196 Z" fill="#fff3e4"/>' +
    '<ellipse cx="98" cy="158" rx="46" ry="48" fill="#f2762e"/>' +
    '<ellipse cx="98" cy="172" rx="27" ry="34" fill="#fff3e4"/>' +
    '<path d="M58 62 L48 8 L92 38 Z" fill="#e4572e"/><path d="M138 62 L148 8 L104 38 Z" fill="#e4572e"/>' +
    '<path d="M62 54 L57 24 L84 42 Z" fill="#7a2d12"/><path d="M134 54 L139 24 L112 42 Z" fill="#7a2d12"/>' +
    '<circle cx="98" cy="78" r="46" fill="#f2762e"/>' +
    '<path d="M56 88 C66 122 130 122 140 88 C128 104 68 104 56 88Z" fill="#fff3e4"/>' +
    '<circle cx="80" cy="74" r="6" fill="#263238"/><circle cx="116" cy="74" r="6" fill="#263238"/>' +
    '<circle cx="82" cy="72" r="2" fill="#fff"/><circle cx="118" cy="72" r="2" fill="#fff"/>' +
    '<ellipse cx="98" cy="96" rx="9" ry="7" fill="#263238"/>' +
    '<path d="M98 103 C98 112 88 114 84 109 M98 103 C98 112 108 114 112 109" stroke="#263238" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M52 44 C74 26 122 26 144 44 L138 60 C116 46 80 46 58 60 Z" fill="#1d7fb8"/>' +
    '<circle cx="98" cy="34" r="10" fill="#ffd166"/>' +
    '<path d="M62 126 L134 176" stroke="#7a4a21" stroke-width="10" stroke-linecap="round"/>' +
    '<rect x="104" y="150" width="58" height="44" rx="8" fill="#a9713a"/>' +
    '<path d="M104 158 L133 180 L162 158 L162 150 L104 150 Z" fill="#c98a4b"/>' +
    '<rect x="122" y="132" width="34" height="24" rx="3" fill="#fff8e7" transform="rotate(10 139 144)"/>' +
    '<circle cx="148" cy="140" r="6" fill="#e4572e"/>' +
    '<path d="M58 142 C40 150 34 166 44 176" stroke="#e4572e" stroke-width="15" fill="none" stroke-linecap="round"/></svg>';
};

AuroraPost.bearArt = function bearArt(dim) {
  const fur = dim ? '#8fa3b0' : '#f4f8fa';
  const shade = dim ? '#6d828f' : '#d7e5ec';
  return '<svg class="character bear" viewBox="0 0 190 210" role="img" aria-label="Polar bear Postmaster">' +
    '<ellipse cx="95" cy="166" rx="58" ry="46" fill="' + fur + '"/>' +
    '<ellipse cx="95" cy="178" rx="34" ry="30" fill="#fff"/>' +
    '<circle cx="48" cy="42" r="22" fill="' + fur + '"/><circle cx="142" cy="42" r="22" fill="' + fur + '"/>' +
    '<circle cx="48" cy="42" r="11" fill="' + shade + '"/><circle cx="142" cy="42" r="11" fill="' + shade + '"/>' +
    '<circle cx="95" cy="86" r="58" fill="' + fur + '"/>' +
    '<ellipse cx="95" cy="108" rx="30" ry="24" fill="#fff"/>' +
    '<circle cx="74" cy="80" r="6" fill="#263238"/><circle cx="116" cy="80" r="6" fill="#263238"/>' +
    '<circle cx="76" cy="78" r="2" fill="#fff"/><circle cx="118" cy="78" r="2" fill="#fff"/>' +
    '<ellipse cx="95" cy="100" rx="12" ry="9" fill="#263238"/>' +
    '<path d="M95 109 V116 M95 116 C88 122 80 120 78 115 M95 116 C102 122 110 120 112 115" stroke="#263238" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M48 44 C70 22 120 22 142 44 L136 58 C114 44 76 44 54 58 Z" fill="#173a5e"/>' +
    '<rect x="54" y="52" width="82" height="10" rx="5" fill="#0f2a46"/>' +
    '<circle cx="95" cy="40" r="9" fill="#ffd166"/>' +
    '<path d="M40 140 C20 152 18 174 34 184 M150 140 C170 152 172 174 156 184" stroke="' + fur + '" stroke-width="24" fill="none" stroke-linecap="round"/>' +
    '<rect x="126" y="150" width="44" height="32" rx="4" fill="#fff8e7" transform="rotate(-8 148 166)"/>' +
    '<path d="M130 156 L148 170 L166 156" stroke="#c2257a" stroke-width="3" fill="none"/></svg>';
};

AuroraPost.reindeerArt = function reindeerArt() {
  return '<svg class="reindeer" viewBox="0 0 120 90" aria-hidden="true">' +
    '<path d="M38 34 C24 22 18 8 22 2 M38 34 C30 20 34 8 44 4 M82 34 C96 22 102 8 98 2 M82 34 C90 20 86 8 76 4" stroke="#a9713a" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="60" cy="56" rx="30" ry="30" fill="#b07a45"/>' +
    '<ellipse cx="60" cy="70" rx="17" ry="14" fill="#e8c39a"/>' +
    '<circle cx="48" cy="52" r="4" fill="#263238"/><circle cx="72" cy="52" r="4" fill="#263238"/>' +
    '<circle cx="60" cy="66" r="7" fill="#e4572e"/><circle cx="58" cy="64" r="2" fill="#ffd9c9"/></svg>';
};
