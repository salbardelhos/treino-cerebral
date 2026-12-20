// Ampliação da lista de sinônimos, organizada por temas (famílias).
// Palavras da mesma família nunca aparecem como opção errada umas das outras,
// porque têm sentidos próximos. Lista própria do app, português do Brasil.
// Formato: SIN_FAMILIAS[faixa] = [ família, família, ... ]; família = [ [palavra, sinônimos...], ... ]
var SIN_FAMILIAS = {
  1: [
    // movimento
    [['subir', 'escalar', 'ascender'], ['descer', 'baixar'], ['entrar', 'ingressar', 'adentrar'],
     ['voltar', 'regressar', 'retornar'], ['pular', 'saltar'], ['cair', 'tombar'], ['empurrar', 'impelir'],
     ['puxar', 'arrastar'], ['girar', 'rodar'], ['parar', 'deter'], ['seguir', 'acompanhar'],
     ['fugir', 'escapar'], ['levar', 'transportar', 'conduzir'], ['jogar', 'arremessar', 'atirar'],
     ['pegar', 'agarrar', 'apanhar'], ['soltar', 'liberar'], ['colocar', 'pôr'], ['esperar', 'aguardar'],
     ['apressar', 'acelerar']],
    // comunicação
    [['contar', 'narrar', 'relatar'], ['avisar', 'alertar', 'advertir'], ['explicar', 'esclarecer'],
     ['chamar', 'convocar'], ['conversar', 'dialogar', 'papear'], ['ensinar', 'instruir', 'lecionar'],
     ['aprender', 'assimilar'], ['escrever', 'redigir'], ['anunciar', 'divulgar', 'noticiar'],
     ['cochichar', 'sussurrar'], ['reclamar', 'queixar-se', 'protestar']],
    // sentimentos
    [['feliz', 'contente', 'satisfeito'], ['zangado', 'irritado', 'enfurecido'], ['assustado', 'amedrontado', 'apavorado'],
     ['preocupado', 'aflito', 'inquieto'], ['tranquilo', 'sossegado', 'calmo'], ['orgulhoso', 'vaidoso'],
     ['envergonhado', 'encabulado', 'constrangido'], ['carinho', 'afeto', 'ternura'], ['amor', 'paixão', 'afeição'],
     ['raiva', 'fúria', 'ira'], ['saudade', 'nostalgia'], ['vontade', 'desejo', 'anseio'],
     ['surpresa', 'espanto', 'assombro'], ['esperança', 'expectativa'], ['sorte', 'fortuna', 'ventura'],
     ['susto', 'sobressalto'], ['entediado', 'enfastiado'], ['acalmar', 'tranquilizar', 'serenar'],
     ['assustar', 'amedrontar', 'apavorar'], ['agradar', 'contentar', 'satisfazer'], ['rir', 'gargalhar'],
     ['chorar', 'lacrimejar']],
    // tamanho e forma
    [['muito', 'bastante'], ['enorme', 'gigantesco', 'colossal'], ['minúsculo', 'ínfimo', 'microscópico'],
     ['grosso', 'espesso', 'encorpado'], ['fino', 'delgado'], ['comprido', 'longo', 'extenso'],
     ['pesado', 'maciço'], ['leve', 'ligeiro'], ['redondo', 'circular', 'arredondado'], ['torto', 'curvo'],
     ['reto', 'direito', 'retilíneo'], ['aumentar', 'ampliar', 'expandir'], ['diminuir', 'reduzir', 'encolher'],
     ['esticar', 'estender', 'alongar'], ['encher', 'abarrotar'], ['esvaziar', 'desocupar']],
    // como as pessoas são
    [['inteligente', 'esperto', 'perspicaz'], ['bondoso', 'bom', 'benevolente'], ['simpático', 'agradável', 'amável'],
     ['valente', 'corajoso', 'destemido'], ['medroso', 'temeroso', 'receoso'], ['quieto', 'calado', 'silencioso'],
     ['trabalhador', 'esforçado', 'dedicado'], ['sincero', 'franco', 'verdadeiro'], ['curioso', 'interessado', 'indagador'],
     ['distraído', 'desatento', 'aéreo'], ['atento', 'concentrado', 'vigilante'], ['organizado', 'arrumado', 'ordenado'],
     ['bagunçado', 'desarrumado', 'desordenado'], ['responsável', 'compromissado']],
    // natureza e tempo
    [['tempestade', 'temporal', 'tormenta'], ['neblina', 'névoa', 'cerração'], ['morro', 'colina', 'outeiro'],
     ['mata', 'bosque', 'selva'], ['pedra', 'rocha'], ['chão', 'solo', 'piso'], ['céu', 'firmamento'],
     ['luz', 'claridade', 'luminosidade'], ['calor', 'quentura'], ['quente', 'cálido', 'aquecido']],
    // lugares, coisas e pessoas
    [['quarto', 'dormitório', 'aposento'], ['banheiro', 'toalete', 'lavabo'], ['cama', 'leito'],
     ['roupa', 'vestimenta', 'traje'], ['sapato', 'calçado'], ['carro', 'automóvel', 'veículo'], ['ônibus', 'coletivo'],
     ['comida', 'alimento', 'refeição'], ['remédio', 'medicamento', 'fármaco'], ['escola', 'colégio'],
     ['aluno', 'estudante'], ['professor', 'mestre', 'educador'], ['livro', 'obra', 'volume'], ['carta', 'correspondência'],
     ['foto', 'fotografia', 'retrato'], ['música', 'canção', 'melodia'], ['festa', 'comemoração', 'celebração'],
     ['jogo', 'partida'], ['loja', 'estabelecimento', 'comércio'], ['rua', 'via', 'logradouro'], ['cidade', 'município'],
     ['país', 'nação'], ['povo', 'população'], ['emprego', 'ocupação', 'cargo'], ['salário', 'remuneração', 'vencimento'],
     ['preço', 'valor', 'custo'], ['barato', 'econômico'], ['caro', 'custoso', 'dispendioso']],
    // ações do dia a dia
    [['comprar', 'adquirir'], ['vender', 'comercializar'], ['dormir', 'repousar', 'descansar'], ['acordar', 'despertar'],
     ['lavar', 'limpar', 'higienizar'], ['beber', 'tomar', 'ingerir'], ['comer', 'alimentar-se'], ['vestir', 'trajar'],
     ['usar', 'utilizar', 'empregar'], ['fazer', 'realizar', 'executar'], ['criar', 'inventar', 'conceber'],
     ['construir', 'edificar', 'erguer'], ['destruir', 'arrasar', 'demolir'], ['cortar', 'talhar', 'aparar'],
     ['fechar', 'cerrar', 'trancar'], ['enviar', 'mandar', 'remeter'], ['receber', 'obter'], ['dar', 'oferecer', 'doar'],
     ['mudar', 'alterar', 'modificar'], ['procurar', 'buscar', 'pesquisar'], ['pensar', 'refletir', 'raciocinar'],
     ['acreditar', 'crer', 'confiar'], ['precisar', 'necessitar'], ['permitir', 'autorizar', 'consentir'],
     ['proibir', 'vetar'], ['brincar', 'divertir-se'], ['cansar', 'fatigar'], ['ferir', 'machucar', 'lesionar'],
     ['curar', 'sarar', 'restabelecer'], ['salvar', 'resgatar', 'livrar'], ['enfeitar', 'decorar', 'adornar'],
     ['sujar', 'manchar', 'emporcalhar']],
    // tempo e frequência
    [['depois', 'após', 'posteriormente'], ['antes', 'anteriormente', 'previamente'], ['sempre', 'constantemente', 'continuamente'],
     ['nunca', 'jamais'], ['época', 'período', 'era'], ['momento', 'instante']],
    // qualidades das coisas
    [['importante', 'relevante', 'significativo'], ['necessário', 'indispensável', 'essencial'], ['igual', 'idêntico', 'equivalente'],
     ['diferente', 'distinto', 'diverso'], ['parecido', 'semelhante', 'similar'], ['verdadeiro', 'real', 'autêntico'],
     ['falso', 'fingido', 'enganoso'], ['possível', 'viável', 'factível'], ['impossível', 'inviável'],
     ['perigoso', 'arriscado'], ['gostoso', 'saboroso', 'delicioso'], ['ótimo', 'excelente', 'excepcional'],
     ['estranho', 'esquisito', 'incomum'], ['normal', 'comum', 'habitual'], ['interessante', 'atraente', 'cativante'],
     ['cansativo', 'exaustivo', 'extenuante'], ['inútil', 'desnecessário', 'dispensável'], ['completo', 'inteiro', 'integral'],
     ['quebrado', 'danificado', 'avariado']],
    // tato, paladar e som
    [['macio', 'fofo', 'suave'], ['duro', 'rígido', 'firme'], ['liso', 'plano', 'uniforme'], ['áspero', 'rugoso'],
     ['doce', 'açucarado', 'adocicado'], ['azedo', 'ácido'], ['barulhento', 'ruidoso', 'estridente']],
    // corpo e saúde
    [['doença', 'enfermidade', 'moléstia'], ['saúde', 'bem-estar'], ['dor', 'sofrimento', 'padecimento'],
     ['ferida', 'machucado', 'lesão'], ['rosto', 'face', 'semblante'], ['barriga', 'abdômen', 'ventre'],
     ['cabelo', 'cabeleira'], ['suor', 'transpiração'], ['descanso', 'repouso', 'folga'], ['fome', 'apetite']],
    // família e convivência
    [['casamento', 'matrimônio', 'união'], ['esposo', 'marido', 'cônjuge'], ['bebê', 'neném', 'nenê'],
     ['encontro', 'reunião'], ['conversa', 'diálogo', 'bate-papo'], ['briga', 'discussão', 'desentendimento'],
     ['ajuda', 'auxílio', 'socorro'], ['favor', 'obséquio', 'gentileza'], ['grupo', 'turma', 'conjunto'],
     ['multidão', 'aglomeração', 'massa'], ['líder', 'chefe', 'dirigente'], ['dono', 'proprietário'],
     ['viagem', 'jornada'], ['passeio', 'volta', 'excursão'], ['férias', 'recesso']],
    // trabalho e dinheiro
    [['empresa', 'firma', 'companhia'], ['funcionário', 'empregado', 'colaborador'], ['tarefa', 'incumbência', 'afazer'],
     ['lucro', 'ganho', 'rendimento'], ['prejuízo', 'perda', 'dano'], ['dívida', 'débito'], ['pagar', 'quitar', 'saldar'],
     ['economizar', 'poupar'], ['gastar', 'despender'], ['negócio', 'transação'], ['contrato', 'pacto'],
     ['projeto', 'plano', 'proposta'], ['prazo', 'limite'], ['entrega', 'remessa', 'envio']],
    // mais ações do dia a dia
    [['emprestar', 'ceder'], ['devolver', 'restituir'], ['convidar', 'chamar'], ['visitar', 'frequentar'],
     ['ouvir', 'escutar'], ['ver', 'enxergar', 'avistar'], ['cheirar', 'farejar'], ['deitar', 'recostar'],
     ['levantar', 'erguer'], ['segurar', 'sustentar'], ['mexer', 'agitar', 'misturar'], ['cobrir', 'tapar'],
     ['furar', 'perfurar'], ['amarrar', 'atar', 'prender'], ['desamarrar', 'desatar'], ['molhar', 'umedecer'],
     ['secar', 'enxugar'], ['aquecer', 'esquentar'], ['esfriar', 'resfriar', 'gelar']]
  ],
  2: [
    // ideias e raciocínio
    [['raciocínio', 'pensamento', 'reflexão'], ['memória', 'lembrança', 'recordação'], ['ideia', 'noção', 'conceito'],
     ['opinião', 'parecer', 'juízo'], ['conhecimento', 'saber', 'sabedoria'], ['ignorância', 'desconhecimento'],
     ['habilidade', 'aptidão', 'destreza'], ['talento', 'dom', 'vocação'], ['inteligência', 'intelecto', 'perspicácia'],
     ['erudição', 'cultura', 'instrução'], ['concentração', 'foco'], ['distração', 'desatenção'],
     ['criatividade', 'inventividade', 'engenhosidade'], ['análise', 'exame', 'estudo'], ['hipótese', 'suposição', 'conjectura'],
     ['dedução', 'inferência'], ['solução', 'resposta', 'resolução'], ['problema', 'dificuldade', 'entrave'],
     ['objetivo', 'meta', 'propósito', 'finalidade'], ['motivo', 'razão', 'causa'], ['consequência', 'resultado', 'efeito'],
     ['exemplo', 'modelo', 'amostra'], ['regra', 'norma', 'preceito'], ['método', 'procedimento', 'técnica']],
    // caráter e atitudes
    [['arrogante', 'presunçoso', 'soberbo'], ['humildade', 'modéstia', 'simplicidade'], ['egoísta', 'individualista', 'interesseiro'],
     ['altruísta', 'solidário', 'abnegado'], ['traiçoeiro', 'desleal', 'pérfido'], ['prudência', 'cautela', 'precaução'],
     ['imprudente', 'descuidado', 'temerário'], ['persistência', 'perseverança', 'constância'], ['disciplina', 'rigor', 'ordem'],
     ['honestidade', 'integridade', 'retidão'], ['sinceridade', 'franqueza'], ['bondade', 'benevolência', 'generosidade'],
     ['crueldade', 'maldade', 'perversidade'], ['gratidão', 'reconhecimento', 'agradecimento'], ['inveja', 'cobiça'],
     ['vaidade', 'presunção'], ['ambição', 'aspiração', 'pretensão'], ['respeito', 'consideração', 'deferência'],
     ['desprezo', 'desdém', 'menosprezo'], ['tolerância', 'paciência', 'indulgência'], ['rude', 'grosseiro', 'indelicado']],
    // estados de ânimo
    [['otimista', 'esperançoso', 'confiante'], ['pessimista', 'desesperançoso', 'descrente'], ['entusiasmo', 'empolgação', 'ânimo'],
     ['serenidade', 'tranquilidade', 'calma'], ['agitação', 'alvoroço', 'tumulto'], ['ansiedade', 'aflição', 'angústia'],
     ['alívio', 'consolo', 'conforto'], ['satisfação', 'contentamento'], ['frustração', 'decepção', 'desilusão'],
     ['vergonha', 'constrangimento', 'acanhamento'], ['culpa', 'remorso', 'arrependimento'], ['confiança', 'fé', 'crença'],
     ['desconfiança', 'suspeita', 'receio']],
    // agir, decidir, avaliar
    [['aprimorar', 'aperfeiçoar', 'melhorar'], ['agravar', 'piorar', 'intensificar'], ['analisar', 'examinar', 'avaliar'],
     ['apontar', 'indicar', 'assinalar'], ['argumentar', 'alegar', 'sustentar'], ['assegurar', 'garantir', 'afirmar'],
     ['comprovar', 'confirmar', 'atestar'], ['negar', 'recusar', 'rejeitar'], ['aceitar', 'admitir', 'acolher'],
     ['adiar', 'postergar', 'protelar'], ['antecipar', 'adiantar'], ['abandonar', 'largar', 'deixar'],
     ['acumular', 'amontoar'], ['distribuir', 'repartir', 'partilhar'], ['conquistar', 'alcançar'],
     ['desistir', 'renunciar', 'abdicar'], ['insistir', 'teimar', 'persistir'], ['ignorar', 'desconsiderar', 'desprezar'],
     ['criticar', 'censurar', 'reprovar'], ['motivar', 'estimular', 'incentivar'], ['consolar', 'confortar', 'reconfortar'],
     ['ameaçar', 'intimidar'], ['enganar', 'iludir', 'ludibriar'], ['descobrir', 'desvendar', 'revelar'],
     ['simplificar', 'facilitar'], ['complicar', 'dificultar', 'embaraçar'], ['organizar', 'ordenar', 'arrumar'],
     ['planejar', 'projetar', 'programar'], ['participar', 'integrar'], ['colaborar', 'cooperar', 'contribuir'],
     ['competir', 'concorrer', 'disputar'], ['fracassar', 'falhar', 'malograr'], ['sobreviver', 'subsistir'],
     ['evitar', 'esquivar-se', 'prevenir'], ['preservar', 'conservar', 'manter'], ['restaurar', 'recuperar', 'reconstituir'],
     ['investigar', 'apurar', 'averiguar'], ['perceber', 'notar', 'reparar']],
    // como as coisas são
    [['ameno', 'agradável', 'suave'], ['extravagante', 'excêntrico', 'exagerado'], ['discreto', 'reservado', 'comedido'],
     ['luxuoso', 'suntuoso', 'opulento'], ['rústico', 'campestre', 'rural'], ['urbano', 'citadino'],
     ['atual', 'contemporâneo', 'presente'], ['futuro', 'vindouro', 'porvir'], ['provável', 'plausível', 'verossímil'],
     ['duvidoso', 'incerto', 'questionável'], ['supérfluo', 'excessivo', 'dispensável'], ['eficiente', 'eficaz', 'produtivo'],
     ['confuso', 'embaralhado', 'obscuro'], ['complexo', 'complicado', 'intrincado'], ['vago', 'impreciso', 'indefinido'],
     ['explícito', 'claro', 'manifesto'], ['visível', 'perceptível', 'aparente'], ['flexível', 'maleável', 'elástico'],
     ['agudo', 'pontiagudo', 'afiado'], ['profundo', 'fundo', 'abissal'], ['abrupto', 'repentino', 'brusco'],
     ['gradual', 'progressivo', 'paulatino'], ['eventual', 'ocasional', 'esporádico'], ['contínuo', 'ininterrupto', 'incessante'],
     ['temporário', 'provisório', 'passageiro'], ['definitivo', 'irrevogável'], ['legítimo', 'genuíno', 'autêntico'],
     ['ilegal', 'ilícito', 'proibido'], ['justo', 'imparcial', 'equitativo'], ['injusto', 'iníquo', 'parcial'],
     ['sensível', 'suscetível', 'delicado'], ['eloquente', 'expressivo', 'articulado'], ['ambíguo', 'dúbio', 'equívoco'],
     ['notório', 'público', 'conhecido']],
    // sociedade e leis
    [['lei', 'legislação', 'estatuto'], ['dever', 'obrigação', 'compromisso'], ['crime', 'delito', 'infração'],
     ['punição', 'castigo', 'pena'], ['sentença', 'veredito', 'decisão'], ['prova', 'evidência', 'indício'],
     ['acusação', 'denúncia', 'imputação'], ['liberdade', 'autonomia', 'independência'], ['segurança', 'proteção', 'amparo'],
     ['governo', 'administração', 'gestão'], ['eleição', 'votação', 'pleito'], ['comunidade', 'coletividade', 'sociedade'],
     ['costume', 'hábito', 'tradição'], ['cerimônia', 'solenidade', 'rito'], ['notícia', 'informação', 'novidade'],
     ['boato', 'rumor', 'fofoca'], ['propaganda', 'publicidade', 'anúncio'], ['acordo', 'convênio', 'trato']],
    // mudanças e resultados
    [['crescimento', 'desenvolvimento', 'expansão'], ['redução', 'diminuição', 'queda'], ['mudança', 'alteração', 'transformação'],
     ['progresso', 'avanço', 'evolução'], ['retrocesso', 'regressão', 'recuo'], ['tentativa', 'esforço', 'ensaio'],
     ['sucesso', 'êxito', 'triunfo'], ['fracasso', 'insucesso', 'derrota'], ['vantagem', 'proveito', 'benefício'],
     ['desvantagem', 'inconveniente'], ['risco', 'perigo', 'ameaça'], ['escolha', 'opção', 'alternativa'],
     ['falta', 'carência', 'ausência']]
  ],
  3: [
    // pressa, força e ímpeto
    [['açodado', 'apressado', 'precipitado'], ['afoito', 'impetuoso', 'arrojado'], ['célere', 'rápido', 'ágil'],
     ['denodo', 'bravura', 'intrepidez'], ['impávido', 'destemido', 'sereno'], ['ardoroso', 'fervoroso', 'apaixonado'],
     ['fremente', 'vibrante', 'trêmulo'], ['vívido', 'intenso', 'vivo'], ['exacerbar', 'agravar', 'exasperar'],
     ['recrudescer', 'agravar-se', 'intensificar-se'], ['debelar', 'vencer', 'dominar'], ['sobrepujar', 'superar', 'exceder']],
    // bom e ruim, sorte e azar
    [['alvissareiro', 'promissor', 'auspicioso'], ['atroz', 'cruel', 'terrível'], ['deletério', 'nocivo', 'prejudicial'],
     ['pernicioso', 'danoso', 'maléfico'], ['nefasto', 'funesto', 'desastroso'], ['hediondo', 'horrendo', 'repugnante'],
     ['ignóbil', 'vil', 'desprezível'], ['infausto', 'infeliz', 'desditoso'], ['ominoso', 'agourento', 'sinistro'],
     ['dádiva', 'presente', 'benefício'], ['opróbrio', 'desonra', 'vergonha'], ['inópia', 'miséria', 'penúria']],
    // importância e fama
    [['apanágio', 'privilégio', 'prerrogativa'], ['basilar', 'fundamental', 'primordial'], ['imprescindível', 'indispensável', 'vital'],
     ['egrégio', 'ilustre', 'insigne'], ['ínclito', 'famoso', 'renomado'], ['preclaro', 'distinto', 'eminente'],
     ['proeminente', 'saliente', 'destacado'], ['zênite', 'auge', 'ápice'], ['apogeu', 'clímax', 'pináculo'],
     ['ocaso', 'declínio', 'decadência'], ['cabal', 'completo', 'pleno']],
    // palavras e discurso
    [['apologia', 'defesa', 'justificação'], ['encômio', 'elogio', 'louvor'], ['grandiloquente', 'pomposo', 'empolado'],
     ['redarguir', 'retrucar', 'replicar'], ['propalar', 'espalhar', 'difundir'], ['tergiversar', 'desconversar', 'evadir-se'],
     ['exortar', 'aconselhar', 'incitar'], ['rogar', 'implorar', 'suplicar'], ['lisonjear', 'bajular', 'adular'],
     ['chiste', 'gracejo', 'piada'], ['bazófia', 'fanfarrice', 'gabolice'], ['jactância', 'ostentação', 'vanglória'],
     ['ufanar-se', 'orgulhar-se', 'vangloriar-se'], ['falácia', 'sofisma', 'engano'], ['peremptório', 'decisivo', 'terminante'],
     ['repto', 'desafio', 'provocação'], ['pejorativo', 'depreciativo', 'desfavorável']],
    // verdade, engano e caráter
    [['mendaz', 'mentiroso', 'falso'], ['falaz', 'ilusório', 'enganador'], ['espúrio', 'ilegítimo', 'adulterado'],
     ['lídimo', 'legítimo', 'genuíno'], ['fidedigno', 'confiável', 'crível'], ['dissimular', 'disfarçar', 'fingir'],
     ['urdir', 'tramar', 'maquinar'], ['aleivosia', 'traição', 'deslealdade'], ['circunspecto', 'ponderado', 'cauteloso'],
     ['cônscio', 'ciente', 'consciente'], ['escrupuloso', 'criterioso', 'cuidadoso'], ['estoico', 'impassível', 'resignado'],
     ['fleuma', 'impassibilidade', 'frieza'], ['empedernido', 'insensível', 'endurecido'], ['desídia', 'negligência', 'desleixo'],
     ['relapso', 'negligente', 'descuidado'], ['impertinente', 'inconveniente', 'insolente'], ['sectário', 'partidário', 'faccioso'],
     ['solerte', 'astuto', 'engenhoso'], ['estultice', 'tolice', 'insensatez'], ['vacilar', 'hesitar', 'titubear'],
     ['resignação', 'conformismo', 'aceitação'], ['vilipendiar', 'aviltar', 'menosprezar']],
    // quantidade, luxo e simplicidade
    [['nímio', 'excessivo', 'demasiado'], ['pletora', 'abundância', 'excesso'], ['parco', 'escasso', 'limitado'],
     ['frugal', 'simples', 'sóbrio'], ['fausto', 'luxo', 'pompa'], ['ingente', 'enorme', 'descomunal'],
     ['assaz', 'bastante', 'suficientemente'], ['locupletar', 'enriquecer']],
    // tempo e origem
    [['anacrônico', 'antiquado', 'desatualizado'], ['hodierno', 'atual', 'moderno'], ['coevo', 'contemporâneo'],
     ['primevo', 'primitivo', 'original'], ['oriundo', 'proveniente', 'originário'], ['incipiente', 'inicial', 'principiante'],
     ['indelével', 'permanente', 'inapagável'], ['intempestivo', 'inoportuno', 'extemporâneo'], ['procrastinar', 'adiar', 'postergar'],
     ['moroso', 'lento', 'demorado'], ['quiçá', 'talvez', 'porventura'], ['corolário', 'consequência', 'decorrência']],
    // aparência, luz e som
    [['diáfano', 'transparente', 'translúcido'], ['hialino', 'cristalino', 'vítreo'], ['turvo', 'opaco', 'embaçado'],
     ['lôbrego', 'sombrio', 'tenebroso'], ['tétrico', 'fúnebre', 'lúgubre'], ['obnubilar', 'obscurecer', 'turvar'],
     ['mavioso', 'melodioso', 'harmonioso'], ['plangente', 'choroso', 'lamentoso'], ['efígie', 'imagem', 'figura'],
     ['bucólico', 'campestre', 'pastoril'], ['esdrúxulo', 'extravagante', 'bizarro'], ['insólito', 'incomum', 'inusitado']],
    // ânimo, natureza e outras
    [['ensimesmado', 'introspectivo', 'absorto'], ['alacridade', 'vivacidade', 'animação'], ['gáudio', 'alegria', 'júbilo'],
     ['blandícia', 'afago', 'carícia'], ['dileto', 'querido', 'predileto'], ['tíbio', 'morno', 'frouxo'],
     ['inerente', 'próprio', 'intrínseco'], ['dúctil', 'maleável', 'flexível'], ['medrar', 'crescer', 'prosperar'],
     ['soçobrar', 'naufragar', 'afundar'], ['contenda', 'disputa', 'briga'], ['refrega', 'combate', 'peleja'],
     ['pândega', 'farra', 'folia'], ['ônus', 'encargo', 'obrigação'], ['óbice', 'obstáculo', 'impedimento'],
     ['austero', 'severo', 'rígido'], ['mórbido', 'doentio']]
  ]
};

// Junta as famílias à lista principal (sem repetir palavras que já existem).
(function () {
  Object.keys(SIN_FAMILIAS).forEach(function (t) {
    SIN_FAMILIAS[t].forEach(function (fam) {
      fam.forEach(function (e) {
        var key = e[0], exists = false;
        Object.keys(SINONIMOS).forEach(function (tt) { if (SINONIMOS[tt][key]) exists = true; });
        if (!exists) SINONIMOS[t][key] = e.slice(1);
      });
      for (var i = 1; i < fam.length; i++) SIN_RELACIONADAS.push([fam[0][0], fam[i][0]]);
    });
  });
})();
