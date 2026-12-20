// Treino Cerebral — web app para iPhone (iOS 15 ou mais novo).
// Tudo fica salvo no próprio aparelho (localStorage).
(function () {
  'use strict';

  var app = document.getElementById('app');
  var timers = [];
  var MAX_LEVEL = 10;

  // =====================================================================
  // Utilidades
  // =====================================================================
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function every(fn, ms) { var t = setInterval(fn, ms); timers.push(t); return t; }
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
  function rand(list) { return list[Math.floor(Math.random() * list.length)]; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function dayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function daysAgoKey(n) { var d = new Date(); d.setDate(d.getDate() - n); return dayKey(d); }
  function fmtDate(t) {
    var d = new Date(t);
    return d.getDate() + '/' + (d.getMonth() + 1) + ' ' + d.getHours() + 'h' + ('0' + d.getMinutes()).slice(-2);
  }
  function hashStr(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; }
  function seededShuffle(list, seed) {
    return list.slice().sort(function (a, b) {
      return hashStr(seed + (a.id || a)) - hashStr(seed + (b.id || b));
    });
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function show(html, tab) {
    clearTimers();
    app.innerHTML = html + (tab ? tabBar(tab) : '');
    app.className = tab ? 'with-tabs' : '';
    window.scrollTo(0, 0);
    if (tab) bindTabs();
  }
  function $(sel) { return app.querySelector(sel); }
  function $all(sel) { return Array.prototype.slice.call(app.querySelectorAll(sel)); }
  function on(sel, fn) { var el = $(sel); if (el) el.addEventListener('click', fn); }
  function plural(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }

  // =====================================================================
  // Dados salvos
  // =====================================================================
  var KEY = 'treino-cerebral-v1';
  function fresh() {
    return { v: 2, history: [], best: {}, level: {}, plays: {}, xp: 0, streak: 0, bestStreak: 0,
      lastDay: null, dailyDone: null, daily: null, missions: null, medals: {}, days: {},
      profile: { name: null }, week: { key: null, xp: 0 }, access: { ok: false, code: null } };
  }
  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
    if (!s || !s.history) return fresh();
    var oldVersion = s.v !== 2;
    if (s.profile && s.profile.auto && s.profile.auto.indexOf('Jogador ') === 0) s.profile.auto = s.profile.auto.replace('Jogador ', 'Participante ');
    var base = fresh();
    Object.keys(base).forEach(function (k) { if (s[k] === undefined) s[k] = base[k]; });
    if (oldVersion) {
      // Versão 1 guardava o número de palavras da lista; agora é o nível.
      if (s.level.lista) s.level.lista = clamp(s.level.lista - 4, 1, MAX_LEVEL);
      s.history.forEach(function (h) { s.xp += h.score; s.days[h.d] = 1; s.plays[h.ex] = (s.plays[h.ex] || 0) + 1; });
      s.bestStreak = s.streak;
      s.v = 2;
    }
    return s;
  }
  var state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  save();

  function levelOf(id) { return state.level[id] || 1; }

  // Semana no formato ISO (ex.: 2026-W51), usada no ranking semanal.
  function weekKey(d) {
    d = d ? new Date(d) : new Date();
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    var y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    var wk = Math.ceil(((t - y0) / 86400000 + 1) / 7);
    return t.getUTCFullYear() + '-W' + (wk < 10 ? '0' : '') + wk;
  }
  function weekXp() { return state.week.key === weekKey() ? state.week.xp : 0; }
  function addXp(n) {
    state.xp += n;
    if (state.week.key !== weekKey()) state.week = { key: weekKey(), xp: 0 };
    state.week.xp += n;
  }
  // Envia nome e pontos para o ranking (se o ranking estiver ligado).
  function onlineData() {
    if (!state.profile.auto) { state.profile.auto = 'Participante ' + (1000 + Math.floor(Math.random() * 9000)); save(); }
    return {
      code: state.access.code || '', name: state.profile.name || state.profile.auto, xp: state.xp,
      level: playerLevel(state.xp).lvl, week: weekKey(), weekXp: Math.min(weekXp(), state.xp),
      streak: currentStreak(), lastDay: dayKey()
    };
  }
  function syncOnline() {
    if (!Online.enabled() || !state.access.ok) return Promise.resolve(false);
    return Online.sync(onlineData()).then(function (res) {
      // A senha de acesso foi trocada: pede a nova na próxima vez que abrir o app.
      if (res === 'denied') { state.access.ok = false; save(); }
      return res;
    });
  }

  // Nível do jogador a partir da experiência (XP).
  var TITLES = ['Iniciante', 'Aprendiz', 'Curioso', 'Praticante', 'Dedicado', 'Afiado',
    'Avançado', 'Experiente', 'Especialista', 'Mestre', 'Grão-mestre', 'Gênio'];
  function playerLevel(xp) {
    var lvl = 1, need = 200, acc = 0;
    while (xp >= acc + need) { acc += need; lvl += 1; need = 200 + (lvl - 1) * 100; }
    return { lvl: lvl, into: xp - acc, need: need, title: titleOf(lvl), nextTitle: titleOf(lvl + 1) };
  }
  function titleOf(lvl) { return TITLES[Math.min(lvl - 1, TITLES.length - 1)]; }
  // XP total necessário para chegar a um nível geral.
  function xpForLevel(lvl) { var t = 0; for (var l = 1; l < lvl; l++) t += 200 + (l - 1) * 100; return t; }

  function currentStreak() {
    if (state.lastDay === dayKey() || state.lastDay === daysAgoKey(1)) return state.streak;
    return 0;
  }

  // =====================================================================
  // Exercícios
  // =====================================================================
  var EXERCISES = [
    { id: 'lista', name: 'Lembre a lista', skill: 'Memória', icon: '🧠', color: '#e3f0eb', run: runLista,
      desc: 'Memorize as palavras. Depois, toque em todas as que você viu.',
      levelInfo: function (l) { return (l + 4) + ' palavras para memorizar'; } },
    { id: 'sequencia', name: 'Sequência crescente', skill: 'Memória de trabalho', icon: '🔗', color: '#e6ecf8', run: runSequencia,
      desc: 'As palavras aparecem uma por vez. Toque nelas na mesma ordem. A cada acerto, a sequência cresce.',
      levelInfo: function (l) { return 'palavras a cada ' + (seqSpeed(l) / 1000).toFixed(1).replace('.', ',') + ' s'; } },
    { id: 'intrusa', name: 'Ache a intrusa', skill: 'Atenção', icon: '🔍', color: '#f3e6f6', run: runIntrusa,
      desc: 'Em cada grupo, uma palavra não pertence aos outros. Encontre-a antes do tempo acabar.',
      levelInfo: function (l) { return (intrusaSize(l)) + ' palavras, ' + intrusaTime(l) + ' s por rodada'; } },
    { id: 'cor', name: 'Cor ou palavra', skill: 'Velocidade', icon: '⚡', color: '#fdeee0', run: runCor,
      desc: 'Toque na COR da tinta, não na palavra escrita. Nos níveis altos, às vezes o pedido muda!',
      levelInfo: function (l) { return l >= 4 ? 'com troca de regra' : l >= 3 ? 'botões trocam de lugar' : 'regra fixa'; } },
    { id: 'anagrama', name: 'Anagrama', skill: 'Resolução de problemas', icon: '🧩', color: '#fbf2d5', run: runAnagrama,
      desc: 'Toque nas letras embaralhadas para formar a palavra. Resolva quantas conseguir em 90 segundos.',
      levelInfo: function (l) { var r = anagramaLen(l); return 'palavras de ' + r[0] + ' a ' + r[1] + ' letras'; } },
    { id: 'sinonimo', name: 'Ache o sinônimo', skill: 'Linguagem', icon: '📖', color: '#e0f2f1', run: runSinonimo,
      desc: 'Aparece uma palavra. Toque, entre as quatro opções, na que tem o mesmo sentido, antes do tempo acabar.',
      levelInfo: function (l) { return ['palavras do dia a dia', 'palavras do dia a dia e intermediárias', 'palavras intermediárias', 'intermediárias e cultas', 'palavras cultas'][sinTierIdx(l)] + ', ' + sinTime(l) + ' s'; } }
  ];
  function ex(id) { return EXERCISES.filter(function (e) { return e.id === id; })[0]; }

  // Treino do dia: 3 exercícios, sempre os mesmos durante o dia.
  function dailyPlan() {
    return seededShuffle(EXERCISES, dayKey()).slice(0, 3).map(function (e) { return e.id; });
  }
  function dailyProgress() {
    if (!state.daily || state.daily.day !== dayKey()) state.daily = { day: dayKey(), done: [] };
    return state.daily;
  }

  // Multiplicador de pontos: níveis mais altos valem mais.
  function mult(level) { return 1 + (level - 1) * 0.25; }

  // =====================================================================
  // Desafios do dia
  // =====================================================================
  var MISSION_POOL = [
    { id: 'daily', text: 'Complete o treino do dia', test: function (c) { return c.dailyDone; } },
    { id: 'four', text: 'Jogue 4 exercícios diferentes hoje', test: function (c) { return c.distinct >= 4; } },
    { id: 'all5', text: 'Jogue todos os 6 exercícios hoje', test: function (c) { return c.distinct >= 6; } },
    { id: 'sin8', text: 'Acerte 8 sinônimos numa partida', test: function (c) { return c.ev && c.ev.ex === 'sinonimo' && c.ev.hits >= 8; } },
    { id: 'pts300', text: 'Faça 300 pontos hoje', test: function (c) { return c.points >= 300; } },
    { id: 'pts600', text: 'Faça 600 pontos hoje', test: function (c) { return c.points >= 600; } },
    { id: 'lvlup', text: 'Suba de nível em algum exercício', test: function (c) { return c.ev && c.ev.change > 0; } },
    { id: 'listaPerf', text: 'Acerte todas as palavras em Lembre a lista', test: function (c) { return c.ev && c.ev.ex === 'lista' && c.ev.perfect; } },
    { id: 'cor90', text: 'Tenha 90% de precisão em Cor ou palavra', test: function (c) { return c.ev && c.ev.ex === 'cor' && c.ev.acc >= 90 && c.ev.total >= 10; } },
    { id: 'cor20', text: 'Acerte 20 cores numa partida', test: function (c) { return c.ev && c.ev.ex === 'cor' && c.ev.hits >= 20; } },
    { id: 'seq6', text: 'Chegue a uma sequência de 6 palavras', test: function (c) { return c.ev && c.ev.ex === 'sequencia' && c.ev.maxLen >= 6; } },
    { id: 'intr8', text: 'Ache 8 intrusas numa partida', test: function (c) { return c.ev && c.ev.ex === 'intrusa' && c.ev.hits >= 8; } },
    { id: 'ana4', text: 'Resolva 4 anagramas numa partida', test: function (c) { return c.ev && c.ev.ex === 'anagrama' && c.ev.solved >= 4; } },
    { id: 'ana-nohint', text: 'Resolva 3 anagramas sem usar dica', test: function (c) { return c.ev && c.ev.ex === 'anagrama' && c.ev.solved >= 3 && c.ev.hints === 0; } }
  ];
  var MISSION_XP = 60;
  function todayMissions() {
    if (!state.missions || state.missions.day !== dayKey()) {
      var first = MISSION_POOL[0];
      var rest = seededShuffle(MISSION_POOL.slice(1), 'm' + dayKey()).slice(0, 2);
      state.missions = { day: dayKey(), list: [first].concat(rest).map(function (m) { return { id: m.id, done: false }; }) };
      save();
    }
    return state.missions.list.map(function (m) {
      var def = MISSION_POOL.filter(function (p) { return p.id === m.id; })[0];
      return { id: m.id, done: m.done, text: def ? def.text : m.id, def: def };
    });
  }
  function todayStats() {
    var today = dayKey(), seen = {}, pts = 0;
    state.history.forEach(function (h) { if (h.d === today) { seen[h.ex] = 1; pts += h.score; } });
    return { distinct: Object.keys(seen).length, points: pts, dailyDone: state.dailyDone === today };
  }
  // Confere os desafios; devolve os que acabaram de ser cumpridos.
  function checkMissions(ev) {
    var ctx = todayStats(); ctx.ev = ev;
    var newly = [];
    todayMissions().forEach(function (m, i) {
      if (!m.done && m.def && m.def.test(ctx)) {
        state.missions.list[i].done = true;
        addXp(MISSION_XP);
        newly.push(m.text);
      }
    });
    return newly;
  }

  // =====================================================================
  // Medalhas
  // =====================================================================
  var MEDALS = [
    { id: 'first', icon: '🌱', name: 'Primeiro passo', text: 'Fez o primeiro exercício', test: function () { return state.history.length >= 1; } },
    { id: 'daily1', icon: '✅', name: 'Missão cumprida', text: 'Completou um treino do dia', test: function () { return !!state.dailyDone; } },
    { id: 'streak3', icon: '🔥', name: 'Embalado', text: '3 dias seguidos de treino', test: function () { return state.bestStreak >= 3; } },
    { id: 'streak7', icon: '📅', name: 'Uma semana', text: '7 dias seguidos de treino', test: function () { return state.bestStreak >= 7; } },
    { id: 'streak30', icon: '🏅', name: 'Hábito formado', text: '30 dias seguidos de treino', test: function () { return state.bestStreak >= 30; } },
    { id: 'all5', icon: '🧭', name: 'Explorador', text: 'Jogou todos os exercícios', test: function () { return EXERCISES.every(function (e) { return state.plays[e.id]; }); } },
    { id: 'lvl3', icon: '⬆️', name: 'Subindo', text: 'Chegou ao nível 3 num exercício', test: function () { return maxLevel() >= 3; } },
    { id: 'lvl5', icon: '🚀', name: 'Decolando', text: 'Chegou ao nível 5 num exercício', test: function () { return maxLevel() >= 5; } },
    { id: 'lvl10', icon: '👑', name: 'No topo', text: 'Chegou ao nível 10 num exercício', test: function () { return maxLevel() >= 10; } },
    { id: 'allLvl3', icon: '🧠', name: 'Cérebro completo', text: 'Nível 3 em todos os exercícios', test: function () { return EXERCISES.every(function (e) { return levelOf(e.id) >= 3; }); } },
    { id: 'xp1000', icon: '⭐', name: 'Mil pontos', text: 'Juntou 1.000 de experiência', test: function () { return state.xp >= 1000; } },
    { id: 'xp10000', icon: '🌟', name: 'Dez mil', text: 'Juntou 10.000 de experiência', test: function () { return state.xp >= 10000; } },
    { id: 'plays50', icon: '💪', name: 'Persistente', text: 'Fez 50 exercícios', test: function () { return state.history.length >= 50; } },
    { id: 'perfect', icon: '🎯', name: 'Memória perfeita', text: 'Acertou 10 palavras sem erro em Lembre a lista', test: function (ev) { return ev && ev.ex === 'lista' && ev.perfect && ev.n >= 10; } },
    { id: 'seq10', icon: '🔗', name: 'Corrente longa', text: 'Sequência de 10 palavras', test: function (ev) { return ev && ev.ex === 'sequencia' && ev.maxLen >= 10; } },
    { id: 'vocab', icon: '📖', name: 'Vocabulário rico', text: '10 de 10 em Ache o sinônimo no nível 5 ou mais', test: function (ev) { return ev && ev.ex === 'sinonimo' && ev.hits === 10 && ev.level >= 5; } },
    { id: 'fast', icon: '⚡', name: 'Relâmpago', text: '30 acertos em Cor ou palavra', test: function (ev) { return ev && ev.ex === 'cor' && ev.hits >= 30; } }
  ];
  function maxLevel() { return EXERCISES.reduce(function (m, e) { return Math.max(m, levelOf(e.id)); }, 1); }
  function checkMedals(ev) {
    var newly = [];
    MEDALS.forEach(function (m) {
      if (!state.medals[m.id] && m.test(ev)) { state.medals[m.id] = Date.now(); newly.push(m); }
    });
    return newly;
  }

  // =====================================================================
  // Registro de cada partida
  // =====================================================================
  // ev: { ex, base (pontos sem multiplicador), perf: 1 sobe, -1 desce, 0 mantém, ...dados do exercício }
  function finishExercise(ev) {
    var before = levelOf(ev.ex);
    ev.score = Math.round(ev.base * mult(before));
    var after = clamp(before + ev.perf, 1, MAX_LEVEL);
    state.level[ev.ex] = after;
    ev.level = before; ev.newLevel = after; ev.change = after - before;

    var today = dayKey();
    state.history.push({ d: today, ex: ev.ex, score: ev.score, lvl: before, t: Date.now() });
    if (state.history.length > 3000) state.history = state.history.slice(-3000);
    state.plays[ev.ex] = (state.plays[ev.ex] || 0) + 1;
    state.days[today] = 1;
    var oldPL = playerLevel(state.xp).lvl;
    addXp(ev.score);
    ev.isBest = ev.score > (state.best[ev.ex] || 0);
    if (ev.isBest) state.best[ev.ex] = ev.score;
    ev.missions = checkMissions(ev);
    ev.medals = checkMedals(ev);
    ev.playerUp = playerLevel(state.xp).lvl > oldPL;
    save();
    syncOnline();
    return ev;
  }

  function completeDaily() {
    var today = dayKey();
    if (state.lastDay !== today) {
      state.streak = state.lastDay === daysAgoKey(1) ? state.streak + 1 : 1;
      state.lastDay = today;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      addXp(50);
    }
    state.dailyDone = today;
    var missions = checkMissions(null);
    var medals = checkMedals(null);
    save();
    syncOnline();
    return { missions: missions, medals: medals };
  }

  // =====================================================================
  // Barra de abas
  // =====================================================================
  function tabBar(active) {
    var tabs = [['home', '🏠', 'Início'], ['desafios', '🎯', 'Desafios'], ['ranking', '🏆', 'Ranking'], ['progresso', '📈', 'Progresso']];
    return '<nav class="tabbar">' + tabs.map(function (t) {
      return '<button data-tab="' + t[0] + '" class="' + (t[0] === active ? 'active' : '') + '"><span>' + t[1] + '</span>' + t[2] + '</button>';
    }).join('') + '</nav>';
  }
  function bindTabs() {
    $all('.tabbar button').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-tab');
        if (t === 'home') home(); else if (t === 'desafios') desafios(); else if (t === 'ranking') ranking(); else progresso();
      });
    });
  }

  // =====================================================================
  // Tela inicial
  // =====================================================================
  function home() {
    if (needsAccess()) return gate();
    var streak = currentStreak();
    var pl = playerLevel(state.xp);
    var plan = dailyPlan(), prog = dailyProgress();
    var doneCount = plan.filter(function (id) { return prog.done.indexOf(id) >= 0; }).length;
    var finished = state.dailyDone === dayKey();
    var missions = todayMissions();
    var mDone = missions.filter(function (m) { return m.done; }).length;

    var planHtml = plan.map(function (id) {
      var e = ex(id), ok = prog.done.indexOf(id) >= 0;
      return '<div class="plan-item' + (ok ? ' ok' : '') + '"><span>' + e.icon + '</span>' + e.name + (ok ? ' <b>✓</b>' : '') + '</div>';
    }).join('');

    var cards = EXERCISES.map(function (e) {
      var best = state.best[e.id], l = levelOf(e.id);
      return '<button class="card" data-ex="' + e.id + '">' +
        '<div class="dot" style="background:' + e.color + '">' + e.icon + '</div>' +
        '<div class="body"><div class="title">' + e.name + '</div><div class="muted small">' + e.skill + '</div>' +
        '<div class="lvlbar"><div style="width:' + (l / MAX_LEVEL * 100) + '%"></div></div></div>' +
        '<div class="score"><span class="lvl">Nível ' + l + ' de ' + MAX_LEVEL + '</span><br>' + (best ? 'Recorde ' + best : 'Novo') + '</div>' +
        '</button>';
    }).join('');

    show(
      '<div class="row"><div><p class="muted">' + saudacao() + '</p><h1>Treino Cerebral</h1></div>' +
      '<div class="streak"><b>🔥 ' + streak + '</b><span class="muted small">' + (streak === 1 ? 'dia seguido' : 'dias seguidos') + '</span></div></div>' +
      '<button class="player" id="ladder"><div class="row"><span>Nível geral <b>' + pl.lvl + '</b> · ' + pl.title + '</span><span class="muted small">Ver níveis ›</span></div>' +
      '<div class="xpbar"><div style="width:' + (pl.into / pl.need * 100) + '%"></div></div>' +
      '<div class="muted small" style="margin-top:6px">Faltam <b>' + (pl.need - pl.into) + ' XP</b> para o nível ' + (pl.lvl + 1) + ' · ' + pl.nextTitle + '</div></button>' +
      '<div class="hero"><div class="row"><h2>' + (finished ? 'Treino de hoje feito ✓' : 'Treino de hoje') + '</h2><span class="pill light">' + doneCount + '/3</span></div>' +
      planHtml +
      '<button class="btn" id="daily">' + (finished ? 'Treinar de novo' : doneCount ? 'Continuar' : 'Começar') + '</button></div>' +
      (Online.enabled() && !state.profile.name ? '<button class="mini-missions join" id="join"><span>🏆 Escolha um apelido e entre no ranking</span><b>›</b></button>' : '') +
      '<button class="mini-missions" id="goMissions"><span>🎯 Desafios de hoje</span><b>' + mDone + '/' + missions.length + '</b></button>' +
      '<h2 style="margin-top:20px;margin-bottom:2px">Exercícios livres</h2><p class="muted small" style="margin-bottom:10px">Cada exercício tem o seu próprio nível, de 1 a 10.</p>' + cards,
      'home'
    );
    on('#daily', startDaily);
    on('#goMissions', desafios);
    on('#ladder', ladder);
    on('#join', function () { askName(ranking); });
    $all('.card').forEach(function (c) {
      c.addEventListener('click', function () { intro(ex(c.getAttribute('data-ex')), home); });
    });
  }
  function saudacao() {
    var h = new Date().getHours();
    return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  }

  // =====================================================================
  // Senha de acesso
  // =====================================================================
  function needsAccess() { return Online.enabled() && !state.access.ok; }
  function gate() {
    var changed = !!state.access.code;
    show(
      '<div class="center" style="margin-top:48px"><div class="intro-icon" style="background:#e3f0eb">🔒</div>' +
      '<h1>Treino Cerebral</h1>' +
      '<p class="muted">' + (changed ? 'Sua senha de acesso foi cancelada ou mudou. Digite a nova senha que você recebeu.'
        : 'Este app é de acesso restrito. Digite a sua senha de acesso pessoal.') + '</p></div>' +
      '<input id="code" class="input code" type="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="Ex.: MARIA-4821">' +
      '<p class="muted small" id="err" style="min-height:18px"></p>' +
      '<button class="btn" id="enter">Entrar</button>' +
      '<p class="muted small center" style="margin-top:24px">Não tem a senha? Peça a quem te indicou o app.</p>'
    );
    function tryEnter() {
      var code = $('#code').value.trim().toUpperCase().replace(/\s+/g, '');
      if (!/^[A-Z0-9-]{4,30}$/.test(code)) { $('#err').textContent = 'A senha tem só letras, números e hífen.'; return; }
      var b = $('#enter'); b.disabled = true; b.textContent = 'Conferindo...';
      var step = 1;
      Online.claim(code).then(function (res) {
        if (res !== 'ok') return res;
        state.access.code = code;
        step = 2;
        return Online.send(onlineData());
      }).then(function (res) {
        if (res === 'ok') { state.access.ok = true; save(); home(); return; }
        b.disabled = false; b.textContent = 'Entrar';
        // O número no fim ajuda a descobrir em qual etapa falhou (1 = senha, 2 = gravar pontos).
        $('#err').textContent = (res === 'denied' ? 'Senha não aceita. Ela pode estar errada, cancelada ou já em uso em outro aparelho.'
          : 'Sem conexão com a internet. Conecte-se para entrar pela primeira vez.') + ' (código ' + step + ')';
      });
    }
    on('#enter', tryEnter);
    $('#code').addEventListener('keydown', function (e) { if (e.key === 'Enter') tryEnter(); });
  }

  // =====================================================================
  // Apelido e ranking
  // =====================================================================
  function askName(after) {
    show(
      '<div class="top"><button class="btn small secondary" id="back">‹ Voltar</button></div>' +
      '<div class="center" style="margin-top:20px"><div style="font-size:56px">🏆</div><h1>Seu apelido</h1>' +
      '<p class="muted">É o nome que aparece no ranking para os outros jogadores. Não use seu nome completo.</p></div>' +
      '<input id="name" class="input" maxlength="20" autocomplete="off" autocorrect="off" placeholder="Ex.: João do Rio" value="' + esc(state.profile.name || '') + '">' +
      '<p class="muted small" id="err" style="min-height:18px"></p>' +
      '<button class="btn" id="saveName">Salvar</button>'
    );
    on('#back', after);
    on('#saveName', function () {
      var v = $('#name').value.replace(/\s+/g, ' ').trim();
      if (v.length < 2 || v.length > 20) { $('#err').textContent = 'Use de 2 a 20 letras.'; return; }
      if (!Moderacao.nomeOk(v)) { $('#err').textContent = 'Esse apelido não é permitido. Escolha outro, respeitoso com todos.'; return; }
      state.profile.name = v; save();
      var b = $('#saveName'); b.disabled = true; b.textContent = 'Salvando...';
      syncOnline().then(function () { after(); });
    });
  }

  var rankMode = 'week';
  function ranking() {
    if (!Online.enabled()) {
      show('<h1>Ranking</h1><div class="box"><p>O ranking ainda está sendo ligado. Em breve você vai poder comparar seus pontos com outros jogadores.</p></div>', 'ranking');
      return;
    }
    show(
      '<div class="row"><h1>Ranking</h1><button class="btn small secondary" id="rename">✏️ ' + esc(state.profile.name || 'Escolher apelido') + '</button></div>' +
      (state.profile.name ? '' : '<p class="tip">Você aparece como <b>' + esc(state.profile.auto || 'Participante') + '</b>. Toque em "Escolher apelido" para usar o seu.</p>') +
      '<div class="people" id="people">👥 Carregando...</div>' +
      '<div class="seg"><button data-m="week" class="' + (rankMode === 'week' ? 'on' : '') + '">Esta semana</button>' +
      '<button data-m="all" class="' + (rankMode === 'all' ? 'on' : '') + '">Geral</button></div>' +
      '<div class="box" id="list"><p class="muted center">Carregando...</p></div>' +
      '<p class="muted small center">' + (rankMode === 'week' ? 'XP ganho desde segunda-feira. Recomeça toda semana.' : 'XP total desde que começou a jogar.') + '</p>',
      'ranking'
    );
    on('#rename', function () { askName(ranking); });
    $all('.seg button').forEach(function (b) {
      b.addEventListener('click', function () { rankMode = b.getAttribute('data-m'); ranking(); });
    });
    var mode = rankMode;
    syncOnline().then(function () {
      return Promise.all([mode === 'week' ? Online.topWeek(weekKey()) : Online.topAll(), Online.stats(dayKey(), weekKey())]);
    }).then(function (r) {
      if (rankMode !== mode || !$('#list')) return;
      var list = r[0], st = r[1], me = Online.myUid();
      $('#people').innerHTML = '👥 <b>' + st.total + '</b> ' + (st.total === 1 ? 'jogador' : 'jogadores') +
        ' · <b>' + st.today + '</b> hoje · <b>' + st.week + '</b> esta semana';
      if (!list.length) { $('#list').innerHTML = '<p class="muted center">Ninguém pontuou ainda. Seja o primeiro!</p>'; return; }
      $('#list').innerHTML = list.map(function (p, i) {
        var medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : (i + 1) + 'º';
        var pts = mode === 'week' ? p.weekXp : p.xp;
        return '<div class="rank-row' + (p.id === me ? ' me' : '') + '"><span class="pos">' + medal + '</span>' +
          '<span class="body"><b>' + esc(p.name || '?') + '</b>' + (p.id === me ? ' (você)' : '') +
          '<br><span class="muted small">Nível ' + (p.level || 1) + ' · ' + titleOf(p.level || 1) + (p.streak ? ' · 🔥 ' + p.streak : '') + '</span></span>' +
          '<b>' + (pts || 0).toLocaleString('pt-BR') + ' XP</b></div>';
      }).join('');
    }).catch(function () {
      if (!$('#list')) return;
      $('#people').textContent = '';
      $('#list').innerHTML = '<p class="muted center">Sem conexão com a internet. Seus pontos ficam guardados e entram no ranking quando a conexão voltar.</p>';
    });
  }

  // =====================================================================
  // Escada de níveis
  // =====================================================================
  function ladder() {
    var pl = playerLevel(state.xp);
    var rows = '';
    for (var l = 1; l <= TITLES.length; l++) {
      var cls = l < pl.lvl ? 'done' : l === pl.lvl ? 'current' : '';
      rows += '<div class="rung ' + cls + '"><span class="n">' + l + '</span><span class="body"><b>' + titleOf(l) + '</b><br>' +
        '<span class="muted small">' + (l === 1 ? 'início' : 'a partir de ' + xpForLevel(l).toLocaleString('pt-BR') + ' XP') + '</span></span>' +
        '<span class="st">' + (l < pl.lvl ? '✓' : l === pl.lvl ? 'você está aqui' : '🔒') + '</span></div>';
    }
    var ex5 = EXERCISES.map(function (e) {
      var l = levelOf(e.id);
      return '<div class="row line"><span>' + e.icon + ' ' + e.name + '</span><b>' + l + ' de ' + MAX_LEVEL + '</b></div>';
    }).join('');
    show(
      '<div class="top"><button class="btn small secondary" id="back">‹ Voltar</button></div>' +
      '<h1>Seus níveis</h1>' +
      '<p>O app tem <b>dois tipos de nível</b>:</p>' +
      '<div class="box"><p><b>1. Nível geral</b> (' + TITLES.length + ' níveis, de Iniciante a Gênio). Sobe com a experiência (XP) que você junta em todos os exercícios, desafios e treinos do dia. Você tem <b>' + state.xp.toLocaleString('pt-BR') + ' XP</b>.</p>' +
      '<p><b>2. Nível de cada exercício</b> (1 a 10). Muda a cada partida: sobe quando você vai bem e o exercício fica mais difícil; desce um pouco quando fica difícil demais.</p></div>' +
      '<h2>Nível geral</h2><div class="ladder">' + rows + '</div>' +
      '<h2>Nível de cada exercício</h2><div class="box">' + ex5 + '</div>'
    );
    on('#back', home);
  }

  // =====================================================================
  // Desafios e medalhas
  // =====================================================================
  function desafios() {
    var missions = todayMissions();
    var mHtml = missions.map(function (m) {
      return '<div class="mission' + (m.done ? ' done' : '') + '"><span class="check">' + (m.done ? '✓' : '') + '</span>' +
        '<span class="body">' + m.text + '</span><span class="muted small">+' + MISSION_XP + ' XP</span></div>';
    }).join('');
    var got = Object.keys(state.medals).length;
    var medHtml = MEDALS.map(function (m) {
      var has = !!state.medals[m.id];
      return '<div class="medal' + (has ? '' : ' locked') + '"><div class="mi">' + (has ? m.icon : '🔒') + '</div>' +
        '<div class="mn">' + m.name + '</div><div class="mt">' + m.text + '</div></div>';
    }).join('');
    show(
      '<h1>Desafios</h1><p class="muted">Novos desafios todos os dias.</p>' +
      '<div class="box">' + mHtml + '</div>' +
      '<div class="row" style="margin-top:24px"><h2>Medalhas</h2><span class="pill">' + got + '/' + MEDALS.length + '</span></div>' +
      '<div class="medals">' + medHtml + '</div>',
      'desafios'
    );
  }

  // =====================================================================
  // Progresso e histórico
  // =====================================================================
  var chartEx = 'lista';
  function progresso() {
    var pl = playerLevel(state.xp);
    var totalDays = Object.keys(state.days).length;
    var week = '';
    for (var i = 6; i >= 0; i--) {
      var k = daysAgoKey(i), d = new Date(); d.setDate(d.getDate() - i);
      var label = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'][d.getDay()];
      week += '<div class="wd' + (state.days[k] ? ' on' : '') + (i === 0 ? ' today' : '') + '"><span>' + label + '</span><i>' + (state.days[k] ? '✓' : '') + '</i></div>';
    }
    var skills = EXERCISES.map(function (e) {
      var l = levelOf(e.id);
      return '<div class="skill"><div class="row"><span>' + e.icon + ' ' + e.skill + '</span><b>Nível ' + l + '</b></div>' +
        '<div class="lvlbar big"><div style="width:' + (l / MAX_LEVEL * 100) + '%"></div></div></div>';
    }).join('');
    var chips = EXERCISES.map(function (e) {
      return '<button class="chip' + (e.id === chartEx ? ' on' : '') + '" data-ex="' + e.id + '">' + e.icon + ' ' + e.name + '</button>';
    }).join('');
    var recent = state.history.slice(-15).reverse().map(function (h) {
      var e = ex(h.ex);
      return '<div class="row hist"><span>' + (e ? e.icon + ' ' + e.name : h.ex) + '<br><span class="muted small">' + (h.t ? fmtDate(h.t) : h.d) + (h.lvl ? ' · nível ' + h.lvl : '') + '</span></span><b>' + h.score + '</b></div>';
    }).join('') || '<p class="muted">Nenhum exercício ainda.</p>';

    show(
      '<h1>Progresso</h1>' +
      '<div class="statgrid">' +
      '<div><b>' + pl.lvl + '</b><span>nível geral</span></div>' +
      '<div><b>' + state.xp + '</b><span>XP total</span></div>' +
      '<div><b>' + state.history.length + '</b><span>exercícios</span></div>' +
      '<div><b>' + totalDays + '</b><span>dias treinados</span></div>' +
      '<div><b>' + currentStreak() + '</b><span>dias seguidos</span></div>' +
      '<div><b>' + state.bestStreak + '</b><span>maior sequência</span></div>' +
      '</div>' +
      '<h2>Últimos 7 dias</h2><div class="week">' + week + '</div>' +
      '<h2>Habilidades</h2><div class="box">' + skills + '</div>' +
      '<h2>Evolução dos pontos</h2><div class="chips">' + chips + '</div>' +
      '<div class="box" id="chart">' + chart(chartEx) + '</div>' +
      '<h2>Histórico recente</h2><div class="box">' + recent + '</div>' +
      '<button class="btn danger" id="reset">Apagar todos os dados</button>',
      'progresso'
    );
    $all('.chip').forEach(function (c) {
      c.addEventListener('click', function () { chartEx = c.getAttribute('data-ex'); progresso(); });
    });
    on('#reset', function () {
      var b = $('#reset');
      if (b.getAttribute('data-sure')) {
        state = fresh(); save(); home();
      } else {
        b.setAttribute('data-sure', '1');
        b.textContent = 'Toque de novo para confirmar';
      }
    });
  }

  function chart(exId) {
    var pts = state.history.filter(function (h) { return h.ex === exId; }).slice(-20);
    if (pts.length < 2) return '<p class="muted center">Jogue ao menos 2 vezes para ver o gráfico.</p>';
    var W = 320, H = 140, P = 24;
    var max = Math.max.apply(null, pts.map(function (p) { return p.score; })) || 1;
    var step = (W - P * 2) / (pts.length - 1);
    var xy = pts.map(function (p, i) { return [P + i * step, H - P - (p.score / max) * (H - P * 2)]; });
    var line = xy.map(function (q, i) { return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' ');
    var area = line + ' L' + xy[xy.length - 1][0].toFixed(1) + ' ' + (H - P) + ' L' + P + ' ' + (H - P) + ' Z';
    var dots = xy.map(function (q) { return '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="3.5"/>'; }).join('');
    var last = pts[pts.length - 1].score, first = pts[0].score;
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart">' +
      '<line x1="' + P + '" y1="' + (H - P) + '" x2="' + (W - P) + '" y2="' + (H - P) + '" class="axis"/>' +
      '<text x="' + P + '" y="14" class="lbl">máx. ' + max + '</text>' +
      '<path d="' + area + '" class="area"/><path d="' + line + '" class="line"/>' + dots + '</svg>' +
      '<p class="muted small center">Últimas ' + pts.length + ' partidas · ' +
      (last >= first ? 'subiu de ' : 'foi de ') + first + ' para ' + last + ' pontos</p>';
  }

  // =====================================================================
  // Fluxo: treino do dia, introdução, resultado
  // =====================================================================
  function startDaily() {
    var plan = dailyPlan(), prog = dailyProgress();
    var redo = state.dailyDone === dayKey();
    var queue = redo ? plan.slice() : plan.filter(function (id) { return prog.done.indexOf(id) < 0; });
    var results = [];
    function next() {
      if (!queue.length) return dailySummary(results);
      var id = queue.shift();
      var pos = plan.indexOf(id) + 1;
      intro(ex(id), function (ev) {
        if (prog.done.indexOf(id) < 0) prog.done.push(id);
        save();
        results.push(ev);
        next();
      }, 'Treino do dia · ' + pos + ' de 3');
    }
    next();
  }
  function dailySummary(results) {
    var extra = completeDaily();
    var total = results.reduce(function (a, r) { return a + r.score; }, 0);
    show(
      '<div class="center" style="margin-top:24px"><div style="font-size:56px">🎉</div><h1>Treino concluído!</h1></div>' +
      '<p class="result-num">' + total + '</p><p class="muted center">pontos nesta sessão · +50 XP de bônus</p>' +
      '<div class="box">' + results.map(function (r) {
        var e = ex(r.ex);
        return '<div class="row line"><span>' + e.icon + ' ' + e.name + '</span><b>' + r.score + '</b></div>';
      }).join('') + '</div>' +
      '<p class="center big-streak">🔥 ' + plural(currentStreak(), 'dia seguido', 'dias seguidos') + '</p>' +
      rewards(extra.missions, extra.medals) +
      '<button class="btn" id="home">Voltar ao início</button>'
    );
    on('#home', home);
  }

  function intro(e, done, label) {
    var l = levelOf(e.id);
    show(
      '<div class="top"><button class="btn small secondary" id="quit">Sair</button>' +
      (label ? '<span class="pill">' + label + '</span>' : '') + '</div>' +
      '<div class="center" style="margin-top:28px"><div class="intro-icon" style="background:' + e.color + '">' + e.icon + '</div>' +
      '<h1>' + e.name + '</h1><p class="muted">' + e.skill + '</p>' +
      '<div class="pill lvl-pill">Nível ' + l + ' · ' + e.levelInfo(l) + '</div>' +
      '<p class="desc">' + e.desc + '</p>' +
      '<p class="muted small">Pontos valem ×' + mult(l).toFixed(2).replace('.', ',') + ' neste nível.</p></div>' +
      '<button class="btn" id="go">Vamos lá</button>'
    );
    on('#quit', home);
    on('#go', function () {
      e.run(levelOf(e.id), function (ev) { ev.ex = e.id; result(e, finishExercise(ev), done); });
    });
  }

  function rewards(missions, medals) {
    var html = '';
    (missions || []).forEach(function (m) { html += '<div class="reward">🎯 Desafio cumprido: ' + m + ' <b>+' + MISSION_XP + ' XP</b></div>'; });
    (medals || []).forEach(function (m) { html += '<div class="reward medal-r">' + m.icon + ' Nova medalha: <b>' + m.name + '</b></div>'; });
    return html;
  }

  function result(e, ev, done) {
    var lvlMsg = ev.change > 0 ? '<div class="lvl-change up">⬆ Subiu para o nível ' + ev.newLevel + '!</div>'
      : ev.change < 0 ? '<div class="lvl-change down">Nível ajustado para ' + ev.newLevel + '. Você chega lá!</div>'
      : '<div class="lvl-change same">Continua no nível ' + ev.newLevel + '. ' + (ev.hint || '') + '</div>';
    var pl = playerLevel(state.xp);
    show(
      '<p class="muted center" style="margin-top:20px">' + e.icon + ' ' + e.name + ' · nível ' + ev.level + '</p>' +
      '<p class="result-num pop">' + ev.score + '</p>' +
      '<p class="muted center">' + (ev.isBest ? '🏆 Novo recorde!' : 'Recorde: ' + (state.best[e.id] || 0)) + '</p>' +
      lvlMsg +
      '<div class="box">' + ev.lines.map(function (l) {
        return '<div class="row line"><span>' + l[0] + '</span><b>' + l[1] + '</b></div>';
      }).join('') + '</div>' +
      (ev.playerUp ? '<div class="reward">⭐ Você chegou ao nível geral ' + pl.lvl + ': <b>' + pl.title + '</b></div>' : '') +
      rewards(ev.missions, ev.medals) +
      (ev.tip ? '<div class="tip">💡 ' + ev.tip + '</div>' : '') +
      '<div class="two"><button class="btn secondary" id="again">Jogar de novo</button><button class="btn" id="next">Continuar</button></div>'
    );
    on('#next', function () { done(ev); });
    on('#again', function () { intro(e, done); });
  }

  function header(label) {
    return '<div class="top"><button class="btn small secondary" id="quit">Sair</button>' +
      '<span class="pill" id="pill">' + label + '</span></div>';
  }
  function timerBar(seconds) {
    var bar = $('#bar');
    bar.style.transition = 'none'; bar.style.width = '100%';
    void bar.offsetWidth;
    bar.style.transition = 'width ' + seconds + 's linear';
    bar.style.width = '0%';
  }

  // =====================================================================
  // 1) Lembre a lista — memória
  // =====================================================================
  function runLista(level, finish) {
    var n = level + 4;
    var shown = pick(PALAVRAS, n);
    var others = pick(PALAVRAS.filter(function (w) { return shown.indexOf(w) < 0; }), n);
    var seconds = Math.round(n * 1.6 + 3);

    show(
      header('Memorize ' + n + ' palavras') +
      '<div class="bar"><div id="bar"></div></div>' +
      '<div class="word-list">' + shown.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div>' +
      '<button class="btn secondary" id="ready">Já memorizei</button>'
    );
    on('#quit', home);
    var start = Date.now();
    later(function () { timerBar(seconds); }, 20);
    later(askPhase, seconds * 1000);
    on('#ready', askPhase);

    function askPhase() {
      var studied = Math.round((Date.now() - start) / 1000);
      var options = shuffle(shown.concat(others));
      show(
        header('Toque nas ' + n + ' que você viu') +
        '<p class="muted center small" id="count">0 de ' + n + ' marcadas</p>' +
        '<div class="grid">' + options.map(function (w) {
          return '<button class="choice" data-w="' + esc(w) + '">' + esc(w) + '</button>';
        }).join('') + '</div>' +
        '<button class="btn" id="check">Conferir</button>'
      );
      on('#quit', home);
      $all('.choice').forEach(function (b) {
        b.addEventListener('click', function () {
          if (b.disabled) return;
          b.classList.toggle('on');
          $('#count').textContent = $all('.choice.on').length + ' de ' + n + ' marcadas';
        });
      });
      var checked = false;
      on('#check', function () {
        if (checked) return report();
        checked = true;
        var hits = 0, wrong = 0;
        $all('.choice').forEach(function (b) {
          var w = b.getAttribute('data-w'), sel = b.classList.contains('on'), was = shown.indexOf(w) >= 0;
          b.disabled = true;
          if (sel && was) { hits++; b.className = 'choice right'; }
          else if (sel && !was) { wrong++; b.className = 'choice wrong'; }
          else if (!sel && was) { b.className = 'choice missed'; }
          else b.className = 'choice';
        });
        $('#count').innerHTML = '<span class="legend r">acertou</span> <span class="legend w">errou</span> <span class="legend m">esqueceu</span>';
        $('#check').textContent = 'Ver resultado';
        report = function () {
          var net = hits - wrong;
          var perfect = hits === n && wrong === 0;
          var perf = net >= n - (n >= 9 ? 1 : 0) ? 1 : net < Math.ceil(n / 2) ? -1 : 0;
          finish({
            base: Math.max(0, hits * 10 - wrong * 5) + (perfect ? 20 : 0), perf: perf,
            perfect: perfect, n: n, hits: hits,
            hint: 'Para subir, acerte ' + (n >= 9 ? 'quase todas' : 'todas') + ' sem marcar nenhuma errada.',
            lines: [['Acertos', hits + ' de ' + n], ['Marcadas por engano', wrong], ['Tempo estudando', studied + ' s']],
            tip: perfect ? 'Excelente! Tente criar imagens mais vivas para guardar listas maiores.'
              : hits < n / 2 ? 'Crie uma pequena história ligando as palavras na ordem em que aparecem.'
              : 'Imagine cada objeto num cômodo da sua casa, como se estivesse passeando por ela.'
          });
        };
      });
      var report = function () {};
    }
  }

  // =====================================================================
  // 2) Sequência crescente — memória de trabalho
  // =====================================================================
  function seqSpeed(level) { return Math.max(600, 1500 - (level - 1) * 100); }
  function runSequencia(level, finish) {
    var speed = seqSpeed(level);
    var nOptions = Math.min(12, 6 + level);
    var pool = pick(PALAVRAS, 30);
    var seq = pick(pool, 3);
    var lives = 2, maxLen = 0, base = 0, rounds = 0;

    function play() {
      rounds += 1;
      show(
        header('Sequência de ' + seq.length + ' · ' + '❤️'.repeat(lives)) +
        '<p class="muted center" style="margin-top:28px">Preste atenção na ordem</p>' +
        '<div class="big-word" id="word"></div><div class="dots" id="dots"></div>'
      );
      on('#quit', home);
      var i = 0;
      $('#dots').innerHTML = seq.map(function () { return '<i></i>'; }).join('');
      function step() {
        var w = $('#word');
        if (i >= seq.length) { w.textContent = ''; later(answer, 300); return; }
        w.textContent = seq[i];
        w.classList.remove('flash'); void w.offsetWidth; w.classList.add('flash');
        $all('#dots i')[i].className = 'on';
        i += 1;
        later(function () { w.textContent = ''; later(step, 200); }, speed);
      }
      later(step, 600);
    }

    function answer() {
      var distract = pick(pool.filter(function (w) { return seq.indexOf(w) < 0; }), Math.max(2, nOptions - seq.length));
      var options = shuffle(seq.concat(distract));
      var pos = 0;
      show(
        header('Toque na ordem · ' + '❤️'.repeat(lives)) +
        '<div class="answer-line" id="line">' + seq.map(function () { return '<span class="slot"></span>'; }).join('') + '</div>' +
        '<div class="grid">' + options.map(function (w) {
          return '<button class="choice" data-w="' + esc(w) + '">' + esc(w) + '</button>';
        }).join('') + '</div>'
      );
      on('#quit', home);
      $all('.choice').forEach(function (b) {
        b.addEventListener('click', function () {
          if (pos < 0 || b.disabled) return;
          var w = b.getAttribute('data-w');
          var slots = $all('.slot');
          if (w === seq[pos]) {
            slots[pos].textContent = w; slots[pos].className = 'slot ok';
            b.className = 'choice right'; b.disabled = true;
            pos += 1;
            if (pos === seq.length) {
              pos = -1;
              maxLen = Math.max(maxLen, seq.length);
              base += seq.length * 10;
              later(function () {
                var next = pick(pool.filter(function (x) { return seq.indexOf(x) < 0; }), 1)[0];
                seq = seq.concat([next]);
                play();
              }, 700);
            }
          } else {
            b.className = 'choice wrong';
            slots[pos].textContent = seq[pos]; slots[pos].className = 'slot bad';
            pos = -1;
            lives -= 1;
            later(function () {
              if (lives <= 0) return end();
              seq = pick(pool, Math.max(3, seq.length));
              play();
            }, 1300);
          }
        });
      });
    }

    function end() {
      var perf = maxLen >= level + 4 ? 1 : maxLen < Math.min(level + 2, 4) ? -1 : 0;
      finish({
        base: base, perf: perf, maxLen: maxLen,
        hint: 'Para subir, chegue a uma sequência de ' + (level + 4) + '.',
        lines: [['Maior sequência', plural(maxLen, 'palavra', 'palavras')], ['Rodadas', rounds]],
        tip: 'Repita as palavras em voz baixa enquanto aparecem. Isso ajuda a memória de trabalho.'
      });
    }
    play();
  }

  // =====================================================================
  // 3) Ache a intrusa — atenção
  // =====================================================================
  function intrusaSize(level) { return Math.min(8, 4 + Math.floor((level - 1) / 2)); }
  function intrusaTime(level) { return Math.max(4, 10 - level * 0.6).toFixed(0); }
  function runIntrusa(level, finish) {
    var ROUNDS = 10, round = 0, hits = 0, base = 0, times = [];
    var size = intrusaSize(level), limit = Number(intrusaTime(level));
    var cats = Object.keys(CATEGORIAS);

    function next() {
      if (round >= ROUNDS) return end();
      round += 1;
      var cat = rand(cats);
      var near = (PARECIDAS[cat] || []).filter(function (c) { return CATEGORIAS[c]; });
      var otherCat = level >= 4 && near.length && Math.random() < 0.6 ? rand(near)
        : rand(cats.filter(function (c) { return c !== cat; }));
      var group = pick(CATEGORIAS[cat], size - 1);
      var candidates = CATEGORIAS[otherCat].filter(function (w) { return CATEGORIAS[cat].indexOf(w) < 0; });
      var odd = rand(candidates);
      var words = shuffle(group.concat([odd]));
      show(
        header('Rodada ' + round + ' de ' + ROUNDS) +
        '<div class="bar"><div id="bar"></div></div>' +
        '<p class="muted center" style="margin-top:16px">Qual palavra não combina com as outras?</p>' +
        '<div class="grid">' + words.map(function (w) {
          return '<button class="choice" data-w="' + esc(w) + '">' + esc(w) + '</button>';
        }).join('') + '</div><div class="feedback" id="fb"></div>'
      );
      on('#quit', home);
      later(function () { timerBar(limit); }, 20);
      var t0 = Date.now(), answered = false;
      function reveal(ok, chosen) {
        answered = true;
        $all('.choice').forEach(function (b) {
          b.disabled = true;
          if (b.getAttribute('data-w') === odd) b.className = 'choice right';
          else if (b === chosen) b.className = 'choice wrong';
        });
        $('#fb').innerHTML = (ok ? '✓ ' : chosen ? '✗ ' : '⏱ ') +
          '<span class="small">O grupo era <b>' + cat + '</b>.</span>';
        $('#fb').style.color = ok ? '#2f8a4c' : '#c0392b';
        later(next, ok ? 900 : 1800);
      }
      $all('.choice').forEach(function (b) {
        b.addEventListener('click', function () {
          if (answered) return;
          var ok = b.getAttribute('data-w') === odd;
          if (ok) {
            var secs = (Date.now() - t0) / 1000;
            times.push(secs);
            hits += 1;
            base += 10 + Math.max(0, Math.round((limit - secs) * 2));
          }
          reveal(ok, b);
        });
      });
      later(function () { if (!answered) reveal(false, null); }, limit * 1000);
    }

    function end() {
      var avg = times.length ? times.reduce(function (a, b) { return a + b; }, 0) / times.length : 0;
      var perf = hits >= 9 ? 1 : hits <= 5 ? -1 : 0;
      finish({
        base: base, perf: perf, hits: hits,
        hint: 'Para subir, acerte 9 de 10.',
        lines: [['Acertos', hits + ' de ' + ROUNDS], ['Tempo médio', avg ? avg.toFixed(1).replace('.', ',') + ' s' : '–']],
        tip: 'Leia todas as palavras antes de tocar e pergunte-se: o que três delas têm em comum?'
      });
    }
    next();
  }

  // =====================================================================
  // 4) Cor ou palavra — velocidade de processamento
  // =====================================================================
  var CORES = [
    { nome: 'VERMELHO', hex: '#c0392b' },
    { nome: 'AZUL', hex: '#2563c9' },
    { nome: 'VERDE', hex: '#2f8a4c' },
    { nome: 'ROXO', hex: '#7d3cb5' }
  ];
  function runCor(level, finish) {
    var DURATION = 40;
    var hits = 0, wrong = 0, times = [], current, rule, shownAt, ended = false;
    var congruent = Math.max(0.1, 0.3 - level * 0.03);

    show(
      header(DURATION + ' s') +
      '<div class="bar"><div id="bar"></div></div>' +
      '<p class="rule" id="rule"></p>' +
      '<div class="big-word" id="word"></div>' +
      '<div class="colors" id="colors"></div>' +
      '<div class="feedback" id="fb"></div>'
    );
    on('#quit', home);

    function drawButtons() {
      $('#colors').innerHTML = shuffle(CORES).map(function (c) {
        return '<button class="color-btn" data-c="' + c.nome + '" style="background:' + c.hex + '">' + c.nome + '</button>';
      }).join('');
    }
    function nextWord() {
      var ink = rand(CORES);
      var text = Math.random() < congruent ? ink : rand(CORES.filter(function (c) { return c !== ink; }));
      rule = level >= 4 && Math.random() < 0.3 ? 'palavra' : 'cor';
      current = rule === 'cor' ? ink : text;
      var r = $('#rule');
      r.textContent = rule === 'cor' ? 'Toque na COR da tinta' : 'Agora: toque no que está ESCRITO';
      r.className = 'rule' + (rule === 'palavra' ? ' alt' : '');
      var w = $('#word');
      w.textContent = text.nome;
      w.style.color = ink.hex;
      if (level >= 3) drawButtons();
      shownAt = Date.now();
    }

    app.addEventListener('click', onTap);
    function onTap(ev) {
      var b = ev.target.closest ? ev.target.closest('.color-btn') : null;
      if (!b || ended) return;
      var fb = $('#fb');
      if (b.getAttribute('data-c') === current.nome) {
        hits++; times.push(Date.now() - shownAt);
        fb.textContent = '✓'; fb.style.color = '#2f8a4c';
      } else {
        wrong++;
        fb.textContent = '✗'; fb.style.color = '#c0392b';
      }
      nextWord();
    }

    drawButtons();
    var start = Date.now();
    later(function () { timerBar(DURATION); }, 20);
    every(function () {
      var left = Math.max(0, DURATION - Math.floor((Date.now() - start) / 1000));
      var p = $('#pill'); if (p) p.textContent = left + ' s';
    }, 250);
    later(function () {
      ended = true;
      app.removeEventListener('click', onTap);
      var avg = times.length ? Math.round(times.reduce(function (a, b) { return a + b; }, 0) / times.length) : 0;
      var total = hits + wrong;
      var acc = total ? Math.round(hits / total * 100) : 0;
      var target = 14 + level * 2;
      var perf = acc >= 90 && hits >= target ? 1 : (acc < 70 || hits < 6 + level) ? -1 : 0;
      finish({
        base: Math.max(0, hits * 10 - wrong * 5), perf: perf, hits: hits, acc: acc, total: total,
        hint: 'Para subir: ' + target + ' acertos com 90% de precisão.',
        lines: [['Acertos', hits], ['Erros', wrong], ['Precisão', acc + '%'], ['Tempo médio', avg ? (avg / 1000).toFixed(2).replace('.', ',') + ' s' : '–']],
        tip: acc < 80 ? 'Vá com calma: acertar vale mais do que correr.'
          : avg > 1200 ? 'Boa precisão! Agora tente responder um pouco mais rápido.'
          : 'Ótimo equilíbrio entre rapidez e atenção.'
      });
    }, DURATION * 1000);
    // Se sair no meio, tira o ouvinte de toques.
    on('#quit', function () { ended = true; app.removeEventListener('click', onTap); });
    nextWord();
  }

  // =====================================================================
  // 5) Anagrama — resolução de problemas
  // =====================================================================
  function anagramaLen(level) { var a = 4 + Math.floor((level - 1) / 2); return [a, a + 1]; }
  function runAnagrama(level, finish) {
    var DURATION = 90;
    var range = anagramaLen(level);
    var valid = {};
    PALAVRAS.forEach(function (w) { valid[w] = 1; });
    var bank = PALAVRAS.filter(function (w) { return /^[^\s-]+$/.test(w) && w.length >= range[0] && w.length <= range[1]; });
    if (bank.length < 10) bank = PALAVRAS.filter(function (w) { return /^[^\s-]+$/.test(w) && w.length >= 4; });
    bank = shuffle(bank);
    var solved = 0, skipped = 0, hints = 0, base = 0, used = 0, ended = false;
    var target, letters, built, hinted;

    show(
      header(DURATION + ' s') +
      '<div class="bar"><div id="bar"></div></div>' +
      '<p class="muted center small" id="info" style="margin-top:12px"></p>' +
      '<div class="answer-line" id="line"></div>' +
      '<div class="tiles" id="tiles"></div>' +
      '<div class="feedback" id="fb"></div>' +
      '<div class="three"><button class="btn secondary" id="del">⌫ Apagar</button>' +
      '<button class="btn secondary" id="hint">💡 Dica</button>' +
      '<button class="btn secondary" id="skip">Pular</button></div>'
    );
    on('#quit', function () { ended = true; home(); });

    function newWord() {
      target = bank[used % bank.length]; used += 1;
      var mixed;
      do { mixed = shuffle(target.split('')); } while (mixed.join('') === target && target.length > 1);
      letters = mixed.map(function (ch, i) { return { ch: ch, i: i, used: false }; });
      built = []; hinted = 0;
      $('#info').textContent = 'Resolvidas: ' + solved + ' · ' + target.length + ' letras';
      draw();
    }
    function draw() {
      $('#line').innerHTML = target.split('').map(function (_, i) {
        var b = built[i];
        return '<span class="slot' + (i < hinted ? ' hinted' : '') + '">' + (b ? esc(b.ch.toUpperCase()) : '') + '</span>';
      }).join('');
      $('#tiles').innerHTML = letters.map(function (l) {
        return '<button class="tile' + (l.used ? ' used' : '') + '" data-i="' + l.i + '"' + (l.used ? ' disabled' : '') + '>' + esc(l.ch.toUpperCase()) + '</button>';
      }).join('');
      $all('.tile').forEach(function (t) {
        t.addEventListener('click', function () {
          if (ended) return;
          var l = letters[Number(t.getAttribute('data-i'))];
          if (l.used) return;
          l.used = true; built.push(l); draw();
          if (built.length === target.length) check();
        });
      });
    }
    function check() {
      var word = built.map(function (l) { return l.ch; }).join('');
      var fb = $('#fb');
      if (word === target || valid[word]) {
        solved += 1;
        base += target.length * 6 - hinted * 5;
        fb.textContent = '✓ ' + word; fb.style.color = '#2f8a4c';
        later(newWord, 500);
      } else {
        fb.textContent = 'Não é essa. Tente de novo!'; fb.style.color = '#c0392b';
        $('#line').classList.add('shake');
        later(function () {
          $('#line').classList.remove('shake');
          built = built.slice(0, hinted);
          letters.forEach(function (l) { l.used = built.indexOf(l) >= 0; });
          draw();
        }, 500);
      }
    }
    on('#del', function () {
      if (built.length > hinted) { built.pop().used = false; draw(); }
    });
    on('#hint', function () {
      if (hinted >= target.length - 1) return;
      // Recomeça a palavra com as primeiras letras certas.
      hints += 1; hinted += 1;
      letters.forEach(function (l) { l.used = false; });
      built = [];
      for (var k = 0; k < hinted; k++) {
        var l = letters.filter(function (x) { return !x.used && x.ch === target[k]; })[0];
        l.used = true; built.push(l);
      }
      draw();
    });
    on('#skip', function () {
      skipped += 1;
      $('#fb').textContent = 'Era: ' + target; $('#fb').style.color = '#6b6f76';
      newWord();
    });

    var start = Date.now();
    later(function () { timerBar(DURATION); }, 20);
    every(function () {
      var left = Math.max(0, DURATION - Math.floor((Date.now() - start) / 1000));
      var p = $('#pill'); if (p) p.textContent = left + ' s';
    }, 250);
    later(function () {
      ended = true;
      var perf = solved >= 5 ? 1 : solved <= 1 ? -1 : 0;
      finish({
        base: Math.max(0, base), perf: perf, solved: solved, hints: hints,
        hint: 'Para subir, resolva 5 em 90 segundos.',
        lines: [['Resolvidas', solved], ['Puladas', skipped], ['Dicas usadas', hints]],
        tip: 'Procure primeiro pedaços comuns do português, como "ão", "nh", "ch" e "lh".'
      });
    }, DURATION * 1000);
    newWord();
  }

  // =====================================================================
  // 6) Ache o sinônimo — linguagem
  // =====================================================================
  var SIN_TIERS = [[1], [1, 2], [2], [2, 3], [3]];
  function sinTierIdx(level) { return level <= 3 ? 0 : level <= 5 ? 1 : level <= 7 ? 2 : level <= 8 ? 3 : 4; }
  function sinTime(level) { return Math.max(5, Math.round(12 - level * 0.7)); }

  // Agrupa palavras ligadas por sinônimo (direta ou indiretamente), para nunca usar
  // como opção errada uma palavra que também poderia ser certa.
  var sinGroups = null;
  function sinGroupOf(w) {
    if (!sinGroups) {
      var parent = {};
      var find = function (x) { while (parent[x] && parent[x] !== x) x = parent[x]; return x; };
      var union = function (a, b) {
        if (!parent[a]) parent[a] = a; if (!parent[b]) parent[b] = b;
        var ra = find(a), rb = find(b); if (ra !== rb) parent[ra] = rb;
      };
      Object.keys(SINONIMOS).forEach(function (t) {
        Object.keys(SINONIMOS[t]).forEach(function (k) {
          SINONIMOS[t][k].forEach(function (syn) { union(k, syn); });
        });
      });
      SIN_RELACIONADAS.forEach(function (par) { union(par[0], par[1]); });
      sinGroups = { find: find };
    }
    return sinGroups.find(w);
  }

  function runSinonimo(level, finish) {
    var ROUNDS = 10, round = 0, hits = 0, base = 0, times = [];
    var tiers = SIN_TIERS[sinTierIdx(level)], limit = sinTime(level);
    var entries = [], pool = [];
    tiers.forEach(function (t) {
      Object.keys(SINONIMOS[t]).forEach(function (k) {
        entries.push({ word: k, syns: SINONIMOS[t][k] });
        pool.push(k);
        SINONIMOS[t][k].forEach(function (x) { pool.push(x); });
      });
    });
    var queue = shuffle(entries).slice(0, ROUNDS);

    function next() {
      if (round >= ROUNDS) return end();
      var e = queue[round]; round += 1;
      var right = rand(e.syns);
      var group = sinGroupOf(e.word);
      var seen = {};
      var wrongs = shuffle(pool).filter(function (w) {
        if (seen[w] || sinGroupOf(w) === group) return false;
        seen[w] = 1; return true;
      }).slice(0, 3);
      var options = shuffle(wrongs.concat([right]));
      show(
        header('Rodada ' + round + ' de ' + ROUNDS) +
        '<div class="bar"><div id="bar"></div></div>' +
        '<p class="muted center" style="margin-top:20px">Qual palavra tem o mesmo sentido de</p>' +
        '<div class="big-word syn">' + esc(e.word) + '</div>' +
        '<div class="options">' + options.map(function (w) {
          return '<button class="choice" data-w="' + esc(w) + '">' + esc(w) + '</button>';
        }).join('') + '</div><div class="feedback" id="fb"></div>'
      );
      on('#quit', home);
      later(function () { timerBar(limit); }, 20);
      var t0 = Date.now(), answered = false;
      function reveal(ok, chosen) {
        answered = true;
        $all('.choice').forEach(function (b) {
          b.disabled = true;
          if (b.getAttribute('data-w') === right) b.className = 'choice right';
          else if (b === chosen) b.className = 'choice wrong';
        });
        $('#fb').innerHTML = (ok ? '✓ ' : chosen ? '✗ ' : '⏱ ') +
          '<span class="small">' + esc(e.word) + ' = ' + e.syns.map(esc).join(', ') + '</span>';
        $('#fb').style.color = ok ? '#2f8a4c' : '#c0392b';
        later(next, ok ? 1100 : 2000);
      }
      $all('.choice').forEach(function (b) {
        b.addEventListener('click', function () {
          if (answered) return;
          var ok = b.getAttribute('data-w') === right;
          if (ok) {
            var secs = (Date.now() - t0) / 1000;
            times.push(secs); hits += 1;
            base += 10 + Math.max(0, Math.round((limit - secs) * 2));
          }
          reveal(ok, b);
        });
      });
      later(function () { if (!answered) reveal(false, null); }, limit * 1000);
    }

    function end() {
      var avg = times.length ? times.reduce(function (a, b) { return a + b; }, 0) / times.length : 0;
      var perf = hits >= 9 ? 1 : hits <= 5 ? -1 : 0;
      finish({
        base: base, perf: perf, hits: hits,
        hint: 'Para subir, acerte 9 de 10.',
        lines: [['Acertos', hits + ' de ' + ROUNDS], ['Tempo médio', avg ? avg.toFixed(1).replace('.', ',') + ' s' : '–']],
        tip: 'Quando estiver em dúvida, tente trocar a palavra pela opção numa frase. Se o sentido continuar igual, é sinônimo.'
      });
    }
    next();
  }

  // =====================================================================
  // Iniciar
  // =====================================================================
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
  home();
  syncOnline(); // conta a visita de hoje
})();
