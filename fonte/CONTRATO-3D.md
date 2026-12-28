# Placa Preta em 3D — contrato do mundo

Jogo de celular (iPhone em pé) e computador, em three.js r159 (global `THREE`, atalho `T`). Terceira pessoa: a câmera fica atrás de quem joga,
a uns 4 a 6 m, na altura de 2,5 m, e a pessoa anda pelo bairro e pela própria loja, entra em carro, dirige, conversa.
O visual é de maquete bem feita: volumes simples, cores chapadas e vivas, sol da manhã, sombras nítidas, detalhes brasileiros certos.
Nada realista e nada infantil. Referência de acabamento: jogos low-poly premiados de celular.

## Regras
- Scripts simples globais em `jogo/`, sem módulos e sem outras bibliotecas. Use `jogo/base3d.js` (leia inteiro): `Massa` (junta formas coloridas numa malha só), `mat(cor,o)`, `letreiro(...)`, `matLuz()` via `massa.pronto({luz:true})` para tudo que acende à noite.
- Metros. X leste, Z sul, Y para cima. `ry=0` olha para +Z.
- Desempenho é regra: o mundo inteiro à vista tem de caber em ~250 mil triângulos e ~250 chamadas de desenho. Junte tudo que é parado em poucas `Massa` (uma por quarteirão). Nunca crie um material por objeto.
- Cada um mexe só nos seus arquivos.
- Prova: `node testes/foto3d.js saida.png codigo.js [largura altura] [noite 0..1]`. O arquivo de código devolve `{obj, cam, alvo, fov, fotos:[{cam,alvo}]}`; imprime triângulos e chamadas. Guarde provas em /tmp/<sua pasta>/ e olhe com Read. Teste sempre um recorte em pé 390x780 com a câmera do jogo (atrás de alguém, 2,5 m de altura), que é como a pessoa vê.

## Planta do bairro (x, z em metros)
- Avenida ao longo de X, de x=-95 a 95, asfalto de z=-6 a z=6, calçadas até z=-9 e z=9. Sinalização brasileira: faixa central amarela, faixa de pedestre branca, meio-fio.
- **Terreno de quem joga**: x de -30 a 18, z de -9 a -47 (48 x 38 m), frente para a avenida (sul). Feito por `ponto.js`.
- Noroeste (x -90 a -34, z -9 a -45): Autopeças Avenida e, ao lado, a oficina antiga do Seu Nelson.
- Nordeste (x 22 a 90, z -9 a -52): Pátio de leilões: cobertura grande, palco, arquibancada pequena, fila de lotes ao ar livre, guarita.
- Sudoeste (x -90 a -40, z 9 a 45): banco, despachante e padaria, um ao lado do outro, porta para a avenida.
- Centro-sul (x -36 a 12, z 9 a 48): praça com coreto, árvores (ipê, sibipiruna), bancos e um piso amplo onde acontece o encontro de carros antigos.
- Rua das casas: ao longo de Z, asfalto de x=44 a x=52, de z=9 a z=74. Casas dos dois lados: três a oeste (x 20 a 40) e três a leste (x 56 a 78), cada uma com garagem ou vaga na frente.
- Depois de z=74 a rua vira terra e chega à chácara (x 28 a 70, z 78 a 105) com um galpão velho de madeira.
- Desmanche do Ademir: x 60 a 92, z 50 a 74, muro de zinco, pilhas de carros.
- Fundo: morros, prédios distantes e favela colorida no horizonte, simples e claros, fora da área andável. Limite andável: x de -93 a 93, z de -50 a 104.

## cidade.js (tudo menos o terreno de quem joga)
```js
function montaCidade(){ return {
  obj: Group,
  col: [{x,z,w,d}],            // caixas de colisão alinhadas aos eixos, centro e tamanho. Paredes, postes grossos, muros, bancos. Portas de lojas ficam livres até a fachada.
  p: { inicio:{x,z,ry},
       casas:[ 7 itens {nome:'Casa da esquina', carro:{x,z,ry}, dono:{x,z,ry}, chegada:{x,z}} ], // a 7ª é a chácara (carro dentro do galpão velho)
       leilao:{ lotes:[6x {x,z,ry}], palco:{x,z,ry}, leiloeiro:{x,z,ry}, publico:[8x {x,z,ry}], cam:{x,y,z}, alvo:{x,y,z}, chegada:{x,z} },
       autopecas:{x,z,ry}, nelson:{x,z,ry}, banco:{x,z,ry}, despachante:{x,z,ry}, padaria:{x,z,ry}, desmanche:{x,z,ry},  // onde a pessoa para para falar; ry aponta para a porta
       praca:{ vagas:[5x {x,z,ry}], juri:{x,z,ry}, cam:{x,y,z}, alvo:{x,y,z}, chegada:{x,z} },
       calcadas:[ [ [x,z],[x,z],... ], ... ],   // caminhos dos pedestres
       ruas:[ {de:[x,z],para:[x,z]} ] } } }     // faixas do trânsito da avenida, no sentido certo (mão direita)
```
`montaCidade().obj` já inclui chão, ruas e horizonte. Nas `vagas` e `lotes`, ry é a direção da frente do carro.

## ponto.js (terreno de quem joga)
```js
function montaPonto(nivel,o){ // nivel 0..4; o={cor:'#e8701e', tinta:'#111', nome:'Nome da loja', ferr:{elevador:true,cabine:true,...}}
  return { obj:Group, col:[...],   // coordenadas do mundo, dentro de x -30..18, z -9..-47
    loja:[{x,z,ry}...], oficina:[{x,z,ry}...], patio:[{x,z,ry}...],
    mesa:{x,z,ry},      // escritório ou mesa onde se vê dinheiro e equipe
    porta:{x,z,ry},     // porta de casa ou do escritório, onde se encerra o dia
    entrada:{x,z},      // portão por onde cliente e carro entram
    func:[{x,z,ry} x6], // lugares da equipe trabalhando
    nomeia(nome,cor,tinta) } } // troca letreiro e cor sem remontar
```
Vagas por nível (loja, oficina, patio): 0 = 2,1,1; 1 = 4,3,3; 2 = 8,4,4; 3 = 12,6,6; 4 = 18,8,8. As de loja ficam à vista da avenida; carros a pelo menos 2,9 m de centro a centro quando lado a lado (carro tem até 5,4 x 2 m), com corredor para a pessoa andar e para manobrar.
Nível 0: casa simples de bairro com garagem coberta de telha servindo de oficina, quintal de terra e cimento, muro baixo, varal, placa de "vende-se" pintada à mão com o nome.
Nível 1: a casa continua nos fundos; galpão de telha metálica com portão de enrolar, parede de oficina pintada meio a meio na cor da loja, quadro de ferramentas, bandeirolas.
Nível 2: loja de esquina coberta com letreiro grande, piso liso, escritório de vidro, oficina atrás. Nível 3: showroom envidraçado com luz, totem. Nível 4: prédio de dois andares com oficina completa, cabine de pintura, totem alto.
Interiores são abertos (sem teto fechando a câmera): paredes até 3,2 m e cobertura só onde a câmera do jogo não fica presa; quando houver telhado sobre área andável, ponha essas malhas em `teto:[Mesh...]` no retorno, que o jogo esconde quando a pessoa entra embaixo.

## carro3d.js
```js
function carro3D(id,o){ // mesmas opções de carroSVG: cor, cor2, pint, lata, pneu, sujo, fase, roda, semRodas, quebrado, faixas, semente; e o.simples:true para trânsito
  return Group } // origem no chão, no meio do carro; FRENTE para +Z; tamanho real em metros
// g.userData = { comp, larg, alt, entre, anda(metros), esterca(ang), repinta(o) }
```
O molde é o perfil de `ARTE[id]` (84 unidades = 1 m, frente para a esquerda no desenho) mais `larg`, `frente` e `tras`.
Meta por carro: até 5 mil triângulos e até 8 chamadas; `simples`: até 1200 e até 4.

## boneco.js
```js
function boneco3D(q){ return Group } // q igual ao de rosto(q)/aparencia(q) em gente.js; ou {ap:aparencia}. Pés no chão, frente para +Z, altura real.
// g.userData.anima(nome, t, vel): chamada a cada quadro. nomes: parado, andar, correr, falar, mexer (mãos no motor), abaixar (agachado na lataria), pintar (pistola), placa (levanta plaqueta de lance), sentar, comemora, bravo, celular.
```
Até 1500 triângulos e até 3 chamadas por pessoa. Transição suave entre animações.

## Expansões (decisão nova)
`montaPonto(nivel,o)` recebe `o.vagas={loja,oficina,patio}` com quantas vagas já foram liberadas; as listas devolvem o máximo do nível, na ordem de liberação.
Inicial -> máximo: loja 2->4, 4->8, 7->11, 11->16, 15->21; oficina 1->2, 2->4, 4->6, 5->8, 6->9; patio 1->2, 2->4, 3->5, 4->6, 4->8.
`obras:[{tipo,x,z}]` marca onde fica a próxima vaga de cada tipo.
