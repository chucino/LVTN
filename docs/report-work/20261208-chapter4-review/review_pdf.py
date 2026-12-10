from pathlib import Path
import pypdfium2 as pdfium,json
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parent;Q=R/'qa';pdf=pdfium.PdfDocument(Q/'LUANVAN_ra_soat_kiem_thu.pdf')
pages=Q/'pages';sheets=Q/'sheets';pages.mkdir(exist_ok=True);sheets.mkdir(exist_ok=True)
data=[]
for i in range(len(pdf)):
    page=pdf[i];tp=page.get_textpage();text=tp.get_text_range();outside=[];pw,ph=page.get_size()
    for char in range(tp.count_chars()):
        box=tp.get_charbox(char)
        if box[2]>box[0] and box[3]>box[1] and (box[0]<-1 or box[1]<-1 or box[2]>pw+1 or box[3]>ph+1):outside.append(box)
    tp.close()
    page.render(scale=1.25).to_pil().convert('RGB').save(pages/f'{i+1:03}.png')
    images=sum(1 for obj in page.get_objects() if obj.type==3)
    data.append({'page':i+1,'text':text,'words':len(text.split()),'images':images,'outside':outside})
    page.close()
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',22)
for start in range(0,len(pdf),4):
    canvas=Image.new('RGB',(1628,2320),'#dddddd');draw=ImageDraw.Draw(canvas)
    for n,i in enumerate(range(start,min(start+4,len(pdf)))):
        im=Image.open(pages/f'{i+1:03}.png');im.thumbnail((794,1123));x=10+n%2*814;y=35+n//2*1160
        canvas.paste(im,(x,y));draw.text((x,y-27),'Page '+str(i+1),font=font,fill='black')
    canvas.save(sheets/f'{start//4+1:02}.png')
(Q/'page-text.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
report={'pages':len(pdf),'outside_pages':[p['page'] for p in data if p['outside']],
 'field_errors':[p['page'] for p in data if any(t in p['text'] for t in ['Error!','Reference source not found','Bookmark not defined','Lỗi!'])],
 'near_empty_pages':[p['page'] for p in data if p['words']<12 and p['images']==0],
 'chapter3_pages':[p['page'] for p in data if any(s in p['text'] for s in ['4.1 Giới thiệu','4.4.1 Tài khoản','4.5.5 Tổng kết'])]}
(Q/'render-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(report,ensure_ascii=True))
