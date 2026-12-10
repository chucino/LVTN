from pathlib import Path
from PIL import Image, ImageOps, ImageDraw
from pypdf import PdfReader
import re, json
root=Path(__file__).resolve().parent
r=root/'rendered'
pdf=PdfReader(r/'NextCode_8_khoa_hoc_demo.pdf')
texts=[p.extract_text() or '' for p in pdf.pages]
text='\n'.join(texts)
(r/'text.txt').write_text(text,encoding='utf8')
report={'pages':len(texts),'question_headings':len(re.findall(r'Câu\s+\d{2}\s*\(KH',text)),'lesson_headings':len(re.findall(r'KH\d{2}-B\d{2}\.',text)),'blank_pages':[i+1 for i,t in enumerate(texts) if len(t.strip())<70], 'replacement_glyphs':text.count('\ufffd')}
print(json.dumps(report,ensure_ascii=False))
files=sorted(r.glob('review-page-*.png'))
for start in range(0,len(files),6):
    batch=files[start:start+6]
    # Show all pages in labeled sheets; preserve source images for detailed checks.
    sheet=Image.new('RGB',(1700,2290),'#dddddd');draw=ImageDraw.Draw(sheet)
    for j,path in enumerate(batch):
        im=Image.open(path).convert('RGB');im.thumbnail((825,720))
        x=(j%2)*850+(850-im.width)//2;y=(j//2)*760+30
        sheet.paste(im,(x,y));draw.text(((j%2)*850+15,(j//2)*760+8),f'Page {start+j+1}',fill='black')
    sheet.save(r/f'review-inspect-{start//6+1:02d}.jpg',quality=90)
