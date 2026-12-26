// Clarity wordmark. The two enamel blocks have independent layers for the title sequence.
(function (scope) {
  function clarityMark(p = 'clarity', film = false) {
    const url = key => 'url(#'+p+'-'+key+')';
    const tile = (x, sym, mass, num, title, path) => `
      <g class="block-${sym}" transform="translate(${x} 4)">
        <g class="enamel">
          <rect width="144" height="144" rx="3" fill="${url('rim')}"/>
          <rect x="1.8" y="1.8" width="140.4" height="140.4" rx="2" fill="${url('green')}"/>
          <rect x="3.9" y="3.9" width="136.2" height="136.2" rx="1.2" fill="none" stroke="#e6ffe1" stroke-width="1.7"/>
          <rect x="5.5" y="5.5" width="133" height="133" fill="none" stroke="#001d12" opacity=".5"/>
          <path d="M6 6H138V49L6 93Z" fill="${url('silk')}" opacity=".52"/>
          <rect x="5" y="5" width="134" height="134" fill="${url('glow')}" opacity=".8"/>
          <g fill="#efffec" font-family="Arial,Helvetica,sans-serif" font-weight="700">
            <text x="11" y="22.5" font-size="14.5" letter-spacing="-.35">${mass}</text>
            <text x="132" y="23.5" text-anchor="end" font-size="17">${num}</text>
            <text x="72" y="131" text-anchor="middle" font-size="10.4" letter-spacing="2.1">${title}</text>
          </g>
          <path d="${path}" transform="translate(1 2)" fill="#002615" opacity=".55" fill-rule="evenodd"/>
          <path d="${path}" fill="${url('chalk')}" fill-rule="evenodd"/>
          <rect x="4" y="4" width="136" height="136" opacity="${film?'.37':'.22'}" filter="${url('patina')}"/>
        </g>
      </g>`;
    const cl = 'M91 60H70C69 51 64 46 55 46C43 46 37 56 37 72C37 88 43 97 55 97C63 97 69 93 71 82H92C90 102 76 114 55 114C29 114 15 97 15 72C15 46 30 29 55 29C76 29 89 41 91 60ZM102 30H122V113H102Z';
    const ar = 'M10 113L37 30H64L91 113H69L64 96H36L31 113ZM41 79H60L50.5 47ZM93 52H112V63C116 55 122 50 133 51V70C119 69 113 74 113 86V113H93Z';
    const rest='M307 56H327V117H307ZM307 33H327V48H307ZM344 39H364V56H377V71H364V95Q364 104 377 102V117Q344 123 344 101V71H335V56H344ZM381 56H403L415 96L426 56H447L425 119Q419 139 407 141Q403 142 387 142V126Q404 128 404 118Z';
    return `<svg class="clarity-logo" xmlns="http://www.w3.org/2000/svg" width="452" height="152" viewBox="0 0 452 152" role="img" aria-label="Clarity">
      <title>Clarity</title>
      <defs>
        <linearGradient id="${p}-green" x2=".86" y2="1">
          <stop stop-color="#4b925c"/><stop offset=".18" stop-color="#207149"/><stop offset=".55" stop-color="#045033"/><stop offset=".92" stop-color="#062d20"/><stop offset="1" stop-color="#123d26"/>
        </linearGradient>
        <radialGradient id="${p}-glow" cx=".29" cy=".72" r=".75">
          <stop stop-color="#b5cf60" stop-opacity=".22"/><stop offset=".68" stop-color="#4ea452" stop-opacity=".03"/><stop offset="1" stop-color="#012a14" stop-opacity=".39"/>
        </radialGradient>
        <linearGradient id="${p}-rim" x2=".05" y2="1">
          <stop stop-color="#bfd7b4"/><stop offset=".23" stop-color="#3e7c50"/><stop offset="1" stop-color="#10351e"/>
        </linearGradient>
        <linearGradient id="${p}-silk" x2=".6" y2=".9">
          <stop stop-color="#e4ffc9" stop-opacity=".42"/><stop offset="1" stop-color="#ebffe3" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="${p}-chalk" x1="0" y1="0" x2=".16" y2="1">
          <stop stop-color="#fbfff0"/><stop offset=".64" stop-color="#fff"/><stop offset="1" stop-color="#dae7d5"/>
        </linearGradient>
        <filter id="${p}-patina" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="3" seed="8"/>
          <feColorMatrix values="0 0 0 0 .01  0 0 0 0 .07  0 0 0 0 .02  5.2 0 0 0 -2.54"/>
        </filter>
      </defs>
      ${tile(1,'Cl','35.45','17','CHLORINE',cl)}
      ${tile(151,'Ar','39.95','18','ARGON',ar)}
      <g class="suffix">
        <path d="${rest}" fill="${film?url('chalk'):'#0b422e'}"/>
        ${film?'<clipPath id="'+p+'-wear"><path d="'+rest+'"/></clipPath><rect x="304" y="28" width="144" height="117" opacity=".26" filter="'+url('patina')+'" clip-path="'+url('wear')+'"/>':''}
      </g>
    </svg>`;
  }
  scope.clarityMark=clarityMark;
})(globalThis);
