# Placa Preta — contrato do jogo (leia inteiro antes de escrever)

Jogo em português do Brasil, para celular (iPhone em pé, 390 px) e computador. Carreira longa, um jogador, sem servidor.
A pessoa começa em janeiro de 2027 com um quintal e pouco dinheiro: compra carro em leilão e de dono, restaura na oficina,
vende na própria loja, cresce de ponto em ponto. "Placa preta" é a placa de carro de coleção: o auge do ofício.

O tempo anda por SEMANA. Cada semana a pessoa tem 6 dias para gastar (ir ao leilão 1, visitar um dono 1, trabalhar na oficina 1, plantão na loja 1).
Depois fecha a semana: oficina avança, clientes aparecem, contas chegam.

Tom: brasileiro de verdade, de oficina e de feirão. Humor seco, sem caricatura, sem palavrão pesado, sem política partidária, sem pessoas reais.
Frases curtas. Nada de travessão. Nada de emoji. Acentos sempre corretos. Texto que cabe num celular.
Trate quem joga por "você" e nunca marque o gênero de quem joga (nada de "o senhor", "amigo", "patrão", "campeão", "obrigado/obrigada" dito por quem joga).

## Regras técnicas
- Scripts simples em `jogo/*.js`, sem módulos, sem bibliotecas, sem minificar. Tudo global (`var`), uma linha por item nas listas.
- Cada pessoa da equipe mexe SÓ nos seus arquivos. Não altere `desenho.js`, `arte-0.js`, `motor.js`, `tela.js` nem este contrato. Se achar erro neles, conte no relatório final.
- Valide com `node testes/valida.js <dados|textos|arte|gente|cenas>` até passar.

## Sistemas do carro (0 a 100)
`motor`, `cambio`, `susp` (suspensão e freios), `eletr`, `lata` (funilaria e estrutura), `pint`, `inter`, `pneu` (pneus e rodas). E `doc` para papelada (só em defeitos).

## Segmentos
`classico` (nacionais até meados dos 80), `neo` (anos 80 e 90), `usado` (2000 em diante), `importado`.

## Públicos (quem compra)
`familia`, `primeiro` (primeiro carro), `app` (motorista de aplicativo), `trabalho` (precisa carregar), `jovem` (quer som e roda), `esportivo` (quer andar forte), `trilha`, `colecionador`, `revenda` (lojista que pechincha tudo), `curioso` (toma tempo e quase nunca compra).

## Os 66 modelos (ids fixos)
A: fusca* corujinha clipper brasilia variant karmann sp2 puma opala* diplomata caravan chevette maverick charger dart corcel landau aerowillys rural jeep bandeirante veraneio c10 d20
B: simca interlagos fiat147 uirapuru golgti gol voyage parati saveiro santana passat escort delrey monza kadett omega vectra corsa uno tempra marea
C: gurgel celta palio strada civic corolla fit golf hilux s10 ecosport hb20 onix ka sandero mustang p911 bmw325 mb190 eclipse defender
(* já desenhados em arte-0.js.)
Quem é quem: corujinha = Kombi 1960 a 1975; clipper = Kombi 1976 a 2013; opala = Opala cupê SS 1971 a 1979; diplomata = Opala Diplomata sedã 1985 a 1992; chevette = Chevette 1973 a 1982; maverick = Maverick GT V8; charger = Dodge Charger R/T 1971 a 1980; dart = Dodge Dart sedã; corcel = Corcel II; landau = Galaxie Landau; jeep = Jeep Willys/Ford CJ-5; bandeirante = Toyota Bandeirante jipe; veraneio = Veraneio 1964 a 1988; c10 = Chevrolet C-10; d20 = Chevrolet D-20; simca = Simca Chambord; interlagos = Willys Interlagos berlineta; uirapuru = Brasinca 4200 GT Uirapuru (o santo graal do jogo); golgti = Gol GTi quadrado 1989 a 1994; gol = Gol quadrado; saveiro = Saveiro quadrada; passat = Passat TS/Pointer; escort = Escort XR3; kadett = Kadett GSi; vectra = Vectra 1996 a 2005; uno = Uno Mille; tempra = Tempra 1992 a 1999; marea = Marea Turbo; gurgel = Gurgel X-12; strada = Fiat Strada 1998 a 2013; civic = Civic 2006 a 2011; corolla = Corolla 2008 a 2014; fit = Fit 2003 a 2008; golf = Golf GTI geração 4; hilux = Hilux cabine dupla 2005 a 2015; s10 = S10 cabine dupla 1998 a 2011; ecosport = EcoSport 2003 a 2012; hb20 = 2012 a 2019; onix = 2012 a 2019; ka = Ka 1997 a 2007; sandero = 2007 a 2014; mustang = Mustang 1965 a 1968 cupê; p911 = Porsche 911 Carrera 3.2 1984 a 1989; bmw325 = BMW 325i E36 sedã; mb190 = Mercedes 190E; eclipse = Mitsubishi Eclipse 1995 a 1999; defender = Land Rover Defender 90.

## ARTE (arquivos arte-1.js, arte-2.js, arte-3.js)
`Object.assign(ARTE,{ id:{...} })`. Leia `desenho.js` e os dois exemplos em `arte-0.js`: eles são o padrão de qualidade.
- Escala: 84 unidades = 1 metro. Quadro 480 x 190, chão em y=180, FRENTE PARA A ESQUERDA, carro centrado em x=240. Use comprimento, altura, entre-eixos, balanços e diâmetro de pneu REAIS do modelo x 84. É a proporção certa que faz o carro ser reconhecido.
- `rodas:[[cx,cy,r],[cx,cy,r]]` com cy = 180 - r. `aro` é a razão aro/pneu (0,6 a 0,74). `roda`: 'calota','aco','rally','raiada','liga','estrela','calotao'. `faixaBranca:true` quando era de época. `cor` padrão bonita e típica do modelo.
- `corpo`: silhueta inteira pintada (teto, colunas, capô, porta-malas), com as caixas de roda recortadas no próprio caminho (arco com raio r+4 em volta da roda). Uma string ou lista.
- `relevo`: peças pintadas que ficam por cima (para-lamas saltados, caçamba, estepe externo).
- `duas`: região da segunda cor em saia e blusa (quando o modelo teve). `faixas`: faixas esportivas de época (SS, GT, R/T, XR3).
- `vidro` (cada janela separada, com as colunas aparecendo entre elas), `linhas` (frestas de porta, capô, vincos: só traço), `brilho` (1 a 3 traços de luz no ombro e no teto), `friso` (traço cromado), `cromo` (para-choque, maçaneta, espelho cromado), `preto` (plásticos, para-choque preto, saia, grade, borrachão), `farol`, `pisca`, `lanterna`, `fundo` (partes escuras por baixo).
- Só vista lateral pura. Sem logotipos e sem letras de marca.
- Confira olhando: `node testes/folha.js <saida.png> id1,id2,...` e abra a imagem. Com até 6 ids mostra também a versão estragada e a de primer no cavalete. Compare com a sua memória do carro real: linha do teto, caída da traseira, altura da cintura, tamanho dos vidros, posição das rodas. Refaça os que não dá para reconhecer sem ler o nome.

## DADOS (dados.js)
```js
var MODELOS=[ {id:'fusca',nome:'VW Fusca 1500',curto:'Fusca',marca:'Volkswagen',seg:'classico',tipo:'hatch', // hatch seda cupe perua picape van jipe suv
  anos:[1970,1979], pr:[7,26,68], // R$ mil em jan/2027: rodando mal (nota 25), bom de uso (65), impecável (100)
  raro:1, // 1 comum .. 5 quase impossível de achar
  pop:5,  // procura na loja 1..5
  peca:.8, // fator do custo das peças (1 = popular comum; importado raro até 6)
  mo:.9,   // fator de trabalho de oficina
  tend:.03, // valorização real por ano (clássico positivo, usado comum negativo até -.07)
  cores:[['Azul Pavão','#2a6f8e'],...], // 5 a 8 cores de fábrica com o nome da época
  duas:[['Saia e blusa azul','#2a6f8e','#f1ede0']], // só se o modelo teve
  cv:52, motor:'1.5 boxer a ar', fraco:['lata','eletr'], // 1 a 3 sistemas que costumam dar problema
  def:['assoalho_podre',...], // 3 a 6 defeitos típicos, ids de DEFEITOS
  pub:{colecionador:3,primeiro:2,jovem:1}, // peso de cada público, 2 a 5 entradas
  frase:'uma curiosidade verdadeira, até 110 letras', manha:'o que olhar antes de comprar, até 110 letras'} ];
var DEFEITOS=[ {id:'assoalho_podre',nome:'Assoalho podre',sis:'lata',grav:2, // 1 chato 2 sério 3 gravíssimo
  teto:40, // enquanto existir, o sistema não passa disso
  custo:2.2, // R$ mil num carro popular para resolver
  oculto:.5, // chance de passar batido numa olhada (0 a 1)
  laudo:true, // aparece em laudo cautelar
  seg:['classico','neo'], // ou null para qualquer carro
  pista:'O tapete está úmido e o chão cede perto do pedal.', // o que se nota na visita
  volta:'O pé do cliente atravessou o assoalho na segunda semana.'} ]; // como estoura depois da venda
var CIDADES=[ {id:'sp',nome:'São Paulo',uf:'SP',txt:'até 90 letras',ferrugem:1, aluguel:1.4, movimento:1.3, dem:{classico:1.1,neo:1,usado:1.1,importado:1.3}, tipo:{picape:.8}} ];
```
36 a 44 DEFEITOS, sendo 6 a 8 de `doc` (gravame, multas e IPVA atrasados, passagem por leilão escondida, motor sem nota, inventário aberto...), ids em minúsculas com sublinhado. 10 CIDADES de regiões diferentes.

## TEXTOS (textos.js)
Marcadores permitidos: {carro} {ano} {cor} {loja} {cidade} {func} {rival} {cliente} {valor}. Só use o que existir na situação.
```js
var EVENTOS=[ {id:'vizinho_barulho',quando:{min:3,max:60,nivel:[0,1],func:false}, peso:3, alvo:'nenhum', quem:'vizinho', // quem fala: id de RIVAL, 'nelson', ou um tipo: vizinho, fiscal, cliente, dono, func, jornalista, gerente_banco, fornecedor, policial, crianca, padre, influencer, advogado
  titulo:'até 42 letras', texto:'até 260 letras',
  op:[ {t:'até 44 letras',d:'dica curta do custo ou risco, até 60 letras (opcional)',r:'resultado, até 170 letras',ef:{caixa:-600,rep:2}},
       {t:'...',sorte:.6,bom:{r:'...',ef:{...}},ruim:{r:'...',ef:{...}}} ]} ]; // 2 ou 3 opções; use sorte quando houver risco
```
`quando`: `min`/`max` semana da carreira, `nivel` lista de pontos (0 quintal, 1 galpão, 2 loja de avenida, 3 showroom, 4 rede), `func:true` precisa ter equipe, `rep:[min,max]`, `mes:[12,1]`. Tudo opcional.
`alvo`: 'nenhum', 'loja' (um carro à venda), 'oficina' (um carro em obra), 'estoque' (qualquer um), 'func' (um da equipe). Dá para filtrar com `seg:'classico'`.
Efeitos (`ef`), só estes: `caixa` (R$ de 2027), `rep` (-15 a 15), `moral` da equipe (-25 a 25), `dias` (dias a mais ou a menos na próxima semana, -4 a 2), `sis:{pint:-20}` no carro alvo, `demanda:{seg:'classico',f:1.25,sem:8}` (ou `tipo:'picape'`), `custo:{f:1.15,sem:6}` (peças), `vendaAlvo:.9` (vende o carro alvo por essa fração do valor justo), `ganhaCarro:{seg:'classico',nota:[15,40],paga:.5}` (entra um carro na sua mão pagando essa fração do valor), `dica:'dono'|'leilao'` (aparece uma oportunidade boa), `pista:1` (avança a busca do carro da família), `funcSai:1`, `funcSkill:5`, `rival:{id:'toninho',v:-10}` (relação), `depois:{id:'outro_evento',sem:6}` (continuação; o outro evento leva `quando:{so:'depois'}`).
Dinheiro coerente: no quintal a pessoa tem uns R$ 35 mil; na avenida, uns R$ 500 mil. Eventos de início custam centenas; os de nível alto, milhares.
Escolha boa é a que dói: nada de opção obviamente certa. Honestidade às vezes custa caro e paga depois; malandragem às vezes funciona.
```js
var NOTICIAS=[ {t:'manchete até 80 letras',ef:{demanda:{...}},peso:2,ano:[2027,2060]} ]; // 55 a 65; metade com efeito leve de mercado, metade cor local
var RIVAIS=[ // ids fixos: toninho celia khoury otavio jaque ademir
 {id:'toninho',nome:'Toninho Martelo',loja:'Martelo Repasses',txt:'até 120 letras'} ];
var MOTIVOS=[ {id:'divida',nome:'Está devendo',pede:1.0,min:.78,pac:4,sincero:.7,apego:.2, // pede e min: fração do valor justo; pac: rodadas de paciência
  abre:[3 falas],conta:[2 falas com a história],cede:[2],firme:[2],ofende:[2],fecha:[2],perde:[2]} ]; // 14 motivos
var FALAS={ cliente:{ familia:{abre:[3],pechincha:[3],aceita:[2],desiste:[2],troca:[2]}, ... }, // todos os 10 públicos
  leiloeiro:{abre:[4],lote:[6],anda:[8],seco:[4],uma:[3],duas:[3],vendido:[5],vazio:[3],voce:[4]},
  rival:{ toninho:{lance:[3],seco:[2],desiste:[3],ganha:[3],perde:[3]}, ... },
  equipe:{mec:[4],fun:[4],pin:[4],tap:[4],ven:[4]}, // comentários durante a semana
  nelson:[30 dicas de verdade sobre comprar, consertar e vender] };
var PISTAS=[ 5 etapas {titulo,texto} da busca pelo carro que o pai de quem joga vendeu em 1998; a última é a localização ];
var NOMES={m:[60],f:[60],sobrenomes:[60]};
```
Rivais: toninho (Toninho Martelo, repasse, impulsivo, adora dar lance alto para assustar); celia (Dona Célia, maior loja da cidade, fria e disciplinada, seminovos); khoury (Samir Khoury, importados, dinheiro de família, vaidoso); otavio (Dr. Otávio Prado, cirurgião colecionador, paga por emoção); jaque (Jaque da Funilaria, jovem restauradora, honesta, pode virar aliada); ademir (Ademir do Desmanche, compra sucata para peça, escorregadio). `nelson` é o Seu Nelson, funileiro aposentado de 71 anos, mentor de quem joga.
De 85 a 95 EVENTOS, cobrindo todos os níveis, os rivais, a equipe, clientes que voltam, fiscalização, golpes, encontros de antigos, enchente, internet, família.

## GENTE (gente.js)
`function rosto(q)` devolve uma string `<svg viewBox="0 0 100 100" class="rosto" aria-hidden="true">` com busto de frente ou três quartos. `q` = {id} para os fixos (toninho celia khoury otavio jaque ademir nelson leiloeiro) ou {semente:123,sexo:'m'|'f',idade:'jovem'|'adulto'|'idoso',tipo:'mecanico'|'cliente'|...,humor:-1|0|1}. Mesma semente, mesmo rosto. Diversidade real de brasileiros (tons de pele, cabelo crespo, cacheado, liso, calvo, grisalho, barba, óculos, boné). `humor` muda boca e sobrancelha. Os 8 fixos são personagens marcantes, reconhecíveis a 56 px. Estilo: formas chapadas, contorno escuro fino como o dos carros, uma direção de luz, fundo com cor própria que preenche o quadro. Ids de gradiente sempre únicos.

## CENAS (cenas.js)
`var CENAS={ nome:{w:1200,h:520,vagas:[[x,y,escala],...],svg:function(o){return '...conteúdo interno do svg...'}} }`
`vagas`: onde os carros são colados por cima (x,y = canto superior esquerdo do quadro 480x190 na escala dada; o chão do carro fica em y+180*escala).
`o` = {cor:'#e8701e' (cor da fachada), tinta:'#111' (cor do texto que lê sobre ela), nome:'Nome da loja', noite:bool, frente:bool}. Com `frente:true` devolve só o que fica NA FRENTE dos carros (pode ser vazio).
Cenas: `quintal` (casa simples com garagem, muro, varal, portão, 3 vagas), `galpao` (galpão alugado de bairro com portão de enrolar, 4 vagas), `avenida` (loja de esquina com bandeirolas, letreiro e poste, 6 vagas), `showroom` (vitrine de vidro e luz, 6 vagas), `rede` (prédio grande de loja com oficina, 6 vagas), `oficina0` (canto do quintal com ferramentas, 2 vagas), `oficina1` (oficina de bairro com parede meio a meio pintada, quadro de ferramentas e calendário sem foto, 3 vagas), `oficina2` (oficina completa com elevadores e cabine, 4 vagas), `leilao` (pátio coberto com púlpito do leiloeiro, público de costas e holofote, 1 vaga grande no centro), `galpaovelho` (celeiro com frestas de luz e poeira, 1 vaga), `rua` (rua residencial em frente à casa de quem vende, 1 vaga), `encontro` (praça com barracas e coreto num encontro de carros antigos, 4 vagas).
No celular a cena aparece com uns 300 px de altura e rola para o lado: o que importa fica nos 700 px da esquerda. Quatro ou cinco camadas de profundidade, uma direção de luz, nada de texto além do nome da loja na fachada.
