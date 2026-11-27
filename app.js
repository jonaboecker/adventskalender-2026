(() => {
  'use strict';

  const STORAGE_SOLVED_KEY = 'bloediane_advent_2026_solved';
  const STORAGE_COOLDOWN_KEY = 'bloediane_advent_2026_cooldowns';

  // Fixed deterministic shuffle of doors 1–24 (4x6 grid)
  const DOOR_ORDER = [
    14, 3, 21, 8,
    17, 1, 12, 24,
    6, 19, 10, 4,
    22, 15, 2, 9,
    20, 7, 13, 23,
    5, 18, 11, 16
  ];

  const MONTH_NAMES_DE = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ];

  const state = {
    config: null,
    accessKey: '',
    dateParam: '',
    dateInfo: null,
    solvedDoors: new Set(),
    lastWrongMsgIndex: -1,
    activeRouteSig: null,
    activeIntervals: [],
    activeTimeouts: [],
    confettiAnimId: null
  };

  /* ========================================================================
     Inline SVG Assets (Self-generated, zero external image dependencies)
     ======================================================================== */

  const SVG = {
    neutralLock: `
      <svg viewBox="0 0 64 64" width="38" height="38" fill="none" aria-hidden="true">
        <rect x="14" y="28" width="36" height="26" rx="6" fill="#e88d9d" stroke="#6e1d2b" stroke-width="3"/>
        <path d="M22 28V20a10 10 0 0 1 20 0v8" stroke="#6e1d2b" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="32" cy="40" r="3.5" fill="#6e1d2b"/>
        <path d="M32 43.5v4.5" stroke="#6e1d2b" stroke-width="3" stroke-linecap="round"/>
      </svg>`,

    headerCat: `
      <svg class="header-cat-svg" viewBox="0 0 140 72" fill="none" aria-hidden="true">
        <!-- Festive gold stars -->
        <path d="M18 22l2 4.5 4.8.6-3.5 3.3.9 4.8L18 33l-4.2 2.2.9-4.8-3.5-3.3 4.8-.6L18 22z" fill="#ecd078" opacity="0.85"/>
        <path d="M122 20l1.8 4 4.3.5-3.1 3 .8 4.2-3.8-2-3.8 2 .8-4.2-3.1-3 4.3-.5L122 20z" fill="#ecd078" opacity="0.85"/>
        <!-- Cat head peeking -->
        <path d="M44 58c0-18 11-30 26-30s26 12 26 30" fill="#fdf7ef" stroke="#d4af37" stroke-width="2"/>
        <!-- Left ear -->
        <path d="M46 37L40 14l18 12" fill="#fdf7ef" stroke="#d4af37" stroke-width="2" stroke-linejoin="round"/>
        <path d="M47 33L43.5 19l11.5 8" fill="#f4c2c2"/>
        <!-- Right ear -->
        <path d="M94 37l6-23-18 12" fill="#fdf7ef" stroke="#d4af37" stroke-width="2" stroke-linejoin="round"/>
        <path d="M93 33l3.5-14-11.5 8" fill="#f4c2c2"/>
        <!-- Little Santa hat between ears -->
        <path d="M58 28c3-14 14-21 25-18-3 5-5 11-5 17H58z" fill="#872637" stroke="#6e1d2b" stroke-width="1.5"/>
        <circle cx="85" cy="11" r="4.5" fill="#fdf7ef" stroke="#d4af37" stroke-width="1.2"/>
        <rect x="55" y="25" width="27" height="6" rx="3" fill="#fdf7ef"/>
        <!-- Eyes -->
        <circle cx="59" cy="45" r="3.2" fill="#2b1d1d"/>
        <circle cx="81" cy="45" r="3.2" fill="#2b1d1d"/>
        <circle cx="60" cy="43.8" r="1.1" fill="#ffffff"/>
        <circle cx="82" cy="43.8" r="1.1" fill="#ffffff"/>
        <!-- Rosy cheeks -->
        <ellipse cx="52" cy="51" rx="4.2" ry="2.4" fill="#f4c2c2" opacity="0.85"/>
        <ellipse cx="88" cy="51" rx="4.2" ry="2.4" fill="#f4c2c2" opacity="0.85"/>
        <!-- Nose & mouth -->
        <path d="M67 49.5h6l-3 3.4-3-3.4z" fill="#e88d9d"/>
        <path d="M65 55c1.8 2 4 2 5 0 1 2 3.2 2 5 0" stroke="#5c4344" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Whiskers -->
        <path d="M40 47l10 1.5M39 52l11-.2M100 47l-10 1.5M101 52l-11-.2" stroke="#b59e8c" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,

    paw: (color = '#e88d9d', className = 'door-opened-paw') => `
      <svg class="${className}" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <ellipse cx="16" cy="20.5" rx="6.5" ry="5.5" fill="${color}"/>
        <circle cx="8.5" cy="13.5" r="2.6" fill="${color}"/>
        <circle cx="13.3" cy="9.8" r="2.6" fill="${color}"/>
        <circle cx="18.7" cy="9.8" r="2.6" fill="${color}"/>
        <circle cx="23.5" cy="13.5" r="2.6" fill="${color}"/>
      </svg>`,

    star: `
      <svg class="door-opened-star" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 2l2.6 5.8 6.4.8-4.7 4.4 1.2 6.3L12 16.2 6.5 19.3l1.2-6.3L3 8.6l6.4-.8L12 2z" fill="#ecd078"/>
      </svg>`,

    tooEarlyCat: `
      <svg class="too-early-illustration" viewBox="0 0 200 190" fill="none" aria-hidden="true">
        <!-- Background soft halo -->
        <circle cx="100" cy="100" r="80" fill="#fdf0f2" stroke="#f4c2c2" stroke-width="2" stroke-dasharray="6 5"/>
        <!-- Tail wagging -->
        <path d="M142 146c22-4 30-26 18-38-7-7-16 0-12 9 3 7-3 15-10 16" stroke="#d99a6c" stroke-width="11" stroke-linecap="round"/>
        <!-- Body -->
        <ellipse cx="100" cy="136" rx="42" ry="34" fill="#f3c69f" stroke="#8b5a3c" stroke-width="2.5"/>
        <ellipse cx="100" cy="142" rx="24" ry="22" fill="#fdf7ef"/>
        <!-- Pink cozy scarf -->
        <path d="M64 111c12 10 60 10 72 0 3 9 1 16-6 18-16 5-44 5-60 0-7-2-9-9-6-18z" fill="#e88d9d" stroke="#872637" stroke-width="2"/>
        <path d="M114 123l12 24-15 4-9-25z" fill="#f4c2c2" stroke="#872637" stroke-width="2" stroke-linejoin="round"/>
        <!-- Head -->
        <circle cx="100" cy="78" r="36" fill="#f3c69f" stroke="#8b5a3c" stroke-width="2.5"/>
        <!-- Ears -->
        <path d="M69 57L62 24l27 17" fill="#f3c69f" stroke="#8b5a3c" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M71 52L67 31l17 11" fill="#f4c2c2"/>
        <path d="M131 57l7-33-27 17" fill="#f3c69f" stroke="#8b5a3c" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M129 52l4-21-17 11" fill="#f4c2c2"/>
        <!-- Sassy raised eyebrows & eyes -->
        <path d="M76 66l12 3M112 69l12-4" stroke="#6e1d2b" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="83" cy="78" r="5" fill="#2b1d1d"/>
        <circle cx="117" cy="78" r="5" fill="#2b1d1d"/>
        <circle cx="84.5" cy="76.5" r="1.7" fill="#ffffff"/>
        <circle cx="118.5" cy="76.5" r="1.7" fill="#ffffff"/>
        <!-- Cheeks, nose, sassy smirk -->
        <ellipse cx="72" cy="87" rx="5.5" ry="3" fill="#e88d9d" opacity="0.65"/>
        <ellipse cx="128" cy="87" rx="5.5" ry="3" fill="#e88d9d" opacity="0.65"/>
        <path d="M96 85h8l-4 4.5-4-4.5z" fill="#e88d9d"/>
        <path d="M92 94c3 3 6 3 8 0 2 3 5 3 8 0" stroke="#5c4344" stroke-width="2" stroke-linecap="round"/>
        <!-- Whiskers -->
        <path d="M55 80l14 2M54 88l15-1M145 80l-14 2M146 88l-15-1" stroke="#8b5a3c" stroke-width="1.6" stroke-linecap="round"/>
        <!-- Raised "Stop / Wait" Paw -->
        <g transform="translate(36, 98)">
          <ellipse cx="18" cy="18" rx="13" ry="15" fill="#fdf7ef" stroke="#8b5a3c" stroke-width="2.5"/>
          <ellipse cx="18" cy="21" rx="6" ry="5" fill="#e88d9d"/>
          <circle cx="11" cy="13" r="2.3" fill="#e88d9d"/>
          <circle cx="18" cy="10.5" r="2.3" fill="#e88d9d"/>
          <circle cx="25" cy="13" r="2.3" fill="#e88d9d"/>
        </g>
        <!-- Tiny warning sparkles -->
        <path d="M162 44l2 5 5 1-3.5 3.5.8 5-4.3-2.5-4.3 2.5.8-5-3.5-3.5 5-1 2-5z" fill="#d4af37"/>
      </svg>`,

    sliderCatThumb: `
      <svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true">
        <path d="M10 21L7 6l13 9" fill="#fdf7ef" stroke="#872637" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M11 18L9.5 10l7.5 5" fill="#f4c2c2"/>
        <path d="M38 21l3-15-13 9" fill="#fdf7ef" stroke="#872637" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M37 18l1.5-8-7.5 5" fill="#f4c2c2"/>
        <circle cx="24" cy="27" r="16" fill="#fdf7ef" stroke="#872637" stroke-width="2.2"/>
        <circle cx="18" cy="25" r="2.3" fill="#2b1d1d"/>
        <circle cx="30" cy="25" r="2.3" fill="#2b1d1d"/>
        <circle cx="18.7" cy="24.3" r="0.8" fill="#fff"/>
        <circle cx="30.7" cy="24.3" r="0.8" fill="#fff"/>
        <ellipse cx="14" cy="29.5" rx="3" ry="1.7" fill="#f4c2c2"/>
        <ellipse cx="34" cy="29.5" rx="3" ry="1.7" fill="#f4c2c2"/>
        <path d="M22 29h4l-2 2.4-2-2.4z" fill="#e88d9d"/>
        <path d="M20.5 33c1.2 1.4 2.5 1.4 3.5 0 1 1.4 2.3 1.4 3.5 0" stroke="#5c4344" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,

    cheekyCatMini: `
      <svg class="feedback-cat-icon" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M7 16L5 6l9 6" fill="#fff" stroke="#872637" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M29 16l2-10-9 6" fill="#fff" stroke="#872637" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="18" cy="20" r="11" fill="#fff" stroke="#872637" stroke-width="1.8"/>
        <path d="M13 18l3 1M23 18l-3 1" stroke="#2b1d1d" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M16.5 22h3l-1.5 1.8-1.5-1.8z" fill="#e88d9d"/>
        <path d="M15 25.5c1.5-1 4.5-1 6 0" stroke="#5c4344" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,

    solutionCatGift: `
      <svg class="solution-cat-svg" viewBox="0 0 96 90" fill="none" aria-hidden="true">
        <!-- Cat peeking behind gift -->
        <path d="M28 40L24 14l17 11" fill="#fdf7ef" stroke="#d4af37" stroke-width="2" stroke-linejoin="round"/>
        <path d="M30 35l-2.5-14 10.5 7" fill="#f4c2c2"/>
        <path d="M68 40l4-26-17 11" fill="#fdf7ef" stroke="#d4af37" stroke-width="2" stroke-linejoin="round"/>
        <path d="M66 35l2.5-14-10.5 7" fill="#f4c2c2"/>
        <circle cx="48" cy="36" r="20" fill="#fdf7ef" stroke="#d4af37" stroke-width="2"/>
        <!-- Happy closed eyes ^ ^ -->
        <path d="M36 34c1.8-3 4.5-3 6 0M54 34c1.8-3 4.5-3 6 0" stroke="#2b1d1d" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="34" cy="39" rx="3.5" ry="2" fill="#f4c2c2"/>
        <ellipse cx="62" cy="39" rx="3.5" ry="2" fill="#f4c2c2"/>
        <path d="M45.5 38h5l-2.5 2.8-2.5-2.8z" fill="#e88d9d"/>
        <!-- Gift box -->
        <rect x="20" y="48" width="56" height="34" rx="6" fill="#872637" stroke="#d4af37" stroke-width="2"/>
        <rect x="17" y="44" width="62" height="10" rx="4" fill="#a22f43" stroke="#d4af37" stroke-width="2"/>
        <rect x="44" y="44" width="8" height="38" fill="#f4c2c2"/>
        <!-- Bow -->
        <path d="M48 44c-8-10-18-6-14 2 2 4 10 2 14-2zM48 44c8-10 18-6 14 2-2 4-10 2-14-2z" fill="#e88d9d" stroke="#fdf7ef" stroke-width="1.2"/>
      </svg>`,

    memoryBack: `
      <svg class="memory-back-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="2" fill="#ecd078" opacity="0.8"/>
        <circle cx="52" cy="14" r="1.8" fill="#f4c2c2" opacity="0.8"/>
        <circle cx="14" cy="52" r="1.8" fill="#f4c2c2" opacity="0.8"/>
        <circle cx="50" cy="50" r="2" fill="#ecd078" opacity="0.8"/>
        <path d="M19 29L16 14l12 8" fill="#f4c2c2" stroke="#ecd078" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M45 29l3-15-12 8" fill="#f4c2c2" stroke="#ecd078" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="32" cy="35" r="14" fill="#fdf7ef" stroke="#ecd078" stroke-width="2"/>
        <circle cx="27" cy="33" r="2" fill="#6e1d2b"/>
        <circle cx="37" cy="33" r="2" fill="#6e1d2b"/>
        <path d="M30 37h4l-2 2.2-2-2.2z" fill="#e88d9d"/>
        <path d="M28.5 41c1.5 1.4 3 1.4 3.5 0 .5 1.4 2 1.4 3.5 0" stroke="#6e1d2b" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`,

    pairBadge: (idx) => {
      const icons = [
        '<path d="M12 20s-7-4.5-7-9.5C5 7.5 7.3 5.5 9.8 5.5c1.4 0 2.2.8 2.2 1.5 0-.7.8-1.5 2.2-1.5 2.5 0 4.8 2 4.8 5 0 5-7 9.5-7 9.5z" fill="#c96678"/>',
        '<path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6-4.5-4.2 6.1-.8L12 3z" fill="#c59718"/>',
        '<g fill="#2c7a57"><ellipse cx="12" cy="15" rx="4.5" ry="3.8"/><circle cx="7" cy="10" r="1.7"/><circle cx="10.4" cy="7.8" r="1.7"/><circle cx="13.6" cy="7.8" r="1.7"/><circle cx="17" cy="10" r="1.7"/></g>',
        '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" stroke="#7d4ce0" stroke-width="2.2" stroke-linecap="round"/>',
        '<path d="M12 3l7 9-7 9-7-9 7-9z" fill="#d97742"/>',
        '<path d="M15.5 4.5a7.5 7.5 0 1 0 4 13.8A6.5 6.5 0 0 1 15.5 4.5z" fill="#2f74a3"/>',
        '<circle cx="12" cy="12" r="6" fill="#b5456c"/>',
        '<path d="M12 4a5 5 0 0 0-5 5v4l-2 3h14l-2-3V9a5 5 0 0 0-5-5zm-2 13a2 2 0 0 0 4 0" fill="#5c7c2f"/>'
      ];
      return `<svg class="memory-code-badge" viewBox="0 0 24 24" aria-hidden="true">${icons[idx % icons.length]}</svg>`;
    }
  };

  /* ========================================================================
     Utilities & Persistence
     ======================================================================== */

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMultiline(value) {
    return escapeHtml(value).replace(/\r?\n/g, '<br>');
  }

  function clearActiveTimers() {
    state.activeIntervals.forEach((id) => clearInterval(id));
    state.activeTimeouts.forEach((id) => clearTimeout(id));
    state.activeIntervals = [];
    state.activeTimeouts = [];
  }

  function trackInterval(fn, ms) {
    const id = setInterval(fn, ms);
    state.activeIntervals.push(id);
    return id;
  }

  function trackTimeout(fn, ms) {
    const id = setTimeout(fn, ms);
    state.activeTimeouts.push(id);
    return id;
  }

  function loadSolvedDoors() {
    try {
      const raw = localStorage.getItem(STORAGE_SOLVED_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return new Set();
      return new Set(parsed.map((n) => Number(n)).filter((n) => Number.isInteger(n) && n >= 1 && n <= 24));
    } catch {
      return new Set();
    }
  }

  function saveSolvedDoor(doorNum) {
    state.solvedDoors.add(doorNum);
    try {
      const sorted = Array.from(state.solvedDoors).sort((a, b) => a - b);
      localStorage.setItem(STORAGE_SOLVED_KEY, JSON.stringify(sorted));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }

  function loadCooldowns() {
    try {
      const raw = localStorage.getItem(STORAGE_COOLDOWN_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function getDoorCooldown(doorNum) {
    const map = loadCooldowns();
    const ts = Number(map[String(doorNum)] || 0);
    if (ts <= Date.now()) {
      if (map[String(doorNum)]) {
        delete map[String(doorNum)];
        saveCooldowns(map);
      }
      return 0;
    }
    return ts;
  }

  function setDoorCooldown(doorNum, untilTs) {
    const map = loadCooldowns();
    if (untilTs > Date.now()) {
      map[String(doorNum)] = untilTs;
    } else {
      delete map[String(doorNum)];
    }
    saveCooldowns(map);
  }

  function saveCooldowns(map) {
    try {
      localStorage.setItem(STORAGE_COOLDOWN_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage errors
    }
  }

  function resetAllProgress() {
    try {
      localStorage.removeItem(STORAGE_SOLVED_KEY);
      localStorage.removeItem(STORAGE_COOLDOWN_KEY);
    } catch {
      // Ignore
    }
    state.solvedDoors = new Set();
  }

  /* ========================================================================
     Date Calculation (Reference Year: 2026)
     ======================================================================== */

  function pad2(num) {
    return String(num).padStart(2, '0');
  }

  function resolveDateInfo(dateParam) {
    let year;
    let month;
    let day;

    if (typeof dateParam === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateParam.trim())) {
      const [yStr, mStr, dStr] = dateParam.trim().split('-');
      const y = Number(yStr);
      const m = Number(mStr);
      const d = Number(dStr);
      const testDate = new Date(y, m - 1, d);
      if (
        testDate.getFullYear() === y &&
        testDate.getMonth() === m - 1 &&
        testDate.getDate() === d
      ) {
        year = y;
        month = m;
        day = d;
      }
    }

    if (year === undefined) {
      const now = new Date();
      year = now.getFullYear();
      month = now.getMonth() + 1;
      day = now.getDate();
    }

    const dateStr = `${year}-${pad2(month)}-${pad2(day)}`;
    let currentDay;

    if (year < 2026 || (year === 2026 && month < 12)) {
      currentDay = 0;
    } else if (year === 2026 && month === 12) {
      currentDay = Math.min(day, 24);
    } else {
      currentDay = 24;
    }

    const formattedDe = `${day}. ${MONTH_NAMES_DE[month - 1]} ${year}`;
    return { year, month, day, dateStr, currentDay, formattedDe };
  }

  /* ========================================================================
     URL Routing & Navigation (Preserves ?key=... and ?date=...)
     ======================================================================== */

  function buildPreservedUrl(hashRoute) {
    const params = new URLSearchParams();
    if (state.accessKey) {
      params.set('key', state.accessKey);
    }
    if (state.dateParam) {
      params.set('date', state.dateParam);
    }
    const query = params.toString();
    const normalizedHash = hashRoute.startsWith('#') ? hashRoute : `#${hashRoute}`;
    return `${window.location.pathname}${query ? `?${query}` : ''}${normalizedHash}`;
  }

  function navigateTo(hashRoute) {
    const nextUrl = buildPreservedUrl(hashRoute);
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextUrl) {
      history.pushState(null, '', nextUrl);
    }
    renderCurrentRoute(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function stripResetParamFromUrl() {
    const params = new URLSearchParams(window.location.search);
    if (!params.has('reset')) return;
    params.delete('reset');
    const query = params.toString();
    const hash = window.location.hash || '#/';
    const cleanUrl = `${window.location.pathname}${query ? `?${query}` : ''}${hash}`;
    history.replaceState(null, '', cleanUrl);
  }

  function parseRouteFromHash() {
    const hash = window.location.hash || '#/';
    const doorMatch = hash.match(/^#\/door\/(\d{1,2})$/);
    if (doorMatch) {
      const doorNum = Number(doorMatch[1]);
      if (doorNum >= 1 && doorNum <= 24) {
        return { view: 'door', doorNum };
      }
    }
    const earlyMatch = hash.match(/^#\/too-early\/(\d{1,2})$/);
    if (earlyMatch) {
      const doorNum = Number(earlyMatch[1]);
      if (doorNum >= 1 && doorNum <= 24) {
        return { view: 'too-early', doorNum };
      }
    }
    return { view: 'grid' };
  }

  /* ========================================================================
     Visual Effects: Snowfall & Confetti
     ======================================================================== */

  function initSnowfall() {
    const container = document.getElementById('snowfall');
    if (!container || container.childElementCount > 0) return;

    const flakeCount = 26;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < flakeCount; i++) {
      const flake = document.createElement('span');
      flake.className = 'snowflake';
      const size = 3 + (i % 4) * 1.6;
      const left = ((i * 37) % 100) + ((i % 3) * 0.7);
      const duration = 9 + (i % 7) * 2.1;
      const delay = -((i * 1.7) % duration);
      const drift = (i % 2 === 0 ? 1 : -1) * (10 + (i % 5) * 6);
      const opacity = 0.25 + (i % 4) * 0.14;

      flake.style.width = `${size}px`;
      flake.style.height = `${size}px`;
      flake.style.left = `${Math.min(left, 98)}%`;
      flake.style.opacity = String(opacity);
      flake.style.animationDuration = `${duration}s`;
      flake.style.animationDelay = `${delay}s`;
      flake.style.setProperty('--drift', `${drift}px`);
      fragment.appendChild(flake);
    }
    container.appendChild(fragment);
  }

  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (state.confettiAnimId) {
      cancelAnimationFrame(state.confettiAnimId);
      state.confettiAnimId = null;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#d4af37', '#ecd078', '#e88d9d', '#f4c2c2', '#fdf7ef', '#2c7a57', '#9b2b3e'];
    const particles = Array.from({ length: 95 }, (_, idx) => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const speed = 5 + Math.random() * 8;
      return {
        x: width * (0.2 + Math.random() * 0.6),
        y: height * 0.35 + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        w: 6 + (idx % 5) * 1.5,
        h: 4 + (idx % 4) * 1.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        color: colors[idx % colors.length],
        alpha: 1
      };
    });

    const startTime = performance.now();
    const durationMs = 3100;

    function tick(now) {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24; // gravity
        p.vx *= 0.99;
        p.rot += p.vRot;
        if (elapsed > 2000) {
          p.alpha = Math.max(0, 1 - (elapsed - 2000) / (durationMs - 2000));
        }

        if (p.alpha > 0.02 && p.y < height + 30) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }

      if (alive && elapsed < durationMs) {
        state.confettiAnimId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
        state.confettiAnimId = null;
      }
    }

    state.confettiAnimId = requestAnimationFrame(tick);
  }

  /* ========================================================================
     Feedback & Shake Helpers
     ======================================================================== */

  function pickWrongAnswerMessage() {
    const messages = Array.isArray(state.config?.wrongAnswerMessages) && state.config.wrongAnswerMessages.length > 0
      ? state.config.wrongAnswerMessages
      : ['Miau... knapp daneben! Versuch’s nochmal.'];

    if (messages.length === 1) return messages[0];
    let idx;
    do {
      idx = Math.floor(Math.random() * messages.length);
    } while (idx === state.lastWrongMsgIndex);
    state.lastWrongMsgIndex = idx;
    return messages[idx];
  }

  function triggerShake(el) {
    if (!el) return;
    el.classList.remove('is-shaking');
    void el.offsetWidth;
    el.classList.add('is-shaking');
  }

  function showWrongFeedback(feedbackEl, shakeTargetEl) {
    triggerShake(shakeTargetEl);
    if (!feedbackEl) return;
    const msg = pickWrongAnswerMessage();
    feedbackEl.innerHTML = `${SVG.cheekyCatMini}<span>${escapeHtml(msg)}</span>`;
    feedbackEl.hidden = false;
  }

  function hideWrongFeedback(feedbackEl) {
    if (feedbackEl) {
      feedbackEl.hidden = true;
    }
  }

  /* ========================================================================
     Views: Gate (Access Denied / Config Error)
     ======================================================================== */

  function renderAccessDenied() {
    clearActiveTimers();
    document.title = 'Zugang verweigert';
    const app = document.getElementById('app');
    app.innerHTML = `
      <section class="gate-view">
        <div class="gate-card">
          <div class="gate-icon">${SVG.neutralLock}</div>
          <h1>Zugang verweigert</h1>
          <p>Für diese Seite wird ein gültiger Zugriffsschlüssel über den Link benötigt.</p>
        </div>
      </section>
    `;
  }

  function renderConfigError() {
    clearActiveTimers();
    document.title = 'Fehler beim Laden';
    const app = document.getElementById('app');
    app.innerHTML = `
      <section class="gate-view">
        <div class="gate-card">
          <div class="gate-icon">${SVG.neutralLock}</div>
          <h1>Konfiguration nicht ladbar</h1>
          <p>Die Datei <code>doors.json</code> konnte nicht geladen werden. Bitte über GitHub Pages oder einen lokalen Webserver öffnen.</p>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     View 1: Startseite / 24er-Übersicht (grid)
     ======================================================================== */

  function getGreetingForToday() {
    const greetings = state.config?.dailyGreetings || {};
    const todayKey = state.dateInfo.dateStr;
    if (typeof greetings[todayKey] === 'string' && greetings[todayKey].trim() !== '') {
      return greetings[todayKey];
    }
    return state.config?.defaultGreeting || 'Schön, dass du da bist! Jeden Tag wartet ein kleines Rätsel auf dich.';
  }

  function renderGridView() {
    clearActiveTimers();
    const app = document.getElementById('app');
    const greeting = getGreetingForToday();
    const { currentDay, formattedDe } = state.dateInfo;

    const dateBadgeText = currentDay === 0
      ? `Heute: ${formattedDe} · Start am 1. Dez`
      : `Heute: ${formattedDe}`;

    const tilesHtml = DOOR_ORDER.map((doorNum) => {
      const isSolved = state.solvedDoors.has(doorNum);
      if (isSolved) {
        return `
          <button
            type="button"
            class="door-tile door-tile--opened"
            data-door="${doorNum}"
            aria-label="Türchen ${doorNum} (bereits geöffnet)"
          >
            ${SVG.star}
            <div class="door-opened-inner">
              ${SVG.paw('#f4c2c2')}
              <span class="door-number">${doorNum}</span>
            </div>
          </button>`;
      }

      // IMPORTANT: Closed tiles for past-unsolved, today-unsolved, and future doors
      // MUST look and behave identically in the grid!
      return `
        <button
          type="button"
          class="door-tile door-tile--closed"
          data-door="${doorNum}"
          aria-label="Türchen ${doorNum}"
        >
          <span class="door-number">${doorNum}</span>
          <span class="door-corner-dot" aria-hidden="true"></span>
        </button>`;
    }).join('');

    app.innerHTML = `
      <section class="grid-view">
        <header class="calendar-header">
          <div class="header-cat-badge">${SVG.headerCat}</div>
          <h1 class="calendar-title">Blödianes Adventskalender 2026</h1>
          <div class="calendar-date-pill">${escapeHtml(dateBadgeText)}</div>
        </header>

        <div class="greeting-box" role="note" aria-label="Tagesgruß">
          ${SVG.paw('#e88d9d', 'greeting-paw')}
          <p class="greeting-text">${formatMultiline(greeting)}</p>
        </div>

        <div class="doors-grid" role="list" aria-label="24 Adventskalender-Türchen">
          ${tilesHtml}
        </div>

        <p class="grid-footer-note">Gelöst: ${state.solvedDoors.size} von 24 Türchen</p>
      </section>
    `;

    app.querySelectorAll('.door-tile').forEach((btn) => {
      btn.addEventListener('click', () => {
        const doorNum = Number(btn.dataset.door);
        if (doorNum > state.dateInfo.currentDay) {
          navigateTo(`#/too-early/${doorNum}`);
        } else {
          navigateTo(`#/door/${doorNum}`);
        }
      });
    });
  }

  /* ========================================================================
     View 2: Zukunfts-Fehlerseite (too-early)
     ======================================================================== */

  function renderTooEarlyView(doorNum) {
    clearActiveTimers();
    const app = document.getElementById('app');
    const { currentDay } = state.dateInfo;
    const dateHint = currentDay === 0
      ? 'Der Adventskalender startet erst am 1. Dezember 2026.'
      : `Heute ist erst der ${currentDay}. Dezember 2026.`;

    app.innerHTML = `
      <section class="too-early-view">
        <div class="card too-early-card">
          ${SVG.tooEarlyCat}
          <span class="too-early-badge">Türchen ${doorNum}</span>
          <h1 class="too-early-title">Noch nicht neugierig werden!</h1>
          <p class="too-early-text">
            „Nun mal langsam, junges Fräulein! Schau mal auf den Kalender, welchen Tag wir heute haben.“
          </p>
          <p class="too-early-date-hint">${escapeHtml(dateHint)}</p>
          <button type="button" class="btn btn-primary" id="too-early-back-btn">
            Zurück zur Übersicht
          </button>
        </div>
      </section>
    `;

    document.getElementById('too-early-back-btn').addEventListener('click', () => {
      navigateTo('#/');
    });
  }

  /* ========================================================================
     View 3: Türchen-Detailseite (door-detail) & 6 Puzzle Engines
     ======================================================================== */

  function getDoorConfig(doorNum) {
    const doors = Array.isArray(state.config?.doors) ? state.config.doors : [];
    return doors.find((d) => Number(d.day) === doorNum) || null;
  }

  function getPuzzleTypeLabel(type) {
    switch (type) {
      case 'text': return 'Text- & Insider-Rätsel';
      case 'image': return 'Bilderrätsel';
      case 'multiple_choice': return 'Multiple Choice';
      case 'slider': return 'Schätz-Rätsel';
      case 'challenge': return 'Real-Life-Challenge';
      case 'memory': return 'Katzen-Memory';
      default: return 'Tagesrätsel';
    }
  }

  function renderDoorDetailView(doorNum) {
    clearActiveTimers();
    if (doorNum > state.dateInfo.currentDay) {
      renderTooEarlyView(doorNum);
      return;
    }

    const door = getDoorConfig(doorNum);
    const app = document.getElementById('app');

    if (!door) {
      app.innerHTML = `
        <section class="detail-view">
          <div class="detail-topbar">
            <button type="button" class="btn btn-back" id="detail-back-top">← Zurück zur Übersicht</button>
            <div class="door-title-pill">Türchen ${doorNum}</div>
          </div>
          <div class="card">
            <p class="puzzle-question">Für Türchen ${doorNum} wurde noch kein Eintrag in <code>doors.json</code> angelegt.</p>
          </div>
        </section>
      `;
      document.getElementById('detail-back-top').addEventListener('click', () => navigateTo('#/'));
      return;
    }

    const isAlreadySolved = state.solvedDoors.has(doorNum);
    const solutionText = door.solutionText || 'Überraschung freigeschaltet!';

    app.innerHTML = `
      <section class="detail-view">
        <div class="detail-topbar">
          <button type="button" class="btn btn-back" id="detail-back-top">← Zurück zur Übersicht</button>
          <div class="door-title-pill">Türchen ${doorNum}</div>
        </div>

        ${isAlreadySolved ? `
          <div class="solved-banner" id="solved-banner">
            <div class="solved-banner-head">
              <span class="solved-banner-label">
                ${SVG.paw('#1f6643', '')}
                <span>Dieses Türchen hast du schon gelöst!</span>
              </span>
            </div>
            <button type="button" class="btn btn-gold" id="direct-solution-btn" aria-expanded="false" aria-controls="solution-box">
              Direkt zur Lösung
            </button>
          </div>
        ` : ''}

        <div class="solution-box" id="solution-box" hidden>
          ${SVG.solutionCatGift}
          <h2 class="solution-title">Päckchen-Auflösung 🎁</h2>
          <div class="solution-content">${formatMultiline(solutionText)}</div>
        </div>

        <div class="card puzzle-card" id="puzzle-card">
          <span class="puzzle-type-badge">${escapeHtml(door.badgeLabel || getPuzzleTypeLabel(door.type))}</span>
          <div id="puzzle-body"></div>
          <div class="feedback-bubble" id="wrong-feedback" hidden role="alert"></div>
        </div>

        <button type="button" class="btn btn-back btn-back-full" id="detail-back-bottom">
          Zurück zur Übersicht
        </button>
      </section>
    `;

    document.getElementById('detail-back-top').addEventListener('click', () => navigateTo('#/'));
    document.getElementById('detail-back-bottom').addEventListener('click', () => navigateTo('#/'));

    const solutionBox = document.getElementById('solution-box');
    const directBtn = document.getElementById('direct-solution-btn');
    if (directBtn && solutionBox) {
      directBtn.addEventListener('click', () => {
        const willShow = solutionBox.hidden;
        solutionBox.hidden = !willShow;
        directBtn.setAttribute('aria-expanded', String(willShow));
        directBtn.textContent = willShow ? 'Lösung ausblenden' : 'Direkt zur Lösung';
        if (willShow) {
          solutionBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    const onSolved = () => {
      saveSolvedDoor(doorNum);
      setDoorCooldown(doorNum, 0);
      hideWrongFeedback(document.getElementById('wrong-feedback'));
      launchConfetti();

      solutionBox.hidden = false;
      if (directBtn) {
        directBtn.setAttribute('aria-expanded', 'true');
        directBtn.textContent = 'Lösung ausblenden';
      }
      solutionBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    const puzzleBody = document.getElementById('puzzle-body');
    const feedbackEl = document.getElementById('wrong-feedback');

    switch (door.type) {
      case 'text':
        mountTextPuzzle(puzzleBody, door, feedbackEl, onSolved, false);
        break;
      case 'image':
        mountImagePuzzle(puzzleBody, door, feedbackEl, onSolved);
        break;
      case 'multiple_choice':
        mountMultipleChoicePuzzle(puzzleBody, door, feedbackEl, onSolved);
        break;
      case 'slider':
        mountSliderPuzzle(puzzleBody, door, feedbackEl, onSolved);
        break;
      case 'challenge':
        mountTextPuzzle(puzzleBody, door, feedbackEl, onSolved, true);
        break;
      case 'memory':
        mountMemoryPuzzle(puzzleBody, door, feedbackEl, onSolved);
        break;
      default:
        puzzleBody.innerHTML = `<p class="puzzle-question">Unbekannter Rätseltyp: ${escapeHtml(door.type)}</p>`;
    }
  }

  /* ========================================================================
     Puzzle Type 1 & 5: Text-Answer & Real-Life-Challenge
     ======================================================================== */

  function isTextAnswerMatch(rawInput, acceptedAnswers, exactMatch = false) {
    const normalizedInput = String(rawInput || '').trim().toLowerCase();
    if (!normalizedInput) return false;
    const list = Array.isArray(acceptedAnswers) ? acceptedAnswers : [];
    return list.some((ans) => {
      const normalizedAns = String(ans || '').trim().toLowerCase();
      if (!normalizedAns) return false;
      return exactMatch
        ? normalizedInput === normalizedAns
        : normalizedInput.includes(normalizedAns);
    });
  }

  function mountTextPuzzle(container, door, feedbackEl, onSolved, isChallenge) {
    const btnLabel = isChallenge ? 'Code prüfen' : 'Prüfen';
    const placeholder = isChallenge ? 'Geheimes Codewort eingeben…' : 'Deine Antwort…';

    container.innerHTML = `
      ${isChallenge
        ? `<div class="challenge-mission-box">
             <p class="puzzle-question">${formatMultiline(door.question)}</p>
             <p class="challenge-hint">Erfülle die Aufgabe und gib danach das geheime Codewort ein.</p>
           </div>`
        : `<p class="puzzle-question">${formatMultiline(door.question)}</p>`
      }
      <form class="puzzle-form" id="text-puzzle-form" novalidate>
        <input
          type="text"
          class="text-input"
          id="text-puzzle-input"
          placeholder="${escapeHtml(placeholder)}"
          autocomplete="off"
          autocapitalize="none"
          spellcheck="false"
        >
        <button type="submit" class="btn btn-primary">${escapeHtml(btnLabel)}</button>
      </form>
    `;

    const form = container.querySelector('#text-puzzle-form');
    const input = container.querySelector('#text-puzzle-input');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (isTextAnswerMatch(input.value, door.acceptedAnswers, isChallenge)) {
        onSolved();
      } else {
        showWrongFeedback(feedbackEl, input);
        input.focus();
      }
    });
  }

  /* ========================================================================
     Puzzle Type 2: Image Puzzle (Bilderrätsel)
     ======================================================================== */

  function mountImagePuzzle(container, door, feedbackEl, onSolved) {
    container.innerHTML = `
      <div class="puzzle-image-frame">
        <img
          class="puzzle-image"
          src="${escapeHtml(door.imagePath || '')}"
          alt="Rätselbild zu Türchen ${escapeHtml(door.day)}"
        >
      </div>
      <p class="puzzle-question">${formatMultiline(door.question)}</p>
      <form class="puzzle-form" id="image-puzzle-form" novalidate>
        <input
          type="text"
          class="text-input"
          id="image-puzzle-input"
          placeholder="Was erkennst du?"
          autocomplete="off"
          autocapitalize="none"
          spellcheck="false"
        >
        <button type="submit" class="btn btn-primary">Prüfen</button>
      </form>
    `;

    const form = container.querySelector('#image-puzzle-form');
    const input = container.querySelector('#image-puzzle-input');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (isTextAnswerMatch(input.value, door.acceptedAnswers, false)) {
        onSolved();
      } else {
        showWrongFeedback(feedbackEl, input);
        input.focus();
      }
    });
  }

  /* ========================================================================
     Puzzle Type 3: Multiple Choice with 60s Persistent Cooldown
     ======================================================================== */

  function formatCountdown(seconds) {
    const clamped = Math.max(0, Math.min(59, seconds));
    return `00:${pad2(clamped)}`;
  }

  function mountMultipleChoicePuzzle(container, door, feedbackEl, onSolved) {
    const options = Array.isArray(door.options) ? door.options : [];
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    const isCorrectOption = (idx, text) => {
      if (typeof door.correctIndex === 'number') {
        return idx === door.correctIndex;
      }
      if (typeof door.correctAnswer === 'string') {
        return String(text).trim().toLowerCase() === door.correctAnswer.trim().toLowerCase();
      }
      return false;
    };

    container.innerHTML = `
      <p class="puzzle-question">${formatMultiline(door.question)}</p>
      <div class="mc-options" id="mc-options">
        ${options.map((opt, idx) => `
          <button type="button" class="mc-option-btn" data-index="${idx}">
            <span class="mc-option-letter">${letters[idx] || idx + 1}</span>
            <span>${escapeHtml(opt)}</span>
          </button>
        `).join('')}
      </div>
      <div class="cooldown-box" id="mc-cooldown-box" hidden aria-live="polite">
        <span>🐾 Kurze Denkpause nach falscher Antwort:</span>
        <span class="cooldown-timer" id="mc-cooldown-timer">00:59</span>
      </div>
    `;

    const optionsWrap = container.querySelector('#mc-options');
    const optionButtons = Array.from(container.querySelectorAll('.mc-option-btn'));
    const cooldownBox = container.querySelector('#mc-cooldown-box');
    const cooldownTimer = container.querySelector('#mc-cooldown-timer');
    let cooldownInterval = null;

    const setButtonsDisabled = (disabled) => {
      optionButtons.forEach((b) => {
        b.disabled = disabled;
      });
    };

    const stopCooldownInterval = () => {
      if (cooldownInterval) {
        clearInterval(cooldownInterval);
        cooldownInterval = null;
      }
    };

    const startCooldownCountdown = (untilTs) => {
      stopCooldownInterval();
      setButtonsDisabled(true);
      cooldownBox.hidden = false;

      const updateTick = () => {
        const remainingMs = untilTs - Date.now();
        if (remainingMs <= 0) {
          stopCooldownInterval();
          setDoorCooldown(door.day, 0);
          cooldownBox.hidden = true;
          setButtonsDisabled(false);
          optionButtons.forEach((b) => b.classList.remove('is-wrong'));
          return;
        }
        const secs = Math.floor(remainingMs / 1000);
        cooldownTimer.textContent = formatCountdown(secs);
      };

      updateTick();
      cooldownInterval = trackInterval(updateTick, 250);
    };

    const existingCooldown = getDoorCooldown(door.day);
    if (existingCooldown > Date.now()) {
      startCooldownCountdown(existingCooldown);
    }

    optionButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const activeCooldown = getDoorCooldown(door.day);
        if (activeCooldown > Date.now()) {
          startCooldownCountdown(activeCooldown);
          return;
        }

        const idx = Number(btn.dataset.index);
        const text = options[idx];
        optionButtons.forEach((b) => b.classList.remove('is-wrong', 'is-correct'));

        if (isCorrectOption(idx, text)) {
          btn.classList.add('is-correct');
          onSolved();
        } else {
          btn.classList.add('is-wrong');
          showWrongFeedback(feedbackEl, optionsWrap);
          const untilTs = Date.now() + 60 * 1000;
          setDoorCooldown(door.day, untilTs);
          startCooldownCountdown(untilTs);
        }
      });
    });
  }

  /* ========================================================================
     Puzzle Type 4: Cat-Head Estimation Slider
     ======================================================================== */

  function mountSliderPuzzle(container, door, feedbackEl, onSolved) {
    const min = Number.isFinite(Number(door.min)) ? Number(door.min) : 0;
    const max = Number.isFinite(Number(door.max)) ? Number(door.max) : 100;
    const step = Number.isFinite(Number(door.step)) && Number(door.step) > 0 ? Number(door.step) : 1;
    const unit = door.unit ? String(door.unit) : '';
    const targetValue = Number(door.targetValue ?? 0);
    const tolerance = Number.isFinite(Number(door.tolerance)) ? Number(door.tolerance) : 0;

    const rawMid = min + (max - min) / 2;
    const snappedMid = min + Math.round((rawMid - min) / step) * step;
    const initialValue = Number.isFinite(Number(door.initialValue)) ? Number(door.initialValue) : snappedMid;

    const decimals = (String(step).split('.')[1] || '').length;
    const formatVal = (val) => (decimals > 0 ? Number(val).toFixed(decimals) : String(Math.round(val)));

    container.innerHTML = `
      <p class="puzzle-question">${formatMultiline(door.question)}</p>
      <div class="slider-wrapper" id="slider-wrapper">
        <div class="slider-value-readout">
          <span id="slider-current-val">${escapeHtml(formatVal(initialValue))}</span>
          ${unit ? `<span class="slider-unit">${escapeHtml(unit)}</span>` : ''}
        </div>
        <div class="slider-track-container">
          <div class="slider-track-bg">
            <div class="slider-track-fill" id="slider-track-fill"></div>
          </div>
          <input
            type="range"
            class="slider-input"
            id="slider-input"
            min="${escapeHtml(min)}"
            max="${escapeHtml(max)}"
            step="${escapeHtml(step)}"
            value="${escapeHtml(initialValue)}"
            aria-label="Schätzwert auswählen"
          >
          <span class="slider-cat-thumb" id="slider-cat-thumb">${SVG.sliderCatThumb}</span>
        </div>
        <div class="slider-bounds">
          <span>${escapeHtml(formatVal(min))}${unit ? ` ${escapeHtml(unit)}` : ''}</span>
          <span>${escapeHtml(formatVal(max))}${unit ? ` ${escapeHtml(unit)}` : ''}</span>
        </div>
      </div>
      <button type="button" class="btn btn-primary" id="slider-submit-btn">Antwort prüfen</button>
    `;

    const sliderInput = container.querySelector('#slider-input');
    const currentValEl = container.querySelector('#slider-current-val');
    const fillEl = container.querySelector('#slider-track-fill');
    const thumbEl = container.querySelector('#slider-cat-thumb');
    const wrapperEl = container.querySelector('#slider-wrapper');
    const submitBtn = container.querySelector('#slider-submit-btn');

    const syncThumb = () => {
      const val = Number(sliderInput.value);
      const ratio = max > min ? (val - min) / (max - min) : 0;
      currentValEl.textContent = formatVal(val);
      fillEl.style.width = `${ratio * 100}%`;
      // Thumb center matches native 44px thumb travel: 22px .. calc(100% - 22px)
      thumbEl.style.left = `calc(${ratio * 100}% + ${(0.5 - ratio) * 44}px)`;
    };

    syncThumb();
    sliderInput.addEventListener('input', syncThumb);

    submitBtn.addEventListener('click', () => {
      const userVal = Number(sliderInput.value);
      if (Math.abs(userVal - targetValue) <= tolerance + 1e-9) {
        onSolved();
      } else {
        showWrongFeedback(feedbackEl, wrapperEl);
      }
    });
  }

  /* ========================================================================
     Puzzle Type 6: Cat Memory with Two-Stage Code Reveal
     ======================================================================== */

  function shuffleArray(items) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function mountMemoryPuzzle(container, door, feedbackEl, onSolved) {
    const pairs = Array.isArray(door.pairs) ? door.pairs : [];
    const totalCards = pairs.length * 2;

    let gridClass = 'memory-grid';
    if (totalCards <= 4) {
      gridClass += ' memory-grid--cols-2';
    } else if (totalCards === 8 || totalCards === 16 || (totalCards > 12 && totalCards % 3 !== 0)) {
      gridClass += ' memory-grid--cols-4';
    }

    container.innerHTML = `
      <p class="puzzle-question">${formatMultiline(door.question)}</p>
      <div class="memory-status-bar">
        <span id="memory-progress">Gefunden: 0 von ${pairs.length} Pärchen</span>
        <button type="button" class="memory-reset-link" id="memory-reshuffle-btn">Neu mischen</button>
      </div>
      <div class="${gridClass}" id="memory-grid" role="group" aria-label="Memory-Karten"></div>
      <div class="memory-code-stage" id="memory-code-stage" hidden>
        <p class="memory-code-hint">
          ✨ Alle Pärchen gefunden! Jede Paargruppe hat ein eigenes Symbol & eine Farbe – setze den Code zusammen:
        </p>
        <form class="puzzle-form" id="memory-code-form" novalidate>
          <input
            type="text"
            class="text-input"
            id="memory-code-input"
            placeholder="Lösungscode eingeben…"
            autocomplete="off"
            autocapitalize="none"
            spellcheck="false"
          >
          <button type="submit" class="btn btn-primary">Code prüfen</button>
        </form>
      </div>
    `;

    const gridEl = container.querySelector('#memory-grid');
    const progressEl = container.querySelector('#memory-progress');
    const reshuffleBtn = container.querySelector('#memory-reshuffle-btn');
    const codeStageEl = container.querySelector('#memory-code-stage');
    const codeForm = container.querySelector('#memory-code-form');
    const codeInput = container.querySelector('#memory-code-input');

    let deck = [];
    let flippedIndices = [];
    let matchedPairIds = new Set();
    let boardLocked = false;
    let stage2Active = false;

    const buildDeck = () => {
      const rawCards = [];
      pairs.forEach((pair, pairIdx) => {
        rawCards.push({
          pairIdx,
          role: 'position',
          imagePath: pair.imagePath,
          label: pair.positionLabel
        });
        rawCards.push({
          pairIdx,
          role: 'value',
          imagePath: pair.imagePath,
          label: pair.valueLabel
        });
      });
      return shuffleArray(rawCards);
    };

    const renderBoard = () => {
      deck = buildDeck();
      flippedIndices = [];
      matchedPairIds = new Set();
      boardLocked = false;
      stage2Active = false;
      codeStageEl.hidden = true;
      hideWrongFeedback(feedbackEl);
      progressEl.textContent = `Gefunden: 0 von ${pairs.length} Pärchen`;

      gridEl.innerHTML = deck.map((card, idx) => `
        <button
          type="button"
          class="memory-card"
          data-idx="${idx}"
          aria-label="Memory-Karte ${idx + 1}"
        >
          <div class="memory-card-inner">
            <div class="memory-face memory-face--back">
              ${SVG.memoryBack}
            </div>
            <div class="memory-face memory-face--front">
              <img class="memory-photo" src="${escapeHtml(card.imagePath)}" alt="Memory-Motiv">
            </div>
          </div>
        </button>
      `).join('');

      gridEl.querySelectorAll('.memory-card').forEach((cardBtn) => {
        cardBtn.addEventListener('click', () => handleCardTap(cardBtn));
      });
    };

    const revealCodeCards = () => {
      stage2Active = true;
      const cardEls = gridEl.querySelectorAll('.memory-card');
      cardEls.forEach((cardBtn, idx) => {
        const card = deck[idx];
        const frontFace = cardBtn.querySelector('.memory-face--front');
        const themeClass = `pair-theme-${card.pairIdx % 8}`;
        const labelHtml = card.role === 'position'
          ? `<span class="memory-code-position">${escapeHtml(card.label)}</span>`
          : `<span class="memory-code-value">${escapeHtml(card.label)}</span>`;

        frontFace.className = `memory-face memory-face--front memory-face--code ${themeClass}`;
        frontFace.innerHTML = `
          ${SVG.pairBadge(card.pairIdx)}
          ${labelHtml}
        `;
        cardBtn.classList.add('is-revealed');
        cardBtn.setAttribute('aria-label', `${card.label}`);
      });

      progressEl.textContent = 'Alle Pärchen gefunden! Code enthüllt:';
      codeStageEl.hidden = false;
    };

    const handleCardTap = (cardBtn) => {
      if (boardLocked || stage2Active) return;
      const idx = Number(cardBtn.dataset.idx);
      const card = deck[idx];

      if (matchedPairIds.has(card.pairIdx) || flippedIndices.includes(idx)) {
        return;
      }

      cardBtn.classList.add('is-flipped');
      flippedIndices.push(idx);

      if (flippedIndices.length < 2) return;

      const [firstIdx, secondIdx] = flippedIndices;
      const firstCard = deck[firstIdx];
      const secondCard = deck[secondIdx];
      const firstEl = gridEl.querySelector(`.memory-card[data-idx="${firstIdx}"]`);
      const secondEl = gridEl.querySelector(`.memory-card[data-idx="${secondIdx}"]`);

      if (firstCard.pairIdx === secondCard.pairIdx) {
        matchedPairIds.add(firstCard.pairIdx);
        firstEl.classList.add('is-matched');
        secondEl.classList.add('is-matched');
        flippedIndices = [];
        progressEl.textContent = `Gefunden: ${matchedPairIds.size} von ${pairs.length} Pärchen`;

        if (matchedPairIds.size === pairs.length) {
          boardLocked = true;
          trackTimeout(() => {
            boardLocked = false;
            revealCodeCards();
          }, 650);
        }
      } else {
        boardLocked = true;
        trackTimeout(() => {
          firstEl.classList.remove('is-flipped');
          secondEl.classList.remove('is-flipped');
          flippedIndices = [];
          boardLocked = false;
        }, 800);
      }
    };

    reshuffleBtn.addEventListener('click', renderBoard);

    codeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = codeInput.value.trim().toLowerCase();
      const compact = raw.replace(/\s+/g, '');
      const list = Array.isArray(door.acceptedAnswers) ? door.acceptedAnswers : [];
      const ok = raw.length > 0 && list.some((ans) => {
        const expected = String(ans || '').trim().toLowerCase();
        return expected.length > 0 && (raw === expected || compact === expected.replace(/\s+/g, ''));
      });

      if (ok) {
        onSolved();
      } else {
        showWrongFeedback(feedbackEl, codeInput);
        codeInput.focus();
      }
    });

    if (pairs.length > 0) {
      renderBoard();
    } else {
      gridEl.innerHTML = '<p>Keine Memory-Pärchen konfiguriert.</p>';
    }
  }

  /* ========================================================================
     Router & Bootstrap
     ======================================================================== */

  function renderCurrentRoute(force = false) {
    const sig = window.location.hash || '#/';
    if (!force && sig === state.activeRouteSig) {
      return;
    }
    state.activeRouteSig = sig;
    const route = parseRouteFromHash();
    if (route.view === 'door') {
      renderDoorDetailView(route.doorNum);
    } else if (route.view === 'too-early') {
      renderTooEarlyView(route.doorNum);
    } else {
      renderGridView();
    }
  }

  async function initApp() {
    initSnowfall();

    const params = new URLSearchParams(window.location.search);
    const providedKey = params.get('key') || '';
    const dateParam = params.get('date') || '';
    const resetParam = params.get('reset') || '';

    let config;
    try {
      const response = await fetch('doors.json', { cache: 'no-cache' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      config = await response.json();
    } catch {
      renderConfigError();
      return;
    }

    if (!config || typeof config.accessKey !== 'string' || providedKey !== config.accessKey) {
      renderAccessDenied();
      return;
    }

    state.config = config;
    state.accessKey = providedKey;
    state.dateParam = dateParam;
    state.dateInfo = resolveDateInfo(dateParam);

    if (resetParam === '1') {
      resetAllProgress();
      stripResetParamFromUrl();
    } else {
      state.solvedDoors = loadSolvedDoors();
    }

    document.title = 'Blödianes Adventskalender 2026';

    window.addEventListener('hashchange', () => renderCurrentRoute(false));
    window.addEventListener('popstate', () => renderCurrentRoute(false));

    renderCurrentRoute(true);
  }

  document.addEventListener('DOMContentLoaded', initApp);
})();
