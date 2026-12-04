const compatibility = (() => {
  function pitches(root, formula) {
    return new Set(formula.split(' ').map(degree => pitchClass(root + semitone(degree))));
  }

  function fits(chord, scale) {
    return [...chord].every(pitch => scale.has(pitch));
  }

  const chords = [...first, ...second].flatMap(([name, formula], index) => {
    const degrees = formula.replace(/[b#]/g, '');
    if (degrees !== '1 3 5' && degrees !== '1 3 5 7') return [];
    return [{name, formula, index, seventh: degrees.endsWith(' 7')}];
  });

  const scaleCatalog = scaleChapters.flatMap(({title, rows}) =>
    rows.map(([name, formula]) => ({
      name: name === 'Ionian' ? 'Major (Ionian)' : name.startsWith('Mode ') ? name + ' · ' + title : name,
      formula
    }))
  );
  const scales = keys.map(([, pitch]) =>
    scaleCatalog.map((scale, index) => ({...scale, index, notes: pitches(pitch, scale.formula)}))
  );

  function chordGroups(root, formula) {
    const scale = pitches(root, formula);
    const seen = new Set();
    return formula.split(' ').flatMap(degree => {
      const pitch = pitchClass(root + semitone(degree));
      if (seen.has(pitch)) return [];
      seen.add(pitch);
      return [{
        degree,
        chords: chords.filter(chord => fits(pitches(pitch, chord.formula), scale))
      }];
    });
  }

  function scaleGroups(root, formula) {
    const chord = pitches(root, formula);
    return [root, ...keys.map((_, index) => index).filter(index => index !== root)]
      .map(key => ({key, scales: scales[key].filter(scale => fits(chord, scale.notes))}));
  }

  return {pitches, chordGroups, scaleGroups};
})();

if (typeof window !== 'undefined') {
  const controls = document.createElement('details');
  controls.className = 'atlas-compatibility';
  const toggle = document.createElement('summary');
  const results = document.createElement('div');
  results.className = 'compatibility-results';
  results.tabIndex = 0;
  results.setAttribute('role', 'region');
  results.setAttribute('aria-label', 'Related sounds results');
  const feedback = document.createElement('div');
  feedback.className = 'compatibility-feedback';
  const message = document.createElement('span');
  message.setAttribute('role', 'status');
  feedback.append(message);
  controls.append(toggle, feedback, results);
  document.querySelector('#atlas-piano').append(controls);

  const chordSuffixes = {
    M:'', '−':'m', '°':'dim', '+':'aug', '♭5':'(♭5)', '7':'7', '−7':'m7',
    '△':'maj7', '−△':'m(maj7)', 'ø':'m7♭5', '°7':'dim7', '7+':'7♯5',
    '7♭5':'7♭5', '△♭5':'maj7♭5', '△°':'dim(maj7)', '△+':'maj7♯5', '−△+':'m(maj7)♯5'
  };
  const bare = label => label.replace(/\d+$/, '');
  let signature = '';
  let selectedMatch;

  function hearMatch(scale, chord) {
    const chordTones = compatibility.pitches(chord.pitch, chord.formula);
    const root = chord.pitch > 5 ? chord.pitch - 12 : chord.pitch;
    const harmony = [...chordTones].map(pitch => root + pitchClass(pitch - chord.pitch));
    const top = Math.max(...harmony);
    const lift = 12 * Math.max(0, Math.ceil((top + 2 - scale.key) / 12));
    const tones = namedTones(
      scalePass(scale.formula, 0).map(tone => ({...tone, p: tone.p + lift})), scale.key
    );
    const label = scale.label + ' with ' + chord.label;
    const shared = [...new Set(tones.filter(tone => chordTones.has(pitchClass(tone.pitch))).map(tone => bare(tone.label)))];
    const sharedNotes = shared.join(' · ') + ' are all in ' + scale.label + '.';
    const show = sounding => {
      if (!sounding.length) message.textContent = sharedNotes;
      showPiano(label, tones, false, sounding, chordTones);
    };
    listenToMatch({
      label,
      show,
      play(start) {
        const {step} = playbackTiming();
        const lead = Math.max(.7, 3 * step);
        const melody = start + lead;
        const duration = lead + (tones.length + 1) * step;
        atTime(start, () => { message.textContent = 'Chord alone · ' + chord.label; });
        atTime(melody, () => { message.textContent = 'Scale over chord · ' + scale.label; });
        scheduleHarmony(harmony, start, duration);
        tones.forEach((tone, index) => {
          const time = melody + index * step;
          scheduleTone(tone.pitch, time, step, .17, .42);
          atTime(time, () => show([index]));
        });
        return duration;
      }
    });
  }

  function matchActions(label, action, targetMode, key, index) {
    const pair = document.createElement('span');
    pair.className = 'match-actions';
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-label', 'Hear ' + label);
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => {
      selectedMatch?.setAttribute('aria-pressed', 'false');
      selectedMatch = button;
      button.setAttribute('aria-pressed', 'true');
      action();
    };
    const open = document.createElement('button');
    open.type = 'button';
    open.textContent = 'Open';
    open.setAttribute('aria-label', 'Open ' + label);
    open.onclick = () => openRelatedSound(targetMode, key, index);
    pair.setAttribute('role', 'group');
    pair.setAttribute('aria-label', label);
    pair.append(button, open);
    return pair;
  }

  function disclosure(label) {
    const detail = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = label;
    detail.append(summary);
    return detail;
  }

  function showChords(scale) {
    const groups = compatibility.chordGroups(scale.key, scale.formula);
    for (const {degree, chords} of groups) {
      const line = document.createElement('div');
      line.className = 'compatibility-row';
      const root = bare(note(degree, scale.key));
      const heading = document.createElement('strong');
      heading.textContent = root;
      line.append(heading);
      const cell = document.createElement('div');
      cell.className = 'compatibility-options';
      if (!chords.length) cell.textContent = 'No matching chord';
      const ordered = [...chords].sort((a, b) => Number(a.seventh) - Number(b.seventh));
      const pitch = pitchClass(scale.key + semitone(degree));
      for (const chord of ordered) {
        const label = root + (chordSuffixes[chord.name] ?? ' ' + chord.name);
        cell.append(matchActions(label, () => hearMatch(scale, {...chord, label, pitch}),
          'chords', pitch, chord.index));
      }
      line.append(cell);
      results.append(line);
    }
  }

  function showScales(chord) {
    const [same, ...others] = compatibility.scaleGroups(chord.pitch, chord.formula);
    function addScales(container, group) {
      const options = document.createElement('div');
      options.className = 'compatibility-options';
      for (const scale of group.scales) {
        const label = keys[group.key][0] + ' ' + scale.name;
        options.append(matchActions(label, () => hearMatch({...scale, key:group.key, label}, chord),
          'scales', group.key, scale.index));
      }
      container.append(options);
    }
    const featured = same.scales.slice(0, 4);
    const moreSame = same.scales.slice(featured.length);
    const moreGroups = [{...same, scales:moreSame}, ...others].filter(group => group.scales.length);
    const moreCount = moreGroups.reduce((count, group) => count + group.scales.length, 0);
    if (featured.length) addScales(results, {...same, scales:featured});
    else results.append('No matches with the same root.');
    if (!moreCount) return;
    const other = disclosure('Show more matches (' + moreCount + ')');
    let expanded = false;
    other.addEventListener('toggle', () => {
      if (!other.open || expanded) return;
      expanded = true;
      for (const group of moreGroups) addScales(other, group);
    });
    results.append(other);
  }

  function refresh() {
    const [name, formula] = currentRows()[Math.max(0, selectedIndex)];
    const next = [mode, keyIndex, selectedIndex].join('|');
    const label = keys[keyIndex][0] + ' ' + (mode === 'chords' ? (names[name] || name) : name);
    if (next !== signature) {
      signature = '';
      toggle.textContent = 'Related sounds';
      if (!controls.open) return;
      signature = next;
      selectedMatch = null;
      message.textContent = '';
      results.replaceChildren();
      const intro = document.createElement('p');
      intro.textContent = label + ' · Tap a name to hear the match, or Open to practice it.';
      results.append(intro);
      if (mode === 'chords') showScales({label, formula, pitch:keyIndex});
      else showChords({label, formula, key:keyIndex});
    }
  }
  controls.addEventListener('toggle', refresh);
  document.addEventListener('atlas-selection', () => {
    if (!preview && selectedMatch) {
      selectedMatch.setAttribute('aria-pressed', 'false');
      selectedMatch = null;
      message.textContent = '';
    }
    refresh();
  });
  refresh();
}
