/* Rostos do jogo. rosto(q) devolve um SVG 100 x 100.
   q = {id:'toninho'} para os oito fixos, {semente,sexo,idade,tipo,humor} para gente sorteada, ou {ap:{...},humor} com a aparência pronta.
   Mesma semente, mesmo rosto. Quem decide a cara é aparencia(q); rosto(q) só desenha.
   A luz vem sempre do alto, da esquerda: sombra chapada no lado direito do rosto. */
var _gente=(function(){
  var cont=0, LN='#1f191a';
  var f=function(v){ return +v.toFixed(1); }, mx=function(a,b,p){ return mistura(a,b,p); };
  var P=function(d,c,w,l){ return '<path d="'+d+'" fill="'+(c||'none')+'"'+(w?' stroke="'+(l||LN)+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"':'')+'/>'; };
  var C=function(x,y,r,c,w,l){ return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+r+'" fill="'+(c||'none')+'"'+(w?' stroke="'+(l||LN)+'" stroke-width="'+w+'"':'')+'/>'; };
  /* contorno de cachos: arcos entre pontos */
  var cachos=function(pts,r){ return 'M'+f(pts[0][0])+' '+f(pts[0][1])+pts.slice(1).map(function(p){ return 'A'+r+' '+r+' 0 0 1 '+f(p[0])+' '+f(p[1]); }).join(''); };
  var arco=function(cx,cy,rx,ry,a0,a1,n){ var L=[]; for(var i=0;i<=n;i++){ var a=(a0+(a1-a0)*i/n)*Math.PI/180; L.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]); } return L; };

  /* geometria da cabeça */
  function geo(g){ g=g||{}; var o={cx:50,T:18,w:g.w||18.5,j:(g.j||13)+1.9,ch:(g.ch||7)+1.6,B:g.B||70}; o.fx=o.cx-1.6; return o; }
  function cabeca(g){ var c=g.cx,w=g.w,j=g.j,h=g.ch,B=g.B,T=g.T; return 'M'+f(c-w)+' 42C'+f(c-w)+' 27 '+f(c-w*.62)+' '+T+' '+c+' '+T+'C'+f(c+w*.62)+' '+T+' '+f(c+w)+' 27 '+f(c+w)+' 42C'+f(c+w)+' 51 '+f(c+j+1.6)+' 56 '+f(c+j)+' 60C'+f(c+j-1.8)+' '+f(B-4.4)+' '+f(c+h)+' '+B+' '+c+' '+B+'C'+f(c-h)+' '+B+' '+f(c-j+1.8)+' '+f(B-4.4)+' '+f(c-j)+' 60C'+f(c-j-1.6)+' 56 '+f(c-w)+' 51 '+f(c-w)+' 42Z'; }
  function meiaSombra(g){ var c=g.cx,w=g.w,j=g.j,h=g.ch,B=g.B,T=g.T; return 'M'+(c+4)+' '+(T+.4)+'C'+f(c+w*.7)+' '+(T+1)+' '+f(c+w)+' 28 '+f(c+w)+' 42C'+f(c+w)+' 51 '+f(c+j+1.6)+' 56 '+f(c+j)+' 60C'+f(c+j-1.8)+' '+f(B-4.4)+' '+f(c+h)+' '+B+' '+c+' '+B+'C'+f(c+6)+' '+(B-4)+' '+f(c+9)+' 58 '+f(c+9.5)+' 52C'+f(c+13)+' 49 '+f(c+13)+' 40 '+f(c+11.5)+' 34C'+f(c+10)+' 27 '+f(c+7)+' 22 '+(c+4)+' '+(T+.4)+'Z'; }

  /* olhos, sobrancelhas, nariz, boca */
  function olho(x,y,s,o){ var a=o.abre==null?1:o.abre, h=o.humor>0?.75:1, w=4.7*s;
    var d='M'+f(x-w)+' '+f(y+.3)+'C'+f(x-w*.45)+' '+f(y-3.7*a)+' '+f(x+w*.45)+' '+f(y-3.7*a)+' '+f(x+w)+' '+f(y)+'C'+f(x+w*.45)+' '+f(y+2.7*a*h)+' '+f(x-w*.45)+' '+f(y+2.7*a*h)+' '+f(x-w)+' '+f(y+.3)+'Z';
    var r=Math.min(2.6,2.05*a+.5), olx=x-.5+(o.olhar||0);
    return P(d,'#fbf7ef')+C(olx,y-.3,f(r),o.iris||'#3a2416')+C(olx,y-.3,f(r*.5),'#100b0a')+C(olx-.8,y-1.2,.75,'#fff')+
      P('M'+f(x-w-.3)+' '+f(y+.4)+'C'+f(x-w*.45)+' '+f(y-3.9*a)+' '+f(x+w*.45)+' '+f(y-3.9*a)+' '+f(x+w+.3)+' '+f(y),'none',o.cilio||1.5,o.linhaOlho||LN)+
      (o.cilio>1.7?P('M'+f(x+(x<50?-w:w))+' '+f(y+.2)+'l'+(x<50?-1.6:1.6)+' -1.4','none',1.2,LN):''); }
  function olhos(g,o){ var y=44.5+(o.dy||0), s=o.tam||1; return olho(g.fx-8.4,y,s*1.02,o)+olho(g.fx+8.6,y,s*.98,Object.assign({},o,o.dir||{})); }
  function sobr(g,o){ var h=o.humor||0, e=o.esp||2.4, y=36.6+(o.sy||0)-(h>0?1.5:0), c=o.corSobr, i=h<0?2.2:h>0?-.2:.2, k=h<0?-.6:h>0?.9:.2, u=function(s,ex){ var x=g.fx+s*.2, a=x+s*3.6, b=x+s*14, q=y-(ex||0);
      return P('M'+f(a)+' '+f(q+i)+'C'+f(a+s*3)+' '+f(q-1.8+i*.4)+' '+f(b-s*4)+' '+f(q-2.4+k*.5)+' '+f(b)+' '+f(q+1+k)+'C'+f(b-s*4)+' '+f(q-2.2+e*.75+k*.5)+' '+f(a+s*3)+' '+f(q-1.6+e+i*.4)+' '+f(a)+' '+f(q+i+e*.9)+'Z',c); };
    return u(-1,o.ergueE)+u(1,o.ergueD); }
  function nariz(g,o){ var x=g.fx-.2,l=o.nl||3.6,y=o.ny||54.5,c=o.sombra; return P('M'+f(x+1.4)+' 43C'+f(x+1.6)+' 48 '+f(x+l+.4)+' '+f(y-3)+' '+f(x+l+.2)+' '+f(y-.6)+'C'+f(x+l)+' '+f(y+1.2)+' '+f(x+1.5)+' '+f(y+1.4)+' '+f(x)+' '+f(y+1.3)+'C'+f(x+.8)+' '+f(y-3)+' '+f(x+.4)+' 48 '+f(x+1.4)+' 43Z',c)+
      P('M'+f(x-l)+' '+f(y-1.8)+'C'+f(x-l-1)+' '+f(y+.6)+' '+f(x-l+1.2)+' '+f(y+1.2)+' '+f(x-l*.35)+' '+f(y+.8)+'C'+f(x-.4)+' '+f(y+2)+' '+f(x+.8)+' '+f(y+2)+' '+f(x+l*.4)+' '+f(y+.8)+'C'+f(x+l-1)+' '+f(y+1.2)+' '+f(x+l+1)+' '+f(y+.4)+' '+f(x+l)+' '+f(y-1.8),'none',1.15,o.traco); }
  function boca(g,o){ var x=g.fx,y=o.by||61.6,h=o.humor||0,l=o.labio,t=o.traco,w=o.bw||6.2,e=o.le||1;
    if(h>0) return P('M'+f(x-w-1)+' '+f(y-1.6)+'Q'+x+' '+f(y+.8)+' '+f(x+w+.8)+' '+f(y-1.9)+'Q'+f(x+w*.6)+' '+f(y+5.4)+' '+f(x-.2)+' '+f(y+5.4)+'Q'+f(x-w*.7)+' '+f(y+5.4)+' '+f(x-w-1)+' '+f(y-1.6)+'Z','#6b2323',1.1,t)+
      P('M'+f(x-w+.2)+' '+f(y-.9)+'Q'+x+' '+f(y+1.1)+' '+f(x+w-.4)+' '+f(y-1.1)+'Q'+f(x+w*.5)+' '+f(y+2.5)+' '+x+' '+f(y+2.7)+'Q'+f(x-w*.6)+' '+f(y+2.5)+' '+f(x-w+.2)+' '+f(y-.9)+'Z','#fbf6ea')+(l?P('M'+f(x-w*.66)+' '+f(y+4)+'Q'+x+' '+f(y+6.6)+' '+f(x+w*.6)+' '+f(y+3.8)+'Q'+x+' '+f(y+8+e*.4)+' '+f(x-w*.66)+' '+f(y+4)+'Z',l):'');
    if(h<0) return (l?P('M'+f(x-w+1)+' '+f(y+1.4)+'Q'+x+' '+f(y-2.2-e)+' '+f(x+w-1)+' '+f(y+1.1)+'Q'+x+' '+f(y+4+e)+' '+f(x-w+1)+' '+f(y+1.4)+'Z',l):'')+P('M'+f(x-w)+' '+f(y+2)+'Q'+x+' '+f(y-1.8)+' '+f(x+w)+' '+f(y+1.7),'none',1.5,t);
    return (l?P('M'+f(x-w+.6)+' '+y+'Q'+f(x-2)+' '+f(y-2-e*.8)+' '+x+' '+f(y-1-e*.5)+'Q'+f(x+2)+' '+f(y-2-e*.8)+' '+f(x+w-.6)+' '+f(y-.2)+'Q'+x+' '+f(y+3.4+e)+' '+f(x-w+.6)+' '+y+'Z',l):'')+P('M'+f(x-w)+' '+y+'Q'+x+' '+f(y+1.5)+' '+f(x+w-.2)+' '+f(y-.4),'none',1.4,t); }

  /* cabelos: [atrás da cabeça, por cima da testa] */
  function cabelo(t,g,c){ var x=g.cx,w=g.w,b=mx(c,'#ffffff',.2),d=mx(c,'#000000',.35),L=1.2;
    var liso='M'+f(x-w-1.4)+' 45C'+f(x-w-4)+' 26 '+(x-15)+' 11.5 '+(x+1)+' 11.5C'+(x+16)+' 11 '+f(x+w+4)+' 26 '+f(x+w+1.4)+' 45L'+f(x+w-1)+' 44';
    switch(t){
    case 'raspado': return ['',P('M'+f(x-w-.6)+' 43C'+f(x-w-1.6)+' 27 '+(x-12)+' 15.5 '+x+' 15.5C'+(x+12)+' 15.5 '+f(x+w+1.6)+' 27 '+f(x+w+.6)+' 43L'+f(x+w-1.6)+' 40L'+f(x+w-3.6)+' 30Q'+x+' 26.5 '+f(x-w+3.6)+' 30L'+f(x-w+1.6)+' 40Z',c,L)+P('M'+(x-11)+' 21Q'+(x-4)+' 17.6 '+(x+3)+' 18','none',1.8,b)];
    case 'curto': return ['',P(liso+'C'+f(x+w-1)+' 36 '+(x+16)+' 33 '+(x+11.5)+' 28.5C'+(x+3)+' 31.5 '+(x-6)+' 30.5 '+(x-11)+' 25.5C'+(x-12.5)+' 31 '+f(x-w+2)+' 34 '+f(x-w+1)+' 44Z',c,L)+P('M'+(x-8)+' 18Q'+(x+2)+' 13.6 '+(x+11)+' 18.4','none',2,b)];
    case 'topete': return ['',P('M'+f(x-w-1.2)+' 44C'+f(x-w-2)+' 32 '+f(x-w)+' 25 '+(x-14)+' 20C'+(x-15)+' 11 '+(x-3)+' 5 '+(x+9)+' 8C'+(x+19)+' 10 '+f(x+w+3)+' 24 '+f(x+w+1.2)+' 44L'+f(x+w-1.6)+' 40C'+f(x+w-2)+' 33 '+(x+14)+' 30 '+(x+11)+' 27C'+(x+2)+' 28 '+(x-6)+' 27 '+(x-10)+' 23C'+(x-13)+' 27 '+f(x-w+2)+' 32 '+f(x-w+1.6)+' 40Z',c,L)+P('M'+(x-9)+' 17C'+(x-6)+' 10.5 '+(x+4)+' 9.5 '+(x+10)+' 13','none',2,b)];
    case 'penteado': return ['',P('M'+f(x-w-1.2)+' 45C'+f(x-w-3)+' 27 '+(x-13)+' 12.5 '+x+' 12.5C'+(x+13)+' 12.5 '+f(x+w+3)+' 27 '+f(x+w+1.2)+' 45L'+f(x+w-1.4)+' 42C'+f(x+w-2)+' 34 '+(x+15)+' 28 '+(x+11)+' 25C'+(x+7)+' 21.5 '+(x+2)+' 24.5 '+x+' 26.5C'+(x-2)+' 24.5 '+(x-7)+' 21.5 '+(x-11)+' 25C'+(x-15)+' 28 '+f(x-w+2)+' 34 '+f(x-w+1.4)+' 42Z',c,L)+P('M'+(x-9)+' 20C'+(x-5)+' 16 '+(x-2)+' 15.4 '+(x+1)+' 15.6M'+(x-5)+' 21.5C'+(x-2)+' 18 '+(x+3)+' 17 '+(x+7)+' 18','none',1.3,b)];
    case 'crespo': return ['',P(cachos([[x-w-1,43],[x-w-2.2,36],[x-w-1.6,29],[x-14.5,22],[x-9,16.5],[x-1,14],[x+7,15.6],[x+13.5,20.5],[x+w+.6,28],[x+w+1.8,36],[x+w+1,43]],4.4)+'L'+f(x+w-2)+' 39L'+f(x+w-4)+' 30Q'+x+' 27 '+f(x-w+4)+' 30L'+f(x-w+2)+' 39Z',c,L)+P('M'+(x-10)+' 22q2 -2 4 -.8M'+(x-3)+' 18.6q2 -1.6 4 -.4M'+(x-5)+' 24q2 -1.6 4 -.4M'+(x+4)+' 22.6q2 -1.6 4 -.2','none',1.4,b)];
    case 'cacheado': return ['',P(cachos([[x-w-1,45],[x-w-3.6,37],[x-w-3,28],[x-w+1,20],[x-10,12.5],[x-1,9.5],[x+8,11],[x+15,16.5],[x+w+2.4,25],[x+w+3.6,35],[x+w+1,45]],5.2)+'L'+f(x+w-2)+' 40'+cachos([[x+w-2,40],[x+14,32],[x+6,28.5],[x-2,31],[x-9,28],[x-w+2.4,33],[x-w+2,41]],4.6).replace(/^M/,'L')+'Z',c,L)+P('M'+(x-13)+' 21q3 -4 6.4 -2M'+(x-4)+' 15q3.6 -3 7 -.6M'+(x-6)+' 23q3 -3 6 -1M'+(x+6)+' 21q3 -2.6 6 0','none',1.5,b)];
    case 'calvo': return ['',P('M'+f(x-w-1.2)+' 47C'+f(x-w-3.6)+' 38 '+f(x-w-1)+' 29 '+f(x-w+3)+' 27C'+f(x-w+2)+' 33 '+f(x-w+2)+' 38 '+f(x-w+1.4)+' 44ZM'+f(x+w+1.2)+' 47C'+f(x+w+3.6)+' 38 '+f(x+w+1)+' 29 '+f(x+w-3)+' 27C'+f(x+w-2)+' 33 '+f(x+w-2)+' 38 '+f(x+w-1.4)+' 44Z',c,1.1)+P('M'+(x-10)+' 25C'+(x-7)+' 21.4 '+(x-3)+' 20.6 '+(x+1)+' 20.6','none',2.2,'#ffffff88')];
    case 'careca': return ['',P('M'+(x-11)+' 26C'+(x-8)+' 21.8 '+(x-3)+' 20.8 '+(x+1)+' 20.8','none',2.2,'#ffffff80')];
    case 'dread': var s='',i; for(i=0;i<5;i++) s+=P('M'+(x-23+i*2.4)+' '+(34-i)+'q-3 20 '+(i%2?0:-1)+' '+(38+i*3)+'M'+(x+23-i*2.4)+' '+(34-i)+'q3 20 '+(i%2?0:1)+' '+(38+i*3),'none',4.6,LN)+P('M'+(x-23+i*2.4)+' '+(34-i)+'q-3 20 '+(i%2?0:-1)+' '+(38+i*3)+'M'+(x+23-i*2.4)+' '+(34-i)+'q3 20 '+(i%2?0:1)+' '+(38+i*3),'none',2.9,i%2?c:b); return [s,P(liso+'C'+f(x+w-1)+' 33 '+(x+13)+' 27 '+x+' 26C'+(x-13)+' 27 '+f(x-w+1)+' 33 '+f(x-w+1)+' 44Z',c,L)+P('M'+x+' 13V25M'+(x-7)+' 14L'+(x-9)+' 26M'+(x+7)+' 14L'+(x+9)+' 26M'+(x-13)+' 18L'+(x-16)+' 30M'+(x+13)+' 18L'+(x+16)+' 30','none',1.1,b)];
    case 'medio': return [P('M'+(x-w-3)+' 34C'+(x-w-7)+' 56 '+(x-w-5)+' 70 '+(x-w-2)+' 78H'+(x+w+2)+'C'+(x+w+5)+' 70 '+(x+w+7)+' 56 '+(x+w+3)+' 34Z',d,L),P('M'+f(x-w-3)+' 58C'+f(x-w-6)+' 30 '+(x-15)+' 11 '+(x+1)+' 11C'+(x+16)+' 11 '+f(x+w+6)+' 30 '+f(x+w+3)+' 58C'+f(x+w)+' 48 '+(x+17)+' 34 '+(x+2)+' 24C'+(x-6)+' 34 '+(x-16)+' 38 '+f(x-w)+' 58Z',c,L)+P('M'+(x-4)+' 15C'+(x-13)+' 19 '+(x-18)+' 28 '+(x-20)+' 38','none',1.8,b)];
    /* femininos */
    case 'liso': return [P('M'+(x-w-2)+' 32C'+(x-w-8)+' 54 '+(x-w-7)+' 76 '+(x-w-9)+' 92H'+(x+w+8)+'C'+(x+w+7)+' 76 '+(x+w+8)+' 54 '+(x+w+2)+' 32Z',d,L),P('M'+f(x-w-2)+' 62C'+f(x-w-6)+' 30 '+(x-16)+' 10 '+(x+1)+' 10C'+(x+17)+' 10 '+f(x+w+6)+' 30 '+f(x+w+2)+' 62C'+f(x+w+1)+' 46 '+(x+16)+' 33 '+(x-4)+' 22C'+(x-8)+' 32 '+(x-w)+' 40 '+f(x-w-.4)+' 62Z',c,L)+P('M'+(x-5)+' 15C'+(x-14)+' 20 '+(x-19)+' 32 '+(x-20.6)+' 46M'+(x+8)+' 17C'+(x+15)+' 22 '+(x+19)+' 30 '+(x+20.6)+' 40','none',1.7,b)];
    case 'ondulado': return [P(cachos([[x-w-2,30],[x-w-7,42],[x-w-6,54],[x-w-9,66],[x-w-6,78],[x-w-6,88],[x+w+5,88],[x+w+6,78],[x+w+9,66],[x+w+6,54],[x+w+7,42],[x+w+2,30]].reverse(),9)+'Z',d,L),P('M'+f(x-w-2)+' 60C'+f(x-w-7)+' 32 '+(x-17)+' 9 '+(x+2)+' 9.5C'+(x+18)+' 10 '+f(x+w+7)+' 32 '+f(x+w+2)+' 60C'+f(x+w-1)+' 44 '+(x+18)+' 36 '+(x+7)+' 22C'+(x-2)+' 31 '+(x-w)+' 33 '+f(x-w-.4)+' 60Z',c,L)+P('M'+(x+3)+' 14C'+(x-9)+' 17 '+(x-18)+' 28 '+(x-20)+' 42M'+(x+10)+' 17C'+(x+17)+' 24 '+(x+19)+' 32 '+(x+20.6)+' 42','none',1.8,b)];
    case 'cachos': return [P(cachos([[x-14,16],[x-24,24],[x-30,36],[x-31,49],[x-32,62],[x-28,74],[x-20,83],[x+20,83],[x+28,74],[x+32,62],[x+31,49],[x+30,36],[x+24,24],[x+14,16]].reverse(),7)+'Z',d,L),P(cachos([[x-w-3,52],[x-w-6,42],[x-w-5,31],[x-w,20],[x-10,11],[x,8],[x+10,10],[x+w+1,19],[x+w+6,31],[x+w+6,42],[x+w+3,52]],6.4)+cachos([[x+w+3,52],[x+w-1,41],[x+13,33],[x+7,25],[x-1,29],[x-10,31],[x-w+1,41],[x-w-3,52]],6).replace(/^M/,'L')+'Z',c,L)+P('M'+(x-17)+' 24q3 -6 8 -5M'+(x-6)+' 14q5 -3 9 0M'+(x-22)+' 38q.6 -5 4 -7M'+(x+9)+' 18q5 1 7 5M'+(x+19)+' 30q3 3 2 7','none',1.7,b)];
    case 'black': return [P(cachos(arco(x,34,31,29,150,390,15),6.6)+'Z',c,L)+P('M'+(x-22)+' 24q2 -5 6 -6M'+(x-12)+' 12q4 -4 8 -3M'+(x+4)+' 9.6q5 0 8 3M'+(x-26)+' 36q-.4 -4 2 -6M'+(x+18)+' 18q4 3 4 7','none',1.7,b),P(cachos([[x-w-1,44],[x-w+.6,33],[x-12,26],[x-4,23],[x+4,23],[x+12,26],[x+w-.6,33],[x+w+1,44]],5)+'C'+(x+w+5)+' 24 '+(x+12)+' 13 '+x+' 13C'+(x-12)+' 13 '+(x-w-5)+' 24 '+f(x-w-1)+' 44Z',c)];
    case 'rabo': return [P('M'+(x+10)+' 16C'+(x+30)+' 8 '+(x+37)+' 30 '+(x+33)+' 52C'+(x+32)+' 64 '+(x+35)+' 70 '+(x+30)+' 80C'+(x+22)+' 72 '+(x+22)+' 56 '+(x+20)+' 40Z',c,L)+P('M'+(x+26)+' 22C'+(x+31)+' 34 '+(x+28)+' 52 '+(x+29)+' 66','none',1.6,b),P(liso+'C'+f(x+w-1)+' 33 '+(x+13)+' 26 '+x+' 25C'+(x-13)+' 26 '+f(x-w+1)+' 33 '+f(x-w+1)+' 44Z',c,L)+P('M'+(x-13)+' 23C'+(x-6)+' 16 '+(x+6)+' 14.5 '+(x+14)+' 17M'+(x-8)+' 24C'+x+' 19 '+(x+8)+' 18 '+(x+15)+' 20','none',1.3,b)];
    case 'coque': return [P(cachos(arco(x+1,10,11,9,150,390,7),4.6)+'Z',c,L),P(liso+'C'+f(x+w-1)+' 33 '+(x+13)+' 26 '+x+' 25C'+(x-13)+' 26 '+f(x-w+1)+' 33 '+f(x-w+1)+' 44Z',c,L)+P('M'+(x-12)+' 24C'+(x-9)+' 18 '+(x-5)+' 15 '+(x-1)+' 14M'+(x+11)+' 24C'+(x+9)+' 19 '+(x+6)+' 16 '+(x+3)+' 14','none',1.3,b)];
    case 'chanel': return [P('M'+(x-w-2)+' 30C'+(x-w-8)+' 46 '+(x-w-6)+' 60 '+(x-w-4)+' 66H'+(x+w+4)+'C'+(x+w+6)+' 60 '+(x+w+8)+' 46 '+(x+w+2)+' 30Z',d,L),P('M'+f(x-w+2)+' 65C'+f(x-w-3)+' 66 '+f(x-w-6)+' 62 '+f(x-w-6)+' 52C'+f(x-w-7)+' 26 '+(x-15)+' 10 '+x+' 10C'+(x+15)+' 10 '+f(x+w+7)+' 26 '+f(x+w+6)+' 52C'+f(x+w+6)+' 62 '+f(x+w+3)+' 66 '+f(x+w-2)+' 65C'+f(x+w+1)+' 52 '+f(x+w-1)+' 40 '+(x+15)+' 33C'+(x+5)+' 35 '+(x-6)+' 35 '+(x-14)+' 33C'+f(x-w+1)+' 40 '+f(x-w-1)+' 52 '+f(x-w+2)+' 65Z',c,L)+P('M'+(x-11)+' 17C'+(x-18)+' 24 '+(x-21)+' 36 '+(x-20.6)+' 48','none',1.8,b)];
    case 'curtinho': return ['',P(cachos([[x-w-1.4,49],[x-w-4,40],[x-w-3,30],[x-15,18],[x-6,11.5],[x+5,11],[x+15,17],[x+w+3,29],[x+w+4,40],[x+w+1.4,49]],9)+'L'+f(x+w-1.6)+' 40C'+(x+13)+' 33 '+(x+8)+' 29 '+(x+6)+' 24C'+(x-2)+' 31 '+(x-11)+' 32 '+f(x-w+1.6)+' 40Z',c,L)+P('M'+(x+3)+' 15C'+(x-6)+' 16 '+(x-13)+' 22 '+(x-17)+' 31','none',1.9,b)];
    case 'tranca': var q='',k; for(k=0;k<6;k++){ var a='M'+(x-22+k*2.6)+' '+(36-k)+'q-4 22 '+(k%2?-1:-3)+' '+(44+k*2)+'M'+(x+22-k*2.6)+' '+(36-k)+'q4 22 '+(k%2?1:3)+' '+(44+k*2); q+=P(a,'none',4,LN)+P(a,'none',2.6,k%2?b:c); } return [q,P(liso+'C'+f(x+w-1)+' 33 '+(x+13)+' 26 '+x+' 25C'+(x-13)+' 26 '+f(x-w+1)+' 33 '+f(x-w+1)+' 44Z',c,L)+P('M'+x+' 12V25M'+(x-6)+' 13L'+(x-8)+' 25.4M'+(x+6)+' 13L'+(x+8)+' 25.4M'+(x-12)+' 17L'+(x-15)+' 29M'+(x+12)+' 17L'+(x+15)+' 29','none',1.1,b)];
    } return ['','']; }

  function oculos(g,t,c){ var y=45,a=g.fx-8.4,b=g.fx+8.6; c=c||'#26211f'; var v='#dff0f22e', br=P('M'+f(a+6)+' '+(y-1)+'Q'+g.fx+' '+(y-3)+' '+f(b-6)+' '+(y-1)+'M'+f(a-6.6)+' '+(y-1.4)+'L'+f(g.cx-g.w-.4)+' '+(y-2.4)+'M'+f(b+6.6)+' '+(y-1.4)+'L'+f(g.cx+g.w+.4)+' '+(y-2.4),'none',1.5,c);
    if(t==='redondo') return C(a,y,6.6,v,1.5,c)+C(b,y,6.6,v,1.5,c)+br;
    if(t==='gatinho') return [a,b].map(function(x,i){ var s=i?1:-1; return P('M'+f(x+s*8)+' '+(y-6)+'C'+f(x+s*2)+' '+(y-5.4)+' '+f(x-s*6)+' '+(y-5)+' '+f(x-s*6)+' '+(y-1)+'C'+f(x-s*6)+' '+(y+4.6)+' '+f(x-s*2)+' '+(y+5.6)+' '+f(x+s*2)+' '+(y+5)+'C'+f(x+s*6)+' '+(y+4)+' '+f(x+s*6)+' '+y+' '+f(x+s*8)+' '+(y-6)+'Z',v,1.9,c); }).join('')+br;
    return [a,b].map(function(x){ return '<rect x="'+f(x-6.8)+'" y="'+(y-5)+'" width="13.6" height="10" rx="2.6" fill="'+v+'" stroke="'+c+'" stroke-width="1.6"/>'; }).join('')+br; }

  function bone(g,c,o){ o=o||{}; var x=g.cx,w=g.w,d=mx(c,'#000000',.3),b=mx(c,'#ffffff',.25);
    return P('M'+f(x-w-1.6)+' 32C'+f(x-w-3)+' 17 '+(x-13)+' 8.5 '+(x+1)+' 8.5C'+(x+15)+' 8.5 '+f(x+w+3)+' 17 '+f(x+w+1.6)+' 32Q'+x+' 24 '+f(x-w-1.6)+' 32Z',c,1.3)+P('M'+(x+5)+' 8.9C'+(x+16)+' 10 '+f(x+w+3)+' 18 '+f(x+w+1.6)+' 32Q'+(x+16)+' 28.6 '+(x+11)+' 27.6C'+(x+12)+' 19 '+(x+10)+' 13 '+(x+5)+' 8.9Z',d)+
      P('M'+(x-12)+' 17C'+(x-9)+' 13.4 '+(x-5)+' 12 '+(x-1)+' 11.6','none',1.8,b)+P('M'+f(x-w-6)+' 34.5C'+(x-16)+' 26.5 '+(x+8)+' 24.5 '+f(x+w+1.6)+' 32C'+(x+10)+' 31.4 '+(x-8)+' 32.4 '+f(x-w-4)+' 36.8C'+f(x-w-6)+' 37 '+f(x-w-7)+' 35.6 '+f(x-w-6)+' 34.5Z',o.aba||d,1.3)+C(x+1,8.6,1.6,d); }

  function barba(t,g,c,pele){ var x=g.cx,fx=g.fx,w=g.w,j=g.j,B=g.B; if(!t) return '';
    var bx='M'+f(x-w+.3)+' 47C'+f(x-w+1)+' 55 '+f(x-j-.6)+' 62 '+f(x-j+2)+' 65.6C'+f(x-6)+' '+f(B+2.4)+' '+f(x+6)+' '+f(B+2.4)+' '+f(x+j-2)+' 65.6C'+f(x+j+.6)+' 62 '+f(x+w-1)+' 55 '+f(x+w-.3)+' 47C'+f(x+w-3)+' 53 '+f(x+11)+' 57 '+f(fx+8)+' 57.4C'+f(fx+4)+' 56.6 '+f(fx+2)+' 57.6 '+f(fx)+' 57.8C'+f(fx-2)+' 57.6 '+f(fx-4)+' 56.6 '+f(fx-8)+' 57.4C'+f(x-14)+' 57 '+f(x-w+2.4)+' 53 '+f(x-w+.3)+' 47Z';
    var big='M'+f(fx)+' 57.4C'+f(fx-3.4)+' 55.8 '+f(fx-8)+' 57.6 '+f(fx-9.6)+' 62.4C'+f(fx-6)+' 61.4 '+f(fx-3)+' 60.8 '+f(fx)+' 60.9C'+f(fx+3)+' 60.8 '+f(fx+6)+' 61.4 '+f(fx+9.4)+' 62.2C'+f(fx+8)+' 57.6 '+f(fx+3.4)+' 55.8 '+f(fx)+' 57.4Z';
    if(t==='rala') return P(bx,mx(pele,c,.36));
    if(t==='cheia') return P(bx,c,1)+P('M'+(x-11)+' 63q1.6 4 5 5.6','none',1.2,mx(c,'#ffffff',.2));
    if(t==='bigode') return P(big,c,.9);
    if(t==='cavanhaque') return P(big,c)+P('M'+f(fx-7.6)+' 60C'+f(fx-8)+' 68 '+f(fx-4)+' '+f(B+2)+' '+f(fx+.6)+' '+f(B+2)+'C'+f(fx+5)+' '+f(B+2)+' '+f(fx+8.4)+' 68 '+f(fx+7.6)+' 60C'+f(fx+5)+' 67 '+f(fx-5)+' 67 '+f(fx-7.6)+' 60Z',c);
    return ''; }

  /* roupas */
  var CORPO='M10 101C11 89 22 83.5 39 79H61C78 83.5 89 89 90 101Z';
  function roupa(t,c,c2,pele){ var d=mx(c,'#000000',.24), b=P(CORPO,c,1.3)+P('M61 79C78 83.5 89 89 90 101H72C72 92 68 85 61 79Z',d);
    var gola=function(k){ return P('M42 76.5L36 81.5L43.5 92L50 84.5Z',k,1.2)+P('M58 76.5L64 81.5L56.5 92L50 84.5Z',mx(k,'#000000',.12),1.2); };
    if(t==='camiseta') return b+P('M39.4 78.8C41 89 59 89 60.6 78.8','none',4.4,LN)+P('M39.6 78.6C41 88.4 59 88.4 60.4 78.6','none',2.4,c2||d);
    if(t==='polo'||t==='camisa') return b+P('M50 84.5V101','none',1.1,LN)+(t==='camisa'?C(52.4,92,.9,'#f4efe4')+C(52.4,98,.9,'#f4efe4'):'')+gola(t==='polo'?(c2||mx(c,'#ffffff',.2)):mx(c,'#ffffff',.18));
    if(t==='xadrez') return b+'<g stroke="'+mx(c,'#000000',.35)+'" stroke-width="1.6" opacity=".7"><path d="M20 88V101M30 83.6V101M70 83.6V101M80 88V101M13 92H87M11 98H89"/></g>'+P('M50 84.5V101','none',1.1,LN)+gola(c);
    if(t==='gravata'||t==='terno'||t==='colete'){ var s=P(CORPO,t==='gravata'?c:'#f3f0e8',1.3)+(t==='gravata'?P('M61 79C78 83.5 89 89 90 101H72C72 92 68 85 61 79Z',mx(c,'#000000',.16)):'')+P('M47.4 85.4L50 83.6L52.8 85.4L51.6 88.6L54 101H46L48.6 88.6Z',c2||'#9c2b2b',1)+gola('#fbf8f0');
      if(t==='terno') s+=P('M10 101C11 89 22 83.5 38.4 79.2L37 84L46.6 101Z',c,1.3)+P('M90 101C89 89 78 83.5 61.6 79.2L63 84L53.4 101Z',d,1.3)+P('M36.6 80L30.6 88L36 89.6L33.4 92.4L45 101','none',1.2,LN)+P('M63.4 80L69.4 88L64 89.6L66.6 92.4L55 101','none',1.2,LN);
      if(t==='colete') s+=P('M27 82.6L36.8 80C38 88 42 95 47.6 101H24C23 94 24 87 27 82.6Z',c,1.2)+P('M73 82.6L63.2 80C62 88 58 95 52.4 101H76C77 94 76 87 73 82.6Z',d,1.2);
      return s; }
    if(t==='macacao'){ var k=c2||'#e9e4d6'; return P(CORPO,k,1.3)+P('M61 79C78 83.5 89 89 90 101H72C72 92 68 85 61 79Z',mx(k,'#000000',.18))+P('M39.6 78.6C41 88.4 59 88.4 60.4 78.6','none',2.2,mx(k,'#000000',.25))+P('M24.6 82.6L33 80.4L37.4 93H62.6L67 80.4L75.4 82.6L70 101H30Z',c,1.3)+P('M62.6 93L67 80.4L75.4 82.6L70 101H60Z',d)+C(35.4,92.4,1.7,'#d8c07a',.8)+C(64.6,92.4,1.7,'#d8c07a',.8); }
    if(t==='avental'){ var v=c2||'#8a6a48'; return b+gola(mx(c,'#ffffff',.18))+P('M35.4 82L38.4 80.4L41 90H59L61.6 80.4L64.6 82L64 91C68 94 70 97 70.6 101H29.4C30 97 32 94 36 91Z',v,1.3)+P('M59 90L61.6 80.4L64.6 82L64 91C68 94 70 97 70.6 101H61C61 97 60.4 93 59 90Z',mx(v,'#000000',.24)); }
    if(t==='colet_fiscal') return P(CORPO,c2||'#e8e2d2',1.3)+gola('#f4efe4')+P('M24 83.4L37 79.8L44 101H20Z',c,1.2)+P('M76 83.4L63 79.8L56 101H80Z',d,1.2)+P('M23 92H41M59 92H77','none',2.4,'#f4f1dc');
    if(t==='padre') return b+P('M40.6 77.4C42 86.6 58 86.6 59.4 77.4L60.6 81C59 90.4 41 90.4 39.4 81Z',mx(c,'#ffffff',.12),1)+P('M46.6 83.6H53.4V88.6H46.6Z','#fbf8f0',.8);
    if(t==='farda') return b+P('M50 84.5V101','none',1.1,LN)+gola(mx(c,'#000000',.15))+P('M16 87L30 82.6L31 86L17 90.6Z',mx(c,'#000000',.4),.8)+P('M66 92l3 -1.6l3 1.6v3.4l-3 2.6l-3 -2.6Z','#d9bf66',.9);
    if(t==='regata') return P(CORPO,pele,1.3)+P('M61 79C78 83.5 89 89 90 101H72C72 92 68 85 61 79Z',mx(pele,'#5a1f1a',.26))+P('M28 101C28 92 31 86 33.4 81L38.4 79.4C40 92 60 92 61.6 79.4L66.6 81C69 86 72 92 72 101Z',c,1.2);
    if(t==='decote') return b+P('M38.4 79.2C41 84 46 91 50 93.6C54 91 59 84 61.6 79.2L58 76H42Z',pele,1.2)+P('M52 92C55.6 89.4 59.4 83.6 61 79.4L58 76H54Z',mx(pele,'#5a1f1a',.22));
    if(t==='moletom') return b+P('M33 80.6C34 73.6 41 73.6 43 77C46 86 54 86 57 77C59 73.6 66 73.6 67 80.6C62 90 57 92 50 92C43 92 38 90 33 80.6Z',mx(c,'#000000',.14),1.2)+P('M46 91V98M54 91V99','none',1.5,'#f0ebdf');
    return b; }

  var PELE=[['#f4d2b8',12],['#ebbd97',18],['#dca67b',18],['#c98e62',17],['#ae7349',14],['#8f5836',10],['#6f4229',7],['#523121',4]];
  var FUNDO=['#e0b35f','#7fb0a8','#d68f6d','#9bb6cc','#c8b48e','#a8b586','#cc9a9c','#8ba0b6','#d9c27a','#b3a0bd'];

  function monta(q){ // q completo, já decidido
    var g=geo(q.geo), p=q.pele, som=mx(p,'#6a2a20',.27), traco=mx(p,'#1c0b08',.78), h=q.humor||0, u='rt'+(++cont)+'_';
    var cab=q.cab?cabelo(q.cab,g,q.corCab):['',''], ca=q.cabAtras!=null?q.cabAtras:cab[0], cf=q.cabFrente!=null?q.cabFrente:cab[1];
    var o={humor:h,sombra:som,traco:traco,labio:q.labio===undefined?mx(p,'#a03c38',.42):q.labio,corSobr:q.corSobr||mx(q.corCab||'#2a1d18','#120d0c',.25),iris:q.iris,abre:q.abre,cilio:q.cilio||1.5,tam:q.tam,esp:q.esp,sy:q.sy,ergueE:q.ergueE,ergueD:q.ergueD,nl:q.nl,ny:q.ny,bw:q.bw,le:q.le,by:q.by,dir:q.dir,olhar:q.olhar};
    var s='<svg viewBox="0 0 100 100" class="rosto" aria-hidden="true"><clipPath id="'+u+'q"><path d="M0 0H100V100H0Z"/></clipPath><g clip-path="url(#'+u+'q)"><path d="M0 0H100V100H0Z" fill="'+q.fundo+'"/>'+(q.fundoArte||'<path d="M0 0H64L20 100H0Z" fill="#fff" opacity=".17"/>');
    s+=(q.menor?'<g transform="translate(6.5 13) scale(.87)">':'<g transform="translate(-3 -5.4) scale(1.06)">')+'<g transform="translate(0 3.6)">'+ca+'</g>'+q.corpo(p);
    s+=P('M'+(g.cx-8)+' 60V78C'+(g.cx-7)+' 85.4 '+(g.cx+7)+' 85.4 '+(g.cx+8)+' 78V60Z',p)+P('M'+(g.cx-8)+' 65C'+(g.cx-5)+' 74 '+(g.cx+5)+' 75 '+(g.cx+8)+' 66V78C'+(g.cx+7)+' 83 '+(g.cx+3)+' 84.4 '+(g.cx+1)+' 84C'+(g.cx+2)+' 79 '+(g.cx-4)+' 76.6 '+(g.cx-8)+' 72.4Z',som)+P('M'+(g.cx-8)+' 66V78.4M'+(g.cx+8)+' 66V78.4','none',1.2)+'<g transform="translate(0 3.6)">';
    s+=[-1,1].map(function(k){ var x=g.cx+k*(g.w+.6); return P('M'+f(x-k*1.6)+' 41C'+f(x+k*3.6)+' 37.6 '+f(x+k*5)+' 43 '+f(x+k*3.4)+' 47.6C'+f(x+k*2.4)+' 51.4 '+f(x+k*.2)+' 53 '+f(x-k*1.6)+' 50.6Z',k>0?som:p,1.15)+P('M'+f(x+k*.6)+' 43C'+f(x+k*2.4)+' 42.6 '+f(x+k*2)+' 47 '+f(x+k*.6)+' 48','none',.9,traco); }).join('');
    s+=P(cabeca(g),p)+P(meiaSombra(g),som);
    s+='<ellipse cx="'+f(g.fx-11)+'" cy="53" rx="4.2" ry="2.8" fill="#d9483a" opacity="'+(h>0?.24:.13)+'"/><ellipse cx="'+f(g.fx+11)+'" cy="53" rx="3.8" ry="2.7" fill="#d9483a" opacity="'+(h>0?.24:.13)+'"/>';
    s+=barba(q.barba,g,q.corBarba||q.corCab||'#2a1d18',p);
    if(q.rugas) s+=P('M'+f(g.fx-13)+' 49.6q3.6 2.4 7.4 1M'+f(g.fx+13)+' 49.4q-3.6 2.4 -7.4 1.2'+(q.semTesta?'':'M41 29.4q7 -1.8 14.4 0M42.6 32.6q6 -1.4 11.4 0')+'M'+f(g.fx-7)+' 55.4q-3 2 -3.6 5.4M'+f(g.fx+7.2)+' 55.4q3 2 3.4 5.2M'+f(g.fx-14.4)+' 43.6l-2.4 -1.2M'+f(g.fx-14.4)+' 45.4l-2.6 .6','none',.95,mx(p,'#3a120c',.5));
    else if(h>0) s+=P('M'+f(g.fx-7.6)+' 55.6q-2.4 1.6 -2.8 4M'+f(g.fx+7.6)+' 55.4q2.4 1.6 2.6 3.8','none',.95,mx(p,'#3a120c',.45));
    s+=(q.bocaArte?q.bocaArte(g,o):boca(g,o))+(q.semNariz?'':nariz(g,o))+olhos(g,o)+sobr(g,o)+(q.sardas?'<g fill="'+mx(p,'#7a2f16',.5)+'"><circle cx="38" cy="50" r=".7"/><circle cx="41" cy="51.4" r=".7"/><circle cx="35.6" cy="52" r=".6"/><circle cx="57" cy="51" r=".7"/><circle cx="60" cy="50" r=".6"/><circle cx="61.4" cy="52.4" r=".6"/></g>':'');
    s+=P(cabeca(g),'none',1.3)+(q.pintaRosto||'')+(q.brinco?[-1,1].map(function(k){ var x=g.cx+k*(g.w+2.2); return q.brinco==='argola'?C(x,55.4,3,'none',1.4,'#d8b04a'):C(x,53,1.9,q.brinco==='perola'?'#f6f1e6':'#d8b04a',.8); }).join(''):'');
    s+=cf+(q.oculos?oculos(g,q.oculos,q.corOculos):'')+(q.chapeu||'')+(q.extra||'')+'</g>'+(q.porCima||'')+'</g></g></svg>';
    return s; }

  /* ---------- os oito fixos ---------- */
  var FIXO={
   toninho:function(h,a){ var g=geo({w:20,j:15.6,ch:9,B:71}); return {geo:{w:20,j:15.6,ch:9,B:71},pele:a.pele,fundo:'#e3a63c',cab:a.cabelo.estilo,corCab:a.cabelo.cor,corSobr:a.cabelo.cor,esp:3.6,nl:4.6,ny:55,bw:7,by:64,labio:null,cilio:1.5,abre:.86,humor:h,ergueE:h>=0?1.6:0,barba:'rala',corBarba:'#3a2a22',
      corpo:function(p){ var c=a.camisa; return P(CORPO,c,1.3)+P('M61 79C78 83.5 89 89 90 101H72C72 92 68 85 61 79Z',mx(c,'#000000',.24))+'<g fill="#f0c65a"><path d="M20 92l4 -3 1 5zM27 98l4 -4 2 5zM74 97l4 -4 2 5zM82 95l3 -4 2 5zM17 99l3 -2 1 4z"/></g>'+P('M41 76L50 101H51L59 76Z',p)+P('M38.6 79C41 88 45 95 47 101H53C55 95 59 88 61.4 79L58 74H42Z',p,1)+P('M52 101H53C55 95 59 88 61.4 79L58 74C58 84 55 93 52 101Z',mx(p,'#6a2a20',.27))+P('M46 92l1.4 2M49 90l1 2.4M52.6 91.6l-1.2 2.4M48 96l1 2M51.6 96.4l-.8 2','none',1,'#3a2218')+P('M41 76L30.6 82.6L41.6 97L45.6 88Z',mx(c,'#ffffff',.12),1.2)+P('M59 76L69.4 82.6L58.4 97L54.4 88Z',mx(c,'#000000',.15),1.2); },
      porCima:P('M41.6 80C43 88.6 46.6 92 50 92.4C53.4 92 57 88.6 58.4 80','none',3.2,LN)+P('M41.6 80C43 88.6 46.6 92 50 92.4C53.4 92 57 88.6 58.4 80','none',1.9,'#f2c84b')+P('M46.6 92.4H53.6V95.6H46.6ZM49.2 95.6H51V99.6H49.2Z','#f2c84b',.8),
      bocaArte:function(k,o){ var x=k.fx; return (o.humor>0?P('M'+f(x-8)+' 61.4Q'+x+' 64 '+f(x+8)+' 60.8Q'+f(x+5)+' 68.6 '+x+' 68.6Q'+f(x-5)+' 68.6 '+f(x-8)+' 61.4Z','#6b2323',1)+P('M'+f(x-6.6)+' 62.4Q'+x+' 64.4 '+f(x+6.6)+' 62Q'+f(x+4)+' 65.6 '+x+' 65.8Q'+f(x-4)+' 65.6 '+f(x-6.6)+' 62.4Z','#fbf6ea')+P('M'+f(x+2)+' 63.6h2.4v2h-2.4z','#e8b73c'):o.humor<0?P('M'+f(x-5)+' 66.4Q'+x+' 63.6 '+f(x+5)+' 66','none',1.5,o.traco):P('M'+f(x-5)+' 65Q'+f(x+1)+' 66.6 '+f(x+6)+' 63.6','none',1.5,o.traco))+
        P('M'+f(x)+' 57.2C'+f(x-4)+' 55 '+f(x-10)+' 57 '+f(x-12)+' 64.6C'+f(x-8.6)+' 63.4 '+f(x-4)+' 63.4 '+f(x)+' 62.4C'+f(x+4)+' 63.4 '+f(x+8.6)+' 63.2 '+f(x+11.8)+' 64.2C'+f(x+10)+' 57 '+f(x+4)+' 55 '+f(x)+' 57.2Z',a.cabelo.cor,.8)+P('M'+f(x-8)+' 59.6Q'+f(x-5)+' 57.6 '+f(x-2)+' 58.6','none',1,'#4a3c39'); }}; },
   celia:function(h,a){ return {geo:{w:17.6,j:11,ch:5.6,B:71},pele:a.pele,fundo:'#b4c3c9',corCab:a.cabelo.cor,cab:a.cabelo.estilo,corSobr:'#2c1f1c',esp:1.7,abre:1.32,tam:1.04,cilio:1.6,iris:'#22302c',nl:3,bw:5,le:.4,labio:'#a02c39',sy:-1.6,humor:h,brinco:'perola',oculos:a.oculos,corOculos:'#17161b',
      corpo:function(p){ return roupa('terno',a.camisa,a.camisa,p)+P('M42 76.5L36.4 80.6L45.6 101H54.4L63.6 80.6L58 76.5L50 86Z','#f2eee6',1.1)+P('M10 101C11 89 22 83.5 37.4 79.4L35.6 86L46 101Z',a.camisa,1.3)+P('M90 101C89 89 78 83.5 62.6 79.4L64.4 86L54 101Z',mx(a.camisa,'#000000',.3),1.3); },
      porCima:'<g>'+[0,1,2,3,4,5,6].map(function(i){ var a=(28+i*20.7)*Math.PI/180; return C(50+Math.cos(a)*10.4,78+Math.sin(a)*10,1.75,'#f8f3e8',.7); }).join('')+'</g>',
      bocaArte:function(k,o){ var x=k.fx,y=62.4; return P('M'+f(x-5.4)+' '+y+'Q'+f(x-2)+' '+(y-2.6)+' '+x+' '+(y-1.4)+'Q'+f(x+2)+' '+(y-2.6)+' '+f(x+5.4)+' '+(y-.2)+'Q'+x+' '+(y+3.4)+' '+f(x-5.4)+' '+y+'Z','#a02c39')+P('M'+f(x-5.8)+' '+(y+(h<0?1.4:h>0?-1:0))+'Q'+x+' '+(y+(h<0?-1:h>0?2:.5))+' '+f(x+5.8)+' '+(y+(h<0?1:h>0?-1.8:-.2)),'none',1.2,'#3d0f14'); },
      cabFrente:P('M31 45C28 27 36 12.5 51 12.5C66 12.5 72 27 69 45L66.6 43C66 34 61 27 50 25.6C39 27 34 34 33.4 43Z',a.cabelo.cor,1.2)+P('M39 26C41 20 45 16.4 49 15M61 26C59 20 56 17 53 15M35.6 32C37 26 38.6 22.4 41 20','none',1.2,'#6b524b')+P('M42 25.4C43 20 46 16.6 50 14.6L52.4 14.4C48.4 17.4 46 21 45.4 25.6Z','#c9c4bf')}; },
   khoury:function(h,a){ return {geo:{w:18.4,j:14,ch:7.4,B:71},pele:a.pele,fundo:'#4b3a5a',corCab:a.cabelo.cor,cab:a.cabelo.estilo,esp:3.2,ergueD:h>=0?2.2:0,nl:4.2,ny:55.6,abre:.95,cilio:1.6,humor:h,labio:'#b8695a',
      fundoArte:'<path d="M0 0H64L20 100H0Z" fill="#fff" opacity=".12"/>',
      barba:a.barba,corBarba:'#1d1712',bw:5.4,by:62.6,
      corpo:function(p){ return P(CORPO,a.camisa,1.3)+P('M38.6 79C41 88 46 96 48 101H56C58 95 60 88 61.4 79L58 75H42Z','#1b1c22',1)+P('M10 101C11 89 22 83.5 38.4 79.2L37 85L48.6 101Z',a.camisa,1.3)+P('M90 101C89 89 78 83.5 61.6 79.2L63 85L53 101Z',mx(a.camisa,'#000000',.2),1.3)+P('M36.4 80L29.6 89L35.6 90.4L33 93.4L45 101M63.6 80L70.4 89L64.4 90.4L67 93.4L55 101','none',1.2,LN)+P('M72 92l3.4 -4l1.6 3.6l3 -2.4l.6 5.4Z','#f3eee2',.9); },
      bocaArte:function(k,o){ var x=k.fx,y=62.8; if(h>0) return boca(k,Object.assign({},o,{by:62,bw:5.8})); return P('M'+f(x-5)+' '+y+'Q'+x+' '+(y-2.4)+' '+f(x+5)+' '+(y-.6)+'Q'+x+' '+(y+3.2)+' '+f(x-5)+' '+y+'Z','#b8695a')+P(h<0?'M'+f(x-5)+' 64.4Q'+x+' 61.4 '+f(x+5)+' 64':'M'+f(x-5)+' 63.2Q'+f(x+1.6)+' 64.8 '+f(x+6)+' 60.8','none',1.3,'#1c0b08'); }}; },
   otavio:function(h,a){ return {geo:{w:17.6,j:12,ch:6.4,B:72},pele:a.pele,fundo:'#3f6552',corCab:a.cabelo.cor,cab:a.cabelo.estilo,corSobr:'#8c8b89',esp:2.8,sy:-.8,nl:3.4,ny:56,abre:.88,iris:'#4d6f86',humor:h,rugas:true,semTesta:true,labio:'#c98a7c',le:.3,oculos:null,
      fundoArte:'<path d="M0 0H64L20 100H0Z" fill="#fff" opacity=".12"/>',
      corpo:function(p){ return roupa('colete',a.colete,a.cor2,p)+'<g stroke="#5c3520" stroke-width=".9" opacity=".8"><path d="M27 88L42 98M25 93L38 101M73 88L58 98M75 93L62 101M34 84L26 97M66 84L74 97M39 90L32 101M61 90L68 101"/></g>'; },
      porCima:P('M50 87.4C45 82.4 40.4 82.6 39.4 84.6V90.6C41.4 92.6 45 92.4 50 88.8C55 92.4 58.6 92.6 60.6 90.6V84.6C59.6 82.6 55 82.4 50 87.4Z','#8c2433',1.1)+P('M47.6 85.6H52.4V90.4H47.6Z','#a93545',1)+P('M66 101C67 97.6 70 96.8 72.6 98','none',1.4,'#e0b84a'),
      cabFrente:P('M31 45C28.4 27 35 11 51 11C66 10.6 72 26 69 45L66.4 44C66.6 36 65.6 31 62 27C54 27.6 46 26 41 21.6C40.6 28 35.4 33 33.6 44Z',a.cabelo.cor,1.2)+P('M41 21.6C44 16.6 49 14 55 14.4M45 22.4C49 18.6 54 17.6 60 19.6','none',1.5,'#e2e2df')+P('M31 45C30 38 31 33 33 30L35 37L33.6 44Z','#e6e5e1')}; },
   jaque:function(h,a){ var ck=a.cabelo.cor, bd=a.bandana; return {geo:{w:18,j:11.6,ch:6.4,B:69},pele:a.pele,fundo:'#35a596',corCab:ck,esp:2.6,abre:1.12,cilio:2,iris:'#2c1a10',nl:4.2,le:1.5,labio:'#a04a42',humor:h,brinco:'argola',
      cabAtras:P(cachos(arco(52,13,20,14,165,375,9),5.6)+'Z',ck,1.3)+P('M40 6q3 -4 7 -3M52 1.6q5 0 8 3M37 14q-.6 -4 2 -6M62 9q4 2 4 6M48 9q3 -3 6 -1','none',1.7,'#5a4036'),
      cabFrente:P(cachos([[31.4,44],[31.6,37],[33.6,30.6],[38,26]],3.6)+'L62 26'+cachos([[62,26],[66.4,30.6],[68.4,37],[68.6,44]],3.6).replace(/^M/,'L')+'C72 30 64 16 50 16C36 16 28 30 31.4 44Z',ck,1.1)+P('M30.6 34C31.4 21 40 14.4 50.4 14.4C61 14.4 69 21.4 69.4 34C62 25.6 38 25.6 30.6 34Z',bd,1.3)+P('M56 15C64 17.4 69 24 69.4 34C66.6 30.8 62.6 28.8 58.4 28C59.6 23 58.6 18.6 56 15Z','#a82a2e')+'<g fill="#fbf4e6"><circle cx="38" cy="25" r="1.5"/><circle cx="44" cy="20" r="1.5"/><circle cx="50.6" cy="24" r="1.5"/><circle cx="56" cy="19.4" r="1.5"/><circle cx="62.4" cy="25" r="1.5"/></g>'+P('M66 20C73 13 78 15 77 19C81 20 80 26 70 25Z',bd,1.2)+P('M69 22.4L75 18.6','none',1,'#7c1d22'),
      pintaRosto:P('M35.4 49.4C38 47.6 42 49.6 42.6 51.6C44.6 53 41.6 55.6 38.6 55C35.6 55.6 33 52.6 35.4 49.4Z','#c6cbcc')+P('M56.4 28.8L61 31L59.8 33.4L56 31.4Z','#c6cbcc')+C(44.6,57,.8,'#c6cbcc'),
      corpo:function(p){ return roupa('macacao',a.calca,a.camisa,p); },
      porCima:P('M33 82C38 92 62 92 67 82','none',2.4,LN)+P('M33 82C38 92 62 92 67 82','none',1.3,'#8c9094')+P('M42 88C44 84.8 56 84.8 58 88L56.6 96.4H43.4Z','#8f979c',1.2)+C(43,93.4,3,'#d0526a',1.1)+C(57,93.4,3,'#a93b52',1.1)+P('M47.6 90H52.4M47.6 92.4H52.4','none',1,'#4d5458')}; },
   ademir:function(h,a){ return {geo:{w:18,j:12.6,ch:5.8,B:72},pele:a.pele,fundo:'#9c8f7c',corCab:a.cabelo.cor,cab:null,corSobr:a.cabelo.cor,esp:2.7,abre:.66,dir:{abre:.42},ergueE:1.4,nl:4.4,ny:56,humor:h,rugas:true,semTesta:true,barba:a.barba,corBarba:'#2c1d14',labio:null,
      cabFrente:P('M30.6 50C28.6 42 29 36 31 32H36C34 38 34 44 33.4 47ZM69.4 50C71.4 42 71 36 69 32H64C66 38 66 44 66.6 47Z',a.cabelo.cor,1.1),
      corpo:function(p){ return roupa('camisa',a.camisa,null,p)+P('M42 77L38 80.4L45 101H55L62 80.4L58 77L50 84Z','#d9d3c3',1.1)+P('M41 78C43 87 57 87 59 78','none',1.8,'#a8a292')+P('M42 76.5L35 81.5L42.5 95L47 87Z','#7d875c',1.2)+P('M58 76.5L65 81.5L57.5 95L53 87Z','#5a6241',1.2)+'<g fill="#33301f" opacity=".5"><ellipse cx="24" cy="93" rx="4" ry="2.4"/><ellipse cx="76" cy="96" rx="3.4" ry="2.6"/></g>'; },
      extra:(function(){ var g=geo({w:18}); return bone(g,a.bone,{aba:mx(a.bone,'#000000',.24)})+P('M44 13.4H57L58.4 22.6Q50 20.8 42.8 23.4Z','#d9d2be',1)+P('M46 20L50 15.4L54.4 19.6','none',1.6,'#b5523a')+'<g fill="#2c3440" opacity=".45"><path d="M35 20q4 -4 5 2q-2 5 -5 -2zM61 24q5 -2 4 3q-4 1 -4 -3z"/></g><path d="M24 34.6q5 -3 9 -4" stroke="#8fa6ba" stroke-width="1.2" fill="none"/><path d="M27 36.2l3 -1.6l1.6 1z" fill="#d9d2be"/>'; })(),
      bocaArte:function(k,o){ var x=k.fx; if(h<0) return P('M'+f(x-6)+' 64.6Q'+f(x-1)+' 61.6 '+f(x+7)+' 65','none',1.6,o.traco); var a=h>0?1.5:0; return P('M'+f(x-6)+' 63.2Q'+f(x+1)+' 64.4 '+f(x+8.6)+' '+f(58.4-a*.6)+'Q'+f(x+7)+' '+f(66+a)+' '+f(x)+' '+f(66.4+a)+'Q'+f(x-4)+' '+f(66+a)+' '+f(x-6)+' 63.2Z','#5b1d1d',1.1,o.traco)+P('M'+f(x-4.4)+' 63.8Q'+f(x+1)+' 64.6 '+f(x+7.4)+' 60.2L'+f(x+6)+' 63.6Q'+f(x+2)+' 65.8 '+f(x-2.6)+' 65.4Z','#efe3c4')+P('M'+f(x+1)+' 64.2l2.4 -.8l.4 2.4l-2.4 .6z','#3a1212')+P('M'+f(x-5)+' 63.6L'+f(x-14)+' 67.6','none',1.5,'#e3c078')+P('M'+f(x+9)+' 57.4q2 1.6 1.4 4','none',1,o.traco); }}; },
   nelson:function(h,a){ return {geo:{w:18.4,j:13.4,ch:7.4,B:70.6},pele:a.pele,fundo:'#a8c6cf',corCab:a.cabelo.cor,cab:null,corSobr:'#f3f0ea',esp:3.8,sy:.2,abre:.8,nl:4.6,ny:55.6,humor:h,rugas:true,barba:null,labio:null,by:64.6,
      cabFrente:P(cachos([[31,47],[27.4,41],[28,34],[32,28.4]],4.2)+'C33.6 33 33.6 40 33 44Z','#eeebe4',1.1)+P(cachos([[68,28.4],[72,34],[72.6,41],[69,47]],4.2)+'L67 44C66.4 40 66.4 33 68 28.4Z','#cfccc5',1.1)+P(cachos([[35,24],[40,17],[49,14],[58,15],[65,22]],5.6)+'C58 20.4 44 20.4 35 24Z','#f1eee8',1.1)+P('M41 18.6q4 -2.6 8 -2.4','none',1.2,'#c7c3bb')+P('M70 40L82 31L83.4 33L71 42.4Z','#e8a93a',.9)+P('M82 31L83.4 33L86 30Z','#efd9b0',.8),
      pintaRosto:P('M48.2 57.6C44 55.6 39 57.6 37.4 63.4C41 62.6 45 63 48.4 62.2C52 63 56 62.6 59.6 63C58 57.6 53 55.6 48.2 57.6Z','#f1eee8',1),
      corpo:function(p){ return roupa('macacao',a.calca,a.camisa,p)+P('M42 96.4h16v5h-16z','#365679',.9)+P('M46 93.6V101M49 94.6V101','none',1.6,'#c9a24a'); },
      extra:[39.8,56.8].map(function(x){ return '<rect x="'+(x-6.4)+'" y="48.6" width="12.8" height="8" rx="3.4" fill="#dff0f266" stroke="#6b4a2a" stroke-width="1.6"/>'; }).join('')+P('M46.2 51.4Q48.4 49.6 50.4 51.4M33.6 51.4L30.4 45M63.2 51.4L69.6 45','none',1.5,'#6b4a2a'),
      bocaArte:function(k,o){ var x=k.fx; return h>0?P('M'+f(x-5.6)+' 63.6Q'+x+' 65 '+f(x+5.6)+' 63.4Q'+f(x+3)+' 68.6 '+x+' 68.6Q'+f(x-3.6)+' 68.6 '+f(x-5.6)+' 63.6Z','#6b2323',1)+P('M'+f(x-4)+' 64.4h8l-1 1.6h-6z','#fbf6ea'):h<0?P('M'+f(x-4)+' 66.8Q'+x+' 64.4 '+f(x+4)+' 66.6','none',1.5,o.traco):P('M'+f(x-4.6)+' 65Q'+x+' 67.4 '+f(x+4.6)+' 64.8','none',1.5,o.traco); }}; },
   leiloeiro:function(h,a){ return {geo:{w:18.2,j:13.4,ch:7,B:72},pele:a.pele,fundo:'#23324f',corCab:a.cabelo.cor,cab:a.cabelo.estilo,esp:2.8,ergueE:1.8,ergueD:1.8,abre:1.14,nl:4,ny:54.6,humor:h,labio:'#9c5245',
      fundoArte:'<path d="M50 -6L-6 100H106Z" fill="#fbe7a6" opacity=".22"/><path d="M50 -6L16 100H84Z" fill="#fbe7a6" opacity=".25"/>',
      corpo:function(p){ return roupa('terno',a.camisa,a.cor2,p)+P('M24 90.6l5 -2.4l1.4 4.4l-5 1.4z','#d0392f',.9); },
      bocaArte:function(k,o){ var x=k.fx-1.4; return h<0?P('M'+f(x-5)+' 64Q'+x+' 61 '+f(x+6)+' 63.6','none',1.6,o.traco):P('M'+f(x-6.4)+' 60.4Q'+x+' 58.6 '+f(x+7)+' 60Q'+f(x+6)+' 69.4 '+x+' 69.6Q'+f(x-6)+' 69.4 '+f(x-6.4)+' 60.4Z','#5b1a1c',1.2,o.traco)+P('M'+f(x-5)+' 60.8Q'+x+' 59.4 '+f(x+5.8)+' 60.4L'+f(x+5)+' 62.8H'+f(x-4.4)+'Z','#fbf6ea')+P('M'+f(x-3.6)+' 67.4Q'+x+' 64.6 '+f(x+4)+' 67.2Q'+x+' 70 '+f(x-3.6)+' 67.4Z','#c9564e'); },
      porCima:P('M60.4 78.6L66 74.6L82 96L79 101H74Z','#33363d',1.3)+P('M62.4 79.6L65 78L77 95','none',1.4,'#7a808a')+P('M56 74.6C52.4 69.4 55 63.6 60 62.4C65 61.2 69.6 65 69 70.6L66 75.6L60.6 79.4Z','#9aa1a9',1.3)+P('M57 68L67.4 67M56.8 71.6L68.4 70.6M58.6 75L67 73.8M59.6 63L64.6 77M63.8 62.6L67 74','none',.8,'#5b626b')+P('M66 101C64 94 68 88.6 73 87L80 85.6C85 85.6 88 90 87.4 95L89 101Z',a.pele,1.3)+P('M69.4 90.6L79 88M69 94.6L80.6 91.6M69.6 98.6L80 95.8','none',1.1,'#5a3018')+P('M78 101C76 98 88 96 92 97L94 101Z','#f3f0e8',1)}; }
  };

  /* ---------- aparência: a ficha da pessoa, sem desenho nenhum ----------
     {sexo:'m'|'f', idade:'jovem'|'adulto'|'idoso', pele:'#hex', cabelo:{estilo,cor},
      barba:null|'rala'|'cheia'|'bigode'|'cavanhaque', oculos:null|'quadrado'|'redondo'|'gatinho', bone:null|'#hex',
      camisa:'#hex', calca:'#hex' (com macacao:true, calca é a cor do macacão e camisa a de baixo), macacao, avental, altura, corpo}
     Estilos de cabelo: careca calvo raspado curto topete penteado crespo cacheado dread medio | curtinho chanel liso ondulado cachos black rabo coque tranca
     Extras que o boneco pode usar ou ignorar: semente (traços finos), id, tipo, crianca, roupa (feitio da gola), cor2 (gravata ou gola), colete, bandana, brinco, corOculos. */
  var FICHA={
   toninho:{sexo:'m',idade:'adulto',pele:'#cd9063',cabelo:{estilo:'penteado',cor:'#1b1514'},barba:'bigode',camisa:'#a3283a',calca:'#d8cdb4',altura:1.74,corpo:1.12,roupa:'camisa',corrente:'#f2c84b'},
   celia:{sexo:'f',idade:'adulto',pele:'#ecc4a2',cabelo:{estilo:'coque',cor:'#3a2a27'},oculos:'gatinho',corOculos:'#17161b',camisa:'#262f4a',calca:'#262f4a',altura:1.68,corpo:.9,roupa:'terno',cor2:'#f2eee6',brinco:'perola'},
   khoury:{sexo:'m',idade:'adulto',pele:'#ddab7e',cabelo:{estilo:'topete',cor:'#17130f'},barba:'cheia',camisa:'#c79a5b',calca:'#1b1c22',altura:1.82,corpo:1,roupa:'terno',cor2:'#1b1c22'},
   otavio:{sexo:'m',idade:'idoso',pele:'#f0cbb0',cabelo:{estilo:'curto',cor:'#b3b3b1'},camisa:'#f3f0e8',calca:'#5a4636',altura:1.8,corpo:.94,roupa:'colete',colete:'#7a4a2c',cor2:'#7a1f2b'},
   jaque:{sexo:'f',idade:'jovem',pele:'#a1653f',cabelo:{estilo:'coque',cor:'#231714'},camisa:'#ece6d8',calca:'#4a6276',macacao:true,altura:1.66,corpo:.95,roupa:'macacao',bandana:'#d63a3a',brinco:'argola'},
   ademir:{sexo:'m',idade:'adulto',pele:'#c07c50',cabelo:{estilo:'curto',cor:'#4a3527'},barba:'rala',bone:'#4f6f8f',camisa:'#6d7650',calca:'#4b4a45',altura:1.7,corpo:.9,roupa:'camisa'},
   nelson:{sexo:'m',idade:'idoso',pele:'#bd8258',cabelo:{estilo:'calvo',cor:'#e9e6df'},barba:'bigode',oculos:'quadrado',corOculos:'#6b4a2a',camisa:'#efe9db',calca:'#3f618a',macacao:true,altura:1.67,corpo:1.02,roupa:'macacao'},
   leiloeiro:{sexo:'m',idade:'adulto',pele:'#b2774d',cabelo:{estilo:'curto',cor:'#17120f'},camisa:'#20222b',calca:'#20222b',altura:1.78,corpo:1.05,roupa:'terno',cor2:'#d0392f'}
  };
  var PADRAO={sexo:'m',idade:'adulto',pele:'#c98e62',cabelo:{estilo:'curto',cor:'#33221a'},barba:null,oculos:null,bone:null,camisa:'#4f7d94',calca:'#39465c',macacao:false,avental:false,altura:1.72,corpo:1,semente:1};
  /* fecha uma ficha incompleta: o que faltar vem da base; true em boné, óculos ou barba vira um valor de verdade */
  function completa(ap,base){ var a={},k; base=base||PADRAO; for(k in PADRAO) a[k]=PADRAO[k]; for(k in base) if(base[k]!==undefined) a[k]=base[k]; for(k in ap) if(ap[k]!==undefined) a[k]=ap[k];
    var c=ap.cabelo||{}, b=base.cabelo||PADRAO.cabelo; if(typeof c==='string') c={estilo:c}; a.cabelo={estilo:c.estilo||b.estilo,cor:c.cor||b.cor};
    if(a.bone===true) a.bone='#2f3a4a'; if(a.oculos===true) a.oculos='quadrado'; if(a.barba===true) a.barba='cheia'; ['bone','oculos','barba'].forEach(function(x){ a[x]=a[x]||null; });
    a.macacao=!!a.macacao; a.avental=!!a.avental; a.altura=Math.min(1.88,Math.max(1.55,+a.altura||1.72)); a.corpo=Math.min(1.2,Math.max(.85,+a.corpo||1));
    if(a.macacao) a.roupa='macacao'; else if(a.avental) a.roupa='avental'; else if(!a.roupa||a.roupa==='macacao'||a.roupa==='avental') a.roupa='camiseta';
    return a; }

  function fila(semente,sal){ var r=_rng(Math.imul(semente|0,1597334677)+sal), n=function(){ return r(); }; n(); n.de=function(L){ return L[Math.floor(n()*L.length)]; }; n.pes=function(L){ var t=0,i; for(i=0;i<L.length;i++) t+=L[i][1]; var x=n()*t; for(i=0;i<L.length;i++){ x-=L[i][1]; if(x<0) return L[i][0]; } return L[0][0]; }; return n; }

  function sorteia(q){ var sem=q.semente, i; if(sem==null){ sem=1; var t=String(q.id||''); for(i=0;i<t.length;i++) sem=(sem*31+t.charCodeAt(i))|0; }
    var n=fila(sem,17), de=n.de, pes=n.pes, tipo=q.tipo||'cliente', cr=tipo==='crianca';
    var sx=n()<.5?'m':'f', id=pes([['jovem',3],['adulto',5],['idoso',2]]); if(q.sexo==='m'||q.sexo==='f') sx=q.sexo; if(q.idade) id=q.idade; if(cr) id='jovem'; if(tipo==='padre'){ sx='m'; if(id==='jovem') id='adulto'; }
    var pele=pes(PELE), ip=PELE.findIndex(function(p){ return p[0]===pele; }), esc=ip>=5, claro=ip<=1, H=sx==='m';
    var cor=pes(claro?[['#201815',3],['#3a261c',4],['#5d3c25',4],['#8a6038',2],['#c59a58',1.4],['#8d4224',.8]]:esc?[['#17120f',7],['#2a1c15',3]]:[['#1b1512',5],['#33221a',4],['#54351f',2],['#a87842',H?.1:.8]]), tinge=n(), bran=pes([['#8d8b88',3],['#c4c1bb',4],['#e6e3dc',3],['',H?.6:1.6]]);
    if(id==='idoso') cor=bran||cor; else if(id==='adulto'&&tinge<.14) cor=mx(cor,'#8d8b88',.55);
    var est; if(H) est=pes(esc?[['raspado',4],['crespo',5],['careca',id==='jovem'?.4:1.6],['dread',id==='idoso'?0:1.3],['calvo',id==='idoso'?3:.4]]:ip>=2?[['curto',3],['raspado',2.6],['crespo',1.6],['cacheado',2.4],['topete',id==='jovem'?2:1],['penteado',id==='jovem'?.3:1.4],['calvo',id==='idoso'?4:id==='adulto'?1.3:0],['medio',.6],['careca',id==='jovem'?0:.8]]:[['curto',4],['topete',2],['raspado',1.2],['cacheado',1],['penteado',id==='jovem'?.3:1.4],['calvo',id==='idoso'?4:id==='adulto'?1.5:0],['medio',.9],['careca',id==='jovem'?0:.7]]);
    else est=pes(id==='idoso'?(esc?[['curtinho',2],['black',2],['coque',3],['cachos',1.5]]:[['curtinho',4],['chanel',3],['coque',2.4],['ondulado',1.4]]):esc?[['black',3.4],['cachos',3],['tranca',3],['coque',2],['liso',.8],['rabo',1]]:ip>=2?[['cachos',3.2],['liso',2.6],['ondulado',2.6],['rabo',2],['coque',1.2],['chanel',1.2],['black',.7]]:[['liso',3],['ondulado',3],['chanel',1.8],['rabo',2],['coque',1],['curtinho',.8],['cachos',.9]]);
    if(cr) est=H?(esc?'crespo':ip>2?'cacheado':'curto'):(esc?'black':ip>2?'cachos':'rabo');
    var barba=pes(id==='jovem'?[['',6],['rala',3],['cavanhaque',1],['bigode',.8],['cheia',1]]:[['',4],['rala',3],['cheia',3],['bigode',id==='idoso'?2.6:1.2],['cavanhaque',1.2]])||null; if(!H||cr) barba=null;
    var usa=n()<(id==='idoso'?.55:cr?.12:.24), oc=de(['quadrado','redondo','quadrado',H?'quadrado':'gatinho']), coc=de(['#26211f','#26211f','#6b4324','#7d2a35','#3b4b63']);
    var ofi={mecanico:1,mec:1,fun:1,pin:1,func:1,funileiro:1,pintor:1,eletricista:1}[tipo], tap=tipo==='tap'||tipo==='tapeceiro', c1=de(['#4f7d94','#b9563f','#6d8a58','#d8a23f','#7a5c86','#c9c2b2','#39465c','#b7738a','#3f7d73','#8c4a3a']), c3=de(['#f0ebdf','#2c3038','#d9c08a']), lisa=n()<.5;
    var a={sexo:sx,idade:id,pele:pele,cabelo:{estilo:est,cor:cor},barba:barba,oculos:usa?oc:null,corOculos:coc,bone:null,camisa:c1,calca:de(['#39465c','#4b5b73','#2c3038','#6b5a45','#8a7a5e','#55606b']),semente:sem,tipo:tipo};
    var m=de(['#3f5f86','#55606b','#4d6a5a','#7a4b35']), mc=de(['#ece6d8','#cfd3d4','#d9b25a','#8c949c']), tr=de(['#2c3140','#4a4440']), gr=de(['#7a2230','#2f5b86']), vd=de(['#39465c','#7d2f35','#2f6b62']);
    var rH=pes([['camiseta',4],['polo',3],['camisa',3],['xadrez',2],['moletom',id==='jovem'?3:0],['regata',id==='jovem'?1:.4]]), rF=pes([['camiseta',3],['decote',5],['camisa',2.4],['regata',id==='idoso'?.2:1.4],['moletom',id==='jovem'?2:0]]);
    if(ofi){ a.macacao=true; a.calca=m; a.camisa=mc; }
    else if(tap){ a.avental=true; a.cor2='#8a6a48'; }
    else if(tipo==='fiscal'){ a.roupa='colet_fiscal'; a.camisa='#4c6a80'; a.cor2='#e8e2d2'; } else if(tipo==='policial'){ a.roupa='farda'; a.camisa='#5d6b78'; a.calca='#3e4a55'; }
    else if(tipo==='padre'){ a.roupa='padre'; a.camisa=a.calca='#23242a'; } else if(tipo==='gerente_banco'){ a.roupa=H?'gravata':'terno'; a.camisa=H?'#dfe7ee':'#3b4b63'; a.cor2=H?'#2f5b86':'#b9563f'; a.calca='#39465c'; }
    else if(tipo==='advogado'){ a.roupa='terno'; a.camisa=a.calca=tr; a.cor2=gr; } else if(tipo==='ven'||tipo==='vendedor'){ a.roupa='polo'; a.camisa=vd; a.cor2='#f0ebdf'; }
    else { a.roupa=H?rH:rF; if(!lisa) a.cor2=c3; }
    var bn=n(), cb=de(['#2f3a4a','#b1442f','#5c6b45','#d9d2c2','#2c5f7a']); if(tipo==='policial') a.bone='#3e4a55'; else if(H&&!cr&&!{gerente_banco:1,advogado:1,padre:1,fiscal:1}[tipo]&&bn<(ofi?.4:.17)) a.bone=cb;
    var br=n(), qb=de(['argola','ouro','perola']); if(!H&&!cr&&br<.62) a.brinco=qb; if(cr) a.crianca=true;
    a.altura=Math.round(100*(cr?1.55:H?1.63+(n()+n())/2*.25-(id==='idoso'?.03:0):1.55+(n()+n())/2*.2))/100; a.corpo=Math.round(100*(.86+(n()+n())/2*.32+(id==='jovem'?-.03:.02)))/100;
    return completa(a); }

  function aparencia(q){ q=q||{}; if(q.ap) return completa(q.ap,FICHA[q.ap.id]); if(FICHA[q.id]) return completa({id:q.id},FICHA[q.id]); return sorteia(q); }

  /* ---------- da ficha para os traços do rosto ---------- */
  function tracos(a,h){ var n=fila(a.semente,911), de=n.de, H=a.sexo!=='f', id=a.idade, cr=!!a.crianca, k=a.corpo-1, lum=_hex(a.pele), claro=lum[0]+lum[1]+lum[2]>560, esc=lum[0]+lum[1]+lum[2]<300, cor=a.cabelo.cor, est=a.cabelo.estilo;
    var g=H?{w:17.6+n()*2.2+k*5,j:12.2+n()*2.8+k*9,ch:5.8+n()*2.4+k*5,B:69.6+n()*2.4}:{w:17+n()*1.8+k*5,j:10.2+n()*2+k*9,ch:4.8+n()*1.8+k*5,B:67.8+n()*2.2}; if(cr) g={w:18.6,j:12,ch:6.6,B:66.6};
    var u={geo:g,pele:a.pele,corCab:cor,cab:est,humor:h,fundo:de(FUNDO),barba:a.barba,corBarba:cor,oculos:a.oculos,corOculos:a.corOculos,rugas:id==='idoso',nl:(esc?4.4:claro?3.2:3.9)+(n()-.5)*.8,ny:53.8+n()*1.8,abre:(H?.92:1.08)+(n()-.5)*.2,tam:cr?1.14:1,
      esp:H?2.2+n()*1.3:1.5+n()*.7,cilio:H?1.5:2,le:(esc?1.5:.8)+(H?-.3:.4),bw:5.6+n()*1.2,menor:cr,brinco:a.brinco};
    var ol=n(), oa=de(['#5f7f8c','#5c7a4a','#6d5a34']), ob=de(['#3a2416','#2a180e','#4d3019']); u.iris=claro&&ol<.32?oa:ob; u.sardas=claro&&n()<.22;
    var lb=de(['#b8323f','#a8434a','#c4574f']); u.labio=H||cr?mx(a.pele,'#a03c38',esc?.28:.32):mx(a.pele,lb,id==='idoso'?.4:.62);
    var lc=_hex(cor), lcs=lc[0]+lc[1]+lc[2]; u.corSobr=lcs>480?(id==='idoso'?mx(cor,'#55504c',.25):'#6e4a2a'):mx(cor,'#120d0c',.25);
    var gg=geo(g);
    if(a.bone){ u.chapeu=bone(gg,a.bone); if(est!=='careca'){ var longo={liso:1,ondulado:1,cachos:1,rabo:1,tranca:1,dread:1,medio:1,chanel:1}[est]; u.cabAtras=longo?cabelo(est,gg,cor)[0]:'';
        u.cabFrente=[-1,1].map(function(s){ var x=gg.cx+s*gg.w; return P('M'+f(x+s*1.2)+' 48C'+f(x+s*2.4)+' 41 '+f(x+s*1.6)+' 35 '+f(x)+' 30H'+f(x-s*4)+'C'+f(x-s*3)+' 37 '+f(x-s*2)+' 42 '+f(x-s*1.4)+' 45Z',cor,1.1); }).join(''); } }
    else if(a.bandana) u.extra=P('M'+f(gg.cx-gg.w-1)+' 34C'+f(gg.cx-gg.w)+' 21 40 13.6 50.4 13.6C61 13.6 '+f(gg.cx+gg.w)+' 21 '+f(gg.cx+gg.w+1)+' 34C62 25.6 38 25.6 '+f(gg.cx-gg.w-1)+' 34Z',a.bandana,1.3);
    var ofi=a.macacao, tipo=a.tipo;
    u.corpo=function(p){ return roupa(a.roupa,ofi?a.calca:a.camisa,ofi?a.camisa:a.avental?(a.cor2||'#8a6a48'):a.cor2,p)+(ofi?'<g fill="#1f1c1a" opacity=".35"><ellipse cx="42" cy="97.4" rx="3.6" ry="1.8"/><ellipse cx="58" cy="99" rx="2.4" ry="1.4"/></g>':'')+(tipo==='fiscal'?P('M40 88h7v9h-7z','#fbf8f0',.9)+P('M41.6 90h3.6v3h-3.6z','#8fa6b4'):''); };
    if(ofi&&n()<.5) u.pintaRosto='<path d="M58 50.6q3.4 -1.2 5 .8q-1 2.4 -4.4 1.8q-1.6 -1 -.6 -2.6z" fill="#2b2523" opacity=".55"/>';
    if(tipo==='influencer') u.porCima='<g transform="translate(0 3.6)">'+P('M27 46C24 20 36 7 50 7C64 7 76 20 73 46','none',3.6,LN)+P('M27 46C24 20 36 7 50 7C64 7 76 20 73 46','none',2,'#ef7f9a')+P('M24.6 41h6v13h-6zM69.4 41h6v13h-6z','#ef7f9a',1.2)+'</g>';
    if(tipo==='jornalista') u.porCima=P('M70 101L75 84L81 86L77.6 101Z','#2c3038',1.2)+C(79.4,80,6.4,'#8e959c',1.3)+P('M74 78.6L85 81.4M76.6 74.8L82.6 85.6','none',.8,'#4d5458');
    return u; }

  return {aparencia:aparencia, tracos:function(a){ return FIXO[a.id]?FIXO[a.id](0,a):tracos(a,0); }, rosto:function(q){ q=q||{}; var h=q.humor>0?1:q.humor<0?-1:0, a=aparencia(q); return monta(FIXO[a.id]?FIXO[a.id](h,a):tracos(a,h)); }};
})();
/* aparencia(q): ficha da pessoa, usada pelo rosto e pelo boneco. rosto(q): o desenho. Os dois aceitam q.ap, uma ficha pronta (mesmo incompleta). */
function aparencia(q){ return _gente.aparencia(q); }
function rosto(q){ return _gente.rosto(q); }
if(typeof module!=='undefined') module.exports={rosto:rosto,aparencia:aparencia};
