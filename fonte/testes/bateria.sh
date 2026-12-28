#!/bin/bash
# Bateria final em três levas, cada uma com até 4 testes ao mesmo tempo. uso: bash testes/bateria.sh leva pasta-de-saida
cd "$(dirname "$0")/.."; O=$2; mkdir -p "$O"; r(){ n=$1; shift; timeout 58 "$@" > "$O/$n.txt" 2>&1; echo "$n saiu $?" >> "$O/$n.txt"; }
case $1 in
regras) for x in dados textos gente; do r valida-$x node testes/valida.js $x & done; r velho node testes/velho.js & wait; r vazio node testes/vazio.js & r prim node testes/prim.js & r lucro node testes/lucro3.js & PAPO=1 r oferta node testes/oferta.js & wait;;
ritmo) for j in medio bom fraco; do r ritmo-$j node testes/simula.js 3 420 $j s & done; wait;;
telas) SEM=${3:-201} r robo1 node testes/joga.js testes/mac.js 390 844 & SEM=$((${3:-201}+1)) r robo2 node testes/joga.js testes/mac.js 844 390 & SEM=$((${3:-201}+2)) r robo3 node testes/joga.js testes/mac.js 390 844 escuro & wait;;
esac
