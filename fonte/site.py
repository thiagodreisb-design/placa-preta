#!/usr/bin/env python3
"""Monta a versão do GitHub Pages em site/: o jogo inteiro em um index.html, mais ícone e manifesto. uso: python3 site.py"""
import re, os, json
R=os.path.dirname(os.path.abspath(__file__)); J=os.path.join(R,'jogo'); D=os.path.join(R,'site'); os.makedirs(D,exist_ok=True)
le=lambda f: open(os.path.join(J,f),encoding='utf-8').read()
h=le('index.html'); U='https://thiagodreisb-design.github.io/placa-preta/'
desc='Compre, restaure e venda carros brasileiros em 3D. Comece no quintal de casa e chegue à sede própria.'
h=re.sub(r'<meta name="claude:search"[^>]*>','<meta name="description" content="'+desc+'">\n<meta property="og:title" content="Placa Preta">\n<meta property="og:description" content="'+desc+'">\n<meta property="og:image" content="'+U+'icone-512.png">\n<meta property="og:url" content="'+U+'">\n<link rel="icon" type="image/png" href="icone.png">\n<link rel="apple-touch-icon" href="icone.png">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="Placa Preta">',h,count=1)
h,n1=re.subn(r'<link rel="stylesheet" href="([\w.-]+\.css)">',lambda m:'<style>\n'+le(m[1]).replace('</style','<\\/style')+'\n</style>',h)
def js(m):
    t=le(m[1]); t=re.sub(r'</(script)',r'<\\/\1',t,flags=re.I).replace('<!--','<\\!--'); return '<script>/* '+m[1]+' */\n'+t+'\n</script>'
h,n2=re.subn(r'<script src="([\w.-]+\.js)"></script>',js,h); assert not re.search(r'src="[\w.-]+\.js"',h)
open(os.path.join(D,'index.html'),'w',encoding='utf-8').write(h)
json.dump({'name':'Placa Preta','short_name':'Placa Preta','description':desc,'lang':'pt-BR','start_url':'./','scope':'./','display':'standalone','background_color':'#17181a','theme_color':'#17181a','icons':[{'src':'icone.png','sizes':'180x180','type':'image/png'},{'src':'icone-512.png','sizes':'512x512','type':'image/png'}]},open(os.path.join(D,'manifest.webmanifest'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('css',n1,'js',n2,'tamanho',os.path.getsize(os.path.join(D,'index.html')))
