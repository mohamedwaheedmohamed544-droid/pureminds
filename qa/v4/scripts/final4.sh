#!/bin/bash
cd /home/claude/qa
for loc in en ar; do for ff in mobile desktop; do pre=""; [ $ff = desktop ] && pre="--preset=desktop"; npx lighthouse http://127.0.0.1:8090/$loc/ $pre --only-categories=performance,accessibility,best-practices,seo --chrome-path=/usr/bin/google-chrome --chrome-flags="--headless=new --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader" --output=json --output-path=v4/lh_${loc}_${ff}.json --quiet 2>/dev/null; done; done
npx lighthouse "http://127.0.0.1:8090/en/?nogl" --only-categories=performance --chrome-path=/usr/bin/google-chrome --chrome-flags="--headless=new --no-sandbox" --output=json --output-path=v4/lh_en_mobile_nogl.json --quiet 2>/dev/null
npx lighthouse "http://127.0.0.1:8090/en/about/" --only-categories=performance,accessibility --chrome-path=/usr/bin/google-chrome --chrome-flags="--headless=new --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader" --output=json --output-path=v4/lh_en_about_mobile.json --quiet 2>/dev/null
sed -n '/^rec()/p' run4.sh > /tmp/recfn.sh; source /tmp/recfn.sh
rec http://127.0.0.1:8090/en/ /tmp/r4-den 1280 720 signature 20 14 full journey-desktop-signature-en
rec http://127.0.0.1:8090/ar/ /tmp/r4-dar 1280 720 signature 20 14 full journey-desktop-signature-ar
rec http://127.0.0.1:8090/ar/ /tmp/r4-mar 390 844 signature 16 10 auto journey-mobile-signature-ar
rec http://127.0.0.1:8090/en/ /tmp/r4-men 390 844 editorial 16 10 auto journey-mobile-editorial-en
echo DONE > /tmp/final4.done
