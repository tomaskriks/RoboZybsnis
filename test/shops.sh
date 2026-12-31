#!/bin/bash
# every workshop, 3 at a time: test/shops.sh phone|small|tablet|tiny [star]
cd "$(dirname "$0")/.."; O=${OUT:-/tmp/burzgis-shops}; mkdir -p $O; rm -f $O/$1-*.log; echo find length weight ramp gear float tank sling wire slide pulley beat bridge | tr ' ' '\n' | xargs -P ${P:-3} -I{} sh -c "timeout ${T:-110} node test/shops.mjs $1 {} $2 > $O/$1-{}.log 2>&1 || echo '{} FAILED' >> $O/$1-{}.log"; cat $O/$1-*.log | grep -vE "^no problems"; echo "clean: $(grep -l 'no problems' $O/$1-*.log | wc -l)/13"
