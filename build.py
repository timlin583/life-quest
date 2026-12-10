import json
A=open('assets/atlas.json').read()
css=open('src/app.css').read();body=open('src/body.html').read()
import os
SIZES={}
for r,d,f in os.walk('assets'):
  for n in f:
    p=os.path.join(r,n).replace(os.sep,'/');SIZES[p]=os.path.getsize(p)
app=open('src/app.js').read().replace('/*__ATLAS__*/',A).replace('/*__SIZES__*/',json.dumps(SIZES));game=open('src/mapgen.js').read()+'\n'+open('src/game.js').read();audio=open('src/audio.js').read();hub=open('src/hub.js').read()
html=f'''<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="theme-color" content="#0a080d">
<title>Life Quest 像素生活養成器</title>
<link rel="preload" href="assets/cubic11.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700&display=swap" rel="stylesheet">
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
open('index.html','w').write(html);print(len(html))
