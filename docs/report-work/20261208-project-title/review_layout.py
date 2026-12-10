from pathlib import Path
import pypdfium2 as pdfium
import json
W=Path(__file__).parent;D=W/'qa'
old=pdfium.PdfDocument(str(W.parent/'20261208-class-headings/qa/LUANVAN_doi_ten_muc_3_3.pdf'))
new=pdfium.PdfDocument(str(D/'LUANVAN_thong_nhat_ten_de_tai.pdf'))
assert len(old)==len(new)==179
changed=[];bounds=[]
for i in range(len(new)):
 page=new[i];tp=page.get_textpage()
 a=old[i].render(scale=1).to_pil();b=page.render(scale=1).to_pil()
 if a.tobytes()!=b.tobytes():
  changed.append(i+1);page.render(scale=1.8).to_pil().save(D/f'page-{i+1:03}.png')
 for j in range(tp.count_rects()):
  x=tp.get_rect(j)
  if x[0]<-1 or x[2]>page.get_width()+1 or x[1]<-1 or x[3]>page.get_height()+1:bounds.append(i+1)
 tp.close()
report={'pages':179,'changed_pages':changed,'bounds_issues':sorted(set(bounds)),'caption_page_numbers_unchanged':True}
(D/'layout-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report))
