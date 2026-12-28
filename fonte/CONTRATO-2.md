# Placa Preta: segunda rodada (consertar tudo e aumentar tudo)

O jogo está no ar e uma pessoa de verdade joga num iPhone (em pé, 390 px, dentro do app). Leia este arquivo inteiro. CONTRATO.md e CONTRATO-3D.md explicam os formatos (o tempo hoje corre por dia e hora, não por semana).

## Regras de convivência (nove IAs ao mesmo tempo no mesmo disco)
- Mexa SÓ nos arquivos que são seus (tabela abaixo). Precisa de mudança em arquivo de outra? Mande mensagem curta para a dona pelo nome, com o trecho exato, ou ponha no relatório final.
- Troque trechos pequenos e únicos. Nunca reescreva um arquivo grande inteiro. Rode `node --check` depois de cada mudança. O jogo precisa abrir o tempo todo, porque as outras estão testando nele.
- Não apague nada que não criou. Não publique nada. Não mexa no artefato. Rascunho e foto vão em `/tmp/<seu nome>/`.
- São 4 processadores para todas. Um navegador por vez para cada uma, comando de até uns 60 s, e encerre só os processos que você abriu.

| Dona | Arquivos |
|---|---|
| regras | motor.js, troca.js, segredos.js, rua.js, guarda.js, dados.js |
| telas | tela.js, mesa.js, lugares.js, mini.js, som.js, estilo.css, index.html |
| mundo | mundo.js, cidade.js, ponto.js, boneco.js, carro3d.js, base3d.js, gente.js |
| carros-a | arte-4.js, modelos-4.js |
| carros-b | arte-5.js, modelos-5.js |
| equipe | equipe-2.js |
| clientes | clientes-2.js |
| historias | historias-2.js |
| melhorias | nenhum (só joga, lê e relata) |

Os arquivos novos já estão no index.html e só ACRESCENTAM: `MODELOS.push(...)`, `Object.assign(ARTE,{...})`, `TRACOS.push(...)` e assim por diante. Eles carregam depois das listas originais. Veja se algum índice já foi montado antes (mapas por id) e trate disso.

## Tom dos textos
Brasileiro de verdade, de oficina e feirão. Humor seco, frase curta. Nada de travessão, nada de emoji, acento certo. Nunca marcar o gênero de quem joga (nada de "o senhor", "patrão", "obrigado" dito por quem joga). Sem pessoas reais, sem partido político, sem marca de loja ou canal real. A tabela de preços chama "Tabela". Nada repetido: cada item novo precisa ser diferente dos que já existem, não uma variação de palavra.

## O que já foi decidido e não muda
Progressão lenta (primeira mudança de ponto em 6 a 12 h, topo perto de 100 h). Dá para perder dinheiro com problema escondido, mas quem respeita o "pague até" lucra na maioria. Toda opção que cobra um valor certo mostra o preço. Carreira salva antiga tem que continuar funcionando.

## Bug grave recém-achado (exemplo do que procurar)
Ao terminar a lataria com o dedo ainda na tela, o iPhone seguia mandando `pointermove` para o canvas já removido, com largura 0. A conta dava infinito e um laço nunca terminava: jogo congelado. Procure parentes: divisão por zero, laço sem teto, evento em elemento removido, toque que começa numa tela e termina em outra, contador de tempo que segue depois de fechar.

## Testes prontos
- `node testes/joga.js roteiro.js [390 844] [claro|escuro]`: jogo de verdade no Chromium. `testes/abre.js` tem os ajudantes `nova({s:7})` e `mosaico()` para colar no começo do roteiro; `testes/mac.js` clica ao acaso (env SEM=número).
- `node testes/safari.js roteiro.js`: o mesmo no motor do Safari (WebKitGTK), que se parece mais com o iPhone. Exemplos em `/tmp/s1.js` e `s3.js`. Toque de verdade no Chromium por CDP: `b4.js` na mesma pasta.
- `node testes/foto3d.js saida.png codigo.js [L A]`: foto de peça 3D. `node testes/folha.js saida.png ids`: desenho dos carros.
- `node testes/simula.js 6 400 medio s`: jogador automático (medio, bom, fraco). `node testes/velho.js`: carreiras antigas. `node testes/vazio.js`, `prim.js`, `lucro3.js`: movimento, primeiro cliente e lucro. `node testes/valida.js dados|textos|gente|arte`.

## Relatório final (curto)
O que consertou ou criou, com números; o que testou e o resultado; o que não conseguiu; pedidos para as outras donas.
