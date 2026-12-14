import json
A=open('assets/atlas.json',encoding='utf8').read()
css=open('src/app.css',encoding='utf8').read()+'\n'+open('src/title.css',encoding='utf8').read();body=open('src/body.html',encoding='utf8').read()
import os
SIZES={}
for r,d,f in os.walk('assets'):
  for n in f:
    p=os.path.join(r,n).replace(os.sep,'/');SIZES[p]=os.path.getsize(p)
app=open('src/companions.atlas.js',encoding='utf8').read()+'\n'+open('src/companions.js',encoding='utf8').read()+'\n'+open('src/title.js',encoding='utf8').read()+'\n'+open('src/app.js',encoding='utf8').read().replace('/*__ATLAS__*/',A).replace('/*__SIZES__*/',json.dumps(SIZES));game=open('src/mapgen.js',encoding='utf8').read()+'\n'+open('src/game.js',encoding='utf8').read();audio=open('src/audio.js',encoding='utf8').read();hub=open('src/hub.js',encoding='utf8').read()
html=f'''<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="theme-color" content="#0a080d">
<title>Life Quest 像素生活養成器</title>
<link rel="preload" href="assets/cubic11.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/companions.webp" as="image">
<link rel="preload" href="assets/dusk.webp" as="image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<style>
{css}
</style>
</head>
<body>
{body}
<script>
{audio}
</script>
<script>
{app}
</script>
<script>
{game}
</script>
<script>
{hub}
</script>
</body>
</html>
'''
open('index.html','w',encoding='utf8').write(html);print(len(html))
