#!/usr/bin/env bash
# Vanuit de frontend-root. Bron is de afbeelding die de login gebruikt.
set -eu
bron=assets/kvm-architectuur.svg
map=$(mktemp -d)
trap 'rm -rf "$map"' EXIT
for formaat in 4096x1728 2880x1800; do
  case "$formaat" in
    4096x1728) x=468; y=108; w=3360; h=1554;;
    2880x1800) x=375; y=364; w=2300; h=1064;;
  esac
  {
    echo "<svg xmlns='http://www.w3.org/2000/svg' width='${formaat%x*}' height='${formaat#*x}'><rect width='100%' height='100%' fill='#041323'/>"
    sed "1s/width=\"1600\" height=\"740\"/x=\"$x\" y=\"$y\" width=\"$w\" height=\"$h\"/" "$bron"
    echo '</svg>'
  } > "$map/desktop.svg"
  inkscape "$map/desktop.svg" -o "$PWD/KVM-Desktop-$formaat.png"
done
