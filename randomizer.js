// Can-moving task randomizer. Works in the browser (window.Randomizer) and in Node (module.exports).
(function (root) {
  const PLATES = ['แท่นสูง', 'ติดพื้น'];

  // Small seeded PRNG (mulberry32) so a task number always gives the same task.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(list, rand) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // opts: { points, cans, start (number or null = random), endMode ('same'|'random'), plates (bool) }
  function makeTask(opts, rand) {
    const points = Math.floor(opts.points);
    const cans = Math.floor(opts.cans);
    if (!(points >= 3)) throw new Error('จำนวนจุดต้องมีอย่างน้อย 3 จุด');
    if (!(cans >= 1)) throw new Error('ต้องมีกระป๋องอย่างน้อย 1 ใบ');
    const needed = 1 + 2 * cans;
    if (points < needed) {
      throw new Error(`กระป๋อง ${cans} ใบ ต้องใช้จุดอย่างน้อย ${needed} จุด (จุดเริ่ม 1 + ที่ตั้ง ${cans} + ที่วาง ${cans})`);
    }
    if (opts.start != null && (opts.start < 1 || opts.start > points)) {
      throw new Error('จุดเริ่มต้องอยู่ระหว่าง 1 ถึง ' + points);
    }

    const all = Array.from({ length: points }, (_, i) => i + 1);
    const start = opts.start != null ? opts.start : all[Math.floor(rand() * points)];
    const pool = shuffle(all.filter(p => p !== start), rand);
    const froms = pool.slice(0, cans);
    const tos = pool.slice(cans, 2 * cans);
    const moves = froms.map((from, i) => {
      const m = { from, to: tos[i] };
      if (opts.plates) m.plate = PLATES[Math.floor(rand() * PLATES.length)];
      return m;
    });

    let end = start;
    if (opts.endMode === 'random') {
      // Finish anywhere except on a spot where a can was just placed.
      const choices = all.filter(p => !tos.includes(p));
      end = choices[Math.floor(rand() * choices.length)];
    }
    return { start, moves, end };
  }

  function toText(task) {
    const lines = ['เริ่มที่ ' + task.start];
    for (const m of task.moves) {
      lines.push(`กระป๋องตั้งที่จุด ${m.from}${m.plate ? ' (' + m.plate + ')' : ''} ไปวาง ${m.to}`);
    }
    lines.push((task.end === task.start ? 'กลับ ' : 'ไปจบที่ ') + task.end);
    return lines.join('\n');
  }

  const api = { rng, makeTask, toText, PLATES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Randomizer = api;
})(typeof window !== 'undefined' ? window : globalThis);
