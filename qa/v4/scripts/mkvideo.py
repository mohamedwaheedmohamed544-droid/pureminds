import json, sys, subprocess, os
d, out, fps = sys.argv[1], sys.argv[2], float(sys.argv[3])
m = json.load(open(f'{d}/meta.json')); st = m['stamps']; n = m['frames']; ni = m['introFrames']
lines = []; t = 0.0; times = []
for i in range(n):
    dur = (st[i+1]-st[i])/1000 if i < ni-1 else (max(0.2, m['introMs']/1000 - st[i]/1000) if i == ni-1 else 1/fps)
    times.append(t); t += dur
    lines.append(f"file 'f{i:05d}.jpg'\nduration {dur:.4f}")
lines.append(f"file 'f{n-1:05d}.jpg'")
open(f'{d}/list.txt','w').write('\n'.join(lines)+'\n')
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',f'{d}/list.txt','-vf',f'fps={int(fps)},format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','22','-movflags','+faststart',out], check=True)
marks = [{**({'scene': k['scene']} if 'scene' in k else {'chapter': k['chapter']}), 'at': round(times[min(k['frame'], n-1)], 2)} for k in m['marks']]
json.dump({'duration': round(t, 2), 'marks': marks}, open(out + '.timeline.json', 'w'))
print(json.dumps({'duration': round(t, 2), 'marks': marks}))
