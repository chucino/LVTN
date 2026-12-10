from pathlib import Path
from pypdf import PdfReader
from PIL import Image,ImageOps,ImageDraw,ImageFont
import pypdfium2 as pdfium
import json,sys
R=Path(__file__).resolve().parent
folder=sys.argv[1] if len(sys.argv)>1 else 'qa-first';D=R/folder
pdf=D/'LUANVAN_updated.pdf';reader=PdfReader(pdf)
pages=[{'page':i+1,'text':p.extract_text() or ''} for i,p in enumerate(reader.pages)]
(D/'page-text.json').write_text(json.dumps(pages,ensure_ascii=False,indent=2),encoding='utf-8')
print('Pages',len(pages))
for p in pages:
 if 'CHƯƠNG 3 THIẾT KẾ' in p['text'] or 'CHƯƠNG 4 KIỂM THỬ' in p['text'] or any(x in p['text'] for x in ['3.3.20 Chương','3.3.21 Mã','3.3.22 Lượt','3.3.23 Ngữ','3.4.6 Giao','3.4.7 Giao','3.5.8 Quản','3.5.9 Tra','3.6 Cấu hình']):print(p['page'],p['text'][:190].replace('\n',' '))
 if '\ufffd' in p['text']:print('REPLACEMENT GLYPH',p['page'])
doc=pdfium.PdfDocument(pdf);(D/'pages').mkdir(exist_ok=True);(D/'sheets').mkdir(exist_ok=True)
thumbs=[]
for i,p in enumerate(doc):
 im=p.render(scale=1.34).to_pil().convert('RGB');im.save(D/'pages'/f'page-{i+1:03}.png');thumbs.append(im)
for group in range((len(thumbs)+3)//4):
 sheet=Image.new('RGB',(1620,2350),'#bfbfbf');d=ImageDraw.Draw(sheet)
 for j,im in enumerate(thumbs[group*4:group*4+4]):
  x=(j%2)*810;y=(j//2)*1175
  small=ImageOps.contain(im,(800,1138));sheet.paste(small,(x+(800-small.width)//2,y+28));d.text((x+15,y+4),f'Page {group*4+j+1}',fill='black')
 sheet.save(D/'sheets'/f'sheet-{group+1:02}.jpg',quality=90)
print('Rendered',len(thumbs),'pages and',(len(thumbs)+3)//4,'review sheets')
