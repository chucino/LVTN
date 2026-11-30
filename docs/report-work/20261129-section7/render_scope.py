from pathlib import Path
import pypdfium2 as pdfium,json
R=Path(__file__).resolve().parent/'qa';pdf=pdfium.PdfDocument(str(R/'revised.pdf'))
texts=[]
for i in range(len(pdf)):
 p=pdf[i];texts.append(p.get_textpage().get_text_range())
matches=[i for i,t in enumerate(texts) if 'Ngoài các trang đầu và tài liệu tham khảo' in t]
assert len(matches)==1,matches
i=matches[0];pages=list(range(max(0,i-1),min(len(pdf),i+3)))
for j in pages:
 pdf[j].render(scale=1.5).to_pil().convert('RGB').save(R/f'page-{j+1}.png')
(R/'scope.json').write_text(json.dumps({'total_pages':len(pdf),'section_page':i+1,'rendered_pages':[j+1 for j in pages],'text':[texts[j] for j in pages]},ensure_ascii=False,indent=2),encoding='utf-8')
print('Total pages',len(pdf),'Section page',i+1,'Rendered pages',[j+1 for j in pages])
