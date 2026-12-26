(() => {
  'use strict';
  const root = document.getElementById('practice-view');
  const get = selector => root.querySelector(selector);
  const elements = window.ELEMENTS.slice(0, 20);
  const ranges = [
    ['前 20 号', 1, 20], ['1–10 号', 1, 10], ['11–20 号', 11, 20],
    ['第二周期', 3, 10], ['第三周期', 11, 18]
  ];
  const groups = [1, 2, 13, 14, 15, 16, 17, 18];
  const runs = new Map();
  let type = 'drag', range = 0, run, held = null, composing = false;

  function start(reset = false) {
    const key = type + range;
    if (reset || !runs.has(key)) {
      const [, first, last] = ranges[range];
      const targets = elements.slice(first - 1, last);
      const order = targets.slice();
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      runs.set(key, { targets, order, solved: new Set(), errors: new Set(), chosen: 0, draft: '' });
    }
    run = runs.get(key);
    composing = false;
    root.querySelectorAll('[data-kind]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kind === type)));
    get('#pr-scope').value = range;
    get('.pr-guide').textContent = type === 'drag'
      ? '将元素块拖入对应的格子，也可以先选元素，再点格子。'
      : '按原子序数连续输入元素符号或中文名，按回车核对。可用空格分隔。';
    get('#pr-input').value = run.draft;
    draw();
    status('');
  }

  function draw() {
    const done = run.solved.size, total = run.targets.length;
    const next = run.targets.find(e => !run.solved.has(e.z));
    const typing = type === 'keys';
    get('#pr-progress').value = done;
    get('#pr-progress').max = total;
    get('#pr-count').textContent = done + ' / ' + total;
    const buttons = elements.map(e => {
      const idle = !run.targets.includes(e), correct = run.solved.has(e.z);
      const current = typing && e === next;
      const ready = !correct && !idle && !typing;
      const col = groups.indexOf(e.group) + (e.group > 2 ? 3 : 2);
      const label = '第 ' + e.period + ' 周期，第 ' + e.group + ' 族，' + e.z + ' 号';
      const text = correct || idle ? '<b>' + e.symbol + '</b><span>' + e.name + '</span>' : e.z;
      return '<button type="button" class="pr-slot' + (idle ? ' pr-off' : correct ? ' pr-filled' : current ? ' pr-current' : '') +
        '" style="grid-column:' + col + ';grid-row:' + (e.period + 1) + '" data-slot="' + e.z +
        '" aria-label="' + label + (correct || idle ? ' ' + e.name + ' ' + e.symbol : current ? ' 当前格' : ' 空格') + '"' +
        (ready ? '' : ' disabled') + '>' + text + '</button>';
    });
    get('.pr-cells').innerHTML = buttons.join('');
    get('.pr-deck').hidden = typing || !next;
    get('.pr-form').hidden = !typing || !next;
    get('.pr-complete').hidden = !!next;
    if (!next) {
      get('.pr-score').textContent = '已完成 ' + total + ' 格，' + (total - run.errors.size) + ' 格首次答对。';
      return;
    }
    if (typing) {
      get('#pr-target').textContent = '第 ' + next.z + ' 号起';
    } else {
      // Only six at once keeps targets and choices in reach on a phone.
      const options = run.order.filter(e => !run.solved.has(e.z)).slice(0, 6);
      get('.pr-options').innerHTML = options.map(e =>
        '<button type="button" class="pr-piece" data-piece="' + e.z + '" aria-pressed="' + (run.chosen === e.z) +
        '"><b>' + e.symbol + '</b><span>' + e.name + '</span></button>').join('');
    }
  }

  function status(message, state = '') {
    const node = get('.pr-feedback');
    node.dataset.state = state;
    node.textContent = run.solved.size === run.targets.length ? '' : message;
  }

  function choose(z) {
    run.chosen = run.chosen === z ? 0 : z;
    root.querySelectorAll('[data-piece]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.piece === run.chosen)));
    status(run.chosen ? '已选择 ' + elements[z - 1].name + '，请点选它的位置。' : '');
  }

  function place(z, target) {
    if (!z) return status('先从下方选择一个元素块。');
    const e = elements[z - 1];
    const slot = get('[data-slot="' + target + '"]');
    if (!slot || slot.disabled) return;
    if (target !== z) {
      if (run.chosen !== z) choose(z);
      slot.classList.add('pr-miss');
      setTimeout(() => slot.classList.remove('pr-miss'), 640);
      const clue = run.errors.has(z) ? '第 ' + e.period + ' 周期、第 ' + e.group + ' 族' :
        e.period !== elements[target - 1].period ? '第 ' + e.period + ' 周期' : '第 ' + e.group + ' 族';
      run.errors.add(z);
      status('再试一次。' + e.name + '在' + clue + '。', 'miss');
      return;
    }
    run.solved.add(z);
    run.chosen = 0;
    draw();
    status('正确。' + e.symbol + ' 位于第 ' + e.period + ' 周期、第 ' + e.group + ' 族。', 'ok');
  }

  // Consume only the correct prefix. Preserve the first error and everything
  // after it so that one mistyped symbol never discards a full line.
  function checkLine(line, todo) {
    let rest = line.normalize('NFKC').replace(/^[\s,、;；]+/u, '');
    let count = 0;
    while (rest && count < todo.length) {
      const e = todo[count], symbol = e.symbol;
      const size = rest.startsWith(e.name) ? e.name.length : rest.startsWith(symbol) ? symbol.length : 0;
      if (!size) {
        const casing = rest.slice(0, symbol.length).toLowerCase() === symbol.toLowerCase();
        const message = casing ? '元素符号的首字母大写' + (symbol.length === 2 ? '，第二个字母小写。' : '。')
          : '请再想想' + e.name + '的元素符号。';
        return { count, rest, length: casing ? symbol.length : (rest.match(/^[A-Z][a-z]?/)?.[0].length || 1), message };
      }
      count++;
      rest = rest.slice(size).replace(/^[\s,、;；]+/u, '');
    }
    return { count, rest };
  }

  function submit(ev) {
    ev.preventDefault();
    if (composing) return;
    const input = get('#pr-input');
    const todo = run.targets.filter(e => !run.solved.has(e.z));
    const result = checkLine(input.value, todo);
    if (result.rest && !result.message) {
      status('输入超出本组范围，还剩 ' + todo.length + ' 格。请删去多余内容再核对。', 'miss');
      input.focus();
      return;
    }
    for (const e of todo.slice(0, result.count)) run.solved.add(e.z);
    run.draft = input.value = result.rest;
    draw();
    if (result.count === todo.length) {
      status('');
      get('#pr-again').focus({ preventScroll: true });
      return;
    }
    input.focus({ preventScroll: true });
    if (result.message) {
      const wrong = todo[result.count];
      run.errors.add(wrong.z);
      status('第 ' + wrong.z + ' 号需要修改。' + result.message, 'miss');
      input.setSelectionRange(0, result.length);
    } else if (result.count) {
      status('已填对 ' + result.count + ' 格，继续输入下一组。', 'ok');
    } else status('请先输入元素符号或中文名。');
  }

  // Pointer capture keeps a single drag interaction across mouse and touch.
  function move(ev) {
    if (!held || held.id !== ev.pointerId) return;
    if (!held.ghost) {
      if (Math.hypot(ev.clientX - held.x, ev.clientY - held.y) < 5) return;
      held.ghost = document.createElement('div');
      held.ghost.className = 'pr-piece pr-ghost';
      held.ghost.innerHTML = held.button.innerHTML;
      held.ghost.setAttribute('aria-hidden', 'true');
      root.append(held.ghost);
      held.button.classList.add('pr-moving');
    }
    held.ghost.style.transform = 'translate(' + ev.clientX + 'px,' + ev.clientY + 'px) translate(-50%,-65%)';
    const slot = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('#practice-view [data-slot]:enabled');
    held.over?.classList.remove('pr-over');
    held.over = slot;
    slot?.classList.add('pr-over');
  }

  function end(ev) {
    if (!held || held.id !== ev.pointerId) return;
    const drag = held;
    held = null;
    if (!drag.ghost) return;
    drag.ghost.remove();
    drag.button.classList.remove('pr-moving');
    drag.over?.classList.remove('pr-over');
    if (ev.type !== 'pointerup') return;
    // A completed pointer drag can synthesize a click on the source button.
    drag.button.addEventListener('click', suppressClick, {once: true});
    setTimeout(() => drag.button.removeEventListener('click', suppressClick), 0);
    if (drag.over) place(+drag.button.dataset.piece, +drag.over.dataset.slot);
  }
  function suppressClick(ev) { ev.stopPropagation(); }

  function mount() {
    const columns = [1, 2, '…', 13, 14, 15, 16, 17, 18];
    root.innerHTML =
      '<div class="pr-top"><h1>默写练习</h1><div class="pr-switch" role="group" aria-label="练习方式">' +
      '<button type="button" data-kind="drag">' + icon('pointer') + '拖块归位</button>' +
      '<button type="button" data-kind="keys">' + icon('pen') + '键盘默写</button></div></div>' +
      '<div class="pr-panel"><div class="pr-controls">' +
      '<select id="pr-scope" aria-label="练习范围">' + ranges.map(([label], i) => '<option value="' + i + '">' + label + '</option>').join('') +
      '</select><div class="pr-meter"><progress id="pr-progress" max="20" value="0" aria-label="已填写的元素"></progress><b id="pr-count"></b></div>' +
      '<button type="button" id="pr-reset" aria-label="重新开始本组练习">' + icon('reset') + '重练</button></div>' +
      '<p class="pr-guide"></p><div class="pr-grid" role="group" aria-label="前 20 号元素周期表，左侧为周期，上方为族">' +
      '<span class="pr-corner">族</span>' + columns.map(n => '<span>' + n + '</span>').join('') +
      [1,2,3,4].map(row => '<span style="grid-column:1;grid-row:' + (row + 1) + '">' + row + '</span>').join('') +
      '<div class="pr-cells"></div></div>' +
      '<div class="pr-entry"><div class="pr-deck"><div class="pr-options"></div></div>' +
      '<form class="pr-form" hidden><label for="pr-input" id="pr-target"></label>' +
      '<input id="pr-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="180" placeholder="元素符号或中文名">' +
      '<button type="submit" class="pr-primary">核对</button></form>' +
      '<div class="pr-complete" hidden><strong>' + icon('check') + '本组完成</strong><span class="pr-score"></span><button id="pr-again" type="button" class="pr-primary">再练一次</button></div>' +
      '<div class="pr-feedback" role="status" aria-live="polite"></div></div></div>';
    root.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.kind) {
        type = b.dataset.kind;
        start();
        if (type === 'keys' && !get('.pr-form').hidden) get('#pr-input').focus({ preventScroll: true });
      } else if (b.dataset.piece) choose(+b.dataset.piece);
      else if (b.dataset.slot) place(run.chosen, +b.dataset.slot);
      else if (b.id === 'pr-reset' || b.id === 'pr-again') start(true);
    });
    get('#pr-scope').addEventListener('change', ev => { range = +ev.target.value; start(); });
    const input = get('#pr-input');
    input.addEventListener('input', () => { run.draft = input.value; });
    input.addEventListener('compositionstart', () => { composing = true; });
    input.addEventListener('compositionend', () => { composing = false; run.draft = input.value; });
    input.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' && (ev.isComposing || ev.keyCode === 229 || composing)) ev.stopPropagation();
    });
    get('.pr-form').addEventListener('submit', submit);
    root.addEventListener('pointerdown', ev => {
      const b = ev.target.closest('[data-piece]');
      if (!b || !ev.isPrimary || ev.button !== 0 || held) return;
      held = {button: b, id: ev.pointerId, x: ev.clientX, y: ev.clientY};
      b.setPointerCapture(ev.pointerId);
    });
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerup', end);
    root.addEventListener('pointercancel', end);
    root.addEventListener('lostpointercapture', end);
    start();
  }

  window.renderPractice = () => {
    if (!root.querySelector('.pr-panel')) mount();
  };
})();
