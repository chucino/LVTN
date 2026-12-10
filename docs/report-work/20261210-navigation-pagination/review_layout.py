from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from PIL import Image,ImageDraw
import pypdfium2 as P
import json,re,hashlib,sys
W=Path(__file__).parent;D=W/(sys.argv[1] if len(sys.argv)>1 else 'qa')
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
manifest=json.loads((W/'navigation-manifest.json').read_text(encoding='utf-8'))
page_map=json.loads((D/'page-map.json').read_text(encoding='utf-8-sig'))
start=page_map[manifest['start_anchor']]['physical'];assert page_map[manifest['start_anchor']]['number']==1
path=W/'LUANVAN_dong_bo_muc_luc_va_so_trang.docx'
with ZipFile(path) as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']);updated=[]
for f in r.xpath('//w:fldSimple',namespaces=N):
 m=re.search(r'PAGEREF\s+(nc_fmt_\w+)',f.get('{'+N['w']+'}instr',''))
 if m:
  val=page_map[m[1]]['number'];nodes=f.xpath('.//w:t',namespaces=N);assert len(nodes)==1;nodes[0].text=str(val);updated.append(m[1])
expected=sum(h['numbered'] for h in manifest['headings'])+len(manifest['captions'])
assert len(updated)==expected,(len(updated),expected)
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(path,'w',ZIP_DEFLATED) as z:
 for info in infos:z.writestr(info,parts[info.filename])

pdf=P.PdfDocument(str(D/'LUANVAN_dong_bo_muc_luc_va_so_trang.pdf'));texts=[];bounds=[];footer_issues=[];footers=[];images=[]
selected=set(range(1,start+2));selected.update([len(pdf)-1,len(pdf)])
for e in manifest['headings']:
 if e['level']==1:selected.add(page_map[e['anchor']]['physical'])
for i in range(len(pdf)):
 page=pdf[i];tp=page.get_textpage();s=tp.get_text_range();texts.append(s)
 footer=tp.get_text_bounded(left=page.get_width()/2-35,bottom=0,right=page.get_width()/2+35,top=55).strip()
 expected_num=str(i+2-start) if i+1>=start else ''
 if footer!=expected_num:footer_issues.append({'physical':i+1,'expected':expected_num,'actual':footer})
 footers.append(footer)
 for j in range(tp.count_rects()):
  rect=tp.get_rect(j)
  if rect[0]<-1 or rect[2]>page.get_width()+1 or rect[1]<-1 or rect[3]>page.get_height()+1:bounds.append({'page':i+1,'rect':rect})
 if page.get_width()>page.get_height():selected.update([i,i+1,i+2])
 img=page.render(scale=1.3333).to_pil().convert('RGB');img.save(D/f'page-{i+1:03}.png');images.append(img)
 tp.close();page.close()
for i in sorted(selected):
 if 1<=i<=len(pdf):
  page=pdf[i-1];page.render(scale=1.65).to_pil().save(D/f'full-{i:03}.png');page.close()
for a in range(0,len(images),20):
 sheet=Image.new('RGB',(1270,1464),'white')
 for j,img in enumerate(images[a:a+20]):
  t=img.copy();t.thumbnail((244,340));cell=Image.new('RGB',(254,366),'#e5e5e5');cell.paste(t,((254-t.width)//2,22));ImageDraw.Draw(cell).text((8,5),f'{a+j+1} / {footers[a+j] or "front"}',fill='black');sheet.paste(cell,((j%5)*254,(j//5)*366))
 sheet.save(D/f'contact-{a+1:03}.png')
errors=[{'page':i+1,'text':s[:100]} for i,s in enumerate(texts) if re.search('Content not found|Error! Reference source|Error! Bookmark',s,re.I)]
report={'pages':len(pdf),'numbering_starts_at_physical_page':start,'first_number':footers[start-1],'last_number':footers[-1],'footer_issues':footer_issues,'out_of_bounds':bounds,'navigation_field_errors':errors,'cached_pagerefs_updated':len(updated),'selected_pages':sorted(selected),'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
(D/'layout-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
(D/'page-text.json').write_text(json.dumps(texts,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=False))
