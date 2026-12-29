#!/usr/bin/env bash
# Usage: scripts/round.sh <N>  -> captures desktop, mobile and living-body frames into the shared media store
set -e
N=$1
M=/cursor/stores/bc-cbf54027-3a03-4dc4-8c68-bb715394f140/media/web-living-body/round-$N
mkdir -p $M/desktop $M/mobile $M/living
node scripts/shoot.mjs $M/desktop > /tmp/round-$N.log 2>&1
node scripts/shoot.mjs $M/mobile http://localhost:4173/ mobile >> /tmp/round-$N.log 2>&1
node scripts/living.mjs $M/living >> /tmp/round-$N.log 2>&1
echo ROUND-$N-DONE >> /tmp/round-$N.log
