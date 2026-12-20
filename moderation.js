// Filtro de apelidos: bloqueia palavrões, ofensas e termos discriminatórios.
// A comparação ignora acentos, maiúsculas, espaços, números no lugar de letras (ex.: 0 = o)
// e letras repetidas. Para bloquear mais termos, acrescente-os às listas abaixo (sem acento).
var Moderacao = (function () {
  'use strict';

  // Bloqueados mesmo quando aparecem dentro de outra palavra.
  var TRECHOS = [
    'porra', 'caralh', 'buceta', 'boceta', 'xoxota', 'piroca', 'punheta', 'foder', 'fodase', 'fodido',
    'merda', 'bosta', 'arrombad', 'cuzao', 'filhodaput', 'fdp', 'putinha', 'vagabund', 'vadia',
    'piranha', 'safad', 'otario', 'babaca', 'imbecil', 'idiota', 'retardad', 'mongoloid', 'debiloide',
    'viadinh', 'bichinha', 'sapatao', 'traveco', 'boiola', 'baitola', 'macaca', 'macaco', 'crioul',
    'tiziu', 'neguinh', 'negrinh', 'beicud', 'cabelorui', 'judeuzinh', 'nazis', 'hitler', 'kkk',
    'estupr', 'pedofil', 'nazist', 'terroris', 'suicid', 'matarvoc', 'macumbeir', 'gorda', 'baleia',
    'aleijad', 'leproso', 'favelad', 'baianad', 'putaria', 'sexo', 'penis', 'vagina',
    'fuck', 'shit', 'bitch', 'nigg', 'cunt', 'dick', 'pussy', 'whore', 'slut', 'faggot'
  ];
  // Bloqueados só quando são a palavra inteira (evita barrar nomes como "Cuca").
  var PALAVRAS_INTEIRAS = ['cu', 'pau', 'rola', 'puta', 'viado', 'cacete', 'corno', 'bicha', 'burro', 'anta', 'lixo', 'verme'];

  function normalize(s) {
    return String(s).toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a')
      .replace(/5/g, 's').replace(/7/g, 't').replace(/@/g, 'a').replace(/\$/g, 's');
  }
  function squeeze(s) { return s.replace(/(.)\1+/g, '$1'); }

  // Devolve true se o apelido pode ser usado.
  function nomeOk(nome) {
    var n = normalize(nome);
    var junto = n.replace(/[^a-z]/g, '');
    var variantes = [junto, squeeze(junto)];
    for (var i = 0; i < TRECHOS.length; i++) {
      for (var j = 0; j < variantes.length; j++) {
        if (variantes[j].indexOf(TRECHOS[i]) >= 0) return false;
      }
    }
    var palavras = n.split(/[^a-z]+/).filter(Boolean);
    for (var k = 0; k < palavras.length; k++) {
      var p = palavras[k], q = squeeze(p);
      if (PALAVRAS_INTEIRAS.indexOf(p) >= 0 || PALAVRAS_INTEIRAS.indexOf(q) >= 0) return false;
    }
    return true;
  }

  return { nomeOk: nomeOk };
})();
