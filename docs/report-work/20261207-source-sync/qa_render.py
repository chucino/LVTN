from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import pypdfium2 as pdfium
import json, sys

R=Path(__file__).resolve().parent
Q=R/'qa-final-v2';pdf=pdfium.PdfDocument(Q/'LUANVAN_updated.pdf')
images=Q/'pages';sheets=Q/'sheets';images.mkdir(exist_ok=True);sheets.mkdir(exist_ok=True)
data=[];font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',20)
for i in range(len(pdf)):
    page=pdf[i];tp=page.get_textpage();text=tp.get_text_range();tp.close()
    im=page.render(scale=96/72).to_pil().convert('RGB');im.save(images/f'page-{i+1:03d}.png')
    data.append({'page':i+1,'text':text,'size':list(page.get_size())})
    page.close()
    if i%4==3 or i==len(pdf)-1:
        first=(i//4)*4;group=list(range(first,min(first+4,len(pdf))))
        canvas=Image.new('RGB',(1628,2320),'#d9d9d9');d=ImageDraw.Draw(canvas)
        for j,p in enumerate(group):
            x=10+(j%2)*814;y=35+(j//2)*1160
            img=Image.open(images/f'page-{p+1:03d}.png');img.thumbnail((794,1123))
            canvas.paste(img,(x,y));d.text((x,y-27),f'Page {p+1}',font=font,fill='black')
        canvas.save(sheets/f'sheet-{first//4+1:02d}.png')
    if (i+1)%20==0:print('Rendered',i+1,flush=True)
(Q/'page-text.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
terms=['1.2.6 Các trường hợp','1.3.24 Tra cứu','1.3.25 Quản lý','1.4.5 Quản lý','1.4.6 Tra cứu','2.10 Cơ sở','2.11 Cơ sở','2.12 Tổng kết','CHƯƠNG 3 THIẾT KẾ','Content not found','Reference source not found']
report={'pages':len(data),'sheets':(len(data)+3)//4,'matches':{term:[p['page'] for p in data if term in p['text']] for term in terms},'low_text_pages':[p['page'] for p in data if len(p['text'].strip())<20]}
(Q/'render-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=False,indent=2))
