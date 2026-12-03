const compatibility = (() => {
  function pitches(root, formula) {
    return new Set(formula.split(' ').map(degree => pitchClass(root + semitone(degree))));
  }

  function fits(chord, scale) {
    return [...chord].every(pitch => scale.has(pitch));
  }

  const chords = [...first, ...second].flatMap(([name, formula]) => {
    const degrees = formula.replace(/[b#]/g, '');
    if (degrees !== '1 3 5' && degrees !== '1 3 5 7') return [];
    return [{name, formula, seventh: degrees.endsWith(' 7')}];
  });

  const scales = keys.map(([, pitch]) =>
    scaleChapters.flatMap(({title, rows}) => rows.map(([name, formula]) => ({
      name: name === 'Ionian' ? 'Major (Ionian)' : name.startsWith('Mode ') ? name + ' · ' + title : name,
      formula,
      notes: pitches(pitch, formula)
    })))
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
  // Let Enter and Space operate the native disclosure.
  toggle.addEventListener('keydown', event => event.stopPropagation());
  const results = document.createElement('div');
  results.className = 'compatibility-results';
  results.tabIndex = 0;
  results.setAttribute('role', 'region');
  results.setAttribute('aria-label', 'Compatibility results');
  results.addEventListener('keydown', event => {
    if (event.target === results) event.stopPropagation();
  });
  const feedback = document.createElement('div');
  feedback.className = 'compatibility-feedback';
  const message = document.createElement('span');
  message.setAttribute('role', 'status');
  const stopButton = document.createElement('button');
  stopButton.type = 'button';
  stopButton.textContent = 'Stop preview';
  stopButton.hidden = true;
  feedback.append(message, stopButton);
  controls.append(toggle, feedback, results);
  document.querySelector('#atlas-piano').append(controls);

  const chordSuffixes = {
    M:'', '−':'m', '°':'dim', '+':'aug', '♭5':'(♭5)', '7':'7', '−7':'m7',
    '△':'maj7', '−△':'m(maj7)', 'ø':'m7♭5', '°7':'dim7', '7+':'7♯5',
    '7♭5':'7♭5', '△♭5':'maj7♭5', '△°':'dim(maj7)', '△+':'maj7♯5', '−△+':'m(maj7)♯5'
  };
  const bare = label => label.replace(/\d+$/, '');
  let signature = '';
  let activePreview;
  let selectedMatch;

  const stopAtlas = stop;
  stop = function(){
    stopAtlas();
    if (activePreview) finishPreview();
  };
  stopButton.onclick = () => stop();

  function finishPreview() {
    const {label, tones, chordTones} = activePreview;
    activePreview = null;
    stopButton.hidden = true;
    showPiano(label, tones, false, [], chordTones);
  }

  function matchTone(pitch, time, length, volume) {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = document.querySelector('#voice').value;
    oscillator.frequency.value = 130.81278265 * 2 ** (pitch / 12);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + .025);
    gain.gain.setValueAtTime(volume, time + length - .065);
    gain.gain.linearRampToValueAtTime(0, time + length);
    oscillator.connect(gain);
    gain.connect(atlasOutput);
    oscillator.start(time);
    oscillator.stop(time + length);
    nodes.push(oscillator);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
      nodes = nodes.filter(node => node !== oscillator);
    };
  }

  function atTime(time, action) {
    const timer = setTimeout(() => {
      timers = timers.filter(id => id !== timer);
      action();
    }, Math.max(0, (time - ctx.currentTime) * 1000));
    timers.push(timer);
  }

  async function hearMatch(scale, chord) {
    stopAuto();
    stop();
    updateDock();
    const generation = audioGeneration;
    const chordTones = compatibility.pitches(chord.pitch, chord.formula);
    const run = scalePass(scale.formula, 0);
    const tones = run.map(({s, p}, index) => ({
      pitch: scale.key + p,
      label: index === run.length - 1
        ? note(s, scale.key).replace(/\d+$/, octave => String(Number(octave) + 1))
        : note(s, scale.key),
      degree: s
    }));
    const label = scale.label + ' with ' + chord.label;
    const shared = [...new Set(tones.filter(tone => chordTones.has(pitchClass(tone.pitch))).map(tone => bare(tone.label)))];
    message.textContent = shared.join(' · ') + ' are all in ' + scale.label + '.';
    activePreview = {label, tones, chordTones};
    stopButton.hidden = false;
    showPiano(label, tones, false, [], chordTones);
    try {
      await ensureAtlasAudio();
      if (generation !== audioGeneration) return;
      const step = playbackTiming().step;
      const start = ctx.currentTime + .03;
      const melody = start + .5;
      const end = melody + (tones.length + 1) * step;
      for (const pitch of chordTones) {
        const offset = pitchClass(pitch - chord.pitch);
        matchTone(chord.pitch + offset - 12, start, end - start, .55 / chordTones.size);
      }
      tones.forEach((tone, index) => {
        const time = melody + index * step;
        matchTone(tone.pitch, time, step, .42);
        atTime(time, () => showPiano(label, tones, false, [index], chordTones));
      });
      atTime(end, finishPreview);
    } catch {
      if (generation !== audioGeneration) return;
      stop();
      message.textContent = 'Audio could not start. Try the match again.';
    }
  }

  function matchButton(label, action) {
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
    return button;
  }

  function disclosure(label) {
    const detail = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = label;
    summary.addEventListener('keydown', event => event.stopPropagation());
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
        cell.append(matchButton(label, () => hearMatch(scale, {...chord, label, pitch})));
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
        options.append(matchButton(label, () => hearMatch({...scale, key:group.key, label}, chord)));
      }
      container.append(options);
    }
    const featured = same.scales.slice(0, 4);
    const moreSame = same.scales.slice(featured.length);
    const total = same.scales.length + others.reduce((count, group) => count + group.scales.length, 0);
    if (featured.length) addScales(results, {...same, scales:featured});
    else results.append('No matches with the same root.');
    if (total === featured.length) return;
    const other = disclosure('See all ' + total + ' matches');
    let expanded = false;
    other.addEventListener('toggle', () => {
      if (!other.open || expanded) return;
      expanded = true;
      if (moreSame.length) {
        const rest = disclosure('More with the same root · ' + moreSame.length);
        rest.open = true;
        addScales(rest, {...same, scales:moreSame});
        other.append(rest);
      }
      for (const group of others.filter(group => group.scales.length)) {
        const detail = disclosure(keys[group.key][0] + ' · ' + group.scales.length);
        addScales(detail, group);
        other.append(detail);
      }
    });
    results.append(other);
  }

  function refresh() {
    const [name, formula] = currentRows()[Math.max(0, selectedIndex)];
    const next = [mode, keyIndex, name, formula].join('|');
    const label = keys[keyIndex][0] + ' ' + (mode === 'chords' ? (names[name] || name) : name);
    if (next !== signature) {
      if (activePreview) stop();
      signature = '';
      toggle.textContent = mode === 'chords' ? 'Compatible scales and modes' : 'Compatible chords';
      if (!controls.open) return;
      signature = next;
      selectedMatch = null;
      message.textContent = '';
      results.replaceChildren();
      const intro = document.createElement('p');
      intro.textContent = label + ' · Tap a match to listen.';
      results.append(intro);
      if (mode === 'chords') showScales({label, formula, pitch:keyIndex});
      else showChords({label, formula, key:keyIndex});
    }
  }
  controls.addEventListener('toggle', () => {
    if (!controls.open && activePreview) stop();
    refresh();
  });
  const renderInstrument = render;
  render = function(){
    refresh();
    renderInstrument();
  };
  refresh();
}
