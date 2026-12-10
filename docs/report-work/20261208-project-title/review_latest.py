from pathlib import Path
import pypdfium2 as pdfium
import json,re
W=Path(__file__).parent;D=W/'latest-qa'
pdf=pdfium.PdfDocument(str(D/'LUANVAN_thong_nhat_ten_de_tai.pdf'))
title=json.loads((W/'validation.json').read_text(encoding='utf-8'))['official_title']
selected=[];count=0;bounds=[]
for i in range(len(pdf)):
 page=pdf[i];tp=page.get_textpage();s=re.sub(r'\s+',' ',tp.get_text_range())
 occurrences=s.count(title);count+=occurrences
 if occurrences:
  selected.append(i+1);page.render(scale=1.6).to_pil().save(D/f'page-{i+1:03}.png')
 for j in range(tp.count_rects()):
  x=tp.get_rect(j)
  if x[0]<-1 or x[2]>page.get_width()+1 or x[1]<-1 or x[3]>page.get_height()+1:bounds.append(i+1)
 tp.close()
assert count==7,count
report={'pages':len(pdf),'official_title_rendered_occurrences':count,'title_pages':selected,'bounds_issues':sorted(set(bounds))}
(D/'layout-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report))
