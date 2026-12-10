from pathlib import Path
from PIL import Image,ImageDraw
import pypdfium2 as F
import json
P=Path(__file__).parent/'qa'
pdf=F.PdfDocument(str(P/'LUANVAN.pdf'))
texts=[];selected=set();thumbs=[];bounds=[]
for i in range(len(pdf)):
    page=pdf[i]; tp=page.get_textpage(); text=tp.get_text_range(); texts.append(text)
    if i>20 and any(s in text for s in ['3.2.5.','3.2.6.','3.3. Thiết kế']): selected.update(range(max(0,i-1),min(len(pdf),i+2)))
    for j in range(tp.count_rects()):
        rect=tp.get_rect(j)
        if rect[0]<-1 or rect[2]>page.get_width()+1 or rect[1]<-1 or rect[3]>page.get_height()+1: bounds.append(i+1); break
    img=page.render(scale=1).to_pil().convert('RGB');img.save(P/f'page-{i+1:03}.png')
    img.thumbnail((205,295));cell=Image.new('RGB',(215,320),'#ddd');cell.paste(img,((215-img.width)//2,22));ImageDraw.Draw(cell).text((6,4),str(i+1),fill='black');thumbs.append(cell)
    tp.close();page.close()
for start in range(0,len(thumbs),30):
    sheet=Image.new('RGB',(215*6,320*5),'white')
    for j,img in enumerate(thumbs[start:start+30]):sheet.paste(img,((j%6)*215,(j//6)*320))
    sheet.save(P/f'contact-{start+1:03}.png')
for i in sorted(selected):
    page=pdf[i];page.render(scale=1.6).to_pil().save(P/f'full-{i+1:03}.png');page.close()
print(json.dumps({'pages':len(pdf),'selected':[i+1 for i in sorted(selected)],'out_of_page_bounds':bounds}))
(P/'page-text.json').write_text(json.dumps(texts,ensure_ascii=False),encoding='utf-8')
