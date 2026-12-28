/* O número de recados tem de bater com o que a lista mostra, a qualquer hora do dia. uso: J=pasta/ node testes/recados.js [carreiras] [dias] */
const b=require(__dirname+'/base.js'), vm=require('vm'); const [,,N=10,D=60]=process.argv; const c=b.monta();
console.log(vm.runInContext(`(()=>{ const mortos={}, horas={}; let H=0, ruim=0, dias=0, diasRuins=0;
 const conta=typeof recadosV==='function'?()=>recadosV().length:()=>G.pend.filter(p=>p.via!=='pessoa').length;
 for(let s=1;s<=${N};s++){ novoJogo({semente:s*131}); G.caixa=300000; G.nivel=1; G.vagas={loja:5,oficina:3,patio:2}; G.rep=45; novosCandidatos(); for(const f of G.candidatos.slice()) contrata(f.id); if(!G.equipe.length) throw Error('sem equipe'); G.auto=true;
  for(let d=0;d<${D};d++){ dias++; let dr=false; if(d%2===0){ const a=G.anuncios.find(a=>!a.fim&&!a.pai); if(a&&G.carros.length<8){ visita(a); ofertaDono(a,a.pede); } } G.carros.forEach(c=>{ if(!c.cli&&c.onde!=='loja'&&poe(c,'loja')){ c.preco=redondo(valor(c,'cliente')*(s%2?1.18:1)); c.desde=G.dia; } });
   for(let h=0;h<10;h++){ passaHoras(1,h%2===0); H++; const vis=G.pend.filter(p=>p.via!=='pessoa'&&lePend(p)).length, n=conta(); if(n!==vis){ ruim++; dr=true; for(const p of G.pend) if(p.via!=='pessoa'&&!lePend(p)) mortos[p.k]=(mortos[p.k]||0)+1; } if(h%4===3) G.clientes.filter(k=>k.est==='chega'&&!k.troca).slice(0,1).forEach(k=>{ abreCliente(k); vende(k,k.oferta); }); }
   if(dr) diasRuins++; if(d%3===0) G.pend.slice(0,2).forEach(p=>{ if(lePend(p)) decide(p,0); }); if(G.caixa<20000) G.caixa=200000; fimDia(); } }
 return 'horas com número errado: '+ruim+' de '+H+', dias com o problema: '+diasRuins+' de '+dias+', tipos '+JSON.stringify(mortos); })()`,c));
