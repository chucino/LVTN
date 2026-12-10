"""Update the supplied class model and description without overwriting the originals."""
from pathlib import Path
import copy
import hashlib
import json
import math
import re
import subprocess
import sys
from PIL import ImageFont
from generate import uid, ref, entity, walk

ROOT=Path(__file__).resolve().parents[2]
SOURCE=Path(r'C:\Users\congchuc\OneDrive - zzz\đề tài luận văn\class\class')
OUT=SOURCE/'updated_20261208'
QA=Path(__file__).resolve().parent/'class-review-20261208'
META=json.loads((QA/'source-metadata.json').read_text(encoding='utf-8'))
DECL=META['declarations']
SERVICES=['AuthService','UsersService','MailService','CoursesService','CourseManageService','UploadsService','EnrollmentsService','CertificatesService','OrdersService','PayosService','QuestionsService','ReviewsService','JwtAuthGuard','RolesGuard','CouponsService','ChatController','ChatIdentityGuard','ChatService','ChatReadService','ChatStaffService','ChatContextService','ChatProvider','ProviderSession']
NEW_DATA=['CouponCampaign','CouponCode','CouponRedemption','CouponSnapshot','CouponContext','CouponQuote','ChatContext','ChatCourseRef','ChatListingContext','ProviderConfig']
INLINE={
 'CouponSnapshot':[('campaignName','string'),('code','string'),('discountType','DiscountType'),('discountValue','number'),('maxDiscountAmount','number | null'),('minOrderAmount','number')],
 'ChatCourseRef':[('id','string'),('title','string'),('instructorName','string [0..1]')],
 'ChatListingContext':[('kind','string'),('query','string'),('seenIds','string[]'),('courseType',"'ANY' | 'FREE' | 'PRO' [0..1]"),('courseIds','string[] [0..1]'),('instructorName','string [0..1]')],
}

def typ(value):
    value=value.replace('Types.ObjectId','ObjectId').replace('CampaignData','CouponCampaign').replace('CodeData','CouponCode')
    if value=='string':return 'String'
    if value=='string[]':return 'List<String>'
    if value=='ObjectId[]':return 'List<ObjectId>'
    return value

def field_type(field):
    value=field['type']
    if value=='unknown':
        init=field.get('initializer','')
        if init in ('false','true'):value='boolean'
        elif init.startswith('new '):value=init[4:].split('(')[0]
    return typ(value)+(' [0..1]' if field.get('optional') else '')

def get_declaration(name):
    if name in INLINE:
        return dict(name=name,kind='inline structure',file='src/modules/chat/chat.context.ts' if name.startswith('Chat') else 'src/modules/coupons/coupons.service.ts',fields=[dict(name=n,type=t,visibility='public') for n,t in INLINE[name]],methods=[],indexes=[])
    result=copy.deepcopy(DECL[name])
    overrides={('ChatContext','refs'):'List<ChatCourseRef>',('ChatContext','listing'):'ChatListingContext',('CouponQuote','snapshot'):'CouponSnapshot'}
    for f in result['fields']:
        if (name,f['name']) in overrides:f['type']=overrides[name,f['name']]
    return result

class Update:
    def __init__(self):
        self.original_mdj=(SOURCE/'So_Do_Lop_NextCode.mdj').read_bytes()
        self.original_md=(SOURCE/'So_Do_Lop_Moi.md').read_bytes()
        self.data=json.loads(self.original_mdj.decode('utf-8-sig'))
        self.model=next(x for x in walk(self.data) if x.get('_type')=='UMLModel')
        self.changes=[]
        self.classes={x['name']:x for x in walk(self.data) if x.get('_type') in ('UMLClass','UMLInterface')}
        self.diagrams=[x for x in walk(self.data) if x.get('_type')=='UMLClassDiagram']

    def ix(self):return {x['_id']:x for x in walk(self.data) if '_id'in x}
    def relations(self):return [x for x in walk(self.data) if x.get('_type') in ('UMLAssociation','UMLDependency')]
    def endpoints(self,r):
        return (r['end1']['reference']['$ref'],r['end2']['reference']['$ref']) if r['_type']=='UMLAssociation' else (r['source']['$ref'],r['target']['$ref'])
    def drop(self,items):
        ids={x['_id'] for item in items for x in walk(item) if '_id'in x}
        def prune(v):
            if isinstance(v,list):
                v[:]=[x for x in v if not isinstance(x,dict) or (x.get('_id')not in ids and x.get('$ref')not in ids)]
                for x in v:prune(x)
            elif isinstance(v,dict):
                for k,x in list(v.items()):
                    if isinstance(x,dict) and x.get('$ref')in ids:del v[k]
                    else:prune(x)
        prune(self.data)
    def drop_model(self,name):
        m=self.classes[name];targets=[m]
        for r in self.relations():
            if m['_id'] in self.endpoints(r):targets.append(r)
        ids={x['_id'] for t in targets for x in walk(t) if '_id'in x}
        targets += [v for g in self.diagrams for v in g.get('ownedViews',[]) if v.get('model',{}).get('$ref') in ids]
        self.drop(targets);del self.classes[name]
    def clean(self):
        for name in ('BuiltinCouponRule','Class1','Class2'):
            if name in self.classes:self.drop_model(name);self.changes.append('Removed obsolete/non-project '+name)
        groups={}
        for r in self.relations():
            a,b=self.endpoints(r);ix=self.ix();names={ix[a].get('name'),ix[b].get('name')}
            if names=={'User','Otp'}:
                self.drop([r]+[v for g in self.diagrams for v in g.get('ownedViews',[]) if v.get('model',{}).get('$ref')==r['_id']]);continue
            # The three user/report roles are independent associations, not duplicates.
            role=r.get('name','') if names=={'User','Report'} else ''
            groups.setdefault((r['_type'],tuple(sorted((a,b))),role),[]).append(r)
        removed=0
        for rs in groups.values():
            def score(r):
                if r['_type']!='UMLAssociation':return 0
                return sum(bool(r[e].get('multiplicity'))*4+(r[e].get('aggregation')=='composite')*8 for e in ('end1','end2')) + bool(re.search('[a-zA-Z]',r.get('name','')))
            keep=max(rs,key=score)
            for r in rs:
                if r is keep:continue
                # Preserve the geometry of duplicate views, reconnecting to the canonical model.
                a,b=self.endpoints(r);ka,kb=self.endpoints(keep)
                for g in self.diagrams:
                    for v in g.get('ownedViews',[]):
                        if v.get('model',{}).get('$ref')!=r['_id']:continue
                        v['model']=ref(keep['_id'])
                        replacements={r['_id']:keep['_id']}
                        if r['_type']=='UMLAssociation':
                            replacements.update({r['end1']['_id']:keep['end1' if a==ka else 'end2']['_id'],r['end2']['_id']:keep['end2' if b==kb else 'end1']['_id']})
                        if a!=ka:v['head'],v['tail']=v['tail'],v['head'];v['points']=';'.join(reversed(v['points'].split(';')))
                        for x in walk(v):
                            if '$ref'in x and x['$ref']in replacements:x['$ref']=replacements[x['$ref']]
                self.drop([r]);removed+=1
        for g in self.diagrams:
            seen=set();extra=[]
            for v in g.get('ownedViews',[]):
                if v['_type']not in ('UMLAssociationView','UMLDependencyView'):continue
                mid=v.get('model',{}).get('$ref')
                if mid in seen:extra.append(v)
                seen.add(mid)
            self.drop(extra)
        self.changes.append(f'Consolidated {removed} duplicate relationship models, keeping distinct User/Report roles and valid original logic.')

    def add_class(self,name,stereotype):
        m=entity('UMLClass',self.model['_id'],name=name,stereotype=stereotype,attributes=[],operations=[],ownedElements=[])
        self.model['ownedElements'].append(m);self.classes[name]=m
        return m

    def fill(self,name,full=False):
        m=self.classes[name];decl=get_declaration(name)
        fields=decl['fields']
        if name in ('CouponCampaign','CouponCode','CouponRedemption'):fields=[dict(name='_id',type='ObjectId',visibility='public')]+fields
        old={x['name']:x for x in m.get('attributes',[])}
        new=[]
        for f in fields:
            attr=old.get(f['name']) or entity('UMLAttribute',m['_id'],name=f['name'])
            attr.update(type=field_type(f),visibility=f.get('visibility','public'),isReadOnly=f.get('readonly',False),documentation=f.get('schema',''))
            new.append(attr)
        if full:m['attributes']=new
        else:
            for attr in new:
                if attr['name'] not in old:m.setdefault('attributes',[]).append(attr)
            if name=='Report':next(x for x in m['attributes'] if x['name']=='moderationNote')['type']='String | null'
        if name in SERVICES:
            oldops={x['name']:x for x in m.get('operations',[])};ops=[]
            for method in decl['methods']:
                op=oldops.get(method['name']) or entity('UMLOperation',m['_id'],name=method['name'])
                op.update(visibility=method['visibility'],parameters=[])
                for p in method['params']:
                    op['parameters'].append(entity('UMLParameter',op['_id'],name=p['name'],type=field_type(p),direction='in'))
                if method['returnType']:op['parameters'].append(entity('UMLParameter',op['_id'],name='',type=typ(method['returnType']),direction='return'))
                op['documentation']=method['name']+'('+', '.join(p['name']+': '+p['type'] for p in method['params'])+')'
                ops.append(op)
            m['operations']=ops
        m['documentation']=decl['file']+'; '+('collection độc lập; xóa mềm không tạo cascade' if name.startswith('Coupon') and name in ('CouponCampaign','CouponCode','CouponRedemption') else decl['kind'])

    def relation(self,a,b,label,am='',bm='',kind='association'):
        aa,bb=self.classes[a],self.classes[b]
        for r in self.relations():
            if self.endpoints(r)==(aa['_id'],bb['_id']) and r.get('name')==label:return r
        if kind=='dependency':r=entity('UMLDependency',aa['_id'],name=label,source=ref(aa['_id']),target=ref(bb['_id']))
        else:
            r=entity('UMLAssociation',aa['_id'],name=label)
            r['end1']=entity('UMLAssociationEnd',r['_id'],reference=ref(aa['_id']),multiplicity=am,aggregation='composite' if kind=='composition' else 'none',navigable='unspecified')
            r['end2']=entity('UMLAssociationEnd',r['_id'],reference=ref(bb['_id']),multiplicity=bm,navigable='unspecified')
        aa.setdefault('ownedElements',[]).append(r);return r

    def update_members_and_relations(self):
        for name in NEW_DATA:
            stereo='Collection' if name in ('CouponCampaign','CouponCode','CouponRedemption') else 'CollectionInterface' if name=='ChatContext' else 'InlineStructure' if name in INLINE else 'interface'
            self.add_class(name,stereo);self.fill(name,True)
        for name in SERVICES:
            if name not in self.classes:self.add_class(name,'Controller' if name.endswith('Controller') else 'Guard' if name.endswith('Guard') else 'RuntimeSession' if name=='ProviderSession' else 'Service')
            self.fill(name,True)
        self.fill('Order');self.fill('Report')
        self.classes['Order']['documentation']+='; couponSnapshot là bản sao chính sách; paymentReviewReason chặn cấp quyền tự động nếu lượt mã đã trả.'
        self.classes['ChatContext']['documentation']+='; collection chat_contexts dùng MongoDB Connection trực tiếp; _id ghép owner:conversationId, owner có thể là userId:role hoặc guest HMAC. Không có userId FK và không lưu tin nhắn đầy đủ. TTL 24 giờ.'
        for a,b,label,am,bm,kind in [
            ('CouponCampaign','CouponCode','campaignId','1','0..*','association'),
            ('CouponCampaign','CouponRedemption','campaignId','1','0..*','association'),
            ('CouponCode','CouponRedemption','couponId','1','0..*','association'),
            ('Order','CouponRedemption','orderId unique','1','0..1','association'),
            ('User','CouponRedemption','userId','1','0..*','association'),
            ('User','CouponCode','assignedUserId','0..1','0..*','association'),
            ('Course','CouponCampaign','applicableCourseIds; empty = all','0..*','0..*','association'),
            ('CouponCampaign','Order','campaignId','0..1','0..*','association'),
            ('CouponCode','Order','couponId','0..1','0..*','association'),
            ('Order','CouponSnapshot','couponSnapshot (copied value)','1','0..1','composition'),
            ('CouponQuote','CouponSnapshot','snapshot','1','1','composition'),
            ('CouponQuote','CouponCampaign','campaign (transient result)','0..*','1','association'),
            ('CouponQuote','CouponCode','coupon (transient result)','0..*','1','association'),
            ('ChatContext','ChatCourseRef','refs','1','0..*','composition'),
            ('ChatContext','ChatListingContext','listing','1','0..1','composition'),
            ('Course','ChatCourseRef','id (logical snapshot reference)','0..1','0..*','association'),
        ]:self.relation(a,b,label,am,bm,kind)
        for target in ('CouponCampaign','CouponCode'):
            for field in ('createdBy','updatedBy','deletedBy'):self.relation('User',target,field,'0..1' if field=='deletedBy' else '1','0..*')
        self.relation('OrdersService','CouponsService','couponsService')
        self.relation('QuestionsService','RefreshToken','revokes sessions on penalty',kind='dependency')
        for name in SERVICES[14:]:
            for f in get_declaration(name)['fields']:
                target=f['type'].strip().split(' | ')[0]
                model=re.search(r'Model<(\w+)>',target)
                if model:
                    target=model[1].removesuffix('Document')
                    if target in self.classes:self.relation(name,target,f['name']+' (Model)',kind='dependency')
                elif target in self.classes:self.relation(name,target,f['name'])
        for service,targets in [('ChatReadService',['User','Course','Enrollment','LessonProgress','Order','Certificate']),('ChatStaffService',['User','Course','Enrollment','Order','Report']),('ChatContextService',['ChatContext'])]:
            for target in targets:self.relation(service,target,'read' if service!='ChatContextService' else 'load/save/TTL',kind='dependency')
        for a,b,label in [('ChatController','ChatIdentityGuard','UseGuards'),('ChatService','ProviderSession','per-run invocation'),('ChatProvider','ProviderSession','session() creates'),('ChatProvider','ProviderConfig','configuration/create'),('CouponsService','CouponContext','quote/reserve input'),('CouponsService','CouponQuote','quote/reserve output'),('OrdersService','CouponQuote','pricing and snapshot')]:self.relation(a,b,label,kind='dependency')
        existing_enums={x['name']:x for x in walk(self.data) if x.get('_type')=='UMLEnumeration'}
        for name in ('CampaignStatus','DiscountType','CouponCodeStatus','RedemptionStatus'):
            e=entity('UMLEnumeration',self.model['_id'],name=name,literals=[])
            e['literals']=[entity('UMLEnumerationLiteral',e['_id'],name=v) for v in META['enums'][name]['values']]
            self.model['ownedElements'].append(e)
        self.changes.append('Added coupon collections, snapshot/quote/context structures, chatbot classes and verified service dependencies; added four exported enums.')

    def class_view(self,name,g,x,y,font='Arial;14;0',width=None):
        m=self.classes[name];size=float(font.split(';')[1]);row=math.ceil(size*1.3)
        attrlines=[('+' if a.get('visibility','public')=='public' else '-')+a['name']+': '+a.get('type','') for a in m.get('attributes',[])]
        oplines=[('+' if o.get('visibility','public')=='public' else '-')+o['name']+'()' for o in m.get('operations',[])]
        measure=ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf',round(size))
        width=max(width or 310,math.ceil(max((measure.getlength(s) for s in [name]+attrlines+oplines),default=250))+24)
        height=60+row*(len(attrlines)+len(oplines))
        v=entity('UMLClassView',g['_id'],model=ref(m['_id']),left=round(x),top=round(y),width=width,height=height,font=font,parentStyle=False,
                 lineColor='#334155',fillColor='#ffffff',showShadow=False,subViews=[],suppressOperations=not bool(oplines),showOperationSignature=False)
        top=round(y)
        for key,kind,lines,members in [('nameCompartment','UMLNameCompartmentView',[name],None),('attributeCompartment','UMLAttributeCompartmentView',attrlines,m.get('attributes',[])),('operationCompartment','UMLOperationCompartmentView',oplines,m.get('operations',[])),('receptionCompartment','UMLReceptionCompartmentView',[],None),('templateParameterCompartment','UMLTemplateParameterCompartmentView',[],None)]:
            h=40 if key=='nameCompartment' else len(lines)*row+10
            c=entity(kind,v['_id'],model=ref(m['_id']),left=v['left'],top=top,width=width,height=h,font=font,parentStyle=True,subViews=[])
            if key in ('receptionCompartment','templateParameterCompartment'):c['visible']=False
            if key=='nameCompartment':
                for k,text,visible in [('nameLabel',name,True),('stereotypeLabel','',False),('namespaceLabel','',False),('propertyLabel','',False)]:
                    l=entity('LabelView',c['_id'],text=text,visible=visible,left=v['left']+6,top=top+6,width=width-12,height=row,font=font,parentStyle=True)
                    c['subViews'].append(l);c[k]=ref(l['_id'])
            elif members is not None:
                for i,(text,member) in enumerate(zip(lines,members)):
                    l=entity('UMLAttributeView' if key=='attributeCompartment' else 'UMLOperationView',c['_id'],model=ref(member['_id']),text=text,left=v['left']+6,top=top+5+i*row,width=width-12,height=row,font=font,parentStyle=True,horizontalAlignment=0)
                    c['subViews'].append(l)
            v['subViews'].append(c);v[key]=ref(c['_id']);top+=h
        return v

    def edge_view(self,r,g,views):
        a,b=self.endpoints(r);av,bv=views[a],views[b]
        x1,y1=av['left']+av['width']/2,av['top']+av['height']/2
        x2,y2=bv['left']+bv['width']/2,bv['top']+bv['height']/2
        v=entity(r['_type']+'View',g['_id'],model=ref(r['_id']),tail=ref(av['_id']),head=ref(bv['_id']),lineStyle=1,points=f'{x1}:{y1};{x2}:{y2}',font='Arial;12;0',parentStyle=False,showShadow=False,showVisibility=False,subViews=[])
        if a==b:
            right=av['left']+av['width'];ya=av['top']+av['height']*.3;yb=av['top']+av['height']*.7
            v['points']=f'{right}:{ya};{right+150}:{ya};{right+150}:{yb};{right}:{yb}'
        labels=[('nameLabel',r.get('name',''),r['_id']),('stereotypeLabel','',r['_id']),('propertyLabel','',r['_id'])]
        if r['_type']=='UMLAssociation':
            labels += [('tailMultiplicityLabel',r['end1'].get('multiplicity',''),r['end1']['_id']),('headMultiplicityLabel',r['end2'].get('multiplicity',''),r['end2']['_id'])]+[(k,'',r[e]['_id']) for k,e in [('tailRoleNameLabel','end1'),('tailPropertyLabel','end1'),('headRoleNameLabel','end2'),('headPropertyLabel','end2')]]
        for key,text,model in labels:
            l=entity('EdgeLabelView',v['_id'],model=ref(model),hostEdge=ref(v['_id']),text=text,visible=bool(text),left=round((x1+x2)/2),top=round((y1+y2)/2)-25,width=max(50,len(text)*7),height=20,font='Arial;12;0',parentStyle=True,alpha=math.pi/2,distance=20,edgePosition=2 if key=='tailMultiplicityLabel' else 0 if key=='headMultiplicityLabel' else 1)
            v['subViews'].append(l);v[key]=ref(l['_id'])
        return v

    def render_diagram(self,g):
        import html
        ix=self.ix();vs=[v for v in g['ownedViews'] if v['_type']=='UMLClassView']
        if not vs:return
        maxy=max(v['top']+v['height'] for v in vs)+60
        lines=['digraph G {','graph [layout=neato, overlap=true, splines=polyline, bgcolor="white", pad=0.4];','node [shape=plain, fontname="Arial"];','edge [fontname="Arial", fontsize=11, color="#64748b"];']
        for v in vs:
            m=ix[v['model']['$ref']];n=m['_id'];rows=[]
            for a in m.get('attributes',[]):rows.append(html.escape(a['name']+': '+a.get('type',''))+'<BR ALIGN="LEFT"/>')
            for o in m.get('operations',[]):rows.append(html.escape(('+' if o.get('visibility')!='private' else '-')+o['name']+'()')+'<BR ALIGN="LEFT"/>')
            label='<TABLE BORDER="1" CELLBORDER="0" CELLSPACING="0" CELLPADDING="7"><TR><TD BGCOLOR="#e0f2fe"><B>'+html.escape(m['name'])+'</B></TD></TR><HR/><TR><TD ALIGN="LEFT">'+(''.join(rows) or ' ')+'</TD></TR></TABLE>'
            lines.append(f'n{n.replace("=","").replace("/","").replace("+","")} [pos="{v["left"]+v["width"]/2},{maxy-v["top"]-v["height"]/2}!", label=<{label}>];')
        present={v['model']['$ref'] for v in vs}
        def nodeid(n):return 'n'+n.replace('=','').replace('/','').replace('+','')
        for r in self.relations():
            a,b=self.endpoints(r)
            if a not in present or b not in present:continue
            opts=['label='+json.dumps(r.get('name',''),ensure_ascii=False),'arrowhead=none']
            if r['_type']=='UMLDependency':opts+=['style=dashed','arrowhead=vee']
            else:
                opts+=['taillabel='+json.dumps(r['end1'].get('multiplicity','')),'headlabel='+json.dumps(r['end2'].get('multiplicity',''))]
                if r['end1'].get('aggregation')=='composite':opts+=['dir=both','arrowtail=diamond']
            lines.append(f'{nodeid(a)} -> {nodeid(b)} ['+', '.join(opts)+'];')
        lines.append('}')
        dot='\n'.join(lines);(QA/(g['name']+'.dot')).write_text(dot,encoding='utf-8')
        svg=subprocess.run(['neato','-n2','-Tsvg'],input=dot.encode('utf-8'),check=True,capture_output=True).stdout
        (OUT/(g['name']+'.svg')).write_bytes(svg)
        png=subprocess.run(['neato','-n2','-Tpng','-Gsize=24,24'],input=dot.encode('utf-8'),check=True,capture_output=True).stdout
        (QA/(g['name']+'.png')).write_bytes(png)

    def diagrams_update(self):
        # Rebuild only member compartments; keep each existing class-view ID and top-left location.
        for g in self.diagrams:
            for old in list(g.get('ownedViews',[])):
                if old['_type']!='UMLClassView':continue
                m=self.ix()[old['model']['$ref']]
                new=self.class_view(m['name'],g,old['left'],old['top'],old.get('font','Arial;12;0'),old['width'])
                new['_id']=old['_id']
                for c in new['subViews']:c['_parent']=ref(new['_id'])
                g['ownedViews'][g['ownedViews'].index(old)]=new
        overview=self.diagrams[0]
        for name,x,y in [('CouponCampaign',1100,5750),('CouponCode',2200,5750),('CouponRedemption',3200,5750),('CouponSnapshot',2200,6900),('ChatContext',4200,4650),('ChatCourseRef',5050,4650),('ChatListingContext',5050,5200)]:overview['ownedViews'].append(self.class_view(name,overview,x,y,'Arial;24;0'))
        finance=self.diagrams[3]
        for name,x,y in [('CouponCampaign',120,1250),('CouponCode',850,1250),('CouponRedemption',1550,1250),('CouponSnapshot',2250,1250)]:finance['ownedViews'].append(self.class_view(name,finance,x,y,'Arial;12;0'))
        service=self.diagrams[5];service['ownedViews'].append(self.class_view('CouponsService',service,2900,1200,'Arial;12;0'))
        groups=[('06_Khuyen_Mai_Chi_Tiet',['User','Course','Order','CouponCampaign','CouponCode','CouponRedemption','CouponSnapshot']),('07_Chatbot_Kien_Truc',['ChatController','ChatIdentityGuard','ChatService','ChatReadService','ChatStaffService','ChatContextService','ChatProvider','ProviderSession','ProviderConfig']),('08_Chatbot_Du_Lieu',['Course','ChatContext','ChatCourseRef','ChatListingContext']),('09_Khuyen_Mai_Xu_Ly',['OrdersService','CouponsService','CouponContext','CouponQuote','CouponSnapshot'])]
        for title,names in groups:
            g=entity('UMLClassDiagram',self.model['_id'],name=title,ownedViews=[])
            self.model['ownedElements'].append(g);self.diagrams.append(g)
            # Compact rows/columns sized from actual member boxes rather than fixed large cells.
            columns=2 if len(names)<=5 else 3
            boxes=[self.class_view(name,g,0,0,'Arial;14;0') for name in names]
            widths=[max(v['width'] for i,v in enumerate(boxes) if i%columns==c) for c in range(columns)]
            heights=[max(v['height'] for v in boxes[r:r+columns]) for r in range(0,len(boxes),columns)]
            for i,v in enumerate(boxes):
                dx=100+sum(widths[:i%columns])+180*(i%columns)
                dy=100+sum(heights[:i//columns])+180*(i//columns)
                for part in walk(v):
                    if 'left'in part:part['left']+=dx
                    if 'top'in part:part['top']+=dy
                g['ownedViews'].append(v)
        for g in self.diagrams:
            vs=[v for v in g['ownedViews'] if v['_type']=='UMLClassView']
            # Minimal reflow: keep existing positions unless increased member boxes intersect.
            for _ in range(200):
                collision=False
                for i,a in enumerate(vs):
                    for b in vs[i+1:]:
                        if min(a['left']+a['width']+20,b['left']+b['width']+20)>max(a['left'],b['left']) and min(a['top']+a['height']+20,b['top']+b['height']+20)>max(a['top'],b['top']):
                            dx=a['left']+a['width']+35-b['left'];dy=a['top']+a['height']+35-b['top']
                            if abs(a['left']-b['left'])>120 and dx<dy:tx,ty=max(0,dx),0
                            else:tx,ty=0,max(0,dy)
                            for part in walk(b):
                                if 'left'in part:part['left']+=tx
                                if 'top'in part:part['top']+=ty
                            collision=True
                if not collision:break
            assert not collision,'Could not remove overlaps'
            views={v['model']['$ref']:v for v in vs}
            # All visible structural relations use the authoritative model cardinalities.
            oldedges=[v for v in g['ownedViews'] if v['_type']in ('UMLAssociationView','UMLDependencyView')]
            self.drop(oldedges)
            for r in self.relations():
                a,b=self.endpoints(r)
                if a in views and b in views:g['ownedViews'].append(self.edge_view(r,g,views))
            self.render_diagram(g)

    def save(self):
        objects=list(walk(self.data));ids=[x['_id'] for x in objects if '_id'in x];idset=set(ids)
        assert len(ids)==len(idset)
        assert all(x['$ref']in idset for x in objects if '$ref'in x)
        self.data['documentation']='Cập nhật theo mã nguồn NextCode ngày 08/12/2026. Giữ các quan hệ nghiệp vụ cũ còn đúng; bổ sung khuyến mãi và chatbot. Xem So_Do_Lop_Moi.md cùng thư mục.'
        OUT.mkdir(parents=True,exist_ok=True)
        (OUT/'So_Do_Lop_NextCode.mdj').write_text(json.dumps(self.data,ensure_ascii=False,indent=2),encoding='utf-8')
        assert (SOURCE/'So_Do_Lop_NextCode.mdj').read_bytes()==self.original_mdj
        assert (SOURCE/'So_Do_Lop_Moi.md').read_bytes()==self.original_md

PURPOSE={
 'CouponCampaign':'Chương trình khuyến mãi: giữ chính sách giảm giá, phạm vi khóa học, thời hạn và giới hạn mỗi học viên. Chính sách bị khóa khi phát hành mã; không có giới hạn tổng lượt ở cấp chương trình.',
 'CouponCode':'Mã con thuộc một chương trình. Mỗi mã có giới hạn lượt riêng; có thể công khai, riêng tư hoặc gán cho một học viên. Xóa mềm không xóa lịch sử hay đặt lại lượt.',
 'CouponRedemption':'Một lần giữ/sử dụng mã gắn với một đơn. Một document chiếm đồng thời một vị trí của mã và một vị trí của học viên trong chương trình. Chuyển RELEASED trả vị trí nhưng giữ lịch sử.',
 'CouponSnapshot':'Cấu trúc giá trị sao chép từ CouponQuote.snapshot sang Order.couponSnapshot. Không có collection hay _id riêng; Order lưu qua Mongoose Mixed. Hai nơi chứa các bản sao giá trị, không dùng chung một thực thể có định danh.',
 'CouponContext':'Interface đầu vào tính giá/kiểm tra mã: khóa học, học viên, giá cơ sở và đơn đang chờ có thể loại khỏi phép đếm. Không phải collection.',
 'CouponQuote':'Interface kết quả kiểm tra mã, gồm số tiền giảm, chương trình/mã đã đọc và bản sao chính sách. Các thuộc tính campaign/coupon là đối tượng kết quả tạm thời, không phải bản ghi mới.',
 'ChatContext':'Interface mô tả document collection chat_contexts. Lưu tham chiếu khóa và ngữ cảnh phân trang 24 giờ; không lưu toàn bộ prompt/câu trả lời. _id là chuỗi ghép owner:conversationId; owner là userId:role hoặc định danh khách HMAC, không có trường userId FK.',
 'ChatCourseRef':'Tên sơ đồ đặt cho phần tử inline của ChatContext.refs. id/title/instructorName là tham chiếu logic và bản sao nhãn; không có class TypeScript hoặc collection riêng. Khóa học có thể đã bị xóa, nên đích logic là 0..1.',
 'ChatListingContext':'Tên sơ đồ đặt cho ChatContext.listing tùy chọn. Giữ query, loại khóa và các ID đã hiển thị cho yêu cầu xem thêm. Không phải quyền truy cập hoặc bằng chứng dữ liệu còn hợp lệ.',
 'ProviderConfig':'Interface cấu hình model AI đọc từ biến môi trường. apiKey chỉ biểu diễn tên thuộc tính kiểu string; tài liệu/sơ đồ không chứa giá trị khóa và cấu hình này không lưu vào MongoDB.',
 'CouponsService':'Quản lý chương trình/mã/lịch sử; kiểm tra điều kiện, tính giảm giá, giữ lượt, tiêu thụ lượt và trả lượt. API quản trị chỉ ADMIN; workflow đơn hàng gọi service trực tiếp.',
 'ChatController':'Điểm vào POST /api/v1/chat/stream. Trả SSE, giới hạn lượt đồng thời, heartbeat, timeout và hủy khi client ngắt kết nối; dùng ChatIdentityGuard để xác định khách/tài khoản.',
 'ChatIdentityGuard':'Xác thực Bearer nếu được gửi; Bearer sai trả 401. Không có Bearer thì cấp/kiểm tra cookie khách HMAC riêng cho chatbot. Không kế thừa JwtAuthGuard và không cấp quyền nghiệp vụ cho khách.',
 'ChatService':'Điều phối LangGraph scope → retrieve → verify; cung cấp tool tra cứu chỉ đọc, đọc lại evidence trước khi trả, chọn ID đã xác minh và định dạng câu trả lời từ backend.',
 'ChatReadService':'Đọc dữ liệu công khai hoặc dữ liệu cá nhân đã kiểm tra tài khoản ACTIVE, enrollment và mở bài; chuyển tra cứu quản trị sang ChatStaffService. Dùng MongoDB Connection trực tiếp, không tiêm Model từng schema.',
 'ChatStaffService':'Đọc số liệu quản trị theo vai trò; giảng viên chỉ thấy phạm vi khóa phụ trách. ADMIN và ACCOUNTANT được hỏi finance_summary; các thống kê khác áp dụng danh sách quyền trong chat.access.ts.',
 'ChatContextService':'Đọc/ghi ngữ cảnh theo khóa tổng hợp; tạo TTL index expiresAt với expireAfterSeconds: 0. Thời hạn được tính khi save, không phải liên kết bắt buộc với tài khoản User.',
 'ChatProvider':'Đọc cấu hình chính/phụ và tạo ProviderSession cho mỗi lượt. Gemini qua endpoint tương thích OpenAI hoặc OpenAI; chỉ chuyển dự phòng với nhóm lỗi cấu hình/mạng/timeout đã cho phép.',
 'ProviderSession':'Đối tượng runtime riêng cho mỗi lượt chat. Giữ factory model chính/phụ, AbortSignal và timeout; chỉ chuyển dự phòng tối đa một lần. Không có collection và không chia sẻ trạng thái người dùng giữa các lượt.',
 'OrdersService':'Điều phối giá/đơn/thanh toán và CouponsService. Giữ lượt khi tạo đơn, trả lượt khi đóng đơn, xử lý đơn quá hạn mỗi phút và phục hồi reservation. Nhận tiền sau khi lượt đã trả chỉ ghi lý do đối soát, không tự cấp quyền học.',
}
MEANING={
 '_id':'Định danh; ObjectId tự sinh cho collection Mongoose, String tổng hợp đối với ChatContext.',
 'name':'Tên chương trình khuyến mãi.','description':'Nội dung mô tả chương trình.',
 'discountType':'PERCENT hoặc FIXED.','discountValue':'Tỷ lệ phần trăm hoặc số tiền VND giảm.',
 'maxDiscountAmount':'Trần tiền giảm; null nghĩa là không đặt trần này.','minOrderAmount':'Giá trị đơn cơ sở tối thiểu.',
 'applicableCourseIds':'Các Course áp dụng; mảng rỗng nghĩa là không giới hạn theo khóa.','allowOnSaleCourses':'Cho áp dụng cùng giá ưu đãi của khóa hay không.',
 'startsAt':'Thời điểm bắt đầu hiệu lực. Mã con để null thì dùng thời gian chương trình.','endsAt':'Thời điểm hết hiệu lực. Mã con để null thì dùng thời gian chương trình.',
 'perUserLimit':'Giới hạn một học viên trên toàn bộ mã con trong chương trình.','status':'Trạng thái theo enum của thực thể.',
 'deletedAt':'Thời điểm xóa mềm; null là chưa xóa.','deletedBy':'User thực hiện xóa mềm; tùy chọn.',
 'policyLocked':'Khóa chỉnh chính sách khi đã bắt đầu phát hành mã.','createdBy':'User tạo bản ghi.','updatedBy':'User cập nhật bản ghi.',
 'createdAt':'Timestamp tạo tự động.','updatedAt':'Timestamp cập nhật tự động.',
 'campaignId':'Tham chiếu CouponCampaign.','couponId':'Tham chiếu CouponCode.','code':'Chuỗi mã duy nhất, chuẩn hóa viết hoa.',
 'usageLimit':'Số lượt tối đa cho riêng mã con.','assignedUserId':'Người nhận duy nhất nếu là mã gán; null nếu không gán.',
 'isPublic':'Cho xuất hiện trong danh sách mã công khai đủ điều kiện.',
 'userId':'Học viên sử dụng mã; CouponContext dùng string, CouponRedemption dùng ObjectId tham chiếu User.',
 'orderId':'Đơn giữ/sử dụng mã; unique để mỗi đơn có tối đa một redemption.',
 'discountAmount':'Số tiền giảm được xác nhận tại bước tính/giữ lượt.','active':'true cho vị trí còn bị chiếm (RESERVED/USED); false khi đã RELEASED.',
 'couponSlot':'Vị trí sử dụng của mã, dùng trong unique partial index.','userSlot':'Vị trí sử dụng của học viên trong chương trình, dùng trong unique partial index.',
 'reservedAt':'Thời điểm giữ lượt.','reservationExpiresAt':'Hạn của lượt giữ.','usedAt':'Thời điểm tiêu thụ lượt khi thanh toán hợp lệ.',
 'releasedAt':'Thời điểm trả lượt.','releaseReason':'Lý do trả lượt.',
 'campaignName':'Bản sao tên chương trình tại thời điểm báo giá/đặt đơn.',
 'courseId':'Khóa học đang được tính giá.','baseAmount':'Giá cơ sở sau ưu đãi khóa, trước mã giảm giá.','onSale':'Khóa đang có giá ưu đãi.',
 'excludeOrderId':'Đơn chờ đang tái sử dụng, loại khỏi phép đếm lượt của chính nó.',
 'campaign':'Đối tượng chương trình đã đọc trong kết quả tạm thời.','coupon':'Đối tượng mã đã đọc trong kết quả tạm thời.','snapshot':'Bản sao chính sách dùng để ghi Order.',
 'kind':'Loại yêu cầu tra cứu.','query':'Cụm truy vấn dùng lại cho yêu cầu tiếp nối.','refs':'Danh sách khóa đã trả cho người dùng.',
 'seenIds':'ID các khóa đã hiển thị; giữ tối đa 1.000 trong context.','listing':'Ngữ cảnh danh mục tùy chọn cho xem thêm.',
 'expiresAt':'Hạn context; TTL tự dọn document sau hạn.','id':'ID Course dạng string; tham chiếu logic, không có ref MongoDB.',
 'title':'Bản sao tên khóa học.','instructorName':'Bản sao tên giảng viên, tùy chọn.',
 'courseType':'ANY, FREE hoặc PRO, tùy chọn.','courseIds':'Các ID khóa tham chiếu trong lượt trước, tùy chọn.',
 'provider':'Loại nhà cung cấp gemini/openai (type alias chuỗi).','model':'ID model cấu hình.','apiKey':'Khóa API cấu hình; không đưa giá trị thật vào sơ đồ/tài liệu.',
}

def code_link(file):return '['+Path(file).name+'](<'+(ROOT/file).as_posix()+'>)'
def cell(s):return str(s).replace('|','\\|').replace('\n',' ')

def mermaid(u,names):
    lines=['classDiagram','    direction LR']
    for name in names:
        m=u.classes[name];lines+=['    class '+name+' {']
        for a in m.get('attributes',[]):
            t=a.get('type','Any')
            if '=>'in t:t='Function'
            elif t.startswith('ReturnType'):t='Timer'
            elif t.startswith('Model<'):t='Model'
            elif t.startswith('Record<'):t='Object'
            elif t.startswith('Set<'):t='Set'
            elif t.startswith("'"):t='String'
            else:t=t.split(' | ')[0].split(' [')[0].split(' {')[0].replace(' ','').replace('<','~').replace('>','~')
            lines.append('        '+('+' if a.get('visibility','public')=='public' else '-')+t+' '+a['name'])
        for o in m.get('operations',[]):lines.append('        '+('+' if o.get('visibility','public')=='public' else '-')+o['name']+'()')
        lines.append('    }')
    ids={u.classes[n]['_id']:n for n in names}
    for r in u.relations():
        a,b=u.endpoints(r)
        if a not in ids or b not in ids:continue
        label=r.get('name','').replace(':',' ').replace(';',' ')
        if r['_type']=='UMLDependency':line=f'    {ids[a]} ..> {ids[b]}'
        else:
            am=r['end1'].get('multiplicity','');bm=r['end2'].get('multiplicity','')
            line=f'    {ids[a]}'+(f' "{am}"' if am else '')+(' *-- ' if r['end1'].get('aggregation')=='composite' else ' -- ')+(f'"{bm}" ' if bm else '')+ids[b]
        lines.append(line+(' : '+label if label else ''))
    return '```mermaid\n'+'\n'.join(lines)+'\n```'

def new_data_section(name):
    d=get_declaration(name);fields=d['fields']
    if name in ('CouponCampaign','CouponCode','CouponRedemption'):fields=[dict(name='_id',type='ObjectId',schema='Mongoose tự sinh',visibility='public')]+fields
    lines=['### '+name,'* **Nguồn mã**: '+code_link(d['file']), '* **Ý nghĩa**: '+PURPOSE[name],'','| Thuộc tính | Kiểu dữ liệu | Ràng buộc / khai báo | Ý nghĩa |','| :--- | :--- | :--- | :--- |']
    for f in fields:
        constraint=f.get('schema') or ('Optional, có thể không khai báo' if f.get('optional') or '[0..1]'in f['type'] else 'Theo khai báo TypeScript; không tự tạo ràng buộc DB')
        lines.append('| `'+f['name']+'` | `'+cell(field_type(f))+'` | '+cell(constraint)+' | '+MEANING.get(f['name'],'Theo cấu trúc nguồn.')+' |')
    if d.get('indexes'):
        lines+=['','Chỉ mục khai báo trong file nguồn:']+['* `'+i+'`' for i in d['indexes']]
    if name=='CouponRedemption':lines+=['','Hai unique partial index chỉ xét `active = true`: `(couponId, couponSlot)` và `(campaignId, userId, userSlot)`. Lượt USED vẫn chiếm vị trí; RELEASED trả vị trí. `orderId` là unique. Đây là association giữa collection, không phải composition/cascade.']
    if name=='ChatContext':lines+=['','Chỉ mục TTL: `{expiresAt: 1}`, `expireAfterSeconds: 0`. `save()` đặt hạn `Date.now() + 86400000`; không lưu full transcript. Chủ sở hữu nằm trong chuỗi `_id`, không thêm thuộc tính/khóa ngoại `userId` giả.']
    return '\n'.join(lines)+'\n'

def service_sections():
    lines=[]
    for i,name in enumerate(SERVICES,1):
        d=get_declaration(name)
        lines+=['### 8.'+str(i)+'. '+name,'* **Nguồn mã**: '+code_link(d['file']),PURPOSE.get(name,'Giữ trách nhiệm nghiệp vụ của lớp trong thiết kế cũ; các thành viên dưới đây được đồng bộ từ khai báo hiện tại.'),'','#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính','| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |','| :--- | :--- | :--- | :--- |']
        for f in d['fields']:lines.append('| `'+f['name']+'` | `'+cell(field_type(f))+'` | '+f['visibility']+(' readonly' if f.get('readonly') else '')+' | `'+cell(f.get('initializer','') or 'constructor / khai báo nguồn')+'` |')
        lines+=['','#### Phương thức khai báo','| Phương thức và tham số | Trả về khai báo | Phạm vi |','| :--- | :--- | :--- |']
        for m in d['methods']:
            signature=m['name']+'('+', '.join(p['name']+('?' if p['optional'] else '')+': '+p['type'] for p in m['params'])+')'
            lines.append('| `'+cell(signature)+'` | '+('`'+cell(m['returnType'])+'`' if m['returnType'] else 'TypeScript suy luận từ thân hàm')+' | '+m['visibility']+(' async' if m['async'] else '')+' |')
        lines+=['','Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.','']
    return '\n'.join(lines)

def update_description(u):
    text=u.original_md.decode('utf-8-sig')
    data_names=[n for n in u.classes if n not in SERVICES]
    # Keep the old detailed domain tables and descriptions, editing only obsolete assertions.
    intro='''# THIẾT KẾ CÁC LỚP NEXTCODE — ĐỐI CHIẾU NGÀY 08/12/2026
**Website đăng ký và học tập trực tuyến các khóa học lập trình**

## 1. Phạm vi và nguyên tắc cập nhật

Giữ các lớp và quan hệ nghiệp vụ cũ còn đúng; bổ sung khuyến mãi và chatbot từ mã nguồn hiện tại. Tài liệu chọn các lớp backend nghiệp vụ liên quan, không tuyên bố bao quát mọi DTO, module, controller, kiểu thư viện hoặc thành phần Vue. Phần lớn bảng mô tả dữ liệu cũ được giữ nguyên.

Mô hình hiện thể hiện **COUNT_DATA lớp/cấu trúc dữ liệu** và **COUNT_SERVICE lớp dịch vụ, guard, controller hoặc phiên runtime**; **20 enum export và 1 constant/union CourseLevel**. Có **19 collection nghiệp vụ/context**: 15 collection cũ, ba collection khuyến mãi và chat_contexts. Các cấu trúc snapshot, interface và đối tượng runtime không phải collection.

Quy ước: association là liên kết cấu trúc, không có nghĩa hai phía đều lưu khóa ngoại; composition chỉ dùng cho cấu trúc giá trị nhúng; dependency là sử dụng/gọi/tạo đối tượng. Các collection khuyến mãi liên kết bằng association và không cascade khi xóa mềm. ObjectId tham chiếu bài/câu hỏi nhúng là liên kết logic. `int`/`double` trong phần cũ là quy ước UML cho TypeScript number. Phần mới giữ kiểu TypeScript/nullable/optional. Nhãn trong `.mdj` kế thừa font của hình.

`ChatCourseRef`, `ChatListingContext`, `CouponSnapshot`, `ViolationHistoryItem` là tên mô hình cho cấu trúc inline, không phải class TypeScript độc lập. `ChatContext` là interface cho document MongoDB đọc bằng Connection, không có Mongoose schema riêng. `ProviderConfig`, `CouponContext`, `CouponQuote` là interface tạm thời, không lưu độc lập.

Bản vẽ: [file StarUML](So_Do_Lop_NextCode.mdj), sáu diagram cũ và bốn diagram mới `06_Khuyen_Mai_Chi_Tiet`, `07_Chatbot_Kien_Truc`, `08_Chatbot_Du_Lieu`, `09_Khuyen_Mai_Xu_Ly`. Các file SVG cùng tên nằm cùng thư mục. Các lớp cũ giữ ID và vị trí góc trên trái nếu không bị chồng khi tăng số thành viên; chỉ dịch những hình cần tránh chồng. Bản nguồn được giữ nguyên ở thư mục cha.

## 2. Tổng quan các nhóm lớp

| Nhóm | Các thành phần |
| :--- | :--- |
| Dữ liệu cũ | User, Otp, RefreshToken, Category, Course, Chapter, Lesson, QuizQuestion, Enrollment, LessonProgress, QuizAttempt, Order, PaymentTransaction, Certificate, LessonComment, CourseReview, Report, Notification và bốn cấu trúc vi phạm/tương tác nhúng |
| Khuyến mãi | CouponCampaign, CouponCode, CouponRedemption, CouponSnapshot, CouponContext, CouponQuote; CouponsService |
| Chatbot | ChatContext, ChatCourseRef, ChatListingContext, ProviderConfig; ChatController, ChatIdentityGuard, ChatService, ChatReadService, ChatStaffService, ChatContextService, ChatProvider, ProviderSession |

Thay đổi chính: loại BuiltinCouponRule đã không còn tồn tại; Order thêm campaignId, couponId, couponSnapshot, paymentReviewReason; OrdersService giữ/tiêu thụ/trả lượt và chạy bộ quét hết hạn mỗi phút. Refresh token mới dùng selector ObjectId để tra cứu rồi xác minh Argon2; vẫn tương thích cookie cũ. Chế tài cộng đồng là bốn cấp.

## 3. Sơ đồ lớp

### 3.1. Các lớp dữ liệu và cấu trúc giá trị

DOMAIN_DIAGRAM

### 3.2. Các lớp dịch vụ, guard, controller và phiên runtime

RUNTIME_DIAGRAM

Mermaid rút gọn chữ ký phương thức thành tên và dùng alias đơn giản cho callback/Model/Record/Timer để hiển thị. Bảng chi tiết bên dưới giữ kiểu khai báo đầy đủ. Tham chiếu từ service đến model dữ liệu được thể hiện trong StarUML và bảng quan hệ, không ngụ ý service giữ một bản ghi cố định.

'''.replace('COUNT_DATA',str(len(data_names))).replace('COUNT_SERVICE',str(len(SERVICES))).replace('DOMAIN_DIAGRAM',mermaid(u,data_names)).replace('RUNTIME_DIAGRAM',mermaid(u,SERVICES))
    text=intro+text[text.index('## 4.'):]
    text=re.sub(r'#### 5\.8\.5\. `BuiltinCouponRule`.*?(?=## 6\.)','',text,flags=re.S)
    text=text.replace('12 lớp – Đầy đủ 100% bảng thuộc tính','các lớp cũ và phần bổ sung').replace('5 lớp – Bảng thuộc tính đầy đủ','4 cấu trúc cũ – Bảng thuộc tính')
    text=text.replace('16 Enum & 1 Constant/Union','20 Enum & 1 Constant/Union')
    text=text.replace('tự động 5 cấp độ','tự động 4 cấp độ').replace('lũy tiến 5 cấp','lũy tiến 4 cấp')
    text=text.replace('`NEXTCODE10`, `SINHVIEN20`, `PRO50K`, `TEST2K` hoặc `null`','mã phát hành từ DB, `TEST2K` kiểm thử hoặc `null`')
    # Insert the four Order fields without rewriting the existing price/payment attributes.
    additions='''| `campaignId` | `ObjectId \\| null` | `ref: CouponCampaign`, `default: null` | Chương trình áp dụng; null nếu không dùng mã DB |
| `couponId` | `ObjectId \\| null` | `ref: CouponCode`, `default: null` | Mã con áp dụng; null nếu không dùng mã DB |
| `couponSnapshot` | `Record<String, unknown> \\| null` | Mongoose Mixed, `default: null` | Bản sao chính sách tại lúc tạo đơn; cấu trúc CouponSnapshot |
| `paymentReviewReason` | `String \\| null` | `default: null` | Lý do cần đối soát, ví dụ nhận tiền sau khi lượt mã đã trả |
'''
    order_start=text.index('### 4.8.');order_end=text.index('### 4.9.')
    order=text[order_start:order_end].replace('(28 thuộc tính)','(32 thuộc tính)')
    order=re.sub(r'(^\| `couponCode`.*\n)',lambda m:m[1]+additions,order,flags=re.M)
    order=order.replace('dành cho Admin.','dành cho Admin/Kế toán.')
    order+='\nBổ sung quan hệ: mỗi Order có 0..1 CouponCampaign, 0..1 CouponCode và 0..1 CouponRedemption; Redemption.orderId unique. Order chứa bản sao CouponSnapshot tùy chọn. Khi có paymentReviewReason do lượt mã đã trả, luồng hoàn tất dừng trước khi cấp quyền học; không mô tả như đã có API bỏ qua đối soát/hoàn tiền tự động.\n\n'
    text=text[:order_start]+order+text[order_end:]
    new='## 5.9. Các lớp khuyến mãi và chatbot bổ sung\n\n'+'\n---\n\n'.join(new_data_section(n) for n in NEW_DATA)+'\n\n'
    text=text.replace('## 6.',new+'## 6.',1)
    # Add the four enum rows to the existing table.
    enumrows='\n'.join('| `'+n+'` | '+', '.join('`'+v+'`' for v in META['enums'][n]['values'])+' | '+code_link(META['enums'][n]['file'])+' |' for n in ('CampaignStatus','DiscountType','CouponCodeStatus','RedemptionStatus'))
    marker='## 7.';pos=text.index(marker)
    before=re.sub(r'\n---\s*$','',text[:pos])
    text=before.rstrip()+'\n'+enumrows+'\n\n---\n\n'+text[pos:]
    # Generate a single authoritative relation table: keeps correct legacy relations, adds verified new ones.
    begin=text.index('## 7.');end=text.index('## 8.')
    rels=['## 7. Tổng hợp quan hệ giữa các lớp','', '| Lớp nguồn | Quan hệ | Lớp đích | Bội số nguồn — đích | Thuộc tính / mục đích |','| :--- | :--- | :--- | :--- | :--- |']
    ix=u.ix()
    for r in u.relations():
        a,b=u.endpoints(r);kind='Dependency' if r['_type']=='UMLDependency' else 'Composition' if r['end1'].get('aggregation')=='composite' else 'Association'
        mult='—' if kind=='Dependency' else (r['end1'].get('multiplicity','') or 'không gán')+' — '+(r['end2'].get('multiplicity','') or 'không gán')
        rels.append('| `'+ix[a]['name']+'` | '+kind+' | `'+ix[b]['name']+'` | '+mult+' | '+r.get('name','')+' |')
    rels+=['','`Report.targetId` là đích đa hình: QUESTION/ANSWER trỏ LessonComment, REVIEW trỏ CourseReview; không đồng thời bắt buộc cả hai. Các ObjectId không tự bảo đảm đích tồn tại trong MongoDB. `ChatCourseRef.id` và các ID trong listing là tham chiếu logic/snapshot; chatbot phải đọc lại dữ liệu mỗi lượt. Không vẽ khóa ngoại User → ChatContext vì owner nằm trong khóa tổng hợp và có thể là khách.','']
    text=text[:begin]+'\n'.join(rels)+'\n'+text[end:]
    begin=text.index('## 8.');end=text.index('## 9.')
    text=text[:begin]+'## 8. Lớp dịch vụ, bảo vệ, controller và phiên runtime\n\n'+service_sections()+'\n'+text[end:]
    text=text.replace('`PaymentTransaction.provider` và `PaymentTransaction.status`, cùng `BuiltinCouponRule.discountType`','`PaymentTransaction.provider` và `PaymentTransaction.status`, cùng type alias `ProviderName`')
    text=text.replace('bảng 16 enum + 1 constant/union','bảng 20 enum + 1 constant/union')
    text=text.replace('Hết hạn đơn được cập nhật trong các luồng đọc/tạo/đồng bộ thanh toán; không dùng cron hoặc scheduler riêng để quét toàn bộ đơn quá hạn trong `OrdersService`.','OrdersService có interval 60.000 ms trong onModuleInit để quét đơn chờ quá hạn và xử lý reservation; onModuleDestroy dọn timer. Đây là timer trong process, không phải distributed scheduler hoặc cron framework.')
    text=text.replace('Thang xử phạt tự động (`computePenalty` khi Admin chọn `APPLY_PENALTY`):','Thang xử phạt tự động gồm 4 cấp (`computePenalty` khi Admin chọn `APPLY_PENALTY`):')
    text+='''

## 11. Quy tắc khuyến mãi và chatbot cần thể hiện đúng

* Chương trình cha giữ chính sách và perUserLimit; mỗi mã con có usageLimit riêng. Không thêm thuộc tính tổng quota chương trình chưa có trong mã. Policy bị khóa khi phát hành mã. Chỉ ADMIN quản trị chương trình/mã.
* Preview không giữ lượt. Tạo đơn giữ lượt trước khi gọi payOS; tái sử dụng đơn cùng giá/mã không giữ thêm. Lỗi QR/hủy/hết hạn trả lượt. Lượt USED vẫn chiếm slot; RELEASED không chiếm slot nhưng giữ lịch sử. unique partial indexes chống tranh chấp trên MongoDB standalone, không giả định đang dùng multi-document transaction.
* Order, CouponCode, CouponCampaign và CouponRedemption là các collection độc lập. Xóa mềm không xóa dây chuyền và không đặt lại lượt. Snapshot giá/chính sách bảo toàn đơn cũ. TEST2K là nhánh thử nghiệm riêng ngoài production, không phải bằng chứng BuiltinCouponRule thương mại còn tồn tại.
* Nhận tiền sau khi reservation đã trả tạo giao dịch và paymentReviewReason nhưng không tự chuyển COMPLETED/cấp Enrollment. Không khẳng định có hoàn tiền hoặc xử lý đối soát tự động hoàn chỉnh.
* Chatbot cho khách tra cứu công khai; tài khoản được đọc dữ liệu cá nhân/phạm vi quản trị theo backend. Giảng viên bị giới hạn khóa phụ trách; tài chính dành ADMIN/ACCOUNTANT. Không có tool đăng ký học, thanh toán, sửa tiến độ hoặc cấp chứng chỉ.
* LangGraph scope → retrieve → verify chỉ là graph runtime, không phải các collection mới. Model chọn evidence ID; server kiểm tra và đọc lại bằng chứng rồi phát nội dung. Các hàm assertChatAccess, checkEvidence, formatAnswer là hàm module, không gán thành phương thức trên User/Course.
* Chat_contexts lưu refs/listing và TTL 24 giờ, không phải lịch sử hội thoại đầy đủ. Không có class ChatMessage hay vector database trong triển khai này. Truy xuất hướng dẫn hiện theo lexical retrieval, không có embedding/index vector.
* ProviderSession được tạo mỗi lượt; ChatProvider phụ thuộc việc tạo phiên, không sở hữu một phiên dùng chung lâu dài. Các Model Mongoose, Connection, JwtService, ConfigService, ChatOpenAI, AbortSignal và các DTO chỉ được nêu dưới dạng kiểu/tham số, không thêm giả vào nhóm collection nghiệp vụ.
* Cấu hình provider, timeout và guard không cho phép suy ra chatbot chống mọi prompt injection tuyệt đối. SSE timeout 60 giây; giới hạn đồng thời hiện theo process. API key chỉ là thuộc tính kiểu string trong ProviderConfig; không có giá trị khóa thật trong tài liệu hay sơ đồ.

## 12. Phạm vi kiểm tra và bảo toàn thiết kế cũ

Các bảng thuộc tính/nghiệp vụ dữ liệu cũ được giữ, trừ Order được thêm bốn thuộc tính và các mô tả đã thay đổi. Các association/composition cũ còn đúng được giữ nguyên logic và bội số; các đường trùng/cùng quan hệ được hợp nhất, không xóa ba vai trò độc lập User–Report. Bỏ hai lớp thử Class1/Class2 không thuộc mã nguồn và BuiltinCouponRule đã bị thay thế.

Thành viên service được trích bằng TypeScript AST; chỉ liệt kê thuộc tính khai báo/constructor properties và method của lớp, không coi biến local, hàm tự do hoặc hàm do Mongoose sinh là method class. Return type không ghi tường minh được đánh dấu TypeScript suy luận. Các diagram chính có thể cần tinh chỉnh nhãn khi mở trong phiên bản StarUML đang dùng; không tuyên bố đã kiểm thử giao diện StarUML hoặc gọi AI/payOS thật. Đây là thay đổi tài liệu/sơ đồ, không sửa mã nghiệp vụ và không truy cập dữ liệu MongoDB.
'''
    # Fix source links carried from a document that used to live under repo/docs.
    text=re.sub(r'\]\(\.\./(src/[^)]+)\)',lambda m:'](<'+(ROOT/m[1]).as_posix()+'>)',text)
    text=text.replace('Đầy đủ 100%','Chi tiết').replace('đầy đủ 100%','chi tiết')
    assert 'BuiltinCouponRule` (' not in text
    (OUT/'So_Do_Lop_Moi.md').write_text(text,encoding='utf-8')

def main():
    sys.stdout.reconfigure(encoding='utf-8');OUT.mkdir(parents=True,exist_ok=True)
    u=Update();u.clean();u.update_members_and_relations();u.diagrams_update();u.save()
    update_description(u)
    (OUT/'changes.json').write_text(json.dumps(dict(date='2026-12-08',changes=u.changes,source_sha256=hashlib.sha256(u.original_mdj).hexdigest(),classes=len(u.classes),diagrams=len(u.diagrams)),ensure_ascii=False,indent=2),encoding='utf-8')
    print('Updated',len(u.classes),'classes/structures;',len(u.diagrams),'diagrams;',len(u.relations()),'relationships; originals unchanged.')

if __name__=='__main__':main()
