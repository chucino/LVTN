from pathlib import Path
import pypdfium2 as pdfium
from PIL import Image,ImageDraw
import re,json
W=Path(__file__).parent;D=W/'qa'
new=pdfium.PdfDocument(str(D/'LUANVAN_doi_ten_muc_3_3.pdf'))
old=pdfium.PdfDocument(str(W.parent/'20261208-ending-revise/final-qa/LUANVAN_rut_gon_tai_lieu_va_phu_luc.pdf'))
assert len(new)==len(old)==179
before=json.loads((W.parent/'20261208-ending-revise/final-qa/page-map.json').read_text(encoding='utf-8-sig'))
after=json.loads((D/'page-map.json').read_text(encoding='utf-8-sig'))
assert all(before[k]==v for k,v in after.items() if k.startswith('_nc_caption_'))
changed=[];crops=[];bounds=[]
for i in range(len(new)):
 page=new[i];tp=page.get_textpage();s=tp.get_text_range()
 a=old[i].render(scale=1).to_pil();b=page.render(scale=1).to_pil()
 if a.tobytes()!=b.tobytes():changed.append(i+1)
 for number in range(2,24):
  prefix=f'3.3.{number} Bảng '
  if prefix not in s:continue
  found=tp.search(prefix).get_next()
  if found is None:continue
  j,n=found;boxes=[tp.get_charbox(k) for k in range(j,j+n)]
  top=max(v[3] for v in boxes);bottom=min(v[1] for v in boxes)
  img=page.render(scale=2).to_pil();y1=max(0,int((page.get_height()-top)*2)-14);y2=min(img.height,int((page.get_height()-bottom)*2)+80)
  crop=img.crop((int(60*2),y1,int((page.get_width()-30)*2),y2));crops.append((i+1,number,crop))
 for j in range(tp.count_rects()):
  x=tp.get_rect(j)
  if x[0]<-1 or x[2]>page.get_width()+1:bounds.append(i+1)
 tp.close()
for start in range(0,len(crops),8):
 group=crops[start:start+8];width=max(v[2].width for v in group);height=sum(v[2].height+28 for v in group)
 canvas=Image.new('RGB',(width,height),'white');draw=ImageDraw.Draw(canvas);y=0
 for page,number,im in group:
  draw.text((0,y),f'Page {page}, 3.3.{number}',fill='black');y+=24;canvas.paste(im,(0,y));y+=im.height+4
 canvas.save(D/f'headings-review-{start//8+1}.png')
report={'pages':len(new),'changed_pages':changed,'caption_page_numbers_unchanged':True,'heading_views':len(crops),'horizontal_bounds_issues':sorted(set(bounds))}
(D/'layout-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report))
