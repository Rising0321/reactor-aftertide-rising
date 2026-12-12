"""Bundle the local Three.js modules and every texture into one offline page."""
from pathlib import Path
from base64 import b64encode
import json, shutil, subprocess
root=Path(__file__).resolve().parent
build_dir=root/'.work'
build_dir.mkdir(exist_ok=True)
exe=shutil.which('esbuild') or str(build_dir/'package/bin/esbuild')
bundle=build_dir/'aftertide.js'
subprocess.run([exe,'src/boot.js','--bundle','--minify','--target=es2022','--legal-comments=none','--outfile='+str(bundle)],check=True,cwd=root)
images={}
for asset in sorted((root/'assets').iterdir()):
    if asset.suffix=='.jpg':
        key=asset.stem
        mime='image/jpeg'
    elif asset.suffix=='.svg':
        key='symbol'
        mime='image/svg+xml'
    elif asset.suffix=='.bin':
        key=asset.stem
        mime='application/octet-stream'
    else:
        continue
    images[key]='data:'+mime+';base64,'+b64encode(asset.read_bytes()).decode('ascii')
html=(root/'index.html').read_text()
html=html.replace('<link rel="stylesheet" href="src/style.css">','<style>'+(root/'src/style.css').read_text()+'</style>')
code='window.IMAGES='+json.dumps(images,separators=(',',':'))+';\n'+bundle.read_text()
html=html.replace('<script type="module" src="src/boot.js"></script>','<script>'+code+'</script>')
credits=(root/'vendor/three.LICENSE').read_text()
html=html.replace('</head>','<!--\n'+credits+'\nReactor Chip from www.reactor.inc/brand. Rock scans, materials and sky from Poly Haven, CC0.\n-->\n</head>')
(root/'AFTERTIDE.html').write_text(html)
