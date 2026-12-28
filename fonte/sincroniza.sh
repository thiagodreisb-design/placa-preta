#!/bin/bash
# Monta o site e copia tudo para um clone do repositório. uso: bash sincroniza.sh /caminho/do/clone
set -e; cd "$(dirname "$0")"; C=$1; [ -d "$C/.git" ] || { echo "não achei o clone em $C"; exit 1; }
python3 site.py; cp site/* "$C/"; touch "$C/.nojekyll"; mkdir -p "$C/fonte"
for d in jogo testes; do rm -rf "$C/fonte/$d"; cp -r $d "$C/fonte/$d"; done
mkdir -p "$C/fonte/site"; cp site/icone*.png "$C/fonte/site/"; cp LEIA.md CONTRATO*.md site.py sincroniza.sh "$C/fonte/"
git -C "$C" add -A; git -C "$C" status --short | head -20; git -C "$C" diff --cached --shortstat
