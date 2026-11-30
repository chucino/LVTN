from pathlib import Path
import pypdfium2 as pdfium,json
R=Path(__file__).resolve().parent/'qa';pdf=pdfium.PdfDocument(str(R/'revised.pdf'));texts=[]
for i in range(len(pdf)):texts.append(pdf[i].get_textpage().get_text_range())
start=next(i for i,t in enumerate(texts) if 'Chương này trình bày các kiến thức và công nghệ' in t)
stop=next(i for i in range(start+1,len(texts)) if 'CHƯƠNG 3 THIẾT KẾ VÀ CÀI ĐẶT GIẢI PHÁP' in texts[i])
changed=[i for i,t in enumerate(texts) if 'Chưa có thành phần Vuetify' in t or 'Vuetify được đăng ký và nạp CSS' in t]
pages=sorted({j for i in changed for j in range(max(start,i-1),min(stop,i+2))})
for i in pages:pdf[i].render(scale=1.5).to_pil().convert('RGB').save(R/f'page-{i+1}.png')
result={'total_pages':len(pdf),'chapter2_pages':[start+1,stop],'changed_pages':[i+1 for i in changed],
 'rendered_pages':[i+1 for i in pages],'texts':{str(i+1):texts[i] for i in pages}}
(R/'scope.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print({k:v for k,v in result.items() if k!='texts'})
