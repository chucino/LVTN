from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','wp':'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing','a':'http://schemas.openxmlformats.org/drawingml/2006/main','pic':'http://schemas.openxmlformats.org/drawingml/2006/picture'};W='{'+N['w']+'}'
with ZipFile(P/'source.docx') as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']);b=r.find('w:body',N)
heading,image,caption=b[728],b[729],b[730]
assert ''.join(heading.xpath('.//w:t/text()',namespaces=N)).startswith('3.3.1.')
sp=next(s for x in list(b)[729:] for s in x.xpath('.//w:sectPr|self::w:sectPr',namespaces=N))
portrait=deepcopy(sp);landscape=deepcopy(sp)
for sec in [portrait,landscape]:
 typ=sec.find('w:type',N)
 if typ is None:typ=E.Element(W+'type');sec.insert(0,typ)
 typ.set(W+'val','nextPage')
 # Only an ordinary footer on the added diagram section, not a first-page
 # variant intended for the beginning of the original report section.
 if sec is landscape:
  for t in sec.findall('w:titlePg',N):sec.remove(t)
sz=landscape.find('w:pgSz',N);pw=int(sz.get(W+'w'));ph=int(sz.get(W+'h'));sz.set(W+'w',str(ph));sz.set(W+'h',str(pw));sz.set(W+'orient','landscape')
for sec in [landscape,sp]:
 pn=sec.find('w:pgNumType',N)
 if pn is not None:pn.attrib.pop(W+'start',None)
heading.find('w:pPr',N).append(portrait);caption.find('w:pPr',N).append(landscape)
mar=landscape.find('w:pgMar',N);cx=(ph-int(mar.get(W+'left'))-int(mar.get(W+'right'))-100)*635
ext=image.find('.//wp:extent',N);cy=round(cx*int(ext.get('cy'))/int(ext.get('cx')))
for x in [ext,image.find('.//pic:spPr/a:xfrm/a:ext',N)]:x.set('cx',str(cx));x.set('cy',str(cy))
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
 for i in infos:z.writestr(i,parts[i.filename])
print('Image dimensions (inches)',cx/914400,cy/914400)
