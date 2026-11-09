"""Convert the user-supplied EPUB without changing its words or spine order."""
import base64
import hashlib
import mimetypes
import posixpath
import re
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree as ET
from zipfile import ZipFile

from bs4 import BeautifulSoup

KANDAS = ['Bāla Kāṇḍa', 'Ayodhyā Kāṇḍa', 'Araṇya Kāṇḍa',
          'Kiṣkindhā Kāṇḍa', 'Sundara Kāṇḍa', 'Yuddha Kāṇḍa', 'Uttara Kāṇḍa']


def read_epub(path):
    ns = {'o': 'http://www.idpf.org/2007/opf', 'c': 'urn:oasis:names:tc:opendocument:xmlns:container'}
    archive = ZipFile(path)
    container = ET.fromstring(archive.read('META-INF/container.xml'))
    opf_path = container.find('.//c:rootfile', ns).attrib['full-path']
    opf = ET.fromstring(archive.read(opf_path))
    opf_dir = posixpath.dirname(opf_path)
    manifest = {item.attrib['id']: posixpath.normpath(posixpath.join(opf_dir, unquote(item.attrib['href'])))
                for item in opf.find('o:manifest', ns)}
    spine = [manifest[item.attrib['idref']] for item in opf.find('o:spine', ns)]
    ids = {name: 'debroy-' + hashlib.sha1(name.encode()).hexdigest()[:12] for name in spine}
    docs = {name: BeautifulSoup(archive.read(name), 'html.parser') for name in spine}
    referenced_ids = set()
    for name, doc in docs.items():
        for link in doc.select('a[href]'):
            url = urlsplit(link['href'])
            if url.fragment and not url.scheme and not url.netloc:
                dest = posixpath.normpath(posixpath.join(posixpath.dirname(name), unquote(url.path))) if url.path else name
                referenced_ids.add((dest, unquote(url.fragment)))
    # Use the EPUB navigation labels for front and back matter.
    labels = {}
    ncx_path = next((manifest[item.attrib['id']] for item in opf.find('o:manifest', ns)
                     if item.attrib.get('media-type') == 'application/x-dtbncx+xml'), None)
    if ncx_path:
        nav = ET.fromstring(archive.read(ncx_path))
        for point in nav.iter('{http://www.daisy.org/z3986/2005/ncx/}navPoint'):
            label = point.find('{*}navLabel/{*}text')
            content = point.find('{*}content')
            if label is not None and content is not None:
                dest = posixpath.normpath(posixpath.join(posixpath.dirname(ncx_path), unquote(content.attrib['src'].split('#')[0])))
                labels[dest] = label.text or ''

    def is_note(name):
        return bool(re.search(r'-fn(?:_u\d+)?\.xhtml$', name))

    # Footnotes belong to their source section, including volume-specific intro names.
    note_owners = {}
    attached = {}
    for name in spine:
        if not is_note(name):
            continue
        owner = re.sub(r'-fn(?=(?:_u\d+)?\.xhtml$)', '', name)
        if owner not in docs:
            owner = next((p for p in spine if posixpath.dirname(p) == posixpath.dirname(name)
                          and 'introduction' in posixpath.basename(p) and not is_note(p)), None)
        if owner:
            note_owners[name] = owner
            attached.setdefault(owner, []).append(name)

    def anchor(name, fragment):
        return ids[name] + '--' + fragment

    image_cache = {}
    def transform(name):
        body = BeautifulSoup(str(docs[name].body), 'html.parser')
        for svg in body.select('svg'):
            image = svg.find('image')
            href = (image.get('xlink:href') or image.get('href')) if image else None
            if href:
                replacement = body.new_tag('img', src=href, alt='Combined edition cover')
                svg.replace_with(replacement)
            else:
                svg.decompose()
        for el in body.select('script,style,link,iframe,object,embed,form'):
            el.decompose()
        for el in body.find_all(True):
            old_id = el.get('id')
            attrs = {'id': anchor(name, old_id)} if old_id and (name, old_id) in referenced_ids else {}
            if el.name in ('td', 'th'):
                for attr in ('colspan', 'rowspan'):
                    if str(el.get(attr, '')).isdigit():
                        attrs[attr] = el[attr]
            if el.name == 'a':
                href = el.get('href', '')
                u = urlsplit(href)
                if u.scheme in ('http', 'https', 'mailto'):
                    attrs.update(href=href, target='_blank', rel='noopener')
                elif not u.scheme and not u.netloc:
                    target_path = posixpath.normpath(posixpath.join(posixpath.dirname(name), unquote(u.path))) if u.path else name
                    if target_path in ids:
                        target_section = note_owners.get(target_path, target_path)
                        attrs.update(href='#' + (anchor(target_path, unquote(u.fragment)) if u.fragment else ids[target_path]),
                                     **{'data-section': ids[target_section]})
                        if is_note(target_path):
                            attrs['class'] = 'note-ref'
            elif el.name == 'img':
                src = el.get('src', '')
                image_path = posixpath.normpath(posixpath.join(posixpath.dirname(name), unquote(src)))
                if image_path in archive.namelist():
                    if image_path not in image_cache:
                        mime = mimetypes.guess_type(image_path)[0] or 'image/jpeg'
                        image_cache[image_path] = 'data:' + mime + ';base64,' + base64.b64encode(archive.read(image_path)).decode()
                    attrs.update(src=image_cache[image_path], alt=el.get('alt', ''), loading='lazy', **{'class': 'epub-image'})
            el.attrs = attrs
            if el.name == 'span' and not attrs:
                el.unwrap()
        if body.body:
            body.body.unwrap()
        return '<div id="'+ids[name]+'">'+str(body)+'</div>'

    chapters = []
    counts = {k: 0 for k in KANDAS}
    integrity = []
    for name in spine:
        if name in note_owners:
            continue
        volume = int(name.split('/')[0]) if name.split('/')[0].isdigit() else None
        match = re.search(r'chapter(\d+)-(\d+)\.xhtml$', name)
        kanda_match = re.search(r'chapter(\d+)', name)
        kanda = int(kanda_match[1]) if kanda_match else None
        group = KANDAS[kanda-1] if kanda else (f'Volume {volume} · Front & back matter' if volume else 'Combined edition')
        heading = docs[name].find(['h1','h2','h3'])
        title = labels.get(name) or (heading.get_text(' ', strip=True) if heading else posixpath.basename(name))
        if match:
            sarga = int(match[2])
            title = f'Sarga {sarga} · {KANDAS[kanda-1]}'
            counts[group] += 1
        elif kanda:
            title = KANDAS[kanda-1] + (' · Opening' if '_000' in name else ' · Sarga overview')
        elif title == posixpath.basename(name):
            title = re.sub(r'(?:_u\d+)?\.xhtml$', '', title).replace('_', ' ').title()
        body = transform(name)
        if attached.get(name):
            body += '<details class="notes"><summary>Translator’s footnotes</summary>'
            body += ''.join(transform(note) for note in attached[name]) + '</details>'
        chapters.append(dict(id=ids[name], group=group, title=title, body=body, volume=volume,
                             kanda=kanda, sarga=int(match[2]) if match else None, source_path=name))
        # Verify exact text of every original spine document separately, before
        # adding footnotes, so duplicated notes cannot conceal missing prose.
        for doc_name in [name] + attached.get(name, []):
            raw = docs[doc_name].body
            fragment = BeautifulSoup(transform(doc_name), 'html.parser')
            original_text = re.sub(r'\s+', '', raw.get_text()) if raw else ''
            converted_text = re.sub(r'\s+', '', fragment.get_text())
            assert original_text == converted_text, f'Text changed during conversion: {doc_name}'
            integrity.append(doc_name)
    assert set(integrity) == set(spine), 'Some EPUB spine documents were not retained'
    assert list(counts.values()) == [76,111,71,66,66,116,100], counts
    # Check every rewritten internal link against retained section and element IDs.
    sections = {c['id'] for c in chapters}
    fragments = set(sections)
    internal_links = []
    for c in chapters:
        frag = BeautifulSoup(c['body'], 'html.parser')
        fragments.update(x['id'] for x in frag.select('[id]'))
        internal_links.extend((a['data-section'], a.get('href', '')[1:]) for a in frag.select('a[data-section]'))
    for dest, fragment in internal_links:
        assert dest in sections, f'Broken section link: {dest}'
        assert fragment in fragments, f'Broken fragment link: {fragment}'
    archive.close()
    return chapters, dict(sargas_by_kanda=counts, sargas=sum(counts.values()),
                          spine_documents=len(spine), retained_documents=len(integrity),
                          internal_links_verified=len(internal_links), text_integrity='Exact text retained for every spine document (whitespace normalized).')
