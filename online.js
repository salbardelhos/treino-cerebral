// Parte on-line do app: identificação do jogador, ranking e contagem de jogadores.
// Usa as APIs REST do Firebase (login anônimo + Firestore), sem bibliotecas extras.
var Online = (function () {
  'use strict';

  var cfg = typeof FIREBASE_CONFIG !== 'undefined' ? FIREBASE_CONFIG : null;
  var AUTH_KEY = 'treino-cerebral-auth';

  function enabled() { return !!(cfg && cfg.apiKey && cfg.projectId); }
  function docsUrl() {
    return 'https://firestore.googleapis.com/v1/projects/' + cfg.projectId + '/databases/(default)/documents';
  }

  // ---------- login anônimo ----------
  function loadAuth() { try { return JSON.parse(localStorage.getItem(AUTH_KEY)) || null; } catch (e) { return null; } }
  function saveAuth(a) { try { localStorage.setItem(AUTH_KEY, JSON.stringify(a)); } catch (e) {} }

  function postJson(url, body, token) {
    var headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    return fetch(url, { method: 'POST', headers: headers, body: JSON.stringify(body) }).then(check);
  }
  function check(r) {
    return r.json().catch(function () { return {}; }).then(function (j) {
      if (!r.ok) {
        var err = new Error((j.error && j.error.message) || ('HTTP ' + r.status));
        err.status = r.status;
        throw err;
      }
      return j;
    });
  }

  function auth() {
    var a = loadAuth();
    if (a && a.idToken && a.exp > Date.now() + 60000) return Promise.resolve(a);
    if (a && a.refreshToken) {
      return fetch('https://securetoken.googleapis.com/v1/token?key=' + cfg.apiKey, {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.refreshToken)
      }).then(check).then(function (j) {
        a = { uid: j.user_id, idToken: j.id_token, refreshToken: j.refresh_token, exp: Date.now() + Number(j.expires_in) * 1000 };
        saveAuth(a); return a;
      });
    }
    return postJson('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + cfg.apiKey, { returnSecureToken: true })
      .then(function (j) {
        a = { uid: j.localId, idToken: j.idToken, refreshToken: j.refreshToken, exp: Date.now() + Number(j.expiresIn) * 1000 };
        saveAuth(a); return a;
      });
  }
  function myUid() { var a = loadAuth(); return a ? a.uid : null; }

  // ---------- conversão de/para o formato do Firestore ----------
  function toFields(o) {
    var f = {};
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (typeof v === 'number') f[k] = { integerValue: String(Math.round(v)) };
      else f[k] = { stringValue: String(v) };
    });
    return f;
  }
  function fromDoc(d) {
    var o = { id: d.name.split('/').pop() };
    Object.keys(d.fields || {}).forEach(function (k) {
      var v = d.fields[k];
      o[k] = v.integerValue !== undefined ? Number(v.integerValue) : v.stringValue !== undefined ? v.stringValue : null;
    });
    return o;
  }

  // ---------- envio dos pontos ----------
  var pending = null, busy = false;
  // data: { code, name, xp, level, week, weekXp, streak, lastDay }
  // Resposta: 'ok', 'denied' (senha de acesso errada) ou 'offline' (sem conexão ou outro erro).
  function send(data) {
    return auth().then(function (a) {
      return fetch(docsUrl() + '/players/' + a.uid, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.idToken },
        body: JSON.stringify({ fields: toFields(data) })
      }).then(check);
    }).then(function () { return 'ok'; }, function (e) { return e && e.status === 403 ? 'denied' : 'offline'; });
  }
  // Usa uma senha individual: grava neste aparelho a posse da senha (codes/{SENHA}.uid).
  // Resposta: 'ok', 'denied' (senha não existe, foi cancelada ou já está em outro aparelho) ou 'offline'.
  function claim(code) {
    return auth().then(function (a) {
      var url = docsUrl() + '/codes/' + encodeURIComponent(code) +
        '?updateMask.fieldPaths=uid&currentDocument.exists=true';
      return fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.idToken },
        body: JSON.stringify({ fields: { uid: { stringValue: a.uid } } })
      }).then(check);
    }).then(function () { return 'ok'; }, function (e) {
      return e && (e.status === 403 || e.status === 404) ? 'denied' : 'offline';
    });
  }

  // Envio em fila: se já houver um envio em andamento, manda só o mais recente depois.
  function sync(data) {
    if (!enabled() || !data.name) return Promise.resolve('offline');
    pending = data;
    if (busy) return Promise.resolve('queued');
    busy = true;
    var d = pending; pending = null;
    return send(d).then(function (res) {
      busy = false;
      if (pending) sync(pending);
      return res;
    });
  }

  // ---------- leitura do ranking ----------
  var PUBLIC_FIELDS = ['name', 'xp', 'level', 'week', 'weekXp', 'streak', 'lastDay'];
  function runQuery(q) {
    q.select = { fields: PUBLIC_FIELDS.map(function (f) { return { fieldPath: f }; }) };
    return auth().then(function (a) {
      return postJson(docsUrl() + ':runQuery', { structuredQuery: q }, a.idToken);
    }).then(function (rows) {
      return rows.filter(function (r) { return r.document; }).map(function (r) { return fromDoc(r.document); });
    });
  }
  function count(where) {
    var q = { from: [{ collectionId: 'players' }] };
    if (where) q.where = where;
    return auth().then(function (a) {
      return postJson(docsUrl() + ':runAggregationQuery', {
        structuredAggregationQuery: { structuredQuery: q, aggregations: [{ alias: 'n', count: {} }] }
      }, a.idToken);
    }).then(function (rows) {
      var r = rows[0] && rows[0].result && rows[0].result.aggregateFields;
      return r ? Number(r.n.integerValue) : 0;
    });
  }
  function eq(field, value) {
    return { fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: { stringValue: value } } };
  }

  // Ranking geral: os 50 com mais XP.
  function topAll() {
    return runQuery({ from: [{ collectionId: 'players' }], orderBy: [{ field: { fieldPath: 'xp' }, direction: 'DESCENDING' }], limit: 50 });
  }
  // Ranking da semana: filtra a semana e ordena aqui (evita precisar de índice extra).
  function topWeek(week) {
    return runQuery({ from: [{ collectionId: 'players' }], where: eq('week', week), limit: 500 }).then(function (list) {
      return list.sort(function (a, b) { return (b.weekXp || 0) - (a.weekXp || 0); }).slice(0, 50);
    });
  }
  function stats(today, week) {
    return Promise.all([count(null), count(eq('lastDay', today)), count(eq('week', week))]).then(function (n) {
      return { total: n[0], today: n[1], week: n[2] };
    });
  }

  return { enabled: enabled, sync: sync, send: send, claim: claim, topAll: topAll, topWeek: topWeek, stats: stats, myUid: myUid };
})();
