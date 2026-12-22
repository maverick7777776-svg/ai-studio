// Orthographic triangle rasterizer for CPU-only browsers. Same Three.js geometry and Z buffer across passes.
function useCpu(){
 if(location.search.includes('gpu'))return false
 if(location.search.includes('cpu'))return true
 try{let c=document.createElement('canvas'),gl=c.getContext('webgl2',{failIfMajorPerformanceCaveat:true})
 if(!gl)return true
 let ext=gl.getExtension('WEBGL_debug_renderer_info'),name=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):''
 gl.getExtension('WEBGL_lose_context')?.loseContext()
 return /SwiftShader|llvmpipe|software|basic render/i.test(name)}catch{return true}
}
function soft(canvas){
 let ctx=canvas.getContext('2d',{alpha:true}),buf,rgba,depth,still,baseD,W,H,factor=1,lastKey='',tri=0,draws=0
 const P=new T.Matrix4(),M=new T.Matrix4(),V=new T.Matrix4(),I=new T.Matrix4(),mcol=new T.Color(),nm=new T.Matrix3(),temp=new Float32Array(128*1024)
 let lu=new Uint8ClampedArray(4097),sine=new T.Vector3(-10,20,11).normalize()
 for(let i=0;i<=4096;i++)lu[i]=Math.round(255*Math.pow(i/4096,1/2.22))
 const info={render:{calls:0,triangles:0},memory:{}}
 const tiles=patches(canvas,info)
 let dynamic=false,left,top,right,bottom
 function setSize(w,h){W=canvas.width=Math.max(2,Math.round(w*factor));H=canvas.height=Math.max(2,Math.round(h*factor));buf=ctx.createImageData(W,H);rgba=new Uint32Array(buf.data.buffer);depth=new Float32Array(W*H);still=new Uint32Array(W*H);baseD=new Float32Array(W*H);lastKey='';tiles.size(W,H)}
 const smallBall=new T.SphereGeometry(1,8,6),smallTube=new T.CylinderGeometry(.5,.5,1,9)
 let rr,rg,rb,sr,sg,sb
 function renderPart(o,gm,mat,worldMatrix,color){
  if(mode!=='close'&&S.pref.quality<2&&zoom<1.7){if(gm===ballG)gm=smallBall;else if(gm===tubeG)gm=smallTube}
  M.multiplyMatrices(P,worldMatrix);let e=M.elements,loc=worldMatrix.elements
  let X=(e[12]+1)*W*.5,Y=(1-e[13])*H*.5,fx=W*.5,fy=-H*.5
  if(!gm.boundingSphere)gm.computeBoundingSphere()
  let r=gm.boundingSphere.radius+gm.boundingSphere.center.length()
  if(X+r*fx*(Math.abs(e[0])+Math.abs(e[4])+Math.abs(e[8]))<0||X-r*fx*(Math.abs(e[0])+Math.abs(e[4])+Math.abs(e[8]))>W||Y+r*(-fy)*(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9]))<0||Y-r*(-fy)*(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9]))>H)return
  if(e[14]+r*(Math.abs(e[2])+Math.abs(e[6])+Math.abs(e[10]))< -1.000001)return
  let a=gm.attributes.position.array,n=gm.attributes.normal.array,uv=gm.attributes.uv?.array,id=gm.index?.array,length=id?id.length:a.length/3,q=gm.attributes.position.count,lit=!mat.isMeshBasicMaterial
  let tex=mat.map?.image,tx=0,tw=0,th=0,trans=mat.transparent,opacity=mat.opacity
  if(tex){tw=tex.width;th=tex.height;if(!tex._pixels)tex._pixels=new Uint32Array(tex.getContext('2d').getImageData(0,0,tw,th).data.buffer);tx=tex._pixels}
  let f=nm.getNormalMatrix(worldMatrix).elements,R=color.r,G=color.g,B=color.b
  let sx=e[0]*fx,sy=e[4]*fx,sz=e[8]*fx,ux=e[1]*fy,uy=e[5]*fy,uz=e[9]*fy
  for(let i=0,j=0,k=0;i<q;i++,j+=3,k+=7){
    let x=a[j],y=a[j+1],z=a[j+2]
    temp[k]=X+sx*x+sy*y+sz*z;temp[k+1]=Y+ux*x+uy*y+uz*z;temp[k+2]=(e[2]*x+e[6]*y+e[10]*z+e[14])*330
    temp[k+3]=mode==='cut'?loc[1]*x+loc[5]*y+loc[9]*z+loc[13]:0
    if(lit){
     let A=n[j],b=n[j+1],c=n[j+2],i0=f[0]*A+f[3]*b+f[6]*c,i1=f[1]*A+f[4]*b+f[7]*c,i2=f[2]*A+f[5]*b+f[8]*c
     let s=1/Math.sqrt(i0*i0+i1*i1+i2*i2||1),light=Math.max(0,(sine.x*i0+sine.y*i1+sine.z*i2)*s)
     temp[k+4]=light;temp[k+5]=i1*s
    }else{temp[k+4]=0;temp[k+5]=0}
  }
  for(let index=0;index<length;index+=3){
   let ia=id?id[index]:index,ib=id?id[index+1]:index+1,ic=id?id[index+2]:index+2
   let i=ia*7,j=ib*7,k=ic*7,x=temp[i],y=temp[i+1],u=temp[j]-x,v=temp[j+1]-y,l=temp[k]-x,m=temp[k+1]-y
   let det=u*m-l*v
   if(det>=-.011)continue
   if(temp[i+2]<-330.001&&temp[j+2]<-330.001&&temp[k+2]<-330.001)continue
   let x0=Math.max(0,Math.ceil(x+Math.min(0,u,l))),x1=Math.min(W-1,Math.floor(x+Math.max(0,u,l))),y0=Math.max(0,Math.ceil(y+Math.min(0,v,m))),y1=Math.min(H-1,Math.floor(y+Math.max(0,v,m)))
   if(x0>x1||y0>y1)continue
   if(dynamic){if(x0<left)left=x0;if(x1>right)right=x1;if(y0<top)top=y0;if(y1>bottom)bottom=y1}
   let A=temp[i+3],A1=temp[j+3]-A,A2=temp[k+3]-A
   if(mode==='cut'&&Math.min(A,A+A1,A+A2)>sectionH)continue
   let z0=temp[i+2],z1=temp[j+2]-z0,z2=temp[k+2]-z0,inv=1/det,du=m*inv,dv=-v*inv,eu=-l*inv,ev=u*inv
   let ambient=.96+.06*temp[i+5],L=(temp[i+4]+temp[j+4]+temp[k+4])*.3333
   let r1=lit?rr*ambient+L*sr:4096,g1=lit?rg*ambient+L*sg:4096,b1=lit?rb*ambient+L*sb:4096
   let rgb=lu[Math.min(4096,(r1*R)|0)]|(lu[Math.min(4096,(g1*G)|0)]<<8)|(lu[Math.min(4096,(b1*B)|0)]<<16)|0xff000000
   let s0=0,t0=0,s1=0,s2=0,t1=0,t2=0
   if(tex){s0=uv[ia*2]*tw;t0=(1-uv[ia*2+1])*th;s1=uv[ib*2]*tw-s0;s2=uv[ic*2]*tw-s0;t1=(1-uv[ib*2+1])*th-t0;t2=(1-uv[ic*2+1])*th-t0}
   for(let py=y0;py<=y1;py++){
    let a=(x0-x)*du+(py-y)*eu,b=(x0-x)*dv+(py-y)*ev
    for(let ix=py*W+x0,end=ix+x1-x0;ix<=end;ix++,a+=du,b+=dv){
     if(a<-.00001||b<-.00001||a+b>1.00001)continue
     let depthZ=z0+a*z1+b*z2
     if(depthZ< -330||depthZ>=depth[ix]||A+A1*a+A2*b>sectionH)continue
     let val=rgb
     if(tex){
      let U=Math.min(tw-1,Math.max(0,(s0+s1*a+s2*b)|0)),Y=Math.min(th-1,Math.max(0,(t0+t1*a+t2*b)|0))
      val=tx[Y*tw+U]
      if(lit){let fac=Math.min(1.06,.84+rr*.000075);val=(Math.min(255,(val&255)*fac)|0)|(Math.min(255,((val>>>8)&255)*fac)<<8)|(Math.min(255,((val>>>16)&255)*fac)<<16)|0xff000000}
     }
     if(!trans){depth[ix]=depthZ;rgba[ix]=val}
     else{
      let aa=(val>>>24)/255*opacity,bb=1-aa,t=rgba[ix]
      if(aa<.01)continue
      rgba[ix]=((t&255)*bb+(val&255)*aa)|((((t>>8)&255)*bb+((val>>8)&255)*aa)<<8)|((((t>>16)&255)*bb+((val>>16)&255)*aa)<<16)|0xff000000
     }
    }
   }
  }
  tri+=length/3
 }
 function visit(o,transparent){
  if(!o.visible)return
  if(o.isMesh&&!!o.material.transparent===transparent){draws++
   if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,I);V.multiplyMatrices(o.matrixWorld,I);o.getColorAt(i,mcol);renderPart(o,o.geometry,o.material,V,mcol)}}
   else renderPart(o,o.geometry,o.material,o.matrixWorld,o.material.color)
  }
  for(let a of o.children)visit(a,transparent)
 }
 function render(scene,camera){
   tri=0;draws=0;P.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   let key=[stationRev,camera.near,zoneChanges,mode,center[0],center[1],pitch,yaw,zoom,sectionH,sky.intensity,sun.intensity,inspectOnly,routeIndex].join(':')
   let changing=new Set([...roster.map(a=>a.g),...doors.map(a=>a.gate),...moving.map(m=>m.m),focusObj])
   rr=sky.intensity*1245*sky.color.r+168;rg=sky.intensity*1245*sky.color.g+145;rb=sky.intensity*1245*sky.color.b+150;sr=sun.intensity*1260*sun.color.r;sg=sun.intensity*1260*sun.color.g;sb=sun.intensity*1260*sun.color.b
   const changed=key!==lastKey
   if(changed)scene.updateMatrixWorld()
   else for(let o of changing)o.updateMatrixWorld()
   tiles.restore(changed,rgba,still,depth,baseD)
   dynamic=false
   if(changed){
    depth.fill(1e9);rgba.fill(0)
    for(let t of [false,true])for(let o of world.children)if(!changing.has(o))visit(o,t)
    still.set(rgba);baseD.set(depth);lastKey=key
    ctx.putImageData(buf,0,0)
   }
   dynamic=true
   for(let t of [false,true])for(let o of changing){
     if(!o.visible)continue
     left=W;right=-1;top=H;bottom=-1
     visit(o,t)
     tiles.dirty(left,top,right,bottom)
   }
   tiles.present(rgba,still,changed)
   info.render.calls=draws;info.render.triangles=tri
 }
 return {setPixelRatio(f){factor=f},setSize,render,info,software:true}
}

