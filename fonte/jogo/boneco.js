/* Gente em 3D. boneco3D(q) devolve um Group com os pés em y=0 e a frente para +Z, na altura real da pessoa.
   A cara, o cabelo e a roupa saem de aparencia(q), em gente.js: a mesma ficha do rosto 2D.
   Uma SkinnedMesh por pessoa, com cor de vértice e um material só para todo mundo. Objeto na mão é mais uma malha.
   g.userData.anima(nome,t,vel): chamar a cada quadro. t em segundos, vel em m/s. O pé apoiado anda para trás na velocidade do corpo, então não patina.
   nomes: parado andar correr falar mexer abaixar pintar placa sentar comemora bravo celular. g.userData.solta(): chamar ao tirar a pessoa do mundo. */
var boneco3D=(function(){
  var PI=Math.PI, sin=Math.sin, cos=Math.cos, abs=Math.abs, max=Math.max, min=Math.min;
  var lim=function(v,a,b){ return v<a?a:v>b?b:v; }, mixa=function(a,b,p){ return a+(b-a)*p; }, suave=function(p){ p=lim(p,0,1); return p*p*(3-2*p); };
  /* ossos */
  var QUA=0,TRO=1,PEI=2,CAB=3,BRE=4,ANE=5,MAE=6,BRD=7,AND=8,MAD=9,COE=10,CAE=11,PEE=12,COD=13,CAD=14,PED=15,OLH=16,BOC=17,SOE=18,SOD=19,CLO=20,QUE=21,GLE=22,GLD=23,DEE=24,DED=25;
  var PAI=[-1,0,1,2,2,4,5,2,7,8,0,10,11,0,13,14,3,3,3,3,3,3,3,3,6,9], L1=.415, L2=.395, XQ=.092;
  var _cor={}; function lin(h){ if(_cor[h]) return _cor[h]; var c=new T.Color(h); return _cor[h]=[c.r,c.g,c.b]; }
  function esc(h,p){ return mistura(h,'#000000',p); } function cla(h,p){ return mistura(h,'#ffffff',p); }
  function corpoCor(h){ var c=_hex(h), l=(c[0]*.3+c[1]*.59+c[2]*.11)/255; return l<.3?mistura(h,'#74727c',(.3-l)*1.15):h; }
  function pl(x,L){ if(x<=L[0][0]) return L[0][1]; for(var i=1;i<L.length;i++) if(x<=L[i][0]) return mixa(L[i-1][1],L[i][1],(x-L[i-1][0])/(L[i][0]-L[i-1][0])); return L[L.length-1][1]; }

  /* ---------- montagem da malha ---------- */
  function Obra(fi){ this.P=[]; this.N=[]; this.C=[]; this.X=[]; this.W=[]; this.I=[]; if(fi){ this.A=[]; this.tp=0; this.at=this.pad=[0,9,0]; } }
  Obra.prototype={
    v:function(p,n,cor,w,k){ var c=typeof cor==='string'?lin(cor):cor; if(this.A){ var q=this.at; this.A.push(this.tp,q[0],q[1],q[2]); } k=k==null?1:k; this.P.push(p[0],p[1],p[2]); this.N.push(n[0],n[1],n[2]); this.C.push(c[0]*k,c[1]*k,c[2]*k); w=typeof w==='number'?[w,1,0,0]:w; this.X.push(w[0],w[2],0,0); this.W.push(w[1],w[3],0,0); return this.P.length/3-1; },
    /* grade de pontos G[i][j]; volta fecha j; o.cor(i,j) opcional por face; o.tira(i,j) para pular face */
    grade:function(G,o){ var m=G.length, n=G[0].length, volta=o.volta!==false, nj=volta?n:n-1, s=o.vira?-1:1, self=this, i, j, A=[], sub=function(a,b){ return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]; }, vet=function(a,b){ return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]; };
      for(i=0;i<m;i++){ A.push([]); for(j=0;j<n;j++) A[i].push([0,0,0]); }
      var soma=function(a,b){ a[0]+=b[0]; a[1]+=b[1]; a[2]+=b[2]; };
      for(i=0;i<m-1;i++) for(j=0;j<nj;j++){ var k=(j+1)%n, a=G[i][j], b=G[i][k], c=G[i+1][k], d=G[i+1][j], N=vet(sub(c,a),sub(d,b)); N=[N[0]*s,N[1]*s,N[2]*s]; soma(A[i][j],N); soma(A[i][k],N); soma(A[i+1][k],N); soma(A[i+1][j],N); }
      var pontaN=function(p,l){ var c=[0,0,0]; for(var j=0;j<n;j++) soma(c,A[l][j]); for(j=0;j<n;j++) A[l][j]=c.slice(); };
      if(o.poloCima) pontaN(0,m-1); if(o.poloBaixo) pontaN(0,0);
      for(i=0;i<m;i++) for(j=0;j<n;j++){ var q=A[i][j], l=Math.hypot(q[0],q[1],q[2])||1; A[i][j]=[q[0]/l,q[1]/l,q[2]/l]; if(o.nor) A[i][j]=o.nor(i,j,A[i][j]); }
      var w=function(i,j){ var r=o.peso; return typeof r==='function'?r(i,j,G[i][j]):r; }, sk=function(i){ return o.luz?o.luz[i]:1; }, cf=typeof o.cor==='function', cc=Array.isArray(o.cor)&&typeof o.cor[0]!=='number', V=null; if(self.A) self.at=self.pad;
      if(!cf){ V=[]; for(i=0;i<m;i++){ V.push([]); for(j=0;j<n;j++) V[i].push(-1); } }
      var pega=function(i,j,fi,fj){ if(o.at) self.at=o.at(i,j,G[i][j]); if(o.corV){ if(V[i][j]<0) V[i][j]=self.v(G[i][j],A[i][j],o.corV(i,j,G[i][j]),w(i,j),sk(i)); return V[i][j]; } if(cf) return self.v(G[i][j],A[i][j],o.cor(fi,fj),w(i,j),sk(i)); if(V[i][j]<0) V[i][j]=self.v(G[i][j],A[i][j],cc?o.cor[i]:o.cor,w(i,j),sk(i)); return V[i][j]; };
      var perto=function(a,b){ return abs(a[0]-b[0])+abs(a[1]-b[1])+abs(a[2]-b[2])<1e-5; };
      for(i=0;i<m-1;i++) for(j=0;j<nj;j++){ if(o.tira&&o.tira(i,j)) continue; k=(j+1)%n; var ab=perto(G[i][j],G[i][k]), cd=perto(G[i+1][j],G[i+1][k]); if((ab&&cd)||(perto(G[i][j],G[i+1][j])&&perto(G[i][k],G[i+1][k]))) continue;
        a=pega(i,j,i,j); b=pega(i,k,i,j); c=pega(i+1,k,i,j); d=pega(i+1,j,i,j); if(!ab&&!perto(G[i][k],G[i+1][k])) s>0?this.I.push(a,b,c):this.I.push(a,c,b); if(!cd&&!perto(G[i][j],G[i+1][j])) s>0?this.I.push(a,c,d):this.I.push(a,d,c); }
      if(this.A) this.at=this.pad; return this; },
    /* pontos no mesmo lugar passam a dividir a mesma normal: a emenda some */
    solda:function(ini){ var m={}, P=this.P, N=this.N, i; for(i=ini;i<P.length;i+=3){ var k=Math.round(P[i]*2e4)+','+Math.round(P[i+1]*2e4)+','+Math.round(P[i+2]*2e4); (m[k]||(m[k]=[])).push(i); } for(k in m){ var L=m[k]; if(L.length<2) continue; var x=0,y=0,z=0; L.forEach(function(i){ x+=N[i]; y+=N[i+1]; z+=N[i+2]; }); var l=Math.hypot(x,y,z)||1; L.forEach(function(i){ N[i]=x/l; N[i+1]=y/l; N[i+2]=z/l; }); } return this; },
    /* tubo de anéis. R[i]={p:[x,y,z], w meia largura em x, f frente, b costas, n superelipse, peso, k luz, cor}; eixo 'z' deita o anel */
    tubo:function(R,seg,o){ o=o||{}; var G=R.map(function(r){ var L=[],n=2/(r.n||2),j; for(j=0;j<seg;j++){ var a=(j+(o.meio?.5:0))/seg*2*PI, s=sin(a), c=cos(a), x=r.w*Math.sign(s)*Math.pow(abs(s),n), z=(c>=0?r.f:(r.b==null?r.f:r.b))*Math.sign(c)*Math.pow(abs(c),n); L.push(o.eixo==='z'?[r.p[0]+x,r.p[1]+z,r.p[2]]:[r.p[0]+x,r.p[1],r.p[2]+z]); } return L; });
      var P0=R[0].p, P1=R[R.length-1].p, vira=o.eixo==='z'?P1[2]>P0[2]:P1[1]<P0[1];
      return this.grade(G,{vira:vira,peso:function(i){ return R[i].peso==null?o.peso:R[i].peso; },luz:R.map(function(r){ return r.k==null?1:r.k; }),cor:o.corF||(R.some(function(r){ return r.cor; })?R.map(function(r){ return r.cor||o.cor; }):o.cor),tira:o.tira,poloCima:R[R.length-1].w===0,poloBaixo:R[0].w===0}); },
    /* polígono solto, anti-horário visto de fora */
    leque:function(L,n,cor,w,k){ var i,ix=[]; for(i=0;i<L.length;i++) ix.push(this.v(L[i],Array.isArray(n[0])?n[i]:n,cor,w,k)); for(i=1;i<L.length-1;i++) this.I.push(ix[0],ix[i],ix[i+1]); return this; },
    caixa:function(p,t,cor,w,rx){ var x=t[0]/2,y=t[1]/2,z=t[2]/2,self=this,c=cos(rx||0),s=sin(rx||0); [[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]].forEach(function(f){ var L=[[-1,-1],[1,-1],[1,1],[-1,1]].map(function(q){ var a=[0,1,2].map(function(i){ return (f[0][i]+f[1][i]*q[0]+f[2][i]*q[1])*[x,y,z][i]; }); return [p[0]+a[0],p[1]+a[1]*c-a[2]*s,p[2]+a[1]*s+a[2]*c]; }); self.leque(L,[f[0][0],f[0][1]*c-f[0][2]*s,f[0][1]*s+f[0][2]*c],cor,w); }); return this; },
    /* bolinha de 20 faces, normal lisa */
    bola:function(p,r,cor,w,sx,sy,sz,k,dir){ var self=this, b=this.P.length/3; sx=sx||1; sy=sy||1; sz=sz||1; ICO.forEach(function(q){ var n=[q[0]/sx,q[1]/sy,q[2]/sz], l=Math.hypot(n[0],n[1],n[2]); self.v([p[0]+q[0]*r*sx,p[1]+q[1]*r*sy,p[2]+q[2]*r*sz],[n[0]/l,n[1]/l,n[2]/l],cor,w,(k||1)*(.9+.12*q[1])); }); for(var f=0;f<60;f+=3){ if(dir){ var c=[0,1,2].map(function(e){ return (ICO[ICOF[f]][e]+ICO[ICOF[f+1]][e]+ICO[ICOF[f+2]][e])/3; }); if(c[0]*dir[0]+c[1]*dir[1]+c[2]*dir[2]<-.3) continue; } this.I.push(b+ICOF[f],b+ICOF[f+1],b+ICOF[f+2]); } return this; },
    fecha:function(){ var g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(this.P,3)); g.setAttribute('normal',new T.Float32BufferAttribute(this.N,3)); g.setAttribute('color',new T.Float32BufferAttribute(this.C,3)); g.setAttribute('skinIndex',new T.Uint8BufferAttribute(this.X,4)); g.setAttribute('skinWeight',new T.Float32BufferAttribute(this.W,4)); if(this.A) g.setAttribute('ax',new T.Float32BufferAttribute(this.A,4)); g.setIndex(this.I); g.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),1.5); return g; }
  };
  var ICO=(function(){ var t=(1+Math.sqrt(5))/2,l=Math.hypot(1,t); return [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(function(p){ return p.map(function(v){ return v/l; }); }); })();
  var ICOF=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];

  /* ---------- o corpo de uma ficha ---------- */
  /* quem passa do orçamento de triângulos refaz o corpo com braços e pernas mais simples */
  var _eco=0;
  function molda(a,fi,leve){ var SG=7-_eco;
    var O=new Obra(fi), M=a.sexo!=='f', k=a.corpo-1, gordo=max(0,k), id=a.idade, r=_rng((a.semente||1)*31+7), S=14;
    var pele=a.pele, peleS=mistura(pele,'#6a2a20',.22), cab=corpoCor(a.cabelo.cor), est=a.cabelo.estilo, cam=corpoCor(a.camisa), cal=corpoCor(a.calca), roupa=a.roupa, oss=M?1:.92, lar=1+k*.75;
    var terno=roupa==='terno', social=terno||roupa==='gravata'||roupa==='colete'||roupa==='padre', mac=a.macacao, ave=a.avental;
    /* juntas */
    var OX=(M?.181:.156)*(1+k*.55), OY=1.372; // ombro
    var J=[[0,.93,0],[0,1.0,0],[0,1.2,0],[0,1.47,-.005],[OX,OY,0],[OX,1.125,0],[OX,.885,0],[-OX,OY,0],[-OX,1.125,0],[-OX,.885,0],[XQ,.9,0],[XQ,.9-L1,0],[XQ,.09,0],[-XQ,.9,0],[-XQ,.9-L1,0],[-XQ,.09,0],[0,1.63,.09],[0,1.558,.09],[.036,1.664,.09],[-.036,1.664,.09],[0,1.69,-.1],[0,1.602,-.004],[.0332,1.63,.068],[-.0332,1.63,.068],[OX,.797,0],[-OX,.797,0]];
    /* tronco: meia largura, frente, costas */
    var B=M?[[.862,.162,.108,.118],[.95,.156,.110,.112],[1.04,.151,.108,.100],[1.25,.167,.124,.114],[1.34,.171,.112,.116],[1.395,.164,.085,.1],[1.432,.120,.064,.08],[1.462,.064,.054,.062]]
              :[[.862,.168,.104,.122],[.95,.158,.102,.118],[1.04,.129,.092,.092],[1.24,.143,fi?.110:.130,.098],[1.33,.148,.104,.102],[1.388,.142,.078,.090],[1.43,.098,.058,.072],[1.462,.056,.048,.056]];
    var bar=[.35,.62,.85,.3,.06,0,0,0];
    B=B.map(function(q,i){ var c=q[0]>1.42?1+k*.25:lar; return [q[0],q[1]*c,q[2]*(1+k*.3)+gordo*bar[i]*.5,q[3]*(1+k*.35)]; });
    function pesoT(y){ return y<.97?[QUA,1,0,0]:y<1.09?[QUA,.5,TRO,.5]:y<1.2?[TRO,1,0,0]:y<1.29?[TRO,.4,PEI,.6]:[PEI,1,0,0]; }
    function anelT(y){ return [1,2,3].map(function(c){ return pl(y,B.map(function(q){ return [q[0],q[c]]; })); }); }
    /* ponto na superfície do tronco: x,y e face (1 frente, -1 costas), afastado d */
    function tor(x,y,face,d){ var q=anelT(y), w=q[0], n=2.5, s=Math.pow(min(1,abs(x)/w),n/2), z=(face>0?q[1]:q[2])*Math.pow(max(0,1-s*s),1/n); return [x*(1+(d||0)*4),y,face*(z+(d||0))]; }
    /* remendo de pano sobre o tronco: colunas de x0(y) a x1(y) */
    function pano(ys,xs,face,d,cor,o){ o=o||{}; var G=ys.map(function(y,i){ var X=typeof xs==='function'?xs(y,i):xs; return X.map(function(x){ return tor(x,y,face,d); }); }); return O.grade(G,{volta:false,vira:face<0?true:false,cor:cor,peso:function(i,j,p){ return pesoT(ys[i]); },luz:o.luz}); }

    if(fi) return moldaFina();
    /* calça: quadril e pernas */
    var pw=(M?1:1.02)*(1+k*.55), corQ=mac?cal:cal, bota=mac||a.id==='ademir', bainha=social?.068:.066;
    var qb=B.map(function(q){ return [q[1],q[2],q[3]]; }), dentro=mac?1.02:.955;
    O.tubo([{p:[0,.836,-.004],w:.045,f:.05,b:.06,k:1.1,peso:QUA},{p:[0,.862,-.003],w:qb[0][0]*.72,f:qb[0][1]*.74,b:qb[0][2]*.8,k:1,peso:QUA},{p:[0,.92,0],w:qb[0][0]*dentro*1.0,f:qb[0][1]*dentro,b:qb[0][2]*dentro*1.0,peso:QUA},{p:[0,.985,0],w:qb[1][0]*dentro*.98,f:qb[1][1]*dentro,b:qb[1][2]*dentro,peso:QUA}].slice(0,mac||social||roupa==='farda'?4:3),mac?12:10,{cor:corQ});
    [1,-1].forEach(function(s){ var x=XQ*s, H=s>0?COE:COD, K=H+1, P=H+2, bo=.004;
      O.tubo([{p:[x*.96,.918,-.004],w:.079*pw,f:.099*pw,b:.104*pw,peso:[QUA,.55,H,.45]},{p:[x*.98,.81,-.004],w:.088*pw,f:.096*pw,b:.098*pw,peso:H,k:.98},{p:[x,.535,.004],w:.063*pw,f:.066*pw,b:.062*pw,peso:[H,.85,K,.15]},{p:[x,.485,.004],w:.0605*pw,f:.066*pw,b:.058*pw,peso:[H,.5,K,.5],k:.97},{p:[x,.42,.0],w:.0595*pw,f:.06*pw,b:.064*pw,peso:[H,.1,K,.9]},{p:[x,.085,-.002],w:bainha,f:bainha+.006,b:bainha+.004,peso:K,k:.9}],SG,{cor:cal,meio:s<0}); O.leque([0,1,2,3,4].map(function(j){ var b=j/5*2*PI; return [x+sin(b)*bainha*.97,.0865,-.002+cos(b)*(bainha+.004)*.97]; }).reverse(),[0,-1,0],esc(cal,.5),K);
      sapato(s,x,P); });
    function sapato(s,x,P){ var soc=social, cor=soc?(a.id==='khoury'?'#6b3f22':'#1d1a1b'):bota?'#6b4a2c':TENIS[Math.floor(r1*TENIS.length)], sola=soc?'#120f10':bota?'#2a2320':'#f1eee6', al=soc?.018:.028, ln=soc?.012:0;
      /* sola */
      var L=[],L0=[],n=9,j; for(j=0;j<n;j++){ var t=j/n*2*PI, c=cos(t), q=sin(t), z=.052+(c>=0?.128+ln:.122)*Math.sign(c)*Math.pow(abs(c),.8), lx=(.047+.006*c)*Math.sign(q)*Math.pow(abs(q),.75); L.push([x+lx+s*.004*max(0,c),al,min(z,.166+ln)]); L0.push([x+lx*1.05+s*.004*max(0,c),.001,z]); }
      O.grade([L0,L],{cor:sola,peso:P,luz:[.8,1]}); O.leque(L0.slice().reverse(),[0,-1,-.2],esc(sola,.35),P);
      /* cabedal */
      var h=soc?.9:1, RR=[[-.069,.027,.088*h,0],[-.05,.043,.104*h,0],[.012,.046,.106*h,0],[.062,.048,.082*h,0],[.115+ln*.4,.047,.062*h,0],[.158+ln,.034,.046,0]].map(function(q){ return {p:[x+s*max(0,q[0])*.03,al,q[0]],w:q[1]+.003,f:q[2]-al,b:.002,n:2.3,peso:P}; });
      O.tubo(RR,8,{eixo:'z',cor:cor,tira:function(i,j){ return j===3||j===4; },corF:soc||bota?null:function(i,j){ return i>=3?(i>3?cla(cor,.6):cor):i===0?cla(cor,.6):i===2&&(j===0||j===7)?'#f1eee6':cor; }});
      O.leque(anelS(RR[0],x,s),[0,.1,-1],soc||bota?esc(cor,.15):cla(cor,.6),P);
      O.leque(anelS(RR[5]).reverse(),[0,.35,1],soc||bota?cor:cla(cor,.6),P);
      function anelS(R){ var L=[],n=2/2.3; [6,7,0,1,2].forEach(function(j){ var a=j/8*2*PI,q=sin(a),c=cos(a); L.push([R.p[0]+R.w*Math.sign(q)*Math.pow(abs(q),n),R.p[1]+(c>=0?R.f:.002)*Math.sign(c)*Math.pow(abs(c),n),R.p[2]]); }); return L; } }

    /* camisa, com volume e barra solta */
    var fora=!(terno||social||mac||roupa==='farda'), corT=roupa==='colete'?a.colete||cam:cam, TR=B.map(function(q,i){ var y=q[0], g=1; if(i===0&&!terno||mac&&i<2) return null; if(terno&&i===0) return {p:[0,.835,-.002],w:q[1]*1.17,f:q[2]*1.13,b:q[3]*1.1,n:2.5,peso:QUA,k:.86}; if(i===1&&fora) return {p:[0,.885,0],w:q[1]*1.14,f:q[2]*(ave?1.08:1.2),b:q[3]*1.15,n:2.7,peso:QUA,k:.9}; if(roupa==='moletom') g=1.07; if(terno) g=i<3?1.07:1.045; return {p:[0,y,0],w:q[1]*g,f:q[2]*g,b:q[3]*g,n:2.5,peso:pesoT(y),k:i<3?.95:1}; }).filter(Boolean);
    var regata=roupa==='regata', nu=regata||roupa==='decote'&&r()<.4; if(nu) TR=TR.slice(0,-2);
    var xad=roupa==='xadrez'?esc(cam,.3):null, xad2=xad?cla(cam,.22):null;
    O.tubo(TR,12,{cor:corT,corF:xad?function(i,j){ return i%2?(j%2?xad:cam):(j%2?cam:xad2); }:null});
    function alca(Q,s,xm,h,d,cor){ var A=[],D=[]; Q.forEach(function(q){ if(!q){ A.push([s*xm-h,s>0?1.459:1.445,-.004]); D.push([s*xm+h,s>0?1.445:1.459,-.004]); return; } A.push(tor(q[0]-h,q[1],q[2],d)); D.push(tor(q[0]+h,q[1],q[2],d)); }); O.grade([A,D],{volta:false,vira:true,cor:cor,peso:function(i,j){ return Q[j]?pesoT(Q[j][1]):[PEI,1,0,0]; }}); }
    if(nu) [1,-1].forEach(function(s){ var X=.084*lar*(M?1:.86); alca([[X*s*1.05,1.37,1],[X*s*1.02,1.4,1],[X*s,1.428,1],null,[X*s,1.428,-1],[X*s*1.02,1.4,-1],[X*s*1.05,1.37,-1]],s,X,M?.021:.013,.013,cam); });
    if(nu) O.tubo([{p:[0,B[5][0]-.004,0],w:B[5][1]*.985,f:B[5][2]*.98,b:B[5][3]*.98,n:2.4},{p:[0,1.44,0],w:B[6][1],f:B[6][2],b:B[6][3]},{p:[0,1.466,0],w:.055,f:.05,b:.055}],12,{cor:pele,peso:PEI});
    /* pescoço */
    var pc=M?1:.86; O.tubo([{p:[0,1.425,-.002],w:.062*pc,f:.056*pc,b:.06*pc,peso:PEI},{p:[0,1.475,.0],w:.054*pc,f:.052*pc,b:.055*pc,peso:[PEI,.6,CAB,.4],k:.86},{p:[0,1.545,.004],w:.053*pc,f:.056*pc,b:.058*pc,peso:CAB,k:.74}],SG+1-_eco,{cor:pele});

    /* braços */
    var curta=roupa==='camiseta'||roupa==='polo'||roupa==='decote'||mac||ave||roupa==='farda'||a.id==='toninho', longa=!curta&&!regata, corM=roupa==='colete'?'#f3f0e8':roupa==='colet_fiscal'?(a.cor2||'#e8e2d2'):cam; if(nu) curta=longa=false;
    var bw=oss*(1+k*.5), dobra=longa&&!terno&&(roupa==='camisa'||roupa==='xadrez')&&r()<.7;
    [1,-1].forEach(function(s){ var x=OX*s, U=s>0?BRE:BRD, E=U+1, Mh=U+2;
      var A=[{p:[x,1.24,.001],w:.0435*bw,f:.047*bw,b:.047*bw,peso:U},{p:[x,1.125,0],w:.037*bw,f:.039*bw,b:.041*bw,peso:[U,.5,E,.5],k:.96},{p:[x,1.05,.002],w:.0385*bw,f:.041*bw,b:.039*bw,peso:E},{p:[x,.9,.002],w:.0245*bw,f:.03*bw,b:.029*bw,peso:[E,.7,Mh,.3]}];
      if(nu) A.unshift({p:[x*.86,1.415,0],w:.012,f:.02,b:.02,peso:[PEI,.6,U,.4]},{p:[x*.94,1.405,0],w:.042,f:.046,b:.048,peso:[PEI,.35,U,.65]},{p:[x*.985,1.365,0],w:.052*bw,f:.056*bw,b:.056*bw,peso:U});
      if(!longa) O.tubo(A,SG,{cor:pele});
      if(!nu){ var g=(roupa==='moletom'||terno?1.1:1), m=[{p:[x*.88,1.404,-.004],w:.01,f:.018,b:.02,peso:[PEI,.7,U,.3]},{p:[x*.94,1.392,-.003],w:.041*bw,f:.047*bw,b:.052*bw,peso:[PEI,.4,U,.6]},{p:[x*.985,1.35,0],w:.059*bw*g,f:.063*bw*g,b:.066*bw*g,peso:U},{p:[x,1.29,0],w:.0565*bw*g,f:.061*bw*g,b:.061*bw*g,peso:U}];
        if(!longa) m.push({p:[x*1.012,1.2,0],w:.059*bw,f:.066*bw,b:.066*bw,peso:U,k:.88}); else { m.push({p:[x,1.125,-.001],w:.047*bw*g,f:.051*bw*g,b:.053*bw*g,peso:[U,.5,E,.5],k:.95},{p:[x,1.06,0],w:.046*bw*g,f:.05*bw*g,b:.048*bw*g,peso:[U,.08,E,.92]}); if(!dobra) m.push({p:[x,.93,.001],w:.037*bw*g,f:.042*bw*g,b:.041*bw*g,peso:E},{p:[x,.9,.001],w:.039*bw*g,f:.044*bw*g,b:.043*bw*g,peso:E,k:roupa==='moletom'?.8:.92}); }
        O.tubo(m,SG,{cor:corM,corF:xad?function(i,j){ return i%2?(j%2?xad:cam):(j%2?cam:xad2); }:null});
        if(dobra) O.tubo([{p:[x,1.075,0],w:.05*bw,f:.054*bw,b:.053*bw},{p:[x,1.03,0],w:.049*bw,f:.053*bw,b:.052*bw}],SG,{cor:cla(corM,.14),peso:E}).tubo([{p:[x,1.05,.002],w:.0385*bw,f:.041*bw,b:.039*bw},{p:[x,.9,.002],w:.0245*bw,f:.03*bw,b:.029*bw,peso:[E,.7,Mh,.3]}],SG,{cor:pele,peso:E});
        if(terno||roupa==='gravata'||roupa==='colete') O.tubo([{p:[x,.905,.001],w:.035*bw,f:.04*bw,b:.039*bw},{p:[x,.884,.001],w:.0355*bw,f:.0405*bw,b:.0395*bw}],6,{cor:'#f7f4ec',peso:E}); }
      /* mão: palma, dedos juntos e polegar, palma virada para a coxa */
      var hs=(M?1.08:.98)*(1+k*.2); O.tubo([{p:[x,.905,.002],w:.022*hs,f:.027*hs,b:.026*hs,peso:[E,.4,Mh,.6]},{p:[x,.858,.003],w:.022*hs,f:.041*hs,b:.037*hs},{p:[x-s*.002,.81,.004],w:.0205*hs,f:.042*hs,b:.039*hs},{p:[x-s*.009,.762,.004],w:.0165*hs,f:.037*hs,b:.035*hs,k:.95},{p:[x-s*.014,.745,.004],w:0,f:0,b:0,k:.92}],SG-1,{cor:pele,peso:Mh});
      O.tubo([{p:[x-s*.004,.872,.028],w:.015*hs,f:.018*hs,b:.014*hs},{p:[x-s*.012,.826,.053*hs],w:.0135*hs,f:.0145*hs,b:.013*hs},{p:[x-s*.016,.8,.055*hs],w:0,f:0,b:0}],4,{cor:pele,peso:Mh});
      if(r2<.4&&s>0) O.tubo([{p:[x,.916,.002],w:.028*bw*(longa?1.4:1),f:.034*bw*(longa?1.35:1),b:.033*bw*(longa?1.35:1)},{p:[x,.898,.002],w:.028*bw*(longa?1.4:1),f:.034*bw*(longa?1.35:1),b:.033*bw*(longa?1.35:1)}],SG,{cor:'#23252a',peso:E}); });

    /* ---------- detalhes da roupa ---------- */
    var gx=B[6][1], pg=M?1:.88;
    function golaAnel(cor,alt,lado){ O.tubo([{p:[0,1.44,-.001],w:.083*pg,f:.066*pg,b:.078*pg},{p:[0,1.44+(alt||.034),-.004],w:.07*pg,f:.063*pg,b:.07*pg}],SG+2-_eco,{cor:cor,peso:PEI}); }
    function abas(cor){ [1,-1].forEach(function(s){ var L=[[.004*s,1.432,.074],tor(.034*s,1.375,1,.014),[.074*s,1.436,.05],[.05*s,1.474,.052]]; O.leque(s>0?L:L.reverse(),[s*.3,.5,.8],cor,PEI); }); }
    function vg(y0,wt,d,cor,o){ o=o||{}; var ys=[y0].concat(B.slice(2,6).map(function(q){ return q[0]; }).filter(function(y){ return y>y0+.012; }),[1.41,1.432]), lg=function(y){ return .002+wt*Math.pow(lim((y-y0)/(1.405-y0),0,1),.8); }, G=ys.map(function(y){ var w=lg(y); return o.lap?[tor(o.lap*w,y,1,d),tor(o.lap*(w+o.larg*pl((y-y0)/(1.405-y0),[[0,.12],[.75,1],[1,.75]])),y,1,d)]:[tor(-w,y,1,d),tor(0,y,1,d),tor(w,y,1,d)]; });
      G.push(o.lap?[[o.lap*.05,1.462,.052],[o.lap*.074,1.456,.03]]:[[-.052,1.466,.054],[0,1.452,.072],[.052,1.466,.054]]); return O.grade(G,{volta:false,vira:o.lap<0,cor:cor,peso:PEI}); }
    function gravata(cor){ var w=[.004,.024,.019,.015,.011], ys=[1.125,1.16,1.25,1.33,1.4]; O.grade(ys.map(function(y,i){ return [tor(-w[i],y,1,.021),tor(w[i],y,1,.021)]; }),{volta:false,cor:cor,peso:PEI}); O.leque([tor(.011,1.392,1,.025),[.019,1.436,.076],[-.019,1.436,.076],tor(-.011,1.392,1,.025)],[0,.3,.95],esc(cor,.18),PEI); }
    function vista(cor,y0,y1){ pano([y0,(y0+y1)/2,y1],[-.007,.007],1,.004,cor); }
    if(roupa==='camiseta'){ golaAnel(a.cor2||esc(cam,.22),.022,.72); if(a.cor2&&r()<.55){ var fy=B[3][0]; O.tubo([fy-.035,fy,fy+.03].map(function(y){ var q=anelT(y); return {p:[0,y,0],w:q[0]*1.012,f:q[1]*1.015,b:q[2]*1.015,n:2.5,peso:pesoT(y)}; }),12,{cor:a.cor2}); } }
    if(roupa==='polo'){ golaAnel(a.cor2||cla(cam,.25),.036,.74); abas(a.cor2||cla(cam,.25)); vista(a.cor2||cla(cam,.25),1.3,1.42); }
    if(roupa==='camisa'||roupa==='xadrez'||roupa==='farda'||roupa==='colet_fiscal'||ave){ if(a.id!=='toninho'){ golaAnel(cla(cam,.16),.036,.74); abas(cla(cam,.16)); vista(esc(cam,.18),.96,1.42); } }
    if(roupa==='moletom'){ O.tubo([{p:[0,1.425,-.004],w:.108,f:.076,b:.1},{p:[0,1.485,-.012],w:.092,f:.07,b:.095},{p:[0,1.47,-.006],w:.056,f:.052,b:.058}],10,{cor:esc(cam,.1),peso:PEI}); O.tubo([{p:[0,1.3,-.108],w:.045,f:.01,b:.02},{p:[0,1.35,-.108],w:.095,f:.02,b:.045},{p:[0,1.425,-.09],w:.115,f:.03,b:.062},{p:[0,1.482,-.05],w:.098,f:.02,b:.056}],8,{cor:esc(cam,.08),peso:PEI}); pano([.98,1.1],[-.09,0,.09],1,.012,esc(cam,.12)); [1,-1].forEach(function(s){ pano([1.3,1.42],[s*.03-.004,s*.03+.004],1,.012,'#f0ebdf'); }); }
    if(roupa==='decote'&&!nu) vg(1.3,.045,.005,pele);
    if(social){ var ab=terno?1.045:1, peito=a.id==='khoury'?'#1b1c22':a.id==='celia'?'#cdd3da':'#f6f3ea';
      if(terno){ vg(1.12,.05,.013,peito);
        [1,-1].forEach(function(s){ vg(1.115,.05,.019,cla(cam,.13),{lap:s,larg:.036}); pano([.94,.968],s>0?[.05,.115]:[-.115,-.05],1,.018,esc(cam,.25)); });
        O.tubo([{p:[0,1.43,-.004],w:.1,f:.02,b:B[6][3]*1.12},{p:[0,1.47,-.008],w:.073,f:.02,b:.072}],10,{cor:cla(cam,.1),peso:PEI}); O.leque([tor(.004,.985,-1,.014),tor(-.004,.985,-1,.014),tor(-.007,.845,-1,.016),tor(.007,.845,-1,.016)],[0,0,-1],esc(cam,.5),QUA); }
      if(a.id!=='khoury'&&a.id!=='celia'&&roupa!=='padre'){ golaAnel('#fbf8f0',.036,.74); abas('#fbf8f0'); }
      if(roupa==='padre') O.tubo([{p:[0,1.445,0],w:.078,f:.064,b:.072},{p:[0,1.482,-.002],w:.068,f:.06,b:.068}],10,{corF:function(i,j){ return j===0||j===9?'#fbf8f0':cam; },peso:PEI});
      if((roupa==='gravata'||terno)&&a.id!=='khoury'&&a.id!=='celia'){ var gv=a.cor2||'#9c2b2b'; gravata(gv); }
      if(roupa==='colete'){ vg(1.2,.045,.006,'#f6f3ea'); var gb=a.cor2||'#7a1f2b'; [1,-1].forEach(function(s){ var L=[[0,1.426,.092],[.054*s,1.398,.09],[.056*s,1.452,.084]]; O.leque(s>0?L:L.reverse(),[0,.2,1],gb,PEI); }); vista(esc(corT,.3),.96,1.21); O.tubo([{p:[0,1.0,0],w:anelT(1)[0]*1.02,f:.01,b:anelT(1)[2]*1.03,n:2.5,peso:pesoT(1)},{p:[0,1.025,0],w:anelT(1.02)[0]*1.02,f:.01,b:anelT(1.02)[2]*1.03,n:2.5,peso:pesoT(1)}],12,{cor:esc(corT,.4)}); }
      if(terno||roupa==='gravata') golaAnel; }
    if(a.id==='toninho'){ /* camisa aberta, corrente e estampa */
      vg(1.18,.05,.006,pele); O.tubo([{p:[0,1.425,-.004],w:.104,f:.02,b:B[6][3]*1.12},{p:[0,1.468,-.008],w:.074,f:.02,b:.074}],10,{cor:cla(cam,.12),peso:PEI});
      [1,-1].forEach(function(s){ vg(1.18,.05,.012,cla(cam,.16),{lap:s,larg:.04}); }); vista(esc(cam,.25),.92,1.2);
      var cor=[]; [-1,-.5,0,.5,1].forEach(function(u){ cor.push([.046*u,1.33+.1*u*u]); }); O.grade([cor.map(function(c){ return tor(c[0],c[1]-.007,1,.013); }),cor.map(function(c){ return tor(c[0],c[1]+.007,1,.013); })],{volta:false,cor:'#f2c84b',peso:PEI}); O.leque([tor(-.012,1.29,1,.015),tor(.012,1.29,1,.015),tor(.012,1.325,1,.015),tor(-.012,1.325,1,.015)],[0,.1,1],'#f2c84b',PEI);
      [[.1,1.1,1],[-.09,1.22,1],[.11,1.27,1],[-.11,1.0,1],[-.1,1.3,-1],[.02,1.2,-1],[.1,1.1,-1],[-.06,1.04,-1],[.09,1.32,-1]].forEach(function(q,i){ var x=q[0],y=q[1],h=.022,L=[tor(x-h,y-h*.7,q[2],.006),tor(x+h,y-h*.5,q[2],.006),tor(x+(i%2?h*.4:-h*.3),y+h,q[2],.006)]; O.leque(q[2]>0?L:L.reverse(),[0,0,q[2]],'#f0c65a',pesoT(y)); }); }
    if(mac){ /* jardineira: peito, alças que cruzam atrás, bolsos, pano no bolso */
      var cl=cla(cal,.1), es=esc(cal,.16), bx=.098*lar;
      O.tubo([{p:[0,.93,0],w:B[1][1]*1.06,f:B[1][2]*1.08,b:B[1][3]*1.06,n:2.5,peso:QUA},{p:[0,1.05,0],w:anelT(1.05)[0]*1.055,f:anelT(1.05)[1]*1.07,b:anelT(1.05)[2]*1.07,n:2.5,peso:pesoT(1.05)}],12,{cor:cal});
      pano([1.04,1.14,1.24,1.335],[-bx,-bx*.4,bx*.4,bx],1,.013,cal); pano([1.045,1.13],function(y){ return y<1.1?[-bx*.9,0,bx*.9]:[-bx*.5,0,bx*.5]; },-1,.012,cal); pano([1.17,1.27],[-bx*.55,bx*.55],1,.019,es);
      [1,-1].forEach(function(s){ alca([[bx*.82*s,1.31,1],[bx*.9*s,1.38,1],[bx*.95*s,1.42,1],null,[bx*.92*s,1.42,-1],[bx*.72*s,1.36,-1],[bx*.1*s,1.24,-1],[-bx*.38*s,1.12,-1]],s,bx*.94,.016,.013,es); O.leque([tor(bx*.82*s-.012,1.3,1,.021),tor(bx*.82*s+.012,1.3,1,.021),tor(bx*.82*s+.012,1.325,1,.021),tor(bx*.82*s-.012,1.325,1,.021)],[0,0,1],'#d8c07a',PEI);
        pano([.875,.965],[s*.09-.04,s*.09,s*.09+.04],-1,.009+.05*B[1][3],es); });
      var pn=a.id==='nelson'?'#d9b25a':'#c2452f'; O.leque([tor(-.115,.95,-1,.02),tor(-.065,.95,-1,.024),tor(-.06,.86,-1,.032),tor(-.085,.8,-1,.036),tor(-.118,.84,-1,.026)].reverse().reverse(),[0,.1,-1],pn,QUA); }
    else if(!terno){ /* cinto e bolsos de trás da calça */
      var ck=roupa==='farda'||social||!fora; if(ck) O.tubo([{p:[0,.945,0],w:B[1][1]*1.03,f:B[1][2]*1.04,b:B[1][3]*1.03,n:2.5},{p:[0,.982,0],w:B[1][1]*1.025,f:B[1][2]*1.035,b:B[1][3]*1.025,n:2.5}],12,{cor:'#2b211c',peso:QUA}).leque([tor(-.02,.95,1,.012),tor(.02,.95,1,.012),tor(.02,.978,1,.012),tor(-.02,.978,1,.012)],[0,0,1],'#d8c07a',QUA);
      [1,-1].forEach(function(s){ var x=s*.075, z=-B[0][3]*.985-.004; O.leque([[x+.036,.862,z+.012],[x-.036,.862,z],[x-.034,.812,z+.012],[x,.8,z+.016],[x+.034,.812,z+.026]].map(function(p){ return s>0?p:[2*x-p[0],p[1],p[2]]; })[s>0?'slice':'reverse'](),[0,-.1,-1],esc(cal,.2),QUA); }); }
    if(ave){ var av=a.cor2||'#8a6a48'; pano([1.0,1.1,1.2,1.32],[-.095*lar,-.03,.03,.095*lar],1,.019,av); O.grade([[.66,.155],[.8,.15],[.92,.14],[1.0,.12]].map(function(q){ return [-1,-.4,.4,1].map(function(u){ return [q[1]*lar*u,q[0],(anelT(max(.87,q[0]))[1]+.03+(1-q[0])*.06)*(1-abs(u)*.16)]; }); }),{volta:false,cor:av,peso:function(i,j){ var w=[.8,.62,.3,0][i]*(j===0||j===3?1:.86); return [j<2?COD:COE,w,QUA,1-w]; },luz:[.86,.94,1,1]}); pano([1.02,1.1],[-.05,0,.05],1,.027,esc(av,.2)); O.tubo([{p:[0,1.0,0],w:B[2][1]*1.05,f:.01,b:B[2][3]*1.1,n:2.5,peso:pesoT(1)},{p:[0,1.025,0],w:B[2][1]*1.05,f:.01,b:B[2][3]*1.1,n:2.5,peso:pesoT(1)}],12,{cor:esc(av,.2)}); [1,-1].forEach(function(s){ var L=[tor(0,1.015,-1,.02),tor(.05*s,1.04,-1,.026),tor(.055*s,.985,-1,.026)]; O.leque(s<0?L:L.reverse(),[0,0,-1],av,TRO); L=[tor(.004*s,1.01,-1,.02),tor(.04*s,.9,-1,.02),tor(.018*s,.89,-1,.022)]; O.leque(s<0?L.reverse():L,[0,0,-1],esc(av,.1),QUA); }); }
    if(roupa==='colet_fiscal'){ [1.06,1.2].forEach(function(y){ var u=anelT(y),v=anelT(y+.03); O.tubo([{p:[0,y,0],w:u[0]*1.012,f:u[1]*1.015,b:u[2]*1.015,n:2.5},{p:[0,y+.03,0],w:v[0]*1.012,f:v[1]*1.015,b:v[2]*1.015,n:2.5}],12,{cor:'#f4f1dc',peso:pesoT(y)}); }); O.leque([tor(.04,1.12,1,.02),tor(.09,1.12,1,.02),tor(.09,1.19,1,.02),tor(.04,1.19,1,.02)],[0,0,1],'#fbf8f0',TRO); }
    if(roupa==='farda'){ O.caixa([.15*lar,.93,-.03],[.04,.09,.07],'#23262b',QUA); O.leque([tor(.06,1.27,1,.01),tor(.095,1.27,1,.01),tor(.095,1.31,1,.01),tor(.06,1.31,1,.01)],[0,0,1],'#d9bf66',PEI); }
    if(a.id==='jaque'){ O.tubo([{p:[0,1.44,.004],w:.076,f:.07,b:.07},{p:[0,1.455,.004],w:.076,f:.07,b:.07}],8,{cor:'#8c9094',peso:PEI}).bola([0,1.4,.13],.045,'#8f979c',PEI,1.05,.8,.8,1,[0,.3,1]); [1,-1].forEach(function(s){ O.leque([0,1,2,3,4].map(function(j){ var b=j/5*2*PI; return [.052*s+cos(b)*.023,1.388+sin(b)*.023,.158-.02*cos(b)*s]; }),[s*.4,0,.9],'#d0526a',PEI); }); }
    if(a.id==='celia'){ for(var pe=0;pe<7;pe++){ var pa=(-66+pe*22)*PI/180; O.leque([0,1,2,3,4].map(function(j){ var b=j/5*2*PI; return [sin(pa)*.06+cos(b)*.0105,1.45-cos(pa)*.032+sin(b)*.0105,.03+cos(pa)*.052+.012]; }),[0,.2,1],'#fbf6ea',PEI); } }

    /* ---------- cabeça ---------- */
    var iniCab=O.P.length, HS=M?1.09:1.1;
    var jw=(M?1:.9)*(1+k*.45), cw=(M?1:.97)*(1+k*.18), CY=1.64;
    var HR=[[1.491,.033*jw,.080,.004],[1.512,.056*jw,.097,.030],[1.55,.0735*jw,.1005,.068],[1.59,.0800*cw,.1005,.093],[1.635,.0850*cw,.100,.113],[1.71,.0800*cw,.094,.106],[1.745,.058*cw,.069,.077],[1.763,0,0,0]];
    if(!M) HR=HR.map(function(q){ return [q[0],q[1],q[2]*.985,q[3]*.97]; });
    var NC=2.25;
    function hp(th,y,longo){ var w,f,b; if(longo&&y<1.61){ w=.0855*cw; f=.1; b=pl(y,[[1.25,.15],[1.42,.13],[1.55,.108],[1.61,.105]]); } else { w=pl(y,HR.map(function(q){ return [q[0],q[1]]; })); f=pl(y,HR.map(function(q){ return [q[0],q[2]]; })); b=pl(y,HR.map(function(q){ return [q[0],q[3]]; })); } var s=sin(th),c=cos(th),n=2/NC; return [w*Math.sign(s)*Math.pow(abs(s),n),y,(c>=0?f:b)*Math.sign(c)*Math.pow(abs(c),n)]; }
    function fora3(p,d,horiz){ var v=[p[0],horiz?0:p[1]-CY,p[2]+.004], l=Math.hypot(v[0],v[1],v[2])||1; return [p[0]+v[0]/l*d,p[1]+v[1]/l*d,p[2]+v[2]/l*d]; }
    function nF(p){ var v=[p[0],(p[1]-CY)*.6,p[2]+.02], l=Math.hypot(v[0],v[1],v[2]); return [v[0]/l,v[1]/l,v[2]/l]; }
    function cara(x,y,d){ var w=hp(PI/2,y)[0], s=Math.pow(min(.98,abs(x)/w),NC/2), th=Math.asin(s)*(x<0?-1:1); return fora3(hp(th,y),d||.002); }
    function decal(L,d,cor,osso){ var p=L.map(function(q){ return cara(q[0],q[1],q[2]==null?d:q[2]); }); O.leque(p,p.map(nF),cor,osso==null?CAB:osso); }
    var cheio={curto:1,topete:1,penteado:1,crespo:1,cacheado:1,medio:1,curtinho:1,chanel:1,liso:1,ondulado:1,cachos:1,black:1,rabo:1,coque:1,dread:1,tranca:1,raspado:1}[est]||a.bone;
    O.tubo(HR.map(function(q,i){ return {p:[0,q[0],0],w:q[1],f:q[2],b:q[3],n:NC,k:i<2?.86:i===2?.95:1}; }),S,{cor:pele,peso:CAB,tira:function(i,j){ return cheio&&(i>=6||(i>=4&&j>=4&&j<=10&&est!=='careca'&&est!=='calvo')); }}).leque([3,1,0,13,11].map(function(j){ return hp(j/S*2*PI,1.493); }).reverse().map(function(p){ return p; }),[0,-1,0],peleS,CAB);
    var orelha=!{liso:1,ondulado:1,cachos:1,black:1,chanel:1,medio:1}[est]; if(orelha) [1,-1].forEach(function(s){ O.bola([s*(.0845*cw+.004),1.622,-.004],.031,pele,CAB,.42,1,.62,1,[s,0,0]); });
    /* nariz */
    var nl=(lin(pele)[0]<.25?.0215:lin(pele)[0]<.5?.0185:.0155)*(M?1.06:.92), n0=cara(0,1.638,.002), nt=cara(0,1.6,.026), n1=cara(-nl,1.594,.001), n2=cara(nl,1.594,.001), n3=cara(0,1.588,.002);
    O.leque([n0,n1,nt],[-.72,.1,.68],pele,CAB,1.02).leque([n0,nt,n2],[.72,.1,.68],pele,CAB,.96).leque([n1,n3,nt],[-.3,-.9,.3],peleS,CAB).leque([n3,n2,nt],[.3,-.9,.3],peleS,CAB);
    /* olhos, pálpebra, sobrancelha */
    var ec=M?'#1c1412':'#120d0c', ey=1.629, er=M?.0155:.0165, eh=M?.0092:.0110, cs=id==='idoso'&&M?mistura(cab,'#6b655f',.25):(function(){ var c=_hex(cab); return c[0]+c[1]+c[2]>430&&id!=='idoso'?'#6e4a2a':mistura(cab,'#120d0c',.3); })(); if(a.id==='nelson') cs='#f3f0ea';
    [1,-1].forEach(function(s){ var x=.0345*s, el=function(cx,cy,rx,ry,n,d,cor,osso){ var L=[],j; for(j=0;j<n;j++){ var t=j/n*2*PI+.4; L.push([cx+cos(t)*rx,cy+sin(t)*ry]); } decal(L,d,cor,osso); };
      el(x,ey,er,eh,8,.0022,'#fbf7ef',OLH); el(x-s*.001,ey-.0005,.0096,.0108,7,.0038,'#2a1a12',OLH); O.leque([[x-s*.001-.0055,ey+.006],[x-s*.001-.0005,ey+.0045],[x-s*.001-.002,ey+.0095]].map(function(q){ return cara(q[0],q[1],.0052); }),[0,0,1],'#ffffff',OLH);
      var c0=[x-s*er*1.05,ey+.004],c1=[x,ey+eh*1.02],c2=[x+s*er*1.12,ey+.003], g=M?.0032:.0048, L=[c0,[c1[0],c1[1]],c2,[c2[0]+(M?0:s*.004),c2[1]+g],[c1[0],c1[1]+g],[c0[0],c0[1]+g*.6]]; decal(s>0?L:L.reverse(),.0045,ec,OLH);
      var gb=(M?.0062:.004)*(a.id==='toninho'||a.id==='khoury'||a.id==='nelson'?1.35:1), by=1.6625, b=[[x-s*.0165,by-.001],[x+s*.004,by+.0035],[x+s*.021,by-.003],[x+s*.021,by-.0005],[x+s*.004,by+.0035+gb],[x-s*.0165,by-.001+gb]]; b=b.map(function(q){ return [q[0],q[1],.0055]; }); decal(s>0?b:b.reverse(),0,cs,s>0?SOE:SOD); });
    /* barba */
    var bf=a.barba, bt=0; if(a.id==='toninho') bf='bigode';
    if(bf==='rala'||bf==='cheia'||bf==='cavanhaque'){ var cb=bf==='rala'?mistura(pele,mistura(cab,'#1a1210',.4),.42):cab, de=bf==='rala'?.0022:bf==='cheia'?.009:.007, cav=bf==='cavanhaque'; bt=de;
      var ys=[1.493,1.514,1.55,1.59], tp=function(th){ var g=abs(th)*180/PI; return cav?(g<30?1.575:0):g<30?1.576:g<56?1.57:g<82?1.6:0; }, js=[-3,-2,-1,0,1,2,3], G=ys.concat([1.62]).map(function(y,i){ return js.map(function(j){ var th=j/S*2*PI, t=tp(th), yy=min(y,t||1.514); if(cav&&abs(j)>1) return fora3(hp(Math.sign(j)/S*2*PI*1.1,yy),.001); if(!t) yy=min(y,1.62); return fora3(hp(th,abs(j)===3?min(y,1.63):yy),(abs(j)===3&&!cav)?.0015:de*(i===0?.9:1)); }); });
      O.grade(G,{volta:false,cor:cb,peso:CAB}); if(bf==='cheia') O.leque([3,2,1,0,-1,-2,-3].map(function(j){ return fora3(hp(j/S*2*PI,1.493),.008); }),[0,-1,0],esc(cb,.2),CAB); }
    if(bf==='bigode'||bf==='cavanhaque'){ var gB=a.id==='toninho'?1.5:a.id==='nelson'?1.45:1, bl=.026*gB, u, C0=[],C1=[],C2=[]; for(u=-3;u<=3;u++){ var q=u/3, qx=q*bl, cy=1.5745-abs(q)*abs(q)*.011*gB; C0.push(cara(qx,cy-.0072*gB*(1-abs(q)*.55),.003+bt)); C1.push(cara(qx,cy,.0125*(1-abs(q)*.7)*(gB>1?1.25:1)+.003)); C2.push(cara(qx,cy+.0062*gB*(1-abs(q)*.7),.002+bt)); } O.grade([C0,C1,C2],{volta:false,cor:cab,peso:CAB}); }
    /* boca: uma lua que abre com o osso da boca */
    var by0=1.5545-(bf==='bigode'&&(a.id==='toninho'||a.id==='nelson')?.005:0), lb=M?mistura(pele,'#8a2f2c',.5):mistura(pele,a.id==='celia'?'#a02c39':'#b8323f',.7), db=.003+bt; J[BOC]=[0,by0,.1];
    decal([[-.021,by0+.0035],[-.011,by0-.0068],[0,by0-.0092],[.011,by0-.0068],[.021,by0+.0035],[.009,by0+.0048],[-.009,by0+.0048]],db,lb,BOC); decal([[-.023,by0+.0042],[-.011,by0-.0012],[0,by0-.0028],[.011,by0-.0012],[.023,by0+.0042],[.01,by0+.0016],[-.01,by0+.0016]],db+.002,'#4a1a1a',BOC);
    if(id==='idoso') [1,-1].forEach(function(s){ var L=[[.026*s,1.592],[.038*s,1.566],[.0365*s,1.566],[.0235*s,1.592]]; decal(s>0?L.reverse():L,.0022+bt,mistura(pele,'#6a2a20',.4)); });
    if(a.id==='jaque') decal([[.028,1.606],[.046,1.594],[.064,1.6],[.066,1.614],[.05,1.62],[.034,1.616]].reverse().reverse(),.0025,'#c6cbcc');
    /* óculos */
    if(a.oculos){ var co=a.corOculos||'#26211f', baixo=a.id==='nelson'?-.021:0, go=a.oculos==='redondo'?[.0245,.0225,10]:a.oculos==='gatinho'?[.0275,.0205,8]:[.0265,.019,8];
      [1,-1].forEach(function(s){ var x=.0375*s, zf=cara(.037,ey+baixo,.013)[2], A=[],D=[],j,n=go[2]; for(j=0;j<n;j++){ var t=j/n*2*PI+PI/n, c=cos(t), q=sin(t), e=a.oculos==='quadrado'?.62:1, X=Math.sign(c)*Math.pow(abs(c),e), Y=Math.sign(q)*Math.pow(abs(q),e), gat=a.oculos==='gatinho'&&Y>0&&X*s>0?.009:0, zz=zf-abs(x+X*go[0])*.16+.006; A.push([x+X*(go[0]+.004)+s*gat*.6,ey+baixo+Y*(go[1]+.004)+gat,zz]); D.push([x+X*(go[0]-.002),ey+baixo+Y*(go[1]-.002)+gat*.4,zz]); }
        O.grade([A,D],{cor:co,peso:CAB,vira:false}); var o0=[x+s*go[0],ey+baixo+.006,zf], o1=[s*.104*cw,ey+.004,-.01]; O.leque((s>0?[o0,[o1[0],o1[1]-.004,o1[2]],[o1[0],o1[1]+.004,o1[2]],[o0[0],o0[1]+.008,o0[2]]]:[[o0[0],o0[1]+.008,o0[2]],[o1[0],o1[1]+.004,o1[2]],[o1[0],o1[1]-.004,o1[2]],o0]),[s,0,.2],co,CAB); });
      var zb=cara(0,ey+baixo,.013)[2]+.006; O.leque([[-.013,ey+baixo+.002,zb],[.013,ey+baixo+.002,zb],[.013,ey+baixo+.007,zb],[-.013,ey+baixo+.007,zb]],[0,0,1],co,CAB); }

    /* ---------- cabelo ---------- */
    var bn=a.bone, NIV=[1.55,1.59,1.635,1.71,1.745,1.76], cE=esc(cab,.12);
    /* casca que segue a cabeça. base(g) altura da borda por ângulo em graus (0 frente, 180 nuca); esp(g,y) espessura; teto corta em cima */
    function casca(base,espe,o){ o=o||{}; var cor=o.cor||cab, lon=o.longo||[], N=o.niv||lon.concat(NIV), teto=o.teto||9, cols=[],j; for(j=0;j<S;j++){ var g=j/S*360; if(g>180) g-=360; cols.push(g); }
      var G=[], borda=cols.map(function(g){ var y=base(abs(g),g); return fora3(hp(g*PI/180,y,!!lon.length),-.002,y<1.6); }); G.push(borda); if(lon.length) N=N.filter(function(y){ return y>=lon[0]; });
      N.forEach(function(y,i){ if(y>teto+.001) return; G.push(cols.map(function(g){ if(y>=1.76) g=62; var b=base(abs(g),g), yy=max(b,y), t=teto<9&&typeof o.tetoF==='function'?min(yy,o.tetoF(abs(g))):yy; yy=max(b,t); var h=lon.length&&yy<1.6, p=fora3(hp(g*PI/180,yy,!!lon.length),espe(abs(g),yy,g),h); if(o.desl){ var d=o.desl(abs(g),yy,g); p=[p[0]+d[0],p[1]+d[1],p[2]+d[2]]; } return p; })); });
      if(teto<9) G.push(cols.map(function(g){ var b=base(abs(g),g); return fora3(hp(g*PI/180,max(b,typeof o.tetoF==='function'?o.tetoF(abs(g)):teto)),-.002); }));
      var pw=function(i,j,p){ return o.solto&&p[1]<1.56?[CAB,.55,CLO,.45]:[CAB,1,0,0]; };
      O.grade(G,{cor:cor,peso:pw,tira:cor===bn||cor===a.bandana?null:function(i,j){ var y0=G[i][j][1],y1=G[i+1][j][1]; return bn?y0>1.7:a.bandana?i===G.length-3:false; },poloCima:teto>=9,luz:G.map(function(q,i){ return i===0?.72:o.luz?o.luz(i,G.length):1; })});
      if(lon.length){ /* lado de dentro do cabelo comprido */ var I=G.filter(function(l,i){ return i>0&&i<=lon.length+1; }), a0=3,a1=S-3; O.grade(I.map(function(l){ return l.slice(a0,a1+1); }),{volta:false,vira:true,cor:esc(cab,.35),peso:pw}); } return G; }
    var fr=function(alto,temp,cost,orl,nuca){ return function(g){ return pl(g,[[0,alto],[30,alto],[56,temp],[78,cost],[80,cost],[103,orl],[129,nuca+.012],[155,nuca],[180,nuca]]); }; };
    var BN=fr(1.705,1.69,1.612,1.655,1.545), bnF=function(e){ return function(g,y,s){ return y>1.66?min(.013,e(g,y,s)):e(g,y,s); }; }, sob=function(e){ return bn||a.bandana?bnF(e):e; };
    var gomo=function(s,y){ return ((Math.round((s+360)/360*S)+Math.round(y*22))&1)?.013:-.007; };
    var ruido=function(g,y){ return sin(g*.21+y*90)*.5+sin(g*.13-y*61)*.5; };
    function rolo(g,y,rr,d,c,w,sq){ var p=fora3(hp(g*PI/180,y,y<1.6),d,y<1.6); O.bola(p,rr,c||cab,w==null?CAB:w,1,sq||1,1,1,[sin(g*PI/180),lim((y-CY)*6,-.2,.7),cos(g*PI/180)]); }
    function cordas(n,g0,g1,yT,yB,esp1){ if(_eco>1){ n-=2; esp1*=1.18; } for(var i=0;i<n;i++){ var g=g0+(g1-g0)*i/(n-1), s=g>180?g-360:g, p=fora3(hp(s*PI/180,yT),.007), f=yB+(i%2?.03:0)+(abs(s)<100?.05:0), z=abs(s)<110?.0:-.022; O.tubo([{p:p,w:esp1,f:esp1,peso:CAB},{p:[p[0]*1.05,mixa(yT,f,.5),p[2]*1.05+z*.5],w:esp1*1.05,f:esp1*1.05,peso:[CAB,.5,CLO,.5]},{p:[p[0]*1.02,f,p[2]*1.03+z],w:esp1*.7,f:esp1*.7,peso:[CAB,.2,CLO,.8],k:.85}].reverse(),4,{cor:i%2?cla(cab,.16):cla(cab,.05)}); } }
    var liso=function(e){ return function(g,y){ return e; }; };
    switch(est){
      case 'calvo': casca(function(g){ return pl(g,[[0,1.665],[56,1.665],[77,1.615],[80,1.62],[103,1.655],[129,1.557],[180,1.545]]); },function(g,y){ return g<70?-.004:g<90?.007:y>1.7?.009:.013; },{teto:1.745,tetoF:function(g){ return pl(g,[[56,1.665],[77,1.668],[103,1.705],[129,1.722],[180,1.722]]); }}); if(a.id==='nelson'){ [-.036,0,.036].forEach(function(x,i){ O.bola([x,1.768-abs(x)*.25,.035],.028,cab,CAB,1.1,.62,.9); }); } break;
      case 'raspado': casca(fr(1.7,1.7,1.625,1.655,1.555),liso(.0055),{cor:mistura(cab,pele,.2)}); break;
      case 'curto': casca(BN,sob(function(g,y){ return y>1.7?.022+(g<60?.008:0):g<90?.011:.015; }),{luz:function(i,n){ return i>n-3?1.12:1; }}); break;
      case 'topete': casca(BN,sob(function(g,y){ return y>1.7?.024:g<90?.009:.013; }),{desl:function(g,y){ if(bn) return [0,0,0]; var f=max(0,1-g/75)*lim((y-1.69)/.03,0,1); return [0,f*.042,f*.016+0]; },luz:function(i,n){ return i>n-3?1.14:1; }}); break;
      case 'penteado': casca(fr(1.722,1.7,1.612,1.655,1.53),sob(function(g,y){ return y>1.7?.014:.012+(g>150&&y<1.6?.008:0); }),{luz:function(i,n){ return i>n-3?1.25:1; }}); break;
      case 'crespo': casca(fr(1.7,1.7,1.612,1.655,1.555),sob(function(g,y){ return (y>1.7?.036:y>1.65?.022:.012)+ruido(g,y)*.004; })); break;
      case 'cacheado': casca(BN,sob(function(g,y,s){ return (y>1.7?.044:.024)+gomo(s,y); }),{cor:cE,luz:function(i,n){ return .92+.2*i/n; }}); if(!bn&&!a.bandana) [[-40,1.712],[8,1.72],[46,1.708],[88,1.705],[-86,1.7],[134,1.7],[-138,1.705],[-172,1.625],[112,1.635]].forEach(function(q,i){ rolo(q[0],q[1],.04+(i%3)*.006,.018,i%2?cab:cla(cab,.05)); }), [[.012,1.775,.04],[-.02,1.78,-.035]].forEach(function(p,i){ O.bola(p,.056,i?cab:cla(cab,.05),CAB,1.15,.7,1.1,1,[0,1,0]); }); break;
      case 'curtinho': casca(fr(1.7,1.685,1.61,1.64,1.545),sob(function(g,y,s){ return y>1.7?.03:.02+(y<1.6?-.006:0); }),{desl:function(g,y,s){ return bn?[0,0,0]:[y>1.7&&g<70?.012:0,0,y>1.69&&g<50?.008:0]; },luz:function(i,n){ return i>n-3?1.1:1; }}); break;
      case 'chanel': casca(function(g){ return pl(g,[[0,1.685],[35,1.685],[50,1.64],[58,1.515],[120,1.5],[180,1.5]]); },sob(function(g,y){ return y>1.7?.022:y<1.56?.028:.022; }),{longo:[1.5,1.53],luz:function(i,n){ return i>n-3?1.12:1; }}); break;
      case 'medio': casca(function(g){ return pl(g,[[0,1.7],[26,1.705],[52,1.66],[70,1.5],[103,1.46],[180,1.43]]); },sob(function(g,y){ return y>1.7?.022:.018; }),{longo:[1.43,1.49],solto:true}); break;
      case 'liso': casca(function(g){ return pl(g,[[0,1.712],[26,1.7],[52,1.62],[66,1.45],[103,1.4],[129,1.31],[180,1.29]]); },sob(function(g,y){ return y>1.7?.019:y<1.4?.012:.016; }),{longo:[1.29,1.38,1.47],solto:true,luz:function(i,n){ return i>n-3?1.16:1; }}); break;
      case 'ondulado': casca(function(g){ return pl(g,[[0,1.712],[26,1.7],[52,1.62],[66,1.44],[103,1.4],[129,1.34],[180,1.32]]); },sob(function(g,y){ return y>1.7?.024:.022+(sin(y*62+g*.05)*.011)+(y<1.45?.008:0); }),{longo:[1.32,1.38,1.44,1.5],solto:true,luz:function(i,n){ return i>n-3?1.1:i%2?1.08:.9; }}); break;
      case 'cachos': casca(function(g){ return pl(g,[[0,1.7],[40,1.695],[56,1.62],[80,1.5],[180,1.43]]); },sob(function(g,y,s){ return (y>1.7?.05:y>1.5?.056:.04)*(g<30?.75:1)+gomo(s,y)*1.25; }),{cor:cE,longo:[1.43,1.49],solto:true,luz:function(i,n){ return .88+.24*i/n; }}); (bn?[]:[[-30,1.728],[24,1.734],[94,1.735],[-100,1.73]]).concat([[74,1.645],[-72,1.63],[128,1.63],[-150,1.645],[80,1.54],[-82,1.53],[160,1.54]]).forEach(function(q,i){ rolo(q[0],q[1],.044+(i%3)*.007,.042,i%2?cab:cla(cab,.05),q[1]<1.5?[CAB,.5,CLO,.5]:CAB); }); break;
      case 'black': casca(fr(1.703,1.68,1.59,1.57,1.535),sob(function(g,y){ return (y>1.7?.082:y>1.62?.078:.06)*(g<35&&y<1.73?.8:1)+ruido(g,y)*.006; }),{luz:function(i,n){ return .9+.16*i/n; }}); break;
      case 'rabo': case 'coque': case 'dread': case 'tranca': var tr=est==='dread'||est==='tranca', fu=est==='dread'?1.44:1.37;
        /* dread e trança: um manto por baixo fecha a nuca e os cordões caem por cima */
        if(tr) casca(function(g){ return pl(g,[[0,1.712],[26,1.7],[56,1.63],[78,1.6],[96,fu+.04],[180,fu]]); },sob(function(g,y){ return y<1.56?.004:.011; }),{cor:esc(cab,.22),longo:[fu,1.48],solto:true,luz:function(i,n){ return i>n-3?1.3:1; }});
        else casca(fr(1.712,1.7,1.63,1.65,1.55),sob(liso(.0115)),{luz:function(i,n){ return i>n-3?1.18:1; }});
        if(est==='rabo') O.tubo([{p:[0,1.715,-.118],w:.024,f:.022,peso:CAB},{p:[0,1.728,-.158],w:.036,f:.03,peso:[CAB,.6,CLO,.4]},{p:[0,1.65,-.196],w:.042,f:.032,peso:CLO},{p:[0,1.52,-.192],w:.038,f:.028,peso:CLO},{p:[.004,1.42,-.172],w:.022,f:.017,peso:CLO},{p:[.006,1.37,-.158],w:0,f:0,peso:CLO,k:.85}],7,{cor:cab}).tubo([{p:[0,1.722,-.142],w:.031,f:.029},{p:[0,1.724,-.124],w:.028,f:.026}],7,{eixo:'z',cor:a.bandana||'#b9443c',peso:CAB});
        else if(est==='coque'){ var puf=a.bandana||r2>.75&&lin(pele)[0]<.3; if(puf) [[0,1.835,-.02,.062],[.052,1.812,-.03,.05],[-.052,1.812,-.03,.05],[0,1.8,-.075,.054],[.026,1.812,.03,.046],[-.028,1.81,.028,.046]].forEach(function(q,i){ O.bola([q[0],q[1],q[2]],q[3],i%2?cab:cla(cab,.08),CAB,1,1,1,1,i?[q[0]*12,.35,(q[2]+.02)*12]:[0,1,0]); }); else O.tubo([{p:[0,1.752,-.05],w:.036,f:.036},{p:[0,1.774,-.052],w:.052,f:.05},{p:[0,1.804,-.053],w:.049,f:.047},{p:[0,1.826,-.053],w:.026,f:.025},{p:[0,1.832,-.053],w:0,f:0}],9,{cor:cab,peso:CAB}); }
        else cordas(9,82,278,1.672,est==='dread'?1.355:1.25,.0195); break; }
    if(a.id==='celia') O.grade([[-.022,.0],[.004,.03]].map(function(q){ return [0,1,2,3,4].map(function(j){ var y=[1.716,1.74,1.76,1.775,1.779][j], z=[.094,.076,.048,.018,-.012][j]; return [q[0]-.004*j,y+.004,z+.002]; }); }),{volta:false,vira:false,cor:'#c9c4bf',peso:CAB});
    if(a.bandana){ casca(function(g){ return pl(g,[[0,1.694],[60,1.69],[100,1.672],[180,1.65]]); },function(g,y){ return .0175; },{cor:a.bandana,niv:[1.722],teto:1.75,tetoF:function(g){ return pl(g,[[0,1.757],[100,1.75],[180,1.747]]); }}); O.bola([0,1.684,-.138],.021,a.bandana,CAB,1,1,1,1,[0,0,-1]); [1,-1].forEach(function(s){ var L=[[0,1.684,-.142],[.052*s,1.655,-.152],[.03*s,1.61,-.156]]; O.leque(s<0?L:L.slice().reverse(),[0,0,-1],esc(a.bandana,.15),CAB); O.leque(s<0?L.slice().reverse():L,[0,0,1],esc(a.bandana,.3),CAB); }); [-50,-17,17,50].forEach(function(g){ var p=fora3(hp(g*PI/180,1.71),.0195), n=nF(p), t=[cos(g*PI/180),0,-sin(g*PI/180)], h=.0085; O.leque([[-1,-1],[1,-1],[1,1],[-1,1]].map(function(q){ return [p[0]+t[0]*q[0]*h,p[1]+q[1]*h,p[2]+t[2]*q[0]*h]; }),n,'#fbf4e6',CAB); }); }
    /* boné: copa, aba, botão e a fivela atrás */
    if(bn){ casca(function(g){ return pl(g,[[0,1.692],[70,1.684],[110,1.676],[180,1.664]]); },function(g,y){ return y>1.75?.024:.021; },{cor:bn,luz:function(i,n){ return i>n-3?1.08:1; }});
      var ab=[[],[],[]], abz=esc(bn,.18), j2; for(j2=-3;j2<=3;j2++){ var th=j2*.36, p0=fora3(hp(th,1.692),.018), lg=.086*Math.sqrt(max(.02,1-Math.pow(j2/3.25,2))); ab[0].push([p0[0],p0[1]+.004,p0[2]]); ab[1].push([p0[0]*1.02,p0[1]-.003-abs(j2)*.002,p0[2]+lg*.6]); ab[2].push([p0[0]*.97,p0[1]-.024-abs(j2)*.0025,p0[2]+lg]); }
      O.grade(ab,{volta:false,vira:true,cor:abz,peso:CAB}).grade([ab[0],ab[2]].map(function(l){ return l.map(function(p){ return [p[0],p[1]-.0055,p[2]]; }); }),{volta:false,cor:esc(bn,.45),peso:CAB}).bola([0,1.79,-.002],.011,abz,CAB,1,.6,1,1,[0,1,0]);
      var ar=[]; for(j2=0;j2<=6;j2++){ var u2=j2/6*PI; ar.push([-cos(u2)*.036,1.683+sin(u2)*.034]); } O.leque(ar.map(function(q){ var p=hp(PI-Math.asin(q[0]/.1),q[1]); return fora3(p,.024); }).reverse().map(function(p){ return p; }),[0,.1,-1],est==='careca'||est==='calvo'?peleS:cE,CAB);
      if(a.id==='ademir'){ [['#d9d2be',.036,1.708,1.745,.0262],['#b5523a',.019,1.717,1.733,.0285]].forEach(function(q){ O.grade([q[2],q[3]].map(function(y){ return [-1,-.35,.35,1].map(function(u){ return cara(u*q[1],y,q[4]); }); }),{volta:false,cor:q[0],peso:CAB}); }); } }
    if(a.brinco&&orelha) [1,-1].forEach(function(s){ var x=s*.0985*cw; if(a.brinco==='argola') O.tubo([{p:[x,1.566,-.008],w:.006,f:.019},{p:[x,1.572,-.008],w:.006,f:.019}],6,{cor:'#d8b04a',peso:CAB}).leque([[x,1.59,-.013],[x,1.55,-.013],[x,1.55,-.003],[x,1.59,-.003]][s>0?'slice':'reverse'](),[s,0,0],'#d8b04a',CAB); else O.leque([0,1,2,3,4,5].map(function(j){ var b=j/6*2*PI; return [x+s*.004,1.587+sin(b)*.0095,-.004-s*cos(b)*.0095]; }),[s,.1,.3],a.brinco==='perola'?'#f6f1e6':'#d8b04a',CAB); });
    if(a.id==='nelson') O.tubo([{p:[-.112,1.655,.085],w:.0045,f:.0045,cor:'#efd9b0'},{p:[-.112,1.6551,.07],w:.0045,f:.0045,cor:'#e8a93a'},{p:[-.112,1.6552,-.06],w:.0045,f:.0045,cor:'#e8a93a'}].map(function(q){ return q; }),4,{eixo:'z',cor:'#e8a93a',peso:CAB});
    var micIni=O.P.length; if(a.id==='leiloeiro') O.tubo([{p:[-OX,.83,-.05],w:.013,f:.013,cor:'#2b2e34'},{p:[-OX,.83,.1],w:.017,f:.017,cor:'#2b2e34'},{p:[-OX,.83,.105],w:.027,f:.027,cor:'#9aa1a9'},{p:[-OX,.83,.135],w:.029,f:.029,cor:'#9aa1a9'},{p:[-OX,.83,.158],w:.014,f:.014,cor:'#7c838b'}],7,{eixo:'z',cor:'#2b2e34',peso:MAD});
    var piv=[0,1.492,-.004], fimCab=a.id==='leiloeiro'?micIni:O.P.length; for(var z0=iniCab;z0<fimCab;z0++) O.P[z0]=piv[z0%3]+(O.P[z0]-piv[z0%3])*HS; [OLH,BOC,SOE,SOD,CLO,QUE,GLE,GLD].forEach(function(b){ J[b]=J[b].map(function(v,i){ return piv[i]+(v-piv[i])*HS; }); });
    return {geo:O.fecha(),J:J,tri:O.I.length/3};
    /* a versão de perto sai de pessoa.js, com a mesma ficha e as mesmas juntas */
    function moldaFina(){ var PF=pessoaFina, nu=roupa==='regata'||roupa==='decote'&&r()<.4, curta=roupa==='camiseta'||roupa==='polo'||roupa==='decote'||mac||ave||roupa==='farda'||a.id==='toninho', longa=!nu&&!curta&&roupa!=='regata', dobra=longa&&!terno&&(roupa==='camisa'||roupa==='xadrez')&&r()<.7, b1=PF.curva(B.map(function(q){ return [q[0],q[1]]; })), b2=PF.curva(B.map(function(q){ return [q[0],q[2]]; })), b3=PF.curva(B.map(function(q){ return [q[0],q[3]]; }));
      var c={leve:leve,O:O,a:a,M:M,k:k,gordo:gordo,r:r,r1:r1,r2:r2,B:B,J:J.slice(),OX:OX,OY:OY,lar:lar,bw:oss*(1+k*.5),pele:pele,cab:cab,cam:cam,cal:cal,corT:roupa==='colete'?a.colete||cam:cam,corM:roupa==='colete'?'#f3f0e8':roupa==='colet_fiscal'?(a.cor2||'#e8e2d2'):cam,roupa:roupa,terno:terno,social:social,mac:mac,ave:ave,nu:nu,fora:!(terno||social||mac||roupa==='farda'),longa:longa,dobra:dobra,punho:terno||roupa==='gravata'||roupa==='colete',fase:r1*.7+r2*.3,tr:_gente.tracos(a),velho:id==='idoso',semOrelha:!!{liso:1,ondulado:1,cachos:1,black:1,chanel:1}[est],bota:mac||a.id==='ademir',corTenis:TENIS[Math.floor(r1*TENIS.length)],baseAnel:function(y){ return [b1(y),b2(y),b3(y)]; }};
      var q=PF.monta(c), HS=M?1.09:1.1, piv=[0,1.492,-.004], z; for(z=q[0];z<q[1];z++) O.P[z]=piv[z%3]+(O.P[z]-piv[z%3])*HS; return {geo:O.fecha(),tri:O.I.length/3}; }
  }
  var TENIS=['#c9402f','#2f4a6b','#2b2d31','#e9e5da','#5b7a4a','#3b6f86','#d59a2c'], r1=0, r2=0;

  /* ---------- cache e esqueleto ---------- */
  var _geo={}, _fila=[], _mat=null, _m4=null;
  function chave(a){ var c={}, k; for(k in a) if(k!=='altura'&&k!=='tipo') c[k]=a[k]; return JSON.stringify(c); } function semeia(a){ var s=_rng((a.semente||1)*977+(a.id?a.id.length*7:0)); s(); r1=s(); r2=s(); }
  function pega(a){ var ch=chave(a), g=_geo[ch]; if(g) return g; semeia(a); for(_eco=0;_eco<3;_eco++){ g=molda(a); if(g.tri<=1500) break; } g.inv=g.J.map(function(p){ return new T.Matrix4().makeTranslation(-p[0],-p[1],-p[2]); }); _geo[ch]=g; _fila.push(ch); if(_fila.length>48){ var v=_fila.shift(); if(_geo[v]&&_geo[v].geo) _geo[v].geo.dispose(); delete _geo[v]; } return g; }

  /* o modelo de perto é grande: guarda só os últimos */
  var _fin={}, _filaF=[]; function pegaFino(a,leve){ var ch=(leve?'m':'c')+chave(a), g=_fin[ch]; if(g) return g; semeia(a); _eco=0; g=molda(a,true,leve); _fin[ch]=g; _filaF.push(ch); if(_filaF.length>12){ for(var i=0;i<_filaF.length-1;i++){ var v=_filaF[i]; if(_fin[v].uso>0) continue; _fin[v].geo.dispose(); delete _fin[v]; _filaF.splice(i,1); break; } } return g; }

  /* objetos de mão, no espaço do punho direito: -y sai pelos dedos, +z é o lado do polegar, +x é a palma */
  var _obj={}; function objeto(n){ if(_obj[n]) return _obj[n]; var m=new Massa();
    if(n==='placa'){ m.cil(.011,.011,.3,'#c9a06a',0,-.3,.01,6); m.cil(.15,.15,.014,'#f4efe2',.0,-.42,.01,18,0,PI/2); m.cil(.128,.128,.018,'#d8432f',.0,-.422,.01,18,0,PI/2); m.cil(.1,.1,.022,'#f4efe2',.0,-.424,.01,18,0,PI/2); }
    if(n==='pistola'){ m.caixa(.024,.05,.1,'#2b2e33',0,-.1,.0); m.caixa(.03,.17,.036,'#b9bfc4',0,-.2,.062); m.cil(.017,.011,.03,'#e0b34a',0,-.225,.062,8); m.cil(.038,.03,.075,'#d8dcdf',0,-.125,.12,10,0,PI/2); m.cil(.04,.04,.012,'#c2452f',0,-.09,.165,10,0,PI/2); m.cil(.008,.008,.2,'#c2452f',0,-.09,-.12,6,0,PI/2); }
    if(n==='celular'){ m.caixa(.01,.15,.074,'#1c1e22',.022,-.175,.012); m.caixa(.003,.132,.064,'#bfe3f2',.028,-.166,.012); }
    if(n==='chave'){ m.caixa(.008,.016,.2,'#c3c9cd',.004,-.09,.05); m.caixa(.01,.04,.034,'#c3c9cd',.004,-.102,.16); m.caixa(.01,.034,.03,'#aeb5ba',.004,-.099,-.06); }
    var k=m.pronto(); return _obj[n]=k.geometry; }

  /* ---------- pose: uma lista de números ---------- */
  var NP=49, DE=47, DD=48, PX=0,PY=1,PZ=2,QX=3,QY=4,QZ=5,TX=6,TY=7,TZ=8,CX=9,CY_=10,CZ=11,HX=12,HY=13,HZ=14,FE=15,FD=21,BE=27,BD=33,MB=39,OL=40,SB=41,SR=42,RX=43,RZ=44,GE=45,GD=46;
  /* pé: x (para fora), altura do tornozelo, z, ponta (positivo aponta para baixo), giro para fora, joelho para fora. braço: frente, abre, gira para dentro, cotovelo, punho, punho lateral */
  var _tmp=new Float32Array(NP);
  function pe(a,o,x,y,z,p,g,j){ a[o]=x; a[o+1]=y; a[o+2]=z; a[o+3]=p||0; a[o+4]=g||0; a[o+5]=j||0; }
  function br(a,o,f,ab,gi,co,pu,pl_){ a[o]=f; a[o+1]=ab; a[o+2]=gi||0; a[o+3]=co||0; a[o+4]=pu||0; a[o+5]=pl_||0; }
  function base(a,c){ a.fill(0); a[OL]=1; a[GE]=a[GD]=.62; a[DE]=a[DD]=.10; var v=c.velho; pe(a,FE,.018,.09,.012,0,.2,.05); pe(a,FD,.018,.09,-.012,0,.24,.05); br(a,BE,.02+v*.1,.092+c.gordo*.5,.1,.2+v*.2); br(a,BD,.02+v*.1,.092+c.gordo*.5,.1,.2+v*.2); a[TX]=v*.12; a[CX]=v*.25; a[HX]=-v*.26; a[PY]=-v*.016; a[PZ]=-v*.012; }
  function respira(a,t,c,f){ var s=sin(t*1.5*(f||1)+c.d); a[CX]+=s*.018; a[PY]+=s*.0018; a[BE+1]+=s*.008; a[BD+1]+=s*.008; }
  function olha(a,t,c){ var u=t*.23+c.d, w=sin(u)*sin(u*2.3+1)+.4*sin(u*.7); a[HY]+=w*.42; a[TY]+=w*.05; a[HX]+=sin(u*1.7)*.05; }

  /* caminhada: o pé apoiado recua na velocidade exata do corpo */
  var HEEL=.05, BOLA=.11, TOR=.09;
  function passada(v,corre,c){ var L=corre?(1+.42*v)*(1-.12*c.velho):(.33+.62*min(v,1.5)+.36*max(0,v-1.5))*(1-.2*c.velho); return min(L,v*(corre?.95:1.55)); }
  /* fim: tornozelo no apoio (calcanhar, chapado, bola do pé), girando sempre no ponto que toca o chão */
  function fim(R,q,zf,S,th0,tm,corre,gi){ var h,d,y; if(q<.16){ h=th0*(1-q/.16); d=-HEEL+HEEL*cos(h)+TOR*sin(h); y=TOR*cos(h)-HEEL*sin(h); } else { var u=lim((q-(corre?.35:.55))/(corre?.65:.45),0,1); h=tm*Math.pow(u,1.6); d=BOLA+TOR*sin(h)-BOLA*cos(h); y=TOR*cos(h)+BOLA*sin(h); } R[0]=zf-S*q+d*cos(gi); R[1]=y; R[2]=h; R[3]=d*sin(gi); return R; }
  var _fA=[0,0,0,0],_fa=[0,0,0,0],_fB=[0,0,0,0],_fb=[0,0,0,0],_fR=[0,0,0,0];
  function umPe(a,o,p,v,LL,D,corre,c,lx,gi){ var S=v>.02?LL*D:0, zf=S*(corre?.44:.43), forca=lim(v/.7,0,1), tm=(corre?1.05:1)*forca*(1-c.velho*.45), th0=corre?-.06:-.3*forca*(1-c.velho*.5), R=_fR, i;
    if(p<D) fim(R,p/D,zf,S,th0,tm,corre,gi);
    else { /* no ar: sai e chega com a mesma velocidade do apoio, para o pé não arrastar */
      var q=(p-D)/(1-D), H=.01, r=(1-D)/D/H, q2=q*q, q3=q2*q, h0=2*q3-3*q2+1, h1=q3-2*q2+q, h2=3*q2-2*q3, h3=q3-q2; fim(_fA,1,zf,S,th0,tm,corre,gi); fim(_fa,1-H,zf,S,th0,tm,corre,gi); fim(_fB,0,zf,S,th0,tm,corre,gi); fim(_fb,H,zf,S,th0,tm,corre,gi);
      for(i=0;i<4;i++) R[i]=h0*_fA[i]+h1*(_fA[i]-_fa[i])*r*(i===2?.45:i===1?.6:corre&&!i?.55:1)+h2*_fB[i]+h3*(_fb[i]-_fB[i])*r*(corre&&!i?.5:1);
      R[1]+=corre?.15*min(1,v/3.4)*sin(PI*Math.pow(q,.7)):.03*forca*sin(PI*q); if(corre) R[2]+=.3*sin(PI*Math.pow(q,.7)); }
    a[o]=lx+R[3]; a[o+1]=R[1]; a[o+2]=R[0]; a[o+3]=R[2]; a[o+4]=gi; }
  /* corrida: impulso, voo, calcanhar que sobe atrás e joelho que sobe na frente. O pé apoiado continua preso ao chão */
  var CQ=[0,.20,.42,.62,.80,.92,1], _cz=[0,0,0,0,0,0,0], _cy=[0,0,0,0,0,0,0], _cp=[0,0,0,0,0,0,0], _ct=[0,0,0,0,0,0,0];
  function curvaC(K,q,t0,t1){ var n=6, i=0, j; while(i<n-1&&q>CQ[i+1]) i++; _ct[0]=t0; _ct[n]=t1; for(j=1;j<n;j++){ var ha=CQ[j]-CQ[j-1], hb=CQ[j+1]-CQ[j]; _ct[j]=((K[j]-K[j-1])/ha*hb+(K[j+1]-K[j])/hb*ha)/(ha+hb); } var h=CQ[i+1]-CQ[i], u=(q-CQ[i])/h, u2=u*u, u3=u2*u; return (2*u3-3*u2+1)*K[i]+(u3-2*u2+u)*h*_ct[i]+(3*u2-2*u3)*K[i+1]+(u3-u2)*h*_ct[i+1]; }
  function peCorre(a,o,p,S,D,s,c,lx,gi){ var R=_fR, zf=.255, tm=1.12-.35*c.velho, th0=-.05;
    if(p<D) fim(R,p/D,zf,S,th0,tm,true,gi);
    else { var q=(p-D)/(1-D), H=.01, r=(1-D)/D/H; fim(_fA,1,zf,S,th0,tm,true,gi); fim(_fa,1-H,zf,S,th0,tm,true,gi); fim(_fB,0,zf,S,th0,tm,true,gi); fim(_fb,H,zf,S,th0,tm,true,gi);
      var m=function(x,y){ return x+(y-x)*s; }; _cz[0]=_fA[0]; _cz[1]=m(-.42,-.50); _cz[2]=m(-.17,-.20); _cz[3]=m(.13,.20); _cz[4]=m(.31,.41); _cz[5]=m(.31,.36); _cz[6]=_fB[0]; _cy[0]=_fA[1]; _cy[1]=m(.27,.41); _cy[2]=m(.30,.49); _cy[3]=m(.23,.37); _cy[4]=m(.17,.27); _cy[5]=m(.125,.165); _cy[6]=_fB[1]; _cp[0]=_fA[2]; _cp[1]=m(1.35,1.80); _cp[2]=m(1.0,1.42); _cp[3]=m(.42,.66); _cp[4]=m(.02,.06); _cp[5]=-.12; _cp[6]=_fB[2];
      R[0]=curvaC(_cz,q,(_fA[0]-_fa[0])*r*.55,(_fb[0]-_fB[0])*r*.8); R[1]=max(.088,curvaC(_cy,q,(_fA[1]-_fa[1])*r*.7,-.35)); R[2]=curvaC(_cp,q,(_fA[2]-_fa[2])*r*.4,(_fb[2]-_fB[2])*r); R[3]=mixa(_fA[3],_fB[3],q); }
    a[o]=lx+R[3]; a[o+1]=R[1]; a[o+2]=R[0]; a[o+3]=R[2]; a[o+4]=gi; a[o+5]=.02; }
  function corrida(a,f,v,c,t){ base(a,c); f-=Math.floor(f); var s=lim((v-2.4)/2.5,0,1)*(1-.6*c.velho), LL=passada(v,true,c), S=.70+.02*s, D=lim(S/LL,.18,.42), p=2*PI*f, ida=cos(p-.12), pas=cos(p-PI*D), fd=(f+.5)%1, lx=c.mulher?-.05:-.042, gi=.05, m=c.mulher;
    peCorre(a,FE,f,S,D,s,c,lx,gi); peCorre(a,FD,fd,S,D,s,c,lx,gi);
    /* o corpo afunda no apoio e voa entre um apoio e outro, sem tranco na troca */
    var w=f%.5, hv=(.026+.024*s)*(1-.5*c.velho), y=w<D?-4*hv*D/(PI*(.5-D))*sin(PI*w/D):hv*4*((w-D)/(.5-D))*(1-(w-D)/(.5-D)), vy=w<D?-cos(PI*w/D):1-2*(w-D)/(.5-D);
    a[PY]=-.047+y; a[PZ]=.03; a[PX]=pas*.016; a[QX]=.09+.05*s; a[QY]=-ida*(.13+.05*s); a[QZ]=pas*(m?.075:.05);
    a[TX]+=.05+.05*s-.02*vy; a[CX]+=.05+.03*s; a[TY]=ida*(.16+.04*s); a[CY_]=ida*(.22+.08*s)*c.jeito; a[TZ]=-a[QZ]*1.1; a[HX]-=.15+.09*s-.02*vy; a[HY]=-(a[QY]+a[TY]+a[CY_])*.96; a[HZ]=-(a[QZ]+a[TZ])*.7;
    var A=(.50+.24*s)*(1-.3*c.velho)*(m?.92:1), bE=cos(p-.12+PI), bD=-bE, co=1.55+.12*s;
    br(a,BE,bE*A-.10,.13+c.gordo*.4+(m?.05:0),.16+.24*bE,co+.26*bE+.10*bE*bE,.10,0); br(a,BD,bD*A-.10,.13+c.gordo*.4+(m?.05:0),.16+.24*bD,co+.26*bD+.10*bD*bD,.10,0); a[DE]=a[DD]=m?1.05:1.3; a[GE]=a[GD]=.22;
    a[RX]=-.20-.10*s+.16*vy; a[RZ]=-pas*.14; }
  function anda(a,f,v,corre,c,t){ if(corre) return corrida(a,f,v,c,t); base(a,c); var p=2*PI*f, LL=passada(v,corre,c), D=corre?mixa(.42,.3,lim((v-2)/4,0,1)):.585+c.velho*.045, w=lim(v/1.3,0,1.25), g=c.jeito, m=c.mulher, forca=lim(v/.7,0,1);
    var lx=corre?-.045:m?-.034:-.012, gi=corre?.04:m?.06:.15, fd=f+.5; umPe(a,FE,f-Math.floor(f),v,LL,D,corre,c,lx,gi); umPe(a,FD,fd-Math.floor(fd),v,LL,D,corre,c,lx,gi);
    a[FE+5]=a[FD+5]=corre?0:.03;
    var pas=sin(p+.35), ida=cos(p);
    a[PX]=pas*(corre?.012:m?.02:.017)*forca; a[QZ]=pas*(corre?.045:m?.075:.035)*forca; a[QY]=-ida*(corre?.13:m?.13:.1)*w; a[TZ]=-a[QZ]*1.0-pas*(m?.02:.03)*forca*g; a[TY]=ida*.1*w; a[CY_]=ida*(corre?.2:.14)*w*g; a[HY]=-(a[QY]+a[TY]+a[CY_])*.9; a[HZ]=-(a[QZ]+a[TZ])*.7;
    var dup=cos(2*(p-PI*D)); /* 1 no meio do apoio */
    if(corre){ a[PY]=-.045-.03*dup; a[PZ]=.02; a[TX]+=.1+.02*v*.5; a[CX]+=.1; a[HX]-=.13-.02*dup; var A=.62+.05*min(v,6); br(a,BE,ida*-A+.08,.16,.45+.1*ida,1.55-.25*ida); br(a,BD,ida*A+.08,.16,.45-.1*ida,1.55+.25*ida); a[DE]=a[DD]=1.05; a[BE+4]=a[BD+4]=-.18; }
    else { a[PY]+=-.014*forca+.014*dup*forca; a[TX]+=.03*w; a[HX]+=.012*dup-.02*w; var B=.37*w*c.gin*(1-c.velho*.4), lag=cos(p-.75); br(a,BE,-ida*B-.035+c.velho*.14,.085+c.gordo*.45,.12,.15+c.velho*.25+(max(0,-lag)*.36+.05)*w); br(a,BD,ida*B-.035+c.velho*.14,.085+c.gordo*.45,.12,.15+c.velho*.25+(max(0,lag)*.36+.05)*w); a[BE+4]=.04-lag*.10*w; a[BD+4]=.04+lag*.10*w; a[DE]=a[DD]=.22; }
    a[RX]=-.16*lim(v/3,0,1)+.07*dup*lim(v/1.4,0,1.3); a[RZ]=-pas*.12*lim(v/1.4,0,1.3); }

  /* quem está parado de vez em quando cruza os braços ou põe a mão na cintura */
  var _man=new Float32Array(NP); function mania(a,t,c){ var u=t/9+c.d*1.7, n=Math.floor(u), f=u-n, h=sin(n*41.3+c.d*97.1)*9301.7; h-=Math.floor(h); var q=h<.42?null:h<.72?'cruzado':'cintura'; if(!q||(c.mic&&q!=='cintura')) return; var e=suave(f/.08)*suave((1-f)/.08); if(e<=0) return; POSE[q](_man,t,c); for(var i=BE;i<BD+6;i++) a[i]=mixa(a[i],_man[i],e); a[GE]=mixa(a[GE],_man[GE],e); a[GD]=mixa(a[GD],_man[GD],e); a[DE]=mixa(a[DE],_man[DE],e); a[DD]=mixa(a[DD],_man[DD],e); }
  var POSE={
    cruzado:function(a,t,c){ base(a,c); var s=sin(t*1.5+c.d)*.012; br(a,BE,.62+s,.10+c.gordo*.3,1.02,1.62,.05,0); br(a,BD,.74+s,.12+c.gordo*.3,1.10,1.70,-.05,0); a[GE]=.25; a[GD]=.25; a[DE]=.45; a[DD]=.45; },
    cintura:function(a,t,c){ base(a,c); br(a,BE,-.30,.60,.95,1.60,-.2,0); if(c.jeito>1.02) br(a,BD,-.30,.60,.95,1.60,-.2,0); a[DE]=.4; if(c.jeito>1.02) a[DD]=.4; },
    parado:function(a,t,c){ POSE.quieto(a,t,c); mania(a,t,c); },
    quieto:function(a,t,c){ base(a,c); respira(a,t,c); olha(a,t,c); var u=sin(t*.33+c.d*2), s=suave((u+.35)/.7)*2-1; a[PX]=s*.026; a[QZ]=s*.035; a[TZ]=-s*.04; a[QY]=s*.04; a[PY]-=.004; var o=s>0?FD:FE; a[o+2]+=abs(s)*.045; a[o+5]+=abs(s)*.12; a[o+4]+=abs(s)*.08; a[BE]+=s*.03; a[BD]-=s*.03; },
    falar:function(a,t,c){ POSE.quieto(a,t,c); a[HY]*=.25; a[TY]=sin(t*.9+c.d)*.07; var g=sin(t*2.1+c.d), h=sin(t*3.3+c.d*3), e=suave(.5+.8*sin(t*.55+c.d)); br(a,BD,.42+g*.1,.16,.3+h*.18,1.42+g*.28,-.1+h*.2,h*.1); br(a,BE,mixa(.06,.4-h*.08,e),.13,.2+g*.1*e,mixa(.3,1.3-g*.2,e),0,0); a[HX]+=h*.05-.02; a[HZ]=g*.05; a[MB]=boca(t,c); a[SB]=max(0,g)*.004; a[DD]=.18+.30*suave(.5+.6*h); a[DE]=.2+.25*suave(.5-.6*h);
      if(c.mic){ br(a,BD,1.11+h*.015,0,.71,1.7+g*.02,-.16,-.22); a[GD]=0; a[TY]*=.5; a[DD]=1.1; br(a,BE,.85+g*.25,.35+h*.12,-.1,.75+h*.25,.2); a[MB]=min(1,a[MB]*1.4); a[CX]-=.05; } },
    mexer:function(a,t,c){ base(a,c); a[DD]=1.15; a[DE]=.55; var s=sin(t*3.4+c.d), k=sin(t*1.3+c.d); pe(a,FE,.05,.09,.13,0,.15,.05); pe(a,FD,.05,.105,-.17,.14,.3,.05); a[PY]=-.035; a[PZ]=-.13; a[QX]=.3; a[TX]=.36; a[CX]=.2+c.velho*.05; a[HX]=-.1; a[HY]=k*.15; a[TY]=k*.06; br(a,BE,.62+k*.05,.12,.5,.62,.2); br(a,BD,.7+s*.07,.13,.5+s*.16,.66-s*.12,.15,s*.12); },
    abaixar:function(a,t,c){ base(a,c); a[DD]=.75; a[DE]=.35; var s=sin(t*4.2+c.d), k=sin(t*.7+c.d); pe(a,FE,.03,.09,.2,0,.16,.22); pe(a,FD,.045,.165,-.17,.82,.1,.42); a[PY]=-.555; a[PZ]=-.09; a[QX]=.1; a[TX]=.2; a[CX]=.16; a[HX]=-.12; a[HY]=k*.12; a[TY]=-.08+s*.03; br(a,BD,1.02+s*.1,.12,.12,.62-s*.24,-.25); br(a,BE,.62,.1,.35,.78,.1); },
    pintar:function(a,t,c){ base(a,c); a[DD]=1.1; var s=sin(t*1.25+c.d), l=cos(t*1.25+c.d); pe(a,FE,.075,.09,.14,0,.2,.12); pe(a,FD,.075,.09,-.12,0,.35,.12); a[PY]=-.05; a[PX]=s*.05; a[QY]=-.22; a[TY]=s*.24; a[CY_]=s*.14; a[TX]=.1; a[CX]=.05; a[HX]=.02; a[HY]=.1-s*.1; br(a,BD,1.12+l*.06,.1-s*.12,.12,.48,-.05,0); br(a,BE,.3,.2,.6,1.15); a[SR]=.25; a[GD]=0; },
    placa:function(a,t,c){ POSE.quieto(a,t,c); a[HY]*=.3; a[HX]-=.08; a[CX]-=.05; a[TZ]=-.05; br(a,BD,2.72+sin(t*1.7+c.d)*.05,.14,0,.2,0); a[BE+3]+=.15; a[SB]=.003; a[GD]=0; a[DD]=1.2; },
    sentar:function(a,t,c){ base(a,c); a[DE]=a[DD]=.35; respira(a,t,c); olha(a,t,c); a[PY]=-.43; a[PZ]=-.05; a[QX]=-.04; a[TX]+=.06; pe(a,FE,.02,.09,.4,0,.12,.1); pe(a,FD,.03,.09,.37,0,.16,.14); br(a,BE,.5,.12,.2,.56,.12); br(a,BD,.44,.12,.2,.62,.12); },
    comemora:function(a,t,c){ base(a,c); a[DE]=a[DD]=1.15; var u=(t*1.55+c.d)%1, no=u<.55, h=no?sin(u/.55*PI):0, ag=no?0:sin((u-.55)/.45*PI), s=sin(t*9+c.d); a[PY]=h*.17*(1-c.velho*.75)-ag*.085; var y=.09+h*.17*(1-c.velho*.75); pe(a,FE,.04,y,.02,h*.5*(1-c.velho*.6),.2,.12); pe(a,FD,.04,y,-.02,h*.6*(1-c.velho*.6),.2,.12); br(a,BE,2.55+h*.2,.42+s*.05,0,.42-h*.22); br(a,BD,2.6+h*.2,.42-s*.05,0,.42-h*.22); a[CX]-=.1; a[HX]-=.14; a[MB]=.75+.25*h; a[SB]=.006; a[RX]=-h*.25; },
    bravo:function(a,t,c){ base(a,c); a[DD]=1.2; a[DE]=.5; var s=sin(t*8+c.d), k=sin(t*1.9+c.d), l=suave(.5+.9*sin(t*.8+c.d)); pe(a,FE,.05,.09,.05,0,.2,.05); pe(a,FD,.05,.09,-.03,0,.25,.05); a[TX]+=.09; a[CX]+=.04; a[HX]+=.04+s*.012; a[HY]=k*.1; a[TY]=.1+k*.06; br(a,BE,-.32,.62,.95,1.62,-.2); br(a,BD,mixa(.5,1.12,l),.12,.34,mixa(1.75,.72,l)+s*.09*l,-.1); a[SB]=-.004; a[SR]=1; a[MB]=boca(t*1.25,c)*.9; },
    celular:function(a,t,c){ base(a,c); respira(a,t,c); var k=sin(t*.4+c.d); a[HX]+=.36+k*.03; a[CX]+=.06; a[GD]=0; a[DD]=.62; a[DE]=.5; a[QZ]=.03; a[PX]=.02; a[TZ]=-.03; a[FD+2]+=.04; a[FD+5]+=.12; br(a,BD,.5,.05,.62,1.72,.12,0); br(a,BE,.46,.05,.72,1.5+sin(t*5)*.02,.1); }
  };
  function boca(t,c){ var u=t*1+c.d; return max(0,sin(u*11)*.55+sin(u*7.3)*.45)*lim(.55+sin(u*1.7),0,1); }
  var MAO={placa:'placa',pintar:'pistola',celular:'celular',mexer:'chave'};

  /* ---------- aplica a pose nos ossos ---------- */
  var E,q0,q1,q2,q3,v0,v1,vx,vz_; function prep(){ if(E) return; E=new T.Euler(); q0=new T.Quaternion(); q1=new T.Quaternion(); q2=new T.Quaternion(); q3=new T.Quaternion(); v0=new T.Vector3(); v1=new T.Vector3(); vx=new T.Vector3(1,0,0); vz_=new T.Vector3(0,0,1); }
  function gira(b,x,y,z,o){ b.quaternion.setFromEuler(E.set(x,y,z,o||'YXZ')); }
  function aplica(O,a,c,t){ var J=c.J, L=(L1+L2)*.992, k;
    /* a bacia desce o quanto for preciso para as duas pernas alcançarem */
    var py=J[QUA][1]+a[PY], teto=9; for(k=0;k<2;k++){ var o=k?FD:FE, dx=a[o]+(k?a[PX]:-a[PX]), dz=a[o+2]-a[PZ], h=a[o+1]+Math.sqrt(max(.02,L*L-dz*dz-dx*dx))+.03; teto=min(teto,h); } var df=teto-py; if(df<.02) py=df<-.02?teto:py-(.02-df)*(.02-df)/.08;
    var Q=O[QUA]; Q.position.set(a[PX],py,a[PZ]); gira(Q,a[QX],a[QY],a[QZ]);
    gira(O[TRO],a[TX],a[TY],a[TZ]); gira(O[PEI],a[CX],a[CY_],a[CZ]); gira(O[CAB],a[HX],a[HY],a[HZ]);
    q0.copy(Q.quaternion).invert();
    for(k=0;k<2;k++){ var s=k?-1:1, o1=k?FD:FE, H=k?COD:COE; v0.set(s*(XQ+a[o1]),a[o1+1],a[o1+2]).sub(Q.position).applyQuaternion(q0); v0.x-=s*XQ; v0.y+=.03; var d=lim(v0.length(),.12,L1+L2-.0005), fi=Math.atan2(v0.z,Math.hypot(v0.x,v0.y)), ro=Math.atan2(v0.x,-v0.y), al=Math.acos(lim((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)), be=Math.acos(lim((L2*L2+d*d-L1*L1)/(2*L2*d),-1,1));
      O[H].quaternion.setFromEuler(E.set(-(fi+al),0,ro,'ZXY')); v1.copy(v0).normalize(); q1.setFromAxisAngle(v1,-s*a[o1+5]); O[H].quaternion.premultiply(q1); O[H+1].quaternion.setFromAxisAngle(vx,al+be);
      q2.copy(Q.quaternion).multiply(O[H].quaternion).multiply(O[H+1].quaternion).invert(); q3.setFromEuler(E.set(a[o1+3],s*a[o1+4],0,'YXZ')); O[H+2].quaternion.copy(q2.multiply(q3)); }
    for(k=0;k<2;k++){ var s2=k?-1:1, b=k?BD:BE, U=k?BRD:BRE; O[U].quaternion.setFromEuler(E.set(-a[b],-s2*a[b+2],s2*a[b+1],'XZY')); O[U+1].quaternion.setFromEuler(E.set(-a[b+3],0,0)); gira(O[U+2],-a[b+4],-s2*a[k?GD:GE],s2*a[b+5]); }
    /* rosto */
    var pi=(t+c.d*1.7)%(3.1+c.d*.3); O[OLH].scale.y=a[OL]*(pi<.13?.12:1); O[BOC].scale.set(1-a[MB]*.12,1+a[MB]*2.3,1); O[QUE].quaternion.setFromAxisAngle(vx,a[MB]*.17); { /* o olho pula de um ponto para outro e a cabeça vai atrás */ var qd=t*.85+c.d*5, n0=Math.floor(qd), al=function(n,k){ var v=sin(n*12.9898*k+c.d*78.2)*43758.5453; return v-Math.floor(v)-.5; }, es=suave((qd-n0)/.09), gx=mixa(al(n0-1,1),al(n0,1),es)*.42-lim(a[HY]*.25,-.2,.2), gy=mixa(al(n0-1,2.3),al(n0,2.3),es)*.16; gira(O[GLE],gy,gx-.03,0); gira(O[GLD],gy,gx+.03,0); } O[DEE].quaternion.setFromAxisAngle(vz_,-a[DE]); O[DED].quaternion.setFromAxisAngle(vz_,a[DD]); O[SOE].position.y=J[SOE][1]-J[CAB][1]+a[SB]-a[SR]*.002; O[SOD].position.y=O[SOE].position.y; O[SOE].rotation.z=a[SR]*.34; O[SOD].rotation.z=-a[SR]*.34;
    gira(O[CLO],a[RX]-a[HX]*.6-a[CX]*.3-a[TX]*.3,0,a[RZ]); }

  /* ---------- a pessoa ---------- */
  return function(q){ prep(); var ap=aparencia(q), M=pega(ap), g=new T.Group(), corpo=new T.Group(), O=[], i;
    if(!_mat){ _mat=new T.MeshLambertMaterial({vertexColors:true}); _mat.name='boneco'; _m4=new T.Matrix4(); }
    for(i=0;i<PAI.length;i++){ var b=new T.Bone(), p=M.J[i], z=PAI[i]<0?[0,0,0]:M.J[PAI[i]]; b.position.set(p[0]-z[0],p[1]-z[1],p[2]-z[2]); O.push(b); if(PAI[i]>=0) O[PAI[i]].add(b); }
    var m=new T.SkinnedMesh(M.geo,_mat); m.add(O[0]); m.bind(new T.Skeleton(O,M.inv),_m4); m.castShadow=m.receiveShadow=true; m.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),1.5); m.boundingBox=new T.Box3(new T.Vector3(-.6,0,-.6),new T.Vector3(.6,2.1,.6)); corpo.add(m); g.add(corpo);
    var esca=ap.altura/1.79; corpo.scale.setScalar(esca); if(ap.crianca) corpo.scale.setScalar(esca*.86);
    esca=corpo.scale.y; var s=_rng((ap.semente||1)*131+(ap.id?ap.id.charCodeAt(0):0)); s();
    var c={J:M.J,velho:ap.idade==='idoso'?(ap.id==='otavio'?.35:1):0,mulher:ap.sexo==='f'?1:0,gordo:max(0,ap.corpo-1),d:s()*6.28,jeito:.85+s()*.4,gin:.85+s()*.35,mic:ap.id==='leiloeiro'}; if(ap.id==='toninho'){ c.jeito=1.6; c.gin=1.25; } if(ap.id==='celia'){ c.jeito=.7; c.gin=.7; } if(ap.id==='nelson') c.velho=1.05;
    var atual=new Float32Array(NP), alvo=new Float32Array(NP), de=new Float32Array(NP), nome=null, peso=1, tAnt=null, fase=s(), mao={}, dur=.3;
    g.userData.anima=function(n,t,vel){ if(!POSE[n]&&n!=='andar'&&n!=='correr') n='parado'; t=t||0; var dt=tAnt==null?0:lim(t-tAnt,0,.1); tAnt=t; if(n!==nome){ if(nome!==null){ de.set(atual); peso=0; dur=(n==='sentar'||n==='abaixar'||nome==='sentar'||nome==='abaixar')?.5:(n==='andar'||n==='correr')&&(nome==='andar'||nome==='correr')?.22:.3; } nome=n; }
      if(n==='andar'||n==='correr'){ var cor=n==='correr', v=vel==null?(cor?3.6:1.3):vel, va=abs(v)/esca, LL=passada(va,cor,c); if(LL>.001) fase=(fase+dt*(v<0?-va:va)/LL)%1; if(fase<0) fase+=1; anda(alvo,fase,va,cor,c,t); if(va<.25){ var par=1-va/.25; POSE.quieto(_tmp,t,c); for(var j=0;j<NP;j++) alvo[j]=mixa(alvo[j],_tmp[j],par); } }
      else POSE[n](alvo,t,c);
      if(peso<1) peso=min(1,peso+dt/dur); var e=suave(peso); for(var i=0;i<NP;i++) atual[i]=peso<1?mixa(de[i],alvo[i],e):alvo[i];
      aplica(O,atual,c,t); var ob=MAO[n]; for(var k in mao) mao[k].visible=k===ob; if(ob&&!mao[ob]){ var x=new T.Mesh(objeto(ob),matVert()); x.castShadow=true; O[MAD].add(x); mao[ob]=x; } };
    /* perto e longe: fino(true) põe o modelo de perto; o leve fica só fazendo sombra. baixa(true) volta para o leve por uma passada (reflexo) */
    var mf=null, gf=null, veste=function(leve){ mf.visible=!leve; m.material=leve?_mat:pessoaFina.nulo(); m.customDepthMaterial=leve?undefined:pessoaFina.sombra(); };
    /* fino(1): meia, para andar por aí; fino(2): completa; fino(false): só o leve */
    var nv=0, tira=function(){ corpo.remove(mf); gf.uso--; mf=null; nv=0; }; g.userData.pronto=function(n){ return !!_fin[(n===2||n===true?'c':'m')+chave(ap)]; }; g.userData.prepara=function(n){ pegaFino(ap,!(n===2||n===true)); }; g.userData.temFino=function(){ return nv; }; g.userData.triF=function(){ return gf?gf.tri:0; };
    g.userData.fino=function(v){ v=v===true?2:v||0; if(v===nv) return; if(mf) tira(); if(!v){ m.material=_mat; m.customDepthMaterial=undefined; return; } gf=pegaFino(ap,v===1); gf.uso=(gf.uso||0)+1; mf=new T.SkinnedMesh(gf.geo,pessoaFina.material()); mf.bind(m.skeleton,_m4); mf.receiveShadow=true; mf.boundingSphere=m.boundingSphere; mf.boundingBox=m.boundingBox; corpo.add(mf); nv=v; veste(false); };
    g.userData.baixa=function(v){ if(mf) veste(v); };
    g.userData.fase=function(){ return fase; }; g.userData.corpo=corpo; g.userData.ciclo=function(v,corre){ v/=esca; return passada(v,corre,c)/v; };
    g.userData.ap=ap; g.userData.altura=ap.altura; g.userData.tri=M.tri; g.userData.malha=m; g.userData.ossos={cabeca:O[CAB],maoE:O[MAE],maoD:O[MAD],peito:O[PEI]};
    g.userData.solta=function(){ if(mf) g.userData.fino(false); if(g.parent) g.parent.remove(g); m.skeleton.dispose(); };
    g.userData.anima('parado',0,0); tAnt=null; return g; };
})();
