from pathlib import Path
import pypdfium2 as pdfium,json,hashlib
W=Path(__file__).parent
a=pdfium.PdfDocument(W/'latest-qa/latest-source.pdf');b=pdfium.PdfDocument(W/'qa/LUANVAN_ra_soat_kiem_thu.pdf')
differences=[];same=[]
for i in range(min(147,len(a),len(b))):
 pa=a[i];pb=b[i]
 ia=pa.render(scale=1).to_pil().convert('RGB');ib=pb.render(scale=1).to_pil().convert('RGB')
 if ia.size==ib.size and ia.tobytes()==ib.tobytes():same.append(i+1)
 else:differences.append(i+1)
 pa.close();pb.close()
print(json.dumps({'source_pages':len(a),'final_pages':len(b),'same_before_cases':same,'different_before_cases':differences}))
(W/'render-scope-comparison.json').write_text(json.dumps({'source_pages':len(a),'final_pages':len(b),'same_before_cases':same,'different_before_cases':differences},indent=2),encoding='utf-8')
