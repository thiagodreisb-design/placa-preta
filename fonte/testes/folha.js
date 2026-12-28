// folha de prova dos desenhos: node testes/folha.js saida.png id1,id2,... [largura de cada carro]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{ const [,,out,ids,lw]=process.argv, J=path.join(__dirname,'../jogo');
 const js=['desenho.js',...fs.readdirSync(J).filter(f=>/^arte-.*\.js$/.test(f)).sort()].map(f=>fs.readFileSync(path.join(J,f),'utf8')).join('\n');
 const b=await chromium.launch(), p=await b.newPage({viewport:{width:1440,height:900}}); p.on('pageerror',e=>console.log('ERRO',e.message));
 await p.setContent(`<body style="margin:0;background:#dfe3e4;font:600 14px sans-serif"><div id=x style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:12px"></div><script>${js.replace(/<\/script/g,'<\\/script')};
 const ids=${JSON.stringify(ids||'')}.split(',').filter(Boolean); const L=ids.length?ids:Object.keys(ARTE);
 x.innerHTML=L.map((i,n)=>'<div style="background:#f4f5f5;padding:6px"><div>'+i+'</div>'+carroSVG(i,{semente:n+3,pint:95,lata:95,pneu:95,faixas:!!ARTE[i].faixas})+(L.length<=6?carroSVG(i,{semente:n+3,pint:22,lata:18,pneu:10,sujo:.8,quebrado:1})+carroSVG(i,{semente:n+3,fase:'primer',semRodas:1}):'')+'</div>').join('')<\/script>`);
 await p.locator('#x').screenshot({path:out}); await b.close(); })();
