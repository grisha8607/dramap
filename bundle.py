from pathlib import Path
import base64
src=Path('index.html').read_text()
src=src.replace('<link rel="stylesheet" href="style.css">','<style>'+Path('style.css').read_text()+'</style>')
for p in ['kitchen-data.js','app.js','viewer.js']:
 src=src.replace('<script src="'+p+'"></script>','<script>'+Path(p).read_text()+'</script>')
img='data:image/jpeg;base64,'+base64.b64encode(Path('kitchen.jpg').read_bytes()).decode()
src=src.replace('src="kitchen.jpg"','src="'+img+'"').replace('<script>window.kitchenData=', '<script>const samplePhoto=document.getElementById("room").src;window.kitchenData=').replace('"kitchen.jpg"', 'samplePhoto')
Path('DRAMAP-3D.html').write_text(src+'\n<!--\n'+Path('THREE-LICENSE.txt').read_text()+'-->')
