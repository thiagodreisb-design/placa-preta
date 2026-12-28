/* Visual do mundo 3D, parte 1: materiais com brilho e aspereza de verdade, relevo, recortes e céu que ilumina a cena.
   Vem logo depois de base3d.js e troca as peças de lá. A parte 2 (câmera HDR, partículas, reflexo, níveis) é efeitos.js.
   Tudo é feito na hora, sem baixar imagem. */
var VIZ={ nivel:1, folhas:[], postes:[], luzC:[], luzP:[], u:{ uDetT:{value:null}, uDetK:{value:1}, uTempo:{value:0}, uMolha:{value:0}, uPisos:{value:[]}, uPisoK:{value:1}, uNPisos:{value:0}, uRefl:{value:null}, uReflK:{value:0}, uRes:{value:new T.Vector2(1,1)}, uNoiteV:{value:0} } };
for(let i=0;i<4;i++) VIZ.u.uPisos.value.push(new T.Vector4());

/* ---------- texturas de detalhe: 4 camadas que se repetem sem emenda ----------
   0 asfalto e cimento, 1 reboco, 2 folha e grama, 3 terra. RG relevo, B cor, A aspereza */
function texDetalhe(){ if(VIZ.u.uDetT.value) return VIZ.u.uDetT.value; const N=256, D=new Uint8Array(N*N*4*4); let sm=9; const al=()=>(sm=sm*16807%2147483647)/2147483647;
  const rede=f=>{ const L=new Float32Array(f*f); for(let i=0;i<L.length;i++) L[i]=al(); return L; };
  const ruido=(f,fy)=>{ fy=fy||f; const L=new Float32Array(f*fy), O=new Float32Array(N*N); for(let i=0;i<L.length;i++) L[i]=al(); for(let y=0;y<N;y++){ const v=y/N*fy, j=v|0, b=v-j, tb=b*b*(3-2*b), j0=j%fy*f, j1=(j+1)%fy*f; for(let x=0;x<N;x++){ const u=x/N*f, i=u|0, a=u-i, ta=a*a*(3-2*a), i0=i%f, i1=(i+1)%f; const p=L[j0+i0]+(L[j0+i1]-L[j0+i0])*ta, q=L[j1+i0]+(L[j1+i1]-L[j1+i0])*ta; O[y*N+x]=p+(q-p)*tb; } } return O; };
  const soma=l=>{ const O=new Float32Array(N*N); let t=0; for(const [f,p,fy] of l){ const r=ruido(f,fy); t+=p; for(let i=0;i<O.length;i++) O[i]+=r[i]*p; } for(let i=0;i<O.length;i++) O[i]/=t; return O; };
  const pedras=(n,rm)=>{ const O=new Float32Array(N*N); for(let k=0;k<n;k++){ const cx=al()*N, cy=al()*N, r=rm*(.4+al()), h=.4+al()*.6; for(let y=Math.floor(cy-r);y<=cy+r;y++) for(let x=Math.floor(cx-r);x<=cx+r;x++){ const d=Math.hypot(x-cx,y-cy)/r; if(d<1){ const i=((y+N)%N)*N+(x+N)%N; O[i]=Math.max(O[i],h*Math.sqrt(1-d*d)); } } } return O; };
  const grao=pedras(5200,2.3), seixo=pedras(420,5), fino=soma([[64,1],[128,1.4]]), largo=soma([[4,1.2],[8,1],[16,.6]]), lumb=soma([[8,1],[16,.9],[32,.6],[64,.35]]), fio=soma([[96,1.3,12],[48,1,8],[128,.6,32]]), larg2=soma([[5,1.2],[10,1],[20,.7]]);
  /* rachaduras: onde dois campos de ruído se cruzam */
  const r1=soma([[5,1],[11,.5],[23,.25]]);
  const H=[(i)=>grao[i]*.75+fino[i]*.35-(Math.abs(r1[i]-.5)<.0022?.5:0),i=>lumb[i]*1.1+fino[i]*.28,i=>fio[i]*1.5+lumb[i]*.4,i=>seixo[i]*.85+lumb[i]*.8+fino[i]*.4];
  const C=[i=>.5+(grao[i]-.42)*.34+(largo[i]-.5)*.5-(Math.abs(r1[i]-.5)<.0022?.16:0),i=>.5+(largo[i]-.5)*.95+(lumb[i]-.5)*.25,i=>.5+(fio[i]-.5)*1.3+(larg2[i]-.5)*.6,i=>.5+(larg2[i]-.5)*.9+(seixo[i]-.2)*.22+(fino[i]-.5)*.2];
  const R=[i=>.5+(grao[i]-.4)*.3+(largo[i]-.5)*.6,i=>.5+(lumb[i]-.5)*.7,i=>.5+(fio[i]-.5)*.6,i=>.6+(fino[i]-.5)*.4], F=[2.1,1.5,2.4,2.2];
  for(let k=0;k<4;k++){ const h=new Float32Array(N*N); for(let i=0;i<h.length;i++) h[i]=H[k](i); for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const i=y*N+x, dx=(h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N])*F[k], dy=(h[((y+1)%N)*N+x]-h[((y+N-1)%N)*N+x])*F[k], q=1/Math.sqrt(dx*dx+dy*dy+1), o=(k*N*N+i)*4; D[o]=(-dx*q*.5+.5)*255; D[o+1]=(-dy*q*.5+.5)*255; D[o+2]=Math.max(0,Math.min(255,C[k](i)*255)); D[o+3]=Math.max(0,Math.min(255,R[k](i)*255)); } }
  const t=new T.DataArrayTexture(D,N,N,4); t.format=T.RGBAFormat; t.type=T.UnsignedByteType; t.wrapS=t.wrapT=T.RepeatWrapping; t.minFilter=T.LinearMipmapLinearFilter; t.magFilter=T.LinearFilter; t.generateMipmaps=true; t.anisotropy=4; t.needsUpdate=true; return VIZ.u.uDetT.value=t; }

/* ---------- material do mundo ---------- */
/* pedaços de shader. O tipo de superfície sai da cor, da altura e para onde a face olha: não precisa mudar a cidade */
var GL_V='varying vec3 vWP; varying vec3 vWN;\n';
var GL_VP='#include <project_vertex>\n{ vec4 q=vec4(transformed,1.); vec3 n=objectNormal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q; n=mat3(instanceMatrix)*n;\n#endif\nvWP=(modelMatrix*q).xyz; vWN=normalize(mat3(modelMatrix)*n); }\n';
var GL_F=`varying vec3 vWP; varying vec3 vWN;
uniform mediump sampler2DArray uDetT; uniform float uDetK,uMolha,uNPisos,uPisoK,uReflK,uNoiteV,uTempo; uniform vec4 uPisos[4]; uniform sampler2D uRefl; uniform vec2 uRes;
vec3 dN; float dR,dEsp,dPoca;
void detalhe(inout vec3 cor){ vec3 a=abs(vWN); float dist=length(vViewPosition), perto=1.-smoothstep(14.,46.,dist); vec3 gx=dFdx(vWP), gy=dFdy(vWP); vec2 uv,ux,uy; vec3 tA,tB;
  if(a.y>a.x&&a.y>a.z){ uv=vWP.xz; ux=gx.xz; uy=gy.xz; tA=vec3(1.,0.,0.); tB=vec3(0.,0.,1.); } else if(a.x>a.z){ uv=vWP.zy; ux=gx.zy; uy=gy.zy; tA=vec3(0.,0.,1.); tB=vec3(0.,1.,0.); } else { uv=vWP.xy; ux=gx.xy; uy=gy.xy; tA=vec3(1.,0.,0.); tB=vec3(0.,1.,0.); }
  float mx=max(cor.r,max(cor.g,cor.b)), cima=step(.8,vWN.y), baixo=1.-smoothstep(.3,.42,vWP.y), chao=cima*baixo;
  float verde=smoothstep(.1,.3,(cor.g-max(cor.r,cor.b))/(mx+.02)), terra=smoothstep(.34,.56,(cor.r-cor.b)/(mx+.02))*step(cor.g,cor.r)*chao;
  float claro=smoothstep(.3,.5,mx); /* calçada clara é cimento liso, asfalto é grão */ float cam=verde>.5?2.:terra>.5?3.:chao>.5&&claro<.5?0.:1., esc=cam==0.?1.05:cam==1.?.62:cam==2.?.95:.6;
  vec4 d=textureGrad(uDetT,vec3(uv*esc,cam),ux*esc,uy*esc), g=textureGrad(uDetT,vec3(uv*.047+.37,cam==2.?1.:cam),ux*.047,uy*.047);
  float forca=cam==0.?.34:cam==1.?.13:cam==2.?.75:.55; vec2 n=(d.xy*2.-1.)*forca*perto*uDetK; dN=tA*n.x+tB*n.y;
  float tom=(d.b-.5)*(cam==0.?.42:cam==1.?.12:cam==2.?.6:.42)*mix(.4,1.,perto)+(g.b-.5)*(cam==1.?.2:.36); cor*=max(.2,1.+tom*uDetK);
  /* branco de verdade não estoura no sol */ cor*=mix(1.,cima>.5?.74:.88,smoothstep(.45,.95,mx)*(1.-smoothstep(.12,.45,(mx-min(cor.r,min(cor.g,cor.b)))/(mx+.02))));
  dR=cam==0.?.86:cam==1.?.84:cam==2.?.78:.96; dR+=(d.a-.5)*.22; dEsp=0.; dPoca=0.;
  /* encardido no pé das paredes */ if(cima<.5&&a.y<.5) cor*=mix(.8,1.,smoothstep(.0,.55,vWP.y+(g.b-.5)*.5));
  /* piso liso da loja: reflete */ float dentro=0.; if(vWP.y<.35) for(int i=0;i<4;i++){ if(float(i)>=uNPisos) break; vec4 r=uPisos[i]; vec2 q=smoothstep(vec2(0.),vec2(.25),vec2(r.z,r.w)-abs(vWP.xz-r.xy)); dentro=max(dentro,q.x*q.y); }
  if(dentro>0.&&cima>.5&&terra<.5&&verde<.5){ float cinza=1.-smoothstep(.12,.4,(mx-min(cor.r,min(cor.g,cor.b)))/(mx+.02)); dEsp=dentro*uPisoK*mix(.35,.8,cinza); dR=mix(dR,.2,dentro*uPisoK); dN*=1.-.9*dentro*uPisoK; }
  /* chuva: tudo escurece, as partes baixas viram poça */ float fora=chao*(1.-dentro)*uMolha; if(fora>0.){ vec4 e=textureGrad(uDetT,vec3(uv*.019+.11,1.),ux*.019,uy*.019); float p=smoothstep(.535,.6,e.b*.62+g.b*.3+g.a*.1+(1.-d.b)*.05)*(1.-verde); dPoca=p*smoothstep(.25,.8,uMolha); cor*=mix(1.,terra>.5?.5:.56,fora*(1.-verde*.6)); dR=mix(dR,terra>.5?.55:.42,fora*.85); dR=mix(dR,.05,dPoca); dN*=1.-dPoca*.96; dEsp=max(dEsp,dPoca*.95+fora*(1.-dPoca)*(cam==0.?.16:0.)); vec2 o=vWP.xz*5.; float t=uTempo*3.; dN.xz+=vec2(sin(o.x*2.3+t)+sin(o.y*3.1-t*1.3),cos(o.y*2.7+t*1.1)+sin(o.x*3.7+t))*.012*dPoca; }
  else if(cima<.5&&uMolha>0.) cor*=mix(1.,.82,uMolha*step(.1,1.-a.y)); }
`;
var GL_COR='#include <color_fragment>\ndetalhe(diffuseColor.rgb);', GL_ASP='float roughnessFactor=clamp(dR*roughness,.04,1.);', GL_NOR='#include <normal_fragment_maps>\nnormal=normalize(normal+mat3(viewMatrix)*dN);';
var GL_LUZ='#include <lights_fragment_maps>\n#if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)\nradiance*=1.-uReflK*dEsp;\n#endif';
/* o reflexo é uma foto da cena de cabeça para baixo, tirada antes: aqui é só ler no mesmo ponto da tela */
var GL_REF='if(uReflK*dEsp>.004){ vec3 vv=normalize(vViewPosition); float fr=.045+.955*pow(1.-clamp(dot(normal,vv),0.,1.),5.); vec2 u=gl_FragCoord.xy/uRes; u.x=1.-u.x; u+=dN.xz*.22; float bor=dPoca>.3?0.:2.2; vec3 r=textureLod(uRefl,clamp(u,.002,.998),bor).rgb; outgoingLight=mix(outgoingLight,r,clamp(uReflK*dEsp*max(fr*1.6,dPoca>.3?.1:.16),0.,.9)); }\n#include <opaque_fragment>';
function mundoMat(m,o){ o=o||{}; texDetalhe(); m.onBeforeCompile=h=>{ Object.assign(h.uniforms,VIZ.u); h.vertexShader=GL_V+h.vertexShader.replace('#include <project_vertex>',GL_VP); let f=h.fragmentShader.replace('void main() {',GL_F+'\nvoid main() {').replace('#include <color_fragment>',GL_COR).replace('#include <roughnessmap_fragment>',GL_ASP).replace('#include <normal_fragment_maps>',GL_NOR).replace('#include <lights_fragment_maps>',GL_LUZ).replace('#include <opaque_fragment>',GL_REF);
    /* lâmpada estoura no HDR; janela acesa fica morna */ if(o.luz) f=f.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{ vec3 c=vColor.rgb; float l=dot(c,vec3(.3,.6,.1)), lamp=smoothstep(.62,.85,l); totalEmissiveRadiance*=mix(vec3(1.),c/max(max(c.r,c.g),max(c.b,.05)),.55)*mix(.9,6.5,lamp); }'); h.fragmentShader=f; }; m.customProgramCacheKey=()=>'mundo'+(o.luz?'L':''); return m; }

/* todo material simples do jogo passa a responder à luz com aspereza. Quem pede MeshLambertMaterial recebe este */
VIZ.Lambert=T.MeshLambertMaterial;
T.MeshLambertMaterial=function(p){ const q=Object.assign({roughness:.82,metalness:0},p); return new T.MeshStandardMaterial(q); };
matVert=function(){ return _matV||(_matV=mundoMat(new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0}))); };
matLuz=function(){ return _matVE||(_matVE=mundoMat(new T.MeshStandardMaterial({vertexColors:true,emissive:'#ffd9a0',emissiveIntensity:0,roughness:1,metalness:0}),{luz:1})); };

/* ---------- céu ---------- */
var CEU_F=`varying vec3 vD; uniform vec3 uZen,uHor,uSolC,uSolD,uChao; uniform float uNoiteC,uNuv,uTempoC,uCheia; uniform mediump sampler2DArray uDetT;
vec3 ceu(vec3 d){ float y=d.y, a=pow(max(y,0.),.52); vec3 c=mix(uHor,uZen,a); float s=max(dot(d,uSolD),0.); c+=uSolC*(pow(s,5.)*.09+pow(s,36.)*.22);
  if(y>.02){ vec2 q=d.xz/(y+.16)*.09+vec2(uTempoC*.0011,uTempoC*.0004); float n=texture(uDetT,vec3(q,1.)).b*.55+texture(uDetT,vec3(q*2.7+.3,3.)).b*.3+texture(uDetT,vec3(q*7.1,1.)).b*.15; float k=smoothstep(.56-uNuv*.34,.76-uNuv*.2,n)*smoothstep(.02,.22,y); vec3 nb=mix(uHor*1.12+uSolC*(.05+pow(s,3.)*.16),uHor*.62,uNuv*.6); c=mix(c,nb,k*mix(.5,.93,uNuv)); }
  if(y<0.) c=mix(uHor,uChao,smoothstep(0.,-.12,y)); return c; }`;
function ceuMat(env){ return new T.ShaderMaterial({ side:T.BackSide, depthWrite:false, depthTest:!env, fog:false, uniforms:VIZ.uc, vertexShader:'varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; gl_Position.z=p.w*.99999; }',
  fragmentShader:CEU_F+`\nfloat hs(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
void main(){ vec3 d=normalize(vD), c=ceu(d);\n${env?'c+=uSolC*smoothstep(.985,.999,dot(d,uSolD))*2.; c*=uCheia;':`float s=dot(d,uSolD); c+=uSolC*smoothstep(.99935,.99965,s)*9.*(1.-uNuv); if(uNoiteC>.05&&d.y>0.){ vec3 g=floor(d*150.); float e=step(.9975,hs(g)); vec3 m=fract(d*150.)-.5; c+=vec3(.85,.9,1.)*e*smoothstep(.4,.0,length(m))*uNoiteC*1.5*smoothstep(0.,.25,d.y)*(1.-uNuv); }`}
 gl_FragColor=vec4(c,1.);\n${env?'':'#include <tonemapping_fragment>\n#include <colorspace_fragment>'} }` }); }
luz3D=function(cena,render,sombra){ texDetalhe(); const sol=new T.DirectionalLight('#fff1d6',3.4); sol.position.set(-38,56,30); sol.castShadow=sombra!==false; sol.shadow.mapSize.set(2048,2048); const c=sol.shadow.camera; c.left=-32; c.right=32; c.top=32; c.bottom=-32; c.near=1; c.far=170; sol.shadow.bias=-.0005; sol.shadow.normalBias=.035; sol.shadow.radius=2.2;
  const ceu=new T.HemisphereLight('#d6eaf6','#a39a8a',.5); cena.add(sol,sol.target,ceu); cena.background=null; cena.fog=new T.Fog('#c4dfe9',70,215);
  VIZ.uc={uZen:{value:new T.Color('#3f86c8')},uHor:{value:new T.Color('#cfe6f2')},uSolC:{value:new T.Color('#fff0d0')},uSolD:{value:new T.Vector3(-.5,.75,.4).normalize()},uChao:{value:new T.Color('#8a8474')},uNoiteC:{value:0},uNuv:{value:0},uTempoC:{value:0},uCheia:{value:1},uDetT:VIZ.u.uDetT};
  const d=new T.Mesh(new T.SphereGeometry(10,32,20),ceuMat(false)); d.frustumCulled=false; d.renderOrder=-9; d.name='ceu'; cena.add(d); VIZ.dome=d;
  /* a mesma pintura do céu vira a luz ambiente e o reflexo dos carros */
  const e=new T.Scene(), de=new T.Mesh(new T.SphereGeometry(10,24,16),ceuMat(true)); de.frustumCulled=false; e.add(de); VIZ.envCena=e; VIZ.pm=new T.PMREMGenerator(render); VIZ.render=render; VIZ.cena=cena; refazEnv(); render.domElement.addEventListener('webglcontextrestored',()=>{ VIZ.pm=new T.PMREMGenerator(render); VIZ.env=null; refazEnv(); });
  return {sol,ceu}; };
function refazEnv(){ if(!VIZ.pm) return; const a=VIZ.env, n=VIZ.pm.fromScene(VIZ.envCena,.02,.1,50); VIZ.env=n; VIZ.cena.environment=n.texture; if(a) a.dispose(); }
