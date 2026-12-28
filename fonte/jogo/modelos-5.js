/* modelos-5: 17 carros da segunda rodada. Os desenhos estão em arte-5.js e o formato é o mesmo de dados.js. */
MODELOS.push(

/* ===== Neocolecionáveis ===== */
{id:'quantum',nome:'VW Quantum GLS',curto:'Quantum',marca:'Volkswagen',seg:'neo',tipo:'perua',anos:[1985,1991],pr:[8,26,68],raro:2,pop:3,peca:.9,mo:.9,tend:.05,
 cores:[['Cinza Prata','#a5a9ab'],['Azul Copa','#2f5684'],['Bege Polar','#cfc2a4'],['Vermelho Fênix','#8c2530'],['Cinza Plus','#6d7174'],['Branco Paina','#ebe6d6']],
 cv:96,motor:'1.8 AP',fraco:['susp','inter'],def:['amortecedor_vencido','cambio_arranhando','infiltracao','carburador_ruim','painel_rachado','caixa_ar_podre'],
 pub:{familia:4,colecionador:2,jovem:2,trabalho:1},
 frase:'Chegou em 1985 com quatro portas, num tempo em que perua nacional quase sempre tinha duas.',manha:'Viajou a vida inteira lotada. Mola traseira e câmbio pedem descanso bem antes do motor AP.'},

{id:'tipo',nome:'Fiat Tipo 1.6 i.e.',curto:'Fiat Tipo',marca:'Fiat',seg:'neo',tipo:'hatch',anos:[1993,1997],pr:[4,14,35],raro:2,pop:3,peca:1.1,mo:1.1,tend:.02,
 cores:[['Vermelho Alpine','#bf2a22'],['Vermelho Mônaco','#7e1f2a'],['Branco Banchisa','#eeefec'],['Verde Turmalina','#24493f'],['Cinza Silverstone','#5c6063'],['Preto Vulcano','#17181a']],
 cv:82,motor:'1.6 com injeção monoponto',fraco:['eletr','motor'],def:['chicote_remendado','arrefecimento_ruim','correia_vencida','painel_rachado','modulo_injecao','ar_condicionado'],
 pub:{primeiro:3,familia:2,jovem:2,curioso:1},
 frase:'Foi Carro do Ano na Europa em 1989 e virou febre de importado por aqui cinco anos depois.',manha:'Siga a mangueira da direção hidráulica com o dedo. Era ela que pingava no escape e deu recall.'},

/* ===== Usados do dia a dia ===== */
{id:'fiesta',nome:'Ford Fiesta 1.0 Rocam',curto:'Fiesta',marca:'Ford',seg:'usado',tipo:'hatch',anos:[2003,2013],pr:[8,21,31],raro:1,pop:4,peca:.75,mo:.8,tend:-.04,
 cores:[['Prata Geada','#b7bbbd'],['Preto Ebony','#16171a'],['Branco Ártico','#f0f1ef'],['Vermelho Bari','#a3242a'],['Azul metálico','#2f5b92'],['Cinza metálico','#676c70']],
 cv:66,motor:'1.0 Rocam',fraco:['motor','susp'],def:['arrefecimento_ruim','homocinetica_estalando','amortecedor_vencido','pintura_queimada','leilao_escondido','multas_ipva'],
 pub:{primeiro:4,app:2,familia:2,jovem:2,revenda:1},
 frase:'O Supercharger, de 2002, tirava 95 cv de um 1.0 com compressor mecânico. Pouca gente lembra.',manha:'O plástico da válvula termostática trinca e a água some calada. Olhe se há crosta seca embaixo.'},

{id:'p206',nome:'Peugeot 206 1.4',curto:'Peugeot 206',marca:'Peugeot',seg:'usado',tipo:'hatch',anos:[1999,2010],pr:[6,16,28],raro:1,pop:3,peca:1.1,mo:1,tend:-.04,
 cores:[['Azul metálico','#2f5fa8'],['Prata metálico','#b8bcbf'],['Preto','#16171a'],['Branco','#f0f1ef'],['Vermelho','#a8232a'],['Cinza metálico','#62676b'],['Amarelo','#e5bb22']],
 cv:82,motor:'1.4 flex',fraco:['susp','eletr'],def:['folga_direcao','amortecedor_vencido','correia_vencida','modulo_injecao','infiltracao','ar_condicionado'],
 pub:{jovem:4,primeiro:3,esportivo:1,familia:1,revenda:1},
 frase:'O 206 1.0 de 16 válvulas usava motor da Renault, a concorrente do outro lado da rua.',manha:'Olhe de longe, bem por trás. Roda traseira torta é eixo gasto, e esse eixo não é barato.'},

{id:'astra',nome:'Chevrolet Astra Hatch 2.0',curto:'Astra',marca:'Chevrolet',seg:'usado',tipo:'hatch',anos:[2003,2011],pr:[11,28,41],raro:1,pop:4,peca:.95,mo:.9,tend:-.03,
 cores:[['Prata Escuna','#b6babd'],['Preto Liszt','#16181b'],['Azul Almirante','#1e2f4d'],['Branco Mahler','#eff0ee'],['Vermelho Lyra','#b8262a'],['Cinza Artemis','#5c6164']],
 cv:127,motor:'2.0 flex',fraco:['susp','motor'],def:['amortecedor_vencido','correia_vencida','arrefecimento_ruim','cambio_arranhando','leilao_escondido','ar_condicionado'],
 pub:{jovem:4,familia:3,esportivo:2,primeiro:1,revenda:1},
 frase:'O 2.0 dele é parente direto do motor do Monza: mesma família, vinte anos de diferença.',manha:'Batida seca na frente é bucha de bandeja. Peça elevador antes do preço, não depois.'},

{id:'polo',nome:'VW Polo 1.6',curto:'Polo',marca:'Volkswagen',seg:'usado',tipo:'hatch',anos:[2003,2006],pr:[11,28,42],raro:1,pop:4,peca:1,mo:.9,tend:-.02,
 cores:[['Prata Reflex','#b9bdc0'],['Cinza Platinum','#5f6468'],['Preto Mágico','#14161a'],['Vermelho Tornado','#b9201f'],['Branco Cristal','#eff0ee'],['Azul metálico','#2b4f86']],
 cv:101,motor:'1.6 de quatro cilindros',fraco:['susp','eletr'],def:['amortecedor_vencido','modulo_injecao','correia_vencida','ar_condicionado','repintura_ruim','gravame'],
 pub:{familia:3,jovem:3,primeiro:2,esportivo:1,app:1},
 frase:'Estreou em 2002 com carroceria soldada a laser, luxo de carro bem mais caro na época.',manha:'Ande num paralelepípedo com o rádio desligado. Polo bom é firme e mudo, polo ruim conversa.'},

{id:'audia3',nome:'Audi A3 1.8 Turbo',curto:'Audi A3',marca:'Audi',seg:'usado',tipo:'hatch',anos:[2000,2006],pr:[17,43,80],raro:2,pop:4,peca:1.9,mo:1.3,tend:.01,
 cores:[['Prata metálico','#c0c4c6'],['Preto Brilhante','#141519'],['Azul metálico','#23406f'],['Cinza metálico','#5c6166'],['Vermelho','#a8201f'],['Branco','#f0f1ef']],
 cv:150,motor:'1.8 turbo',fraco:['motor','eletr'],def:['turbina_cansada','modulo_injecao','vazamento_oleo','correia_vencida','embreagem_patinando','ar_condicionado'],
 pub:{jovem:4,esportivo:4,familia:1,curioso:1,colecionador:1},
 frase:'O nacional saía da mesma fábrica do Golf, no Paraná, e dividia com ele plataforma e motor.',manha:'Luz da injeção acesa pode ser bobina barata ou turbo caro. Passe o scanner antes do aperto de mão.'}
);
MODELOS.push(

{id:'renegade',nome:'Jeep Renegade 1.8',curto:'Renegade',marca:'Jeep',seg:'usado',tipo:'suv',anos:[2015,2021],pr:[38,73,95],raro:1,pop:5,peca:1.2,mo:1,tend:-.05,
 cores:[['Laranja metálico','#b4532a'],['Branco Ambiente','#f0f0ec'],['Preto Carbon','#17191b'],['Prata Melfi','#b4b8bb'],['Verde metálico','#4c5641'],['Vermelho Tribal','#8e2027'],['Cinza Antique','#6d7173']],
 cv:132,motor:'1.8 flex',fraco:['cambio','eletr'],def:['cambio_auto_tranco','arrefecimento_ruim','modulo_injecao','batida_mal_feita','leilao_escondido','gravame'],
 pub:{familia:5,jovem:2,trilha:1,app:1,revenda:2},
 frase:'O jipinho desenhado no pé do para-brisa é brincadeira da fábrica, não adesivo do dono.',manha:'No automático, veja o trocador de calor. Se ele fura, a água entra no câmbio e leva tudo junto.'},

{id:'toro',nome:'Fiat Toro 2.0 Diesel',curto:'Toro',marca:'Fiat',seg:'usado',tipo:'picape',anos:[2016,2021],pr:[54,98,128],raro:1,pop:5,peca:1.4,mo:1.1,tend:-.04,
 cores:[['Vermelho metálico','#7a2028'],['Branco Ambiente','#f0f0ec'],['Preto Carbon','#17191b'],['Prata Melfi','#b4b8bb'],['Cinza Antique','#6d7173'],['Marrom metálico','#5a4236']],
 cv:170,motor:'2.0 turbodiesel',fraco:['susp','motor'],def:['bicos_diesel','amortecedor_vencido','cambio_auto_tranco','turbina_cansada','leilao_escondido','gravame'],
 pub:{trabalho:4,familia:4,jovem:1,revenda:3},
 frase:'A tampa da caçamba abre em duas folhas para os lados, feito porta de guarda-roupa.',manha:'É monobloco, sem chassi de caminhão. Se carregou tijolo todo dia, a traseira entrega.'},

{id:'ranger',nome:'Ford Ranger XLT 3.2',curto:'Ranger',marca:'Ford',seg:'usado',tipo:'picape',anos:[2013,2019],pr:[54,118,158],raro:1,pop:4,peca:2,mo:1.25,tend:-.02,
 cores:[['Branco Ártico','#f0f1ef'],['Prata Geada','#b7bbbd'],['Preto Ebony','#16171a'],['Azul metálico','#2f4a6b'],['Vermelho Bari','#a3242a'],['Cinza metálico','#62676b']],
 cv:200,motor:'3.2 turbodiesel de cinco cilindros',fraco:['motor','eletr'],def:['bicos_diesel','turbina_cansada','cambio_auto_tranco','diferencial_roncando','leilao_escondido','chassi_remarcado'],
 pub:{trabalho:5,trilha:3,familia:2,revenda:2},
 frase:'O diesel 3.2 tem cinco cilindros, a mesma conta do Marea Turbo e muito mais paciência.',manha:'Peça nota da última troca de óleo. Drenou e demorou a encher, a bomba do 3.2 perde a força.'},

/* ===== Importados ===== */
{id:'miata',nome:'Mazda MX-5 Miata',curto:'Miata',marca:'Mazda',seg:'importado',tipo:'cupe',anos:[1990,1997],pr:[38,92,160],raro:4,pop:4,peca:2.6,mo:1.3,tend:.05,
 cores:[['Classic Red','#b8201f'],['Mariner Blue','#2a63b5'],['Crystal White','#f1f1ec'],['British Racing Green','#1f3d2d'],['Sunburst Yellow','#efc32a'],['Brilliant Black','#15161a'],['Silver Stone','#b5b9bb']],
 cv:116,motor:'1.6 de quatro cilindros',fraco:['inter','lata'],def:['infiltracao','banco_rasgado','caixa_ar_podre','correia_vencida','vazamento_oleo','cor_documento'],
 pub:{esportivo:4,colecionador:3,jovem:2,curioso:3},
 frase:'É o esportivo de dois lugares mais vendido do mundo, com recorde no Guinness e tudo.',manha:'Dreno da capota entupido manda a chuva para dentro da soleira. Balance o carro e escute.'},

{id:'supra',nome:'Toyota Supra Turbo',curto:'Supra',marca:'Toyota',seg:'importado',tipo:'cupe',anos:[1993,1998],pr:[250,480,760],raro:5,pop:4,peca:4.8,mo:1.9,tend:.05,
 cores:[['Renaissance Red','#b3191f'],['Super White','#f1f2f0'],['Black','#141518'],['Alpine Silver','#b4b8ba'],['Baltic Blue','#1f3b63'],['Solar Yellow','#f0bf1c']],
 cv:324,motor:'3.0 biturbo de seis cilindros',fraco:['motor','cambio'],def:['turbina_cansada','embreagem_patinando','motor_sem_nota','massa_escondida','cor_documento','leilao_escondido'],
 pub:{esportivo:5,colecionador:4,jovem:3,curioso:4},
 frase:'O bloco do motor 2JZ é de ferro fundido e aguenta bem mais potência que a de fábrica.',manha:'Muita gente trocou as duas turbinas por uma gigante. Pergunte se as originais vêm na caixa.'},

{id:'skyline',nome:'Nissan Skyline GT-R R34',curto:'Skyline GT-R',marca:'Nissan',seg:'importado',tipo:'cupe',anos:[1999,2002],pr:[340,600,845],raro:5,pop:4,peca:5.6,mo:2.1,tend:.06,
 cores:[['Bayside Blue','#2350a3'],['Midnight Purple','#33224a'],['White','#f1f1ee'],['Sonic Silver','#b3b8bc'],['Black Pearl','#15161a'],['Athlete Silver','#8f969b'],['Lightning Yellow','#e9c81f'],['Active Red','#b01d22']],
 cv:280,motor:'2.6 biturbo de seis cilindros',fraco:['motor','pneu'],def:['turbina_cansada','cor_documento','motor_sem_nota','repintura_ruim','roda_empenada','chassi_remarcado'],
 pub:{esportivo:5,colecionador:5,jovem:2,curioso:5},
 frase:'Declarava 280 cv por um acordo entre as fábricas do Japão. No dinamômetro sempre sobrava.',manha:'Volante na direita é o certo nele. Estranhe se estiver na esquerda e leia a importação inteira.'},

{id:'wrx',nome:'Subaru Impreza WRX',curto:'Impreza WRX',marca:'Subaru',seg:'importado',tipo:'seda',anos:[2001,2005],pr:[42,94,150],raro:3,pop:4,peca:2.8,mo:1.6,tend:.03,
 cores:[['World Rally Blue','#1f3f94'],['Aspen White','#f0f1ee'],['Midnight Black','#15161a'],['Platinum Silver','#b7bbbe'],['Sedona Red','#8e1f26'],['Blaze Yellow','#e8bf25']],
 cv:218,motor:'2.0 boxer turbo',fraco:['motor','cambio'],def:['motor_fundido','turbina_cansada','embreagem_patinando','vazamento_oleo','correia_vencida','repintura_ruim'],
 pub:{esportivo:5,jovem:4,colecionador:1,curioso:2},
 frase:'O motor é deitado como o do Fusca, só que com água, turbo e força nas quatro rodas.',manha:'Ronco grosso é charme, batida metálica é bronzina. Escute com o motor frio e o capô aberto.'},

{id:'camaro',nome:'Chevrolet Camaro SS',curto:'Camaro SS',marca:'Chevrolet',seg:'importado',tipo:'cupe',anos:[2010,2015],pr:[112,196,262],raro:3,pop:5,peca:2.6,mo:1.5,tend:.01,
 cores:[['Rally Yellow','#f2b90f'],['Summit White','#f1f2f0'],['Black','#15161a'],['Victory Red','#b5121b'],['Silver Ice','#b9bdc0'],['Ashen Gray','#6b6f72'],['Inferno Orange','#d9531e']],
 cv:406,motor:'6.2 V8',fraco:['pneu','lata'],def:['batida_mal_feita','roda_empenada','repintura_ruim','cambio_auto_tranco','leilao_escondido','gravame'],
 pub:{jovem:5,esportivo:4,curioso:4,colecionador:1},
 frase:'Em 2012 o amarelo virou refrão de música, e a cor passou a mandar no preço do anúncio.',manha:'Quase cinco metros e janela de fresta. Passe a mão no para-choque traseiro, ele já achou poste.'},

{id:'niva',nome:'Lada Niva 1.6 4x4',curto:'Lada Niva',marca:'Lada',seg:'importado',tipo:'jipe',anos:[1991,1997],pr:[7,22,50],raro:3,pop:3,peca:1.4,mo:1.1,tend:.04,
 cores:[['Bege','#c9b78c'],['Branco','#eeede5'],['Vermelho','#a3251f'],['Verde','#3f5d43'],['Azul','#2f5a86'],['Marrom','#5d4130']],
 cv:72,motor:'1.6 de quatro cilindros',fraco:['cambio','lata'],def:['diferencial_roncando','assoalho_podre','folga_direcao','carburador_ruim','chicote_remendado','freio_cansado'],
 pub:{trilha:5,trabalho:1,primeiro:1,colecionador:1,curioso:2},
 frase:'Em 1977, na União Soviética, já nascia com tração permanente nas quatro rodas.',manha:'Barulho ele faz de fábrica. O que não pode é a alavanca da reduzida dançar solta na mão.'},

{id:'newbeetle',nome:'VW New Beetle 2.0',curto:'New Beetle',marca:'Volkswagen',seg:'importado',tipo:'hatch',anos:[1999,2010],pr:[16,40,76],raro:2,pop:4,peca:1.7,mo:1.2,tend:.02,
 cores:[['Amarelo','#e8c21f'],['Verde Cyber','#a9bf3a'],['Azul Techno','#2c5aa6'],['Vermelho Tornado','#b9201f'],['Prata Reflex','#b9bdc0'],['Preto Mágico','#14161a'],['Branco Cristal','#eff0ee']],
 cv:116,motor:'2.0 de quatro cilindros',fraco:['eletr','inter'],def:['modulo_injecao','infiltracao','cambio_auto_tranco','painel_rachado','ar_condicionado','amortecedor_vencido'],
 pub:{jovem:3,primeiro:2,familia:1,colecionador:1,curioso:2},
 frase:'Vinha do México com vasinho de flor no painel. É Golf por baixo e Fusca só na saudade.',manha:'Vidro que despenca na porta é a máquina, mania dele. Suba e desça os dois umas cinco vezes.'}
);
