from pathlib import Path
import pypdfium2 as F
from PIL import Image,ImageDraw
import json
P=Path(__file__).parent
a=F.PdfDocument(str(P/'qa/LUANVAN.pdf'));b=F.PdfDocument(str(P/'final-qa/LUANVAN.pdf'))
assert len(a)==len(b)==172
changed=[]
for i in range(len(a)):
 pa=a[i];pb=b[i]
 if pa.render(scale=.5).to_pil().tobytes()!=pb.render(scale=.5).to_pil().tobytes():changed.append(i+1)
 pa.close();pb.close()
assert all(i<=14 for i in changed),changed
thumbs=[]
for i in changed:
 page=b[i-1];img=page.render(scale=1).to_pil().convert('RGB');img.save(P/f'final-qa/page-{i:03}.png');img.thumbnail((305,435));cell=Image.new('RGB',(315,460),'#ddd');cell.paste(img,((315-img.width)//2,22));ImageDraw.Draw(cell).text((6,4),str(i),fill='black');thumbs.append(cell);page.close()
if thumbs:
 sheet=Image.new('RGB',(315*4,460*((len(thumbs)+3)//4)),'white')
 for i,t in enumerate(thumbs):sheet.paste(t,((i%4)*315,(i//4)*460))
 sheet.save(P/'final-qa/navigation-contact.png')
print(json.dumps({'final_pages':len(b),'changed_rendered_pages':changed,'all_other_rendered_pages_identical':True}))
