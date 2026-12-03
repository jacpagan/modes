(() => {
  const instrumentPanel = document.querySelector('#atlas-piano');
  if (!instrumentPanel) return;

  // Pages 13–15, keyed by chromatic pitch class. Chord and pattern strings
  // both run low E to high e. Null means the chord leaves that string silent.
  const reference = [
    ['C', 15, [null,null,5,5,8,8], [[5,7,8],[5,7,8],[5,7,9],[5,7,9],[6,8,10],[7,8,10]]],
    ['C♯ / D♭', 13, [4,4,6,6,6,4], [[4,6,8],[4,6,8],[4,6,8],[5,6,8],[6,7,9],[6,8,9]]],
    ['D', 13, [null,null,4,2,3,5], [[2,3,5],[2,4,5],[2,4,5],[2,4,6],[3,5,7],[3,5,7]]],
    ['E♭', 13, [null,6,5,null,4,6], [[3,4,6],[3,5,6],[3,5,6],[3,5,7],[4,6,8],[4,6,8]]],
    ['E', 13, [null,7,6,9,9,null], [[5,7,9],[6,7,9],[6,7,9],[6,8,9],[7,9,10],[7,9,11]]],
    ['F', 14, [null,8,7,5,6,5], [[5,6,8],[5,7,8],[5,7,8],[5,7,9],[6,8,10],[6,8,10]]],
    ['F♯ / G♭', 14, [null,null,4,6,7,6], [[4,6,7],[4,6,8],[4,6,8],[4,6,8],[6,7,9],[6,7,9]]],
    ['G', 14, [3,5,5,4,3,3], [[3,5,7],[3,5,7],[4,5,7],[4,5,7],[5,7,8],[5,7,8]]],
    ['A♭', 14, [null,null,6,5,4,4], [[3,4,6],[3,4,6],[3,5,6],[3,5,6],[4,6,8],[4,6,8]]],
    ['A', 15, [null,null,2,2,2,5], [[2,4,5],[2,4,5],[2,4,6],[2,4,6],[3,5,7],[4,5,7]]],
    ['B♭', 15, [6,null,3,3,3,null], [[3,5,6],[3,5,6],[3,5,7],[3,5,7],[4,6,8],[5,6,8]]],
    ['B / C♭', 15, [null,2,4,4,4,null], [[2,4,6],[2,4,6],[2,4,6],[3,4,6],[4,5,7],[4,6,7]]],
  ];
  const strings = ['E', 'A', 'D', 'G', 'B', 'e'];
  const letters = 'CDEFGAB';
  const major = [0,2,4,5,7,9,11];
  const staffBottom = 65;
  const tabTop = 100;

  function position(key, string, fret) {
    const pitch = guitarStrings[string] + fret;
    const rootLetter = letters.indexOf(reference[key][0][0]);
    const degree = major.indexOf(pitchClass(pitch - key));
    const letter = (rootLetter + degree) % 7;
    const natural = major[letter];
    const accidental = pitchClass(pitch - natural + 6) - 6;
    const octave = 3 + (pitch - natural - accidental) / 12;
    const name = letters[letter] + (accidental === -1 ? '♭' : accidental === 1 ? '♯' : '');
    // Guitar's treble staff is written one octave above sounding pitch.
    const step = (octave + 1) * 7 + letter;
    const staffY = staffBottom - (step - (4 * 7 + 2)) * 4;
    return { string, fret, pitch, name: name + octave, accidental, staffY };
  }

  function svg(tag, attributes, value) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, data] of Object.entries(attributes)) node.setAttribute(name, data);
    if (value !== undefined) node.textContent = value;
    return node;
  }

  function line(parent, x1, y1, x2, y2, className = 'score-line') {
    parent.append(svg('line', {x1, y1, x2, y2, class: className}));
  }

  function system(width, label, finalBar) {
    const score = svg('svg', {viewBox: `0 0 ${width} 164`, role: 'group', 'aria-label': label});
    for (let row = 0; row < 5; row++) line(score, 15, staffBottom - 8 * row, width - 5, staffBottom - 8 * row);
    for (let row = 0; row < 6; row++) line(score, 15, tabTop + 9 * row, width - 5, tabTop + 9 * row);
    line(score, 15, staffBottom - 32, 15, tabTop + 45);
    line(score, width - 5, staffBottom - 32, width - 5, tabTop + 45);
    if (finalBar) line(score, width - 8, staffBottom - 32, width - 8, tabTop + 45);
    score.append(svg('text', {x: 18, y: 62, class: 'score-clef', 'aria-hidden': 'true'}, '𝄞'));
    for (let row = 0; row < 6; row++) {
      score.append(svg('text', {x: 9, y: tabTop + 9 * row, class: 'score-string'}, strings[5 - row]));
    }
    return score;
  }

  function notehead(group, note, x, chord = false) {
    const {staffY: y, accidental} = note;
    for (let ledger = staffBottom + 8; ledger <= y; ledger += 8) line(group, x - 8, ledger, x + 8, ledger);
    for (let ledger = staffBottom - 40; ledger >= y; ledger -= 8) line(group, x - 8, ledger, x + 8, ledger);
    if (accidental) group.append(svg('text', {x: x - 10, y, class: 'score-accidental'}, accidental < 0 ? '♭' : '♯'));
    group.append(svg('ellipse', {cx: x, cy: y, rx: chord ? 6 : 4.6, ry: 3.15,
      transform: `rotate(-14 ${x} ${y})`, class: chord ? 'score-whole' : 'score-head'}));
    const tabY = tabTop + (5 - note.string) * 9;
    group.append(svg('rect', {x: x - 7, y: tabY - 4.5, width: 14, height: 9, rx: 2, class: 'score-tab-mask'}));
    group.append(svg('text', {x, y: tabY, class: 'score-fret'}, note.fret));
  }

  function playable(group, label, action) {
    group.setAttribute('role', 'button');
    group.setAttribute('tabindex', '0');
    group.setAttribute('aria-label', label);
    group.classList.add('score-playable');
    group.addEventListener('click', action);
    group.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        action();
      }
    });
  }

  function drawChord(notes) {
    const score = system(135, 'Chord standard notation and tablature', true);
    const group = svg('g', {});
    group.append(svg('rect', {x: 47, y: 5, width: 72, height: 151, rx: 5, class: 'score-spotlight'}));
    notes.forEach(note => notehead(group, note, 85, true));
    playable(group, 'Hear chord: ' + notes.map(note => note.name).join(', '), () => start('chord'));
    score.append(group);
    return {score, group};
  }

  function drawMeasure(notes, index, highlights) {
    const score = system(244, 'Measure ' + (index + 1), index === 2);
    const columns = notes.map((note, column) => {
      const x = 61 + column * 31;
      const group = svg('g', {});
      group.append(svg('rect', {x: x - 15, y: 2, width: 30, height: 154, rx: 4, class: 'score-spotlight'}));
      notehead(group, note, x);
      playable(group, `Hear ${note.name}, string ${6 - note.string}, fret ${note.fret}`, () => start('note', note));
      score.append(group);
      highlights.set(note, group);
      return {x, y: note.staffY, group};
    });
    for (let i = 0; i < columns.length; i += 2) {
      const [first, second] = columns.slice(i, i + 2);
      const up = (first.y + second.y) / 2 >= staffBottom - 16;
      const side = up ? 4 : -4;
      const height = up ? -23 : 23;
      line(first.group, first.x + side, first.y, first.x + side, first.y + height, 'score-stem');
      line(second.group, second.x + side, second.y, second.x + side, second.y + height, 'score-stem');
      line(score, first.x + side, first.y + height, second.x + side, second.y + height, 'score-beam');
    }
    return score;
  }

  function drawDiagram(label, notes, muted) {
    const diagram = svg('svg', {viewBox: '0 0 124 177', role: 'img', 'aria-label': label});
    for (let fret = 0; fret <= 12; fret++) {
      const y = 22 + fret * 12;
      line(diagram, 22, y, 107, y, fret === 0 ? 'score-nut' : 'score-line');
      if ([3,5,7,9,12].includes(fret)) {
        diagram.append(svg('text', {x: 13, y: y - 6, class: 'score-string'}, fret));
      }
    }
    strings.forEach((string, index) => {
      const x = 22 + index * 17;
      line(diagram, x, 22, x, 166);
      diagram.append(svg('text', {x, y: 8, class: 'score-string'}, string));
      if (muted.includes(index)) diagram.append(svg('text', {x, y: 17, class: 'score-string'}, '×'));
    });
    const dots = new Map();
    for (const note of notes) {
      const dot = svg('circle', {cx: 22 + note.string * 17, cy: 16 + note.fret * 12, r: 4.3, class: 'score-dot'});
      dots.set(note, dot);
      diagram.append(dot);
    }
    return {diagram, dots};
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'open-major-score';
  button.textContent = 'Major score & tab';
  button.setAttribute('aria-haspopup', 'dialog');
  instrumentPanel.querySelector('.atlas-instrument-controls').after(button);

  const dialog = document.createElement('dialog');
  dialog.className = 'major-score';
  dialog.setAttribute('aria-labelledby', 'major-score-title');
  dialog.innerHTML = `
    <div class="major-score-header">
      <div>
        <h2 id="major-score-title"></h2>
        <p class="major-score-source"></p>
      </div>
      <button type="button" data-close>Close</button>
    </div>
    <div class="major-score-tools">
      <label>Key <select data-score-key></select></label>
      <label>Tempo <input data-tempo type="number" min="40" max="200" value="84"> BPM</label>
      <button type="button" data-play="chord">Play chord</button>
      <button type="button" data-play="scale">Play pattern</button>
      <button type="button" data-stop disabled>Stop</button>
    </div>
    <div class="major-score-paper">
      <section>
        <h3>Chord voicing</h3>
        <div class="major-chord-score" data-chord></div>
        <div class="major-diagrams" data-diagrams></div>
      </section>
      <section>
        <h3>Scale pattern</h3>
        <div class="major-measures" data-measures></div>
        <p class="major-score-tip">Tap a note or fret number to hear it. Guitar notation is written one octave above the sound.</p>
      </section>
    </div>
    <p class="major-score-status" role="status"></p>`;
  document.body.append(dialog);
  const keyControl = dialog.querySelector('[data-score-key]');
  const stopControl = dialog.querySelector('[data-stop]');
  const feedback = dialog.querySelector('.major-score-status');
  reference.forEach(([name], index) => keyControl.add(new Option(name, String(index))));
  let chord, pattern, chordGroup, scaleGroups, chordDots, scaleDots;
  let voices = [], cues = [], active = [], generation = 0;

  function clearHighlight() {
    active.forEach(element => element.classList.remove('score-playing'));
    active = [];
  }

  function stopScore() {
    generation++;
    for (const voice of voices) {
      try { voice.stop(); } catch {}
    }
    cues.forEach(clearTimeout);
    voices = [];
    cues = [];
    clearHighlight();
    stopControl.disabled = true;
  }

  function showKey() {
    stopScore();
    const key = Number(keyControl.value);
    const [name, page, voicing, frets] = reference[key];
    dialog.querySelector('h2').textContent = name + ' major';
    dialog.querySelector('.major-score-source').textContent =
      (page === 13 ? 'Photographed major chart before page 14' : `Photographed major chart · page ${page}`) + ' · Standard tuning';
    chord = voicing.flatMap((fret, string) => fret === null ? [] : [position(key, string, fret)]);
    pattern = frets.flatMap((row, string) => row.map(fret => position(key, string, fret)));
    const chordScore = drawChord(chord);
    chordGroup = chordScore.group;
    dialog.querySelector('[data-chord]').replaceChildren(chordScore.score);
    scaleGroups = new Map();
    dialog.querySelector('[data-measures]').replaceChildren(
      ...[0,1,2].map(index => drawMeasure(pattern.slice(index * 6, index * 6 + 6), index, scaleGroups))
    );
    const chordDiagram = drawDiagram('Chord shape', chord, voicing.flatMap((fret, string) => fret === null ? [string] : []));
    const scaleDiagram = drawDiagram('Scale pattern on the fretboard', pattern, []);
    chordDots = chordDiagram.dots;
    scaleDots = scaleDiagram.dots;
    dialog.querySelector('[data-diagrams]').replaceChildren(
      ...[[chordDiagram, 'Chord shape'], [scaleDiagram, 'Scale fingering']].map(([{diagram}, label]) => {
        const figure = document.createElement('figure');
        const caption = document.createElement('figcaption');
        caption.textContent = label;
        figure.append(diagram, caption);
        return figure;
      })
    );
    feedback.textContent = '';
  }

  function tone(note, time, length, amplitude) {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = 130.81278265 * 2 ** (note.pitch / 12);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(amplitude, time + .016);
    gain.gain.exponentialRampToValueAtTime(.001, time + length);
    oscillator.connect(gain);
    gain.connect(atlasOutput);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
    oscillator.start(time);
    oscillator.stop(time + length);
    voices.push(oscillator);
  }

  async function start(mode, note) {
    stopScore();
    const request = generation;
    stopControl.disabled = false;
    try {
      await ensureAtlasAudio();
      if (request !== generation || !dialog.open) return;
      const tempoInput = dialog.querySelector('[data-tempo]');
      const bpm = Math.max(40, Math.min(200, Number(tempoInput.value) || 84));
      tempoInput.value = bpm;
      const eighth = 30 / bpm;
      const events = mode === 'chord' ? [chord] : mode === 'note' ? [[note]] : pattern.map(position => [position]);
      const length = mode === 'chord' ? 1.3 : mode === 'note' ? .6 : eighth * .95;
      const startTime = ctx.currentTime + .035;
      feedback.textContent = mode === 'chord' ? 'Playing chord' : mode === 'scale' ? 'Playing scale pattern' : note.name;
      events.forEach((event, index) => {
        const time = startTime + index * eighth;
        event.forEach(position => tone(position, time, length, .62 / Math.sqrt(event.length)));
        cues.push(setTimeout(() => {
          clearHighlight();
          active = mode === 'chord' ? [chordGroup, ...chordDots.values()] : [scaleGroups.get(event[0]), scaleDots.get(event[0])];
          active.forEach(element => element.classList.add('score-playing'));
        }, Math.max(0, (time - ctx.currentTime) * 1000)));
      });
      cues.push(setTimeout(() => {
        stopScore();
        feedback.textContent = '';
      }, Math.max(0, (startTime + (events.length - 1) * eighth + length - ctx.currentTime) * 1000)));
    } catch {
      if (request !== generation) return;
      stopScore();
      feedback.textContent = 'Audio could not start. Try Play again.';
    }
  }

  button.addEventListener('click', () => {
    stopAuto();
    stop();
    updateDock();
    keyControl.value = String(keyIndex);
    showKey();
    dialog.showModal();
  });
  keyControl.addEventListener('change', showKey);
  dialog.querySelectorAll('[data-play]').forEach(control => {
    control.addEventListener('click', () => start(control.dataset.play));
  });
  stopControl.addEventListener('click', () => {
    stopScore();
    feedback.textContent = '';
  });
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', stopScore);
  dialog.addEventListener('cancel', stopScore);
  dialog.addEventListener('keydown', event => event.stopPropagation());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && dialog.open) stopScore();
  });
})();
