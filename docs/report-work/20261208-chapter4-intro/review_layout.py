from pathlib import Path
import pypdfium2 as P,json
W=Path(__file__).parent;Q=W/'qa';out=Q/'pages';out.mkdir(exist_ok=True)
a=P.PdfDocument(W/'source-qa/source.pdf');b=P.PdfDocument(Q/'LUANVAN_muc_4_1_4_2.pdf')
data=[];different=[];outside=[];errors=[]
for i in range(len(b)):
 p=b[i];tp=p.get_textpage();text=tp.get_text_range();pw,ph=p.get_size();bad=[]
 for k in range(tp.count_chars()):
  box=tp.get_charbox(k)
  if box[2]>box[0] and box[3]>box[1] and (box[0]<-1 or box[1]<-1 or box[2]>pw+1 or box[3]>ph+1):bad.append(box)
 if bad:outside.append(i+1)
 if any(t in text for t in ['Error!','Bookmark not defined','Reference source not found','Lỗi!']):errors.append(i+1)
 image=p.render(scale=1.25).to_pil().convert('RGB');image.save(out/f'{i+1:03}.png')
 if i<len(a):
  pa=a[i];old=pa.render(scale=1.25).to_pil().convert('RGB')
  if old.size!=image.size or old.tobytes()!=image.tobytes():different.append(i+1)
  pa.close()
 else:different.append(i+1)
 data.append({'page':i+1,'text':text,'words':len(text.split()),'images':sum(1 for o in p.get_objects() if o.type==3)})
 tp.close();p.close()
(Q/'page-text.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
report={'source_pages':len(a),'final_pages':len(b),'different_pages':different,'outside_pages':outside,'field_errors':errors,'near_empty_pages':[x['page'] for x in data if x['words']<12 and x['images']==0]}
(Q/'layout-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(report))
