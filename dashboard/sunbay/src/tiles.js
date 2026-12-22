// The 3D depth and colour buffers remain whole. Only the presentation surface is tiled.
function patches(canvas,info){
 const step=80,layer=document.createElement('div')
 layer.id='patches';layer.setAttribute('aria-hidden','true');canvas.after(layer)
 let pieces=[],cols=0,rows=0,w=0,h=0,frame=0,marks,active=[],spares=[]
 function size(W,H){
  layer.replaceChildren();pieces=[];active=[];spares=[];w=W;h=H;cols=Math.ceil(w/step);rows=Math.ceil(h/step);marks=new Uint32Array(cols*rows)
  layer.style.width=w+'px';layer.style.height=h+'px'
  layer.style.transform='scale('+innerWidth/w+','+innerHeight/h+')'
 }
 function restore(changed,pixels,still,z,baseZ){
  if(!changed)for(let t of active){
   for(let y=t.y*w+t.x,end=y+t.h*w;y<end;y+=w){
    for(let x=y,e=y+t.w;x<e;x++){pixels[x]=still[x];z[x]=baseZ[x]}
   }
  }
  active.length=0;frame++
 }
 function dirty(l,u,r,b){
  if(l>r||u>b)return
  let a=(l/step)|0,c=(r/step)|0
  for(let j=(u/step)|0;j<=((b/step)|0);j++)for(let i=a;i<=c;i++){
   let k=j*cols+i;if(marks[k]===frame)continue
   marks[k]=frame
   let x=i*step,y=j*step
   active.push(pieces[k]||(pieces[k]={x,y,w:Math.min(step,w-x),h:Math.min(step,h-y),k}))
  }
 }
 function acquire(t){
   let node=spares.pop()
   if(!node){
     node=document.createElement('canvas');node.width=node.height=step
     node.context=node.getContext('2d',{alpha:true,willReadFrequently:true})
     node.img=node.context.createImageData(step,step);node.px=new Uint32Array(node.img.data.buffer)
     layer.append(node)
   }
   node.style.left=t.x+'px';node.style.top=t.y+'px';node.hidden=false
   return node
 }
 function present(pixels,still,changed){
  let total=0,nb=0
  for(let t of pieces)if(t?.node&&marks[t.k]!==frame){t.node.hidden=true;spares.push(t.node);t.node=null}
  for(let t of active){
   let arr=t.node?.px,visible=false,needs=!arr
   for(let p=t.y*w+t.x,j=0;j<t.h;j++,p+=w){
     for(let i=0;i<t.w;i++){
       let c=pixels[p+i];if(c!==still[p+i])visible=true
       if(!needs&&c!==arr[j*step+i])needs=true
       if(visible&&needs)break
     }
     if(visible&&needs)break
   }
   if(!visible){
    if(t.node){t.node.hidden=true;spares.push(t.node);t.node=null}
    continue
   }
   nb++
   if(!needs)continue
   let n=t.node||(t.node=acquire(t))
   for(let p=t.y*w+t.x,j=0;j<t.h;j++,p+=w)for(let k=0;k<t.w;k++)n.px[j*step+k]=pixels[p+k]
   n.context.putImageData(n.img,0,0,0,0,t.w,t.h)
   total+=t.w*t.h
  }
  while(spares.length>16)spares.pop().remove()
  info.render.tiles=nb;info.render.changedPx=total+(changed?w*h:0);info.render.targetPx=w*h
 }
 return {size,restore,dirty,present}
}
