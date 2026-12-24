/* Alton Towers - Ride Rescue :: core data and step builders */
'use strict';

window.OPM = window.OPM || {};

(function () {
  const MAP_W = 1600;
  const MAP_H = 791;

  const SEVERITY = [
    {
      key: 'minor', name: 'Minor', color: '#4fb3ff', timeLimit: 75, response: 45,
      baseXp: 30, mistakeLimit: 4,
      desc: 'Loose parts, sensors and warning lights. Ride is closed until checked.'
    },
    {
      key: 'medium', name: 'Medium', color: '#ffbf3f', timeLimit: 105, response: 42,
      baseXp: 55, mistakeLimit: 4,
      desc: 'A ride stall, brake or control fault. Guests may be on board.'
    },
    {
      key: 'major', name: 'Major', color: '#ff7a2f', timeLimit: 145, response: 38,
      baseXp: 95, mistakeLimit: 4,
      desc: 'Stuck trains, evacuations and recovery work. Requires a Senior Technician.'
    },
    {
      key: 'critical', name: 'Critical', color: '#ff3b4e', timeLimit: 185, response: 32,
      baseXp: 150, mistakeLimit: 3,
      desc: 'Injuries, fire, collisions or water rescue. Emergency services needed. A failed critical job means arrest.'
    }
  ];

  const RANKS = [
    {
      name: 'Trainee', short: 'Trainee', xp: 0, color: '#8fa9c9',
      unlocks: 'Minor faults only',
      blurb: 'You handle sensors, warning lights and small mechanical faults.'
    },
    {
      name: 'Technician', short: 'Technician', xp: 90, color: '#3ec6d8',
      unlocks: 'Minor + Medium faults',
      blurb: 'You can now take on ride stalls, brake faults and control errors.'
    },
    {
      name: 'Senior Technician', short: 'Senior', xp: 250, color: '#f2b632',
      unlocks: 'Minor + Medium + Major faults',
      blurb: 'Evacuations and stuck trains are yours. The pressure rises.'
    },
    {
      name: 'Incident Lead', short: 'Lead', xp: 520, color: '#ff5a4f',
      unlocks: 'All incidents, including Critical',
      blurb: 'You lead critical incidents and work beside emergency services.'
    }
  ];

  const RIDES = [
    {
      id: 'nemesis-reborn', name: 'Nemesis Reborn', area: 'Forbidden Valley', type: 'Inverted coaster',
      img: '../assets/rides/nemesis-reborn.jpg', x: 18.75, y: 55.63,
      blurb: 'The resort\'s iconic inverted coaster. Riders dangle beneath the rails through the pit, past the alien creature.',
      fact: 'Opened in 1994 as Nemesis. Reborn as Nemesis Reborn in 2024.'
    },
    {
      id: 'the-smiler', name: 'The Smiler', area: 'X-Sector', type: 'Steel coaster',
      img: '../assets/rides/the-smiler.jpg', x: 79.06, y: 36.03,
      blurb: 'A twisting steel coaster with 14 inversions and the yellow Marmaliser structure at its heart.',
      fact: 'Holds the world record for the most inversions on a roller coaster.'
    },
    {
      id: 'oblivion', name: 'Oblivion', area: 'X-Sector', type: 'Dive coaster',
      img: '../assets/rides/oblivion.jpg', x: 78.75, y: 24.65,
      blurb: 'A dive coaster with a vertical drop into an underground tunnel.',
      fact: 'Opened in 1998 and was the world\'s first vertical drop coaster.'
    },
    {
      id: 'wicker-man', name: 'Wicker Man', area: 'Mutiny Bay', type: 'Wooden coaster',
      img: '../assets/rides/wicker-man.jpg', x: 51.9, y: 67.64,
      blurb: 'A wooden coaster that races through a giant wicker effigy with smoke and fire effects.',
      fact: 'Opened in 2018. Its fire effects make it a top priority for fire watches.'
    },
    {
      id: 'galactica', name: 'Galactica', area: 'Forbidden Valley', type: 'Flying coaster',
      img: '../assets/rides/galactica.jpg', x: 18.44, y: 32.24,
      blurb: 'Riders lie face down in flying position as the coaster twists along its blue track.',
      fact: 'Opened in 2002 as Air. Reborn as Galactica in 2016.'
    },
    {
      id: 'rita', name: 'Rita', area: 'Dark Forest', type: 'Launch coaster',
      img: '../assets/rides/rita.jpg', x: 53.75, y: 18.71,
      blurb: 'A high-speed launch coaster that rockets out of the station and through the forest.',
      fact: 'Opened in 2005 as Rita - Queen of Speed.'
    },
    {
      id: 'thirteen', name: 'Thirteen', area: 'Dark Forest', type: 'Family thrill coaster',
      img: '../assets/rides/thirteen.jpg', x: 49.38, y: 12.01,
      blurb: 'A family coaster through the Dark Forest with a vertical lift and a drop track in the crypt.',
      fact: 'Opened in 2010. In the crypt, the track drops beneath the train.'
    },
    {
      id: 'congo-river-rapids', name: 'Congo River Rapids', area: 'Katanga Canyon', type: 'River rapids',
      img: '../assets/rides/congo-river-rapids.jpg', x: 47.19, y: 79.01,
      blurb: 'Circular rafts spin through fast water channels and waterfalls.',
      fact: 'Opened in 1986 as one of the first river rapids rides in Europe.'
    },
    {
      id: 'curse-at-alton-manor', name: 'The Curse at Alton Manor', area: 'Gloomy Wood', type: 'Dark ride',
      img: '../assets/rides/curse-at-alton-manor.jpg', x: 27.81, y: 72.06,
      blurb: 'A haunted house dark ride with effects, animatronics and scares throughout.',
      fact: 'Opened in 2023, replacing Duel.'
    },
    {
      id: 'runaway-mine-train', name: 'Runaway Mine Train', area: 'Katanga Canyon', type: 'Family coaster',
      img: '../assets/rides/runaway-mine-train.jpg', x: 38.13, y: 79.01,
      blurb: 'A powered mine train that twists through the canyon.',
      fact: 'Opened in 1992 and has been a family favourite ever since.'
    },
    {
      id: 'skyride', name: 'The Skyride', area: 'Parkwide', type: 'Cable car',
      img: '../assets/rides/skyride.jpg', x: 35.31, y: 45.51,
      blurb: 'A cable car that carries guests between stations across the park.',
      fact: 'The line crosses the Gardens and links the main areas of the park.'
    },
    {
      id: 'marauders-mayhem', name: 'Marauder\'s Mayhem', area: 'Mutiny Bay', type: 'Spinning barrels',
      img: '../assets/rides/marauders-mayhem.jpg', x: 65.0, y: 73.32,
      blurb: 'A pirate-themed spinning barrel ride in a courtyard beside Heave Ho.',
      fact: 'Each barrel is named Gunpowder and spins on its own turntable.'
    }
  ];

  /* ---------- Step builders ---------- */

  function choose(title, prompt, options, answer, hint) {
    return { kind: 'choice', title, prompt, options, answer, hint: hint || '' };
  }
  function multi(title, prompt, options, answers, confirm, hint) {
    return { kind: 'multi', title, prompt, options, answers, confirm: confirm || 'Confirm', hint: hint || '' };
  }
  function sw(label, initial, target) {
    return { label, initial, target };
  }
  function toggles(title, prompt, switches, confirm) {
    return { kind: 'toggles', title, prompt, switches, confirm: confirm || 'Confirm settings' };
  }
  function hold(title, prompt, label, targetMin, targetMax, rate) {
    return { kind: 'hold', title, prompt, label, targetMin, targetMax, rate: rate || 28 };
  }
  function slider(title, prompt, label, min, max, targetMin, targetMax, initial, unit) {
    return { kind: 'slider', title, prompt, label, min, max, targetMin, targetMax, initial, unit: unit || '' };
  }
  function code(title, prompt, sequence, keys) {
    return { kind: 'code', title, prompt, sequence, keys };
  }
  function bolts(title, prompt, count) {
    return { kind: 'bolts', title, prompt, count };
  }

  const SERVICES = ['Fire & Rescue', 'Ambulance', 'Police', 'Internal ride team'];
  function call999(answers, hint) {
    return multi(
      'Call 999',
      'Emergency services are needed. Select every service to call, then press Call 999.',
      SERVICES, answers, 'Call 999', hint || 'Send the right services. Do not call services the incident does not need.'
    );
  }

  const INCIDENTS = [];

  window.OPM.DATA = {
    MAP_W, MAP_H, SEVERITY, RANKS, RIDES, INCIDENTS,
    STEP_TIME_PENALTY: 10,
    SHIFT_START: 9 * 60,
    SHIFT_LAST_CALL: 16 * 60,
    SHIFT_END: 17 * 60,
    MINUTES_PER_SECOND: 1.45,
    SPAWN_MIN: 38,
    SPAWN_MAX: 62,
    MAX_PENDING: 3,
    MARKS_FIRED: 3,
    CLEAN_SHIFT_MIN_JOBS: 3,
    ridersOf(id) { return RIDES.find((r) => r.id === id); },
    sev(index) { return SEVERITY[index]; },
    rankForXp(xp) {
      let result = 0;
      for (let i = 0; i < RANKS.length; i++) if (xp >= RANKS[i].xp) result = i;
      return result;
    },
    incidentById(id) { return INCIDENTS.find((t) => t.id === id); },
    templatesFor(severity, rideId) {
      return INCIDENTS.filter((t) => t.severity === severity && (!rideId || t.rideId === rideId));
    },
    validate() {
      const problems = [];
      const seen = new Set();
      for (const t of INCIDENTS) {
        if (seen.has(t.id)) problems.push('duplicate incident id ' + t.id);
        seen.add(t.id);
        if (!RIDES.find((r) => r.id === t.rideId)) problems.push('unknown ride ' + t.rideId);
        if (!SEVERITY[t.severity]) problems.push('bad severity ' + t.severity);
        if (!Array.isArray(t.steps) || t.steps.length < 3) problems.push(t.id + ' has too few steps');
        t.steps.forEach((s, i) => {
          const where = t.id + ' step ' + (i + 1);
          if (s.kind === 'choice') {
            if (!Array.isArray(s.options) || s.options.length < 2) problems.push(where + ' options');
            if (!(s.answer >= 0 && s.answer < s.options.length)) problems.push(where + ' answer out of range');
          } else if (s.kind === 'multi') {
            if (!Array.isArray(s.options) || s.options.length < 2) problems.push(where + ' options');
            if (!Array.isArray(s.answers) || !s.answers.length) problems.push(where + ' answers');
            s.answers.forEach((a) => { if (!(a >= 0 && a < s.options.length)) problems.push(where + ' answer out of range'); });
          } else if (s.kind === 'toggles') {
            if (!Array.isArray(s.switches) || !s.switches.length) problems.push(where + ' switches');
            if (Array.isArray(s.switches) && s.switches.length && s.switches.every((x) => x.initial === x.target)) problems.push(where + ' no switch changes: ' + t.id);
          } else if (s.kind === 'hold') {
            if (!(s.targetMin > 0 && s.targetMax <= 100 && s.targetMin < s.targetMax)) problems.push(where + ' hold zone');
          } else if (s.kind === 'slider') {
            if (!(s.targetMin >= s.min && s.targetMax <= s.max && s.targetMin < s.targetMax)) problems.push(where + ' slider zone');
            if (!(s.initial >= s.min && s.initial <= s.max)) problems.push(where + ' slider initial');
          } else if (s.kind === 'code') {
            if (!Array.isArray(s.sequence) || !s.sequence.length) problems.push(where + ' sequence empty');
            if (!Array.isArray(s.keys)) problems.push(where + ' keys');
            else s.sequence.forEach((k) => { if (!s.keys.includes(k)) problems.push(where + ' key missing: ' + k); });
          } else if (s.kind === 'bolts') {
            if (!(s.count >= 3 && s.count <= 8)) problems.push(where + ' bolt count');
          } else {
            problems.push(where + ' unknown kind ' + s.kind);
          }
        });
      }
      for (const ride of RIDES) {
        if (!INCIDENTS.some((t) => t.rideId === ride.id)) problems.push('ride with no incidents: ' + ride.id);
      }
      return problems;
    }
  };

  // Expose builders for the incident files that load after this one.
  window.OPM.B = { choose, multi, sw, toggles, hold, slider, code, bolts, call999, SERVICES };
})();
