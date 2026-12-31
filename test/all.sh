#!/bin/bash
# every level, 3 at a time: test/all.sh phone|tablet|small [replay]
cd "$(dirname "$0")/.."; O=${OUT:-/tmp/burzgis-play}; mkdir -p $O; rm -f $O/$1*.log; seq 1 9 | xargs -P ${P:-3} -I{} sh -c "timeout ${T:-110} node test/play.mjs $1 {} $2 > $O/$1-{}.log 2>&1 || echo 'L{} FAILED' >> $O/$1-{}.log"; cat $O/$1-?.log | grep -vE "^memory|no problems"; echo "clean: $(grep -l 'no problems' $O/$1-?.log | wc -l)/9"
