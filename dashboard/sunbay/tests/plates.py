from pathlib import Path
import fitz
root=Path(__file__).resolve().parent.parent
def page(rows,name):
 doc=fitz.open();n=len(rows);p=doc.new_page(width=1614*2+16,height=(n+1)//2*858+16)
 p.draw_rect(p.rect,fill=(.07,.18,.23),color=None)
 for j,i in enumerate(rows):
  x=16+j%2*1614;y=16+j//2*858
  for tag,off,w in [('desk',0,1200),('phone',1210,388)]:
   p.insert_image(fitz.Rect(x+off,y,x+off+w,y+840),filename=str(root/'evidence'/tag/('%02d-view.jpg'%i)))
 p.get_pixmap().save(str(root.parent/name),jpg_quality=91)
for i in range(1,27,4):
 j=min(26,i+3);page(range(i,j+1),'World-%02d-%02d.jpg'%(i,j))

