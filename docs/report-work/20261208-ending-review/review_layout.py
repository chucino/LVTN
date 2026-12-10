from pathlib import Path
import pypdfium2 as pdfium
from PIL import Image, ImageDraw
import json, hashlib
W=Path(__file__).parent;out=W/'qa'
pdf=pdfium.PdfDocument(str(out/'LUANVAN_hoan_thien_ba_phan_cuoi.pdf'))
page_map=json.loads((out/'page-map.json').read_text(encoding='utf-8-sig'))
first=min(v for k,v in page_map.items() if k.startswith('_NextCode_End_'))
page_text=[];bounds=[]
for i in range(len(pdf)):
 page=pdf[i];tp=page.get_textpage();s=tp.get_text_range();page_text.append(s)
 rects=[]
 for j in range(tp.count_rects()):
  r=tp.get_rect(j)
  if r[0]<-1 or r[2]>page.get_width()+1 or r[1]<-1 or r[3]>page.get_height()+1:rects.append(r)
 bounds.append({'page':i+1,'chars':len(s),'outside_page':rects})
 if i+1>=first:
  page.render(scale=2).to_pil().save(out/f'page-{i+1:03}.png')
 tp.close();page.close()
(out/'page-text.json').write_text(json.dumps(page_text,ensure_ascii=False,indent=2),encoding='utf-8')
(out/'layout-review.json').write_text(json.dumps({'pages':len(pdf),'first_added_page':first,'bounds':bounds},ensure_ascii=False,indent=2),encoding='utf-8')
print('pages',len(pdf),'added',first,'to',len(pdf),'bounds issues',[b for b in bounds if b['outside_page']])
for i in range(first-1,len(pdf)):
 print('PAGE',i+1,'CHARS',len(page_text[i]),'START',page_text[i][:90].replace('\r\n',' | '),'END',page_text[i][-90:].replace('\r\n',' | '))
baseline=W/'source-qa/latest-source.pdf'
if baseline.exists():
 old=pdfium.PdfDocument(str(baseline));diff=[]
 for i in range(len(old)):
  a=old[i].render(scale=1).to_pil();b=pdf[i].render(scale=1).to_pil()
  if a.size!=b.size or a.tobytes()!=b.tobytes():diff.append(i+1)
 report={'baseline_pages':len(old),'output_pages':len(pdf),'changed_existing_pages':diff,'new_pages':list(range(len(old)+1,len(pdf)+1))}
 (out/'render-scope-comparison.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
 print('RENDER_COMPARISON',json.dumps(report))
 old.close()
pdf.close()
