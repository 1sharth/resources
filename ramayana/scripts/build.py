"""Build the offline booklet from retained source texts. No runtime dependencies."""
import base64
import hashlib
import html
import json
import re
from pathlib import Path
from bs4 import BeautifulSoup
from epub_reader import read_epub

ROOT = Path(__file__).resolve().parent.parent
source = ROOT / 'sources'
soup = BeautifulSoup((source / 'griffith.html').read_text(), 'html.parser')

def clean(node):
    """Keep literary markup and note references; discard source presentation."""
    fragment = BeautifulSoup(str(node), 'html.parser')
    for el in fragment.find_all(True):
        attrs = {}
        if el.name == 'a' and el.get('href', '').startswith('#note_'):
            attrs = {'href': el['href'], 'class': 'note-ref'}
        elif el.name == 'a':
            el.unwrap()
            continue
        if el.name == 'div' and 'tei-l' in el.get('class', []):
            attrs['class'] = 'verse-line'
        elif el.name == 'div' and 'tei-lg' in el.get('class', []):
            attrs['class'] = 'stanza'
        if 'tei-pb' in el.get('class', []):
            el.decompose()
            continue
        el.attrs = attrs
    return str(fragment)

notes = {}
for a in soup.select('a[id^="note_"]'):
    dd = a.parent.find_next_sibling('dd')
    if dd:
        notes[a['id']] = clean(dd)

chapters = []
names = ['Bāla Kāṇḍa', 'Ayodhyā Kāṇḍa', 'Araṇya Kāṇḍa', 'Kiṣkindhā Kāṇḍa', 'Sundara Kāṇḍa', 'Yuddha Kāṇḍa']
for book, h in enumerate([h for h in soup.find_all('h1') if re.match(r'BOOK\s+[IVX]+\.', h.get_text(' ', strip=True), re.I)]):
    for section in h.parent.find_all('div', recursive=False):
        heading = section.find('h2', recursive=False)
        if not heading:
            continue
        heading_copy = BeautifulSoup(str(heading), 'html.parser')
        for a in heading_copy.select('a'):
            a.decompose()
        title = heading_copy.get_text(' ', strip=True)
        parts = [clean(x) for x in section.children if getattr(x, 'name', None) and x.name not in ('h2', 'a')]
        body = ''.join(parts)
        refs = list(dict.fromkeys(re.findall(r'href="#(note_\d+)"', body)))
        if refs:
            body += '<details class="notes"><summary>Translator’s notes (' + str(len(refs)) + ')</summary>'
            body += ''.join('<div id="'+ref+'"><strong>'+ref.split('_')[1]+'.</strong>'+notes.get(ref, '<p>See the source edition.</p>')+'</div>' for ref in refs)
            body += '</details>'
        chapters.append(dict(id=f'en-{book+1}-{len(chapters)+1}', group=names[book], title=title, body=body))

for heading in soup.find_all('h2'):
    if heading.get_text(' ', strip=True) == 'Uttarakánda.':
        parts = [clean(x) for x in heading.parent.children if getattr(x, 'name', None) and x.name not in ('h2', 'a')]
        chapters.append(dict(id='en-uttara-synopsis', group='Uttara Kāṇḍa · synopsis', title='Uttarakāṇḍa — Griffith’s prose synopsis', body='<p class="edition-warning">This is the translator’s synopsis of the seventh book, not a full translation of its sargas.</p>'+''.join(parts)))
        break

# Retain invocation, appendices, additional notes, and index as independently readable sections.
for heading in soup.find_all('h1'):
    title = heading.get_text(' ', strip=True)
    if not any(x in title.upper() for x in ['INVOCATION', 'APPENDIX', 'ADDITIONAL NOTES', 'INDEX OF PRINCIPAL']):
        continue
    parts = [clean(x) for x in heading.parent.children if getattr(x, 'name', None) and x.name not in ('h1', 'a')]
    chapters.append(dict(id='en-supplement-'+str(len(chapters)), group='Supplementary material', title=re.sub(r'\s+\d+$', '', title), body=''.join(parts)))

chapters.append(dict(id='en-all-notes', group='Supplementary material', title='All translator’s footnotes', body=''.join('<div id="'+ref+'"><h3>'+ref.split('_')[1]+'.</h3>'+body+'</div>' for ref, body in notes.items())))
footer = soup.find(id='pg-footer')
if footer:
    chapters.append(dict(id='en-license', group='Edition and licence', title='Project Gutenberg attribution and licence', body=clean(footer)))
epub_path = source/'the-valmiki-ramayana-3-volumes.epub'
debroy, epub_report = read_epub(epub_path)
book = dict(debroy=debroy, en=chapters, hi=[])
manifest = {'sources': {}, 'debroy': epub_report, 'historical_english_sections': len(chapters), 'historical_english_cantos': sum(c['title'].startswith('Canto') for c in chapters), 'hindi': {'mode': 'Online source pane; no copied translation', 'url': 'https://ramayana.com/hi/valmiki-ramayana'}, 'distribution': 'Local personal reading copy, incorporating the user-provided EPUB. Do not publish.'}
for p in [source/'griffith.html', epub_path]:
    manifest['sources'][p.name] = dict(bytes=p.stat().st_size, sha256=hashlib.sha256(p.read_bytes()).hexdigest())
(source/'manifest.json').write_text(json.dumps(manifest, indent=2))
fontcss = ''
for name in ['Newsreader', 'Geist', 'NotoSerifDevanagari']:
    p = ROOT/'assets'/f'{name}.ttf'
    if p.exists():
        fontcss += "@font-face{font-family:'"+name+"';font-style:normal;font-weight:100 900;font-display:swap;src:url(data:font/ttf;base64,"+base64.b64encode(p.read_bytes()).decode()+") format('truetype')}\n"
template = (ROOT/'scripts/template.html').read_text()
payload = json.dumps(book, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
output = template.replace('/* EMBEDDED_FONTS */', fontcss).replace('/* BOOK_DATA */', payload)
font_licences = {p.name: p.read_text() for p in (ROOT/'assets').glob('*-OFL.txt')}
output = output.replace('</body>', '<script type="application/json" id="embedded-font-licences">'+json.dumps(font_licences).replace('<', '\\u003c')+'</script>\n</body>')
(ROOT/'ramayana-booklet.html').write_text(output)
(ROOT/'index.html').write_text(output)
print(json.dumps(manifest, indent=2))
print('Booklet:', (ROOT/'ramayana-booklet.html').stat().st_size, 'bytes')
