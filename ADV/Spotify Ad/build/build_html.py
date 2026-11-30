import base64,json
def b64(p,m='image/png'): return 'data:%s;base64,%s'%(m,base64.b64encode(open(p,'rb').read()).decode())
B='../assets_in/brand/'
t=open('scene.template.html').read()
rep={'AUDIO':open('audio.json').read(),'LOGO_FULL':b64(B+'Spotify_Full_Logo_RGB_Green.png'),'ARC_TOP':b64(B+'arc_top_white.png'),'ARC_MID':b64(B+'arc_mid_white.png'),'ARC_BOT':b64(B+'arc_bot_white.png')}
for k,v in rep.items(): t=t.replace('{{%s}}'%k,v)
open('scene.html','w').write(t); print('ok',len(t)//1024,'KB')
