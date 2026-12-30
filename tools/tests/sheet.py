# Photos of one size laid into one picture: python3 tools/tests/sheet.py out.png <columns> a.png b.png ...
import sys
from PIL import Image
out,cols=sys.argv[1],int(sys.argv[2]);L=[Image.open(p).convert('RGB') for p in sys.argv[3:]]
w,h=L[0].size;M=Image.new('RGB',(w*cols,h*((len(L)+cols-1)//cols)))
for i,m in enumerate(L): M.paste(m,(i%cols*w,i//cols*h))
M.save(out)
