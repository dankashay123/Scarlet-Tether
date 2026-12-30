# Figures side by side, straight from the sheets:
# python3 tools/tests/people.py out.png <zoom> <columns> <cell px> sheet:anim:frame ...
import json,os,sys
from PIL import Image,ImageDraw
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/sprites/');J=json.load(open(R+'sprites.json'));A=J.get('sheets',J)
out,Z,n,C=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);L=sys.argv[5:];H=C
M=Image.new('RGBA',(C*n,H*((len(L)+n-1)//n)),(92,82,86,255));im={}
for i,q in enumerate(L):
    s,a,f=q.split(':');im.setdefault(s,Image.open(R+s+'.png').convert('RGBA'));an=A[s]['anims'][a];an=an['frames'] if isinstance(an,dict) else an;q=an[int(f)%len(an)]
    x,y,w,h=(q['x'],q['y'],q['w'],q['h']) if isinstance(q,dict) else q[:4];ax=q.get('ax',w//2) if isinstance(q,dict) else (q[4] if len(q)>4 else w//2);ay=q.get('ay',h-1) if isinstance(q,dict) else (q[5] if len(q)>5 else h-1)
    z=im[s].crop((x,y,x+w,y+h));px,py=(i%n)*C+C//2-ax,(i//n)*H+H-6-ay
    M.alpha_composite(z.crop((max(0,-px),max(0,-py),w,h)),(max(0,px),max(0,py)))
M=M.resize((M.width*Z,M.height*Z),0).convert('RGB');d=ImageDraw.Draw(M)
for i,q in enumerate(L): d.text(((i%n)*C*Z+2,(i//n)*H*Z+2),q,fill='white')
M.save(out);print(M.size)
