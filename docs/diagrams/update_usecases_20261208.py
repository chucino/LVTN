"""Review the four user-edited StarUML diagrams against NextCode on 2026-12-08.

Preserves source files; writes revised copies and a machine-readable change log.
"""
from pathlib import Path
import copy
import hashlib
import heapq
import json
import math
import re
import sys
import uuid
from PIL import Image, ImageDraw, ImageFont

SOURCE = Path(r'C:\Users\congchuc\OneDrive - zzz\đề tài luận văn\class\usecase\fix')
OUT = SOURCE / 'updated_20261208'
QA = Path(__file__).resolve().parent / 'usecase-review-20261208'

def walk(v):
    if isinstance(v, dict):
        yield v
        for x in v.values():
            yield from walk(x)
    elif isinstance(v, list):
        for x in v:
            yield from walk(x)

def ref(x):
    return {'$ref': x}

def obj(kind, parent, **kw):
    return dict(_type=kind, _id=uuid.uuid4().hex, _parent=ref(parent), **kw)

class Diagram:
    def __init__(self, file):
        self.file = file
        self.original = file.read_bytes()
        self.data = json.loads(self.original.decode('utf-8-sig'))
        self.diagram = next(x for x in walk(self.data) if x.get('_type') == 'UMLUseCaseDiagram')
        self.system = next(x for x in walk(self.data) if x.get('_type') == 'UMLUseCaseSubjectView')
        self.model = self.index()[self.diagram['_parent']['$ref']]
        self.subject = self.index()[self.system['model']['$ref']]
        self.changes = []
        self.keys = {}
        for x in self.nodes():
            name = x.get('name', '')
            key = re.match(r'UC\d+', name)
            self.keys[key[0] if key else name.split('\n')[0]] = x
        self.clean_relations()

    def index(self):
        return {x['_id']: x for x in walk(self.data) if '_id' in x}

    def nodes(self):
        return [x for x in walk(self.data) if x.get('_type') in ('UMLUseCase', 'UMLActor')]

    def relationships(self):
        return [x for x in walk(self.data) if x.get('_type') in ('UMLAssociation','UMLInclude','UMLExtend','UMLGeneralization','UMLDependency')]

    def endpoints(self, r):
        if r['_type'] == 'UMLAssociation':
            return r['end1']['reference']['$ref'], r['end2']['reference']['$ref']
        return r['source']['$ref'], r['target']['$ref']

    def get(self, key):
        if isinstance(key, dict):
            return key
        if key in self.keys:
            return self.keys[key]
        return next(x for x in self.nodes() if key in x.get('name',''))

    def view(self, key):
        m = self.get(key)
        return next(v for v in self.diagram['ownedViews'] if v.get('model',{}).get('$ref') == m['_id'] and v['_type'] in ('UMLActorView','UMLUseCaseView'))

    def remove(self, ids):
        def prune(v):
            if isinstance(v, dict):
                for k,val in list(v.items()):
                    if isinstance(val, dict) and val.get('$ref') in ids:
                        del v[k]
                    else:
                        prune(val)
            elif isinstance(v, list):
                v[:] = [x for x in v if not isinstance(x,dict) or (x.get('_id') not in ids and x.get('$ref') not in ids)]
                for x in v:
                    prune(x)
        prune(self.data)

    def drop(self, r):
        targets = [r] + [v for v in self.diagram['ownedViews'] if v.get('model',{}).get('$ref') == r['_id']]
        ids = {x['_id'] for t in targets for x in walk(t) if '_id' in x}
        self.remove(ids)

    def clean_relations(self):
        groups = {}
        removed = 0
        for r in self.relationships():
            a,b = self.endpoints(r)
            if a == b:
                self.drop(r); removed += 1
                continue
            groups.setdefault((r['_type'],a,b), []).append(r)
        for rs in groups.values():
            displayed = {v.get('model',{}).get('$ref') for v in self.diagram['ownedViews']}
            keep = max(rs, key=lambda r: (r['_id'] in displayed, bool(r.get('condition')), bool(r.get('name'))))
            for field in ('name','condition'):
                if not keep.get(field):
                    value = next((r.get(field) for r in rs if r.get(field)), None)
                    if value:keep[field] = value
            for r in rs:
                if r is not keep:
                    self.drop(r);removed += 1
            views = [v for v in self.diagram['ownedViews'] if v.get('model',{}).get('$ref') == keep['_id']]
            for v in views[1:]:
                self.remove({x['_id'] for x in walk(v) if '_id' in x})
        self.changes.append(f'Removed {removed} duplicate/self relationships; retained user-drawn routes where possible.')

    def rename(self, key, name, documentation=''):
        m = self.get(key); old = m['name'];m['name'] = name
        self.keys[key] = m
        if documentation:m['documentation'] = documentation
        v = self.view(m)
        for x in walk(v):
            if x.get('_type') == 'LabelView' and x.get('text') == old:
                x['text'] = name
        self.changes.append(dict(rename=old,to=name))
        return m

    def add(self, key, name, box, actor=False, documentation=''):
        template_model = next(x for x in self.nodes() if x['_type'] == ('UMLActor' if actor else 'UMLUseCase'))
        template_view = self.view(template_model)
        parent = self.model if actor else self.subject
        m = obj('UMLActor' if actor else 'UMLUseCase',parent['_id'],name=name,ownedElements=[],documentation=documentation)
        parent.setdefault('ownedElements',[]).append(m)
        v = copy.deepcopy(template_view)
        mapping = {x['_id']:uuid.uuid4().hex for x in walk(v) if '_id' in x}
        for x in walk(v):
            if '_id' in x:x['_id'] = mapping[x['_id']]
            if '$ref' in x and x['$ref'] in mapping:x['$ref'] = mapping[x['$ref']]
            if x.get('model',{}).get('$ref') == template_model['_id']:x['model'] = ref(m['_id'])
            x.pop('selected',None)
        dx,dy = box[0]-v['left'],box[1]-v['top']
        for x in walk(v):
            if 'left' in x:x['left'] += dx
            if 'top' in x:x['top'] += dy
        v.update(left=box[0],top=box[1],width=box[2],height=box[3],_parent=ref(self.diagram['_id']))
        if actor:v.pop('containerView',None)
        else:v['containerView'] = ref(self.system['_id'])
        nc = next(x for x in v['subViews'] if x['_type']=='UMLNameCompartmentView')
        nc.update(left=box[0],top=box[1]+(box[3]-70)//2,width=box[2],height=70)
        for x in nc.get('subViews',[]):
            if x.get('_id') == nc.get('nameLabel',{}).get('$ref'):
                x.update(text=name,left=box[0]+12,top=nc['top'],width=box[2]-24,height=90)
        self.diagram['ownedViews'].append(v);self.keys[key] = m
        self.changes.append(dict(added=name))
        return m

    def delete_link(self, a, b, kind=None):
        a,b = self.get(a)['_id'],self.get(b)['_id']
        for r in list(self.relationships()):
            if self.endpoints(r)==(a,b) and (not kind or r['_type']==kind):self.drop(r)

    def link(self, a, b, kind='UMLAssociation', condition='', name=''):
        a,b = self.get(a),self.get(b)
        matches = [r for r in self.relationships() if self.endpoints(r)==(a['_id'],b['_id']) and r['_type']==kind]
        if matches:
            r = matches[0]
            if condition:r['condition'] = condition
        else:
            r = obj(kind,a['_id'],name=name)
            if kind=='UMLAssociation':
                r['end1'] = obj('UMLAssociationEnd',r['_id'],reference=ref(a['_id']),navigable='unspecified')
                r['end2'] = obj('UMLAssociationEnd',r['_id'],reference=ref(b['_id']),navigable='unspecified')
            else:
                r.update(source=ref(a['_id']),target=ref(b['_id']))
                if kind=='UMLExtend':r['condition'] = condition
            a.setdefault('ownedElements',[]).append(r)
        views = [v for v in self.diagram['ownedViews'] if v.get('model',{}).get('$ref')==r['_id']]
        if not views:self.edge_view(r)
        return r

    def edge_view(self, r):
        a,b = (self.index()[i] for i in self.endpoints(r))
        av,bv = self.view(a),self.view(b)
        def attach(v,tx,ty):
            cx,cy=v['left']+v['width']/2,v['top']+v['height']/2
            dx,dy=tx-cx,ty-cy
            f=1/math.sqrt((dx/(v['width']/2))**2+(dy/(v['height']/2))**2)
            return round(cx+dx*f),round(cy+dy*f)
        ac=(av['left']+av['width']/2,av['top']+av['height']/2)
        bc=(bv['left']+bv['width']/2,bv['top']+bv['height']/2)
        start,end=attach(av,*bc),attach(bv,*ac)
        font=av.get('font','Arial;24;0')
        v=obj(r['_type']+'View',self.diagram['_id'],model=ref(r['_id']),tail=ref(av['_id']),head=ref(bv['_id']),
              points=f'{start[0]}:{start[1]};{end[0]}:{end[1]}',lineStyle=1,font=font,parentStyle=False,
              lineColor='#52677A',fontColor='#172B3A',showVisibility=False,showProperty=True,subViews=[])
        if r['_type']=='UMLAssociation':v['showMultiplicity']=False
        labels=[('nameLabel',r.get('name',''),r['_id']),('stereotypeLabel','«include»' if r['_type']=='UMLInclude' else '«extend»' if r['_type']=='UMLExtend' else '',r['_id']),('propertyLabel','',r['_id'])]
        if r['_type']=='UMLAssociation':
            labels += [(key,'',r[endname]['_id']) for key,endname in [('tailRoleNameLabel','end1'),('tailPropertyLabel','end1'),('tailMultiplicityLabel','end1'),('headRoleNameLabel','end2'),('headPropertyLabel','end2'),('headMultiplicityLabel','end2')]]
        for key,text,target in labels:
            label=obj('EdgeLabelView',v['_id'],model=ref(target),hostEdge=ref(v['_id']),text=text,visible=bool(text),
                      font=font,parentStyle=True,left=round((start[0]+end[0])/2)-120,top=round((start[1]+end[1])/2)-30,
                      width=240,height=35,edgePosition=1,alpha=math.pi/2,distance=24,wordWrap=True)
            v['subViews'].append(label);v[key]=ref(label['_id'])
        self.diagram['ownedViews'].append(v)

    def generalize(self, child, parent):
        self.delete_link(parent,child)
        self.delete_link(child,parent)
        self.link(child,parent,'UMLGeneralization')

    def note(self, text, y):
        font=self.system.get('font','Arial;24;0')
        v=obj('UMLTextView',self.diagram['_id'],left=self.system['left']+30,top=y,width=self.system['width']-60,height=180,
              text=text,font=font,fontColor='#334155',wordWrap=True,showShadow=False)
        self.diagram['ownedViews'].append(v)

    def finish(self):
        # Recreate only missing visual links; preserve the user's existing line routing.
        for r in self.relationships():
            if not any(v.get('model',{}).get('$ref')==r['_id'] for v in self.diagram['ownedViews']):self.edge_view(r)
        for x in walk(self.data):
            if x.get('_type') in ('LabelView','EdgeLabelView'):x['parentStyle']=True
        self.route_edges()
        self.system['containedViews']=[ref(v['_id']) for v in self.diagram['ownedViews'] if v.get('containerView',{}).get('$ref')==self.system['_id']]
        self.data['documentation']=self.data.get('documentation','')+'\nĐối chiếu mã nguồn NextCode ngày 08/12/2026. Bản gốc giữ nguyên. Quyền truy cập và điều kiện use case ghi trong documentation của model/quan hệ. Font nhãn kế thừa từ hình.'
        all_objects=list(walk(self.data));ids=[x['_id'] for x in all_objects if '_id' in x];idset=set(ids)
        assert len(ids)==len(idset),'Duplicate IDs'
        assert all(x['$ref'] in idset for x in all_objects if '$ref'in x),'Dangling reference'
        assert len({(r['_type'],*self.endpoints(r)) for r in self.relationships()})==len(self.relationships()),'Duplicate relations'
        assert all(a!=b for a,b in map(self.endpoints,self.relationships())),'Self relationship'
        assert self.file.read_bytes()==self.original,'Source changed'
        self.validate_schema(all_objects)
        OUT.mkdir(parents=True,exist_ok=True)
        (OUT/self.file.name).write_text(json.dumps(self.data,ensure_ascii=False,indent=2),encoding='utf-8')
        self.preview()
        return dict(file=self.file.name,source_sha256=hashlib.sha256(self.original).hexdigest(),actors=sum(x['_type']=='UMLActor' for x in self.nodes()),usecases=sum(x['_type']=='UMLUseCase' for x in self.nodes()),relationships=len(self.relationships()),changes=self.changes)

    def route_edges(self):
        """Route connections around actor/use-case rectangles on a sparse visibility grid."""
        from bisect import bisect_left
        nodes=[v for v in self.diagram['ownedViews'] if v['_type'] in ('UMLActorView','UMLUseCaseView')]
        rects=[(v['left']-12,v['top']-12,v['left']+v['width']+12,v['top']+v['height']+12) for v in nodes]
        xs=set();ys=set();anchors={}
        for v in nodes:
            l,t,w,h=v['left'],v['top'],v['width'],v['height'];cx,cy=l+w/2,t+h/2
            points=[((l,cy),(l-30,cy)),((l+w,cy),(l+w+30,cy)),((cx,t),(cx,t-30)),((cx,t+h),(cx,t+h+30))]
            anchors[v['_id']]=points
            for edge,exit in points:xs.add(exit[0]);ys.add(exit[1])
        xs=sorted(xs);ys=sorted(ys)
        def clear(a,b):
            ax,ay=a;bx,by=b
            for l,t,r,bt in rects:
                if ax==bx:
                    if l<ax<r and max(min(ay,by),t)<min(max(ay,by),bt):return False
                elif ay==by:
                    if t<ay<bt and max(min(ax,bx),l)<min(max(ax,bx),r):return False
            return True
        free={(i,j) for i,x in enumerate(xs) for j,y in enumerate(ys) if not any(l<x<r and t<y<b for l,t,r,b in rects)}
        neighbors={}
        for i,j in free:
            candidates=[]
            for di,dj,axis in ((1,0,0),(-1,0,0),(0,1,1),(0,-1,1)):
                ni,nj=i+di,j+dj
                if (ni,nj) in free and clear((xs[i],ys[j]),(xs[ni],ys[nj])):
                    candidates.append(((ni,nj),abs(xs[ni]-xs[i])+abs(ys[nj]-ys[j]),axis))
            neighbors[(i,j)]=candidates
        usage={}
        for view in self.diagram['ownedViews']:
            if view['_type']not in ('UMLAssociationView','UMLIncludeView','UMLExtendView','UMLGeneralizationView'):continue
            starts=anchors[view['tail']['$ref']];ends=anchors[view['head']['$ref']]
            goals={(bisect_left(xs,p[0]),bisect_left(ys,p[1])):(edge,p) for edge,p in ends}
            distances={};parents={};queue=[]
            for edge,p in starts:
                grid=(bisect_left(xs,p[0]),bisect_left(ys,p[1]));axis=0 if edge[1]==p[1] else 1
                state=(*grid,axis)
                distances[state]=30;parents[state]=(None,edge)
                h=min(abs(p[0]-q[0])+abs(p[1]-q[1]) for _,q in ends)
                heapq.heappush(queue,(30+h,30,state))
            found=None
            while queue:
                _,cost,state=heapq.heappop(queue)
                if cost!=distances.get(state):continue
                i,j,axis=state
                if (i,j) in goals:
                    found=state;break
                for nxt,length,na in neighbors.get((i,j),[]):
                    key=tuple(sorted(((i,j),nxt)))
                    nc=cost+length+(75 if na!=axis else 0)+usage.get(key,0)*18
                    ns=(*nxt,na)
                    if nc<distances.get(ns,float('inf')):
                        distances[ns]=nc;parents[ns]=(state,None)
                        h=min(abs(xs[nxt[0]]-q[0])+abs(ys[nxt[1]]-q[1]) for _,q in ends)
                        heapq.heappush(queue,(nc+h,nc,ns))
            assert found is not None,'No safe connection route'
            endedge,_=goals[found[:2]]
            route=[endedge];state=found
            grids=[]
            while state:
                i,j,_=state;grids.append((i,j));route.append((xs[i],ys[j]));previous,firstedge=parents[state]
                if previous is None:route.append(firstedge)
                state=previous
            for a,b in zip(grids,grids[1:]):
                key=tuple(sorted((a,b)));usage[key]=usage.get(key,0)+1
            route.reverse();simplified=[]
            for p in route:
                if simplified and p==simplified[-1]:continue
                if len(simplified)>1:
                    a,b=simplified[-2:]
                    if a[0]==b[0]==p[0] or a[1]==b[1]==p[1]:simplified.pop()
                simplified.append(p)
            view['points']=';'.join(f'{round(x)}:{round(y)}' for x,y in simplified)
            # The label sits at the middle of the longest segment, away from endpoints.
            a,b=max(zip(simplified,simplified[1:]),key=lambda ab:abs(ab[0][0]-ab[1][0])+abs(ab[0][1]-ab[1][1]))
            cx,cy=(a[0]+b[0])/2,(a[1]+b[1])/2
            for label in view.get('subViews',[]):
                if label.get('_type')=='EdgeLabelView':label.update(left=round(cx)-150,top=round(cy)-36,width=300,height=55)
        self.changes.append('Routed all associations/include/extend/generalization lines around actor and use-case shapes.')

    def validate_schema(self, all_objects):
        meta={}
        for p in [Path(r'C:\Program Files\StarUML\resources\default\metamodel.json'),Path(r'C:\Program Files\StarUML\extensions\essential\uml\metamodel.json')]:
            if p.exists():meta.update(json.loads(p.read_text(encoding='utf-8')))
        if not meta:return
        for x in all_objects:
            if '_type'not in x:continue
            kind=x['_type'];attrs={}
            assert kind in meta,kind
            while kind:
                definition=meta[kind];attrs.update({a['name']:a for a in definition.get('attributes',[])});kind=definition.get('super')
            for k,v in x.items():
                assert k=='_type' or k in attrs,(x['_type'],k)

    def preview(self):
        QA.mkdir(parents=True,exist_ok=True)
        nodes=[v for v in self.diagram['ownedViews'] if v['_type'] in ('UMLUseCaseView','UMLActorView')]
        views=self.diagram['ownedViews'];idx=self.index()
        minx=min(v['left'] for v in nodes)-80;miny=min(self.system['top'],min(v['top'] for v in nodes))-60
        maxx=max(v['left']+v['width'] for v in nodes)+80
        maxy=self.system['top']+self.system['height']+70
        scale=min(1.0,2400/max(maxx-minx,maxy-miny))
        im=Image.new('RGB',(round((maxx-minx)*scale),round((maxy-miny)*scale)),'white');draw=ImageDraw.Draw(im)
        def pt(x,y):return ((x-minx)*scale,(y-miny)*scale)
        def text(value,x,y,size=24,center=True):
            font=ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf',max(8,round(size*scale)))
            draw.multiline_text(pt(x,y),value,font=font,fill='#172b3a',anchor='mm' if center else 'la',align='center' if center else 'left',spacing=max(2,round(5*scale)))
        s=self.system
        draw.rectangle([pt(s['left'],s['top']),pt(s['left']+s['width'],s['top']+s['height'])],outline='#64748b',width=2)
        title=idx[s['model']['$ref']].get('name','')
        text(title,s['left']+s['width']/2,s['top']+30,size=20)
        for v in views:
            if v['_type']not in ('UMLAssociationView','UMLIncludeView','UMLExtendView','UMLGeneralizationView'):continue
            points=[tuple(map(float,p.split(':'))) for p in v.get('points','').split(';') if ':'in p]
            if len(points)<2:continue
            draw.line([pt(*p) for p in points],fill='#64748b',width=max(1,round(2*scale)))
            r=idx[v['model']['$ref']]
            if r['_type']!='UMLAssociation':
                x,y=points[-1];px,py=points[-2];a=math.atan2(y-py,x-px)
                tri=[pt(x,y),pt(x-18*math.cos(a-0.45),y-18*math.sin(a-0.45)),pt(x-18*math.cos(a+0.45),y-18*math.sin(a+0.45))]
                draw.polygon(tri,fill='white' if r['_type']=='UMLGeneralization' else '#64748b',outline='#64748b')
                if r['_type'] in ('UMLInclude','UMLExtend'):
                    p=points[len(points)//2];text('«'+('include' if r['_type']=='UMLInclude' else 'extend')+'»',p[0],p[1]-20,size=18)
        for v in nodes:
            x,y,w,h=v['left'],v['top'],v['width'],v['height'];name=idx[v['model']['$ref']]['name'];size=int(float(v.get('font','Arial;24;0').split(';')[1]))
            if v['_type']=='UMLUseCaseView':
                draw.ellipse([pt(x,y),pt(x+w,y+h)],fill='#f7fbff',outline='#315a7d',width=2)
                text(name,x+w/2,y+h/2,size=size)
            else:
                cx=x+w/2
                draw.ellipse([pt(cx-18,y+5),pt(cx+18,y+41)],outline='#315a7d',width=2)
                for a,b in [((cx,y+41),(cx,y+100)),((cx-45,y+65),(cx+45,y+65)),((cx,y+100),(cx-40,y+135)),((cx,y+100),(cx+40,y+135))]:draw.line([pt(*a),pt(*b)],fill='#315a7d',width=2)
                text(name,cx,y+170,size=size)
        for v in views:
            if v['_type']=='UMLTextView':text(v.get('text',''),v['left'],v['top'],size=20,center=False)
        im.save(QA/(self.file.stem+'.png'))

def shared_ai(d,box,provider_box,label):
    d.add('UC24',label,box,documentation='ChatController POST /api/v1/chat/stream; ChatService; ChatReadService; ChatStaffService; ChatIdentityGuard. Chỉ đọc dữ liệu; không thực hiện đăng ký, thanh toán, thay đổi tiến độ. Quyền do backend kiểm tra mỗi lượt.')
    d.add('AI','Dịch vụ mô hình AI\n(Gemini / OpenAI)',provider_box,actor=True)
    d.link('UC24','AI')

def overview(d):
    d.rename('UC19','UC19\nQuản lý trạng thái\nkhóa học (theo vai trò)', 'Giảng viên phụ trách chỉ gửi duyệt/thu hồi. Admin còn duyệt, từ chối, ẩn và duyệt lại khóa ẩn. course-manage.controller.ts; transitionCourse().')
    d.rename('UC21','UC21\nKiểm duyệt báo cáo\n2 tuyến, theo thẩm quyền', 'Giảng viên: DISMISS, DELETE_AND_REMIND, ESCALATE trong khóa phụ trách. Admin: DISMISS, DELETE_AND_REMIND, APPLY_PENALTY; 4 cấp chế tài; không chuyển cấp.')
    # Two existing boxes overlap by 11 px; move only the purchase box within its gap.
    v=d.view('UC09')
    for part in walk(v):
        if 'top' in part:part['top'] += 24
    # Remove redundant preview labels that could be read as normal student progress writes.
    for role in ('Giảng viên','Quản trị viên'):
        for uc in ('UC11','UC12'):
            r=d.link(role,uc);r['name']='Xem thử, không ghi tiến độ'
    d.add('Accountant','Kế toán\n(Accountant)',(1950,4760,250,230),actor=True,documentation='Role.ACCOUNTANT; OrdersController quản lý/đồng bộ/hủy/xác nhận đơn; chat finance_summary. Không có quyền quản lý chương trình giảm giá.')
    for uc in ('UC02','UC04','UC05','UC06','UC07','UC22'):d.link('Accountant',uc)
    shared_ai(d,(2650,4800,560,240),(4700,4810,310,240),'UC24\nHỏi trợ lý AI NextCode\n(tra cứu theo quyền)')
    for role in ('Khách vãng lai','Học viên','Giảng viên','Quản trị viên','Accountant'):d.link(role,'UC24')
    d.add('UC25','UC25\nQuản lý chương trình\n& mã giảm giá',(3410,4800,560,240),documentation='CouponsController chỉ ADMIN; tạo/sửa chính sách, phát hành mã, trạng thái, xóa mềm/khôi phục và lịch sử sử dụng.')
    d.link('Quản trị viên','UC25')
    # Public catalog/verification is available to all roles, including staff.
    for role in ('Giảng viên','Quản trị viên'):
        for uc in ('UC06','UC07'):d.link(role,uc)
    d.system['height']=4300
    d.note('Phân quyền: GV chỉ biên soạn/gửi duyệt và kiểm duyệt trong phạm vi phụ trách.\nAdmin quản lý khuyến mãi và áp dụng chế tài 4 cấp; kế toán quản lý thanh toán.\nChatbot chỉ tra cứu, không ghi nghiệp vụ; khách không được xem dữ liệu cá nhân.',5200)

def student(d):
    d.rename('UC02','UC02\nĐăng nhập, làm mới phiên\n& đăng xuất')
    d.rename('Xác thực mã OTP Email','Gửi & xác thực\nmã OTP qua email')
    d.rename('Khởi tạo liên kết &','Lấy liên kết thanh toán\n& mã VietQR payOS')
    d.delete_link('UC10','UC08')
    d.delete_link('UC11','Mở khóa bài giảng kế tiếp')
    d.delete_link('UC12','Mở khóa bài giảng kế tiếp')
    d.delete_link('UC13','Mở khóa bài giảng kế tiếp')
    d.link('Mở khóa bài giảng kế tiếp','UC11','UMLExtend','Bài hiện tại COMPLETED và còn bài kế tiếp')
    d.link('UC12','UC11','UMLExtend','Bài có quiz; nếu có video thì đã xem tối thiểu 60% thời lượng')
    d.rename('UC13','UC13\nXem, tải & in\nchứng chỉ cá nhân')
    d.add('IssueCertificate','Cấp chứng chỉ\nhoàn thành tự động',(3208,4535,500,180),documentation='EnrollmentsService.completeLessonAndAdvance gọi CertificatesService.issueForEnrollment khi hoàn thành khóa; không phải mở rộng thao tác mở bài kế tiếp.')
    d.link('IssueCertificate','UC11','UMLExtend','Hoàn thành 100% khóa học')
    d.rename('Áp dụng mã giảm giá','Chọn hoặc nhập\nmã giảm giá hợp lệ')
    d.link('Áp dụng mã giảm giá','UC09','UMLExtend','Học viên chọn hoặc nhập mã giảm giá')
    d.add('Offers','Xem ưu đãi đủ điều kiện\náp dụng cho đơn hàng',(3208,4740,500,180))
    d.link('Offers','UC09','UMLExtend','Học viên xem danh sách ưu đãi')
    d.add('ValidateCoupon','Kiểm tra điều kiện\n& lượt sử dụng mã',(3208,4950,500,180),documentation='CouponsService.quote/assertEligible; kiểm tra mã/cha ACTIVE, hạn dùng, khóa áp dụng, người nhận, đơn tối thiểu và giới hạn sử dụng. Xem trước không giữ lượt; giữ lượt khi tạo đơn.')
    d.link('Áp dụng mã giảm giá','ValidateCoupon','UMLInclude')
    shared_ai(d,(2500,5260,510,220),(3980,5270,290,230),'UC24\nHỏi trợ lý AI NextCode')
    d.add('PublicChat','Tra cứu khóa học công khai\n& hướng dẫn sử dụng',(3208,5230,500,190))
    d.add('PersonalChat','Tra cứu khóa đã đăng ký,\ntiến độ, đơn & chứng chỉ của tôi',(3208,5460,500,210))
    d.generalize('PublicChat','UC24');d.generalize('PersonalChat','UC24')
    d.link('Khách vãng lai','PublicChat');d.link('Học viên','UC24')
    d.system['height']=3920
    d.note('PRO: chỉ cấp quyền học khi đơn COMPLETED; không mở rộng đăng ký khóa FREE.\nMã được giữ lượt khi tạo đơn, trả lượt khi hủy/hết hạn/lỗi tạo QR.\nQuiz: 1 câu cần đúng 100%; từ 2 câu cần >=70%. Chatbot chỉ đọc dữ liệu được phép.',5750)

def instructor(d):
    d.rename('UC19','UC19a\nGửi duyệt khóa học\n(DRAFT → PENDING)')
    d.add('Withdraw','UC19b\nThu hồi yêu cầu duyệt\n(PENDING → DRAFT)',(1110,1835,500,190),documentation='withdrawCourse không chạy getCourseReadiness; tách khỏi gửi duyệt.')
    d.link('Giảng viên','Withdraw')
    for child in ('Quản lý & sắp xếp','Quản lý & sắp xếp Bài giảng','Quản lý câu hỏi'):
        # Resolve the chapter explicitly: the two names share a prefix.
        if child=='Quản lý & sắp xếp':m=next(x for x in d.nodes() if 'Chương (Chapter)'in x['name'])
        else:m=d.get(child)
        d.generalize(m,'UC18')
    d.delete_link('Quản lý câu hỏi','Quản lý & sắp xếp Bài giảng')
    for action,condition in [('Bỏ qua báo cáo','Chọn DISMISS'),('Ẩn nội dung vi phạm','Chọn DELETE_AND_REMIND'),('Chuyển cấp báo cáo','Chọn ESCALATE')]:
        d.link(action,'UC21','UMLExtend',condition)
    shared_ai(d,(560,2080,530,220),(1890,2080,300,240),'UC24\nHỏi trợ lý AI về khóa phụ trách,\nhọc viên & báo cáo trong phạm vi')
    d.link('Giảng viên','UC24')
    d.system['height']=2360
    d.note('Chỉ giảng viên phụ trách được sửa nội dung và theo dõi học viên của khóa.\nReadiness chỉ bắt buộc khi GỬI duyệt; thu hồi không kiểm tra điều kiện này.\nTuyến 1 không áp dụng chế tài tài khoản; có thể chuyển báo cáo lên Admin.',2370)

def admin(d):
    d.rename('UC18','UC18 / UC11 / UC12\nBiên soạn nội dung\n& xem thử mọi khóa học')
    d.rename('UC19','UC19\nQuản lý duyệt & hiển thị\nkhóa học')
    d.rename('Từ chối kèm lý do','Từ chối khóa chờ duyệt\n(PENDING → DRAFT)')
    d.rename('Áp dụng thang xử phạt','Áp dụng chế tài 4 cấp\n(nhắc nhở / cấm bình luận\n/ khóa tài khoản)', 'computePenalty: 1–3 nhắc nhở; 4–6 cấm 24h; 7–10 cấm 7 ngày + cảnh cáo; >10 hoặc nghiêm trọng khóa tài khoản.')
    d.rename('Xác nhận thanh toán thủ công','Xác nhận thanh toán\nthủ công', 'confirmOrderManually ghi giao dịch MANUAL, không gọi API payOS. Cấp quyền học chỉ khi hoàn tất đơn; nếu lượt mã đã được trả thì ghi paymentReviewReason và dừng cấp quyền.')
    d.delete_link('Xác nhận thanh toán thủ công','Cổng thanh toán')
    for child,parent in [('Tạo khóa học nền','UC17'),('Chỉnh sửa thông tin nền','UC17'),('Phê duyệt xuất bản','UC19'),('Từ chối kèm lý do','UC19'),('Tạo tài khoản mới','UC23'),('Phân quyền vai trò','UC23')]:d.generalize(child,parent)
    d.add('Hide','Ẩn khóa đang xuất bản\n(APPROVED → HIDDEN)',(730,1980,450,180))
    d.generalize('Hide','UC19')
    d.add('Submit','Gửi duyệt khóa nháp\n(DRAFT → PENDING)',(1240,1980,450,180))
    d.generalize('Submit','UC19')
    d.add('Withdraw','Thu hồi yêu cầu duyệt\n(PENDING → DRAFT)',(730,2220,450,180))
    d.generalize('Withdraw','UC19')
    d.add('Readiness','Kiểm tra điều kiện\nsẵn sàng của khóa học',(1240,2220,450,180))
    d.link('Submit','Readiness','UMLInclude');d.link('Phê duyệt xuất bản','Readiness','UMLInclude')
    d.add('UC25','UC25\nQuản lý chương trình\n& mã giảm giá',(730,2500,450,190))
    d.link('Quản trị viên','UC25')
    entries=[('Campaign','Tạo / sửa chính sách\nchương trình khuyến mãi',2500),('Codes','Phát hành mã công khai, riêng\nhoặc gán học viên / sinh hàng loạt',2740),('CouponStatus','Đổi trạng thái; xóa mềm\n& khôi phục chương trình / mã',2980),('CouponHistory','Xem lịch sử sử dụng mã\n& số liệu đã dùng / đang giữ',3220)]
    for key,name,y in entries:
        d.add(key,name,(1240,y,450,190));d.generalize(key,'UC25')
    d.add('Dismiss','Bỏ qua báo cáo\n(DISMISS)',(730,2790,450,180));d.link('Dismiss','UC21','UMLExtend','Chọn DISMISS')
    d.add('Remind','Ẩn nội dung & nhắc nhở\n(DELETE_AND_REMIND)',(730,3030,450,180));d.link('Remind','UC21','UMLExtend','Chọn DELETE_AND_REMIND')
    d.link('Áp dụng thang xử phạt','UC21','UMLExtend','Chọn APPLY_PENALTY')
    shared_ai(d,(730,3500,530,220),(1840,3500,300,240),'UC24\nHỏi trợ lý AI\n(số liệu quản trị theo quyền)')
    d.link('Quản trị viên','UC24')
    d.system['height']=3760
    d.note('Tam giác rỗng: use case chuyên biệt, không phải mọi thao tác đều bắt buộc cùng lúc.\nChính sách khuyến mãi bị khóa khi phát hành mã; xóa là xóa mềm, giữ lịch sử.\nĐối soát thủ công không gọi payOS; không tự cấp quyền nếu lượt mã đã được trả.',3790)

def main():
    sys.stdout.reconfigure(encoding='utf-8')
    report=[]
    for number,change in enumerate((overview,student,instructor,admin),1):
        path=next(SOURCE.glob(f'{number:02d}_*.mdj'))
        d=Diagram(path);change(d);result=d.finish();report.append(result)
        print(path.name,result['actors'],'actors',result['usecases'],'use cases',result['relationships'],'relationships; valid')
    (OUT/'changes.json').write_text(json.dumps(dict(date='2026-12-08',source='Current NextCode controllers/services; source files unchanged',diagrams=report),ensure_ascii=False,indent=2),encoding='utf-8')

if __name__=='__main__':main()
