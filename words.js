// Palavras usadas nos exercícios, separadas por categoria.
// Pode acrescentar palavras ou categorias novas à vontade.
var CATEGORIAS = {
  'frutas': ['banana', 'maçã', 'laranja', 'uva', 'limão', 'morango', 'abacaxi', 'melancia', 'manga', 'pera', 'goiaba', 'mamão', 'caju', 'coco'],
  'animais': ['gato', 'cachorro', 'cavalo', 'vaca', 'galinha', 'peixe', 'pássaro', 'coelho', 'tartaruga', 'leão', 'tigre', 'urso', 'baleia', 'formiga', 'abelha', 'borboleta', 'zebra', 'girafa'],
  'coisas de cozinha': ['garrafa', 'copo', 'prato', 'faca', 'colher', 'panela', 'garfo', 'xícara', 'frigideira', 'chaleira', 'peneira', 'concha'],
  'transportes': ['carro', 'bicicleta', 'barco', 'avião', 'trem', 'ônibus', 'moto', 'navio', 'caminhão', 'helicóptero', 'canoa', 'metrô'],
  'natureza': ['rio', 'mar', 'praia', 'montanha', 'floresta', 'flor', 'árvore', 'folha', 'pedra', 'areia', 'nuvem', 'chuva', 'vento', 'sol', 'lua', 'estrela'],
  'partes da casa': ['janela', 'porta', 'escada', 'telhado', 'parede', 'cozinha', 'quarto', 'banheiro', 'sala', 'varanda', 'quintal', 'garagem'],
  'móveis': ['cadeira', 'mesa', 'cama', 'sofá', 'armário', 'estante', 'poltrona', 'banco', 'gaveta', 'espelho', 'tapete', 'cortina'],
  'comidas': ['pão', 'queijo', 'leite', 'café', 'arroz', 'feijão', 'bolo', 'sopa', 'ovo', 'mel', 'pizza', 'macarrão', 'biscoito', 'pudim'],
  'instrumentos musicais': ['violão', 'piano', 'tambor', 'flauta', 'harpa', 'trompete', 'sanfona', 'saxofone', 'violino', 'pandeiro'],
  'lugares da cidade': ['teatro', 'escola', 'hospital', 'mercado', 'farmácia', 'padaria', 'museu', 'biblioteca', 'estádio', 'praça', 'banco', 'cinema'],
  'objetos': ['livro', 'relógio', 'caneta', 'lápis', 'caderno', 'mapa', 'carta', 'vela', 'lâmpada', 'telefone', 'rádio', 'chave', 'tesoura', 'martelo'],
  'roupas e acessórios': ['sapato', 'chapéu', 'camisa', 'calça', 'meia', 'vestido', 'casaco', 'luva', 'saia', 'gravata', 'óculos', 'anel', 'colar', 'bolsa'],
  'cores': ['azul', 'verde', 'amarelo', 'vermelho', 'roxo', 'laranja', 'rosa', 'marrom', 'cinza', 'preto', 'branco'],
  'profissões': ['médica', 'professor', 'cozinheira', 'motorista', 'pintor', 'dentista', 'bombeira', 'padeiro', 'advogada', 'enfermeiro', 'engenheira', 'jornalista']
};

// Categorias parecidas: no nível mais alto, a intrusa vem de uma delas (fica mais difícil).
var PARECIDAS = {
  'frutas': ['comidas'], 'comidas': ['frutas'],
  'móveis': ['partes da casa', 'objetos'], 'partes da casa': ['móveis', 'lugares da cidade'],
  'coisas de cozinha': ['objetos', 'móveis'], 'objetos': ['coisas de cozinha', 'roupas e acessórios'],
  'natureza': ['animais'], 'animais': ['natureza'],
  'lugares da cidade': ['partes da casa', 'profissões'], 'profissões': ['médica', 'professor', 'cozinheira', 'motorista', 'pintor', 'dentista', 'bombeira', 'padeiro', 'advogada', 'enfermeiro', 'engenheira', 'jornalista'],
  'transportes': ['objetos'], 'instrumentos musicais': ['objetos'],
  'roupas e acessórios': ['objetos'], 'cores': ['frutas']
};

// Lista única, sem repetições (algumas palavras estão em duas categorias).
var PALAVRAS = (function () {
  var seen = {}, out = [];
  Object.keys(CATEGORIAS).forEach(function (c) {
    if (c === 'cores') return; // cores confundem o exercício de cores
    CATEGORIAS[c].forEach(function (w) { if (!seen[w]) { seen[w] = 1; out.push(w); } });
  });
  return out;
})();
