from pathlib import Path
import json,sys
import pypdfium2 as P
from PIL import Image,ImageDraw
W=Path(__file__).parent;D=W/(sys.argv[1] if len(sys.argv)>1 else 'qa')
pdf=P.PdfDocument(str(D/'LUANVAN_hinh_2_1_va_ky_hieu_hoat_dong.pdf'))
texts=[];bounds=[];images=[];selected=set()
for i in range(len(pdf)):
 page=pdf[i];tp=page.get_textpage();s=tp.get_text_range();texts.append(s)
 if ('Hình 2.1' in s and i>25) or ('Các ký hiệu dùng trong sơ đồ hoạt động' in s and i>25):selected.update(range(max(1,i),min(len(pdf),i+3)+1))
 for j in range(tp.count_rects()):
  rect=tp.get_rect(j)
  if rect[0]<-1 or rect[2]>page.get_width()+1 or rect[1]<-1 or rect[3]>page.get_height()+1:bounds.append({'page':i+1,'rect':rect})
 img=page.render(scale=1).to_pil().convert('RGB');img.save(D/f'page-{i+1:03}.png');images.append(img)
 tp.close();page.close()
for i in selected:
 page=pdf[i-1];page.render(scale=1.65).to_pil().save(D/f'full-{i:03}.png');page.close()
for start in range(0,len(images),20):
 sheet=Image.new('RGB',(1270,1464),'white')
 for j,img in enumerate(images[start:start+20]):
  t=img.copy();t.thumbnail((244,340));cell=Image.new('RGB',(254,366),'#e5e5e5');cell.paste(t,((254-t.width)//2,22));ImageDraw.Draw(cell).text((8,5),str(start+j+1),fill='black');sheet.paste(cell,((j%5)*254,(j//5)*366))
 sheet.save(D/f'contact-{start+1:03}.png')
report={'pages':len(pdf),'selected_pages':sorted(selected),'out_of_page_bounds':bounds}
(D/'review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
(D/'page-text.json').write_text(json.dumps(texts,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report))
for i in sorted(selected):print('PAGE',i,'START',texts[i-1][:120].replace('\r\n',' | '),'END',texts[i-1][-120:].replace('\r\n',' | '))
