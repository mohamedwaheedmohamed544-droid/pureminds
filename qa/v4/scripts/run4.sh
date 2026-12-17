#!/bin/bash
cd /home/claude/qa
rec() { node record4.mjs "$1" "$2" $3 $4 $5 $6 $7 $8 > "$2.log" 2>&1; python3 mkvideo.py "$2" "v4/video/$9.mp4" 24 >> "$2.log" 2>&1; node audiomux.mjs "v4/video/$9.mp4.timeline.json" "$2.wav" >> "$2.log" 2>&1; D=$(python3 -c "import json;print(json.load(open('v4/video/$9.mp4.timeline.json'))['duration'])"); ffmpeg -y -loglevel error -i "v4/video/$9.mp4" -i "$2.wav" -filter_complex "[0:v]tpad=stop_mode=clone:stop_duration=3[v];[1:a]atrim=0:$(python3 -c "print($D+2.9)"),afade=t=in:st=0:d=0.3,afade=t=out:st=$D:d=2.9[a]" -map "[v]" -map "[a]" -c:v libx264 -preset veryfast -crf 23 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "v4/video/$9-with-sound.mp4" >> "$2.log" 2>&1; }
rec http://127.0.0.1:8090/en/ /tmp/r4-den 1280 720 signature 20 14 full journey-desktop-signature-en
rec http://127.0.0.1:8090/ar/ /tmp/r4-dar 1280 720 signature 20 14 full journey-desktop-signature-ar
rec http://127.0.0.1:8090/ar/ /tmp/r4-mar 390 844 signature 16 10 auto journey-mobile-signature-ar
rec http://127.0.0.1:8090/en/ /tmp/r4-men 390 844 editorial 16 10 auto journey-mobile-editorial-en
node themesrec4.mjs http://127.0.0.1:8090/en/ /tmp/r4-t 1280 720 > /tmp/r4-t.log 2>&1 && ffmpeg -y -loglevel error -f concat -safe 0 -i /tmp/r4-t/list.txt -vf "fps=30,format=yuv420p" -c:v libx264 -preset veryfast -crf 22 -movflags +faststart v4/video/theme-transitions-desktop-en.mp4
node soundrec4.mjs http://127.0.0.1:8090/en/ /tmp/r4-s > /tmp/r4-s.log 2>&1 && ffmpeg -y -loglevel error -f concat -safe 0 -i /tmp/r4-s/list.txt -vf "fps=30,format=yuv420p" -c:v libx264 -preset veryfast -crf 22 -movflags +faststart v4/video/sound-demo-silent.mp4
echo ALLDONE > /tmp/run4.done
