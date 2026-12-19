// Treino Cerebral — web app para iPhone (iOS 15 ou mais novo).
// Tudo fica salvo no próprio aparelho (localStorage).
(function () {
  'use strict';

  var app = document.getElementById('app');
  var timers = [];

  // ---------- utilidades ----------
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function every(fn, ms) { timers.push(setInterval(fn, ms)); }
  function clearTimers() {
    timers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
    timers = [];
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pick(list, n) { return shuffle(list).slice(0, n); }
  function dayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function yesterdayKey() { var d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); }
  function show(html) { clearTimers(); app.innerHTML = html; window.scrollTo(0, 0); }
  function $(sel) { return app.querySelector(sel); }
  function $all(sel) { return Array.prototype.slice.call(app.querySelectorAll(sel)); }
  function on(sel, fn) { var el = $(sel); if (el) el.addEventListener('click', fn); }

  // ---------- dados salvos ----------
  var KEY = 'treino-cerebral-v1';
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.history) return s;
    } catch (e) { /* começa do zero */ }
    return { history: [], best: {}, level: {}, streak: 0, lastDay: null, dailyDone: null };
  }
  var state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function record(exId, score, extra) {
    state.history.push({ d: dayKey(), ex: exId, score: score, extra: extra || null, t: Date.now() });
    if (state.history.length > 2000) state.history = state.history.slice(-2000);
    var isBest = score > (state.best[exId] || 0);
    if (isBest) state.best[exId] = score;
    save();
    return isBest;
  }

  function markDailyDone() {
    var today = dayKey();
    if (state.lastDay === today) { /* já contou hoje */ }
    else if (state.lastDay === yesterdayKey()) state.streak += 1;
    else state.streak = 1;
    state.lastDay = today;
    state.dailyDone = today;
    save();
  }
  function currentStreak() {
    if (state.lastDay === dayKey() || state.lastDay === yesterdayKey()) return state.streak;
    return 0;
  }

  // ---------- exercícios ----------
  var EXERCISES = [
    { id: 'lista', name: 'Lembre a lista', skill: 'Memória', icon: '🧠', color: '#e3f0eb',
      desc: 'Memorize as palavras e depois encontre-as.', run: runLista },
    { id: 'cor', name: 'Cor ou palavra', skill: 'Velocidade', icon: '⚡', color: '#fdeee0',
      desc: 'Toque na cor da tinta, não na palavra escrita.', run: runCor },
    { id: 'sequencia', name: 'Sequência crescente', skill: 'Memória de trabalho', icon: '🔗', color: '#e6ecf8',
      desc: 'Repita a sequência na ordem certa.', run: null },
    { id: 'intrusa', name: 'Ache a intrusa', skill: 'Atenção', icon: '🔍', color: '#f3e6f6',
      desc: 'Encontre a palavra que não pertence ao grupo.', run: null },
    { id: 'anagrama', name: 'Anagrama', skill: 'Resolução de problemas', icon: '🧩', color: '#fbf2d5',
      desc: 'Forme a palavra com as letras embaralhadas.', run: null }
  ];
  function ex(id) { return EXERCISES.filter(function (e) { return e.id === id; })[0]; }
  function available() { return EXERCISES.filter(function (e) { return e.run; }); }

  // Treino do dia: até 3 exercícios, sempre os mesmos durante o dia.
  function dailyPlan() {
    var list = available();
    var seed = dayKey().split('-').reduce(function (a, b) { return a * 31 + Number(b); }, 7);
    var sorted = list.slice().sort(function (a, b) {
      return ((a.id.charCodeAt(0) * seed) % 97) - ((b.id.charCodeAt(0) * seed) % 97);
    });
    return sorted.slice(0, 3).map(function (e) { return e.id; });
  }

  // ---------- tela inicial ----------
  function home() {
    var streak = currentStreak();
    var done = state.dailyDone === dayKey();
    var plan = dailyPlan().map(function (id) { return ex(id).name; }).join(' · ');
    var cards = EXERCISES.map(function (e) {
      var best = state.best[e.id];
      return '<button class="card' + (e.run ? '' : ' soon') + '" data-ex="' + e.id + '">' +
        '<div class="dot" style="background:' + e.color + '">' + e.icon + '</div>' +
        '<div class="body"><div class="title">' + e.name + '</div><div class="muted">' + e.skill + '</div></div>' +
        '<div class="score">' + (e.run ? (best ? 'Recorde<br><b>' + best + '</b>' : 'Novo') : 'Em breve') + '</div>' +
        '</button>';
    }).join('');

    show(
      '<div class="row"><div><p class="muted">' + saudacao() + '</p><h1>Treino Cerebral</h1></div>' +
      '<div class="streak"><b>' + streak + '</b><span class="muted">' + (streak === 1 ? 'dia seguido' : 'dias seguidos') + '</span></div></div>' +
      '<div class="hero"><h2>' + (done ? 'Treino de hoje feito ✓' : 'Treino de hoje') + '</h2>' +
      '<p class="muted">' + plan + '</p>' +
      '<button class="btn" id="daily">' + (done ? 'Treinar de novo' : 'Começar') + '</button></div>' +
      '<h2>Exercícios</h2>' + cards
    );
    on('#daily', startDaily);
    $all('.card').forEach(function (c) {
      c.addEventListener('click', function () {
        var e = ex(c.getAttribute('data-ex'));
        if (e.run) intro(e, function () { home(); });
      });
    });
  }
  function saudacao() {
    var h = new Date().getHours();
    return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  }

  // ---------- fluxo do treino diário ----------
  function startDaily() {
    var plan = dailyPlan(), i = 0, scores = [];
    function next() {
      if (i >= plan.length) return dailySummary(scores);
      var e = ex(plan[i]);
      intro(e, function (score) { scores.push({ e: e, score: score }); i += 1; next(); },
        'Exercício ' + (i + 1) + ' de ' + plan.length);
    }
    next();
  }
  function dailySummary(scores) {
    markDailyDone();
    var total = scores.reduce(function (a, s) { return a + s.score; }, 0);
    show(
      '<h1 class="center">Treino concluído!</h1>' +
      '<p class="result-num">' + total + '</p><p class="muted center">pontos hoje</p>' +
      '<div class="stats">' + scores.map(function (s) {
        return '<div class="row"><span>' + s.e.icon + ' ' + s.e.name + '</span><b>' + s.score + '</b></div>';
      }).join('') + '</div>' +
      '<p class="center">🔥 ' + currentStreak() + ' ' + (currentStreak() === 1 ? 'dia seguido' : 'dias seguidos') + '</p>' +
      '<button class="btn" id="home">Voltar ao início</button>'
    );
    on('#home', home);
  }

  // Tela antes de cada exercício.
  function intro(e, done, label) {
    show(
      '<div class="top"><button class="btn small secondary" id="quit">Sair</button>' +
      (label ? '<span class="pill">' + label + '</span>' : '') + '</div>' +
      '<div class="center" style="margin-top:40px"><div style="font-size:56px">' + e.icon + '</div>' +
      '<h1>' + e.name + '</h1><p class="muted">' + e.skill + '</p>' +
      '<p>' + e.desc + '</p></div>' +
      '<button class="btn" id="go">Vamos lá</button>'
    );
    on('#quit', home);
    on('#go', function () {
      e.run(function (score, lines, tip) { result(e, score, lines, tip, done); });
    });
  }

  function result(e, score, lines, tip, done) {
    var isBest = record(e.id, score);
    show(
      '<p class="muted center" style="margin-top:24px">' + e.name + '</p>' +
      '<p class="result-num">' + score + '</p>' +
      '<p class="muted center">' + (isBest ? '🏆 Novo recorde!' : 'Recorde: ' + (state.best[e.id] || 0)) + '</p>' +
      '<div class="stats">' + lines.map(function (l) {
        return '<div class="row"><span>' + l[0] + '</span><b>' + l[1] + '</b></div>';
      }).join('') + '</div>' +
      (tip ? '<div class="tip">' + tip + '</div>' : '') +
      '<button class="btn" id="next">Continuar</button>'
    );
    on('#next', function () { done(score); });
  }

  function header(label) {
    return '<div class="top"><button class="btn small secondary" id="quit">Sair</button>' +
      '<span class="pill" id="pill">' + label + '</span></div>';
  }

  // ---------- Lembre a lista (memória) ----------
  function runLista(finish) {
    var n = state.level.lista || 5;              // quantas palavras memorizar
    var shown = pick(PALAVRAS, n);
    var others = pick(PALAVRAS.filter(function (w) { return shown.indexOf(w) < 0; }), n);
    var seconds = Math.round(n * 1.5 + 2);

    show(
      header('Memorize ' + n + ' palavras') +
      '<div class="bar"><div id="bar"></div></div>' +
      '<div class="word-list">' + shown.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>' +
      '<button class="btn secondary" id="ready">Já memorizei</button>'
    );
    on('#quit', home);
    var start = Date.now();
    var bar = $('#bar');
    bar.style.transition = 'width ' + seconds + 's linear';
    later(function () { bar.style.width = '0%'; }, 30);
    later(askPhase, seconds * 1000);
    on('#ready', askPhase);

    function askPhase() {
      var studied = Math.round((Date.now() - start) / 1000);
      var options = shuffle(shown.concat(others));
      show(
        header('Toque nas ' + n + ' que você viu') +
        '<div class="grid">' + options.map(function (w) {
          return '<button class="choice" data-w="' + w + '">' + w + '</button>';
        }).join('') + '</div>' +
        '<button class="btn" id="check">Conferir</button>'
      );
      on('#quit', home);
      $all('.choice').forEach(function (b) {
        b.addEventListener('click', function () { b.classList.toggle('on'); });
      });
      on('#check', function () {
        var hits = 0, wrong = 0;
        $all('.choice').forEach(function (b) {
          var w = b.getAttribute('data-w'), sel = b.classList.contains('on'), was = shown.indexOf(w) >= 0;
          b.disabled = true;
          if (sel && was) { hits++; b.className = 'choice right'; }
          else if (sel && !was) { wrong++; b.className = 'choice wrong'; }
          else if (!sel && was) { b.className = 'choice missed'; }
          else b.className = 'choice';
        });
        var score = Math.max(0, hits * 10 - wrong * 5) + (hits === n && wrong === 0 ? n * 2 : 0);
        var tip;
        if (hits === n && wrong === 0) {
          state.level.lista = Math.min(n + 1, 12);
          tip = 'Perfeito! Da próxima vez serão ' + state.level.lista + ' palavras.';
        } else if (hits < n / 2) {
          state.level.lista = Math.max(n - 1, 3);
          tip = 'Dica: crie uma pequena história ligando as palavras. Próxima vez: ' + state.level.lista + ' palavras.';
        } else {
          tip = 'Dica: imagine cada objeto num lugar da sua casa.';
        }
        save();
        var btn = $('#check');
        btn.textContent = 'Ver resultado';
        btn.replaceWith(btn.cloneNode(true));
        on('#check', function () {
          finish(score, [['Acertos', hits + ' de ' + n], ['Erros', wrong], ['Tempo estudando', studied + ' s']], tip);
        });
      });
    }
  }

  // ---------- Cor ou palavra (velocidade) ----------
  var CORES = [
    { nome: 'VERMELHO', hex: '#c0392b' },
    { nome: 'AZUL', hex: '#2563c9' },
    { nome: 'VERDE', hex: '#2f8a4c' },
    { nome: 'ROXO', hex: '#7d3cb5' }
  ];
  function runCor(finish) {
    var DURATION = 40;
    var hits = 0, wrong = 0, times = [], current, shownAt, ended = false;

    show(
      header(DURATION + ' s') +
      '<div class="bar"><div id="bar"></div></div>' +
      '<p class="muted center" style="margin-top:16px">Toque na COR da tinta</p>' +
      '<div class="big-word" id="word"></div>' +
      '<div class="colors">' + shuffle(CORES).map(function (c) {
        return '<button class="color-btn" data-c="' + c.nome + '" style="background:' + c.hex + '">' + c.nome + '</button>';
      }).join('') + '</div>' +
      '<div class="feedback" id="fb"></div>'
    );
    on('#quit', home);

    function nextWord() {
      var ink = CORES[Math.floor(Math.random() * CORES.length)];
      var text = Math.random() < 0.25 ? ink
        : pick(CORES.filter(function (c) { return c !== ink; }), 1)[0];
      current = ink;
      var w = $('#word');
      w.textContent = text.nome;
      w.style.color = ink.hex;
      shownAt = Date.now();
    }

    $all('.color-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        if (ended) return;
        var fb = $('#fb');
        if (b.getAttribute('data-c') === current.nome) {
          hits++; times.push(Date.now() - shownAt);
          fb.textContent = '✓'; fb.style.color = '#2f8a4c';
        } else {
          wrong++;
          fb.textContent = '✗'; fb.style.color = '#c0392b';
        }
        nextWord();
      });
    });

    var start = Date.now();
    var bar = $('#bar');
    bar.style.transition = 'width ' + DURATION + 's linear';
    later(function () { bar.style.width = '0%'; }, 30);
    every(function () {
      var left = Math.max(0, DURATION - Math.floor((Date.now() - start) / 1000));
      $('#pill').textContent = left + ' s';
    }, 250);
    later(function () {
      ended = true;
      var avg = times.length ? Math.round(times.reduce(function (a, b) { return a + b; }, 0) / times.length) : 0;
      var total = hits + wrong;
      var acc = total ? Math.round(hits / total * 100) : 0;
      var score = Math.max(0, hits * 10 - wrong * 5);
      var tip = acc < 80 ? 'Vá com calma: acertar vale mais do que correr.'
        : avg > 1200 ? 'Boa precisão! Agora tente responder um pouco mais rápido.'
        : 'Ótimo equilíbrio entre rapidez e atenção.';
      finish(score, [['Acertos', hits], ['Erros', wrong], ['Precisão', acc + '%'], ['Tempo médio', avg ? (avg / 1000).toFixed(2).replace('.', ',') + ' s' : '–']], tip);
    }, DURATION * 1000);
    nextWord();
  }

  // ---------- iniciar ----------
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
  home();
})();
