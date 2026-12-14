from pathlib import Path
source = Path('studio')
page = (source/'page.html').read_text()
js = '\n'.join((source/(name+'.js')).read_text() for name in ['models','vehicles','assembly','collection','tracks','render','troughs','chassis','sky','app'])
html = page.replace('/*STYLE*/',(source/'style.css').read_text()).replace('/*SCRIPT*/',js)
Path('site').mkdir(exist_ok=True)
Path('site/index.html').write_text(html)
