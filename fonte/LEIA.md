# Como continuar o Placa Preta

O jogo que abre no site é o `index.html` da raiz do repositório. Ele é montado a partir dos arquivos desta pasta: nunca edite o da raiz.

## Pastas
- `jogo/`: os arquivos em que se trabalha. Scripts simples, globais, sem módulos. A ordem de carga está em `jogo/index.html` e em `testes/lista.js`.
- `testes/`: tudo que confere o jogo. Usa Node e Playwright com Chromium.
- `site.py`: junta `jogo/` em `site/index.html`, com ícone e manifesto.
- `sincroniza.sh`: monta e copia tudo para um clone deste repositório.
- `CONTRATO*.md`: regras de dados, desenho, 3D e tom do texto.

Peças do visual: `visual.js` (luz e materiais), `verde.js` (folhagem), `pessoa.js` (pessoas de perto), `foco.js` (quem aparece detalhado), `ponto.js` (loja por dentro e por fora), `cidade.js` (rua e morro).

## Atualizar o site
0. O jogo existe em dois endereços: este site e o artefato do Claude. Atualize os dois juntos e troque `VERSAO` em `jogo/efeitos.js`: ela aparece na capa.
1. Mexa em `jogo/`.
2. Rode os testes abaixo.
3. `bash sincroniza.sh /caminho/do/clone`, confira o `git diff --stat`, faça o commit e o push na `main`. O GitHub Pages atualiza em cerca de um minuto.

## Testes que valem antes de atualizar
| Comando | Confere |
|---|---|
| `node testes/velho.js` | carreiras de versões antigas continuam abrindo (`carreiras.json`) |
| `node testes/joga.js testes/mac.js 390 844` | robô que toca em tudo por um minuto. Repita com `844 390` e com `escuro`. `SEM=n` muda a sorte |
| `node testes/regras.js` | milhares de ações de regra sem dinheiro sumir nem número quebrado |
| `node testes/oficina.js`, `placa.js`, `minis.js`, `mac-ofi.js` | equipe da oficina e minijogos |
| `node testes/joga.js testes/tutor.js 390 844` e `tutor2.js` | o tutorial do começo ao fim, só tocando no que ele manda; recusar, pular, parar e recarregar. `TUT=1` liga a aula no robô `mac.js` |
| `node testes/recados.js` e `node testes/joga.js testes/recados-tela.js 390 844` | o número de recados bate com a lista a qualquer hora |
| `node testes/joga.js testes/palavra.js 390 844` | as quatro respostas quando quem vende pede a palavra |
| `node testes/leva.js` | levar a carreira de um endereço para outro |
| `node testes/simula.js 3 420 medio s` | ritmo: em quantas horas se chega a cada ponto |
| `node testes/safari.js roteiro.js` | o mesmo motor do Safari (precisa de `webkit2gtk-driver` e `xvfb`) |
| `bash testes/bateria.sh regras saida` | leva inteira de regras. Também `ritmo` e `telas` |

A pasta de fotos e rascunhos vem da variável `S` (terminando em `/`). Sem ela, usa a pasta temporária do sistema.

## O que não pode mudar sem querer
- A carreira fica no aparelho, em `localStorage`, na chave `placapreta:save`. Campo novo precisa de conserto em `guarda.js` (`migra`) para carreira antiga continuar.
- O ritmo é lento de propósito, segurado pelo preço dos upgrades e das expansões. Quem joga leva vantagem na conversa com o cliente, não o contrário.
- Texto curto, brasileiro, sem travessão, sem emoji e sem marcar o gênero de quem joga. O preço de referência se chama Tabela.
- O tutorial (`jogo/tutor.js`) reconhece as telas pelo nome da função (`vCarro`, `vServ`) e os botões pelo texto. Se mudar um deles, rode os testes do tutorial.
- Duas superfícies na mesma altura piscam no iPhone. Deixe pelo menos 6 mm entre pisos, degraus e luzes no chão.
