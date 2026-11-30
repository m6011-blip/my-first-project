import json
t=open('scene.template.html').read()
t=t.replace('{{CONFIG}}',open('../config.json').read()).replace('{{AUDIO}}',open('audio.json').read())
open('scene.html','w').write(t); print('ok',len(t)//1024,'KB')
