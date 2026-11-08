(()=>{var mu="160",Vs={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Ws={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},ag=0,lf=1,og=2;var zl=1,gu=2,Li=3,Pn=0,pn=1,wt=2;var nn=0,ts=1,Oi=2,cf=3,hf=4,bu=5,Vn=100,lg=101,cg=102,uf=103,df=104,kr=200,hg=201,ug=202,dg=203,Ah=204,Rh=205,Hl=206,fg=207,Gl=208,pg=209,mg=210,gg=211,bg=212,xg=213,vg=214,yg=0,_g=1,Mg=2,el=3,wg=4,Sg=5,Eg=6,Tg=7,Zp=0,Ag=1,Rg=2,ns=0,xu=1,vu=2,yu=3,Ba=4,Cg=5,_u=6,ff="attached",Pg="detached",Jp=300,_r=301,Mr=302,va=303,Ch=304,Vl=306,Bt=1e3,Tn=1001,ya=1002,_t=1003,tl=1004;var da=1005;var Mt=1006,Mu=1007;var Ui=1008;var di=1009,Lg=1010,Ig=1011,wu=1012,Qp=1013,$i=1014,On=1015,Rt=1016,$p=1017,em=1018,Ni=1020,Dg=1021,Mn=1023,Ng=1024,Og=1025,Os=1026,is=1027,Ug=1028,tm=1029,kg=1030,nm=1031,im=1033,Wc=33776,Xc=33777,jc=33778,qc=33779,pf=35840,mf=35841,gf=35842,bf=35843,sm=36196,xf=37492,vf=37496,yf=37808,_f=37809,Mf=37810,wf=37811,Sf=37812,Ef=37813,Tf=37814,Af=37815,Rf=37816,Cf=37817,Pf=37818,Lf=37819,If=37820,Df=37821,Yc=36492,Nf=36494,Of=36495,Fg=36283,Uf=36284,kf=36285,Ff=36286,Bg=2200,zg=2201,Hg=2202,wr=2300,ks=2301,Kc=2302,fr=2400,pr=2401,nl=2402,Su=2500,Gg=2501,rm=0,Wl=1,za=2,am=3e3,Us=3001,Vg=3200,Wg=3201,Eu=0,Xg=1,Wn="",Je="srgb",Dt="srgb-linear",Tu="display-p3",Xl="display-p3-linear",il="linear",gt="srgb",sl="rec709",rl="p3";var Zs=7680;var Bf=519,jg=512,qg=513,Yg=514,om=515,Kg=516,Zg=517,Jg=518,Qg=519,Ph=35044;var zf="300 es",Lh=1035,Di=2e3,al=2001,ii=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let i=this._listeners[e];if(i!==void 0){let s=i.indexOf(t);s!==-1&&i.splice(s,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let n=this._listeners[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let s=0,a=i.length;s<a;s++)i[s].call(this,e);e.target=null}}},yn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Hf=1234567,xr=Math.PI/180,Sr=180/Math.PI;function Xn(){let r=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(yn[r&255]+yn[r>>8&255]+yn[r>>16&255]+yn[r>>24&255]+"-"+yn[e&255]+yn[e>>8&255]+"-"+yn[e>>16&15|64]+yn[e>>24&255]+"-"+yn[t&63|128]+yn[t>>8&255]+"-"+yn[t>>16&255]+yn[t>>24&255]+yn[n&255]+yn[n>>8&255]+yn[n>>16&255]+yn[n>>24&255]).toLowerCase()}function Kt(r,e,t){return Math.max(e,Math.min(t,r))}function Au(r,e){return(r%e+e)%e}function $g(r,e,t,n,i){return n+(r-e)*(i-n)/(t-e)}function eb(r,e,t){return r!==e?(t-r)/(e-r):0}function fa(r,e,t){return(1-t)*r+t*e}function tb(r,e,t,n){return fa(r,e,1-Math.exp(-t*n))}function nb(r,e=1){return e-Math.abs(Au(r,e*2)-e)}function ib(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e),r*r*(3-2*r))}function sb(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e),r*r*r*(r*(r*6-15)+10))}function rb(r,e){return r+Math.floor(Math.random()*(e-r+1))}function ab(r,e){return r+Math.random()*(e-r)}function ob(r){return r*(.5-Math.random())}function lb(r){r!==void 0&&(Hf=r);let e=Hf+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function cb(r){return r*xr}function hb(r){return r*Sr}function Ih(r){return(r&r-1)===0&&r!==0}function ub(r){return Math.pow(2,Math.ceil(Math.log(r)/Math.LN2))}function ol(r){return Math.pow(2,Math.floor(Math.log(r)/Math.LN2))}function db(r,e,t,n,i){let s=Math.cos,a=Math.sin,o=s(t/2),l=a(t/2),c=s((e+n)/2),h=a((e+n)/2),u=s((e-n)/2),d=a((e-n)/2),f=s((n-e)/2),m=a((n-e)/2);switch(i){case"XYX":r.set(o*h,l*u,l*d,o*c);break;case"YZY":r.set(l*d,o*h,l*u,o*c);break;case"ZXZ":r.set(l*u,l*d,o*h,o*c);break;case"XZX":r.set(o*h,l*m,l*f,o*c);break;case"YXY":r.set(l*f,o*h,l*m,o*c);break;case"ZYZ":r.set(l*m,l*f,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function ui(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("Invalid component type.")}}function pt(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return Math.round(r*4294967295);case Uint16Array:return Math.round(r*65535);case Uint8Array:return Math.round(r*255);case Int32Array:return Math.round(r*2147483647);case Int16Array:return Math.round(r*32767);case Int8Array:return Math.round(r*127);default:throw new Error("Invalid component type.")}}var jl={DEG2RAD:xr,RAD2DEG:Sr,generateUUID:Xn,clamp:Kt,euclideanModulo:Au,mapLinear:$g,inverseLerp:eb,lerp:fa,damp:tb,pingpong:nb,smoothstep:ib,smootherstep:sb,randInt:rb,randFloat:ab,randFloatSpread:ob,seededRandom:lb,degToRad:cb,radToDeg:hb,isPowerOfTwo:Ih,ceilPowerOfTwo:ub,floorPowerOfTwo:ol,setQuaternionFromProperEuler:db,normalize:pt,denormalize:ui},oe=class r{constructor(e=0,t=0){r.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Kt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*n-a*i+e.x,this.y=s*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},tt=class r{constructor(e,t,n,i,s,a,o,l,c){r.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,l,c)}set(e,t,n,i,s,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=i,h[2]=o,h[3]=t,h[4]=s,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],m=n[8],v=i[0],g=i[3],p=i[6],b=i[1],x=i[4],y=i[7],w=i[2],S=i[5],T=i[8];return s[0]=a*v+o*b+l*w,s[3]=a*g+o*x+l*S,s[6]=a*p+o*y+l*T,s[1]=c*v+h*b+u*w,s[4]=c*g+h*x+u*S,s[7]=c*p+h*y+u*T,s[2]=d*v+f*b+m*w,s[5]=d*g+f*x+m*S,s[8]=d*p+f*y+m*T,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*s*h+n*o*l+i*s*c-i*a*l}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*s,f=c*s-a*l,m=t*u+n*d+i*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/m;return e[0]=u*v,e[1]=(i*c-h*n)*v,e[2]=(o*n-i*a)*v,e[3]=d*v,e[4]=(h*t-i*l)*v,e[5]=(i*s-o*t)*v,e[6]=f*v,e[7]=(n*l-c*t)*v,e[8]=(a*t-n*s)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,a,o){let l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-i*c,i*l,-i*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Zc.makeScale(e,t)),this}rotate(e){return this.premultiply(Zc.makeRotation(-e)),this}translate(e,t){return this.premultiply(Zc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Zc=new tt;function lm(r){for(let e=r.length-1;e>=0;--e)if(r[e]>=65535)return!0;return!1}function _a(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function fb(){let r=_a("canvas");return r.style.display="block",r}var Gf={};function pa(r){r in Gf||(Gf[r]=!0,console.warn(r))}var Vf=new tt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Wf=new tt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),yo={[Dt]:{transfer:il,primaries:sl,toReference:r=>r,fromReference:r=>r},[Je]:{transfer:gt,primaries:sl,toReference:r=>r.convertSRGBToLinear(),fromReference:r=>r.convertLinearToSRGB()},[Xl]:{transfer:il,primaries:rl,toReference:r=>r.applyMatrix3(Wf),fromReference:r=>r.applyMatrix3(Vf)},[Tu]:{transfer:gt,primaries:rl,toReference:r=>r.convertSRGBToLinear().applyMatrix3(Wf),fromReference:r=>r.applyMatrix3(Vf).convertLinearToSRGB()}},pb=new Set([Dt,Xl]),ot={enabled:!0,_workingColorSpace:Dt,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(r){if(!pb.has(r))throw new Error(`Unsupported working color space, "${r}".`);this._workingColorSpace=r},convert:function(r,e,t){if(this.enabled===!1||e===t||!e||!t)return r;let n=yo[e].toReference,i=yo[t].fromReference;return i(n(r))},fromWorkingColorSpace:function(r,e){return this.convert(r,this._workingColorSpace,e)},toWorkingColorSpace:function(r,e){return this.convert(r,e,this._workingColorSpace)},getPrimaries:function(r){return yo[r].primaries},getTransfer:function(r){return r===Wn?il:yo[r].transfer}};function vr(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function Jc(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}var Js,ll=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Js===void 0&&(Js=_a("canvas")),Js.width=e.width,Js.height=e.height;let n=Js.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Js}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=_a("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let a=0;a<s.length;a++)s[a]=vr(s[a]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(vr(t[n]/255)*255):t[n]=vr(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},mb=0,cl=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:mb++}),this.uuid=Xn(),this.data=e,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?s.push(Qc(i[a].image)):s.push(Qc(i[a]))}else s=Qc(i);n.url=s}return t||(e.images[this.uuid]=n),n}};function Qc(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?ll.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var gb=0,Zt=class r extends ii{constructor(e=r.DEFAULT_IMAGE,t=r.DEFAULT_MAPPING,n=Tn,i=Tn,s=Mt,a=Ui,o=Mn,l=di,c=r.DEFAULT_ANISOTROPY,h=Wn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:gb++}),this.uuid=Xn(),this.name="",this.source=new cl(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new oe(0,0),this.repeat=new oe(1,1),this.center=new oe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new tt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(pa("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===Us?Je:Wn),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Jp)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Bt:e.x=e.x-Math.floor(e.x);break;case Tn:e.x=e.x<0?0:1;break;case ya:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Bt:e.y=e.y-Math.floor(e.y);break;case Tn:e.y=e.y<0?0:1;break;case ya:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return pa("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Je?Us:am}set encoding(e){pa("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=e===Us?Je:Wn}};Zt.DEFAULT_IMAGE=null;Zt.DEFAULT_MAPPING=Jp;Zt.DEFAULT_ANISOTROPY=1;var dt=class r{constructor(e=0,t=0,n=0,i=1){r.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i+a[12]*s,this.y=a[1]*t+a[5]*n+a[9]*i+a[13]*s,this.z=a[2]*t+a[6]*n+a[10]*i+a[14]*s,this.w=a[3]*t+a[7]*n+a[11]*i+a[15]*s,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,s,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],m=l[9],v=l[2],g=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-v)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+v)<.1&&Math.abs(m+g)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let x=(c+1)/2,y=(f+1)/2,w=(p+1)/2,S=(h+d)/4,T=(u+v)/4,N=(m+g)/4;return x>y&&x>w?x<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(x),i=S/n,s=T/n):y>w?y<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(y),n=S/i,s=N/i):w<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(w),n=T/s,i=N/s),this.set(n,i,s,t),this}let b=Math.sqrt((g-m)*(g-m)+(u-v)*(u-v)+(d-h)*(d-h));return Math.abs(b)<.001&&(b=1),this.x=(g-m)/b,this.y=(u-v)/b,this.z=(d-h)/b,this.w=Math.acos((c+f+p-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Dh=class extends ii{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new dt(0,0,e,t),this.scissorTest=!1,this.viewport=new dt(0,0,e,t);let i={width:e,height:t,depth:1};n.encoding!==void 0&&(pa("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===Us?Je:Wn),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Mt,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new Zt(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(e,t,n=1){(this.width!==e||this.height!==t||this.depth!==n)&&(this.width=e,this.height=t,this.depth=n,this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.texture.isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new cl(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Et=class extends Dh{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},hl=class extends Zt{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=_t,this.minFilter=_t,this.wrapR=Tn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Nh=class extends Zt{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=_t,this.minFilter=_t,this.wrapR=Tn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var xt=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],d=s[a+0],f=s[a+1],m=s[a+2],v=s[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=d,e[t+1]=f,e[t+2]=m,e[t+3]=v;return}if(u!==v||l!==d||c!==f||h!==m){let g=1-o,p=l*d+c*f+h*m+u*v,b=p>=0?1:-1,x=1-p*p;if(x>Number.EPSILON){let w=Math.sqrt(x),S=Math.atan2(w,p*b);g=Math.sin(g*S)/w,o=Math.sin(o*S)/w}let y=o*b;if(l=l*g+d*y,c=c*g+f*y,h=h*g+m*y,u=u*g+v*y,g===1-o){let w=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=w,c*=w,h*=w,u*=w}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,s,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=s[a],d=s[a+1],f=s[a+2],m=s[a+3];return e[t]=o*m+h*u+l*f-c*d,e[t+1]=l*m+h*d+c*u-o*f,e[t+2]=c*m+h*f+o*d-l*u,e[t+3]=h*m-o*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,s=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(s/2),d=l(n/2),f=l(i/2),m=l(s/2);switch(a){case"XYZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"YXZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"ZXY":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"ZYX":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"YZX":this._x=d*h*u+c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u-d*f*m;break;case"XZY":this._x=d*h*u-c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u+d*f*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],s=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(s-c)*f,this._z=(a-i)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(s+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(s-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-i)/f,this._x=(s+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Kt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,s=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+i*c-s*l,this._y=i*h+a*l+s*o-n*c,this._z=s*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-s*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,i=this._y,s=this._z,a=this._w,o=a*e._w+n*e._x+i*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=i,this._z=s,this;let l=1-o*o;if(l<=Number.EPSILON){let f=1-t;return this._w=f*a+t*this._w,this._x=f*n+t*this._x,this._y=f*i+t*this._y,this._z=f*s+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-t)*h)/c,d=Math.sin(t*h)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=i*u+this._y*d,this._z=s*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=Math.random(),t=Math.sqrt(1-e),n=Math.sqrt(e),i=2*Math.PI*Math.random(),s=2*Math.PI*Math.random();return this.set(t*Math.cos(i),n*Math.sin(s),n*Math.cos(s),t*Math.sin(i))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},A=class r{constructor(e=0,t=0,n=0){r.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Xf.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Xf.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=e.elements,a=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*a,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*a,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,s=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*i-o*n),h=2*(o*t-s*i),u=2*(s*n-a*t);return this.x=t+l*c+a*u-o*h,this.y=n+l*h+o*c-s*u,this.z=i+l*u+s*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,s=e.z,a=t.x,o=t.y,l=t.z;return this.x=i*l-s*o,this.y=s*a-n*l,this.z=n*o-i*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return $c.copy(this).projectOnVector(e),this.sub($c)}reflect(e){return this.sub($c.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Kt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=(Math.random()-.5)*2,t=Math.random()*Math.PI*2,n=Math.sqrt(1-e**2);return this.x=n*Math.cos(t),this.y=n*Math.sin(t),this.z=e,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},$c=new A,Xf=new xt,gn=class{constructor(e=new A(1/0,1/0,1/0),t=new A(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ei.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ei.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ei.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,ei):ei.fromBufferAttribute(s,a),ei.applyMatrix4(e.matrixWorld),this.expandByPoint(ei);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),_o.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),_o.copy(n.boundingBox)),_o.applyMatrix4(e.matrixWorld),this.union(_o)}let i=e.children;for(let s=0,a=i.length;s<a;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,ei),ei.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ra),Mo.subVectors(this.max,ra),Qs.subVectors(e.a,ra),$s.subVectors(e.b,ra),er.subVectors(e.c,ra),Yi.subVectors($s,Qs),Ki.subVectors(er,$s),Rs.subVectors(Qs,er);let t=[0,-Yi.z,Yi.y,0,-Ki.z,Ki.y,0,-Rs.z,Rs.y,Yi.z,0,-Yi.x,Ki.z,0,-Ki.x,Rs.z,0,-Rs.x,-Yi.y,Yi.x,0,-Ki.y,Ki.x,0,-Rs.y,Rs.x,0];return!eh(t,Qs,$s,er,Mo)||(t=[1,0,0,0,1,0,0,0,1],!eh(t,Qs,$s,er,Mo))?!1:(wo.crossVectors(Yi,Ki),t=[wo.x,wo.y,wo.z],eh(t,Qs,$s,er,Mo))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ei).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ei).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ei[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ei[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ei[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ei[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ei[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ei[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ei[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ei[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ei),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Ei=[new A,new A,new A,new A,new A,new A,new A,new A],ei=new A,_o=new gn,Qs=new A,$s=new A,er=new A,Yi=new A,Ki=new A,Rs=new A,ra=new A,Mo=new A,wo=new A,Cs=new A;function eh(r,e,t,n,i){for(let s=0,a=r.length-3;s<=a;s+=3){Cs.fromArray(r,s);let o=i.x*Math.abs(Cs.x)+i.y*Math.abs(Cs.y)+i.z*Math.abs(Cs.z),l=e.dot(Cs),c=t.dot(Cs),h=n.dot(Cs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var bb=new gn,aa=new A,th=new A,Un=class{constructor(e=new A,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):bb.setFromPoints(e).getCenter(n);let i=0;for(let s=0,a=e.length;s<a;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;aa.subVectors(e,this.center);let t=aa.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(aa,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(th.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(aa.copy(e.center).add(th)),this.expandByPoint(aa.copy(e.center).sub(th))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},Ti=new A,nh=new A,So=new A,Zi=new A,ih=new A,Eo=new A,sh=new A,ki=class{constructor(e=new A,t=new A(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ti)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ti.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ti.copy(this.origin).addScaledVector(this.direction,t),Ti.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){nh.copy(e).add(t).multiplyScalar(.5),So.copy(t).sub(e).normalize(),Zi.copy(this.origin).sub(nh);let s=e.distanceTo(t)*.5,a=-this.direction.dot(So),o=Zi.dot(this.direction),l=-Zi.dot(So),c=Zi.lengthSq(),h=Math.abs(1-a*a),u,d,f,m;if(h>0)if(u=a*l-o,d=a*o-l,m=s*h,u>=0)if(d>=-m)if(d<=m){let v=1/h;u*=v,d*=v,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-m?(u=Math.max(0,-(-a*s+o)),d=u>0?-s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c):d<=m?(u=0,d=Math.min(Math.max(-s,-l),s),f=d*(d+2*l)+c):(u=Math.max(0,-(a*s+o)),d=u>0?s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c);else d=a>0?-s:s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(nh).addScaledVector(So,d),f}intersectSphere(e,t){Ti.subVectors(e.center,this.origin);let n=Ti.dot(this.direction),i=Ti.dot(Ti)-n*n,s=e.radius*e.radius;if(i>s)return null;let a=Math.sqrt(s-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,s,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,i=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,i=(e.min.x-d.x)*c),h>=0?(s=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(s=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),n>a||s>i||((s>n||isNaN(n))&&(n=s),(a<i||isNaN(i))&&(i=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,Ti)!==null}intersectTriangle(e,t,n,i,s){ih.subVectors(t,e),Eo.subVectors(n,e),sh.crossVectors(ih,Eo);let a=this.direction.dot(sh),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Zi.subVectors(this.origin,e);let l=o*this.direction.dot(Eo.crossVectors(Zi,Eo));if(l<0)return null;let c=o*this.direction.dot(ih.cross(Zi));if(c<0||l+c>a)return null;let h=-o*Zi.dot(sh);return h<0?null:this.at(h/a,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Me=class r{constructor(e,t,n,i,s,a,o,l,c,h,u,d,f,m,v,g){r.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,l,c,h,u,d,f,m,v,g)}set(e,t,n,i,s,a,o,l,c,h,u,d,f,m,v,g){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=i,p[1]=s,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=m,p[11]=v,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new r().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,i=1/tr.setFromMatrixColumn(e,0).length(),s=1/tr.setFromMatrixColumn(e,1).length(),a=1/tr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,s=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(s),u=Math.sin(s);if(e.order==="XYZ"){let d=a*h,f=a*u,m=o*h,v=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+m*c,t[5]=d-v*c,t[9]=-o*l,t[2]=v-d*c,t[6]=m+f*c,t[10]=a*l}else if(e.order==="YXZ"){let d=l*h,f=l*u,m=c*h,v=c*u;t[0]=d+v*o,t[4]=m*o-f,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-m,t[6]=v+d*o,t[10]=a*l}else if(e.order==="ZXY"){let d=l*h,f=l*u,m=c*h,v=c*u;t[0]=d-v*o,t[4]=-a*u,t[8]=m+f*o,t[1]=f+m*o,t[5]=a*h,t[9]=v-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let d=a*h,f=a*u,m=o*h,v=o*u;t[0]=l*h,t[4]=m*c-f,t[8]=d*c+v,t[1]=l*u,t[5]=v*c+d,t[9]=f*c-m,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let d=a*l,f=a*c,m=o*l,v=o*c;t[0]=l*h,t[4]=v-d*u,t[8]=m*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*u+m,t[10]=d-v*u}else if(e.order==="XZY"){let d=a*l,f=a*c,m=o*l,v=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+v,t[5]=a*h,t[9]=f*u-m,t[2]=m*u-f,t[6]=o*h,t[10]=v*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(xb,e,vb)}lookAt(e,t,n){let i=this.elements;return Dn.subVectors(e,t),Dn.lengthSq()===0&&(Dn.z=1),Dn.normalize(),Ji.crossVectors(n,Dn),Ji.lengthSq()===0&&(Math.abs(n.z)===1?Dn.x+=1e-4:Dn.z+=1e-4,Dn.normalize(),Ji.crossVectors(n,Dn)),Ji.normalize(),To.crossVectors(Dn,Ji),i[0]=Ji.x,i[4]=To.x,i[8]=Dn.x,i[1]=Ji.y,i[5]=To.y,i[9]=Dn.y,i[2]=Ji.z,i[6]=To.z,i[10]=Dn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],m=n[2],v=n[6],g=n[10],p=n[14],b=n[3],x=n[7],y=n[11],w=n[15],S=i[0],T=i[4],N=i[8],_=i[12],M=i[1],k=i[5],P=i[9],W=i[13],L=i[2],B=i[6],H=i[10],j=i[14],Q=i[3],q=i[7],R=i[11],F=i[15];return s[0]=a*S+o*M+l*L+c*Q,s[4]=a*T+o*k+l*B+c*q,s[8]=a*N+o*P+l*H+c*R,s[12]=a*_+o*W+l*j+c*F,s[1]=h*S+u*M+d*L+f*Q,s[5]=h*T+u*k+d*B+f*q,s[9]=h*N+u*P+d*H+f*R,s[13]=h*_+u*W+d*j+f*F,s[2]=m*S+v*M+g*L+p*Q,s[6]=m*T+v*k+g*B+p*q,s[10]=m*N+v*P+g*H+p*R,s[14]=m*_+v*W+g*j+p*F,s[3]=b*S+x*M+y*L+w*Q,s[7]=b*T+x*k+y*B+w*q,s[11]=b*N+x*P+y*H+w*R,s[15]=b*_+x*W+y*j+w*F,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],m=e[3],v=e[7],g=e[11],p=e[15];return m*(+s*l*u-i*c*u-s*o*d+n*c*d+i*o*f-n*l*f)+v*(+t*l*f-t*c*d+s*a*d-i*a*f+i*c*h-s*l*h)+g*(+t*c*u-t*o*f-s*a*u+n*a*f+s*o*h-n*c*h)+p*(-i*o*h-t*l*u+t*o*d+i*a*u-n*a*d+n*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],m=e[12],v=e[13],g=e[14],p=e[15],b=u*g*c-v*d*c+v*l*f-o*g*f-u*l*p+o*d*p,x=m*d*c-h*g*c-m*l*f+a*g*f+h*l*p-a*d*p,y=h*v*c-m*u*c+m*o*f-a*v*f-h*o*p+a*u*p,w=m*u*l-h*v*l-m*o*d+a*v*d+h*o*g-a*u*g,S=t*b+n*x+i*y+s*w;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/S;return e[0]=b*T,e[1]=(v*d*s-u*g*s-v*i*f+n*g*f+u*i*p-n*d*p)*T,e[2]=(o*g*s-v*l*s+v*i*c-n*g*c-o*i*p+n*l*p)*T,e[3]=(u*l*s-o*d*s-u*i*c+n*d*c+o*i*f-n*l*f)*T,e[4]=x*T,e[5]=(h*g*s-m*d*s+m*i*f-t*g*f-h*i*p+t*d*p)*T,e[6]=(m*l*s-a*g*s-m*i*c+t*g*c+a*i*p-t*l*p)*T,e[7]=(a*d*s-h*l*s+h*i*c-t*d*c-a*i*f+t*l*f)*T,e[8]=y*T,e[9]=(m*u*s-h*v*s-m*n*f+t*v*f+h*n*p-t*u*p)*T,e[10]=(a*v*s-m*o*s+m*n*c-t*v*c-a*n*p+t*o*p)*T,e[11]=(h*o*s-a*u*s-h*n*c+t*u*c+a*n*f-t*o*f)*T,e[12]=w*T,e[13]=(h*v*i-m*u*i+m*n*d-t*v*d-h*n*g+t*u*g)*T,e[14]=(m*o*i-a*v*i-m*n*l+t*v*l+a*n*g-t*o*g)*T,e[15]=(a*u*i-h*o*i+h*n*l-t*u*l-a*n*d+t*o*d)*T,this}scale(e){let t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),s=1-n,a=e.x,o=e.y,l=e.z,c=s*a,h=s*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,s*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,a){return this.set(1,n,s,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,s=t._x,a=t._y,o=t._z,l=t._w,c=s+s,h=a+a,u=o+o,d=s*c,f=s*h,m=s*u,v=a*h,g=a*u,p=o*u,b=l*c,x=l*h,y=l*u,w=n.x,S=n.y,T=n.z;return i[0]=(1-(v+p))*w,i[1]=(f+y)*w,i[2]=(m-x)*w,i[3]=0,i[4]=(f-y)*S,i[5]=(1-(d+p))*S,i[6]=(g+b)*S,i[7]=0,i[8]=(m+x)*T,i[9]=(g-b)*T,i[10]=(1-(d+v))*T,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements,s=tr.set(i[0],i[1],i[2]).length(),a=tr.set(i[4],i[5],i[6]).length(),o=tr.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),e.x=i[12],e.y=i[13],e.z=i[14],ti.copy(this);let c=1/s,h=1/a,u=1/o;return ti.elements[0]*=c,ti.elements[1]*=c,ti.elements[2]*=c,ti.elements[4]*=h,ti.elements[5]*=h,ti.elements[6]*=h,ti.elements[8]*=u,ti.elements[9]*=u,ti.elements[10]*=u,t.setFromRotationMatrix(ti),n.x=s,n.y=a,n.z=o,this}makePerspective(e,t,n,i,s,a,o=Di){let l=this.elements,c=2*s/(t-e),h=2*s/(n-i),u=(t+e)/(t-e),d=(n+i)/(n-i),f,m;if(o===Di)f=-(a+s)/(a-s),m=-2*a*s/(a-s);else if(o===al)f=-a/(a-s),m=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,s,a,o=Di){let l=this.elements,c=1/(t-e),h=1/(n-i),u=1/(a-s),d=(t+e)*c,f=(n+i)*h,m,v;if(o===Di)m=(a+s)*u,v=-2*u;else if(o===al)m=s*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=v,l[14]=-m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},tr=new A,ti=new Me,xb=new A(0,0,0),vb=new A(1,1,1),Ji=new A,To=new A,Dn=new A,jf=new Me,qf=new xt,ul=class r{constructor(e=0,t=0,n=0,i=r.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,s=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(Kt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Kt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(Kt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-Kt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Kt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Kt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return jf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(jf,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return qf.setFromEuler(this),this.setFromQuaternion(qf,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ul.DEFAULT_ORDER="XYZ";var Ma=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},yb=0,Yf=new A,nr=new xt,Ai=new Me,Ao=new A,oa=new A,_b=new A,Mb=new xt,Kf=new A(1,0,0),Zf=new A(0,1,0),Jf=new A(0,0,1),wb={type:"added"},Sb={type:"removed"},Nt=class r extends ii{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:yb++}),this.uuid=Xn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let e=new A,t=new ul,n=new xt,i=new A(1,1,1);function s(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Me},normalMatrix:{value:new tt}}),this.matrix=new Me,this.matrixWorld=new Me,this.matrixAutoUpdate=r.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=r.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ma,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return nr.setFromAxisAngle(e,t),this.quaternion.multiply(nr),this}rotateOnWorldAxis(e,t){return nr.setFromAxisAngle(e,t),this.quaternion.premultiply(nr),this}rotateX(e){return this.rotateOnAxis(Kf,e)}rotateY(e){return this.rotateOnAxis(Zf,e)}rotateZ(e){return this.rotateOnAxis(Jf,e)}translateOnAxis(e,t){return Yf.copy(e).applyQuaternion(this.quaternion),this.position.add(Yf.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Kf,e)}translateY(e){return this.translateOnAxis(Zf,e)}translateZ(e){return this.translateOnAxis(Jf,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ai.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ao.copy(e):Ao.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),oa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ai.lookAt(oa,Ao,this.up):Ai.lookAt(Ao,oa,this.up),this.quaternion.setFromRotationMatrix(Ai),i&&(Ai.extractRotation(i.matrixWorld),nr.setFromRotationMatrix(Ai),this.quaternion.premultiply(nr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(wb)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Sb)),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ai.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ai.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ai),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(oa,e,_b),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(oa,Mb,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++){let s=t[n];(s.matrixWorldAutoUpdate===!0||e===!0)&&s.updateMatrixWorld(e)}}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){let i=this.children;for(let s=0,a=i.length;s<a;s++){let o=i[s];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxGeometryCount=this._maxGeometryCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(e),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];s(e.shapes,u)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));i.material=o}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(s(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),f=a(e.animations),m=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}};Nt.DEFAULT_UP=new A(0,1,0);Nt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Nt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ni=new A,Ri=new A,rh=new A,Ci=new A,ir=new A,sr=new A,Qf=new A,ah=new A,oh=new A,lh=new A,Ro=!1,Ns=class r{constructor(e=new A,t=new A,n=new A){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),ni.subVectors(e,t),i.cross(ni);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(e,t,n,i,s){ni.subVectors(i,t),Ri.subVectors(n,t),rh.subVectors(e,t);let a=ni.dot(ni),o=ni.dot(Ri),l=ni.dot(rh),c=Ri.dot(Ri),h=Ri.dot(rh),u=a*c-o*o;if(u===0)return s.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,m=(a*h-o*l)*d;return s.set(1-f-m,m,f)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Ci)===null?!1:Ci.x>=0&&Ci.y>=0&&Ci.x+Ci.y<=1}static getUV(e,t,n,i,s,a,o,l){return Ro===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Ro=!0),this.getInterpolation(e,t,n,i,s,a,o,l)}static getInterpolation(e,t,n,i,s,a,o,l){return this.getBarycoord(e,t,n,i,Ci)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Ci.x),l.addScaledVector(a,Ci.y),l.addScaledVector(o,Ci.z),l)}static isFrontFacing(e,t,n,i){return ni.subVectors(n,t),Ri.subVectors(e,t),ni.cross(Ri).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ni.subVectors(this.c,this.b),Ri.subVectors(this.a,this.b),ni.cross(Ri).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return r.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return r.getBarycoord(e,this.a,this.b,this.c,t)}getUV(e,t,n,i,s){return Ro===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Ro=!0),r.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}getInterpolation(e,t,n,i,s){return r.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return r.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return r.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,s=this.c,a,o;ir.subVectors(i,n),sr.subVectors(s,n),ah.subVectors(e,n);let l=ir.dot(ah),c=sr.dot(ah);if(l<=0&&c<=0)return t.copy(n);oh.subVectors(e,i);let h=ir.dot(oh),u=sr.dot(oh);if(h>=0&&u<=h)return t.copy(i);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(n).addScaledVector(ir,a);lh.subVectors(e,s);let f=ir.dot(lh),m=sr.dot(lh);if(m>=0&&f<=m)return t.copy(s);let v=f*c-l*m;if(v<=0&&c>=0&&m<=0)return o=c/(c-m),t.copy(n).addScaledVector(sr,o);let g=h*m-f*u;if(g<=0&&u-h>=0&&f-m>=0)return Qf.subVectors(s,i),o=(u-h)/(u-h+(f-m)),t.copy(i).addScaledVector(Qf,o);let p=1/(g+v+d);return a=v*p,o=d*p,t.copy(n).addScaledVector(ir,a).addScaledVector(sr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},cm={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Qi={h:0,s:0,l:0},Co={h:0,s:0,l:0};function ch(r,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?r+(e-r)*6*t:t<1/2?e:t<2/3?r+(e-r)*6*(2/3-t):r}var we=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Je){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ot.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=ot.workingColorSpace){return this.r=e,this.g=t,this.b=n,ot.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=ot.workingColorSpace){if(e=Au(e,1),t=Kt(t,0,1),n=Kt(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,a=2*n-s;this.r=ch(a,s,e+1/3),this.g=ch(a,s,e),this.b=ch(a,s,e-1/3)}return ot.toWorkingColorSpace(this,i),this}setStyle(e,t=Je){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=i[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Je){let n=cm[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=vr(e.r),this.g=vr(e.g),this.b=vr(e.b),this}copyLinearToSRGB(e){return this.r=Jc(e.r),this.g=Jc(e.g),this.b=Jc(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Je){return ot.fromWorkingColorSpace(_n.copy(this),e),Math.round(Kt(_n.r*255,0,255))*65536+Math.round(Kt(_n.g*255,0,255))*256+Math.round(Kt(_n.b*255,0,255))}getHexString(e=Je){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ot.workingColorSpace){ot.fromWorkingColorSpace(_n.copy(this),t);let n=_n.r,i=_n.g,s=_n.b,a=Math.max(n,i,s),o=Math.min(n,i,s),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-s)/u+(i<s?6:0);break;case i:l=(s-n)/u+2;break;case s:l=(n-i)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=ot.workingColorSpace){return ot.fromWorkingColorSpace(_n.copy(this),t),e.r=_n.r,e.g=_n.g,e.b=_n.b,e}getStyle(e=Je){ot.fromWorkingColorSpace(_n.copy(this),e);let t=_n.r,n=_n.g,i=_n.b;return e!==Je?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(Qi),this.setHSL(Qi.h+e,Qi.s+t,Qi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Qi),e.getHSL(Co);let n=fa(Qi.h,Co.h,t),i=fa(Qi.s,Co.s,t),s=fa(Qi.l,Co.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},_n=new we;we.NAMES=cm;var Eb=0,Ln=class extends ii{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Eb++}),this.uuid=Xn(),this.name="",this.type="Material",this.blending=ts,this.side=Pn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ah,this.blendDst=Rh,this.blendEquation=Vn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new we(0,0,0),this.blendAlpha=0,this.depthFunc=el,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Bf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Zs,this.stencilZFail=Zs,this.stencilZPass=Zs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ts&&(n.blending=this.blending),this.side!==Pn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Ah&&(n.blendSrc=this.blendSrc),this.blendDst!==Rh&&(n.blendDst=this.blendDst),this.blendEquation!==Vn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==el&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Bf&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Zs&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Zs&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Zs&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){let a=[];for(let o in s){let l=s[o];delete l.metadata,a.push(l)}return a}if(t){let s=i(e.textures),a=i(e.images);s.length>0&&(n.textures=s),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},sn=class extends Ln{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new we(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Zp,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Ii=Tb();function Tb(){let r=new ArrayBuffer(4),e=new Float32Array(r),t=new Uint32Array(r),n=new Uint32Array(512),i=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[l|256]=32768,i[l]=24,i[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,i[l]=-c-1,i[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,i[l]=13,i[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,i[l]=24,i[l|256]=24):(n[l]=31744,n[l|256]=64512,i[l]=13,i[l|256]=13)}let s=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;!(c&8388608);)c<<=1,h-=8388608;c&=-8388609,h+=947912704,s[l]=c|h}for(let l=1024;l<2048;++l)s[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:i,mantissaTable:s,exponentTable:a,offsetTable:o}}function Ab(r){Math.abs(r)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),r=Kt(r,-65504,65504),Ii.floatView[0]=r;let e=Ii.uint32View[0],t=e>>23&511;return Ii.baseTable[t]+((e&8388607)>>Ii.shiftTable[t])}function Rb(r){let e=r>>10;return Ii.uint32View[0]=Ii.mantissaTable[Ii.offsetTable[e]+(r&1023)]+Ii.exponentTable[e],Ii.floatView[0]}var Ha={toHalfFloat:Ab,fromHalfFloat:Rb},Yt=new A,Po=new oe,St=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Ph,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=On,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Po.fromBufferAttribute(this,t),Po.applyMatrix3(e),this.setXY(t,Po.x,Po.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.applyMatrix3(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.applyMatrix4(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.applyNormalMatrix(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.transformDirection(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=ui(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=pt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ui(t,this.array)),t}setX(e,t){return this.normalized&&(t=pt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ui(t,this.array)),t}setY(e,t){return this.normalized&&(t=pt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ui(t,this.array)),t}setZ(e,t){return this.normalized&&(t=pt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ui(t,this.array)),t}setW(e,t){return this.normalized&&(t=pt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=pt(t,this.array),n=pt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=pt(t,this.array),n=pt(n,this.array),i=pt(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e*=this.itemSize,this.normalized&&(t=pt(t,this.array),n=pt(n,this.array),i=pt(i,this.array),s=pt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Ph&&(e.usage=this.usage),e}};var dl=class extends St{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var fl=class extends St{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var We=class extends St{constructor(e,t,n){super(new Float32Array(e),t,n)}};var Cb=0,Gn=new Me,hh=new Nt,rr=new A,Nn=new gn,la=new gn,fn=new A,ct=class r extends ii{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Cb++}),this.uuid=Xn(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(lm(e)?fl:dl)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new tt().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Gn.makeRotationFromQuaternion(e),this.applyMatrix4(Gn),this}rotateX(e){return Gn.makeRotationX(e),this.applyMatrix4(Gn),this}rotateY(e){return Gn.makeRotationY(e),this.applyMatrix4(Gn),this}rotateZ(e){return Gn.makeRotationZ(e),this.applyMatrix4(Gn),this}translate(e,t,n){return Gn.makeTranslation(e,t,n),this.applyMatrix4(Gn),this}scale(e,t,n){return Gn.makeScale(e,t,n),this.applyMatrix4(Gn),this}lookAt(e){return hh.lookAt(e),hh.updateMatrix(),this.applyMatrix4(hh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(rr).negate(),this.translate(rr.x,rr.y,rr.z),this}setFromPoints(e){let t=[];for(let n=0,i=e.length;n<i;n++){let s=e[n];t.push(s.x,s.y,s.z||0)}return this.setAttribute("position",new We(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new gn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new A(-1/0,-1/0,-1/0),new A(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let s=t[n];Nn.setFromBufferAttribute(s),this.morphTargetsRelative?(fn.addVectors(this.boundingBox.min,Nn.min),this.boundingBox.expandByPoint(fn),fn.addVectors(this.boundingBox.max,Nn.max),this.boundingBox.expandByPoint(fn)):(this.boundingBox.expandByPoint(Nn.min),this.boundingBox.expandByPoint(Nn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Un);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new A,1/0);return}if(e){let n=this.boundingSphere.center;if(Nn.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){let o=t[s];la.setFromBufferAttribute(o),this.morphTargetsRelative?(fn.addVectors(Nn.min,la.min),Nn.expandByPoint(fn),fn.addVectors(Nn.max,la.max),Nn.expandByPoint(fn)):(Nn.expandByPoint(la.min),Nn.expandByPoint(la.max))}Nn.getCenter(n);let i=0;for(let s=0,a=e.count;s<a;s++)fn.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(fn));if(t)for(let s=0,a=t.length;s<a;s++){let o=t[s],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)fn.fromBufferAttribute(o,c),l&&(rr.fromBufferAttribute(e,c),fn.add(rr)),i=Math.max(i,n.distanceToSquared(fn))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.array,i=t.position.array,s=t.normal.array,a=t.uv.array,o=i.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new St(new Float32Array(4*o),4));let l=this.getAttribute("tangent").array,c=[],h=[];for(let M=0;M<o;M++)c[M]=new A,h[M]=new A;let u=new A,d=new A,f=new A,m=new oe,v=new oe,g=new oe,p=new A,b=new A;function x(M,k,P){u.fromArray(i,M*3),d.fromArray(i,k*3),f.fromArray(i,P*3),m.fromArray(a,M*2),v.fromArray(a,k*2),g.fromArray(a,P*2),d.sub(u),f.sub(u),v.sub(m),g.sub(m);let W=1/(v.x*g.y-g.x*v.y);isFinite(W)&&(p.copy(d).multiplyScalar(g.y).addScaledVector(f,-v.y).multiplyScalar(W),b.copy(f).multiplyScalar(v.x).addScaledVector(d,-g.x).multiplyScalar(W),c[M].add(p),c[k].add(p),c[P].add(p),h[M].add(b),h[k].add(b),h[P].add(b))}let y=this.groups;y.length===0&&(y=[{start:0,count:n.length}]);for(let M=0,k=y.length;M<k;++M){let P=y[M],W=P.start,L=P.count;for(let B=W,H=W+L;B<H;B+=3)x(n[B+0],n[B+1],n[B+2])}let w=new A,S=new A,T=new A,N=new A;function _(M){T.fromArray(s,M*3),N.copy(T);let k=c[M];w.copy(k),w.sub(T.multiplyScalar(T.dot(k))).normalize(),S.crossVectors(N,k);let W=S.dot(h[M])<0?-1:1;l[M*4]=w.x,l[M*4+1]=w.y,l[M*4+2]=w.z,l[M*4+3]=W}for(let M=0,k=y.length;M<k;++M){let P=y[M],W=P.start,L=P.count;for(let B=W,H=W+L;B<H;B+=3)_(n[B+0]),_(n[B+1]),_(n[B+2])}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new St(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let i=new A,s=new A,a=new A,o=new A,l=new A,c=new A,h=new A,u=new A;if(e)for(let d=0,f=e.count;d<f;d+=3){let m=e.getX(d+0),v=e.getX(d+1),g=e.getX(d+2);i.fromBufferAttribute(t,m),s.fromBufferAttribute(t,v),a.fromBufferAttribute(t,g),h.subVectors(a,s),u.subVectors(i,s),h.cross(u),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)i.fromBufferAttribute(t,d+0),s.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,s),u.subVectors(i,s),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)fn.fromBufferAttribute(e,t),fn.normalize(),e.setXYZ(t,fn.x,fn.y,fn.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,m=0;for(let v=0,g=l.length;v<g;v++){o.isInterleavedBufferAttribute?f=l[v]*o.data.stride+o.offset:f=l[v]*h;for(let p=0;p<h;p++)d[m++]=c[f++]}return new St(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new r,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=e(l,n);t.setAttribute(o,c)}let s=this.morphAttributes;for(let o in s){let l=[],c=s[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=e(d,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let i={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(i[l]=h,s=!0)}s&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let i=e.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(t))}let s=e.morphAttributes;for(let c in s){let h=[],u=s[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},$f=new Me,Ps=new ki,Lo=new Un,ep=new A,ar=new A,or=new A,lr=new A,uh=new A,Io=new A,Do=new oe,No=new oe,Oo=new oe,tp=new A,np=new A,ip=new A,Uo=new A,ko=new A,Te=class extends Nt{constructor(e=new ct,t=new sn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let o=this.morphTargetInfluences;if(s&&o){Io.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let h=o[l],u=s[l];h!==0&&(uh.fromBufferAttribute(u,e),a?Io.addScaledVector(uh,h):Io.addScaledVector(uh.sub(t),h))}t.add(Io)}return t}raycast(e,t){let n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Lo.copy(n.boundingSphere),Lo.applyMatrix4(s),Ps.copy(e.ray).recast(e.near),!(Lo.containsPoint(Ps.origin)===!1&&(Ps.intersectSphere(Lo,ep)===null||Ps.origin.distanceToSquared(ep)>(e.far-e.near)**2))&&($f.copy(s).invert(),Ps.copy(e.ray).applyMatrix4($f),!(n.boundingBox!==null&&Ps.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ps)))}_computeIntersections(e,t,n){let i,s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,d=s.groups,f=s.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,v=d.length;m<v;m++){let g=d[m],p=a[g.materialIndex],b=Math.max(g.start,f.start),x=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let y=b,w=x;y<w;y+=3){let S=o.getX(y),T=o.getX(y+1),N=o.getX(y+2);i=Fo(this,p,e,n,c,h,u,S,T,N),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{let m=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let g=m,p=v;g<p;g+=3){let b=o.getX(g),x=o.getX(g+1),y=o.getX(g+2);i=Fo(this,a,e,n,c,h,u,b,x,y),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,v=d.length;m<v;m++){let g=d[m],p=a[g.materialIndex],b=Math.max(g.start,f.start),x=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let y=b,w=x;y<w;y+=3){let S=y,T=y+1,N=y+2;i=Fo(this,p,e,n,c,h,u,S,T,N),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{let m=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let g=m,p=v;g<p;g+=3){let b=g,x=g+1,y=g+2;i=Fo(this,a,e,n,c,h,u,b,x,y),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}}};function Pb(r,e,t,n,i,s,a,o){let l;if(e.side===pn?l=n.intersectTriangle(a,s,i,!0,o):l=n.intersectTriangle(i,s,a,e.side===Pn,o),l===null)return null;ko.copy(o),ko.applyMatrix4(r.matrixWorld);let c=t.ray.origin.distanceTo(ko);return c<t.near||c>t.far?null:{distance:c,point:ko.clone(),object:r}}function Fo(r,e,t,n,i,s,a,o,l,c){r.getVertexPosition(o,ar),r.getVertexPosition(l,or),r.getVertexPosition(c,lr);let h=Pb(r,e,t,n,ar,or,lr,Uo);if(h){i&&(Do.fromBufferAttribute(i,o),No.fromBufferAttribute(i,l),Oo.fromBufferAttribute(i,c),h.uv=Ns.getInterpolation(Uo,ar,or,lr,Do,No,Oo,new oe)),s&&(Do.fromBufferAttribute(s,o),No.fromBufferAttribute(s,l),Oo.fromBufferAttribute(s,c),h.uv1=Ns.getInterpolation(Uo,ar,or,lr,Do,No,Oo,new oe),h.uv2=h.uv1),a&&(tp.fromBufferAttribute(a,o),np.fromBufferAttribute(a,l),ip.fromBufferAttribute(a,c),h.normal=Ns.getInterpolation(Uo,ar,or,lr,tp,np,ip,new A),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new A,materialIndex:0};Ns.getNormal(ar,or,lr,u.normal),h.face=u}return h}var rn=class r extends ct{constructor(e=1,t=1,n=1,i=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:s,depthSegments:a};let o=this;i=Math.floor(i),s=Math.floor(s),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;m("z","y","x",-1,-1,n,t,e,a,s,0),m("z","y","x",1,-1,n,t,-e,a,s,1),m("x","z","y",1,1,e,n,t,i,a,2),m("x","z","y",1,-1,e,n,-t,i,a,3),m("x","y","z",1,-1,e,t,n,i,s,4),m("x","y","z",-1,-1,e,t,-n,i,s,5),this.setIndex(l),this.setAttribute("position",new We(c,3)),this.setAttribute("normal",new We(h,3)),this.setAttribute("uv",new We(u,2));function m(v,g,p,b,x,y,w,S,T,N,_){let M=y/T,k=w/N,P=y/2,W=w/2,L=S/2,B=T+1,H=N+1,j=0,Q=0,q=new A;for(let R=0;R<H;R++){let F=R*k-W;for(let Y=0;Y<B;Y++){let O=Y*M-P;q[v]=O*b,q[g]=F*x,q[p]=L,c.push(q.x,q.y,q.z),q[v]=0,q[g]=0,q[p]=S>0?1:-1,h.push(q.x,q.y,q.z),u.push(Y/T),u.push(1-R/N),j+=1}}for(let R=0;R<N;R++)for(let F=0;F<T;F++){let Y=d+F+B*R,O=d+F+B*(R+1),X=d+(F+1)+B*(R+1),ne=d+(F+1)+B*R;l.push(Y,O,ne),l.push(O,X,ne),Q+=6}o.addGroup(f,Q,_),f+=Q,d+=j}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Er(r){let e={};for(let t in r){e[t]={};for(let n in r[t]){let i=r[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function Sn(r){let e={};for(let t=0;t<r.length;t++){let n=Er(r[t]);for(let i in n)e[i]=n[i]}return e}function Lb(r){let e=[];for(let t=0;t<r.length;t++)e.push(r[t].clone());return e}function hm(r){return r.getRenderTarget()===null?r.outputColorSpace:ot.workingColorSpace}var Xt={clone:Er,merge:Sn},Ib=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Db=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ft=class extends Ln{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ib,this.fragmentShader=Db,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Er(e.uniforms),this.uniformsGroups=Lb(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?t.uniforms[i]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[i]={type:"m4",value:a.toArray()}:t.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},pl=class extends Nt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Me,this.projectionMatrix=new Me,this.projectionMatrixInverse=new Me,this.coordinateSystem=Di}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Wt=class extends pl{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Sr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(xr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Sr*2*Math.atan(Math.tan(xr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,t,n,i,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(xr*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,s=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*i/l,t-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},cr=-90,hr=1,Oh=class extends Nt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Wt(cr,hr,e,t);i.layers=this.layers,this.add(i);let s=new Wt(cr,hr,e,t);s.layers=this.layers,this.add(s);let a=new Wt(cr,hr,e,t);a.layers=this.layers,this.add(a);let o=new Wt(cr,hr,e,t);o.layers=this.layers,this.add(o);let l=new Wt(cr,hr,e,t);l.layers=this.layers,this.add(l);let c=new Wt(cr,hr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,i,s,a,o,l]=t;for(let c of t)this.remove(c);if(e===Di)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===al)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,i),e.render(t,s),e.setRenderTarget(n,1,i),e.render(t,a),e.setRenderTarget(n,2,i),e.render(t,o),e.setRenderTarget(n,3,i),e.render(t,l),e.setRenderTarget(n,4,i),e.render(t,c),n.texture.generateMipmaps=v,e.setRenderTarget(n,5,i),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},ml=class extends Zt{constructor(e,t,n,i,s,a,o,l,c,h){e=e!==void 0?e:[],t=t!==void 0?t:_r,super(e,t,n,i,s,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Uh=class extends Et{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];t.encoding!==void 0&&(pa("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),t.colorSpace=t.encoding===Us?Je:Wn),this.texture=new ml(i,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Mt}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new rn(5,5,5),s=new ft({name:"CubemapFromEquirect",uniforms:Er(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:pn,blending:nn});s.uniforms.tEquirect.value=t;let a=new Te(i,s),o=t.minFilter;return t.minFilter===Ui&&(t.minFilter=Mt),new Oh(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,i){let s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,i);e.setRenderTarget(s)}},dh=new A,Nb=new A,Ob=new tt,En=class{constructor(e=new A(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=dh.subVectors(n,t).cross(Nb.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(dh),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let s=-(e.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Ob.getNormalMatrix(e),i=this.coplanarPoint(dh).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ls=new Un,Bo=new A,wa=class{constructor(e=new En,t=new En,n=new En,i=new En,s=new En,a=new En){this.planes=[e,t,n,i,s,a]}set(e,t,n,i,s,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(s),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Di){let n=this.planes,i=e.elements,s=i[0],a=i[1],o=i[2],l=i[3],c=i[4],h=i[5],u=i[6],d=i[7],f=i[8],m=i[9],v=i[10],g=i[11],p=i[12],b=i[13],x=i[14],y=i[15];if(n[0].setComponents(l-s,d-c,g-f,y-p).normalize(),n[1].setComponents(l+s,d+c,g+f,y+p).normalize(),n[2].setComponents(l+a,d+h,g+m,y+b).normalize(),n[3].setComponents(l-a,d-h,g-m,y-b).normalize(),n[4].setComponents(l-o,d-u,g-v,y-x).normalize(),t===Di)n[5].setComponents(l+o,d+u,g+v,y+x).normalize();else if(t===al)n[5].setComponents(o,u,v,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ls.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ls.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ls)}intersectsSprite(e){return Ls.center.set(0,0,0),Ls.radius=.7071067811865476,Ls.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ls)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(Bo.x=i.normal.x>0?e.max.x:e.min.x,Bo.y=i.normal.y>0?e.max.y:e.min.y,Bo.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(Bo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function um(){let r=null,e=!1,t=null,n=null;function i(s,a){t(s,a),n=r.requestAnimationFrame(i)}return{start:function(){e!==!0&&t!==null&&(n=r.requestAnimationFrame(i),e=!0)},stop:function(){r.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){r=s}}}function Ub(r,e){let t=e.isWebGL2,n=new WeakMap;function i(c,h){let u=c.array,d=c.usage,f=u.byteLength,m=r.createBuffer();r.bindBuffer(h,m),r.bufferData(h,u,d),c.onUploadCallback();let v;if(u instanceof Float32Array)v=r.FLOAT;else if(u instanceof Uint16Array)if(c.isFloat16BufferAttribute)if(t)v=r.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else v=r.UNSIGNED_SHORT;else if(u instanceof Int16Array)v=r.SHORT;else if(u instanceof Uint32Array)v=r.UNSIGNED_INT;else if(u instanceof Int32Array)v=r.INT;else if(u instanceof Int8Array)v=r.BYTE;else if(u instanceof Uint8Array)v=r.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)v=r.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:m,type:v,bytesPerElement:u.BYTES_PER_ELEMENT,version:c.version,size:f}}function s(c,h,u){let d=h.array,f=h._updateRange,m=h.updateRanges;if(r.bindBuffer(u,c),f.count===-1&&m.length===0&&r.bufferSubData(u,0,d),m.length!==0){for(let v=0,g=m.length;v<g;v++){let p=m[v];t?r.bufferSubData(u,p.start*d.BYTES_PER_ELEMENT,d,p.start,p.count):r.bufferSubData(u,p.start*d.BYTES_PER_ELEMENT,d.subarray(p.start,p.start+p.count))}h.clearUpdateRanges()}f.count!==-1&&(t?r.bufferSubData(u,f.offset*d.BYTES_PER_ELEMENT,d,f.offset,f.count):r.bufferSubData(u,f.offset*d.BYTES_PER_ELEMENT,d.subarray(f.offset,f.offset+f.count)),f.count=-1),h.onUploadCallback()}function a(c){return c.isInterleavedBufferAttribute&&(c=c.data),n.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);let h=n.get(c);h&&(r.deleteBuffer(h.buffer),n.delete(c))}function l(c,h){if(c.isGLBufferAttribute){let d=n.get(c);(!d||d.version<c.version)&&n.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}c.isInterleavedBufferAttribute&&(c=c.data);let u=n.get(c);if(u===void 0)n.set(c,i(c,h));else if(u.version<c.version){if(u.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");s(u.buffer,c,h),u.version=c.version}}return{get:a,remove:o,update:l}}var Ot=class r extends ct{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let s=e/2,a=t/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=e/o,d=t/l,f=[],m=[],v=[],g=[];for(let p=0;p<h;p++){let b=p*d-a;for(let x=0;x<c;x++){let y=x*u-s;m.push(y,-b,0),v.push(0,0,1),g.push(x/o),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let b=0;b<o;b++){let x=b+c*p,y=b+c*(p+1),w=b+1+c*(p+1),S=b+1+c*p;f.push(x,y,S),f.push(y,w,S)}this.setIndex(f),this.setAttribute("position",new We(m,3)),this.setAttribute("normal",new We(v,3)),this.setAttribute("uv",new We(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.width,e.height,e.widthSegments,e.heightSegments)}},kb=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Fb=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Bb=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,zb=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Hb=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,Gb=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Vb=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Wb=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Xb=`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,jb=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,qb=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Yb=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Kb=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Zb=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Jb=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Qb=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
	}
	#pragma unroll_loop_end
	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif`,$b=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ex=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,tx=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,nx=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,ix=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,sx=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,rx=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,ax=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,ox=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,lx=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,cx=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,hx=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ux=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,dx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,fx="gl_FragColor = linearToOutputTexel( gl_FragColor );",px=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,mx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,gx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,bx=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,xx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,vx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,yx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,_x=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Mx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,wx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Sx=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Ex=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,Tx=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ax=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Rx=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Cx=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Px=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Lx=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ix=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Dx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Nx=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ox=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Ux=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,kx=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Fx=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Bx=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,zx=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Hx=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Gx=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,Vx=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,Wx=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Xx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,jx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,qx=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Yx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Kx=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Zx=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Jx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,Qx=`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,$x=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,ev=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,tv=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,nv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,iv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,sv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,rv=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,av=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,ov=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,lv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,cv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,hv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,uv=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,dv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,fv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,pv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,mv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,gv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,bv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,xv=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,vv=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,yv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,_v=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Mv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,wv=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Sv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ev=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Tv=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Av=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Rv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Cv=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color *= toneMappingExposure;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	return color;
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Pv=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Lv=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Iv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Dv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Nv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Ov=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Uv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,kv=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Fv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Bv=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Hv=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Gv=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Vv=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,Wv=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Xv=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,jv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,qv=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yv=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Kv=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Zv=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Jv=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qv=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,$v=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ey=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ty=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ny=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,iy=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,sy=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ry=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ay=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,oy=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ly=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,cy=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hy=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,uy=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,dy=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,fy=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,py=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,my=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Qe={alphahash_fragment:kb,alphahash_pars_fragment:Fb,alphamap_fragment:Bb,alphamap_pars_fragment:zb,alphatest_fragment:Hb,alphatest_pars_fragment:Gb,aomap_fragment:Vb,aomap_pars_fragment:Wb,batching_pars_vertex:Xb,batching_vertex:jb,begin_vertex:qb,beginnormal_vertex:Yb,bsdfs:Kb,iridescence_fragment:Zb,bumpmap_pars_fragment:Jb,clipping_planes_fragment:Qb,clipping_planes_pars_fragment:$b,clipping_planes_pars_vertex:ex,clipping_planes_vertex:tx,color_fragment:nx,color_pars_fragment:ix,color_pars_vertex:sx,color_vertex:rx,common:ax,cube_uv_reflection_fragment:ox,defaultnormal_vertex:lx,displacementmap_pars_vertex:cx,displacementmap_vertex:hx,emissivemap_fragment:ux,emissivemap_pars_fragment:dx,colorspace_fragment:fx,colorspace_pars_fragment:px,envmap_fragment:mx,envmap_common_pars_fragment:gx,envmap_pars_fragment:bx,envmap_pars_vertex:xx,envmap_physical_pars_fragment:Px,envmap_vertex:vx,fog_vertex:yx,fog_pars_vertex:_x,fog_fragment:Mx,fog_pars_fragment:wx,gradientmap_pars_fragment:Sx,lightmap_fragment:Ex,lightmap_pars_fragment:Tx,lights_lambert_fragment:Ax,lights_lambert_pars_fragment:Rx,lights_pars_begin:Cx,lights_toon_fragment:Lx,lights_toon_pars_fragment:Ix,lights_phong_fragment:Dx,lights_phong_pars_fragment:Nx,lights_physical_fragment:Ox,lights_physical_pars_fragment:Ux,lights_fragment_begin:kx,lights_fragment_maps:Fx,lights_fragment_end:Bx,logdepthbuf_fragment:zx,logdepthbuf_pars_fragment:Hx,logdepthbuf_pars_vertex:Gx,logdepthbuf_vertex:Vx,map_fragment:Wx,map_pars_fragment:Xx,map_particle_fragment:jx,map_particle_pars_fragment:qx,metalnessmap_fragment:Yx,metalnessmap_pars_fragment:Kx,morphcolor_vertex:Zx,morphnormal_vertex:Jx,morphtarget_pars_vertex:Qx,morphtarget_vertex:$x,normal_fragment_begin:ev,normal_fragment_maps:tv,normal_pars_fragment:nv,normal_pars_vertex:iv,normal_vertex:sv,normalmap_pars_fragment:rv,clearcoat_normal_fragment_begin:av,clearcoat_normal_fragment_maps:ov,clearcoat_pars_fragment:lv,iridescence_pars_fragment:cv,opaque_fragment:hv,packing:uv,premultiplied_alpha_fragment:dv,project_vertex:fv,dithering_fragment:pv,dithering_pars_fragment:mv,roughnessmap_fragment:gv,roughnessmap_pars_fragment:bv,shadowmap_pars_fragment:xv,shadowmap_pars_vertex:vv,shadowmap_vertex:yv,shadowmask_pars_fragment:_v,skinbase_vertex:Mv,skinning_pars_vertex:wv,skinning_vertex:Sv,skinnormal_vertex:Ev,specularmap_fragment:Tv,specularmap_pars_fragment:Av,tonemapping_fragment:Rv,tonemapping_pars_fragment:Cv,transmission_fragment:Pv,transmission_pars_fragment:Lv,uv_pars_fragment:Iv,uv_pars_vertex:Dv,uv_vertex:Nv,worldpos_vertex:Ov,background_vert:Uv,background_frag:kv,backgroundCube_vert:Fv,backgroundCube_frag:Bv,cube_vert:zv,cube_frag:Hv,depth_vert:Gv,depth_frag:Vv,distanceRGBA_vert:Wv,distanceRGBA_frag:Xv,equirect_vert:jv,equirect_frag:qv,linedashed_vert:Yv,linedashed_frag:Kv,meshbasic_vert:Zv,meshbasic_frag:Jv,meshlambert_vert:Qv,meshlambert_frag:$v,meshmatcap_vert:ey,meshmatcap_frag:ty,meshnormal_vert:ny,meshnormal_frag:iy,meshphong_vert:sy,meshphong_frag:ry,meshphysical_vert:ay,meshphysical_frag:oy,meshtoon_vert:ly,meshtoon_frag:cy,points_vert:hy,points_frag:uy,shadow_vert:dy,shadow_frag:fy,sprite_vert:py,sprite_frag:my},xe={common:{diffuse:{value:new we(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new tt},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new tt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new tt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new tt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new tt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new tt},normalScale:{value:new oe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new tt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new tt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new tt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new tt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new we(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new we(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0},uvTransform:{value:new tt}},sprite:{diffuse:{value:new we(16777215)},opacity:{value:1},center:{value:new oe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new tt},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0}}},hi={basic:{uniforms:Sn([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.fog]),vertexShader:Qe.meshbasic_vert,fragmentShader:Qe.meshbasic_frag},lambert:{uniforms:Sn([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new we(0)}}]),vertexShader:Qe.meshlambert_vert,fragmentShader:Qe.meshlambert_frag},phong:{uniforms:Sn([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new we(0)},specular:{value:new we(1118481)},shininess:{value:30}}]),vertexShader:Qe.meshphong_vert,fragmentShader:Qe.meshphong_frag},standard:{uniforms:Sn([xe.common,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.roughnessmap,xe.metalnessmap,xe.fog,xe.lights,{emissive:{value:new we(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag},toon:{uniforms:Sn([xe.common,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.gradientmap,xe.fog,xe.lights,{emissive:{value:new we(0)}}]),vertexShader:Qe.meshtoon_vert,fragmentShader:Qe.meshtoon_frag},matcap:{uniforms:Sn([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,{matcap:{value:null}}]),vertexShader:Qe.meshmatcap_vert,fragmentShader:Qe.meshmatcap_frag},points:{uniforms:Sn([xe.points,xe.fog]),vertexShader:Qe.points_vert,fragmentShader:Qe.points_frag},dashed:{uniforms:Sn([xe.common,xe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qe.linedashed_vert,fragmentShader:Qe.linedashed_frag},depth:{uniforms:Sn([xe.common,xe.displacementmap]),vertexShader:Qe.depth_vert,fragmentShader:Qe.depth_frag},normal:{uniforms:Sn([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,{opacity:{value:1}}]),vertexShader:Qe.meshnormal_vert,fragmentShader:Qe.meshnormal_frag},sprite:{uniforms:Sn([xe.sprite,xe.fog]),vertexShader:Qe.sprite_vert,fragmentShader:Qe.sprite_frag},background:{uniforms:{uvTransform:{value:new tt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qe.background_vert,fragmentShader:Qe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:Qe.backgroundCube_vert,fragmentShader:Qe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qe.cube_vert,fragmentShader:Qe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qe.equirect_vert,fragmentShader:Qe.equirect_frag},distanceRGBA:{uniforms:Sn([xe.common,xe.displacementmap,{referencePosition:{value:new A},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qe.distanceRGBA_vert,fragmentShader:Qe.distanceRGBA_frag},shadow:{uniforms:Sn([xe.lights,xe.fog,{color:{value:new we(0)},opacity:{value:1}}]),vertexShader:Qe.shadow_vert,fragmentShader:Qe.shadow_frag}};hi.physical={uniforms:Sn([hi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new tt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new tt},clearcoatNormalScale:{value:new oe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new tt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new tt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new tt},sheen:{value:0},sheenColor:{value:new we(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new tt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new tt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new tt},transmissionSamplerSize:{value:new oe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new tt},attenuationDistance:{value:0},attenuationColor:{value:new we(0)},specularColor:{value:new we(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new tt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new tt},anisotropyVector:{value:new oe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new tt}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag};var zo={r:0,b:0,g:0};function gy(r,e,t,n,i,s,a){let o=new we(0),l=s===!0?0:1,c,h,u=null,d=0,f=null;function m(g,p){let b=!1,x=p.isScene===!0?p.background:null;x&&x.isTexture&&(x=(p.backgroundBlurriness>0?t:e).get(x)),x===null?v(o,l):x&&x.isColor&&(v(x,1),b=!0);let y=r.xr.getEnvironmentBlendMode();y==="additive"?n.buffers.color.setClear(0,0,0,1,a):y==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(r.autoClear||b)&&r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil),x&&(x.isCubeTexture||x.mapping===Vl)?(h===void 0&&(h=new Te(new rn(1,1,1),new ft({name:"BackgroundCubeMaterial",uniforms:Er(hi.backgroundCube.uniforms),vertexShader:hi.backgroundCube.vertexShader,fragmentShader:hi.backgroundCube.fragmentShader,side:pn,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(w,S,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),h.material.uniforms.envMap.value=x,h.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=p.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,h.material.toneMapped=ot.getTransfer(x.colorSpace)!==gt,(u!==x||d!==x.version||f!==r.toneMapping)&&(h.material.needsUpdate=!0,u=x,d=x.version,f=r.toneMapping),h.layers.enableAll(),g.unshift(h,h.geometry,h.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new Te(new Ot(2,2),new ft({name:"BackgroundMaterial",uniforms:Er(hi.background.uniforms),vertexShader:hi.background.vertexShader,fragmentShader:hi.background.fragmentShader,side:Pn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,c.material.toneMapped=ot.getTransfer(x.colorSpace)!==gt,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||d!==x.version||f!==r.toneMapping)&&(c.material.needsUpdate=!0,u=x,d=x.version,f=r.toneMapping),c.layers.enableAll(),g.unshift(c,c.geometry,c.material,0,0,null))}function v(g,p){g.getRGB(zo,hm(r)),n.buffers.color.setClear(zo.r,zo.g,zo.b,p,a)}return{getClearColor:function(){return o},setClearColor:function(g,p=1){o.set(g),l=p,v(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(g){l=g,v(o,l)},render:m}}function by(r,e,t,n){let i=r.getParameter(r.MAX_VERTEX_ATTRIBS),s=n.isWebGL2?null:e.get("OES_vertex_array_object"),a=n.isWebGL2||s!==null,o={},l=g(null),c=l,h=!1;function u(L,B,H,j,Q){let q=!1;if(a){let R=v(j,H,B);c!==R&&(c=R,f(c.object)),q=p(L,j,H,Q),q&&b(L,j,H,Q)}else{let R=B.wireframe===!0;(c.geometry!==j.id||c.program!==H.id||c.wireframe!==R)&&(c.geometry=j.id,c.program=H.id,c.wireframe=R,q=!0)}Q!==null&&t.update(Q,r.ELEMENT_ARRAY_BUFFER),(q||h)&&(h=!1,N(L,B,H,j),Q!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,t.get(Q).buffer))}function d(){return n.isWebGL2?r.createVertexArray():s.createVertexArrayOES()}function f(L){return n.isWebGL2?r.bindVertexArray(L):s.bindVertexArrayOES(L)}function m(L){return n.isWebGL2?r.deleteVertexArray(L):s.deleteVertexArrayOES(L)}function v(L,B,H){let j=H.wireframe===!0,Q=o[L.id];Q===void 0&&(Q={},o[L.id]=Q);let q=Q[B.id];q===void 0&&(q={},Q[B.id]=q);let R=q[j];return R===void 0&&(R=g(d()),q[j]=R),R}function g(L){let B=[],H=[],j=[];for(let Q=0;Q<i;Q++)B[Q]=0,H[Q]=0,j[Q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:H,attributeDivisors:j,object:L,attributes:{},index:null}}function p(L,B,H,j){let Q=c.attributes,q=B.attributes,R=0,F=H.getAttributes();for(let Y in F)if(F[Y].location>=0){let X=Q[Y],ne=q[Y];if(ne===void 0&&(Y==="instanceMatrix"&&L.instanceMatrix&&(ne=L.instanceMatrix),Y==="instanceColor"&&L.instanceColor&&(ne=L.instanceColor)),X===void 0||X.attribute!==ne||ne&&X.data!==ne.data)return!0;R++}return c.attributesNum!==R||c.index!==j}function b(L,B,H,j){let Q={},q=B.attributes,R=0,F=H.getAttributes();for(let Y in F)if(F[Y].location>=0){let X=q[Y];X===void 0&&(Y==="instanceMatrix"&&L.instanceMatrix&&(X=L.instanceMatrix),Y==="instanceColor"&&L.instanceColor&&(X=L.instanceColor));let ne={};ne.attribute=X,X&&X.data&&(ne.data=X.data),Q[Y]=ne,R++}c.attributes=Q,c.attributesNum=R,c.index=j}function x(){let L=c.newAttributes;for(let B=0,H=L.length;B<H;B++)L[B]=0}function y(L){w(L,0)}function w(L,B){let H=c.newAttributes,j=c.enabledAttributes,Q=c.attributeDivisors;H[L]=1,j[L]===0&&(r.enableVertexAttribArray(L),j[L]=1),Q[L]!==B&&((n.isWebGL2?r:e.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](L,B),Q[L]=B)}function S(){let L=c.newAttributes,B=c.enabledAttributes;for(let H=0,j=B.length;H<j;H++)B[H]!==L[H]&&(r.disableVertexAttribArray(H),B[H]=0)}function T(L,B,H,j,Q,q,R){R===!0?r.vertexAttribIPointer(L,B,H,Q,q):r.vertexAttribPointer(L,B,H,j,Q,q)}function N(L,B,H,j){if(n.isWebGL2===!1&&(L.isInstancedMesh||j.isInstancedBufferGeometry)&&e.get("ANGLE_instanced_arrays")===null)return;x();let Q=j.attributes,q=H.getAttributes(),R=B.defaultAttributeValues;for(let F in q){let Y=q[F];if(Y.location>=0){let O=Q[F];if(O===void 0&&(F==="instanceMatrix"&&L.instanceMatrix&&(O=L.instanceMatrix),F==="instanceColor"&&L.instanceColor&&(O=L.instanceColor)),O!==void 0){let X=O.normalized,ne=O.itemSize,ve=t.get(O);if(ve===void 0)continue;let ge=ve.buffer,Pe=ve.type,ye=ve.bytesPerElement,Ce=n.isWebGL2===!0&&(Pe===r.INT||Pe===r.UNSIGNED_INT||O.gpuType===Qp);if(O.isInterleavedBufferAttribute){let je=O.data,$=je.stride,at=O.offset;if(je.isInstancedInterleavedBuffer){for(let Ue=0;Ue<Y.locationSize;Ue++)w(Y.location+Ue,je.meshPerAttribute);L.isInstancedMesh!==!0&&j._maxInstanceCount===void 0&&(j._maxInstanceCount=je.meshPerAttribute*je.count)}else for(let Ue=0;Ue<Y.locationSize;Ue++)y(Y.location+Ue);r.bindBuffer(r.ARRAY_BUFFER,ge);for(let Ue=0;Ue<Y.locationSize;Ue++)T(Y.location+Ue,ne/Y.locationSize,Pe,X,$*ye,(at+ne/Y.locationSize*Ue)*ye,Ce)}else{if(O.isInstancedBufferAttribute){for(let je=0;je<Y.locationSize;je++)w(Y.location+je,O.meshPerAttribute);L.isInstancedMesh!==!0&&j._maxInstanceCount===void 0&&(j._maxInstanceCount=O.meshPerAttribute*O.count)}else for(let je=0;je<Y.locationSize;je++)y(Y.location+je);r.bindBuffer(r.ARRAY_BUFFER,ge);for(let je=0;je<Y.locationSize;je++)T(Y.location+je,ne/Y.locationSize,Pe,X,ne*ye,ne/Y.locationSize*je*ye,Ce)}}else if(R!==void 0){let X=R[F];if(X!==void 0)switch(X.length){case 2:r.vertexAttrib2fv(Y.location,X);break;case 3:r.vertexAttrib3fv(Y.location,X);break;case 4:r.vertexAttrib4fv(Y.location,X);break;default:r.vertexAttrib1fv(Y.location,X)}}}}S()}function _(){P();for(let L in o){let B=o[L];for(let H in B){let j=B[H];for(let Q in j)m(j[Q].object),delete j[Q];delete B[H]}delete o[L]}}function M(L){if(o[L.id]===void 0)return;let B=o[L.id];for(let H in B){let j=B[H];for(let Q in j)m(j[Q].object),delete j[Q];delete B[H]}delete o[L.id]}function k(L){for(let B in o){let H=o[B];if(H[L.id]===void 0)continue;let j=H[L.id];for(let Q in j)m(j[Q].object),delete j[Q];delete H[L.id]}}function P(){W(),h=!0,c!==l&&(c=l,f(c.object))}function W(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:u,reset:P,resetDefaultState:W,dispose:_,releaseStatesOfGeometry:M,releaseStatesOfProgram:k,initAttributes:x,enableAttribute:y,disableUnusedAttributes:S}}function xy(r,e,t,n){let i=n.isWebGL2,s;function a(h){s=h}function o(h,u){r.drawArrays(s,h,u),t.update(u,s,1)}function l(h,u,d){if(d===0)return;let f,m;if(i)f=r,m="drawArraysInstanced";else if(f=e.get("ANGLE_instanced_arrays"),m="drawArraysInstancedANGLE",f===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}f[m](s,h,u,d),t.update(u,s,d)}function c(h,u,d){if(d===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let m=0;m<d;m++)this.render(h[m],u[m]);else{f.multiDrawArraysWEBGL(s,h,0,u,0,d);let m=0;for(let v=0;v<d;v++)m+=u[v];t.update(m,s,1)}}this.setMode=a,this.render=o,this.renderInstances=l,this.renderMultiDraw=c}function vy(r,e,t){let n;function i(){if(n!==void 0)return n;if(e.has("EXT_texture_filter_anisotropic")===!0){let T=e.get("EXT_texture_filter_anisotropic");n=r.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function s(T){if(T==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let a=typeof WebGL2RenderingContext<"u"&&r.constructor.name==="WebGL2RenderingContext",o=t.precision!==void 0?t.precision:"highp",l=s(o);l!==o&&(console.warn("THREE.WebGLRenderer:",o,"not supported, using",l,"instead."),o=l);let c=a||e.has("WEBGL_draw_buffers"),h=t.logarithmicDepthBuffer===!0,u=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),d=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=r.getParameter(r.MAX_TEXTURE_SIZE),m=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),v=r.getParameter(r.MAX_VERTEX_ATTRIBS),g=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),p=r.getParameter(r.MAX_VARYING_VECTORS),b=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),x=d>0,y=a||e.has("OES_texture_float"),w=x&&y,S=a?r.getParameter(r.MAX_SAMPLES):0;return{isWebGL2:a,drawBuffers:c,getMaxAnisotropy:i,getMaxPrecision:s,precision:o,logarithmicDepthBuffer:h,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:m,maxAttributes:v,maxVertexUniforms:g,maxVaryings:p,maxFragmentUniforms:b,vertexTextures:x,floatFragmentTextures:y,floatVertexTextures:w,maxSamples:S}}function yy(r){let e=this,t=null,n=0,i=!1,s=!1,a=new En,o=new tt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let m=u.clippingPlanes,v=u.clipIntersection,g=u.clipShadows,p=r.get(u);if(!i||m===null||m.length===0||s&&!g)s?h(null):c();else{let b=s?0:n,x=b*4,y=p.clippingState||null;l.value=y,y=h(m,d,x,f);for(let w=0;w!==x;++w)y[w]=t[w];p.clippingState=y,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,m){let v=u!==null?u.length:0,g=null;if(v!==0){if(g=l.value,m!==!0||g===null){let p=f+v*4,b=d.matrixWorldInverse;o.getNormalMatrix(b),(g===null||g.length<p)&&(g=new Float32Array(p));for(let x=0,y=f;x!==v;++x,y+=4)a.copy(u[x]).applyMatrix4(b,o),a.normal.toArray(g,y),g[y+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,g}}function _y(r){let e=new WeakMap;function t(a,o){return o===va?a.mapping=_r:o===Ch&&(a.mapping=Mr),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===va||o===Ch)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new Uh(l.height/2);return c.fromEquirectangularTexture(r,a),e.set(a,c),a.addEventListener("dispose",i),t(c.texture,a.mapping)}else return null}}return a}function i(a){let o=a.target;o.removeEventListener("dispose",i);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function s(){e=new WeakMap}return{get:n,dispose:s}}var ss=class extends pl{constructor(e=-1,t=1,n=1,i=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,s=n-e,a=n+e,o=i+t,l=i-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},mr=4,sp=[.125,.215,.35,.446,.526,.582],Ds=20,fh=new ss,rp=new we,ph=null,mh=0,gh=0,Is=(1+Math.sqrt(5))/2,ur=1/Is,ap=[new A(1,1,1),new A(-1,1,1),new A(1,1,-1),new A(-1,1,-1),new A(0,Is,ur),new A(0,Is,-ur),new A(ur,0,Is),new A(-ur,0,Is),new A(Is,ur,0),new A(-Is,ur,0)],Tr=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,i=100){ph=this._renderer.getRenderTarget(),mh=this._renderer.getActiveCubeFace(),gh=this._renderer.getActiveMipmapLevel(),this._setSize(256);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,i,s),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=cp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=lp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(ph,mh,gh),e.scissorTest=!1,Ho(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===_r||e.mapping===Mr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),ph=this._renderer.getRenderTarget(),mh=this._renderer.getActiveCubeFace(),gh=this._renderer.getActiveMipmapLevel();let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Mt,minFilter:Mt,generateMipmaps:!1,type:Rt,format:Mn,colorSpace:Dt,depthBuffer:!1},i=op(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=op(e,t,n);let{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=My(s)),this._blurMaterial=wy(s,e,t)}return i}_compileMaterial(e){let t=new Te(this._lodPlanes[0],e);this._renderer.compile(t,fh)}_sceneToCubeUV(e,t,n,i){let o=new Wt(90,1,t,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(rp),h.toneMapping=ns,h.autoClear=!1;let f=new sn({name:"PMREM.Background",side:pn,depthWrite:!1,depthTest:!1}),m=new Te(new rn,f),v=!1,g=e.background;g?g.isColor&&(f.color.copy(g),e.background=null,v=!0):(f.color.copy(rp),v=!0);for(let p=0;p<6;p++){let b=p%3;b===0?(o.up.set(0,l[p],0),o.lookAt(c[p],0,0)):b===1?(o.up.set(0,0,l[p]),o.lookAt(0,c[p],0)):(o.up.set(0,l[p],0),o.lookAt(0,0,c[p]));let x=this._cubeSize;Ho(i,b*x,p>2?x:0,x,x),h.setRenderTarget(i),v&&h.render(m,o),h.render(e,o)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=d,h.autoClear=u,e.background=g}_textureToCubeUV(e,t){let n=this._renderer,i=e.mapping===_r||e.mapping===Mr;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=cp()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=lp());let s=i?this._cubemapMaterial:this._equirectMaterial,a=new Te(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=e;let l=this._cubeSize;Ho(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,fh)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;for(let i=1;i<this._lodPlanes.length;i++){let s=Math.sqrt(this._sigmas[i]*this._sigmas[i]-this._sigmas[i-1]*this._sigmas[i-1]),a=ap[(i-1)%ap.length];this._blur(e,i-1,i,s,a)}t.autoClear=n}_blur(e,t,n,i,s){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,i,"latitudinal",s),this._halfBlur(a,e,n,n,i,"longitudinal",s)}_halfBlur(e,t,n,i,s,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new Te(this._lodPlanes[i],c),d=c.uniforms,f=this._sizeLods[n]-1,m=isFinite(s)?Math.PI/(2*f):2*Math.PI/(2*Ds-1),v=s/m,g=isFinite(s)?1+Math.floor(h*v):Ds;g>Ds&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Ds}`);let p=[],b=0;for(let T=0;T<Ds;++T){let N=T/v,_=Math.exp(-N*N/2);p.push(_),T===0?b+=_:T<g&&(b+=2*_)}for(let T=0;T<p.length;T++)p[T]=p[T]/b;d.envMap.value=e.texture,d.samples.value=g,d.weights.value=p,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:x}=this;d.dTheta.value=m,d.mipInt.value=x-n;let y=this._sizeLods[i],w=3*y*(i>x-mr?i-x+mr:0),S=4*(this._cubeSize-y);Ho(t,w,S,3*y,2*y),l.setRenderTarget(t),l.render(u,fh)}};function My(r){let e=[],t=[],n=[],i=r,s=r-mr+1+sp.length;for(let a=0;a<s;a++){let o=Math.pow(2,i);t.push(o);let l=1/o;a>r-mr?l=sp[a-r+mr-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,m=6,v=3,g=2,p=1,b=new Float32Array(v*m*f),x=new Float32Array(g*m*f),y=new Float32Array(p*m*f);for(let S=0;S<f;S++){let T=S%3*2/3-1,N=S>2?0:-1,_=[T,N,0,T+2/3,N,0,T+2/3,N+1,0,T,N,0,T+2/3,N+1,0,T,N+1,0];b.set(_,v*m*S),x.set(d,g*m*S);let M=[S,S,S,S,S,S];y.set(M,p*m*S)}let w=new ct;w.setAttribute("position",new St(b,v)),w.setAttribute("uv",new St(x,g)),w.setAttribute("faceIndex",new St(y,p)),e.push(w),i>mr&&i--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function op(r,e,t){let n=new Et(r,e,t);return n.texture.mapping=Vl,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ho(r,e,t,n,i){r.viewport.set(e,t,n,i),r.scissor.set(e,t,n,i)}function wy(r,e,t){let n=new Float32Array(Ds),i=new A(0,1,0);return new ft({name:"SphericalGaussianBlur",defines:{n:Ds,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${r}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Ru(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:nn,depthTest:!1,depthWrite:!1})}function lp(){return new ft({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ru(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:nn,depthTest:!1,depthWrite:!1})}function cp(){return new ft({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ru(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:nn,depthTest:!1,depthWrite:!1})}function Ru(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Sy(r){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===va||l===Ch,h=l===_r||l===Mr;if(c||h)if(o.isRenderTargetTexture&&o.needsPMREMUpdate===!0){o.needsPMREMUpdate=!1;let u=e.get(o);return t===null&&(t=new Tr(r)),u=c?t.fromEquirectangular(o,u):t.fromCubemap(o,u),e.set(o,u),u.texture}else{if(e.has(o))return e.get(o).texture;{let u=o.image;if(c&&u&&u.height>0||h&&u&&i(u)){t===null&&(t=new Tr(r));let d=c?t.fromEquirectangular(o):t.fromCubemap(o);return e.set(o,d),o.addEventListener("dispose",s),d.texture}else return null}}}return o}function i(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function s(o){let l=o.target;l.removeEventListener("dispose",s);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function Ey(r){let e={};function t(n){if(e[n]!==void 0)return e[n];let i;switch(n){case"WEBGL_depth_texture":i=r.getExtension("WEBGL_depth_texture")||r.getExtension("MOZ_WEBGL_depth_texture")||r.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=r.getExtension("EXT_texture_filter_anisotropic")||r.getExtension("MOZ_EXT_texture_filter_anisotropic")||r.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=r.getExtension("WEBGL_compressed_texture_s3tc")||r.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=r.getExtension("WEBGL_compressed_texture_pvrtc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=r.getExtension(n)}return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(n){n.isWebGL2?(t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance")):(t("WEBGL_depth_texture"),t("OES_texture_float"),t("OES_texture_half_float"),t("OES_texture_half_float_linear"),t("OES_standard_derivatives"),t("OES_element_index_uint"),t("OES_vertex_array_object"),t("ANGLE_instanced_arrays")),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture")},get:function(n){let i=t(n);return i===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Ty(r,e,t,n){let i={},s=new WeakMap;function a(u){let d=u.target;d.index!==null&&e.remove(d.index);for(let m in d.attributes)e.remove(d.attributes[m]);for(let m in d.morphAttributes){let v=d.morphAttributes[m];for(let g=0,p=v.length;g<p;g++)e.remove(v[g])}d.removeEventListener("dispose",a),delete i[d.id];let f=s.get(d);f&&(e.remove(f),s.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(u,d){return i[d.id]===!0||(d.addEventListener("dispose",a),i[d.id]=!0,t.memory.geometries++),d}function l(u){let d=u.attributes;for(let m in d)e.update(d[m],r.ARRAY_BUFFER);let f=u.morphAttributes;for(let m in f){let v=f[m];for(let g=0,p=v.length;g<p;g++)e.update(v[g],r.ARRAY_BUFFER)}}function c(u){let d=[],f=u.index,m=u.attributes.position,v=0;if(f!==null){let b=f.array;v=f.version;for(let x=0,y=b.length;x<y;x+=3){let w=b[x+0],S=b[x+1],T=b[x+2];d.push(w,S,S,T,T,w)}}else if(m!==void 0){let b=m.array;v=m.version;for(let x=0,y=b.length/3-1;x<y;x+=3){let w=x+0,S=x+1,T=x+2;d.push(w,S,S,T,T,w)}}else return;let g=new(lm(d)?fl:dl)(d,1);g.version=v;let p=s.get(u);p&&e.remove(p),s.set(u,g)}function h(u){let d=s.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return s.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function Ay(r,e,t,n){let i=n.isWebGL2,s;function a(f){s=f}let o,l;function c(f){o=f.type,l=f.bytesPerElement}function h(f,m){r.drawElements(s,m,o,f*l),t.update(m,s,1)}function u(f,m,v){if(v===0)return;let g,p;if(i)g=r,p="drawElementsInstanced";else if(g=e.get("ANGLE_instanced_arrays"),p="drawElementsInstancedANGLE",g===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}g[p](s,m,o,f*l,v),t.update(m,s,v)}function d(f,m,v){if(v===0)return;let g=e.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<v;p++)this.render(f[p]/l,m[p]);else{g.multiDrawElementsWEBGL(s,m,0,o,f,0,v);let p=0;for(let b=0;b<v;b++)p+=m[b];t.update(p,s,1)}}this.setMode=a,this.setIndex=c,this.render=h,this.renderInstances=u,this.renderMultiDraw=d}function Ry(r){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,a,o){switch(t.calls++,a){case r.TRIANGLES:t.triangles+=o*(s/3);break;case r.LINES:t.lines+=o*(s/2);break;case r.LINE_STRIP:t.lines+=o*(s-1);break;case r.LINE_LOOP:t.lines+=o*s;break;case r.POINTS:t.points+=o*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function Cy(r,e){return r[0]-e[0]}function Py(r,e){return Math.abs(e[1])-Math.abs(r[1])}function Ly(r,e,t){let n={},i=new Float32Array(8),s=new WeakMap,a=new dt,o=[];for(let c=0;c<8;c++)o[c]=[c,0];function l(c,h,u){let d=c.morphTargetInfluences;if(e.isWebGL2===!0){let f=h.morphAttributes.position||h.morphAttributes.normal||h.morphAttributes.color,m=f!==void 0?f.length:0,v=s.get(h);if(v===void 0||v.count!==m){let L=function(){P.dispose(),s.delete(h),h.removeEventListener("dispose",L)};v!==void 0&&v.texture.dispose();let b=h.morphAttributes.position!==void 0,x=h.morphAttributes.normal!==void 0,y=h.morphAttributes.color!==void 0,w=h.morphAttributes.position||[],S=h.morphAttributes.normal||[],T=h.morphAttributes.color||[],N=0;b===!0&&(N=1),x===!0&&(N=2),y===!0&&(N=3);let _=h.attributes.position.count*N,M=1;_>e.maxTextureSize&&(M=Math.ceil(_/e.maxTextureSize),_=e.maxTextureSize);let k=new Float32Array(_*M*4*m),P=new hl(k,_,M,m);P.type=On,P.needsUpdate=!0;let W=N*4;for(let B=0;B<m;B++){let H=w[B],j=S[B],Q=T[B],q=_*M*4*B;for(let R=0;R<H.count;R++){let F=R*W;b===!0&&(a.fromBufferAttribute(H,R),k[q+F+0]=a.x,k[q+F+1]=a.y,k[q+F+2]=a.z,k[q+F+3]=0),x===!0&&(a.fromBufferAttribute(j,R),k[q+F+4]=a.x,k[q+F+5]=a.y,k[q+F+6]=a.z,k[q+F+7]=0),y===!0&&(a.fromBufferAttribute(Q,R),k[q+F+8]=a.x,k[q+F+9]=a.y,k[q+F+10]=a.z,k[q+F+11]=Q.itemSize===4?a.w:1)}}v={count:m,texture:P,size:new oe(_,M)},s.set(h,v),h.addEventListener("dispose",L)}let g=0;for(let b=0;b<d.length;b++)g+=d[b];let p=h.morphTargetsRelative?1:1-g;u.getUniforms().setValue(r,"morphTargetBaseInfluence",p),u.getUniforms().setValue(r,"morphTargetInfluences",d),u.getUniforms().setValue(r,"morphTargetsTexture",v.texture,t),u.getUniforms().setValue(r,"morphTargetsTextureSize",v.size)}else{let f=d===void 0?0:d.length,m=n[h.id];if(m===void 0||m.length!==f){m=[];for(let x=0;x<f;x++)m[x]=[x,0];n[h.id]=m}for(let x=0;x<f;x++){let y=m[x];y[0]=x,y[1]=d[x]}m.sort(Py);for(let x=0;x<8;x++)x<f&&m[x][1]?(o[x][0]=m[x][0],o[x][1]=m[x][1]):(o[x][0]=Number.MAX_SAFE_INTEGER,o[x][1]=0);o.sort(Cy);let v=h.morphAttributes.position,g=h.morphAttributes.normal,p=0;for(let x=0;x<8;x++){let y=o[x],w=y[0],S=y[1];w!==Number.MAX_SAFE_INTEGER&&S?(v&&h.getAttribute("morphTarget"+x)!==v[w]&&h.setAttribute("morphTarget"+x,v[w]),g&&h.getAttribute("morphNormal"+x)!==g[w]&&h.setAttribute("morphNormal"+x,g[w]),i[x]=S,p+=S):(v&&h.hasAttribute("morphTarget"+x)===!0&&h.deleteAttribute("morphTarget"+x),g&&h.hasAttribute("morphNormal"+x)===!0&&h.deleteAttribute("morphNormal"+x),i[x]=0)}let b=h.morphTargetsRelative?1:1-p;u.getUniforms().setValue(r,"morphTargetBaseInfluence",b),u.getUniforms().setValue(r,"morphTargetInfluences",i)}}return{update:l}}function Iy(r,e,t,n){let i=new WeakMap;function s(l){let c=n.render.frame,h=l.geometry,u=e.get(l,h);if(i.get(u)!==c&&(e.update(u),i.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(t.update(l.instanceMatrix,r.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,r.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;i.get(d)!==c&&(d.update(),i.set(d,c))}return u}function a(){i=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:s,dispose:a}}var Ar=class extends Zt{constructor(e,t,n,i,s,a,o,l,c,h){if(h=h!==void 0?h:Os,h!==Os&&h!==is)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Os&&(n=$i),n===void 0&&h===is&&(n=Ni),super(null,i,s,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:_t,this.minFilter=l!==void 0?l:_t,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},dm=new Zt,fm=new Ar(1,1);fm.compareFunction=om;var pm=new hl,mm=new Nh,gm=new ml,hp=[],up=[],dp=new Float32Array(16),fp=new Float32Array(9),pp=new Float32Array(4);function Fr(r,e,t){let n=r[0];if(n<=0||n>0)return r;let i=e*t,s=hp[i];if(s===void 0&&(s=new Float32Array(i),hp[i]=s),e!==0){n.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,r[a].toArray(s,o)}return s}function an(r,e){if(r.length!==e.length)return!1;for(let t=0,n=r.length;t<n;t++)if(r[t]!==e[t])return!1;return!0}function on(r,e){for(let t=0,n=e.length;t<n;t++)r[t]=e[t]}function ql(r,e){let t=up[e];t===void 0&&(t=new Int32Array(e),up[e]=t);for(let n=0;n!==e;++n)t[n]=r.allocateTextureUnit();return t}function Dy(r,e){let t=this.cache;t[0]!==e&&(r.uniform1f(this.addr,e),t[0]=e)}function Ny(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(an(t,e))return;r.uniform2fv(this.addr,e),on(t,e)}}function Oy(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(r.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(an(t,e))return;r.uniform3fv(this.addr,e),on(t,e)}}function Uy(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(an(t,e))return;r.uniform4fv(this.addr,e),on(t,e)}}function ky(r,e){let t=this.cache,n=e.elements;if(n===void 0){if(an(t,e))return;r.uniformMatrix2fv(this.addr,!1,e),on(t,e)}else{if(an(t,n))return;pp.set(n),r.uniformMatrix2fv(this.addr,!1,pp),on(t,n)}}function Fy(r,e){let t=this.cache,n=e.elements;if(n===void 0){if(an(t,e))return;r.uniformMatrix3fv(this.addr,!1,e),on(t,e)}else{if(an(t,n))return;fp.set(n),r.uniformMatrix3fv(this.addr,!1,fp),on(t,n)}}function By(r,e){let t=this.cache,n=e.elements;if(n===void 0){if(an(t,e))return;r.uniformMatrix4fv(this.addr,!1,e),on(t,e)}else{if(an(t,n))return;dp.set(n),r.uniformMatrix4fv(this.addr,!1,dp),on(t,n)}}function zy(r,e){let t=this.cache;t[0]!==e&&(r.uniform1i(this.addr,e),t[0]=e)}function Hy(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(an(t,e))return;r.uniform2iv(this.addr,e),on(t,e)}}function Gy(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(an(t,e))return;r.uniform3iv(this.addr,e),on(t,e)}}function Vy(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(an(t,e))return;r.uniform4iv(this.addr,e),on(t,e)}}function Wy(r,e){let t=this.cache;t[0]!==e&&(r.uniform1ui(this.addr,e),t[0]=e)}function Xy(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(an(t,e))return;r.uniform2uiv(this.addr,e),on(t,e)}}function jy(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(an(t,e))return;r.uniform3uiv(this.addr,e),on(t,e)}}function qy(r,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(an(t,e))return;r.uniform4uiv(this.addr,e),on(t,e)}}function Yy(r,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);let s=this.type===r.SAMPLER_2D_SHADOW?fm:dm;t.setTexture2D(e||s,i)}function Ky(r,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||mm,i)}function Zy(r,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTextureCube(e||gm,i)}function Jy(r,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||pm,i)}function Qy(r){switch(r){case 5126:return Dy;case 35664:return Ny;case 35665:return Oy;case 35666:return Uy;case 35674:return ky;case 35675:return Fy;case 35676:return By;case 5124:case 35670:return zy;case 35667:case 35671:return Hy;case 35668:case 35672:return Gy;case 35669:case 35673:return Vy;case 5125:return Wy;case 36294:return Xy;case 36295:return jy;case 36296:return qy;case 35678:case 36198:case 36298:case 36306:case 35682:return Yy;case 35679:case 36299:case 36307:return Ky;case 35680:case 36300:case 36308:case 36293:return Zy;case 36289:case 36303:case 36311:case 36292:return Jy}}function $y(r,e){r.uniform1fv(this.addr,e)}function e_(r,e){let t=Fr(e,this.size,2);r.uniform2fv(this.addr,t)}function t_(r,e){let t=Fr(e,this.size,3);r.uniform3fv(this.addr,t)}function n_(r,e){let t=Fr(e,this.size,4);r.uniform4fv(this.addr,t)}function i_(r,e){let t=Fr(e,this.size,4);r.uniformMatrix2fv(this.addr,!1,t)}function s_(r,e){let t=Fr(e,this.size,9);r.uniformMatrix3fv(this.addr,!1,t)}function r_(r,e){let t=Fr(e,this.size,16);r.uniformMatrix4fv(this.addr,!1,t)}function a_(r,e){r.uniform1iv(this.addr,e)}function o_(r,e){r.uniform2iv(this.addr,e)}function l_(r,e){r.uniform3iv(this.addr,e)}function c_(r,e){r.uniform4iv(this.addr,e)}function h_(r,e){r.uniform1uiv(this.addr,e)}function u_(r,e){r.uniform2uiv(this.addr,e)}function d_(r,e){r.uniform3uiv(this.addr,e)}function f_(r,e){r.uniform4uiv(this.addr,e)}function p_(r,e,t){let n=this.cache,i=e.length,s=ql(t,i);an(n,s)||(r.uniform1iv(this.addr,s),on(n,s));for(let a=0;a!==i;++a)t.setTexture2D(e[a]||dm,s[a])}function m_(r,e,t){let n=this.cache,i=e.length,s=ql(t,i);an(n,s)||(r.uniform1iv(this.addr,s),on(n,s));for(let a=0;a!==i;++a)t.setTexture3D(e[a]||mm,s[a])}function g_(r,e,t){let n=this.cache,i=e.length,s=ql(t,i);an(n,s)||(r.uniform1iv(this.addr,s),on(n,s));for(let a=0;a!==i;++a)t.setTextureCube(e[a]||gm,s[a])}function b_(r,e,t){let n=this.cache,i=e.length,s=ql(t,i);an(n,s)||(r.uniform1iv(this.addr,s),on(n,s));for(let a=0;a!==i;++a)t.setTexture2DArray(e[a]||pm,s[a])}function x_(r){switch(r){case 5126:return $y;case 35664:return e_;case 35665:return t_;case 35666:return n_;case 35674:return i_;case 35675:return s_;case 35676:return r_;case 5124:case 35670:return a_;case 35667:case 35671:return o_;case 35668:case 35672:return l_;case 35669:case 35673:return c_;case 5125:return h_;case 36294:return u_;case 36295:return d_;case 36296:return f_;case 35678:case 36198:case 36298:case 36306:case 35682:return p_;case 35679:case 36299:case 36307:return m_;case 35680:case 36300:case 36308:case 36293:return g_;case 36289:case 36303:case 36311:case 36292:return b_}}var kh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Qy(t.type)}},Fh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=x_(t.type)}},Bh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let i=this.seq;for(let s=0,a=i.length;s!==a;++s){let o=i[s];o.setValue(e,t[o.id],n)}}},bh=/(\w+)(\])?(\[|\.)?/g;function mp(r,e){r.seq.push(e),r.map[e.id]=e}function v_(r,e,t){let n=r.name,i=n.length;for(bh.lastIndex=0;;){let s=bh.exec(n),a=bh.lastIndex,o=s[1],l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){mp(t,c===void 0?new kh(o,r,e):new Fh(o,r,e));break}else{let u=t.map[o];u===void 0&&(u=new Bh(o),mp(t,u)),t=u}}}var yr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){let s=e.getActiveUniform(t,i),a=e.getUniformLocation(t,s.name);v_(s,a,this)}}setValue(e,t,n,i){let s=this.map[t];s!==void 0&&s.setValue(e,n,i)}setOptional(e,t,n){let i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let s=0,a=t.length;s!==a;++s){let o=t[s],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,i)}}static seqWithValue(e,t){let n=[];for(let i=0,s=e.length;i!==s;++i){let a=e[i];a.id in t&&n.push(a)}return n}};function gp(r,e,t){let n=r.createShader(e);return r.shaderSource(n,t),r.compileShader(n),n}var y_=37297,__=0;function M_(r,e){let t=r.split(`
`),n=[],i=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let a=i;a<s;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}function w_(r){let e=ot.getPrimaries(ot.workingColorSpace),t=ot.getPrimaries(r),n;switch(e===t?n="":e===rl&&t===sl?n="LinearDisplayP3ToLinearSRGB":e===sl&&t===rl&&(n="LinearSRGBToLinearDisplayP3"),r){case Dt:case Xl:return[n,"LinearTransferOETF"];case Je:case Tu:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",r),[n,"LinearTransferOETF"]}}function bp(r,e,t){let n=r.getShaderParameter(e,r.COMPILE_STATUS),i=r.getShaderInfoLog(e).trim();if(n&&i==="")return"";let s=/ERROR: 0:(\d+)/.exec(i);if(s){let a=parseInt(s[1]);return t.toUpperCase()+`

`+i+`

`+M_(r.getShaderSource(e),a)}else return i}function S_(r,e){let t=w_(e);return`vec4 ${r}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function E_(r,e){let t;switch(e){case xu:t="Linear";break;case vu:t="Reinhard";break;case yu:t="OptimizedCineon";break;case Ba:t="ACESFilmic";break;case _u:t="AgX";break;case Cg:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+r+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function T_(r){return[r.extensionDerivatives||r.envMapCubeUVHeight||r.bumpMap||r.normalMapTangentSpace||r.clearcoatNormalMap||r.flatShading||r.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(r.extensionFragDepth||r.logarithmicDepthBuffer)&&r.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",r.extensionDrawBuffers&&r.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(r.extensionShaderTextureLOD||r.envMap||r.transmission)&&r.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(gr).join(`
`)}function A_(r){return[r.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(gr).join(`
`)}function R_(r){let e=[];for(let t in r){let n=r[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function C_(r,e){let t={},n=r.getProgramParameter(e,r.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let s=r.getActiveAttrib(e,i),a=s.name,o=1;s.type===r.FLOAT_MAT2&&(o=2),s.type===r.FLOAT_MAT3&&(o=3),s.type===r.FLOAT_MAT4&&(o=4),t[a]={type:s.type,location:r.getAttribLocation(e,a),locationSize:o}}return t}function gr(r){return r!==""}function xp(r,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return r.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function vp(r,e){return r.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var P_=/^[ \t]*#include +<([\w\d./]+)>/gm;function zh(r){return r.replace(P_,I_)}var L_=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function I_(r,e){let t=Qe[e];if(t===void 0){let n=L_.get(e);if(n!==void 0)t=Qe[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return zh(t)}var D_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function yp(r){return r.replace(D_,N_)}function N_(r,e,t,n){let i="";for(let s=parseInt(e);s<parseInt(t);s++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return i}function _p(r){let e="precision "+r.precision+` float;
precision `+r.precision+" int;";return r.precision==="highp"?e+=`
#define HIGH_PRECISION`:r.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:r.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function O_(r){let e="SHADOWMAP_TYPE_BASIC";return r.shadowMapType===zl?e="SHADOWMAP_TYPE_PCF":r.shadowMapType===gu?e="SHADOWMAP_TYPE_PCF_SOFT":r.shadowMapType===Li&&(e="SHADOWMAP_TYPE_VSM"),e}function U_(r){let e="ENVMAP_TYPE_CUBE";if(r.envMap)switch(r.envMapMode){case _r:case Mr:e="ENVMAP_TYPE_CUBE";break;case Vl:e="ENVMAP_TYPE_CUBE_UV";break}return e}function k_(r){let e="ENVMAP_MODE_REFLECTION";if(r.envMap)switch(r.envMapMode){case Mr:e="ENVMAP_MODE_REFRACTION";break}return e}function F_(r){let e="ENVMAP_BLENDING_NONE";if(r.envMap)switch(r.combine){case Zp:e="ENVMAP_BLENDING_MULTIPLY";break;case Ag:e="ENVMAP_BLENDING_MIX";break;case Rg:e="ENVMAP_BLENDING_ADD";break}return e}function B_(r){let e=r.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function z_(r,e,t,n){let i=r.getContext(),s=t.defines,a=t.vertexShader,o=t.fragmentShader,l=O_(t),c=U_(t),h=k_(t),u=F_(t),d=B_(t),f=t.isWebGL2?"":T_(t),m=A_(t),v=R_(s),g=i.createProgram(),p,b,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(gr).join(`
`),p.length>0&&(p+=`
`),b=[f,"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(gr).join(`
`),b.length>0&&(b+=`
`)):(p=[_p(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors&&t.isWebGL2?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(gr).join(`
`),b=[f,_p(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ns?"#define TONE_MAPPING":"",t.toneMapping!==ns?Qe.tonemapping_pars_fragment:"",t.toneMapping!==ns?E_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Qe.colorspace_pars_fragment,S_("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(gr).join(`
`)),a=zh(a),a=xp(a,t),a=vp(a,t),o=zh(o),o=xp(o,t),o=vp(o,t),a=yp(a),o=yp(o),t.isWebGL2&&t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,p=[m,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,b=["precision mediump sampler2DArray;","#define varying in",t.glslVersion===zf?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===zf?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+b);let y=x+p+a,w=x+b+o,S=gp(i,i.VERTEX_SHADER,y),T=gp(i,i.FRAGMENT_SHADER,w);i.attachShader(g,S),i.attachShader(g,T),t.index0AttributeName!==void 0?i.bindAttribLocation(g,0,t.index0AttributeName):t.morphTargets===!0&&i.bindAttribLocation(g,0,"position"),i.linkProgram(g);function N(P){if(r.debug.checkShaderErrors){let W=i.getProgramInfoLog(g).trim(),L=i.getShaderInfoLog(S).trim(),B=i.getShaderInfoLog(T).trim(),H=!0,j=!0;if(i.getProgramParameter(g,i.LINK_STATUS)===!1)if(H=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(i,g,S,T);else{let Q=bp(i,S,"vertex"),q=bp(i,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(g,i.VALIDATE_STATUS)+`

Program Info Log: `+W+`
`+Q+`
`+q)}else W!==""?console.warn("THREE.WebGLProgram: Program Info Log:",W):(L===""||B==="")&&(j=!1);j&&(P.diagnostics={runnable:H,programLog:W,vertexShader:{log:L,prefix:p},fragmentShader:{log:B,prefix:b}})}i.deleteShader(S),i.deleteShader(T),_=new yr(i,g),M=C_(i,g)}let _;this.getUniforms=function(){return _===void 0&&N(this),_};let M;this.getAttributes=function(){return M===void 0&&N(this),M};let k=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return k===!1&&(k=i.getProgramParameter(g,y_)),k},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=__++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=T,this}var H_=0,Hh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),s=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Gh(e),t.set(e,n)),n}},Gh=class{constructor(e){this.id=H_++,this.code=e,this.usedTimes=0}};function G_(r,e,t,n,i,s,a){let o=new Ma,l=new Hh,c=[],h=i.isWebGL2,u=i.logarithmicDepthBuffer,d=i.vertexTextures,f=i.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(_){return _===0?"uv":`uv${_}`}function g(_,M,k,P,W){let L=P.fog,B=W.geometry,H=_.isMeshStandardMaterial?P.environment:null,j=(_.isMeshStandardMaterial?t:e).get(_.envMap||H),Q=j&&j.mapping===Vl?j.image.height:null,q=m[_.type];_.precision!==null&&(f=i.getMaxPrecision(_.precision),f!==_.precision&&console.warn("THREE.WebGLProgram.getParameters:",_.precision,"not supported, using",f,"instead."));let R=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,F=R!==void 0?R.length:0,Y=0;B.morphAttributes.position!==void 0&&(Y=1),B.morphAttributes.normal!==void 0&&(Y=2),B.morphAttributes.color!==void 0&&(Y=3);let O,X,ne,ve;if(q){let Gt=hi[q];O=Gt.vertexShader,X=Gt.fragmentShader}else O=_.vertexShader,X=_.fragmentShader,l.update(_),ne=l.getVertexShaderID(_),ve=l.getFragmentShaderID(_);let ge=r.getRenderTarget(),Pe=W.isInstancedMesh===!0,ye=W.isBatchedMesh===!0,Ce=!!_.map,je=!!_.matcap,$=!!j,at=!!_.aoMap,Ue=!!_.lightMap,ze=!!_.bumpMap,pe=!!_.normalMap,ut=!!_.displacementMap,Ne=!!_.emissiveMap,D=!!_.metalnessMap,C=!!_.roughnessMap,K=_.anisotropy>0,de=_.clearcoat>0,le=_.iridescence>0,ue=_.sheen>0,E=_.transmission>0,G=K&&!!_.anisotropyMap,se=de&&!!_.clearcoatMap,ae=de&&!!_.clearcoatNormalMap,be=de&&!!_.clearcoatRoughnessMap,re=le&&!!_.iridescenceMap,ke=le&&!!_.iridescenceThicknessMap,Fe=ue&&!!_.sheenColorMap,De=ue&&!!_.sheenRoughnessMap,Ae=!!_.specularMap,Se=!!_.specularColorMap,U=!!_.specularIntensityMap,fe=E&&!!_.transmissionMap,Ie=E&&!!_.thicknessMap,Ee=!!_.gradientMap,he=!!_.alphaMap,V=_.alphaTest>0,me=!!_.alphaHash,_e=!!_.extensions,Ge=!!B.attributes.uv1,He=!!B.attributes.uv2,nt=!!B.attributes.uv3,it=ns;return _.toneMapped&&(ge===null||ge.isXRRenderTarget===!0)&&(it=r.toneMapping),{isWebGL2:h,shaderID:q,shaderType:_.type,shaderName:_.name,vertexShader:O,fragmentShader:X,defines:_.defines,customVertexShaderID:ne,customFragmentShaderID:ve,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:f,batching:ye,instancing:Pe,instancingColor:Pe&&W.instanceColor!==null,supportsVertexTextures:d,outputColorSpace:ge===null?r.outputColorSpace:ge.isXRRenderTarget===!0?ge.texture.colorSpace:Dt,map:Ce,matcap:je,envMap:$,envMapMode:$&&j.mapping,envMapCubeUVHeight:Q,aoMap:at,lightMap:Ue,bumpMap:ze,normalMap:pe,displacementMap:d&&ut,emissiveMap:Ne,normalMapObjectSpace:pe&&_.normalMapType===Xg,normalMapTangentSpace:pe&&_.normalMapType===Eu,metalnessMap:D,roughnessMap:C,anisotropy:K,anisotropyMap:G,clearcoat:de,clearcoatMap:se,clearcoatNormalMap:ae,clearcoatRoughnessMap:be,iridescence:le,iridescenceMap:re,iridescenceThicknessMap:ke,sheen:ue,sheenColorMap:Fe,sheenRoughnessMap:De,specularMap:Ae,specularColorMap:Se,specularIntensityMap:U,transmission:E,transmissionMap:fe,thicknessMap:Ie,gradientMap:Ee,opaque:_.transparent===!1&&_.blending===ts,alphaMap:he,alphaTest:V,alphaHash:me,combine:_.combine,mapUv:Ce&&v(_.map.channel),aoMapUv:at&&v(_.aoMap.channel),lightMapUv:Ue&&v(_.lightMap.channel),bumpMapUv:ze&&v(_.bumpMap.channel),normalMapUv:pe&&v(_.normalMap.channel),displacementMapUv:ut&&v(_.displacementMap.channel),emissiveMapUv:Ne&&v(_.emissiveMap.channel),metalnessMapUv:D&&v(_.metalnessMap.channel),roughnessMapUv:C&&v(_.roughnessMap.channel),anisotropyMapUv:G&&v(_.anisotropyMap.channel),clearcoatMapUv:se&&v(_.clearcoatMap.channel),clearcoatNormalMapUv:ae&&v(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:be&&v(_.clearcoatRoughnessMap.channel),iridescenceMapUv:re&&v(_.iridescenceMap.channel),iridescenceThicknessMapUv:ke&&v(_.iridescenceThicknessMap.channel),sheenColorMapUv:Fe&&v(_.sheenColorMap.channel),sheenRoughnessMapUv:De&&v(_.sheenRoughnessMap.channel),specularMapUv:Ae&&v(_.specularMap.channel),specularColorMapUv:Se&&v(_.specularColorMap.channel),specularIntensityMapUv:U&&v(_.specularIntensityMap.channel),transmissionMapUv:fe&&v(_.transmissionMap.channel),thicknessMapUv:Ie&&v(_.thicknessMap.channel),alphaMapUv:he&&v(_.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(pe||K),vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,vertexUv1s:Ge,vertexUv2s:He,vertexUv3s:nt,pointsUvs:W.isPoints===!0&&!!B.attributes.uv&&(Ce||he),fog:!!L,useFog:_.fog===!0,fogExp2:L&&L.isFogExp2,flatShading:_.flatShading===!0,sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,skinning:W.isSkinnedMesh===!0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:F,morphTextureStride:Y,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:_.dithering,shadowMapEnabled:r.shadowMap.enabled&&k.length>0,shadowMapType:r.shadowMap.type,toneMapping:it,useLegacyLights:r._useLegacyLights,decodeVideoTexture:Ce&&_.map.isVideoTexture===!0&&ot.getTransfer(_.map.colorSpace)===gt,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===wt,flipSided:_.side===pn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionDerivatives:_e&&_.extensions.derivatives===!0,extensionFragDepth:_e&&_.extensions.fragDepth===!0,extensionDrawBuffers:_e&&_.extensions.drawBuffers===!0,extensionShaderTextureLOD:_e&&_.extensions.shaderTextureLOD===!0,extensionClipCullDistance:_e&&_.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()}}function p(_){let M=[];if(_.shaderID?M.push(_.shaderID):(M.push(_.customVertexShaderID),M.push(_.customFragmentShaderID)),_.defines!==void 0)for(let k in _.defines)M.push(k),M.push(_.defines[k]);return _.isRawShaderMaterial===!1&&(b(M,_),x(M,_),M.push(r.outputColorSpace)),M.push(_.customProgramCacheKey),M.join()}function b(_,M){_.push(M.precision),_.push(M.outputColorSpace),_.push(M.envMapMode),_.push(M.envMapCubeUVHeight),_.push(M.mapUv),_.push(M.alphaMapUv),_.push(M.lightMapUv),_.push(M.aoMapUv),_.push(M.bumpMapUv),_.push(M.normalMapUv),_.push(M.displacementMapUv),_.push(M.emissiveMapUv),_.push(M.metalnessMapUv),_.push(M.roughnessMapUv),_.push(M.anisotropyMapUv),_.push(M.clearcoatMapUv),_.push(M.clearcoatNormalMapUv),_.push(M.clearcoatRoughnessMapUv),_.push(M.iridescenceMapUv),_.push(M.iridescenceThicknessMapUv),_.push(M.sheenColorMapUv),_.push(M.sheenRoughnessMapUv),_.push(M.specularMapUv),_.push(M.specularColorMapUv),_.push(M.specularIntensityMapUv),_.push(M.transmissionMapUv),_.push(M.thicknessMapUv),_.push(M.combine),_.push(M.fogExp2),_.push(M.sizeAttenuation),_.push(M.morphTargetsCount),_.push(M.morphAttributeCount),_.push(M.numDirLights),_.push(M.numPointLights),_.push(M.numSpotLights),_.push(M.numSpotLightMaps),_.push(M.numHemiLights),_.push(M.numRectAreaLights),_.push(M.numDirLightShadows),_.push(M.numPointLightShadows),_.push(M.numSpotLightShadows),_.push(M.numSpotLightShadowsWithMaps),_.push(M.numLightProbes),_.push(M.shadowMapType),_.push(M.toneMapping),_.push(M.numClippingPlanes),_.push(M.numClipIntersection),_.push(M.depthPacking)}function x(_,M){o.disableAll(),M.isWebGL2&&o.enable(0),M.supportsVertexTextures&&o.enable(1),M.instancing&&o.enable(2),M.instancingColor&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),_.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.skinning&&o.enable(4),M.morphTargets&&o.enable(5),M.morphNormals&&o.enable(6),M.morphColors&&o.enable(7),M.premultipliedAlpha&&o.enable(8),M.shadowMapEnabled&&o.enable(9),M.useLegacyLights&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),_.push(o.mask)}function y(_){let M=m[_.type],k;if(M){let P=hi[M];k=Xt.clone(P.uniforms)}else k=_.uniforms;return k}function w(_,M){let k;for(let P=0,W=c.length;P<W;P++){let L=c[P];if(L.cacheKey===M){k=L,++k.usedTimes;break}}return k===void 0&&(k=new z_(r,M,_,s),c.push(k)),k}function S(_){if(--_.usedTimes===0){let M=c.indexOf(_);c[M]=c[c.length-1],c.pop(),_.destroy()}}function T(_){l.remove(_)}function N(){l.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:y,acquireProgram:w,releaseProgram:S,releaseShaderCache:T,programs:c,dispose:N}}function V_(){let r=new WeakMap;function e(s){let a=r.get(s);return a===void 0&&(a={},r.set(s,a)),a}function t(s){r.delete(s)}function n(s,a,o){r.get(s)[a]=o}function i(){r=new WeakMap}return{get:e,remove:t,update:n,dispose:i}}function W_(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.material.id!==e.material.id?r.material.id-e.material.id:r.z!==e.z?r.z-e.z:r.id-e.id}function Mp(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.z!==e.z?e.z-r.z:r.id-e.id}function wp(){let r=[],e=0,t=[],n=[],i=[];function s(){e=0,t.length=0,n.length=0,i.length=0}function a(u,d,f,m,v,g){let p=r[e];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:m,renderOrder:u.renderOrder,z:v,group:g},r[e]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=m,p.renderOrder=u.renderOrder,p.z=v,p.group=g),e++,p}function o(u,d,f,m,v,g){let p=a(u,d,f,m,v,g);f.transmission>0?n.push(p):f.transparent===!0?i.push(p):t.push(p)}function l(u,d,f,m,v,g){let p=a(u,d,f,m,v,g);f.transmission>0?n.unshift(p):f.transparent===!0?i.unshift(p):t.unshift(p)}function c(u,d){t.length>1&&t.sort(u||W_),n.length>1&&n.sort(d||Mp),i.length>1&&i.sort(d||Mp)}function h(){for(let u=e,d=r.length;u<d;u++){let f=r[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:i,init:s,push:o,unshift:l,finish:h,sort:c}}function X_(){let r=new WeakMap;function e(n,i){let s=r.get(n),a;return s===void 0?(a=new wp,r.set(n,[a])):i>=s.length?(a=new wp,s.push(a)):a=s[i],a}function t(){r=new WeakMap}return{get:e,dispose:t}}function j_(){let r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new A,color:new we};break;case"SpotLight":t={position:new A,direction:new A,color:new we,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new A,color:new we,distance:0,decay:0};break;case"HemisphereLight":t={direction:new A,skyColor:new we,groundColor:new we};break;case"RectAreaLight":t={color:new we,position:new A,halfWidth:new A,halfHeight:new A};break}return r[e.id]=t,t}}}function q_(){let r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe};break;case"SpotLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe};break;case"PointLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe,shadowCameraNear:1,shadowCameraFar:1e3};break}return r[e.id]=t,t}}}var Y_=0;function K_(r,e){return(e.castShadow?2:0)-(r.castShadow?2:0)+(e.map?1:0)-(r.map?1:0)}function Z_(r,e){let t=new j_,n=q_(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)i.probe.push(new A);let s=new A,a=new Me,o=new Me;function l(h,u){let d=0,f=0,m=0;for(let P=0;P<9;P++)i.probe[P].set(0,0,0);let v=0,g=0,p=0,b=0,x=0,y=0,w=0,S=0,T=0,N=0,_=0;h.sort(K_);let M=u===!0?Math.PI:1;for(let P=0,W=h.length;P<W;P++){let L=h[P],B=L.color,H=L.intensity,j=L.distance,Q=L.shadow&&L.shadow.map?L.shadow.map.texture:null;if(L.isAmbientLight)d+=B.r*H*M,f+=B.g*H*M,m+=B.b*H*M;else if(L.isLightProbe){for(let q=0;q<9;q++)i.probe[q].addScaledVector(L.sh.coefficients[q],H);_++}else if(L.isDirectionalLight){let q=t.get(L);if(q.color.copy(L.color).multiplyScalar(L.intensity*M),L.castShadow){let R=L.shadow,F=n.get(L);F.shadowBias=R.bias,F.shadowNormalBias=R.normalBias,F.shadowRadius=R.radius,F.shadowMapSize=R.mapSize,i.directionalShadow[v]=F,i.directionalShadowMap[v]=Q,i.directionalShadowMatrix[v]=L.shadow.matrix,y++}i.directional[v]=q,v++}else if(L.isSpotLight){let q=t.get(L);q.position.setFromMatrixPosition(L.matrixWorld),q.color.copy(B).multiplyScalar(H*M),q.distance=j,q.coneCos=Math.cos(L.angle),q.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),q.decay=L.decay,i.spot[p]=q;let R=L.shadow;if(L.map&&(i.spotLightMap[T]=L.map,T++,R.updateMatrices(L),L.castShadow&&N++),i.spotLightMatrix[p]=R.matrix,L.castShadow){let F=n.get(L);F.shadowBias=R.bias,F.shadowNormalBias=R.normalBias,F.shadowRadius=R.radius,F.shadowMapSize=R.mapSize,i.spotShadow[p]=F,i.spotShadowMap[p]=Q,S++}p++}else if(L.isRectAreaLight){let q=t.get(L);q.color.copy(B).multiplyScalar(H),q.halfWidth.set(L.width*.5,0,0),q.halfHeight.set(0,L.height*.5,0),i.rectArea[b]=q,b++}else if(L.isPointLight){let q=t.get(L);if(q.color.copy(L.color).multiplyScalar(L.intensity*M),q.distance=L.distance,q.decay=L.decay,L.castShadow){let R=L.shadow,F=n.get(L);F.shadowBias=R.bias,F.shadowNormalBias=R.normalBias,F.shadowRadius=R.radius,F.shadowMapSize=R.mapSize,F.shadowCameraNear=R.camera.near,F.shadowCameraFar=R.camera.far,i.pointShadow[g]=F,i.pointShadowMap[g]=Q,i.pointShadowMatrix[g]=L.shadow.matrix,w++}i.point[g]=q,g++}else if(L.isHemisphereLight){let q=t.get(L);q.skyColor.copy(L.color).multiplyScalar(H*M),q.groundColor.copy(L.groundColor).multiplyScalar(H*M),i.hemi[x]=q,x++}}b>0&&(e.isWebGL2?r.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=xe.LTC_FLOAT_1,i.rectAreaLTC2=xe.LTC_FLOAT_2):(i.rectAreaLTC1=xe.LTC_HALF_1,i.rectAreaLTC2=xe.LTC_HALF_2):r.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=xe.LTC_FLOAT_1,i.rectAreaLTC2=xe.LTC_FLOAT_2):r.has("OES_texture_half_float_linear")===!0?(i.rectAreaLTC1=xe.LTC_HALF_1,i.rectAreaLTC2=xe.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),i.ambient[0]=d,i.ambient[1]=f,i.ambient[2]=m;let k=i.hash;(k.directionalLength!==v||k.pointLength!==g||k.spotLength!==p||k.rectAreaLength!==b||k.hemiLength!==x||k.numDirectionalShadows!==y||k.numPointShadows!==w||k.numSpotShadows!==S||k.numSpotMaps!==T||k.numLightProbes!==_)&&(i.directional.length=v,i.spot.length=p,i.rectArea.length=b,i.point.length=g,i.hemi.length=x,i.directionalShadow.length=y,i.directionalShadowMap.length=y,i.pointShadow.length=w,i.pointShadowMap.length=w,i.spotShadow.length=S,i.spotShadowMap.length=S,i.directionalShadowMatrix.length=y,i.pointShadowMatrix.length=w,i.spotLightMatrix.length=S+T-N,i.spotLightMap.length=T,i.numSpotLightShadowsWithMaps=N,i.numLightProbes=_,k.directionalLength=v,k.pointLength=g,k.spotLength=p,k.rectAreaLength=b,k.hemiLength=x,k.numDirectionalShadows=y,k.numPointShadows=w,k.numSpotShadows=S,k.numSpotMaps=T,k.numLightProbes=_,i.version=Y_++)}function c(h,u){let d=0,f=0,m=0,v=0,g=0,p=u.matrixWorldInverse;for(let b=0,x=h.length;b<x;b++){let y=h[b];if(y.isDirectionalLight){let w=i.directional[d];w.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(p),d++}else if(y.isSpotLight){let w=i.spot[m];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(p),w.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(p),m++}else if(y.isRectAreaLight){let w=i.rectArea[v];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(p),o.identity(),a.copy(y.matrixWorld),a.premultiply(p),o.extractRotation(a),w.halfWidth.set(y.width*.5,0,0),w.halfHeight.set(0,y.height*.5,0),w.halfWidth.applyMatrix4(o),w.halfHeight.applyMatrix4(o),v++}else if(y.isPointLight){let w=i.point[f];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(p),f++}else if(y.isHemisphereLight){let w=i.hemi[g];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(p),g++}}}return{setup:l,setupView:c,state:i}}function Sp(r,e){let t=new Z_(r,e),n=[],i=[];function s(){n.length=0,i.length=0}function a(u){n.push(u)}function o(u){i.push(u)}function l(u){t.setup(n,u)}function c(u){t.setupView(n,u)}return{init:s,state:{lightsArray:n,shadowsArray:i,lights:t},setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function J_(r,e){let t=new WeakMap;function n(s,a=0){let o=t.get(s),l;return o===void 0?(l=new Sp(r,e),t.set(s,[l])):a>=o.length?(l=new Sp(r,e),o.push(l)):l=o[a],l}function i(){t=new WeakMap}return{get:n,dispose:i}}var Vh=class extends Ln{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Vg,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Wh=class extends Ln{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},Q_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,$_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function e1(r,e,t){let n=new wa,i=new oe,s=new oe,a=new dt,o=new Vh({depthPacking:Wg}),l=new Wh,c={},h=t.maxTextureSize,u={[Pn]:pn,[pn]:Pn,[wt]:wt},d=new ft({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new oe},radius:{value:4}},vertexShader:Q_,fragmentShader:$_}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let m=new ct;m.setAttribute("position",new St(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new Te(m,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=zl;let p=this.type;this.render=function(S,T,N){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||S.length===0)return;let _=r.getRenderTarget(),M=r.getActiveCubeFace(),k=r.getActiveMipmapLevel(),P=r.state;P.setBlending(nn),P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);let W=p!==Li&&this.type===Li,L=p===Li&&this.type!==Li;for(let B=0,H=S.length;B<H;B++){let j=S[B],Q=j.shadow;if(Q===void 0){console.warn("THREE.WebGLShadowMap:",j,"has no shadow.");continue}if(Q.autoUpdate===!1&&Q.needsUpdate===!1)continue;i.copy(Q.mapSize);let q=Q.getFrameExtents();if(i.multiply(q),s.copy(Q.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(s.x=Math.floor(h/q.x),i.x=s.x*q.x,Q.mapSize.x=s.x),i.y>h&&(s.y=Math.floor(h/q.y),i.y=s.y*q.y,Q.mapSize.y=s.y)),Q.map===null||W===!0||L===!0){let F=this.type!==Li?{minFilter:_t,magFilter:_t}:{};Q.map!==null&&Q.map.dispose(),Q.map=new Et(i.x,i.y,F),Q.map.texture.name=j.name+".shadowMap",Q.camera.updateProjectionMatrix()}r.setRenderTarget(Q.map),r.clear();let R=Q.getViewportCount();for(let F=0;F<R;F++){let Y=Q.getViewport(F);a.set(s.x*Y.x,s.y*Y.y,s.x*Y.z,s.y*Y.w),P.viewport(a),Q.updateMatrices(j,F),n=Q.getFrustum(),y(T,N,Q.camera,j,this.type)}Q.isPointLightShadow!==!0&&this.type===Li&&b(Q,N),Q.needsUpdate=!1}p=this.type,g.needsUpdate=!1,r.setRenderTarget(_,M,k)};function b(S,T){let N=e.update(v);d.defines.VSM_SAMPLES!==S.blurSamples&&(d.defines.VSM_SAMPLES=S.blurSamples,f.defines.VSM_SAMPLES=S.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new Et(i.x,i.y)),d.uniforms.shadow_pass.value=S.map.texture,d.uniforms.resolution.value=S.mapSize,d.uniforms.radius.value=S.radius,r.setRenderTarget(S.mapPass),r.clear(),r.renderBufferDirect(T,null,N,d,v,null),f.uniforms.shadow_pass.value=S.mapPass.texture,f.uniforms.resolution.value=S.mapSize,f.uniforms.radius.value=S.radius,r.setRenderTarget(S.map),r.clear(),r.renderBufferDirect(T,null,N,f,v,null)}function x(S,T,N,_){let M=null,k=N.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(k!==void 0)M=k;else if(M=N.isPointLight===!0?l:o,r.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){let P=M.uuid,W=T.uuid,L=c[P];L===void 0&&(L={},c[P]=L);let B=L[W];B===void 0&&(B=M.clone(),L[W]=B,T.addEventListener("dispose",w)),M=B}if(M.visible=T.visible,M.wireframe=T.wireframe,_===Li?M.side=T.shadowSide!==null?T.shadowSide:T.side:M.side=T.shadowSide!==null?T.shadowSide:u[T.side],M.alphaMap=T.alphaMap,M.alphaTest=T.alphaTest,M.map=T.map,M.clipShadows=T.clipShadows,M.clippingPlanes=T.clippingPlanes,M.clipIntersection=T.clipIntersection,M.displacementMap=T.displacementMap,M.displacementScale=T.displacementScale,M.displacementBias=T.displacementBias,M.wireframeLinewidth=T.wireframeLinewidth,M.linewidth=T.linewidth,N.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let P=r.properties.get(M);P.light=N}return M}function y(S,T,N,_,M){if(S.visible===!1)return;if(S.layers.test(T.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&M===Li)&&(!S.frustumCulled||n.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(N.matrixWorldInverse,S.matrixWorld);let W=e.update(S),L=S.material;if(Array.isArray(L)){let B=W.groups;for(let H=0,j=B.length;H<j;H++){let Q=B[H],q=L[Q.materialIndex];if(q&&q.visible){let R=x(S,q,_,M);S.onBeforeShadow(r,S,T,N,W,R,Q),r.renderBufferDirect(N,null,W,R,S,Q),S.onAfterShadow(r,S,T,N,W,R,Q)}}}else if(L.visible){let B=x(S,L,_,M);S.onBeforeShadow(r,S,T,N,W,B,null),r.renderBufferDirect(N,null,W,B,S,null),S.onAfterShadow(r,S,T,N,W,B,null)}}let P=S.children;for(let W=0,L=P.length;W<L;W++)y(P[W],T,N,_,M)}function w(S){S.target.removeEventListener("dispose",w);for(let N in c){let _=c[N],M=S.target.uuid;M in _&&(_[M].dispose(),delete _[M])}}}function t1(r,e,t){let n=t.isWebGL2;function i(){let V=!1,me=new dt,_e=null,Ge=new dt(0,0,0,0);return{setMask:function(He){_e!==He&&!V&&(r.colorMask(He,He,He,He),_e=He)},setLocked:function(He){V=He},setClear:function(He,nt,it,kt,Gt){Gt===!0&&(He*=kt,nt*=kt,it*=kt),me.set(He,nt,it,kt),Ge.equals(me)===!1&&(r.clearColor(He,nt,it,kt),Ge.copy(me))},reset:function(){V=!1,_e=null,Ge.set(-1,0,0,0)}}}function s(){let V=!1,me=null,_e=null,Ge=null;return{setTest:function(He){He?ye(r.DEPTH_TEST):Ce(r.DEPTH_TEST)},setMask:function(He){me!==He&&!V&&(r.depthMask(He),me=He)},setFunc:function(He){if(_e!==He){switch(He){case yg:r.depthFunc(r.NEVER);break;case _g:r.depthFunc(r.ALWAYS);break;case Mg:r.depthFunc(r.LESS);break;case el:r.depthFunc(r.LEQUAL);break;case wg:r.depthFunc(r.EQUAL);break;case Sg:r.depthFunc(r.GEQUAL);break;case Eg:r.depthFunc(r.GREATER);break;case Tg:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}_e=He}},setLocked:function(He){V=He},setClear:function(He){Ge!==He&&(r.clearDepth(He),Ge=He)},reset:function(){V=!1,me=null,_e=null,Ge=null}}}function a(){let V=!1,me=null,_e=null,Ge=null,He=null,nt=null,it=null,kt=null,Gt=null;return{setTest:function(lt){V||(lt?ye(r.STENCIL_TEST):Ce(r.STENCIL_TEST))},setMask:function(lt){me!==lt&&!V&&(r.stencilMask(lt),me=lt)},setFunc:function(lt,qt,ci){(_e!==lt||Ge!==qt||He!==ci)&&(r.stencilFunc(lt,qt,ci),_e=lt,Ge=qt,He=ci)},setOp:function(lt,qt,ci){(nt!==lt||it!==qt||kt!==ci)&&(r.stencilOp(lt,qt,ci),nt=lt,it=qt,kt=ci)},setLocked:function(lt){V=lt},setClear:function(lt){Gt!==lt&&(r.clearStencil(lt),Gt=lt)},reset:function(){V=!1,me=null,_e=null,Ge=null,He=null,nt=null,it=null,kt=null,Gt=null}}}let o=new i,l=new s,c=new a,h=new WeakMap,u=new WeakMap,d={},f={},m=new WeakMap,v=[],g=null,p=!1,b=null,x=null,y=null,w=null,S=null,T=null,N=null,_=new we(0,0,0),M=0,k=!1,P=null,W=null,L=null,B=null,H=null,j=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS),Q=!1,q=0,R=r.getParameter(r.VERSION);R.indexOf("WebGL")!==-1?(q=parseFloat(/^WebGL (\d)/.exec(R)[1]),Q=q>=1):R.indexOf("OpenGL ES")!==-1&&(q=parseFloat(/^OpenGL ES (\d)/.exec(R)[1]),Q=q>=2);let F=null,Y={},O=r.getParameter(r.SCISSOR_BOX),X=r.getParameter(r.VIEWPORT),ne=new dt().fromArray(O),ve=new dt().fromArray(X);function ge(V,me,_e,Ge){let He=new Uint8Array(4),nt=r.createTexture();r.bindTexture(V,nt),r.texParameteri(V,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(V,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let it=0;it<_e;it++)n&&(V===r.TEXTURE_3D||V===r.TEXTURE_2D_ARRAY)?r.texImage3D(me,0,r.RGBA,1,1,Ge,0,r.RGBA,r.UNSIGNED_BYTE,He):r.texImage2D(me+it,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,He);return nt}let Pe={};Pe[r.TEXTURE_2D]=ge(r.TEXTURE_2D,r.TEXTURE_2D,1),Pe[r.TEXTURE_CUBE_MAP]=ge(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(Pe[r.TEXTURE_2D_ARRAY]=ge(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),Pe[r.TEXTURE_3D]=ge(r.TEXTURE_3D,r.TEXTURE_3D,1,1)),o.setClear(0,0,0,1),l.setClear(1),c.setClear(0),ye(r.DEPTH_TEST),l.setFunc(el),Ne(!1),D(lf),ye(r.CULL_FACE),pe(nn);function ye(V){d[V]!==!0&&(r.enable(V),d[V]=!0)}function Ce(V){d[V]!==!1&&(r.disable(V),d[V]=!1)}function je(V,me){return f[V]!==me?(r.bindFramebuffer(V,me),f[V]=me,n&&(V===r.DRAW_FRAMEBUFFER&&(f[r.FRAMEBUFFER]=me),V===r.FRAMEBUFFER&&(f[r.DRAW_FRAMEBUFFER]=me)),!0):!1}function $(V,me){let _e=v,Ge=!1;if(V)if(_e=m.get(me),_e===void 0&&(_e=[],m.set(me,_e)),V.isWebGLMultipleRenderTargets){let He=V.texture;if(_e.length!==He.length||_e[0]!==r.COLOR_ATTACHMENT0){for(let nt=0,it=He.length;nt<it;nt++)_e[nt]=r.COLOR_ATTACHMENT0+nt;_e.length=He.length,Ge=!0}}else _e[0]!==r.COLOR_ATTACHMENT0&&(_e[0]=r.COLOR_ATTACHMENT0,Ge=!0);else _e[0]!==r.BACK&&(_e[0]=r.BACK,Ge=!0);Ge&&(t.isWebGL2?r.drawBuffers(_e):e.get("WEBGL_draw_buffers").drawBuffersWEBGL(_e))}function at(V){return g!==V?(r.useProgram(V),g=V,!0):!1}let Ue={[Vn]:r.FUNC_ADD,[lg]:r.FUNC_SUBTRACT,[cg]:r.FUNC_REVERSE_SUBTRACT};if(n)Ue[uf]=r.MIN,Ue[df]=r.MAX;else{let V=e.get("EXT_blend_minmax");V!==null&&(Ue[uf]=V.MIN_EXT,Ue[df]=V.MAX_EXT)}let ze={[kr]:r.ZERO,[hg]:r.ONE,[ug]:r.SRC_COLOR,[Ah]:r.SRC_ALPHA,[mg]:r.SRC_ALPHA_SATURATE,[Gl]:r.DST_COLOR,[Hl]:r.DST_ALPHA,[dg]:r.ONE_MINUS_SRC_COLOR,[Rh]:r.ONE_MINUS_SRC_ALPHA,[pg]:r.ONE_MINUS_DST_COLOR,[fg]:r.ONE_MINUS_DST_ALPHA,[gg]:r.CONSTANT_COLOR,[bg]:r.ONE_MINUS_CONSTANT_COLOR,[xg]:r.CONSTANT_ALPHA,[vg]:r.ONE_MINUS_CONSTANT_ALPHA};function pe(V,me,_e,Ge,He,nt,it,kt,Gt,lt){if(V===nn){p===!0&&(Ce(r.BLEND),p=!1);return}if(p===!1&&(ye(r.BLEND),p=!0),V!==bu){if(V!==b||lt!==k){if((x!==Vn||S!==Vn)&&(r.blendEquation(r.FUNC_ADD),x=Vn,S=Vn),lt)switch(V){case ts:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Oi:r.blendFunc(r.ONE,r.ONE);break;case cf:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case hf:r.blendFuncSeparate(r.ZERO,r.SRC_COLOR,r.ZERO,r.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",V);break}else switch(V){case ts:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Oi:r.blendFunc(r.SRC_ALPHA,r.ONE);break;case cf:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case hf:r.blendFunc(r.ZERO,r.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",V);break}y=null,w=null,T=null,N=null,_.set(0,0,0),M=0,b=V,k=lt}return}He=He||me,nt=nt||_e,it=it||Ge,(me!==x||He!==S)&&(r.blendEquationSeparate(Ue[me],Ue[He]),x=me,S=He),(_e!==y||Ge!==w||nt!==T||it!==N)&&(r.blendFuncSeparate(ze[_e],ze[Ge],ze[nt],ze[it]),y=_e,w=Ge,T=nt,N=it),(kt.equals(_)===!1||Gt!==M)&&(r.blendColor(kt.r,kt.g,kt.b,Gt),_.copy(kt),M=Gt),b=V,k=!1}function ut(V,me){V.side===wt?Ce(r.CULL_FACE):ye(r.CULL_FACE);let _e=V.side===pn;me&&(_e=!_e),Ne(_e),V.blending===ts&&V.transparent===!1?pe(nn):pe(V.blending,V.blendEquation,V.blendSrc,V.blendDst,V.blendEquationAlpha,V.blendSrcAlpha,V.blendDstAlpha,V.blendColor,V.blendAlpha,V.premultipliedAlpha),l.setFunc(V.depthFunc),l.setTest(V.depthTest),l.setMask(V.depthWrite),o.setMask(V.colorWrite);let Ge=V.stencilWrite;c.setTest(Ge),Ge&&(c.setMask(V.stencilWriteMask),c.setFunc(V.stencilFunc,V.stencilRef,V.stencilFuncMask),c.setOp(V.stencilFail,V.stencilZFail,V.stencilZPass)),K(V.polygonOffset,V.polygonOffsetFactor,V.polygonOffsetUnits),V.alphaToCoverage===!0?ye(r.SAMPLE_ALPHA_TO_COVERAGE):Ce(r.SAMPLE_ALPHA_TO_COVERAGE)}function Ne(V){P!==V&&(V?r.frontFace(r.CW):r.frontFace(r.CCW),P=V)}function D(V){V!==ag?(ye(r.CULL_FACE),V!==W&&(V===lf?r.cullFace(r.BACK):V===og?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):Ce(r.CULL_FACE),W=V}function C(V){V!==L&&(Q&&r.lineWidth(V),L=V)}function K(V,me,_e){V?(ye(r.POLYGON_OFFSET_FILL),(B!==me||H!==_e)&&(r.polygonOffset(me,_e),B=me,H=_e)):Ce(r.POLYGON_OFFSET_FILL)}function de(V){V?ye(r.SCISSOR_TEST):Ce(r.SCISSOR_TEST)}function le(V){V===void 0&&(V=r.TEXTURE0+j-1),F!==V&&(r.activeTexture(V),F=V)}function ue(V,me,_e){_e===void 0&&(F===null?_e=r.TEXTURE0+j-1:_e=F);let Ge=Y[_e];Ge===void 0&&(Ge={type:void 0,texture:void 0},Y[_e]=Ge),(Ge.type!==V||Ge.texture!==me)&&(F!==_e&&(r.activeTexture(_e),F=_e),r.bindTexture(V,me||Pe[V]),Ge.type=V,Ge.texture=me)}function E(){let V=Y[F];V!==void 0&&V.type!==void 0&&(r.bindTexture(V.type,null),V.type=void 0,V.texture=void 0)}function G(){try{r.compressedTexImage2D.apply(r,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function se(){try{r.compressedTexImage3D.apply(r,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function ae(){try{r.texSubImage2D.apply(r,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function be(){try{r.texSubImage3D.apply(r,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function re(){try{r.compressedTexSubImage2D.apply(r,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function ke(){try{r.compressedTexSubImage3D.apply(r,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Fe(){try{r.texStorage2D.apply(r,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function De(){try{r.texStorage3D.apply(r,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Ae(){try{r.texImage2D.apply(r,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Se(){try{r.texImage3D.apply(r,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function U(V){ne.equals(V)===!1&&(r.scissor(V.x,V.y,V.z,V.w),ne.copy(V))}function fe(V){ve.equals(V)===!1&&(r.viewport(V.x,V.y,V.z,V.w),ve.copy(V))}function Ie(V,me){let _e=u.get(me);_e===void 0&&(_e=new WeakMap,u.set(me,_e));let Ge=_e.get(V);Ge===void 0&&(Ge=r.getUniformBlockIndex(me,V.name),_e.set(V,Ge))}function Ee(V,me){let Ge=u.get(me).get(V);h.get(me)!==Ge&&(r.uniformBlockBinding(me,Ge,V.__bindingPointIndex),h.set(me,Ge))}function he(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),n===!0&&(r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null)),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),d={},F=null,Y={},f={},m=new WeakMap,v=[],g=null,p=!1,b=null,x=null,y=null,w=null,S=null,T=null,N=null,_=new we(0,0,0),M=0,k=!1,P=null,W=null,L=null,B=null,H=null,ne.set(0,0,r.canvas.width,r.canvas.height),ve.set(0,0,r.canvas.width,r.canvas.height),o.reset(),l.reset(),c.reset()}return{buffers:{color:o,depth:l,stencil:c},enable:ye,disable:Ce,bindFramebuffer:je,drawBuffers:$,useProgram:at,setBlending:pe,setMaterial:ut,setFlipSided:Ne,setCullFace:D,setLineWidth:C,setPolygonOffset:K,setScissorTest:de,activeTexture:le,bindTexture:ue,unbindTexture:E,compressedTexImage2D:G,compressedTexImage3D:se,texImage2D:Ae,texImage3D:Se,updateUBOMapping:Ie,uniformBlockBinding:Ee,texStorage2D:Fe,texStorage3D:De,texSubImage2D:ae,texSubImage3D:be,compressedTexSubImage2D:re,compressedTexSubImage3D:ke,scissor:U,viewport:fe,reset:he}}function n1(r,e,t,n,i,s,a){let o=i.isWebGL2,l=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap,u,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(D,C){return f?new OffscreenCanvas(D,C):_a("canvas")}function v(D,C,K,de){let le=1;if((D.width>de||D.height>de)&&(le=de/Math.max(D.width,D.height)),le<1||C===!0)if(typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&D instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&D instanceof ImageBitmap){let ue=C?ol:Math.floor,E=ue(le*D.width),G=ue(le*D.height);u===void 0&&(u=m(E,G));let se=K?m(E,G):u;return se.width=E,se.height=G,se.getContext("2d").drawImage(D,0,0,E,G),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+D.width+"x"+D.height+") to ("+E+"x"+G+")."),se}else return"data"in D&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+D.width+"x"+D.height+")."),D;return D}function g(D){return Ih(D.width)&&Ih(D.height)}function p(D){return o?!1:D.wrapS!==Tn||D.wrapT!==Tn||D.minFilter!==_t&&D.minFilter!==Mt}function b(D,C){return D.generateMipmaps&&C&&D.minFilter!==_t&&D.minFilter!==Mt}function x(D){r.generateMipmap(D)}function y(D,C,K,de,le=!1){if(o===!1)return C;if(D!==null){if(r[D]!==void 0)return r[D];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+D+"'")}let ue=C;if(C===r.RED&&(K===r.FLOAT&&(ue=r.R32F),K===r.HALF_FLOAT&&(ue=r.R16F),K===r.UNSIGNED_BYTE&&(ue=r.R8)),C===r.RED_INTEGER&&(K===r.UNSIGNED_BYTE&&(ue=r.R8UI),K===r.UNSIGNED_SHORT&&(ue=r.R16UI),K===r.UNSIGNED_INT&&(ue=r.R32UI),K===r.BYTE&&(ue=r.R8I),K===r.SHORT&&(ue=r.R16I),K===r.INT&&(ue=r.R32I)),C===r.RG&&(K===r.FLOAT&&(ue=r.RG32F),K===r.HALF_FLOAT&&(ue=r.RG16F),K===r.UNSIGNED_BYTE&&(ue=r.RG8)),C===r.RGBA){let E=le?il:ot.getTransfer(de);K===r.FLOAT&&(ue=r.RGBA32F),K===r.HALF_FLOAT&&(ue=r.RGBA16F),K===r.UNSIGNED_BYTE&&(ue=E===gt?r.SRGB8_ALPHA8:r.RGBA8),K===r.UNSIGNED_SHORT_4_4_4_4&&(ue=r.RGBA4),K===r.UNSIGNED_SHORT_5_5_5_1&&(ue=r.RGB5_A1)}return(ue===r.R16F||ue===r.R32F||ue===r.RG16F||ue===r.RG32F||ue===r.RGBA16F||ue===r.RGBA32F)&&e.get("EXT_color_buffer_float"),ue}function w(D,C,K){return b(D,K)===!0||D.isFramebufferTexture&&D.minFilter!==_t&&D.minFilter!==Mt?Math.log2(Math.max(C.width,C.height))+1:D.mipmaps!==void 0&&D.mipmaps.length>0?D.mipmaps.length:D.isCompressedTexture&&Array.isArray(D.image)?C.mipmaps.length:1}function S(D){return D===_t||D===tl||D===da?r.NEAREST:r.LINEAR}function T(D){let C=D.target;C.removeEventListener("dispose",T),_(C),C.isVideoTexture&&h.delete(C)}function N(D){let C=D.target;C.removeEventListener("dispose",N),k(C)}function _(D){let C=n.get(D);if(C.__webglInit===void 0)return;let K=D.source,de=d.get(K);if(de){let le=de[C.__cacheKey];le.usedTimes--,le.usedTimes===0&&M(D),Object.keys(de).length===0&&d.delete(K)}n.remove(D)}function M(D){let C=n.get(D);r.deleteTexture(C.__webglTexture);let K=D.source,de=d.get(K);delete de[C.__cacheKey],a.memory.textures--}function k(D){let C=D.texture,K=n.get(D),de=n.get(C);if(de.__webglTexture!==void 0&&(r.deleteTexture(de.__webglTexture),a.memory.textures--),D.depthTexture&&D.depthTexture.dispose(),D.isWebGLCubeRenderTarget)for(let le=0;le<6;le++){if(Array.isArray(K.__webglFramebuffer[le]))for(let ue=0;ue<K.__webglFramebuffer[le].length;ue++)r.deleteFramebuffer(K.__webglFramebuffer[le][ue]);else r.deleteFramebuffer(K.__webglFramebuffer[le]);K.__webglDepthbuffer&&r.deleteRenderbuffer(K.__webglDepthbuffer[le])}else{if(Array.isArray(K.__webglFramebuffer))for(let le=0;le<K.__webglFramebuffer.length;le++)r.deleteFramebuffer(K.__webglFramebuffer[le]);else r.deleteFramebuffer(K.__webglFramebuffer);if(K.__webglDepthbuffer&&r.deleteRenderbuffer(K.__webglDepthbuffer),K.__webglMultisampledFramebuffer&&r.deleteFramebuffer(K.__webglMultisampledFramebuffer),K.__webglColorRenderbuffer)for(let le=0;le<K.__webglColorRenderbuffer.length;le++)K.__webglColorRenderbuffer[le]&&r.deleteRenderbuffer(K.__webglColorRenderbuffer[le]);K.__webglDepthRenderbuffer&&r.deleteRenderbuffer(K.__webglDepthRenderbuffer)}if(D.isWebGLMultipleRenderTargets)for(let le=0,ue=C.length;le<ue;le++){let E=n.get(C[le]);E.__webglTexture&&(r.deleteTexture(E.__webglTexture),a.memory.textures--),n.remove(C[le])}n.remove(C),n.remove(D)}let P=0;function W(){P=0}function L(){let D=P;return D>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+D+" texture units while this GPU supports only "+i.maxTextures),P+=1,D}function B(D){let C=[];return C.push(D.wrapS),C.push(D.wrapT),C.push(D.wrapR||0),C.push(D.magFilter),C.push(D.minFilter),C.push(D.anisotropy),C.push(D.internalFormat),C.push(D.format),C.push(D.type),C.push(D.generateMipmaps),C.push(D.premultiplyAlpha),C.push(D.flipY),C.push(D.unpackAlignment),C.push(D.colorSpace),C.join()}function H(D,C){let K=n.get(D);if(D.isVideoTexture&&ut(D),D.isRenderTargetTexture===!1&&D.version>0&&K.__version!==D.version){let de=D.image;if(de===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(de.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ne(K,D,C);return}}t.bindTexture(r.TEXTURE_2D,K.__webglTexture,r.TEXTURE0+C)}function j(D,C){let K=n.get(D);if(D.version>0&&K.__version!==D.version){ne(K,D,C);return}t.bindTexture(r.TEXTURE_2D_ARRAY,K.__webglTexture,r.TEXTURE0+C)}function Q(D,C){let K=n.get(D);if(D.version>0&&K.__version!==D.version){ne(K,D,C);return}t.bindTexture(r.TEXTURE_3D,K.__webglTexture,r.TEXTURE0+C)}function q(D,C){let K=n.get(D);if(D.version>0&&K.__version!==D.version){ve(K,D,C);return}t.bindTexture(r.TEXTURE_CUBE_MAP,K.__webglTexture,r.TEXTURE0+C)}let R={[Bt]:r.REPEAT,[Tn]:r.CLAMP_TO_EDGE,[ya]:r.MIRRORED_REPEAT},F={[_t]:r.NEAREST,[tl]:r.NEAREST_MIPMAP_NEAREST,[da]:r.NEAREST_MIPMAP_LINEAR,[Mt]:r.LINEAR,[Mu]:r.LINEAR_MIPMAP_NEAREST,[Ui]:r.LINEAR_MIPMAP_LINEAR},Y={[jg]:r.NEVER,[Qg]:r.ALWAYS,[qg]:r.LESS,[om]:r.LEQUAL,[Yg]:r.EQUAL,[Jg]:r.GEQUAL,[Kg]:r.GREATER,[Zg]:r.NOTEQUAL};function O(D,C,K){if(K?(r.texParameteri(D,r.TEXTURE_WRAP_S,R[C.wrapS]),r.texParameteri(D,r.TEXTURE_WRAP_T,R[C.wrapT]),(D===r.TEXTURE_3D||D===r.TEXTURE_2D_ARRAY)&&r.texParameteri(D,r.TEXTURE_WRAP_R,R[C.wrapR]),r.texParameteri(D,r.TEXTURE_MAG_FILTER,F[C.magFilter]),r.texParameteri(D,r.TEXTURE_MIN_FILTER,F[C.minFilter])):(r.texParameteri(D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),(D===r.TEXTURE_3D||D===r.TEXTURE_2D_ARRAY)&&r.texParameteri(D,r.TEXTURE_WRAP_R,r.CLAMP_TO_EDGE),(C.wrapS!==Tn||C.wrapT!==Tn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),r.texParameteri(D,r.TEXTURE_MAG_FILTER,S(C.magFilter)),r.texParameteri(D,r.TEXTURE_MIN_FILTER,S(C.minFilter)),C.minFilter!==_t&&C.minFilter!==Mt&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),C.compareFunction&&(r.texParameteri(D,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(D,r.TEXTURE_COMPARE_FUNC,Y[C.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){let de=e.get("EXT_texture_filter_anisotropic");if(C.magFilter===_t||C.minFilter!==da&&C.minFilter!==Ui||C.type===On&&e.has("OES_texture_float_linear")===!1||o===!1&&C.type===Rt&&e.has("OES_texture_half_float_linear")===!1)return;(C.anisotropy>1||n.get(C).__currentAnisotropy)&&(r.texParameterf(D,de.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(C.anisotropy,i.getMaxAnisotropy())),n.get(C).__currentAnisotropy=C.anisotropy)}}function X(D,C){let K=!1;D.__webglInit===void 0&&(D.__webglInit=!0,C.addEventListener("dispose",T));let de=C.source,le=d.get(de);le===void 0&&(le={},d.set(de,le));let ue=B(C);if(ue!==D.__cacheKey){le[ue]===void 0&&(le[ue]={texture:r.createTexture(),usedTimes:0},a.memory.textures++,K=!0),le[ue].usedTimes++;let E=le[D.__cacheKey];E!==void 0&&(le[D.__cacheKey].usedTimes--,E.usedTimes===0&&M(C)),D.__cacheKey=ue,D.__webglTexture=le[ue].texture}return K}function ne(D,C,K){let de=r.TEXTURE_2D;(C.isDataArrayTexture||C.isCompressedArrayTexture)&&(de=r.TEXTURE_2D_ARRAY),C.isData3DTexture&&(de=r.TEXTURE_3D);let le=X(D,C),ue=C.source;t.bindTexture(de,D.__webglTexture,r.TEXTURE0+K);let E=n.get(ue);if(ue.version!==E.__version||le===!0){t.activeTexture(r.TEXTURE0+K);let G=ot.getPrimaries(ot.workingColorSpace),se=C.colorSpace===Wn?null:ot.getPrimaries(C.colorSpace),ae=C.colorSpace===Wn||G===se?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,C.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,C.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,ae);let be=p(C)&&g(C.image)===!1,re=v(C.image,be,!1,i.maxTextureSize);re=Ne(C,re);let ke=g(re)||o,Fe=s.convert(C.format,C.colorSpace),De=s.convert(C.type),Ae=y(C.internalFormat,Fe,De,C.colorSpace,C.isVideoTexture);O(de,C,ke);let Se,U=C.mipmaps,fe=o&&C.isVideoTexture!==!0&&Ae!==sm,Ie=E.__version===void 0||le===!0,Ee=w(C,re,ke);if(C.isDepthTexture)Ae=r.DEPTH_COMPONENT,o?C.type===On?Ae=r.DEPTH_COMPONENT32F:C.type===$i?Ae=r.DEPTH_COMPONENT24:C.type===Ni?Ae=r.DEPTH24_STENCIL8:Ae=r.DEPTH_COMPONENT16:C.type===On&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),C.format===Os&&Ae===r.DEPTH_COMPONENT&&C.type!==wu&&C.type!==$i&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),C.type=$i,De=s.convert(C.type)),C.format===is&&Ae===r.DEPTH_COMPONENT&&(Ae=r.DEPTH_STENCIL,C.type!==Ni&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),C.type=Ni,De=s.convert(C.type))),Ie&&(fe?t.texStorage2D(r.TEXTURE_2D,1,Ae,re.width,re.height):t.texImage2D(r.TEXTURE_2D,0,Ae,re.width,re.height,0,Fe,De,null));else if(C.isDataTexture)if(U.length>0&&ke){fe&&Ie&&t.texStorage2D(r.TEXTURE_2D,Ee,Ae,U[0].width,U[0].height);for(let he=0,V=U.length;he<V;he++)Se=U[he],fe?t.texSubImage2D(r.TEXTURE_2D,he,0,0,Se.width,Se.height,Fe,De,Se.data):t.texImage2D(r.TEXTURE_2D,he,Ae,Se.width,Se.height,0,Fe,De,Se.data);C.generateMipmaps=!1}else fe?(Ie&&t.texStorage2D(r.TEXTURE_2D,Ee,Ae,re.width,re.height),t.texSubImage2D(r.TEXTURE_2D,0,0,0,re.width,re.height,Fe,De,re.data)):t.texImage2D(r.TEXTURE_2D,0,Ae,re.width,re.height,0,Fe,De,re.data);else if(C.isCompressedTexture)if(C.isCompressedArrayTexture){fe&&Ie&&t.texStorage3D(r.TEXTURE_2D_ARRAY,Ee,Ae,U[0].width,U[0].height,re.depth);for(let he=0,V=U.length;he<V;he++)Se=U[he],C.format!==Mn?Fe!==null?fe?t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,he,0,0,0,Se.width,Se.height,re.depth,Fe,Se.data,0,0):t.compressedTexImage3D(r.TEXTURE_2D_ARRAY,he,Ae,Se.width,Se.height,re.depth,0,Se.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):fe?t.texSubImage3D(r.TEXTURE_2D_ARRAY,he,0,0,0,Se.width,Se.height,re.depth,Fe,De,Se.data):t.texImage3D(r.TEXTURE_2D_ARRAY,he,Ae,Se.width,Se.height,re.depth,0,Fe,De,Se.data)}else{fe&&Ie&&t.texStorage2D(r.TEXTURE_2D,Ee,Ae,U[0].width,U[0].height);for(let he=0,V=U.length;he<V;he++)Se=U[he],C.format!==Mn?Fe!==null?fe?t.compressedTexSubImage2D(r.TEXTURE_2D,he,0,0,Se.width,Se.height,Fe,Se.data):t.compressedTexImage2D(r.TEXTURE_2D,he,Ae,Se.width,Se.height,0,Se.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):fe?t.texSubImage2D(r.TEXTURE_2D,he,0,0,Se.width,Se.height,Fe,De,Se.data):t.texImage2D(r.TEXTURE_2D,he,Ae,Se.width,Se.height,0,Fe,De,Se.data)}else if(C.isDataArrayTexture)fe?(Ie&&t.texStorage3D(r.TEXTURE_2D_ARRAY,Ee,Ae,re.width,re.height,re.depth),t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,re.width,re.height,re.depth,Fe,De,re.data)):t.texImage3D(r.TEXTURE_2D_ARRAY,0,Ae,re.width,re.height,re.depth,0,Fe,De,re.data);else if(C.isData3DTexture)fe?(Ie&&t.texStorage3D(r.TEXTURE_3D,Ee,Ae,re.width,re.height,re.depth),t.texSubImage3D(r.TEXTURE_3D,0,0,0,0,re.width,re.height,re.depth,Fe,De,re.data)):t.texImage3D(r.TEXTURE_3D,0,Ae,re.width,re.height,re.depth,0,Fe,De,re.data);else if(C.isFramebufferTexture){if(Ie)if(fe)t.texStorage2D(r.TEXTURE_2D,Ee,Ae,re.width,re.height);else{let he=re.width,V=re.height;for(let me=0;me<Ee;me++)t.texImage2D(r.TEXTURE_2D,me,Ae,he,V,0,Fe,De,null),he>>=1,V>>=1}}else if(U.length>0&&ke){fe&&Ie&&t.texStorage2D(r.TEXTURE_2D,Ee,Ae,U[0].width,U[0].height);for(let he=0,V=U.length;he<V;he++)Se=U[he],fe?t.texSubImage2D(r.TEXTURE_2D,he,0,0,Fe,De,Se):t.texImage2D(r.TEXTURE_2D,he,Ae,Fe,De,Se);C.generateMipmaps=!1}else fe?(Ie&&t.texStorage2D(r.TEXTURE_2D,Ee,Ae,re.width,re.height),t.texSubImage2D(r.TEXTURE_2D,0,0,0,Fe,De,re)):t.texImage2D(r.TEXTURE_2D,0,Ae,Fe,De,re);b(C,ke)&&x(de),E.__version=ue.version,C.onUpdate&&C.onUpdate(C)}D.__version=C.version}function ve(D,C,K){if(C.image.length!==6)return;let de=X(D,C),le=C.source;t.bindTexture(r.TEXTURE_CUBE_MAP,D.__webglTexture,r.TEXTURE0+K);let ue=n.get(le);if(le.version!==ue.__version||de===!0){t.activeTexture(r.TEXTURE0+K);let E=ot.getPrimaries(ot.workingColorSpace),G=C.colorSpace===Wn?null:ot.getPrimaries(C.colorSpace),se=C.colorSpace===Wn||E===G?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,C.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,C.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,se);let ae=C.isCompressedTexture||C.image[0].isCompressedTexture,be=C.image[0]&&C.image[0].isDataTexture,re=[];for(let he=0;he<6;he++)!ae&&!be?re[he]=v(C.image[he],!1,!0,i.maxCubemapSize):re[he]=be?C.image[he].image:C.image[he],re[he]=Ne(C,re[he]);let ke=re[0],Fe=g(ke)||o,De=s.convert(C.format,C.colorSpace),Ae=s.convert(C.type),Se=y(C.internalFormat,De,Ae,C.colorSpace),U=o&&C.isVideoTexture!==!0,fe=ue.__version===void 0||de===!0,Ie=w(C,ke,Fe);O(r.TEXTURE_CUBE_MAP,C,Fe);let Ee;if(ae){U&&fe&&t.texStorage2D(r.TEXTURE_CUBE_MAP,Ie,Se,ke.width,ke.height);for(let he=0;he<6;he++){Ee=re[he].mipmaps;for(let V=0;V<Ee.length;V++){let me=Ee[V];C.format!==Mn?De!==null?U?t.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+he,V,0,0,me.width,me.height,De,me.data):t.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+he,V,Se,me.width,me.height,0,me.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):U?t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+he,V,0,0,me.width,me.height,De,Ae,me.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+he,V,Se,me.width,me.height,0,De,Ae,me.data)}}}else{Ee=C.mipmaps,U&&fe&&(Ee.length>0&&Ie++,t.texStorage2D(r.TEXTURE_CUBE_MAP,Ie,Se,re[0].width,re[0].height));for(let he=0;he<6;he++)if(be){U?t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,0,0,re[he].width,re[he].height,De,Ae,re[he].data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,Se,re[he].width,re[he].height,0,De,Ae,re[he].data);for(let V=0;V<Ee.length;V++){let _e=Ee[V].image[he].image;U?t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+he,V+1,0,0,_e.width,_e.height,De,Ae,_e.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+he,V+1,Se,_e.width,_e.height,0,De,Ae,_e.data)}}else{U?t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,0,0,De,Ae,re[he]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,Se,De,Ae,re[he]);for(let V=0;V<Ee.length;V++){let me=Ee[V];U?t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+he,V+1,0,0,De,Ae,me.image[he]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+he,V+1,Se,De,Ae,me.image[he])}}}b(C,Fe)&&x(r.TEXTURE_CUBE_MAP),ue.__version=le.version,C.onUpdate&&C.onUpdate(C)}D.__version=C.version}function ge(D,C,K,de,le,ue){let E=s.convert(K.format,K.colorSpace),G=s.convert(K.type),se=y(K.internalFormat,E,G,K.colorSpace);if(!n.get(C).__hasExternalTextures){let be=Math.max(1,C.width>>ue),re=Math.max(1,C.height>>ue);le===r.TEXTURE_3D||le===r.TEXTURE_2D_ARRAY?t.texImage3D(le,ue,se,be,re,C.depth,0,E,G,null):t.texImage2D(le,ue,se,be,re,0,E,G,null)}t.bindFramebuffer(r.FRAMEBUFFER,D),pe(C)?l.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,de,le,n.get(K).__webglTexture,0,ze(C)):(le===r.TEXTURE_2D||le>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&le<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,de,le,n.get(K).__webglTexture,ue),t.bindFramebuffer(r.FRAMEBUFFER,null)}function Pe(D,C,K){if(r.bindRenderbuffer(r.RENDERBUFFER,D),C.depthBuffer&&!C.stencilBuffer){let de=o===!0?r.DEPTH_COMPONENT24:r.DEPTH_COMPONENT16;if(K||pe(C)){let le=C.depthTexture;le&&le.isDepthTexture&&(le.type===On?de=r.DEPTH_COMPONENT32F:le.type===$i&&(de=r.DEPTH_COMPONENT24));let ue=ze(C);pe(C)?l.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,ue,de,C.width,C.height):r.renderbufferStorageMultisample(r.RENDERBUFFER,ue,de,C.width,C.height)}else r.renderbufferStorage(r.RENDERBUFFER,de,C.width,C.height);r.framebufferRenderbuffer(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.RENDERBUFFER,D)}else if(C.depthBuffer&&C.stencilBuffer){let de=ze(C);K&&pe(C)===!1?r.renderbufferStorageMultisample(r.RENDERBUFFER,de,r.DEPTH24_STENCIL8,C.width,C.height):pe(C)?l.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,de,r.DEPTH24_STENCIL8,C.width,C.height):r.renderbufferStorage(r.RENDERBUFFER,r.DEPTH_STENCIL,C.width,C.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.RENDERBUFFER,D)}else{let de=C.isWebGLMultipleRenderTargets===!0?C.texture:[C.texture];for(let le=0;le<de.length;le++){let ue=de[le],E=s.convert(ue.format,ue.colorSpace),G=s.convert(ue.type),se=y(ue.internalFormat,E,G,ue.colorSpace),ae=ze(C);K&&pe(C)===!1?r.renderbufferStorageMultisample(r.RENDERBUFFER,ae,se,C.width,C.height):pe(C)?l.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,ae,se,C.width,C.height):r.renderbufferStorage(r.RENDERBUFFER,se,C.width,C.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function ye(D,C){if(C&&C.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(r.FRAMEBUFFER,D),!(C.depthTexture&&C.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(C.depthTexture).__webglTexture||C.depthTexture.image.width!==C.width||C.depthTexture.image.height!==C.height)&&(C.depthTexture.image.width=C.width,C.depthTexture.image.height=C.height,C.depthTexture.needsUpdate=!0),H(C.depthTexture,0);let de=n.get(C.depthTexture).__webglTexture,le=ze(C);if(C.depthTexture.format===Os)pe(C)?l.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,de,0,le):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,de,0);else if(C.depthTexture.format===is)pe(C)?l.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,de,0,le):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,de,0);else throw new Error("Unknown depthTexture format")}function Ce(D){let C=n.get(D),K=D.isWebGLCubeRenderTarget===!0;if(D.depthTexture&&!C.__autoAllocateDepthBuffer){if(K)throw new Error("target.depthTexture not supported in Cube render targets");ye(C.__webglFramebuffer,D)}else if(K){C.__webglDepthbuffer=[];for(let de=0;de<6;de++)t.bindFramebuffer(r.FRAMEBUFFER,C.__webglFramebuffer[de]),C.__webglDepthbuffer[de]=r.createRenderbuffer(),Pe(C.__webglDepthbuffer[de],D,!1)}else t.bindFramebuffer(r.FRAMEBUFFER,C.__webglFramebuffer),C.__webglDepthbuffer=r.createRenderbuffer(),Pe(C.__webglDepthbuffer,D,!1);t.bindFramebuffer(r.FRAMEBUFFER,null)}function je(D,C,K){let de=n.get(D);C!==void 0&&ge(de.__webglFramebuffer,D,D.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),K!==void 0&&Ce(D)}function $(D){let C=D.texture,K=n.get(D),de=n.get(C);D.addEventListener("dispose",N),D.isWebGLMultipleRenderTargets!==!0&&(de.__webglTexture===void 0&&(de.__webglTexture=r.createTexture()),de.__version=C.version,a.memory.textures++);let le=D.isWebGLCubeRenderTarget===!0,ue=D.isWebGLMultipleRenderTargets===!0,E=g(D)||o;if(le){K.__webglFramebuffer=[];for(let G=0;G<6;G++)if(o&&C.mipmaps&&C.mipmaps.length>0){K.__webglFramebuffer[G]=[];for(let se=0;se<C.mipmaps.length;se++)K.__webglFramebuffer[G][se]=r.createFramebuffer()}else K.__webglFramebuffer[G]=r.createFramebuffer()}else{if(o&&C.mipmaps&&C.mipmaps.length>0){K.__webglFramebuffer=[];for(let G=0;G<C.mipmaps.length;G++)K.__webglFramebuffer[G]=r.createFramebuffer()}else K.__webglFramebuffer=r.createFramebuffer();if(ue)if(i.drawBuffers){let G=D.texture;for(let se=0,ae=G.length;se<ae;se++){let be=n.get(G[se]);be.__webglTexture===void 0&&(be.__webglTexture=r.createTexture(),a.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(o&&D.samples>0&&pe(D)===!1){let G=ue?C:[C];K.__webglMultisampledFramebuffer=r.createFramebuffer(),K.__webglColorRenderbuffer=[],t.bindFramebuffer(r.FRAMEBUFFER,K.__webglMultisampledFramebuffer);for(let se=0;se<G.length;se++){let ae=G[se];K.__webglColorRenderbuffer[se]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,K.__webglColorRenderbuffer[se]);let be=s.convert(ae.format,ae.colorSpace),re=s.convert(ae.type),ke=y(ae.internalFormat,be,re,ae.colorSpace,D.isXRRenderTarget===!0),Fe=ze(D);r.renderbufferStorageMultisample(r.RENDERBUFFER,Fe,ke,D.width,D.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+se,r.RENDERBUFFER,K.__webglColorRenderbuffer[se])}r.bindRenderbuffer(r.RENDERBUFFER,null),D.depthBuffer&&(K.__webglDepthRenderbuffer=r.createRenderbuffer(),Pe(K.__webglDepthRenderbuffer,D,!0)),t.bindFramebuffer(r.FRAMEBUFFER,null)}}if(le){t.bindTexture(r.TEXTURE_CUBE_MAP,de.__webglTexture),O(r.TEXTURE_CUBE_MAP,C,E);for(let G=0;G<6;G++)if(o&&C.mipmaps&&C.mipmaps.length>0)for(let se=0;se<C.mipmaps.length;se++)ge(K.__webglFramebuffer[G][se],D,C,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+G,se);else ge(K.__webglFramebuffer[G],D,C,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+G,0);b(C,E)&&x(r.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ue){let G=D.texture;for(let se=0,ae=G.length;se<ae;se++){let be=G[se],re=n.get(be);t.bindTexture(r.TEXTURE_2D,re.__webglTexture),O(r.TEXTURE_2D,be,E),ge(K.__webglFramebuffer,D,be,r.COLOR_ATTACHMENT0+se,r.TEXTURE_2D,0),b(be,E)&&x(r.TEXTURE_2D)}t.unbindTexture()}else{let G=r.TEXTURE_2D;if((D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(o?G=D.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),t.bindTexture(G,de.__webglTexture),O(G,C,E),o&&C.mipmaps&&C.mipmaps.length>0)for(let se=0;se<C.mipmaps.length;se++)ge(K.__webglFramebuffer[se],D,C,r.COLOR_ATTACHMENT0,G,se);else ge(K.__webglFramebuffer,D,C,r.COLOR_ATTACHMENT0,G,0);b(C,E)&&x(G),t.unbindTexture()}D.depthBuffer&&Ce(D)}function at(D){let C=g(D)||o,K=D.isWebGLMultipleRenderTargets===!0?D.texture:[D.texture];for(let de=0,le=K.length;de<le;de++){let ue=K[de];if(b(ue,C)){let E=D.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:r.TEXTURE_2D,G=n.get(ue).__webglTexture;t.bindTexture(E,G),x(E),t.unbindTexture()}}}function Ue(D){if(o&&D.samples>0&&pe(D)===!1){let C=D.isWebGLMultipleRenderTargets?D.texture:[D.texture],K=D.width,de=D.height,le=r.COLOR_BUFFER_BIT,ue=[],E=D.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,G=n.get(D),se=D.isWebGLMultipleRenderTargets===!0;if(se)for(let ae=0;ae<C.length;ae++)t.bindFramebuffer(r.FRAMEBUFFER,G.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+ae,r.RENDERBUFFER,null),t.bindFramebuffer(r.FRAMEBUFFER,G.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+ae,r.TEXTURE_2D,null,0);t.bindFramebuffer(r.READ_FRAMEBUFFER,G.__webglMultisampledFramebuffer),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,G.__webglFramebuffer);for(let ae=0;ae<C.length;ae++){ue.push(r.COLOR_ATTACHMENT0+ae),D.depthBuffer&&ue.push(E);let be=G.__ignoreDepthValues!==void 0?G.__ignoreDepthValues:!1;if(be===!1&&(D.depthBuffer&&(le|=r.DEPTH_BUFFER_BIT),D.stencilBuffer&&(le|=r.STENCIL_BUFFER_BIT)),se&&r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,G.__webglColorRenderbuffer[ae]),be===!0&&(r.invalidateFramebuffer(r.READ_FRAMEBUFFER,[E]),r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[E])),se){let re=n.get(C[ae]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,re,0)}r.blitFramebuffer(0,0,K,de,0,0,K,de,le,r.NEAREST),c&&r.invalidateFramebuffer(r.READ_FRAMEBUFFER,ue)}if(t.bindFramebuffer(r.READ_FRAMEBUFFER,null),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),se)for(let ae=0;ae<C.length;ae++){t.bindFramebuffer(r.FRAMEBUFFER,G.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+ae,r.RENDERBUFFER,G.__webglColorRenderbuffer[ae]);let be=n.get(C[ae]).__webglTexture;t.bindFramebuffer(r.FRAMEBUFFER,G.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+ae,r.TEXTURE_2D,be,0)}t.bindFramebuffer(r.DRAW_FRAMEBUFFER,G.__webglMultisampledFramebuffer)}}function ze(D){return Math.min(i.maxSamples,D.samples)}function pe(D){let C=n.get(D);return o&&D.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&C.__useRenderToTexture!==!1}function ut(D){let C=a.render.frame;h.get(D)!==C&&(h.set(D,C),D.update())}function Ne(D,C){let K=D.colorSpace,de=D.format,le=D.type;return D.isCompressedTexture===!0||D.isVideoTexture===!0||D.format===Lh||K!==Dt&&K!==Wn&&(ot.getTransfer(K)===gt?o===!1?e.has("EXT_sRGB")===!0&&de===Mn?(D.format=Lh,D.minFilter=Mt,D.generateMipmaps=!1):C=ll.sRGBToLinear(C):(de!==Mn||le!==di)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",K)),C}this.allocateTextureUnit=L,this.resetTextureUnits=W,this.setTexture2D=H,this.setTexture2DArray=j,this.setTexture3D=Q,this.setTextureCube=q,this.rebindTextures=je,this.setupRenderTarget=$,this.updateRenderTargetMipmap=at,this.updateMultisampleRenderTarget=Ue,this.setupDepthRenderbuffer=Ce,this.setupFrameBufferTexture=ge,this.useMultisampledRTT=pe}function i1(r,e,t){let n=t.isWebGL2;function i(s,a=Wn){let o,l=ot.getTransfer(a);if(s===di)return r.UNSIGNED_BYTE;if(s===$p)return r.UNSIGNED_SHORT_4_4_4_4;if(s===em)return r.UNSIGNED_SHORT_5_5_5_1;if(s===Lg)return r.BYTE;if(s===Ig)return r.SHORT;if(s===wu)return r.UNSIGNED_SHORT;if(s===Qp)return r.INT;if(s===$i)return r.UNSIGNED_INT;if(s===On)return r.FLOAT;if(s===Rt)return n?r.HALF_FLOAT:(o=e.get("OES_texture_half_float"),o!==null?o.HALF_FLOAT_OES:null);if(s===Dg)return r.ALPHA;if(s===Mn)return r.RGBA;if(s===Ng)return r.LUMINANCE;if(s===Og)return r.LUMINANCE_ALPHA;if(s===Os)return r.DEPTH_COMPONENT;if(s===is)return r.DEPTH_STENCIL;if(s===Lh)return o=e.get("EXT_sRGB"),o!==null?o.SRGB_ALPHA_EXT:null;if(s===Ug)return r.RED;if(s===tm)return r.RED_INTEGER;if(s===kg)return r.RG;if(s===nm)return r.RG_INTEGER;if(s===im)return r.RGBA_INTEGER;if(s===Wc||s===Xc||s===jc||s===qc)if(l===gt)if(o=e.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(s===Wc)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(s===Xc)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(s===jc)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(s===qc)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=e.get("WEBGL_compressed_texture_s3tc"),o!==null){if(s===Wc)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(s===Xc)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(s===jc)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(s===qc)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(s===pf||s===mf||s===gf||s===bf)if(o=e.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(s===pf)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(s===mf)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(s===gf)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(s===bf)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(s===sm)return o=e.get("WEBGL_compressed_texture_etc1"),o!==null?o.COMPRESSED_RGB_ETC1_WEBGL:null;if(s===xf||s===vf)if(o=e.get("WEBGL_compressed_texture_etc"),o!==null){if(s===xf)return l===gt?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(s===vf)return l===gt?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(s===yf||s===_f||s===Mf||s===wf||s===Sf||s===Ef||s===Tf||s===Af||s===Rf||s===Cf||s===Pf||s===Lf||s===If||s===Df)if(o=e.get("WEBGL_compressed_texture_astc"),o!==null){if(s===yf)return l===gt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(s===_f)return l===gt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(s===Mf)return l===gt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(s===wf)return l===gt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(s===Sf)return l===gt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(s===Ef)return l===gt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(s===Tf)return l===gt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(s===Af)return l===gt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(s===Rf)return l===gt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(s===Cf)return l===gt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(s===Pf)return l===gt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(s===Lf)return l===gt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(s===If)return l===gt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(s===Df)return l===gt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(s===Yc||s===Nf||s===Of)if(o=e.get("EXT_texture_compression_bptc"),o!==null){if(s===Yc)return l===gt?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(s===Nf)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(s===Of)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(s===Fg||s===Uf||s===kf||s===Ff)if(o=e.get("EXT_texture_compression_rgtc"),o!==null){if(s===Yc)return o.COMPRESSED_RED_RGTC1_EXT;if(s===Uf)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(s===kf)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(s===Ff)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return s===Ni?n?r.UNSIGNED_INT_24_8:(o=e.get("WEBGL_depth_texture"),o!==null?o.UNSIGNED_INT_24_8_WEBGL:null):r[s]!==void 0?r[s]:null}return{convert:i}}var Xh=class extends Wt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},Ye=class extends Nt{constructor(){super(),this.isGroup=!0,this.type="Group"}},s1={type:"move"},ma=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ye,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ye,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new A,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new A),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ye,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new A,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new A),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,s=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let v of e.hand.values()){let g=t.getJointPose(v,n),p=this._getHandJoint(c,v);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,m=.005;c.inputState.pinching&&d>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&s!==null&&(i=s),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(s1)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Ye;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},jh=class extends ii{constructor(e,t){super();let n=this,i=null,s=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,m=null,v=t.getContextAttributes(),g=null,p=null,b=[],x=[],y=new oe,w=null,S=new Wt;S.layers.enable(1),S.viewport=new dt;let T=new Wt;T.layers.enable(2),T.viewport=new dt;let N=[S,T],_=new Xh;_.layers.enable(1),_.layers.enable(2);let M=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(O){let X=b[O];return X===void 0&&(X=new ma,b[O]=X),X.getTargetRaySpace()},this.getControllerGrip=function(O){let X=b[O];return X===void 0&&(X=new ma,b[O]=X),X.getGripSpace()},this.getHand=function(O){let X=b[O];return X===void 0&&(X=new ma,b[O]=X),X.getHandSpace()};function P(O){let X=x.indexOf(O.inputSource);if(X===-1)return;let ne=b[X];ne!==void 0&&(ne.update(O.inputSource,O.frame,c||a),ne.dispatchEvent({type:O.type,data:O.inputSource}))}function W(){i.removeEventListener("select",P),i.removeEventListener("selectstart",P),i.removeEventListener("selectend",P),i.removeEventListener("squeeze",P),i.removeEventListener("squeezestart",P),i.removeEventListener("squeezeend",P),i.removeEventListener("end",W),i.removeEventListener("inputsourceschange",L);for(let O=0;O<b.length;O++){let X=x[O];X!==null&&(x[O]=null,b[O].disconnect(X))}M=null,k=null,e.setRenderTarget(g),f=null,d=null,u=null,i=null,p=null,Y.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(y.width,y.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(O){s=O,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(O){o=O,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(O){c=O},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function(O){if(i=O,i!==null){if(g=e.getRenderTarget(),i.addEventListener("select",P),i.addEventListener("selectstart",P),i.addEventListener("selectend",P),i.addEventListener("squeeze",P),i.addEventListener("squeezestart",P),i.addEventListener("squeezeend",P),i.addEventListener("end",W),i.addEventListener("inputsourceschange",L),v.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(y),i.renderState.layers===void 0||e.capabilities.isWebGL2===!1){let X={antialias:i.renderState.layers===void 0?v.antialias:!0,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(i,t,X),i.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),p=new Et(f.framebufferWidth,f.framebufferHeight,{format:Mn,type:di,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil})}else{let X=null,ne=null,ve=null;v.depth&&(ve=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,X=v.stencil?is:Os,ne=v.stencil?Ni:$i);let ge={colorFormat:t.RGBA8,depthFormat:ve,scaleFactor:s};u=new XRWebGLBinding(i,t),d=u.createProjectionLayer(ge),i.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),p=new Et(d.textureWidth,d.textureHeight,{format:Mn,type:di,depthTexture:new Ar(d.textureWidth,d.textureHeight,ne,void 0,void 0,void 0,void 0,void 0,void 0,X),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0});let Pe=e.properties.get(p);Pe.__ignoreDepthValues=d.ignoreDepthValues}p.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),Y.setContext(i),Y.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode};function L(O){for(let X=0;X<O.removed.length;X++){let ne=O.removed[X],ve=x.indexOf(ne);ve>=0&&(x[ve]=null,b[ve].disconnect(ne))}for(let X=0;X<O.added.length;X++){let ne=O.added[X],ve=x.indexOf(ne);if(ve===-1){for(let Pe=0;Pe<b.length;Pe++)if(Pe>=x.length){x.push(ne),ve=Pe;break}else if(x[Pe]===null){x[Pe]=ne,ve=Pe;break}if(ve===-1)break}let ge=b[ve];ge&&ge.connect(ne)}}let B=new A,H=new A;function j(O,X,ne){B.setFromMatrixPosition(X.matrixWorld),H.setFromMatrixPosition(ne.matrixWorld);let ve=B.distanceTo(H),ge=X.projectionMatrix.elements,Pe=ne.projectionMatrix.elements,ye=ge[14]/(ge[10]-1),Ce=ge[14]/(ge[10]+1),je=(ge[9]+1)/ge[5],$=(ge[9]-1)/ge[5],at=(ge[8]-1)/ge[0],Ue=(Pe[8]+1)/Pe[0],ze=ye*at,pe=ye*Ue,ut=ve/(-at+Ue),Ne=ut*-at;X.matrixWorld.decompose(O.position,O.quaternion,O.scale),O.translateX(Ne),O.translateZ(ut),O.matrixWorld.compose(O.position,O.quaternion,O.scale),O.matrixWorldInverse.copy(O.matrixWorld).invert();let D=ye+ut,C=Ce+ut,K=ze-Ne,de=pe+(ve-Ne),le=je*Ce/C*D,ue=$*Ce/C*D;O.projectionMatrix.makePerspective(K,de,le,ue,D,C),O.projectionMatrixInverse.copy(O.projectionMatrix).invert()}function Q(O,X){X===null?O.matrixWorld.copy(O.matrix):O.matrixWorld.multiplyMatrices(X.matrixWorld,O.matrix),O.matrixWorldInverse.copy(O.matrixWorld).invert()}this.updateCamera=function(O){if(i===null)return;_.near=T.near=S.near=O.near,_.far=T.far=S.far=O.far,(M!==_.near||k!==_.far)&&(i.updateRenderState({depthNear:_.near,depthFar:_.far}),M=_.near,k=_.far);let X=O.parent,ne=_.cameras;Q(_,X);for(let ve=0;ve<ne.length;ve++)Q(ne[ve],X);ne.length===2?j(_,S,T):_.projectionMatrix.copy(S.projectionMatrix),q(O,_,X)};function q(O,X,ne){ne===null?O.matrix.copy(X.matrixWorld):(O.matrix.copy(ne.matrixWorld),O.matrix.invert(),O.matrix.multiply(X.matrixWorld)),O.matrix.decompose(O.position,O.quaternion,O.scale),O.updateMatrixWorld(!0),O.projectionMatrix.copy(X.projectionMatrix),O.projectionMatrixInverse.copy(X.projectionMatrixInverse),O.isPerspectiveCamera&&(O.fov=Sr*2*Math.atan(1/O.projectionMatrix.elements[5]),O.zoom=1)}this.getCamera=function(){return _},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(O){l=O,d!==null&&(d.fixedFoveation=O),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=O)};let R=null;function F(O,X){if(h=X.getViewerPose(c||a),m=X,h!==null){let ne=h.views;f!==null&&(e.setRenderTargetFramebuffer(p,f.framebuffer),e.setRenderTarget(p));let ve=!1;ne.length!==_.cameras.length&&(_.cameras.length=0,ve=!0);for(let ge=0;ge<ne.length;ge++){let Pe=ne[ge],ye=null;if(f!==null)ye=f.getViewport(Pe);else{let je=u.getViewSubImage(d,Pe);ye=je.viewport,ge===0&&(e.setRenderTargetTextures(p,je.colorTexture,d.ignoreDepthValues?void 0:je.depthStencilTexture),e.setRenderTarget(p))}let Ce=N[ge];Ce===void 0&&(Ce=new Wt,Ce.layers.enable(ge),Ce.viewport=new dt,N[ge]=Ce),Ce.matrix.fromArray(Pe.transform.matrix),Ce.matrix.decompose(Ce.position,Ce.quaternion,Ce.scale),Ce.projectionMatrix.fromArray(Pe.projectionMatrix),Ce.projectionMatrixInverse.copy(Ce.projectionMatrix).invert(),Ce.viewport.set(ye.x,ye.y,ye.width,ye.height),ge===0&&(_.matrix.copy(Ce.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale)),ve===!0&&_.cameras.push(Ce)}}for(let ne=0;ne<b.length;ne++){let ve=x[ne],ge=b[ne];ve!==null&&ge!==void 0&&ge.update(ve,X,c||a)}R&&R(O,X),X.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:X}),m=null}let Y=new um;Y.setAnimationLoop(F),this.setAnimationLoop=function(O){R=O},this.dispose=function(){}}};function r1(r,e){function t(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,hm(r)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function i(g,p,b,x,y){p.isMeshBasicMaterial||p.isMeshLambertMaterial?s(g,p):p.isMeshToonMaterial?(s(g,p),u(g,p)):p.isMeshPhongMaterial?(s(g,p),h(g,p)):p.isMeshStandardMaterial?(s(g,p),d(g,p),p.isMeshPhysicalMaterial&&f(g,p,y)):p.isMeshMatcapMaterial?(s(g,p),m(g,p)):p.isMeshDepthMaterial?s(g,p):p.isMeshDistanceMaterial?(s(g,p),v(g,p)):p.isMeshNormalMaterial?s(g,p):p.isLineBasicMaterial?(a(g,p),p.isLineDashedMaterial&&o(g,p)):p.isPointsMaterial?l(g,p,b,x):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,t(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===pn&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,t(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===pn&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,t(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,t(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let b=e.get(p).envMap;if(b&&(g.envMap.value=b,g.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap){g.lightMap.value=p.lightMap;let x=r._useLegacyLights===!0?Math.PI:1;g.lightMapIntensity.value=p.lightMapIntensity*x,t(p.lightMap,g.lightMapTransform)}p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,g.aoMapTransform))}function a(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform))}function o(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,b,x){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*b,g.scale.value=x*.5,p.map&&(g.map.value=p.map,t(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function d(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,g.roughnessMapTransform)),e.get(p).envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function f(g,p,b){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===pn&&g.clearcoatNormalScale.value.negate())),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=b.texture,g.transmissionSamplerSize.value.set(b.width,b.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function v(g,p){let b=e.get(p).light;g.referencePosition.value.setFromMatrixPosition(b.matrixWorld),g.nearDistance.value=b.shadow.camera.near,g.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function a1(r,e,t,n){let i={},s={},a=[],o=t.isWebGL2?r.getParameter(r.MAX_UNIFORM_BUFFER_BINDINGS):0;function l(b,x){let y=x.program;n.uniformBlockBinding(b,y)}function c(b,x){let y=i[b.id];y===void 0&&(m(b),y=h(b),i[b.id]=y,b.addEventListener("dispose",g));let w=x.program;n.updateUBOMapping(b,w);let S=e.render.frame;s[b.id]!==S&&(d(b),s[b.id]=S)}function h(b){let x=u();b.__bindingPointIndex=x;let y=r.createBuffer(),w=b.__size,S=b.usage;return r.bindBuffer(r.UNIFORM_BUFFER,y),r.bufferData(r.UNIFORM_BUFFER,w,S),r.bindBuffer(r.UNIFORM_BUFFER,null),r.bindBufferBase(r.UNIFORM_BUFFER,x,y),y}function u(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(b){let x=i[b.id],y=b.uniforms,w=b.__cache;r.bindBuffer(r.UNIFORM_BUFFER,x);for(let S=0,T=y.length;S<T;S++){let N=Array.isArray(y[S])?y[S]:[y[S]];for(let _=0,M=N.length;_<M;_++){let k=N[_];if(f(k,S,_,w)===!0){let P=k.__offset,W=Array.isArray(k.value)?k.value:[k.value],L=0;for(let B=0;B<W.length;B++){let H=W[B],j=v(H);typeof H=="number"||typeof H=="boolean"?(k.__data[0]=H,r.bufferSubData(r.UNIFORM_BUFFER,P+L,k.__data)):H.isMatrix3?(k.__data[0]=H.elements[0],k.__data[1]=H.elements[1],k.__data[2]=H.elements[2],k.__data[3]=0,k.__data[4]=H.elements[3],k.__data[5]=H.elements[4],k.__data[6]=H.elements[5],k.__data[7]=0,k.__data[8]=H.elements[6],k.__data[9]=H.elements[7],k.__data[10]=H.elements[8],k.__data[11]=0):(H.toArray(k.__data,L),L+=j.storage/Float32Array.BYTES_PER_ELEMENT)}r.bufferSubData(r.UNIFORM_BUFFER,P,k.__data)}}}r.bindBuffer(r.UNIFORM_BUFFER,null)}function f(b,x,y,w){let S=b.value,T=x+"_"+y;if(w[T]===void 0)return typeof S=="number"||typeof S=="boolean"?w[T]=S:w[T]=S.clone(),!0;{let N=w[T];if(typeof S=="number"||typeof S=="boolean"){if(N!==S)return w[T]=S,!0}else if(N.equals(S)===!1)return N.copy(S),!0}return!1}function m(b){let x=b.uniforms,y=0,w=16;for(let T=0,N=x.length;T<N;T++){let _=Array.isArray(x[T])?x[T]:[x[T]];for(let M=0,k=_.length;M<k;M++){let P=_[M],W=Array.isArray(P.value)?P.value:[P.value];for(let L=0,B=W.length;L<B;L++){let H=W[L],j=v(H),Q=y%w;Q!==0&&w-Q<j.boundary&&(y+=w-Q),P.__data=new Float32Array(j.storage/Float32Array.BYTES_PER_ELEMENT),P.__offset=y,y+=j.storage}}}let S=y%w;return S>0&&(y+=w-S),b.__size=y,b.__cache={},this}function v(b){let x={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(x.boundary=4,x.storage=4):b.isVector2?(x.boundary=8,x.storage=8):b.isVector3||b.isColor?(x.boundary=16,x.storage=12):b.isVector4?(x.boundary=16,x.storage=16):b.isMatrix3?(x.boundary=48,x.storage=48):b.isMatrix4?(x.boundary=64,x.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),x}function g(b){let x=b.target;x.removeEventListener("dispose",g);let y=a.indexOf(x.__bindingPointIndex);a.splice(y,1),r.deleteBuffer(i[x.id]),delete i[x.id],delete s[x.id]}function p(){for(let b in i)r.deleteBuffer(i[b]);a=[],i={},s={}}return{bind:l,update:c,dispose:p}}var Sa=class{constructor(e={}){let{canvas:t=fb(),context:n=null,depth:i=!0,stencil:s=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1}=e;this.isWebGLRenderer=!0;let d;n!==null?d=n.getContextAttributes().alpha:d=a;let f=new Uint32Array(4),m=new Int32Array(4),v=null,g=null,p=[],b=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Je,this._useLegacyLights=!1,this.toneMapping=ns,this.toneMappingExposure=1;let x=this,y=!1,w=0,S=0,T=null,N=-1,_=null,M=new dt,k=new dt,P=null,W=new we(0),L=0,B=t.width,H=t.height,j=1,Q=null,q=null,R=new dt(0,0,B,H),F=new dt(0,0,B,H),Y=!1,O=new wa,X=!1,ne=!1,ve=null,ge=new Me,Pe=new oe,ye=new A,Ce={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function je(){return T===null?j:1}let $=n;function at(I,J){for(let te=0;te<I.length;te++){let ie=I[te],ee=t.getContext(ie,J);if(ee!==null)return ee}return null}try{let I={alpha:!0,depth:i,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${mu}`),t.addEventListener("webglcontextlost",he,!1),t.addEventListener("webglcontextrestored",V,!1),t.addEventListener("webglcontextcreationerror",me,!1),$===null){let J=["webgl2","webgl","experimental-webgl"];if(x.isWebGL1Renderer===!0&&J.shift(),$=at(J,I),$===null)throw at(J)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&$ instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),$.getShaderPrecisionFormat===void 0&&($.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(I){throw console.error("THREE.WebGLRenderer: "+I.message),I}let Ue,ze,pe,ut,Ne,D,C,K,de,le,ue,E,G,se,ae,be,re,ke,Fe,De,Ae,Se,U,fe;function Ie(){Ue=new Ey($),ze=new vy($,Ue,e),Ue.init(ze),Se=new i1($,Ue,ze),pe=new t1($,Ue,ze),ut=new Ry($),Ne=new V_,D=new n1($,Ue,pe,Ne,ze,Se,ut),C=new _y(x),K=new Sy(x),de=new Ub($,ze),U=new by($,Ue,de,ze),le=new Ty($,de,ut,U),ue=new Iy($,le,de,ut),Fe=new Ly($,ze,D),be=new yy(Ne),E=new G_(x,C,K,Ue,ze,U,be),G=new r1(x,Ne),se=new X_,ae=new J_(Ue,ze),ke=new gy(x,C,K,pe,ue,d,l),re=new e1(x,ue,ze),fe=new a1($,ut,ze,pe),De=new xy($,Ue,ut,ze),Ae=new Ay($,Ue,ut,ze),ut.programs=E.programs,x.capabilities=ze,x.extensions=Ue,x.properties=Ne,x.renderLists=se,x.shadowMap=re,x.state=pe,x.info=ut}Ie();let Ee=new jh(x,$);this.xr=Ee,this.getContext=function(){return $},this.getContextAttributes=function(){return $.getContextAttributes()},this.forceContextLoss=function(){let I=Ue.get("WEBGL_lose_context");I&&I.loseContext()},this.forceContextRestore=function(){let I=Ue.get("WEBGL_lose_context");I&&I.restoreContext()},this.getPixelRatio=function(){return j},this.setPixelRatio=function(I){I!==void 0&&(j=I,this.setSize(B,H,!1))},this.getSize=function(I){return I.set(B,H)},this.setSize=function(I,J,te=!0){if(Ee.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}B=I,H=J,t.width=Math.floor(I*j),t.height=Math.floor(J*j),te===!0&&(t.style.width=I+"px",t.style.height=J+"px"),this.setViewport(0,0,I,J)},this.getDrawingBufferSize=function(I){return I.set(B*j,H*j).floor()},this.setDrawingBufferSize=function(I,J,te){B=I,H=J,j=te,t.width=Math.floor(I*te),t.height=Math.floor(J*te),this.setViewport(0,0,I,J)},this.getCurrentViewport=function(I){return I.copy(M)},this.getViewport=function(I){return I.copy(R)},this.setViewport=function(I,J,te,ie){I.isVector4?R.set(I.x,I.y,I.z,I.w):R.set(I,J,te,ie),pe.viewport(M.copy(R).multiplyScalar(j).floor())},this.getScissor=function(I){return I.copy(F)},this.setScissor=function(I,J,te,ie){I.isVector4?F.set(I.x,I.y,I.z,I.w):F.set(I,J,te,ie),pe.scissor(k.copy(F).multiplyScalar(j).floor())},this.getScissorTest=function(){return Y},this.setScissorTest=function(I){pe.setScissorTest(Y=I)},this.setOpaqueSort=function(I){Q=I},this.setTransparentSort=function(I){q=I},this.getClearColor=function(I){return I.copy(ke.getClearColor())},this.setClearColor=function(){ke.setClearColor.apply(ke,arguments)},this.getClearAlpha=function(){return ke.getClearAlpha()},this.setClearAlpha=function(){ke.setClearAlpha.apply(ke,arguments)},this.clear=function(I=!0,J=!0,te=!0){let ie=0;if(I){let ee=!1;if(T!==null){let Re=T.texture.format;ee=Re===im||Re===nm||Re===tm}if(ee){let Re=T.texture.type,Be=Re===di||Re===$i||Re===wu||Re===Ni||Re===$p||Re===em,Ve=ke.getClearColor(),qe=ke.getClearAlpha(),$e=Ve.r,Ke=Ve.g,Ze=Ve.b;Be?(f[0]=$e,f[1]=Ke,f[2]=Ze,f[3]=qe,$.clearBufferuiv($.COLOR,0,f)):(m[0]=$e,m[1]=Ke,m[2]=Ze,m[3]=qe,$.clearBufferiv($.COLOR,0,m))}else ie|=$.COLOR_BUFFER_BIT}J&&(ie|=$.DEPTH_BUFFER_BIT),te&&(ie|=$.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),$.clear(ie)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",he,!1),t.removeEventListener("webglcontextrestored",V,!1),t.removeEventListener("webglcontextcreationerror",me,!1),se.dispose(),ae.dispose(),Ne.dispose(),C.dispose(),K.dispose(),ue.dispose(),U.dispose(),fe.dispose(),E.dispose(),Ee.dispose(),Ee.removeEventListener("sessionstart",Gt),Ee.removeEventListener("sessionend",lt),ve&&(ve.dispose(),ve=null),qt.stop()};function he(I){I.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),y=!0}function V(){console.log("THREE.WebGLRenderer: Context Restored."),y=!1;let I=ut.autoReset,J=re.enabled,te=re.autoUpdate,ie=re.needsUpdate,ee=re.type;Ie(),ut.autoReset=I,re.enabled=J,re.autoUpdate=te,re.needsUpdate=ie,re.type=ee}function me(I){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",I.statusMessage)}function _e(I){let J=I.target;J.removeEventListener("dispose",_e),Ge(J)}function Ge(I){He(I),Ne.remove(I)}function He(I){let J=Ne.get(I).programs;J!==void 0&&(J.forEach(function(te){E.releaseProgram(te)}),I.isShaderMaterial&&E.releaseShaderCache(I))}this.renderBufferDirect=function(I,J,te,ie,ee,Re){J===null&&(J=Ce);let Be=ee.isMesh&&ee.matrixWorld.determinant()<0,Ve=ng(I,J,te,ie,ee);pe.setMaterial(ie,Be);let qe=te.index,$e=1;if(ie.wireframe===!0){if(qe=le.getWireframeAttribute(te),qe===void 0)return;$e=2}let Ke=te.drawRange,Ze=te.attributes.position,Vt=Ke.start*$e,In=(Ke.start+Ke.count)*$e;Re!==null&&(Vt=Math.max(Vt,Re.start*$e),In=Math.min(In,(Re.start+Re.count)*$e)),qe!==null?(Vt=Math.max(Vt,0),In=Math.min(In,qe.count)):Ze!=null&&(Vt=Math.max(Vt,0),In=Math.min(In,Ze.count));let dn=In-Vt;if(dn<0||dn===1/0)return;U.setup(ee,ie,Ve,te,qe);let Si,Lt=De;if(qe!==null&&(Si=de.get(qe),Lt=Ae,Lt.setIndex(Si)),ee.isMesh)ie.wireframe===!0?(pe.setLineWidth(ie.wireframeLinewidth*je()),Lt.setMode($.LINES)):Lt.setMode($.TRIANGLES);else if(ee.isLine){let et=ie.linewidth;et===void 0&&(et=1),pe.setLineWidth(et*je()),ee.isLineSegments?Lt.setMode($.LINES):ee.isLineLoop?Lt.setMode($.LINE_LOOP):Lt.setMode($.LINE_STRIP)}else ee.isPoints?Lt.setMode($.POINTS):ee.isSprite&&Lt.setMode($.TRIANGLES);if(ee.isBatchedMesh)Lt.renderMultiDraw(ee._multiDrawStarts,ee._multiDrawCounts,ee._multiDrawCount);else if(ee.isInstancedMesh)Lt.renderInstances(Vt,dn,ee.count);else if(te.isInstancedBufferGeometry){let et=te._maxInstanceCount!==void 0?te._maxInstanceCount:1/0,zc=Math.min(te.instanceCount,et);Lt.renderInstances(Vt,dn,zc)}else Lt.render(Vt,dn)};function nt(I,J,te){I.transparent===!0&&I.side===wt&&I.forceSinglePass===!1?(I.side=pn,I.needsUpdate=!0,vo(I,J,te),I.side=Pn,I.needsUpdate=!0,vo(I,J,te),I.side=wt):vo(I,J,te)}this.compile=function(I,J,te=null){te===null&&(te=I),g=ae.get(te),g.init(),b.push(g),te.traverseVisible(function(ee){ee.isLight&&ee.layers.test(J.layers)&&(g.pushLight(ee),ee.castShadow&&g.pushShadow(ee))}),I!==te&&I.traverseVisible(function(ee){ee.isLight&&ee.layers.test(J.layers)&&(g.pushLight(ee),ee.castShadow&&g.pushShadow(ee))}),g.setupLights(x._useLegacyLights);let ie=new Set;return I.traverse(function(ee){let Re=ee.material;if(Re)if(Array.isArray(Re))for(let Be=0;Be<Re.length;Be++){let Ve=Re[Be];nt(Ve,te,ee),ie.add(Ve)}else nt(Re,te,ee),ie.add(Re)}),b.pop(),g=null,ie},this.compileAsync=function(I,J,te=null){let ie=this.compile(I,J,te);return new Promise(ee=>{function Re(){if(ie.forEach(function(Be){Ne.get(Be).currentProgram.isReady()&&ie.delete(Be)}),ie.size===0){ee(I);return}setTimeout(Re,10)}Ue.get("KHR_parallel_shader_compile")!==null?Re():setTimeout(Re,10)})};let it=null;function kt(I){it&&it(I)}function Gt(){qt.stop()}function lt(){qt.start()}let qt=new um;qt.setAnimationLoop(kt),typeof self<"u"&&qt.setContext(self),this.setAnimationLoop=function(I){it=I,Ee.setAnimationLoop(I),I===null?qt.stop():qt.start()},Ee.addEventListener("sessionstart",Gt),Ee.addEventListener("sessionend",lt),this.render=function(I,J){if(J!==void 0&&J.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(y===!0)return;I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),J.parent===null&&J.matrixWorldAutoUpdate===!0&&J.updateMatrixWorld(),Ee.enabled===!0&&Ee.isPresenting===!0&&(Ee.cameraAutoUpdate===!0&&Ee.updateCamera(J),J=Ee.getCamera()),I.isScene===!0&&I.onBeforeRender(x,I,J,T),g=ae.get(I,b.length),g.init(),b.push(g),ge.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),O.setFromProjectionMatrix(ge),ne=this.localClippingEnabled,X=be.init(this.clippingPlanes,ne),v=se.get(I,p.length),v.init(),p.push(v),ci(I,J,0,x.sortObjects),v.finish(),x.sortObjects===!0&&v.sort(Q,q),this.info.render.frame++,X===!0&&be.beginShadows();let te=g.state.shadowsArray;if(re.render(te,I,J),X===!0&&be.endShadows(),this.info.autoReset===!0&&this.info.reset(),ke.render(v,I),g.setupLights(x._useLegacyLights),J.isArrayCamera){let ie=J.cameras;for(let ee=0,Re=ie.length;ee<Re;ee++){let Be=ie[ee];tf(v,I,Be,Be.viewport)}}else tf(v,I,J);T!==null&&(D.updateMultisampleRenderTarget(T),D.updateRenderTargetMipmap(T)),I.isScene===!0&&I.onAfterRender(x,I,J),U.resetDefaultState(),N=-1,_=null,b.pop(),b.length>0?g=b[b.length-1]:g=null,p.pop(),p.length>0?v=p[p.length-1]:v=null};function ci(I,J,te,ie){if(I.visible===!1)return;if(I.layers.test(J.layers)){if(I.isGroup)te=I.renderOrder;else if(I.isLOD)I.autoUpdate===!0&&I.update(J);else if(I.isLight)g.pushLight(I),I.castShadow&&g.pushShadow(I);else if(I.isSprite){if(!I.frustumCulled||O.intersectsSprite(I)){ie&&ye.setFromMatrixPosition(I.matrixWorld).applyMatrix4(ge);let Be=ue.update(I),Ve=I.material;Ve.visible&&v.push(I,Be,Ve,te,ye.z,null)}}else if((I.isMesh||I.isLine||I.isPoints)&&(!I.frustumCulled||O.intersectsObject(I))){let Be=ue.update(I),Ve=I.material;if(ie&&(I.boundingSphere!==void 0?(I.boundingSphere===null&&I.computeBoundingSphere(),ye.copy(I.boundingSphere.center)):(Be.boundingSphere===null&&Be.computeBoundingSphere(),ye.copy(Be.boundingSphere.center)),ye.applyMatrix4(I.matrixWorld).applyMatrix4(ge)),Array.isArray(Ve)){let qe=Be.groups;for(let $e=0,Ke=qe.length;$e<Ke;$e++){let Ze=qe[$e],Vt=Ve[Ze.materialIndex];Vt&&Vt.visible&&v.push(I,Be,Vt,te,ye.z,Ze)}}else Ve.visible&&v.push(I,Be,Ve,te,ye.z,null)}}let Re=I.children;for(let Be=0,Ve=Re.length;Be<Ve;Be++)ci(Re[Be],J,te,ie)}function tf(I,J,te,ie){let ee=I.opaque,Re=I.transmissive,Be=I.transparent;g.setupLightsView(te),X===!0&&be.setGlobalState(x.clippingPlanes,te),Re.length>0&&tg(ee,Re,J,te),ie&&pe.viewport(M.copy(ie)),ee.length>0&&xo(ee,J,te),Re.length>0&&xo(Re,J,te),Be.length>0&&xo(Be,J,te),pe.buffers.depth.setTest(!0),pe.buffers.depth.setMask(!0),pe.buffers.color.setMask(!0),pe.setPolygonOffset(!1)}function tg(I,J,te,ie){if((te.isScene===!0?te.overrideMaterial:null)!==null)return;let Re=ze.isWebGL2;ve===null&&(ve=new Et(1,1,{generateMipmaps:!0,type:Ue.has("EXT_color_buffer_half_float")?Rt:di,minFilter:Ui,samples:Re?4:0})),x.getDrawingBufferSize(Pe),Re?ve.setSize(Pe.x,Pe.y):ve.setSize(ol(Pe.x),ol(Pe.y));let Be=x.getRenderTarget();x.setRenderTarget(ve),x.getClearColor(W),L=x.getClearAlpha(),L<1&&x.setClearColor(16777215,.5),x.clear();let Ve=x.toneMapping;x.toneMapping=ns,xo(I,te,ie),D.updateMultisampleRenderTarget(ve),D.updateRenderTargetMipmap(ve);let qe=!1;for(let $e=0,Ke=J.length;$e<Ke;$e++){let Ze=J[$e],Vt=Ze.object,In=Ze.geometry,dn=Ze.material,Si=Ze.group;if(dn.side===wt&&Vt.layers.test(ie.layers)){let Lt=dn.side;dn.side=pn,dn.needsUpdate=!0,nf(Vt,te,ie,In,dn,Si),dn.side=Lt,dn.needsUpdate=!0,qe=!0}}qe===!0&&(D.updateMultisampleRenderTarget(ve),D.updateRenderTargetMipmap(ve)),x.setRenderTarget(Be),x.setClearColor(W,L),x.toneMapping=Ve}function xo(I,J,te){let ie=J.isScene===!0?J.overrideMaterial:null;for(let ee=0,Re=I.length;ee<Re;ee++){let Be=I[ee],Ve=Be.object,qe=Be.geometry,$e=ie===null?Be.material:ie,Ke=Be.group;Ve.layers.test(te.layers)&&nf(Ve,J,te,qe,$e,Ke)}}function nf(I,J,te,ie,ee,Re){I.onBeforeRender(x,J,te,ie,ee,Re),I.modelViewMatrix.multiplyMatrices(te.matrixWorldInverse,I.matrixWorld),I.normalMatrix.getNormalMatrix(I.modelViewMatrix),ee.onBeforeRender(x,J,te,ie,I,Re),ee.transparent===!0&&ee.side===wt&&ee.forceSinglePass===!1?(ee.side=pn,ee.needsUpdate=!0,x.renderBufferDirect(te,J,ie,ee,I,Re),ee.side=Pn,ee.needsUpdate=!0,x.renderBufferDirect(te,J,ie,ee,I,Re),ee.side=wt):x.renderBufferDirect(te,J,ie,ee,I,Re),I.onAfterRender(x,J,te,ie,ee,Re)}function vo(I,J,te){J.isScene!==!0&&(J=Ce);let ie=Ne.get(I),ee=g.state.lights,Re=g.state.shadowsArray,Be=ee.state.version,Ve=E.getParameters(I,ee.state,Re,J,te),qe=E.getProgramCacheKey(Ve),$e=ie.programs;ie.environment=I.isMeshStandardMaterial?J.environment:null,ie.fog=J.fog,ie.envMap=(I.isMeshStandardMaterial?K:C).get(I.envMap||ie.environment),$e===void 0&&(I.addEventListener("dispose",_e),$e=new Map,ie.programs=$e);let Ke=$e.get(qe);if(Ke!==void 0){if(ie.currentProgram===Ke&&ie.lightsStateVersion===Be)return rf(I,Ve),Ke}else Ve.uniforms=E.getUniforms(I),I.onBuild(te,Ve,x),I.onBeforeCompile(Ve,x),Ke=E.acquireProgram(Ve,qe),$e.set(qe,Ke),ie.uniforms=Ve.uniforms;let Ze=ie.uniforms;return(!I.isShaderMaterial&&!I.isRawShaderMaterial||I.clipping===!0)&&(Ze.clippingPlanes=be.uniform),rf(I,Ve),ie.needsLights=sg(I),ie.lightsStateVersion=Be,ie.needsLights&&(Ze.ambientLightColor.value=ee.state.ambient,Ze.lightProbe.value=ee.state.probe,Ze.directionalLights.value=ee.state.directional,Ze.directionalLightShadows.value=ee.state.directionalShadow,Ze.spotLights.value=ee.state.spot,Ze.spotLightShadows.value=ee.state.spotShadow,Ze.rectAreaLights.value=ee.state.rectArea,Ze.ltc_1.value=ee.state.rectAreaLTC1,Ze.ltc_2.value=ee.state.rectAreaLTC2,Ze.pointLights.value=ee.state.point,Ze.pointLightShadows.value=ee.state.pointShadow,Ze.hemisphereLights.value=ee.state.hemi,Ze.directionalShadowMap.value=ee.state.directionalShadowMap,Ze.directionalShadowMatrix.value=ee.state.directionalShadowMatrix,Ze.spotShadowMap.value=ee.state.spotShadowMap,Ze.spotLightMatrix.value=ee.state.spotLightMatrix,Ze.spotLightMap.value=ee.state.spotLightMap,Ze.pointShadowMap.value=ee.state.pointShadowMap,Ze.pointShadowMatrix.value=ee.state.pointShadowMatrix),ie.currentProgram=Ke,ie.uniformsList=null,Ke}function sf(I){if(I.uniformsList===null){let J=I.currentProgram.getUniforms();I.uniformsList=yr.seqWithValue(J.seq,I.uniforms)}return I.uniformsList}function rf(I,J){let te=Ne.get(I);te.outputColorSpace=J.outputColorSpace,te.batching=J.batching,te.instancing=J.instancing,te.instancingColor=J.instancingColor,te.skinning=J.skinning,te.morphTargets=J.morphTargets,te.morphNormals=J.morphNormals,te.morphColors=J.morphColors,te.morphTargetsCount=J.morphTargetsCount,te.numClippingPlanes=J.numClippingPlanes,te.numIntersection=J.numClipIntersection,te.vertexAlphas=J.vertexAlphas,te.vertexTangents=J.vertexTangents,te.toneMapping=J.toneMapping}function ng(I,J,te,ie,ee){J.isScene!==!0&&(J=Ce),D.resetTextureUnits();let Re=J.fog,Be=ie.isMeshStandardMaterial?J.environment:null,Ve=T===null?x.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:Dt,qe=(ie.isMeshStandardMaterial?K:C).get(ie.envMap||Be),$e=ie.vertexColors===!0&&!!te.attributes.color&&te.attributes.color.itemSize===4,Ke=!!te.attributes.tangent&&(!!ie.normalMap||ie.anisotropy>0),Ze=!!te.morphAttributes.position,Vt=!!te.morphAttributes.normal,In=!!te.morphAttributes.color,dn=ns;ie.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(dn=x.toneMapping);let Si=te.morphAttributes.position||te.morphAttributes.normal||te.morphAttributes.color,Lt=Si!==void 0?Si.length:0,et=Ne.get(ie),zc=g.state.lights;if(X===!0&&(ne===!0||I!==_)){let Hn=I===_&&ie.id===N;be.setState(ie,I,Hn)}let Ft=!1;ie.version===et.__version?(et.needsLights&&et.lightsStateVersion!==zc.state.version||et.outputColorSpace!==Ve||ee.isBatchedMesh&&et.batching===!1||!ee.isBatchedMesh&&et.batching===!0||ee.isInstancedMesh&&et.instancing===!1||!ee.isInstancedMesh&&et.instancing===!0||ee.isSkinnedMesh&&et.skinning===!1||!ee.isSkinnedMesh&&et.skinning===!0||ee.isInstancedMesh&&et.instancingColor===!0&&ee.instanceColor===null||ee.isInstancedMesh&&et.instancingColor===!1&&ee.instanceColor!==null||et.envMap!==qe||ie.fog===!0&&et.fog!==Re||et.numClippingPlanes!==void 0&&(et.numClippingPlanes!==be.numPlanes||et.numIntersection!==be.numIntersection)||et.vertexAlphas!==$e||et.vertexTangents!==Ke||et.morphTargets!==Ze||et.morphNormals!==Vt||et.morphColors!==In||et.toneMapping!==dn||ze.isWebGL2===!0&&et.morphTargetsCount!==Lt)&&(Ft=!0):(Ft=!0,et.__version=ie.version);let Ts=et.currentProgram;Ft===!0&&(Ts=vo(ie,J,ee));let af=!1,sa=!1,Hc=!1,vn=Ts.getUniforms(),As=et.uniforms;if(pe.useProgram(Ts.program)&&(af=!0,sa=!0,Hc=!0),ie.id!==N&&(N=ie.id,sa=!0),af||_!==I){vn.setValue($,"projectionMatrix",I.projectionMatrix),vn.setValue($,"viewMatrix",I.matrixWorldInverse);let Hn=vn.map.cameraPosition;Hn!==void 0&&Hn.setValue($,ye.setFromMatrixPosition(I.matrixWorld)),ze.logarithmicDepthBuffer&&vn.setValue($,"logDepthBufFC",2/(Math.log(I.far+1)/Math.LN2)),(ie.isMeshPhongMaterial||ie.isMeshToonMaterial||ie.isMeshLambertMaterial||ie.isMeshBasicMaterial||ie.isMeshStandardMaterial||ie.isShaderMaterial)&&vn.setValue($,"isOrthographic",I.isOrthographicCamera===!0),_!==I&&(_=I,sa=!0,Hc=!0)}if(ee.isSkinnedMesh){vn.setOptional($,ee,"bindMatrix"),vn.setOptional($,ee,"bindMatrixInverse");let Hn=ee.skeleton;Hn&&(ze.floatVertexTextures?(Hn.boneTexture===null&&Hn.computeBoneTexture(),vn.setValue($,"boneTexture",Hn.boneTexture,D)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}ee.isBatchedMesh&&(vn.setOptional($,ee,"batchingTexture"),vn.setValue($,"batchingTexture",ee._matricesTexture,D));let Gc=te.morphAttributes;if((Gc.position!==void 0||Gc.normal!==void 0||Gc.color!==void 0&&ze.isWebGL2===!0)&&Fe.update(ee,te,Ts),(sa||et.receiveShadow!==ee.receiveShadow)&&(et.receiveShadow=ee.receiveShadow,vn.setValue($,"receiveShadow",ee.receiveShadow)),ie.isMeshGouraudMaterial&&ie.envMap!==null&&(As.envMap.value=qe,As.flipEnvMap.value=qe.isCubeTexture&&qe.isRenderTargetTexture===!1?-1:1),sa&&(vn.setValue($,"toneMappingExposure",x.toneMappingExposure),et.needsLights&&ig(As,Hc),Re&&ie.fog===!0&&G.refreshFogUniforms(As,Re),G.refreshMaterialUniforms(As,ie,j,H,ve),yr.upload($,sf(et),As,D)),ie.isShaderMaterial&&ie.uniformsNeedUpdate===!0&&(yr.upload($,sf(et),As,D),ie.uniformsNeedUpdate=!1),ie.isSpriteMaterial&&vn.setValue($,"center",ee.center),vn.setValue($,"modelViewMatrix",ee.modelViewMatrix),vn.setValue($,"normalMatrix",ee.normalMatrix),vn.setValue($,"modelMatrix",ee.matrixWorld),ie.isShaderMaterial||ie.isRawShaderMaterial){let Hn=ie.uniformsGroups;for(let Vc=0,rg=Hn.length;Vc<rg;Vc++)if(ze.isWebGL2){let of=Hn[Vc];fe.update(of,Ts),fe.bind(of,Ts)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Ts}function ig(I,J){I.ambientLightColor.needsUpdate=J,I.lightProbe.needsUpdate=J,I.directionalLights.needsUpdate=J,I.directionalLightShadows.needsUpdate=J,I.pointLights.needsUpdate=J,I.pointLightShadows.needsUpdate=J,I.spotLights.needsUpdate=J,I.spotLightShadows.needsUpdate=J,I.rectAreaLights.needsUpdate=J,I.hemisphereLights.needsUpdate=J}function sg(I){return I.isMeshLambertMaterial||I.isMeshToonMaterial||I.isMeshPhongMaterial||I.isMeshStandardMaterial||I.isShadowMaterial||I.isShaderMaterial&&I.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return S},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(I,J,te){Ne.get(I.texture).__webglTexture=J,Ne.get(I.depthTexture).__webglTexture=te;let ie=Ne.get(I);ie.__hasExternalTextures=!0,ie.__hasExternalTextures&&(ie.__autoAllocateDepthBuffer=te===void 0,ie.__autoAllocateDepthBuffer||Ue.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),ie.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(I,J){let te=Ne.get(I);te.__webglFramebuffer=J,te.__useDefaultFramebuffer=J===void 0},this.setRenderTarget=function(I,J=0,te=0){T=I,w=J,S=te;let ie=!0,ee=null,Re=!1,Be=!1;if(I){let qe=Ne.get(I);qe.__useDefaultFramebuffer!==void 0?(pe.bindFramebuffer($.FRAMEBUFFER,null),ie=!1):qe.__webglFramebuffer===void 0?D.setupRenderTarget(I):qe.__hasExternalTextures&&D.rebindTextures(I,Ne.get(I.texture).__webglTexture,Ne.get(I.depthTexture).__webglTexture);let $e=I.texture;($e.isData3DTexture||$e.isDataArrayTexture||$e.isCompressedArrayTexture)&&(Be=!0);let Ke=Ne.get(I).__webglFramebuffer;I.isWebGLCubeRenderTarget?(Array.isArray(Ke[J])?ee=Ke[J][te]:ee=Ke[J],Re=!0):ze.isWebGL2&&I.samples>0&&D.useMultisampledRTT(I)===!1?ee=Ne.get(I).__webglMultisampledFramebuffer:Array.isArray(Ke)?ee=Ke[te]:ee=Ke,M.copy(I.viewport),k.copy(I.scissor),P=I.scissorTest}else M.copy(R).multiplyScalar(j).floor(),k.copy(F).multiplyScalar(j).floor(),P=Y;if(pe.bindFramebuffer($.FRAMEBUFFER,ee)&&ze.drawBuffers&&ie&&pe.drawBuffers(I,ee),pe.viewport(M),pe.scissor(k),pe.setScissorTest(P),Re){let qe=Ne.get(I.texture);$.framebufferTexture2D($.FRAMEBUFFER,$.COLOR_ATTACHMENT0,$.TEXTURE_CUBE_MAP_POSITIVE_X+J,qe.__webglTexture,te)}else if(Be){let qe=Ne.get(I.texture),$e=J||0;$.framebufferTextureLayer($.FRAMEBUFFER,$.COLOR_ATTACHMENT0,qe.__webglTexture,te||0,$e)}N=-1},this.readRenderTargetPixels=function(I,J,te,ie,ee,Re,Be){if(!(I&&I.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ve=Ne.get(I).__webglFramebuffer;if(I.isWebGLCubeRenderTarget&&Be!==void 0&&(Ve=Ve[Be]),Ve){pe.bindFramebuffer($.FRAMEBUFFER,Ve);try{let qe=I.texture,$e=qe.format,Ke=qe.type;if($e!==Mn&&Se.convert($e)!==$.getParameter($.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}let Ze=Ke===Rt&&(Ue.has("EXT_color_buffer_half_float")||ze.isWebGL2&&Ue.has("EXT_color_buffer_float"));if(Ke!==di&&Se.convert(Ke)!==$.getParameter($.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Ke===On&&(ze.isWebGL2||Ue.has("OES_texture_float")||Ue.has("WEBGL_color_buffer_float")))&&!Ze){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}J>=0&&J<=I.width-ie&&te>=0&&te<=I.height-ee&&$.readPixels(J,te,ie,ee,Se.convert($e),Se.convert(Ke),Re)}finally{let qe=T!==null?Ne.get(T).__webglFramebuffer:null;pe.bindFramebuffer($.FRAMEBUFFER,qe)}}},this.copyFramebufferToTexture=function(I,J,te=0){let ie=Math.pow(2,-te),ee=Math.floor(J.image.width*ie),Re=Math.floor(J.image.height*ie);D.setTexture2D(J,0),$.copyTexSubImage2D($.TEXTURE_2D,te,0,0,I.x,I.y,ee,Re),pe.unbindTexture()},this.copyTextureToTexture=function(I,J,te,ie=0){let ee=J.image.width,Re=J.image.height,Be=Se.convert(te.format),Ve=Se.convert(te.type);D.setTexture2D(te,0),$.pixelStorei($.UNPACK_FLIP_Y_WEBGL,te.flipY),$.pixelStorei($.UNPACK_PREMULTIPLY_ALPHA_WEBGL,te.premultiplyAlpha),$.pixelStorei($.UNPACK_ALIGNMENT,te.unpackAlignment),J.isDataTexture?$.texSubImage2D($.TEXTURE_2D,ie,I.x,I.y,ee,Re,Be,Ve,J.image.data):J.isCompressedTexture?$.compressedTexSubImage2D($.TEXTURE_2D,ie,I.x,I.y,J.mipmaps[0].width,J.mipmaps[0].height,Be,J.mipmaps[0].data):$.texSubImage2D($.TEXTURE_2D,ie,I.x,I.y,Be,Ve,J.image),ie===0&&te.generateMipmaps&&$.generateMipmap($.TEXTURE_2D),pe.unbindTexture()},this.copyTextureToTexture3D=function(I,J,te,ie,ee=0){if(x.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}let Re=I.max.x-I.min.x+1,Be=I.max.y-I.min.y+1,Ve=I.max.z-I.min.z+1,qe=Se.convert(ie.format),$e=Se.convert(ie.type),Ke;if(ie.isData3DTexture)D.setTexture3D(ie,0),Ke=$.TEXTURE_3D;else if(ie.isDataArrayTexture||ie.isCompressedArrayTexture)D.setTexture2DArray(ie,0),Ke=$.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}$.pixelStorei($.UNPACK_FLIP_Y_WEBGL,ie.flipY),$.pixelStorei($.UNPACK_PREMULTIPLY_ALPHA_WEBGL,ie.premultiplyAlpha),$.pixelStorei($.UNPACK_ALIGNMENT,ie.unpackAlignment);let Ze=$.getParameter($.UNPACK_ROW_LENGTH),Vt=$.getParameter($.UNPACK_IMAGE_HEIGHT),In=$.getParameter($.UNPACK_SKIP_PIXELS),dn=$.getParameter($.UNPACK_SKIP_ROWS),Si=$.getParameter($.UNPACK_SKIP_IMAGES),Lt=te.isCompressedTexture?te.mipmaps[ee]:te.image;$.pixelStorei($.UNPACK_ROW_LENGTH,Lt.width),$.pixelStorei($.UNPACK_IMAGE_HEIGHT,Lt.height),$.pixelStorei($.UNPACK_SKIP_PIXELS,I.min.x),$.pixelStorei($.UNPACK_SKIP_ROWS,I.min.y),$.pixelStorei($.UNPACK_SKIP_IMAGES,I.min.z),te.isDataTexture||te.isData3DTexture?$.texSubImage3D(Ke,ee,J.x,J.y,J.z,Re,Be,Ve,qe,$e,Lt.data):te.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),$.compressedTexSubImage3D(Ke,ee,J.x,J.y,J.z,Re,Be,Ve,qe,Lt.data)):$.texSubImage3D(Ke,ee,J.x,J.y,J.z,Re,Be,Ve,qe,$e,Lt),$.pixelStorei($.UNPACK_ROW_LENGTH,Ze),$.pixelStorei($.UNPACK_IMAGE_HEIGHT,Vt),$.pixelStorei($.UNPACK_SKIP_PIXELS,In),$.pixelStorei($.UNPACK_SKIP_ROWS,dn),$.pixelStorei($.UNPACK_SKIP_IMAGES,Si),ee===0&&ie.generateMipmaps&&$.generateMipmap(Ke),pe.unbindTexture()},this.initTexture=function(I){I.isCubeTexture?D.setTextureCube(I,0):I.isData3DTexture?D.setTexture3D(I,0):I.isDataArrayTexture||I.isCompressedArrayTexture?D.setTexture2DArray(I,0):D.setTexture2D(I,0),pe.unbindTexture()},this.resetState=function(){w=0,S=0,T=null,pe.reset(),U.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Di}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=e===Tu?"display-p3":"srgb",t.unpackColorSpace=ot.workingColorSpace===Xl?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Je?Us:am}set outputEncoding(e){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=e===Us?Je:Dt}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(e){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=e}},qh=class extends Sa{};qh.prototype.isWebGL1Renderer=!0;var gl=class r{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new we(e),this.density=t}clone(){return new r(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var bl=class extends Nt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t}},Ea=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Ph,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=Xn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.InterleavedBuffer: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,s=this.stride;i<s;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Xn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Xn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},wn=new A,Ta=class r{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)wn.fromBufferAttribute(this,t),wn.applyMatrix4(e),this.setXYZ(t,wn.x,wn.y,wn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)wn.fromBufferAttribute(this,t),wn.applyNormalMatrix(e),this.setXYZ(t,wn.x,wn.y,wn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)wn.fromBufferAttribute(this,t),wn.transformDirection(e),this.setXYZ(t,wn.x,wn.y,wn.z);return this}setX(e,t){return this.normalized&&(t=pt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=pt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=pt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=pt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=ui(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=ui(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=ui(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=ui(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=pt(t,this.array),n=pt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=pt(t,this.array),n=pt(n,this.array),i=pt(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=pt(t,this.array),n=pt(n,this.array),i=pt(i,this.array),s=pt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=s,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return new St(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new r(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var Ep=new A,Tp=new dt,Ap=new dt,o1=new A,Rp=new Me,Go=new A,xh=new Un,Cp=new Me,vh=new ki,xl=class extends Te{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=ff,this.bindMatrix=new Me,this.bindMatrixInverse=new Me,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new gn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Go),this.boundingBox.expandByPoint(Go)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Un),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Go),this.boundingSphere.expandByPoint(Go)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),xh.copy(this.boundingSphere),xh.applyMatrix4(i),e.ray.intersectsSphere(xh)!==!1&&(Cp.copy(i).invert(),vh.copy(e.ray).applyMatrix4(Cp),!(this.boundingBox!==null&&vh.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,vh)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new dt,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let s=1/e.manhattanLength();s!==1/0?e.multiplyScalar(s):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===ff?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Pg?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;Tp.fromBufferAttribute(i.attributes.skinIndex,e),Ap.fromBufferAttribute(i.attributes.skinWeight,e),Ep.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let s=0;s<4;s++){let a=Ap.getComponent(s);if(a!==0){let o=Tp.getComponent(s);Rp.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(o1.copy(Ep).applyMatrix4(Rp),a)}}return t.applyMatrix4(this.bindMatrixInverse)}boneTransform(e,t){return console.warn("THREE.SkinnedMesh: .boneTransform() was renamed to .applyBoneTransform() in r151."),this.applyBoneTransform(e,t)}},Aa=class extends Nt{constructor(){super(),this.isBone=!0,this.type="Bone"}},fi=class extends Zt{constructor(e=null,t=1,n=1,i,s,a,o,l,c=_t,h=_t,u,d){super(null,a,o,l,c,h,i,s,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Pp=new Me,l1=new Me,vl=class r{constructor(e=[],t=[]){this.uuid=Xn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Me)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Me;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,a=e.length;s<a;s++){let o=e[s]?e[s].matrixWorld:l1;Pp.multiplyMatrices(o,t[s]),Pp.toArray(n,s*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new r(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new fi(t,e,e,Mn,On);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let s=e.bones[n],a=t[s];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",s),a=new Aa),this.bones.push(a),this.boneInverses.push(new Me().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,s=t.length;i<s;i++){let a=t[i];e.bones.push(a.uuid);let o=n[i];e.boneInverses.push(o.toArray())}return e}},Fs=class extends St{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},dr=new Me,Lp=new Me,Vo=[],Ip=new gn,c1=new Me,ca=new Te,ha=new Un,mn=class extends Te{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Fs(new Float32Array(n*16),16),this.instanceColor=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,c1)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new gn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,dr),Ip.copy(e.boundingBox).applyMatrix4(dr),this.boundingBox.union(Ip)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Un),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,dr),ha.copy(e.boundingSphere).applyMatrix4(dr),this.boundingSphere.union(ha)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}raycast(e,t){let n=this.matrixWorld,i=this.count;if(ca.geometry=this.geometry,ca.material=this.material,ca.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ha.copy(this.boundingSphere),ha.applyMatrix4(n),e.ray.intersectsSphere(ha)!==!1))for(let s=0;s<i;s++){this.getMatrixAt(s,dr),Lp.multiplyMatrices(n,dr),ca.matrixWorld=Lp,ca.raycast(e,Vo);for(let a=0,o=Vo.length;a<o;a++){let l=Vo[a];l.instanceId=s,l.object=this,t.push(l)}Vo.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Fs(new Float32Array(this.instanceMatrix.count*3),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}};var Ra=class extends Ln{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new we(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Dp=new A,Np=new A,Op=new Me,yh=new ki,Wo=new Un,Rr=class extends Nt{constructor(e=new ct,t=new Ra){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,s=t.count;i<s;i++)Dp.fromBufferAttribute(t,i-1),Np.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=Dp.distanceTo(Np);e.setAttribute("lineDistance",new We(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,i=this.matrixWorld,s=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Wo.copy(n.boundingSphere),Wo.applyMatrix4(i),Wo.radius+=s,e.ray.intersectsSphere(Wo)===!1)return;Op.copy(i).invert(),yh.copy(e.ray).applyMatrix4(Op);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=new A,h=new A,u=new A,d=new A,f=this.isLineSegments?2:1,m=n.index,g=n.attributes.position;if(m!==null){let p=Math.max(0,a.start),b=Math.min(m.count,a.start+a.count);for(let x=p,y=b-1;x<y;x+=f){let w=m.getX(x),S=m.getX(x+1);if(c.fromBufferAttribute(g,w),h.fromBufferAttribute(g,S),yh.distanceSqToSegment(c,h,d,u)>l)continue;d.applyMatrix4(this.matrixWorld);let N=e.ray.origin.distanceTo(d);N<e.near||N>e.far||t.push({distance:N,point:u.clone().applyMatrix4(this.matrixWorld),index:x,face:null,faceIndex:null,object:this})}}else{let p=Math.max(0,a.start),b=Math.min(g.count,a.start+a.count);for(let x=p,y=b-1;x<y;x+=f){if(c.fromBufferAttribute(g,x),h.fromBufferAttribute(g,x+1),yh.distanceSqToSegment(c,h,d,u)>l)continue;d.applyMatrix4(this.matrixWorld);let S=e.ray.origin.distanceTo(d);S<e.near||S>e.far||t.push({distance:S,point:u.clone().applyMatrix4(this.matrixWorld),index:x,face:null,faceIndex:null,object:this})}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}},Up=new A,kp=new A,yl=class extends Rr{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,s=t.count;i<s;i+=2)Up.fromBufferAttribute(t,i),kp.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Up.distanceTo(kp);e.setAttribute("lineDistance",new We(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},_l=class extends Rr{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Bs=class extends Ln{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new we(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Fp=new Me,Yh=new ki,Xo=new Un,jo=new A,Cr=class extends Nt{constructor(e=new ct,t=new Bs){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,i=this.matrixWorld,s=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Xo.copy(n.boundingSphere),Xo.applyMatrix4(i),Xo.radius+=s,e.ray.intersectsSphere(Xo)===!1)return;Fp.copy(i).invert(),Yh.copy(e.ray).applyMatrix4(Fp);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let m=d,v=f;m<v;m++){let g=c.getX(m);jo.fromBufferAttribute(u,g),Bp(jo,g,l,i,e,t,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let m=d,v=f;m<v;m++)jo.fromBufferAttribute(u,m),Bp(jo,m,l,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function Bp(r,e,t,n,i,s,a){let o=Yh.distanceSqToPoint(r);if(o<t){let l=new A;Yh.closestPointToPoint(r,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;s.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,object:a})}}var zt=class extends Zt{constructor(e,t,n,i,s,a,o,l,c){super(e,t,n,i,s,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},jn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,i=this.getPoint(0),s=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),s+=n.distanceTo(i),t.push(s),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let n=this.getLengths(),i=0,s=n.length,a;t?a=t:a=e*n[s-1];let o=0,l=s-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(s-1);let h=n[i],d=n[i+1]-h,f=(a-h)/d;return(i+f)/(s-1)}getTangent(e,t){let i=e-1e-4,s=e+1e-4;i<0&&(i=0),s>1&&(s=1);let a=this.getPoint(i),o=this.getPoint(s),l=t||(a.isVector2?new oe:new A);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){let n=new A,i=[],s=[],a=[],o=new A,l=new Me;for(let f=0;f<=e;f++){let m=f/e;i[f]=this.getTangentAt(m,new A)}s[0]=new A,a[0]=new A;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],o),a[0].crossVectors(i[0],s[0]);for(let f=1;f<=e;f++){if(s[f]=s[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(Kt(i[f-1].dot(i[f]),-1,1));s[f].applyMatrix4(l.makeRotationAxis(o,m))}a[f].crossVectors(i[f],s[f])}if(t===!0){let f=Math.acos(Kt(s[0].dot(s[e]),-1,1));f/=e,i[0].dot(o.crossVectors(s[0],s[e]))>0&&(f=-f);for(let m=1;m<=e;m++)s[m].applyMatrix4(l.makeRotationAxis(i[m],f*m)),a[m].crossVectors(i[m],s[m])}return{tangents:i,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Ca=class extends jn{constructor(e=0,t=0,n=1,i=1,s=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t){let n=t||new oe,i=Math.PI*2,s=this.aEndAngle-this.aStartAngle,a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=i;for(;s>i;)s-=i;s<Number.EPSILON&&(a?s=0:s=i),this.aClockwise===!0&&!a&&(s===i?s=-i:s=s-i);let o=this.aStartAngle+e*s,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Kh=class extends Ca{constructor(e,t,n,i,s,a){super(e,t,n,n,i,s,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Cu(){let r=0,e=0,t=0,n=0;function i(s,a,o,l){r=s,e=o,t=-3*s+3*a-2*o-l,n=2*s-2*a+o+l}return{initCatmullRom:function(s,a,o,l,c){i(a,o,c*(o-s),c*(l-a))},initNonuniformCatmullRom:function(s,a,o,l,c,h,u){let d=(a-s)/c-(o-s)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,i(a,o,d,f)},calc:function(s){let a=s*s,o=a*s;return r+e*s+t*a+n*o}}}var qo=new A,_h=new Cu,Mh=new Cu,wh=new Cu,Pa=class extends jn{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new A){let n=t,i=this.points,s=i.length,a=(s-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:l===0&&o===s-1&&(o=s-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%s]:(qo.subVectors(i[0],i[1]).add(i[0]),c=qo);let u=i[o%s],d=i[(o+1)%s];if(this.closed||o+2<s?h=i[(o+2)%s]:(qo.subVectors(i[s-1],i[s-2]).add(i[s-1]),h=qo),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(u),f),v=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);v<1e-4&&(v=1),m<1e-4&&(m=v),g<1e-4&&(g=v),_h.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,m,v,g),Mh.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,m,v,g),wh.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,m,v,g)}else this.curveType==="catmullrom"&&(_h.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Mh.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),wh.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(_h.calc(l),Mh.calc(l),wh.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new A().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function zp(r,e,t,n,i){let s=(n-e)*.5,a=(i-t)*.5,o=r*r,l=r*o;return(2*t-2*n+s+a)*l+(-3*t+3*n-2*s-a)*o+s*r+t}function h1(r,e){let t=1-r;return t*t*e}function u1(r,e){return 2*(1-r)*r*e}function d1(r,e){return r*r*e}function ga(r,e,t,n){return h1(r,e)+u1(r,t)+d1(r,n)}function f1(r,e){let t=1-r;return t*t*t*e}function p1(r,e){let t=1-r;return 3*t*t*r*e}function m1(r,e){return 3*(1-r)*r*r*e}function g1(r,e){return r*r*r*e}function ba(r,e,t,n,i){return f1(r,e)+p1(r,t)+m1(r,n)+g1(r,i)}var Ml=class extends jn{constructor(e=new oe,t=new oe,n=new oe,i=new oe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new oe){let n=t,i=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(ba(e,i.x,s.x,a.x,o.x),ba(e,i.y,s.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Zh=class extends jn{constructor(e=new A,t=new A,n=new A,i=new A){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new A){let n=t,i=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(ba(e,i.x,s.x,a.x,o.x),ba(e,i.y,s.y,a.y,o.y),ba(e,i.z,s.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},wl=class extends jn{constructor(e=new oe,t=new oe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new oe){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new oe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},La=class extends jn{constructor(e=new A,t=new A){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new A){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new A){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Sl=class extends jn{constructor(e=new oe,t=new oe,n=new oe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new oe){let n=t,i=this.v0,s=this.v1,a=this.v2;return n.set(ga(e,i.x,s.x,a.x),ga(e,i.y,s.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},El=class extends jn{constructor(e=new A,t=new A,n=new A){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new A){let n=t,i=this.v0,s=this.v1,a=this.v2;return n.set(ga(e,i.x,s.x,a.x),ga(e,i.y,s.y,a.y),ga(e,i.z,s.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Tl=class extends jn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new oe){let n=t,i=this.points,s=(i.length-1)*e,a=Math.floor(s),o=s-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(zp(o,l.x,c.x,h.x,u.x),zp(o,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new oe().fromArray(i))}return this}},Jh=Object.freeze({__proto__:null,ArcCurve:Kh,CatmullRomCurve3:Pa,CubicBezierCurve:Ml,CubicBezierCurve3:Zh,EllipseCurve:Ca,LineCurve:wl,LineCurve3:La,QuadraticBezierCurve:Sl,QuadraticBezierCurve3:El,SplineCurve:Tl}),Qh=class extends jn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Jh[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),i=this.getCurveLengths(),s=0;for(;s<i.length;){if(i[s]>=n){let a=i[s]-n,o=this.curves[s],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}s++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,i=this.curves.length;n<i;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let i=0,s=this.curves;i<s.length;i++){let a=s[i],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(i.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let i=this.curves[t];e.curves.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(new Jh[i.type]().fromJSON(i))}return this}},Al=class extends Qh{constructor(e){super(),this.type="Path",this.currentPoint=new oe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new wl(this.currentPoint.clone(),new oe(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,i){let s=new Sl(this.currentPoint.clone(),new oe(e,t),new oe(n,i));return this.curves.push(s),this.currentPoint.set(n,i),this}bezierCurveTo(e,t,n,i,s,a){let o=new Ml(this.currentPoint.clone(),new oe(e,t),new oe(n,i),new oe(s,a));return this.curves.push(o),this.currentPoint.set(s,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Tl(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,i,s,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,i,s,a),this}absarc(e,t,n,i,s,a){return this.absellipse(e,t,n,n,i,s,a),this}ellipse(e,t,n,i,s,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,i,s,a,o,l),this}absellipse(e,t,n,i,s,a,o,l){let c=new Ca(e,t,n,i,s,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}};var Pr=class r extends ct{constructor(e=1,t=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:i},t=Math.max(3,t);let s=[],a=[],o=[],l=[],c=new A,h=new oe;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){let f=n+u/t*i;c.x=e*Math.cos(f),c.y=e*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/e+1)/2,h.y=(a[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)s.push(u,u+1,0);this.setIndex(s),this.setAttribute("position",new We(a,3)),this.setAttribute("normal",new We(o,3)),this.setAttribute("uv",new We(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.segments,e.thetaStart,e.thetaLength)}},An=class r extends ct{constructor(e=1,t=1,n=1,i=32,s=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),s=Math.floor(s);let h=[],u=[],d=[],f=[],m=0,v=[],g=n/2,p=0;b(),a===!1&&(e>0&&x(!0),t>0&&x(!1)),this.setIndex(h),this.setAttribute("position",new We(u,3)),this.setAttribute("normal",new We(d,3)),this.setAttribute("uv",new We(f,2));function b(){let y=new A,w=new A,S=0,T=(t-e)/n;for(let N=0;N<=s;N++){let _=[],M=N/s,k=M*(t-e)+e;for(let P=0;P<=i;P++){let W=P/i,L=W*l+o,B=Math.sin(L),H=Math.cos(L);w.x=k*B,w.y=-M*n+g,w.z=k*H,u.push(w.x,w.y,w.z),y.set(B,T,H).normalize(),d.push(y.x,y.y,y.z),f.push(W,1-M),_.push(m++)}v.push(_)}for(let N=0;N<i;N++)for(let _=0;_<s;_++){let M=v[_][N],k=v[_+1][N],P=v[_+1][N+1],W=v[_][N+1];h.push(M,k,W),h.push(k,P,W),S+=6}c.addGroup(p,S,0),p+=S}function x(y){let w=m,S=new oe,T=new A,N=0,_=y===!0?e:t,M=y===!0?1:-1;for(let P=1;P<=i;P++)u.push(0,g*M,0),d.push(0,M,0),f.push(.5,.5),m++;let k=m;for(let P=0;P<=i;P++){let L=P/i*l+o,B=Math.cos(L),H=Math.sin(L);T.x=_*H,T.y=g*M,T.z=_*B,u.push(T.x,T.y,T.z),d.push(0,M,0),S.x=B*.5+.5,S.y=H*.5*M+.5,f.push(S.x,S.y),m++}for(let P=0;P<i;P++){let W=w+P,L=k+P;y===!0?h.push(L,L+1,W):h.push(L+1,L,W),N+=3}c.addGroup(p,N,y===!0?1:2),p+=N}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},pi=class r extends An{constructor(e=1,t=1,n=32,i=1,s=!1,a=0,o=Math.PI*2){super(0,e,t,n,i,s,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:i,openEnded:s,thetaStart:a,thetaLength:o}}static fromJSON(e){return new r(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},$h=class r extends ct{constructor(e=[],t=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:i};let s=[],a=[];o(i),c(n),h(),this.setAttribute("position",new We(s,3)),this.setAttribute("normal",new We(s.slice(),3)),this.setAttribute("uv",new We(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(b){let x=new A,y=new A,w=new A;for(let S=0;S<t.length;S+=3)f(t[S+0],x),f(t[S+1],y),f(t[S+2],w),l(x,y,w,b)}function l(b,x,y,w){let S=w+1,T=[];for(let N=0;N<=S;N++){T[N]=[];let _=b.clone().lerp(y,N/S),M=x.clone().lerp(y,N/S),k=S-N;for(let P=0;P<=k;P++)P===0&&N===S?T[N][P]=_:T[N][P]=_.clone().lerp(M,P/k)}for(let N=0;N<S;N++)for(let _=0;_<2*(S-N)-1;_++){let M=Math.floor(_/2);_%2===0?(d(T[N][M+1]),d(T[N+1][M]),d(T[N][M])):(d(T[N][M+1]),d(T[N+1][M+1]),d(T[N+1][M]))}}function c(b){let x=new A;for(let y=0;y<s.length;y+=3)x.x=s[y+0],x.y=s[y+1],x.z=s[y+2],x.normalize().multiplyScalar(b),s[y+0]=x.x,s[y+1]=x.y,s[y+2]=x.z}function h(){let b=new A;for(let x=0;x<s.length;x+=3){b.x=s[x+0],b.y=s[x+1],b.z=s[x+2];let y=g(b)/2/Math.PI+.5,w=p(b)/Math.PI+.5;a.push(y,1-w)}m(),u()}function u(){for(let b=0;b<a.length;b+=6){let x=a[b+0],y=a[b+2],w=a[b+4],S=Math.max(x,y,w),T=Math.min(x,y,w);S>.9&&T<.1&&(x<.2&&(a[b+0]+=1),y<.2&&(a[b+2]+=1),w<.2&&(a[b+4]+=1))}}function d(b){s.push(b.x,b.y,b.z)}function f(b,x){let y=b*3;x.x=e[y+0],x.y=e[y+1],x.z=e[y+2]}function m(){let b=new A,x=new A,y=new A,w=new A,S=new oe,T=new oe,N=new oe;for(let _=0,M=0;_<s.length;_+=9,M+=6){b.set(s[_+0],s[_+1],s[_+2]),x.set(s[_+3],s[_+4],s[_+5]),y.set(s[_+6],s[_+7],s[_+8]),S.set(a[M+0],a[M+1]),T.set(a[M+2],a[M+3]),N.set(a[M+4],a[M+5]),w.copy(b).add(x).add(y).divideScalar(3);let k=g(w);v(S,M+0,b,k),v(T,M+2,x,k),v(N,M+4,y,k)}}function v(b,x,y,w){w<0&&b.x===1&&(a[x]=b.x-1),y.x===0&&y.z===0&&(a[x]=w/2/Math.PI+.5)}function g(b){return Math.atan2(b.z,-b.x)}function p(b){return Math.atan2(-b.y,Math.sqrt(b.x*b.x+b.z*b.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.vertices,e.indices,e.radius,e.details)}};var Yo=new A,Ko=new A,Sh=new A,Zo=new Ns,Rl=class extends ct{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){let i=Math.pow(10,4),s=Math.cos(xr*t),a=e.getIndex(),o=e.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],h=["a","b","c"],u=new Array(3),d={},f=[];for(let m=0;m<l;m+=3){a?(c[0]=a.getX(m),c[1]=a.getX(m+1),c[2]=a.getX(m+2)):(c[0]=m,c[1]=m+1,c[2]=m+2);let{a:v,b:g,c:p}=Zo;if(v.fromBufferAttribute(o,c[0]),g.fromBufferAttribute(o,c[1]),p.fromBufferAttribute(o,c[2]),Zo.getNormal(Sh),u[0]=`${Math.round(v.x*i)},${Math.round(v.y*i)},${Math.round(v.z*i)}`,u[1]=`${Math.round(g.x*i)},${Math.round(g.y*i)},${Math.round(g.z*i)}`,u[2]=`${Math.round(p.x*i)},${Math.round(p.y*i)},${Math.round(p.z*i)}`,!(u[0]===u[1]||u[1]===u[2]||u[2]===u[0]))for(let b=0;b<3;b++){let x=(b+1)%3,y=u[b],w=u[x],S=Zo[h[b]],T=Zo[h[x]],N=`${y}_${w}`,_=`${w}_${y}`;_ in d&&d[_]?(Sh.dot(d[_].normal)<=s&&(f.push(S.x,S.y,S.z),f.push(T.x,T.y,T.z)),d[_]=null):N in d||(d[N]={index0:c[b],index1:c[x],normal:Sh.clone()})}}for(let m in d)if(d[m]){let{index0:v,index1:g}=d[m];Yo.fromBufferAttribute(o,v),Ko.fromBufferAttribute(o,g),f.push(Yo.x,Yo.y,Yo.z),f.push(Ko.x,Ko.y,Ko.z)}this.setAttribute("position",new We(f,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},Ia=class extends Al{constructor(e){super(e),this.uuid=Xn(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,i=this.holes.length;n<i;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let i=this.holes[t];e.holes.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(new Al().fromJSON(i))}return this}},b1={triangulate:function(r,e,t=2){let n=e&&e.length,i=n?e[0]*t:r.length,s=bm(r,0,i,t,!0),a=[];if(!s||s.next===s.prev)return a;let o,l,c,h,u,d,f;if(n&&(s=M1(r,e,s,t)),r.length>80*t){o=c=r[0],l=h=r[1];for(let m=t;m<i;m+=t)u=r[m],d=r[m+1],u<o&&(o=u),d<l&&(l=d),u>c&&(c=u),d>h&&(h=d);f=Math.max(c-o,h-l),f=f!==0?32767/f:0}return Da(s,a,t,o,l,f,0),a}};function bm(r,e,t,n,i){let s,a;if(i===D1(r,e,t,n)>0)for(s=e;s<t;s+=n)a=Hp(s,r[s],r[s+1],a);else for(s=t-n;s>=e;s-=n)a=Hp(s,r[s],r[s+1],a);return a&&Yl(a,a.next)&&(Oa(a),a=a.next),a}function zs(r,e){if(!r)return r;e||(e=r);let t=r,n;do if(n=!1,!t.steiner&&(Yl(t,t.next)||It(t.prev,t,t.next)===0)){if(Oa(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function Da(r,e,t,n,i,s,a){if(!r)return;!a&&s&&A1(r,n,i,s);let o=r,l,c;for(;r.prev!==r.next;){if(l=r.prev,c=r.next,s?v1(r,n,i,s):x1(r)){e.push(l.i/t|0),e.push(r.i/t|0),e.push(c.i/t|0),Oa(r),r=c.next,o=c.next;continue}if(r=c,r===o){a?a===1?(r=y1(zs(r),e,t),Da(r,e,t,n,i,s,2)):a===2&&_1(r,e,t,n,i,s):Da(zs(r),e,t,n,i,s,1);break}}}function x1(r){let e=r.prev,t=r,n=r.next;if(It(e,t,n)>=0)return!1;let i=e.x,s=t.x,a=n.x,o=e.y,l=t.y,c=n.y,h=i<s?i<a?i:a:s<a?s:a,u=o<l?o<c?o:c:l<c?l:c,d=i>s?i>a?i:a:s>a?s:a,f=o>l?o>c?o:c:l>c?l:c,m=n.next;for(;m!==e;){if(m.x>=h&&m.x<=d&&m.y>=u&&m.y<=f&&br(i,o,s,l,a,c,m.x,m.y)&&It(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function v1(r,e,t,n){let i=r.prev,s=r,a=r.next;if(It(i,s,a)>=0)return!1;let o=i.x,l=s.x,c=a.x,h=i.y,u=s.y,d=a.y,f=o<l?o<c?o:c:l<c?l:c,m=h<u?h<d?h:d:u<d?u:d,v=o>l?o>c?o:c:l>c?l:c,g=h>u?h>d?h:d:u>d?u:d,p=eu(f,m,e,t,n),b=eu(v,g,e,t,n),x=r.prevZ,y=r.nextZ;for(;x&&x.z>=p&&y&&y.z<=b;){if(x.x>=f&&x.x<=v&&x.y>=m&&x.y<=g&&x!==i&&x!==a&&br(o,h,l,u,c,d,x.x,x.y)&&It(x.prev,x,x.next)>=0||(x=x.prevZ,y.x>=f&&y.x<=v&&y.y>=m&&y.y<=g&&y!==i&&y!==a&&br(o,h,l,u,c,d,y.x,y.y)&&It(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;x&&x.z>=p;){if(x.x>=f&&x.x<=v&&x.y>=m&&x.y<=g&&x!==i&&x!==a&&br(o,h,l,u,c,d,x.x,x.y)&&It(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;y&&y.z<=b;){if(y.x>=f&&y.x<=v&&y.y>=m&&y.y<=g&&y!==i&&y!==a&&br(o,h,l,u,c,d,y.x,y.y)&&It(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function y1(r,e,t){let n=r;do{let i=n.prev,s=n.next.next;!Yl(i,s)&&xm(i,n,n.next,s)&&Na(i,s)&&Na(s,i)&&(e.push(i.i/t|0),e.push(n.i/t|0),e.push(s.i/t|0),Oa(n),Oa(n.next),n=r=s),n=n.next}while(n!==r);return zs(n)}function _1(r,e,t,n,i,s){let a=r;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&P1(a,o)){let l=vm(a,o);a=zs(a,a.next),l=zs(l,l.next),Da(a,e,t,n,i,s,0),Da(l,e,t,n,i,s,0);return}o=o.next}a=a.next}while(a!==r)}function M1(r,e,t,n){let i=[],s,a,o,l,c;for(s=0,a=e.length;s<a;s++)o=e[s]*n,l=s<a-1?e[s+1]*n:r.length,c=bm(r,o,l,n,!1),c===c.next&&(c.steiner=!0),i.push(C1(c));for(i.sort(w1),s=0;s<i.length;s++)t=S1(i[s],t);return t}function w1(r,e){return r.x-e.x}function S1(r,e){let t=E1(r,e);if(!t)return e;let n=vm(t,r);return zs(n,n.next),zs(t,t.next)}function E1(r,e){let t=e,n=-1/0,i,s=r.x,a=r.y;do{if(a<=t.y&&a>=t.next.y&&t.next.y!==t.y){let d=t.x+(a-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=s&&d>n&&(n=d,i=t.x<t.next.x?t:t.next,d===s))return i}t=t.next}while(t!==e);if(!i)return null;let o=i,l=i.x,c=i.y,h=1/0,u;t=i;do s>=t.x&&t.x>=l&&s!==t.x&&br(a<c?s:n,a,l,c,a<c?n:s,a,t.x,t.y)&&(u=Math.abs(a-t.y)/(s-t.x),Na(t,r)&&(u<h||u===h&&(t.x>i.x||t.x===i.x&&T1(i,t)))&&(i=t,h=u)),t=t.next;while(t!==o);return i}function T1(r,e){return It(r.prev,r,e.prev)<0&&It(e.next,r,r.next)<0}function A1(r,e,t,n){let i=r;do i.z===0&&(i.z=eu(i.x,i.y,e,t,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==r);i.prevZ.nextZ=null,i.prevZ=null,R1(i)}function R1(r){let e,t,n,i,s,a,o,l,c=1;do{for(t=r,r=null,s=null,a=0;t;){for(a++,n=t,o=0,e=0;e<c&&(o++,n=n.nextZ,!!n);e++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||t.z<=n.z)?(i=t,t=t.nextZ,o--):(i=n,n=n.nextZ,l--),s?s.nextZ=i:r=i,i.prevZ=s,s=i;t=n}s.nextZ=null,c*=2}while(a>1);return r}function eu(r,e,t,n,i){return r=(r-t)*i|0,e=(e-n)*i|0,r=(r|r<<8)&16711935,r=(r|r<<4)&252645135,r=(r|r<<2)&858993459,r=(r|r<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,r|e<<1}function C1(r){let e=r,t=r;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==r);return t}function br(r,e,t,n,i,s,a,o){return(i-a)*(e-o)>=(r-a)*(s-o)&&(r-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(s-o)>=(i-a)*(n-o)}function P1(r,e){return r.next.i!==e.i&&r.prev.i!==e.i&&!L1(r,e)&&(Na(r,e)&&Na(e,r)&&I1(r,e)&&(It(r.prev,r,e.prev)||It(r,e.prev,e))||Yl(r,e)&&It(r.prev,r,r.next)>0&&It(e.prev,e,e.next)>0)}function It(r,e,t){return(e.y-r.y)*(t.x-e.x)-(e.x-r.x)*(t.y-e.y)}function Yl(r,e){return r.x===e.x&&r.y===e.y}function xm(r,e,t,n){let i=Qo(It(r,e,t)),s=Qo(It(r,e,n)),a=Qo(It(t,n,r)),o=Qo(It(t,n,e));return!!(i!==s&&a!==o||i===0&&Jo(r,t,e)||s===0&&Jo(r,n,e)||a===0&&Jo(t,r,n)||o===0&&Jo(t,e,n))}function Jo(r,e,t){return e.x<=Math.max(r.x,t.x)&&e.x>=Math.min(r.x,t.x)&&e.y<=Math.max(r.y,t.y)&&e.y>=Math.min(r.y,t.y)}function Qo(r){return r>0?1:r<0?-1:0}function L1(r,e){let t=r;do{if(t.i!==r.i&&t.next.i!==r.i&&t.i!==e.i&&t.next.i!==e.i&&xm(t,t.next,r,e))return!0;t=t.next}while(t!==r);return!1}function Na(r,e){return It(r.prev,r,r.next)<0?It(r,e,r.next)>=0&&It(r,r.prev,e)>=0:It(r,e,r.prev)<0||It(r,r.next,e)<0}function I1(r,e){let t=r,n=!1,i=(r.x+e.x)/2,s=(r.y+e.y)/2;do t.y>s!=t.next.y>s&&t.next.y!==t.y&&i<(t.next.x-t.x)*(s-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==r);return n}function vm(r,e){let t=new tu(r.i,r.x,r.y),n=new tu(e.i,e.x,e.y),i=r.next,s=e.prev;return r.next=e,e.prev=r,t.next=i,i.prev=t,n.next=t,t.prev=n,s.next=n,n.prev=s,n}function Hp(r,e,t,n){let i=new tu(r,e,t);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Oa(r){r.next.prev=r.prev,r.prev.next=r.next,r.prevZ&&(r.prevZ.nextZ=r.nextZ),r.nextZ&&(r.nextZ.prevZ=r.prevZ)}function tu(r,e,t){this.i=r,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function D1(r,e,t,n){let i=0;for(let s=e,a=t-n;s<t;s+=n)i+=(r[a]-r[s])*(r[s+1]+r[a+1]),a=s;return i}var xa=class r{static area(e){let t=e.length,n=0;for(let i=t-1,s=0;s<t;i=s++)n+=e[i].x*e[s].y-e[s].x*e[i].y;return n*.5}static isClockWise(e){return r.area(e)<0}static triangulateShape(e,t){let n=[],i=[],s=[];Gp(e),Vp(n,e);let a=e.length;t.forEach(Gp);for(let l=0;l<t.length;l++)i.push(a),a+=t[l].length,Vp(n,t[l]);let o=b1.triangulate(n,i);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}};function Gp(r){let e=r.length;e>2&&r[e-1].equals(r[0])&&r.pop()}function Vp(r,e){for(let t=0;t<e.length;t++)r.push(e[t].x),r.push(e[t].y)}var Lr=class r extends $h{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,s,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new r(e.radius,e.detail)}};var Cl=class r extends ct{constructor(e=.5,t=1,n=32,i=1,s=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:i,thetaStart:s,thetaLength:a},n=Math.max(3,n),i=Math.max(1,i);let o=[],l=[],c=[],h=[],u=e,d=(t-e)/i,f=new A,m=new oe;for(let v=0;v<=i;v++){for(let g=0;g<=n;g++){let p=s+g/n*a;f.x=u*Math.cos(p),f.y=u*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),m.x=(f.x/t+1)/2,m.y=(f.y/t+1)/2,h.push(m.x,m.y)}u+=d}for(let v=0;v<i;v++){let g=v*(n+1);for(let p=0;p<n;p++){let b=p+g,x=b,y=b+n+1,w=b+n+2,S=b+1;o.push(x,y,S),o.push(y,w,S)}}this.setIndex(o),this.setAttribute("position",new We(l,3)),this.setAttribute("normal",new We(c,3)),this.setAttribute("uv",new We(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},Pl=class r extends ct{constructor(e=new Ia([new oe(0,.5),new oe(-.5,-.5),new oe(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],i=[],s=[],a=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new We(i,3)),this.setAttribute("normal",new We(s,3)),this.setAttribute("uv",new We(a,2));function c(h){let u=i.length/3,d=h.extractPoints(t),f=d.shape,m=d.holes;xa.isClockWise(f)===!1&&(f=f.reverse());for(let g=0,p=m.length;g<p;g++){let b=m[g];xa.isClockWise(b)===!0&&(m[g]=b.reverse())}let v=xa.triangulateShape(f,m);for(let g=0,p=m.length;g<p;g++){let b=m[g];f=f.concat(b)}for(let g=0,p=f.length;g<p;g++){let b=f[g];i.push(b.x,b.y,0),s.push(0,0,1),a.push(b.x,b.y)}for(let g=0,p=v.length;g<p;g++){let b=v[g],x=b[0]+u,y=b[1]+u,w=b[2]+u;n.push(x,y,w),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return N1(t,e)}static fromJSON(e,t){let n=[];for(let i=0,s=e.shapes.length;i<s;i++){let a=t[e.shapes[i]];n.push(a)}return new r(n,e.curveSegments)}};function N1(r,e){if(e.shapes=[],Array.isArray(r))for(let t=0,n=r.length;t<n;t++){let i=r[t];e.shapes.push(i.uuid)}else e.shapes.push(r.uuid);return e}var Hs=class r extends ct{constructor(e=1,t=32,n=16,i=0,s=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:s,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new A,d=new A,f=[],m=[],v=[],g=[];for(let p=0;p<=n;p++){let b=[],x=p/n,y=0;p===0&&a===0?y=.5/t:p===n&&l===Math.PI&&(y=-.5/t);for(let w=0;w<=t;w++){let S=w/t;u.x=-e*Math.cos(i+S*s)*Math.sin(a+x*o),u.y=e*Math.cos(a+x*o),u.z=e*Math.sin(i+S*s)*Math.sin(a+x*o),m.push(u.x,u.y,u.z),d.copy(u).normalize(),v.push(d.x,d.y,d.z),g.push(S+y,1-x),b.push(c++)}h.push(b)}for(let p=0;p<n;p++)for(let b=0;b<t;b++){let x=h[p][b+1],y=h[p][b],w=h[p+1][b],S=h[p+1][b+1];(p!==0||a>0)&&f.push(x,y,S),(p!==n-1||l<Math.PI)&&f.push(y,w,S)}this.setIndex(f),this.setAttribute("position",new We(m,3)),this.setAttribute("normal",new We(v,3)),this.setAttribute("uv",new We(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Gs=class r extends ct{constructor(e=1,t=.4,n=12,i=48,s=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:s},n=Math.floor(n),i=Math.floor(i);let a=[],o=[],l=[],c=[],h=new A,u=new A,d=new A;for(let f=0;f<=n;f++)for(let m=0;m<=i;m++){let v=m/i*s,g=f/n*Math.PI*2;u.x=(e+t*Math.cos(g))*Math.cos(v),u.y=(e+t*Math.cos(g))*Math.sin(v),u.z=t*Math.sin(g),o.push(u.x,u.y,u.z),h.x=e*Math.cos(v),h.y=e*Math.sin(v),d.subVectors(u,h).normalize(),l.push(d.x,d.y,d.z),c.push(m/i),c.push(f/n)}for(let f=1;f<=n;f++)for(let m=1;m<=i;m++){let v=(i+1)*f+m-1,g=(i+1)*(f-1)+m-1,p=(i+1)*(f-1)+m,b=(i+1)*f+m;a.push(v,g,b),a.push(g,p,b)}this.setIndex(a),this.setAttribute("position",new We(o,3)),this.setAttribute("normal",new We(l,3)),this.setAttribute("uv",new We(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var Ua=class r extends ct{constructor(e=new El(new A(-1,-1,0),new A(-1,1,0),new A(1,1,0)),t=64,n=1,i=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:i,closed:s};let a=e.computeFrenetFrames(t,s);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new A,l=new A,c=new oe,h=new A,u=[],d=[],f=[],m=[];v(),this.setIndex(m),this.setAttribute("position",new We(u,3)),this.setAttribute("normal",new We(d,3)),this.setAttribute("uv",new We(f,2));function v(){for(let x=0;x<t;x++)g(x);g(s===!1?t:0),b(),p()}function g(x){h=e.getPointAt(x/t,h);let y=a.normals[x],w=a.binormals[x];for(let S=0;S<=i;S++){let T=S/i*Math.PI*2,N=Math.sin(T),_=-Math.cos(T);l.x=_*y.x+N*w.x,l.y=_*y.y+N*w.y,l.z=_*y.z+N*w.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function p(){for(let x=1;x<=t;x++)for(let y=1;y<=i;y++){let w=(i+1)*(x-1)+(y-1),S=(i+1)*x+(y-1),T=(i+1)*x+y,N=(i+1)*(x-1)+y;m.push(w,S,N),m.push(S,T,N)}}function b(){for(let x=0;x<=t;x++)for(let y=0;y<=i;y++)c.x=x/t,c.y=y/i,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new r(new Jh[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};var Ll=class extends ft{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Xe=class extends Ln{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new we(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new we(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Eu,this.normalScale=new oe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Jt=class extends Xe{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new oe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Kt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new we(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new we(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new we(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Il=class extends Ln{constructor(e){super(),this.isMeshNormalMaterial=!0,this.type="MeshNormalMaterial",this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Eu,this.normalScale=new oe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(e)}copy(e){return super.copy(e),this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.flatShading=e.flatShading,this}};function $o(r,e,t){return!r||!t&&r.constructor===e?r:typeof e.BYTES_PER_ELEMENT=="number"?new e(r):Array.prototype.slice.call(r)}function O1(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}function U1(r){function e(i,s){return r[i]-r[s]}let t=r.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function Wp(r,e,t){let n=r.length,i=new r.constructor(n);for(let s=0,a=0;a!==n;++s){let o=t[s]*e;for(let l=0;l!==e;++l)i[a++]=r[o+l]}return i}function ym(r,e,t,n){let i=1,s=r[0];for(;s!==void 0&&s[n]===void 0;)s=r[i++];if(s===void 0)return;let a=s[n];if(a!==void 0)if(Array.isArray(a))do a=s[n],a!==void 0&&(e.push(s.time),t.push.apply(t,a)),s=r[i++];while(s!==void 0);else if(a.toArray!==void 0)do a=s[n],a!==void 0&&(e.push(s.time),a.toArray(t,t.length)),s=r[i++];while(s!==void 0);else do a=s[n],a!==void 0&&(e.push(s.time),t.push(a)),s=r[i++];while(s!==void 0)}var rs=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],s=t[n-1];e:{t:{let a;n:{i:if(!(e<i)){for(let o=n+2;;){if(i===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=t[++n],e<i)break t}a=t.length;break n}if(!(e>=s)){let o=t[1];e<o&&(n=2,s=o);for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=s,s=t[--n-1],e>=s)break t}a=n,n=0;break n}break e}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(i=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i;for(let a=0;a!==i;++a)t[a]=n[s+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},nu=class extends rs{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:fr,endingEnd:fr}}intervalChanged_(e,t,n){let i=this.parameterPositions,s=e-2,a=e+1,o=i[s],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case pr:s=e,o=2*t-n;break;case nl:s=i.length-2,o=t+i[s]-i[s+1];break;default:s=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case pr:a=e,l=2*n-t;break;case nl:a=1,l=n+i[1]-i[0];break;default:a=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=s*h,this._offsetNext=a*h}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,m=(n-t)/(i-t),v=m*m,g=v*m,p=-d*g+2*d*v-d*m,b=(1+d)*g+(-1.5-2*d)*v+(-.5+d)*m+1,x=(-1-f)*g+(1.5+f)*v+.5*m,y=f*g-f*v;for(let w=0;w!==o;++w)s[w]=p*a[h+w]+b*a[c+w]+x*a[l+w]+y*a[u+w];return s}},Dl=class extends rs{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(i-t),u=1-h;for(let d=0;d!==o;++d)s[d]=a[c+d]*u+a[l+d]*h;return s}},iu=class extends rs{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},qn=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=$o(t,this.TimeBufferType),this.values=$o(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:$o(e.times,Array),values:$o(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new iu(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Dl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new nu(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case wr:t=this.InterpolantFactoryMethodDiscrete;break;case ks:t=this.InterpolantFactoryMethodLinear;break;case Kc:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return wr;case this.InterpolantFactoryMethodLinear:return ks;case this.InterpolantFactoryMethodSmooth:return Kc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){let n=this.times,i=n.length,s=0,a=i-1;for(;s!==i&&n[s]<e;)++s;for(;a!==-1&&n[a]>t;)--a;if(++a,s!==0||a!==i){s>=a&&(a=Math.max(a,1),s=a-1);let o=this.getValueSize();this.times=n.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==s;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(i!==void 0&&O1(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Kc,s=e.length-1,a=1;for(let o=1;o<s;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(i)l=!0;else{let u=o*n,d=u-n,f=u+n;for(let m=0;m!==n;++m){let v=t[u+m];if(v!==t[d+m]||v!==t[f+m]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)t[d+f]=t[u+f]}++a}}if(s>0){e[a]=e[s];for(let o=s*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}};qn.prototype.TimeBufferType=Float32Array;qn.prototype.ValueBufferType=Float32Array;qn.prototype.DefaultInterpolation=ks;var as=class extends qn{};as.prototype.ValueTypeName="bool";as.prototype.ValueBufferType=Array;as.prototype.DefaultInterpolation=wr;as.prototype.InterpolantFactoryMethodLinear=void 0;as.prototype.InterpolantFactoryMethodSmooth=void 0;var Nl=class extends qn{};Nl.prototype.ValueTypeName="color";var Fi=class extends qn{};Fi.prototype.ValueTypeName="number";var su=class extends rs{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(i-t),c=e*o;for(let h=c+o;c!==h;c+=4)xt.slerpFlat(s,0,a,c-o,a,c,l);return s}},Yn=class extends qn{InterpolantFactoryMethodLinear(e){return new su(this.times,this.values,this.getValueSize(),e)}};Yn.prototype.ValueTypeName="quaternion";Yn.prototype.DefaultInterpolation=ks;Yn.prototype.InterpolantFactoryMethodSmooth=void 0;var os=class extends qn{};os.prototype.ValueTypeName="string";os.prototype.ValueBufferType=Array;os.prototype.DefaultInterpolation=wr;os.prototype.InterpolantFactoryMethodLinear=void 0;os.prototype.InterpolantFactoryMethodSmooth=void 0;var si=class extends qn{};si.prototype.ValueTypeName="vector";var ls=class{constructor(e,t=-1,n,i=Su){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=Xn(),this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,i=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(F1(n[a]).scale(i));let s=new this(e.name,e.duration,t,e.blendMode);return s.uuid=e.uuid,s}static toJSON(e){let t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let s=0,a=n.length;s!==a;++s)t.push(qn.toJSON(n[s]));return i}static CreateFromMorphTargetSequence(e,t,n,i){let s=t.length,a=[];for(let o=0;o<s;o++){let l=[],c=[];l.push((o+s-1)%s,o,(o+1)%s),c.push(0,1,0);let h=U1(l);l=Wp(l,1,h),c=Wp(c,1,h),!i&&l[0]===0&&(l.push(s),c.push(c[0])),a.push(new Fi(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let i={},s=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],h=c.name.match(s);if(h&&h.length>1){let u=h[1],d=i[u];d||(i[u]=d=[]),d.push(c)}}let a=[];for(let o in i)a.push(this.CreateFromMorphTargetSequence(o,i[o],t,n));return a}static parseAnimation(e,t){if(!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(u,d,f,m,v){if(f.length!==0){let g=[],p=[];ym(f,g,p,m),g.length!==0&&v.push(new u(d,g,p))}},i=[],s=e.name||"default",a=e.fps||30,o=e.blendMode,l=e.length||-1,c=e.hierarchy||[];for(let u=0;u<c.length;u++){let d=c[u].keys;if(!(!d||d.length===0))if(d[0].morphTargets){let f={},m;for(m=0;m<d.length;m++)if(d[m].morphTargets)for(let v=0;v<d[m].morphTargets.length;v++)f[d[m].morphTargets[v]]=-1;for(let v in f){let g=[],p=[];for(let b=0;b!==d[m].morphTargets.length;++b){let x=d[m];g.push(x.time),p.push(x.morphTarget===v?1:0)}i.push(new Fi(".morphTargetInfluence["+v+"]",g,p))}l=f.length*a}else{let f=".bones["+t[u].name+"]";n(si,f+".position",d,"pos",i),n(Yn,f+".quaternion",d,"rot",i),n(si,f+".scale",d,"scl",i)}}return i.length===0?null:new this(s,l,i,o)}resetDuration(){let e=this.tracks,t=0;for(let n=0,i=e.length;n!==i;++n){let s=this.tracks[n];t=Math.max(t,s.times[s.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function k1(r){switch(r.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Fi;case"vector":case"vector2":case"vector3":case"vector4":return si;case"color":return Nl;case"quaternion":return Yn;case"bool":case"boolean":return as;case"string":return os}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+r)}function F1(r){if(r.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=k1(r.type);if(r.times===void 0){let t=[],n=[];ym(r.keys,t,n,"value"),r.times=t,r.values=n}return e.parse!==void 0?e.parse(r):new e(r.name,r.times,r.values,r.interpolation)}var es={enabled:!1,files:{},add:function(r,e){this.enabled!==!1&&(this.files[r]=e)},get:function(r){if(this.enabled!==!1)return this.files[r]},remove:function(r){delete this.files[r]},clear:function(){this.files={}}},ru=class{constructor(e,t,n){let i=this,s=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){o++,s===!1&&i.onStart!==void 0&&i.onStart(h,a,o),s=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],m=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return m}return null}}},B1=new ru,mi=class{constructor(e){this.manager=e!==void 0?e:B1,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,s){n.load(e,i,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};mi.DEFAULT_MATERIAL_NAME="__DEFAULT";var Pi={},au=class extends Error{constructor(e,t){super(e),this.response=t}},Ir=class extends mi{constructor(e){super(e)}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=es.get(e);if(s!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(s),this.manager.itemEnd(e)},0),s;if(Pi[e]!==void 0){Pi[e].push({onLoad:t,onProgress:n,onError:i});return}Pi[e]=[],Pi[e].push({onLoad:t,onProgress:n,onError:i});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Pi[e],u=c.body.getReader(),d=c.headers.get("Content-Length")||c.headers.get("X-File-Size"),f=d?parseInt(d):0,m=f!==0,v=0,g=new ReadableStream({start(p){b();function b(){u.read().then(({done:x,value:y})=>{if(x)p.close();else{v+=y.byteLength;let w=new ProgressEvent("progress",{lengthComputable:m,loaded:v,total:f});for(let S=0,T=h.length;S<T;S++){let N=h[S];N.onProgress&&N.onProgress(w)}p.enqueue(y),b()}})}}});return new Response(g)}else throw new au(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o===void 0)return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(m=>f.decode(m))}}}).then(c=>{es.add(e,c);let h=Pi[e];delete Pi[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=Pi[e];if(h===void 0)throw this.manager.itemError(e),c;delete Pi[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var ou=class extends mi{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,a=es.get(e);if(a!==void 0)return s.manager.itemStart(e),setTimeout(function(){t&&t(a),s.manager.itemEnd(e)},0),a;let o=_a("img");function l(){h(),es.add(e,this),t&&t(this),s.manager.itemEnd(e)}function c(u){h(),i&&i(u),s.manager.itemError(e),s.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),s.manager.itemStart(e),o.src=e,o}};var Ol=class extends mi{constructor(e){super(e)}load(e,t,n,i){let s=this,a=new fi,o=new Ir(this.manager);return o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(s.withCredentials),o.load(e,function(l){let c;try{c=s.parse(l)}catch(h){if(i!==void 0)i(h);else{console.error(h);return}}c.image!==void 0?a.image=c.image:c.data!==void 0&&(a.image.width=c.width,a.image.height=c.height,a.image.data=c.data),a.wrapS=c.wrapS!==void 0?c.wrapS:Tn,a.wrapT=c.wrapT!==void 0?c.wrapT:Tn,a.magFilter=c.magFilter!==void 0?c.magFilter:Mt,a.minFilter=c.minFilter!==void 0?c.minFilter:Mt,a.anisotropy=c.anisotropy!==void 0?c.anisotropy:1,c.colorSpace!==void 0?a.colorSpace=c.colorSpace:c.encoding!==void 0&&(a.encoding=c.encoding),c.flipY!==void 0&&(a.flipY=c.flipY),c.format!==void 0&&(a.format=c.format),c.type!==void 0&&(a.type=c.type),c.mipmaps!==void 0&&(a.mipmaps=c.mipmaps,a.minFilter=Ui),c.mipmapCount===1&&(a.minFilter=Mt),c.generateMipmaps!==void 0&&(a.generateMipmaps=c.generateMipmaps),a.needsUpdate=!0,t&&t(a,c)},n,i),a}},cs=class extends mi{constructor(e){super(e)}load(e,t,n,i){let s=new Zt,a=new ou(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){s.image=o,s.needsUpdate=!0,t!==void 0&&t(s)},n,i),s}},Dr=class extends Nt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new we(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}},Ul=class extends Dr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Nt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new we(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Eh=new Me,Xp=new A,jp=new A,ka=class{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new oe(512,512),this.map=null,this.mapPass=null,this.matrix=new Me,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new wa,this._frameExtents=new oe(1,1),this._viewportCount=1,this._viewports=[new dt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;Xp.setFromMatrixPosition(e.matrixWorld),t.position.copy(Xp),jp.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(jp),t.updateMatrixWorld(),Eh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Eh),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Eh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},lu=class extends ka{constructor(){super(new Wt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,n=Sr*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height,s=e.distance||t.far;(n!==t.fov||i!==t.aspect||s!==t.far)&&(t.fov=n,t.aspect=i,t.far=s,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},kl=class extends Dr{constructor(e,t,n=0,i=Math.PI/3,s=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Nt.DEFAULT_UP),this.updateMatrix(),this.target=new Nt,this.distance=n,this.angle=i,this.penumbra=s,this.decay=a,this.map=null,this.shadow=new lu}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},qp=new Me,ua=new A,Th=new A,cu=class extends ka{constructor(){super(new Wt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new oe(4,2),this._viewportCount=6,this._viewports=[new dt(2,1,1,1),new dt(0,1,1,1),new dt(3,1,1,1),new dt(1,1,1,1),new dt(3,0,1,1),new dt(1,0,1,1)],this._cubeDirections=[new A(1,0,0),new A(-1,0,0),new A(0,0,1),new A(0,0,-1),new A(0,1,0),new A(0,-1,0)],this._cubeUps=[new A(0,1,0),new A(0,1,0),new A(0,1,0),new A(0,1,0),new A(0,0,1),new A(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,i=this.matrix,s=e.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),ua.setFromMatrixPosition(e.matrixWorld),n.position.copy(ua),Th.copy(n.position),Th.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Th),n.updateMatrixWorld(),i.makeTranslation(-ua.x,-ua.y,-ua.z),qp.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(qp)}},Nr=class extends Dr{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new cu}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},hu=class extends ka{constructor(){super(new ss(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Or=class extends Dr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Nt.DEFAULT_UP),this.updateMatrix(),this.target=new Nt,this.shadow=new hu}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var hs=class{static decodeText(e){if(typeof TextDecoder<"u")return new TextDecoder().decode(e);let t="";for(let n=0,i=e.length;n<i;n++)t+=String.fromCharCode(e[n]);try{return decodeURIComponent(escape(t))}catch{return t}}static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Fl=class extends mi{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,a=es.get(e);if(a!==void 0){if(s.manager.itemStart(e),a.then){a.then(c=>{t&&t(c),s.manager.itemEnd(e)}).catch(c=>{i&&i(c)});return}return setTimeout(function(){t&&t(a),s.manager.itemEnd(e)},0),a}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader;let l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(s.options,{colorSpaceConversion:"none"}))}).then(function(c){return es.add(e,c),t&&t(c),s.manager.itemEnd(e),c}).catch(function(c){i&&i(c),es.remove(e),s.manager.itemError(e),s.manager.itemEnd(e)});es.add(e,l),s.manager.itemStart(e)}};var Ur=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Yp(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=Yp();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}};function Yp(){return(typeof performance>"u"?Date:performance).now()}var uu=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let i,s,a;switch(t){case"quaternion":i=this._slerp,s=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,s=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,s=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=s,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,i=this.valueSize,s=e*i+i,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==i;++o)n[s+o]=n[o];a=t}else{a+=t;let o=t/a;this._mixBufferRegion(n,s,0,o,i)}this.cumulativeWeight=a}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,i,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,i=e*t+t,s=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,s<1){let l=t*this._origIndex;this._mixBufferRegion(n,i,l,1-s,t)}a>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*t,1,t);for(let l=t,c=t+t;l!==c;++l)if(n[l]!==n[l+t]){o.setValue(n,i);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,i=n*this._origIndex;e.getValue(t,i);for(let s=n,a=i;s!==a;++s)t[s]=t[i+s%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,i,s){if(i>=.5)for(let a=0;a!==s;++a)e[t+a]=e[n+a]}_slerp(e,t,n,i){xt.slerpFlat(e,t,e,t,e,n,i)}_slerpAdditive(e,t,n,i,s){let a=this._workIndex*s;xt.multiplyQuaternionsFlat(e,a,e,t,e,n),xt.slerpFlat(e,t,e,t,e,a,i)}_lerp(e,t,n,i,s){let a=1-i;for(let o=0;o!==s;++o){let l=t+o;e[l]=e[l]*a+e[n+o]*i}}_lerpAdditive(e,t,n,i,s){for(let a=0;a!==s;++a){let o=t+a;e[o]=e[o]+e[n+a]*i}}},Pu="\\[\\]\\.:\\/",z1=new RegExp("["+Pu+"]","g"),Lu="[^"+Pu+"]",H1="[^"+Pu.replace("\\.","")+"]",G1=/((?:WC+[\/:])*)/.source.replace("WC",Lu),V1=/(WCOD+)?/.source.replace("WCOD",H1),W1=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Lu),X1=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Lu),j1=new RegExp("^"+G1+V1+W1+X1+"$"),q1=["material","materials","bones","map"],du=class{constructor(e,t,n){let i=n||bt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},bt=class r{constructor(e,t,n){this.path=t,this.parsedPath=n||r.parseTrackName(t),this.node=r.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new r.Composite(e,t,n):new r(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(z1,"")}static parseTrackName(e){let t=j1.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);q1.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let a=0;a<s.length;a++){let o=s[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,s=t.propertyIndex;if(e||(e=r.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[i];if(a===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};bt.Composite=du;bt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};bt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};bt.prototype.GetterByBindingType=[bt.prototype._getValue_direct,bt.prototype._getValue_array,bt.prototype._getValue_arrayElement,bt.prototype._getValue_toArray];bt.prototype.SetterByBindingTypeAndVersioning=[[bt.prototype._setValue_direct,bt.prototype._setValue_direct_setNeedsUpdate,bt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[bt.prototype._setValue_array,bt.prototype._setValue_array_setNeedsUpdate,bt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[bt.prototype._setValue_arrayElement,bt.prototype._setValue_arrayElement_setNeedsUpdate,bt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[bt.prototype._setValue_fromArray,bt.prototype._setValue_fromArray_setNeedsUpdate,bt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var fu=class{constructor(e,t,n=null,i=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=i;let s=t.tracks,a=s.length,o=new Array(a),l={endingStart:fr,endingEnd:fr};for(let c=0;c!==a;++c){let h=s[c].createInterpolant(null);o[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=zg,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n){if(e.fadeOut(t),this.fadeIn(t),n){let i=this._clip.duration,s=e._clip.duration,a=s/i,o=i/s;e.warp(1,a,t),this.warp(o,1,t)}return this}crossFadeTo(e,t,n){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let i=this._mixer,s=i.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=i._lendControlInterpolant(),this._timeScaleInterpolant=o);let l=o.parameterPositions,c=o.sampleValues;return l[0]=s,l[1]=s+n,c[0]=e/a,c[1]=t/a,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,i){if(!this.enabled){this._updateWeight(e);return}let s=this._startTime;if(s!==null){let l=(e-s)*n;l<0||n===0?t=0:(this._startTime=null,t=n*l)}t*=this._updateTimeScale(e);let a=this._updateTime(t),o=this._updateWeight(e);if(o>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case Gg:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulateAdditive(o);break;case Su:default:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulate(i,o)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopWarping(),t===0?this.paused=!0:this.timeScale=t)}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,i=this.time+e,s=this._loopCount,a=n===Hg;if(e===0)return s===-1?i:a&&(s&1)===1?t-i:i;if(n===Bg){s===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(i>=t)i=t;else if(i<0)i=0;else{this.time=i;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(s===-1&&(e>=0?(s=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),i>=t||i<0){let o=Math.floor(i/t);i-=t*o,s+=Math.abs(o);let l=this.repetitions-s;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=e>0?t:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(l===1){let c=e<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=s,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this.time=i;if(a&&(s&1)===1)return t-i}return i}_setEndings(e,t,n){let i=this._interpolantSettings;n?(i.endingStart=pr,i.endingEnd=pr):(e?i.endingStart=this.zeroSlopeAtStart?pr:fr:i.endingStart=nl,t?i.endingEnd=this.zeroSlopeAtEnd?pr:fr:i.endingEnd=nl)}_scheduleFading(e,t,n){let i=this._mixer,s=i.time,a=this._weightInterpolant;a===null&&(a=i._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,l=a.sampleValues;return o[0]=s,l[0]=t,o[1]=s+e,l[1]=n,this}},Y1=new Float32Array(1),Bl=class extends ii{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(e,t){let n=e._localRoot||this._root,i=e._clip.tracks,s=i.length,a=e._propertyBindings,o=e._interpolants,l=n.uuid,c=this._bindingsByRootAndName,h=c[l];h===void 0&&(h={},c[l]=h);for(let u=0;u!==s;++u){let d=i[u],f=d.name,m=h[f];if(m!==void 0)++m.referenceCount,a[u]=m;else{if(m=a[u],m!==void 0){m._cacheIndex===null&&(++m.referenceCount,this._addInactiveBinding(m,l,f));continue}let v=t&&t._propertyBindings[u].binding.parsedPath;m=new uu(bt.create(n,f,v),d.ValueTypeName,d.getValueSize()),++m.referenceCount,this._addInactiveBinding(m,l,f),a[u]=m}o[u].resultBuffer=m.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let n=(e._localRoot||this._root).uuid,i=e._clip.uuid,s=this._actionsByClip[i];this._bindAction(e,s&&s.knownActions[0]),this._addInactiveAction(e,i,n)}let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let s=t[n];s.useCount++===0&&(this._lendBinding(s),s.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let s=t[n];--s.useCount===0&&(s.restoreOriginalState(),this._takeBackBinding(s))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let i=this._actions,s=this._actionsByClip,a=s[t];if(a===void 0)a={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,s[t]=a;else{let o=a.knownActions;e._byClipCacheIndex=o.length,o.push(e)}e._cacheIndex=i.length,i.push(e),a.actionByRoot[n]=e}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],i=e._cacheIndex;n._cacheIndex=i,t[i]=n,t.pop(),e._cacheIndex=null;let s=e._clip.uuid,a=this._actionsByClip,o=a[s],l=o.knownActions,c=l[l.length-1],h=e._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),e._byClipCacheIndex=null;let u=o.actionByRoot,d=(e._localRoot||this._root).uuid;delete u[d],l.length===0&&delete a[s],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let s=t[n];--s.referenceCount===0&&this._removeInactiveBinding(s)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,i=this._nActiveActions++,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,i=--this._nActiveActions,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_addInactiveBinding(e,t,n){let i=this._bindingsByRootAndName,s=this._bindings,a=i[t];a===void 0&&(a={},i[t]=a),a[n]=e,e._cacheIndex=s.length,s.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,i=n.rootNode.uuid,s=n.path,a=this._bindingsByRootAndName,o=a[i],l=t[t.length-1],c=e._cacheIndex;l._cacheIndex=c,t[c]=l,t.pop(),delete o[s],Object.keys(o).length===0&&delete a[i]}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,i=this._nActiveBindings++,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,i=--this._nActiveBindings,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new Dl(new Float32Array(2),new Float32Array(2),1,Y1),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,i=--this._nActiveControlInterpolants,s=t[i];e.__cacheIndex=i,t[i]=e,s.__cacheIndex=n,t[n]=s}clipAction(e,t,n){let i=t||this._root,s=i.uuid,a=typeof e=="string"?ls.findByName(i,e):e,o=a!==null?a.uuid:e,l=this._actionsByClip[o],c=null;if(n===void 0&&(a!==null?n=a.blendMode:n=Su),l!==void 0){let u=l.actionByRoot[s];if(u!==void 0&&u.blendMode===n)return u;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;let h=new fu(this,a,t,n);return this._bindAction(h,c),this._addInactiveAction(h,o,s),h}existingAction(e,t){let n=t||this._root,i=n.uuid,s=typeof e=="string"?ls.findByName(n,e):e,a=s?s.uuid:e,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[i]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,i=this.time+=e,s=Math.sign(e),a=this._accuIndex^=1;for(let c=0;c!==n;++c)t[c]._update(i,e,s,a);let o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,i=this._actionsByClip,s=i[n];if(s!==void 0){let a=s.knownActions;for(let o=0,l=a.length;o!==l;++o){let c=a[o];this._deactivateAction(c);let h=c._cacheIndex,u=t[t.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,u._cacheIndex=h,t[h]=u,t.pop(),this._removeInactiveBindingsForAction(c)}delete i[n]}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let a in n){let o=n[a].actionByRoot,l=o[t];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}let i=this._bindingsByRootAndName,s=i[t];if(s!==void 0)for(let a in s){let o=s[a];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};var Bi=class{constructor(e,t,n=0,i=1/0){this.ray=new ki(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new Ma,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}intersectObject(e,t=!0,n=[]){return pu(e,this,n,t),n.sort(Kp),n}intersectObjects(e,t=!0,n=[]){for(let i=0,s=e.length;i<s;i++)pu(e[i],this,n,t);return n.sort(Kp),n}};function Kp(r,e){return r.distance-e.distance}function pu(r,e,t,n){if(r.layers.test(e.layers)&&r.raycast(e,t),n===!0){let i=r.children;for(let s=0,a=i.length;s<a;s++)pu(i[s],e,t,!0)}}var Fa=class{constructor(e=1,t=0,n=0){return this.radius=e,this.phi=t,this.theta=n,this}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(Kt(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:mu}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=mu);var _m={type:"change"},Iu={type:"start"},Mm={type:"end"},Kl=new ki,wm=new En,K1=Math.cos(70*jl.DEG2RAD),Zl=class extends ii{constructor(e,t){super(),this.object=e,this.domElement=t,this.domElement.style.touchAction="none",this.enabled=!0,this.target=new A,this.cursor=new A,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Vs.ROTATE,MIDDLE:Vs.DOLLY,RIGHT:Vs.PAN},this.touches={ONE:Ws.ROTATE,TWO:Ws.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this.getPolarAngle=function(){return o.phi},this.getAzimuthalAngle=function(){return o.theta},this.getDistance=function(){return this.object.position.distanceTo(this.target)},this.listenToKeyEvents=function(U){U.addEventListener("keydown",ae),this._domElementKeyEvents=U},this.stopListenToKeyEvents=function(){this._domElementKeyEvents.removeEventListener("keydown",ae),this._domElementKeyEvents=null},this.saveState=function(){n.target0.copy(n.target),n.position0.copy(n.object.position),n.zoom0=n.object.zoom},this.reset=function(){n.target.copy(n.target0),n.object.position.copy(n.position0),n.object.zoom=n.zoom0,n.object.updateProjectionMatrix(),n.dispatchEvent(_m),n.update(),s=i.NONE},this.update=function(){let U=new A,fe=new xt().setFromUnitVectors(e.up,new A(0,1,0)),Ie=fe.clone().invert(),Ee=new A,he=new xt,V=new A,me=2*Math.PI;return function(Ge=null){let He=n.object.position;U.copy(He).sub(n.target),U.applyQuaternion(fe),o.setFromVector3(U),n.autoRotate&&s===i.NONE&&P(M(Ge)),n.enableDamping?(o.theta+=l.theta*n.dampingFactor,o.phi+=l.phi*n.dampingFactor):(o.theta+=l.theta,o.phi+=l.phi);let nt=n.minAzimuthAngle,it=n.maxAzimuthAngle;isFinite(nt)&&isFinite(it)&&(nt<-Math.PI?nt+=me:nt>Math.PI&&(nt-=me),it<-Math.PI?it+=me:it>Math.PI&&(it-=me),nt<=it?o.theta=Math.max(nt,Math.min(it,o.theta)):o.theta=o.theta>(nt+it)/2?Math.max(nt,o.theta):Math.min(it,o.theta)),o.phi=Math.max(n.minPolarAngle,Math.min(n.maxPolarAngle,o.phi)),o.makeSafe(),n.enableDamping===!0?n.target.addScaledVector(h,n.dampingFactor):n.target.add(h),n.target.sub(n.cursor),n.target.clampLength(n.minTargetRadius,n.maxTargetRadius),n.target.add(n.cursor),n.zoomToCursor&&S||n.object.isOrthographicCamera?o.radius=R(o.radius):o.radius=R(o.radius*c),U.setFromSpherical(o),U.applyQuaternion(Ie),He.copy(n.target).add(U),n.object.lookAt(n.target),n.enableDamping===!0?(l.theta*=1-n.dampingFactor,l.phi*=1-n.dampingFactor,h.multiplyScalar(1-n.dampingFactor)):(l.set(0,0,0),h.set(0,0,0));let kt=!1;if(n.zoomToCursor&&S){let Gt=null;if(n.object.isPerspectiveCamera){let lt=U.length();Gt=R(lt*c);let qt=lt-Gt;n.object.position.addScaledVector(y,qt),n.object.updateMatrixWorld()}else if(n.object.isOrthographicCamera){let lt=new A(w.x,w.y,0);lt.unproject(n.object),n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/c)),n.object.updateProjectionMatrix(),kt=!0;let qt=new A(w.x,w.y,0);qt.unproject(n.object),n.object.position.sub(qt).add(lt),n.object.updateMatrixWorld(),Gt=U.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),n.zoomToCursor=!1;Gt!==null&&(this.screenSpacePanning?n.target.set(0,0,-1).transformDirection(n.object.matrix).multiplyScalar(Gt).add(n.object.position):(Kl.origin.copy(n.object.position),Kl.direction.set(0,0,-1).transformDirection(n.object.matrix),Math.abs(n.object.up.dot(Kl.direction))<K1?e.lookAt(n.target):(wm.setFromNormalAndCoplanarPoint(n.object.up,n.target),Kl.intersectPlane(wm,n.target))))}else n.object.isOrthographicCamera&&(n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/c)),n.object.updateProjectionMatrix(),kt=!0);return c=1,S=!1,kt||Ee.distanceToSquared(n.object.position)>a||8*(1-he.dot(n.object.quaternion))>a||V.distanceToSquared(n.target)>0?(n.dispatchEvent(_m),Ee.copy(n.object.position),he.copy(n.object.quaternion),V.copy(n.target),!0):!1}}(),this.dispose=function(){n.domElement.removeEventListener("contextmenu",ke),n.domElement.removeEventListener("pointerdown",D),n.domElement.removeEventListener("pointercancel",K),n.domElement.removeEventListener("wheel",ue),n.domElement.removeEventListener("pointermove",C),n.domElement.removeEventListener("pointerup",K),n._domElementKeyEvents!==null&&(n._domElementKeyEvents.removeEventListener("keydown",ae),n._domElementKeyEvents=null)};let n=this,i={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},s=i.NONE,a=1e-6,o=new Fa,l=new Fa,c=1,h=new A,u=new oe,d=new oe,f=new oe,m=new oe,v=new oe,g=new oe,p=new oe,b=new oe,x=new oe,y=new A,w=new oe,S=!1,T=[],N={},_=!1;function M(U){return U!==null?2*Math.PI/60*n.autoRotateSpeed*U:2*Math.PI/60/60*n.autoRotateSpeed}function k(U){let fe=Math.abs(U*.01);return Math.pow(.95,n.zoomSpeed*fe)}function P(U){l.theta-=U}function W(U){l.phi-=U}let L=function(){let U=new A;return function(Ie,Ee){U.setFromMatrixColumn(Ee,0),U.multiplyScalar(-Ie),h.add(U)}}(),B=function(){let U=new A;return function(Ie,Ee){n.screenSpacePanning===!0?U.setFromMatrixColumn(Ee,1):(U.setFromMatrixColumn(Ee,0),U.crossVectors(n.object.up,U)),U.multiplyScalar(Ie),h.add(U)}}(),H=function(){let U=new A;return function(Ie,Ee){let he=n.domElement;if(n.object.isPerspectiveCamera){let V=n.object.position;U.copy(V).sub(n.target);let me=U.length();me*=Math.tan(n.object.fov/2*Math.PI/180),L(2*Ie*me/he.clientHeight,n.object.matrix),B(2*Ee*me/he.clientHeight,n.object.matrix)}else n.object.isOrthographicCamera?(L(Ie*(n.object.right-n.object.left)/n.object.zoom/he.clientWidth,n.object.matrix),B(Ee*(n.object.top-n.object.bottom)/n.object.zoom/he.clientHeight,n.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),n.enablePan=!1)}}();function j(U){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?c/=U:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function Q(U){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?c*=U:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function q(U,fe){if(!n.zoomToCursor)return;S=!0;let Ie=n.domElement.getBoundingClientRect(),Ee=U-Ie.left,he=fe-Ie.top,V=Ie.width,me=Ie.height;w.x=Ee/V*2-1,w.y=-(he/me)*2+1,y.set(w.x,w.y,1).unproject(n.object).sub(n.object.position).normalize()}function R(U){return Math.max(n.minDistance,Math.min(n.maxDistance,U))}function F(U){u.set(U.clientX,U.clientY)}function Y(U){q(U.clientX,U.clientX),p.set(U.clientX,U.clientY)}function O(U){m.set(U.clientX,U.clientY)}function X(U){d.set(U.clientX,U.clientY),f.subVectors(d,u).multiplyScalar(n.rotateSpeed);let fe=n.domElement;P(2*Math.PI*f.x/fe.clientHeight),W(2*Math.PI*f.y/fe.clientHeight),u.copy(d),n.update()}function ne(U){b.set(U.clientX,U.clientY),x.subVectors(b,p),x.y>0?j(k(x.y)):x.y<0&&Q(k(x.y)),p.copy(b),n.update()}function ve(U){v.set(U.clientX,U.clientY),g.subVectors(v,m).multiplyScalar(n.panSpeed),H(g.x,g.y),m.copy(v),n.update()}function ge(U){q(U.clientX,U.clientY),U.deltaY<0?Q(k(U.deltaY)):U.deltaY>0&&j(k(U.deltaY)),n.update()}function Pe(U){let fe=!1;switch(U.code){case n.keys.UP:U.ctrlKey||U.metaKey||U.shiftKey?W(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):H(0,n.keyPanSpeed),fe=!0;break;case n.keys.BOTTOM:U.ctrlKey||U.metaKey||U.shiftKey?W(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):H(0,-n.keyPanSpeed),fe=!0;break;case n.keys.LEFT:U.ctrlKey||U.metaKey||U.shiftKey?P(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):H(n.keyPanSpeed,0),fe=!0;break;case n.keys.RIGHT:U.ctrlKey||U.metaKey||U.shiftKey?P(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):H(-n.keyPanSpeed,0),fe=!0;break}fe&&(U.preventDefault(),n.update())}function ye(U){if(T.length===1)u.set(U.pageX,U.pageY);else{let fe=Se(U),Ie=.5*(U.pageX+fe.x),Ee=.5*(U.pageY+fe.y);u.set(Ie,Ee)}}function Ce(U){if(T.length===1)m.set(U.pageX,U.pageY);else{let fe=Se(U),Ie=.5*(U.pageX+fe.x),Ee=.5*(U.pageY+fe.y);m.set(Ie,Ee)}}function je(U){let fe=Se(U),Ie=U.pageX-fe.x,Ee=U.pageY-fe.y,he=Math.sqrt(Ie*Ie+Ee*Ee);p.set(0,he)}function $(U){n.enableZoom&&je(U),n.enablePan&&Ce(U)}function at(U){n.enableZoom&&je(U),n.enableRotate&&ye(U)}function Ue(U){if(T.length==1)d.set(U.pageX,U.pageY);else{let Ie=Se(U),Ee=.5*(U.pageX+Ie.x),he=.5*(U.pageY+Ie.y);d.set(Ee,he)}f.subVectors(d,u).multiplyScalar(n.rotateSpeed);let fe=n.domElement;P(2*Math.PI*f.x/fe.clientHeight),W(2*Math.PI*f.y/fe.clientHeight),u.copy(d)}function ze(U){if(T.length===1)v.set(U.pageX,U.pageY);else{let fe=Se(U),Ie=.5*(U.pageX+fe.x),Ee=.5*(U.pageY+fe.y);v.set(Ie,Ee)}g.subVectors(v,m).multiplyScalar(n.panSpeed),H(g.x,g.y),m.copy(v)}function pe(U){let fe=Se(U),Ie=U.pageX-fe.x,Ee=U.pageY-fe.y,he=Math.sqrt(Ie*Ie+Ee*Ee);b.set(0,he),x.set(0,Math.pow(b.y/p.y,n.zoomSpeed)),j(x.y),p.copy(b);let V=(U.pageX+fe.x)*.5,me=(U.pageY+fe.y)*.5;q(V,me)}function ut(U){n.enableZoom&&pe(U),n.enablePan&&ze(U)}function Ne(U){n.enableZoom&&pe(U),n.enableRotate&&Ue(U)}function D(U){n.enabled!==!1&&(T.length===0&&(n.domElement.setPointerCapture(U.pointerId),n.domElement.addEventListener("pointermove",C),n.domElement.addEventListener("pointerup",K)),Fe(U),U.pointerType==="touch"?be(U):de(U))}function C(U){n.enabled!==!1&&(U.pointerType==="touch"?re(U):le(U))}function K(U){De(U),T.length===0&&(n.domElement.releasePointerCapture(U.pointerId),n.domElement.removeEventListener("pointermove",C),n.domElement.removeEventListener("pointerup",K)),n.dispatchEvent(Mm),s=i.NONE}function de(U){let fe;switch(U.button){case 0:fe=n.mouseButtons.LEFT;break;case 1:fe=n.mouseButtons.MIDDLE;break;case 2:fe=n.mouseButtons.RIGHT;break;default:fe=-1}switch(fe){case Vs.DOLLY:if(n.enableZoom===!1)return;Y(U),s=i.DOLLY;break;case Vs.ROTATE:if(U.ctrlKey||U.metaKey||U.shiftKey){if(n.enablePan===!1)return;O(U),s=i.PAN}else{if(n.enableRotate===!1)return;F(U),s=i.ROTATE}break;case Vs.PAN:if(U.ctrlKey||U.metaKey||U.shiftKey){if(n.enableRotate===!1)return;F(U),s=i.ROTATE}else{if(n.enablePan===!1)return;O(U),s=i.PAN}break;default:s=i.NONE}s!==i.NONE&&n.dispatchEvent(Iu)}function le(U){switch(s){case i.ROTATE:if(n.enableRotate===!1)return;X(U);break;case i.DOLLY:if(n.enableZoom===!1)return;ne(U);break;case i.PAN:if(n.enablePan===!1)return;ve(U);break}}function ue(U){n.enabled===!1||n.enableZoom===!1||s!==i.NONE||(U.preventDefault(),n.dispatchEvent(Iu),ge(E(U)),n.dispatchEvent(Mm))}function E(U){let fe=U.deltaMode,Ie={clientX:U.clientX,clientY:U.clientY,deltaY:U.deltaY};switch(fe){case 1:Ie.deltaY*=16;break;case 2:Ie.deltaY*=100;break}return U.ctrlKey&&!_&&(Ie.deltaY*=10),Ie}function G(U){U.key==="Control"&&(_=!0,document.addEventListener("keyup",se,{passive:!0,capture:!0}))}function se(U){U.key==="Control"&&(_=!1,document.removeEventListener("keyup",se,{passive:!0,capture:!0}))}function ae(U){n.enabled===!1||n.enablePan===!1||Pe(U)}function be(U){switch(Ae(U),T.length){case 1:switch(n.touches.ONE){case Ws.ROTATE:if(n.enableRotate===!1)return;ye(U),s=i.TOUCH_ROTATE;break;case Ws.PAN:if(n.enablePan===!1)return;Ce(U),s=i.TOUCH_PAN;break;default:s=i.NONE}break;case 2:switch(n.touches.TWO){case Ws.DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;$(U),s=i.TOUCH_DOLLY_PAN;break;case Ws.DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;at(U),s=i.TOUCH_DOLLY_ROTATE;break;default:s=i.NONE}break;default:s=i.NONE}s!==i.NONE&&n.dispatchEvent(Iu)}function re(U){switch(Ae(U),s){case i.TOUCH_ROTATE:if(n.enableRotate===!1)return;Ue(U),n.update();break;case i.TOUCH_PAN:if(n.enablePan===!1)return;ze(U),n.update();break;case i.TOUCH_DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;ut(U),n.update();break;case i.TOUCH_DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;Ne(U),n.update();break;default:s=i.NONE}}function ke(U){n.enabled!==!1&&U.preventDefault()}function Fe(U){T.push(U.pointerId)}function De(U){delete N[U.pointerId];for(let fe=0;fe<T.length;fe++)if(T[fe]==U.pointerId){T.splice(fe,1);return}}function Ae(U){let fe=N[U.pointerId];fe===void 0&&(fe=new oe,N[U.pointerId]=fe),fe.set(U.pageX,U.pageY)}function Se(U){let fe=U.pointerId===T[0]?T[1]:T[0];return N[fe]}n.domElement.addEventListener("contextmenu",ke),n.domElement.addEventListener("pointerdown",D),n.domElement.addEventListener("pointercancel",K),n.domElement.addEventListener("wheel",ue,{passive:!1}),document.addEventListener("keydown",G,{passive:!0,capture:!0}),this.update()}};var Ga=class extends Ol{constructor(e){super(e),this.type=Rt}parse(e){let a=function(N,_){switch(N){case 1:throw new Error("THREE.RGBELoader: Read Error: "+(_||""));case 2:throw new Error("THREE.RGBELoader: Write Error: "+(_||""));case 3:throw new Error("THREE.RGBELoader: Bad File Format: "+(_||""));default:case 4:throw new Error("THREE.RGBELoader: Memory Error: "+(_||""))}},h=`
`,u=function(N,_,M){_=_||1024;let P=N.pos,W=-1,L=0,B="",H=String.fromCharCode.apply(null,new Uint16Array(N.subarray(P,P+128)));for(;0>(W=H.indexOf(h))&&L<_&&P<N.byteLength;)B+=H,L+=H.length,P+=128,H+=String.fromCharCode.apply(null,new Uint16Array(N.subarray(P,P+128)));return-1<W?(M!==!1&&(N.pos+=L+W+1),B+H.slice(0,W)):!1},d=function(N){let _=/^#\?(\S+)/,M=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,k=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,P=/^\s*FORMAT=(\S+)\s*$/,W=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,L={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0},B,H;for((N.pos>=N.byteLength||!(B=u(N)))&&a(1,"no header found"),(H=B.match(_))||a(3,"bad initial token"),L.valid|=1,L.programtype=H[1],L.string+=B+`
`;B=u(N),B!==!1;){if(L.string+=B+`
`,B.charAt(0)==="#"){L.comments+=B+`
`;continue}if((H=B.match(M))&&(L.gamma=parseFloat(H[1])),(H=B.match(k))&&(L.exposure=parseFloat(H[1])),(H=B.match(P))&&(L.valid|=2,L.format=H[1]),(H=B.match(W))&&(L.valid|=4,L.height=parseInt(H[1],10),L.width=parseInt(H[2],10)),L.valid&2&&L.valid&4)break}return L.valid&2||a(3,"missing format specifier"),L.valid&4||a(3,"missing image size specifier"),L},f=function(N,_,M){let k=_;if(k<8||k>32767||N[0]!==2||N[1]!==2||N[2]&128)return new Uint8Array(N);k!==(N[2]<<8|N[3])&&a(3,"wrong scanline width");let P=new Uint8Array(4*_*M);P.length||a(4,"unable to allocate buffer space");let W=0,L=0,B=4*k,H=new Uint8Array(4),j=new Uint8Array(B),Q=M;for(;Q>0&&L<N.byteLength;){L+4>N.byteLength&&a(1),H[0]=N[L++],H[1]=N[L++],H[2]=N[L++],H[3]=N[L++],(H[0]!=2||H[1]!=2||(H[2]<<8|H[3])!=k)&&a(3,"bad rgbe scanline format");let q=0,R;for(;q<B&&L<N.byteLength;){R=N[L++];let Y=R>128;if(Y&&(R-=128),(R===0||q+R>B)&&a(3,"bad scanline data"),Y){let O=N[L++];for(let X=0;X<R;X++)j[q++]=O}else j.set(N.subarray(L,L+R),q),q+=R,L+=R}let F=k;for(let Y=0;Y<F;Y++){let O=0;P[W]=j[Y+O],O+=k,P[W+1]=j[Y+O],O+=k,P[W+2]=j[Y+O],O+=k,P[W+3]=j[Y+O],W+=4}Q--}return P},m=function(N,_,M,k){let P=N[_+3],W=Math.pow(2,P-128)/255;M[k+0]=N[_+0]*W,M[k+1]=N[_+1]*W,M[k+2]=N[_+2]*W,M[k+3]=1},v=function(N,_,M,k){let P=N[_+3],W=Math.pow(2,P-128)/255;M[k+0]=Ha.toHalfFloat(Math.min(N[_+0]*W,65504)),M[k+1]=Ha.toHalfFloat(Math.min(N[_+1]*W,65504)),M[k+2]=Ha.toHalfFloat(Math.min(N[_+2]*W,65504)),M[k+3]=Ha.toHalfFloat(1)},g=new Uint8Array(e);g.pos=0;let p=d(g),b=p.width,x=p.height,y=f(g.subarray(g.pos),b,x),w,S,T;switch(this.type){case On:T=y.length/4;let N=new Float32Array(T*4);for(let M=0;M<T;M++)m(y,M*4,N,M*4);w=N,S=On;break;case Rt:T=y.length/4;let _=new Uint16Array(T*4);for(let M=0;M<T;M++)v(y,M*4,_,M*4);w=_,S=Rt;break;default:throw new Error("THREE.RGBELoader: Unsupported type: "+this.type)}return{width:b,height:x,data:w,header:p.string,gamma:p.gamma,exposure:p.exposure,type:S}}setDataType(e){return this.type=e,this}load(e,t,n,i){function s(a,o){switch(a.type){case On:case Rt:a.colorSpace=Dt,a.minFilter=Mt,a.magFilter=Mt,a.generateMipmaps=!1,a.flipY=!0;break}t&&t(a,o)}return super.load(e,s,n,i)}};var us={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var bn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Z1=new ss(-1,1,1,-1,0,1),Du=class extends ct{constructor(){super(),this.setAttribute("position",new We([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new We([0,2,0,0,2,0],2))}},J1=new Du,Zn=class{constructor(e){this._mesh=new Te(J1,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Z1)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Jl=class extends bn{constructor(e,t){super(),this.textureID=t!==void 0?t:"tDiffuse",e instanceof ft?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Xt.clone(e.uniforms),this.material=new ft({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new Zn(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var Va=class extends bn{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let i=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),s.buffers.stencil.setFunc(i.ALWAYS,a,4294967295),s.buffers.stencil.setClear(o),s.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(i.EQUAL,1,4294967295),s.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),s.buffers.stencil.setLocked(!0)}},Ql=class extends bn{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var $l=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new oe);this._width=n.width,this._height=n.height,t=new Et(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Rt}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Jl(us),this.copyPass.material.blending=nn,this.clock=new Ur}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let i=0,s=this.passes.length;i<s;i++){let a=this.passes[i];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),a.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),a.needsSwap){if(n){let o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}Va!==void 0&&(a instanceof Va?n=!0:a instanceof Ql&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new oe);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(n,i),this.renderTarget2.setSize(n,i);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(n,i)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var ec=class extends bn{constructor(e,t,n=null,i=null,s=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new we}render(e,t,n){let i=e.autoClear;e.autoClear=!1;let s,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor)),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=i}};var Wa={name:"GTAOShader",defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:"x",SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new oe},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new Me},cameraProjectionMatrixInverse:{value:new Me},cameraWorldMatrix:{value:new Me},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new A(-1,-1,-1)},sceneBoxMax:{value:new A(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;		
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif
		
		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition(const in vec2 screenPosition, const in float depth) {
			vec4 clipSpacePosition = vec4(vec3(screenPosition, depth) * 2.0 - 1.0, 1.0);
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {  
			return textureLod(tDepth, uv.xy, 0.0).DEPTH_SWIZZLING;
		}

		float fetchDepth(const ivec2 uv) {   
			return texelFetch(tDepth, uv.xy, 0).DEPTH_SWIZZLING;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}
		
		void main() {
			float depth = getDepth(vUv.xy);
			if (depth >= 1.0) {
				discard;
				return;
			}
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif
			
			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0, totalWeight = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {
				
				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w); 
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				vec3 viewDir = normalize(-viewPos.xyz);
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));
				
				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));
				
				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);	

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}		

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);		
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},Xa={name:"GTAODepthShader",defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},tc={name:"GTAOBlendShader",uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`};function Sm(r=5){let e=Math.floor(r)%2===0?Math.floor(r)+1:Math.floor(r),t=Q1(e),n=t.length,i=new Uint8Array(n*4);for(let a=0;a<n;++a){let o=t[a],l=2*Math.PI*o/n,c=new A(Math.cos(l),Math.sin(l),0).normalize();i[a*4]=(c.x*.5+.5)*255,i[a*4+1]=(c.y*.5+.5)*255,i[a*4+2]=127,i[a*4+3]=255}let s=new fi(i,e,e);return s.wrapS=Bt,s.wrapT=Bt,s.needsUpdate=!0,s}function Q1(r){let e=Math.floor(r)%2===0?Math.floor(r)+1:Math.floor(r),t=e*e,n=Array(t).fill(0),i=Math.floor(e/2),s=e-1;for(let a=1;a<=t;){if(i===-1&&s===e?(s=e-2,i=0):(s===e&&(s=0),i<0&&(i=e-1)),n[i*e+s]!==0){s-=2,i++;continue}else n[i*e+s]=a++;s++,i--}return n}var ja={name:"PoissonDenoiseShader",defines:{SAMPLES:16,SAMPLE_VECTORS:Nu(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new oe},cameraProjectionMatrixInverse:{value:new Me},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;
		
		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition(const in vec2 screenPosition, const in float depth) {
			vec4 clipSpacePosition = vec4(vec3(screenPosition, depth) * 2.0 - 1.0, 1.0);
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}
		
		float getDepth(const vec2 uv) {
		#if DEPTH_VALUE_SOURCE == 1    
			return textureLod(tDepth, uv.xy, 0.0).a;
		#else
			return textureLod(tDepth, uv.xy, 0.0).r;
		#endif
		}

		float fetchDepth(const ivec2 uv) {
			#if DEPTH_VALUE_SOURCE == 1    
				return texelFetch(tDepth, uv.xy, 0).a;
			#else
				return texelFetch(tDepth, uv.xy, 0).r;
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);
			
			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;
		
			denoised += w * neighborColor;
			totalWeight += w;
		}
		
		void main() {
			float depth = getDepth(vUv.xy);	
			vec3 viewNormal = getViewNormal(vUv);	
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);
		
			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}
		
			if (totalWeight > 0.) { 
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function Nu(r,e,t){let n=$1(r,e,t),i="vec3[SAMPLES](";for(let s=0;s<r;s++){let a=n[s];i+=`vec3(${a.x}, ${a.y}, ${a.z})${s<r-1?",":")"}`}return i}function $1(r,e,t){let n=[];for(let i=0;i<r;i++){let s=2*Math.PI*e*i/r,a=Math.pow(i/(r-1),t);n.push(new A(Math.cos(s),Math.sin(s),a))}return n}var nc=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}dot(e,t,n){return e[0]*t+e[1]*n}dot3(e,t,n,i){return e[0]*t+e[1]*n+e[2]*i}dot4(e,t,n,i,s){return e[0]*t+e[1]*n+e[2]*i+e[3]*s}noise(e,t){let n,i,s,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,l=Math.floor(e+o),c=Math.floor(t+o),h=(3-Math.sqrt(3))/6,u=(l+c)*h,d=l-u,f=c-u,m=e-d,v=t-f,g,p;m>v?(g=1,p=0):(g=0,p=1);let b=m-g+h,x=v-p+h,y=m-1+2*h,w=v-1+2*h,S=l&255,T=c&255,N=this.perm[S+this.perm[T]]%12,_=this.perm[S+g+this.perm[T+p]]%12,M=this.perm[S+1+this.perm[T+1]]%12,k=.5-m*m-v*v;k<0?n=0:(k*=k,n=k*k*this.dot(this.grad3[N],m,v));let P=.5-b*b-x*x;P<0?i=0:(P*=P,i=P*P*this.dot(this.grad3[_],b,x));let W=.5-y*y-w*w;return W<0?s=0:(W*=W,s=W*W*this.dot(this.grad3[M],y,w)),70*(n+i+s)}noise3d(e,t,n){let i,s,a,o,c=(e+t+n)*.3333333333333333,h=Math.floor(e+c),u=Math.floor(t+c),d=Math.floor(n+c),f=1/6,m=(h+u+d)*f,v=h-m,g=u-m,p=d-m,b=e-v,x=t-g,y=n-p,w,S,T,N,_,M;b>=x?x>=y?(w=1,S=0,T=0,N=1,_=1,M=0):b>=y?(w=1,S=0,T=0,N=1,_=0,M=1):(w=0,S=0,T=1,N=1,_=0,M=1):x<y?(w=0,S=0,T=1,N=0,_=1,M=1):b<y?(w=0,S=1,T=0,N=0,_=1,M=1):(w=0,S=1,T=0,N=1,_=1,M=0);let k=b-w+f,P=x-S+f,W=y-T+f,L=b-N+2*f,B=x-_+2*f,H=y-M+2*f,j=b-1+3*f,Q=x-1+3*f,q=y-1+3*f,R=h&255,F=u&255,Y=d&255,O=this.perm[R+this.perm[F+this.perm[Y]]]%12,X=this.perm[R+w+this.perm[F+S+this.perm[Y+T]]]%12,ne=this.perm[R+N+this.perm[F+_+this.perm[Y+M]]]%12,ve=this.perm[R+1+this.perm[F+1+this.perm[Y+1]]]%12,ge=.6-b*b-x*x-y*y;ge<0?i=0:(ge*=ge,i=ge*ge*this.dot3(this.grad3[O],b,x,y));let Pe=.6-k*k-P*P-W*W;Pe<0?s=0:(Pe*=Pe,s=Pe*Pe*this.dot3(this.grad3[X],k,P,W));let ye=.6-L*L-B*B-H*H;ye<0?a=0:(ye*=ye,a=ye*ye*this.dot3(this.grad3[ne],L,B,H));let Ce=.6-j*j-Q*Q-q*q;return Ce<0?o=0:(Ce*=Ce,o=Ce*Ce*this.dot3(this.grad3[ve],j,Q,q)),32*(i+s+a+o)}noise4d(e,t,n,i){let s=this.grad4,a=this.simplex,o=this.perm,l=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,h,u,d,f,m,v=(e+t+n+i)*l,g=Math.floor(e+v),p=Math.floor(t+v),b=Math.floor(n+v),x=Math.floor(i+v),y=(g+p+b+x)*c,w=g-y,S=p-y,T=b-y,N=x-y,_=e-w,M=t-S,k=n-T,P=i-N,W=_>M?32:0,L=_>k?16:0,B=M>k?8:0,H=_>P?4:0,j=M>P?2:0,Q=k>P?1:0,q=W+L+B+H+j+Q,R=a[q][0]>=3?1:0,F=a[q][1]>=3?1:0,Y=a[q][2]>=3?1:0,O=a[q][3]>=3?1:0,X=a[q][0]>=2?1:0,ne=a[q][1]>=2?1:0,ve=a[q][2]>=2?1:0,ge=a[q][3]>=2?1:0,Pe=a[q][0]>=1?1:0,ye=a[q][1]>=1?1:0,Ce=a[q][2]>=1?1:0,je=a[q][3]>=1?1:0,$=_-R+c,at=M-F+c,Ue=k-Y+c,ze=P-O+c,pe=_-X+2*c,ut=M-ne+2*c,Ne=k-ve+2*c,D=P-ge+2*c,C=_-Pe+3*c,K=M-ye+3*c,de=k-Ce+3*c,le=P-je+3*c,ue=_-1+4*c,E=M-1+4*c,G=k-1+4*c,se=P-1+4*c,ae=g&255,be=p&255,re=b&255,ke=x&255,Fe=o[ae+o[be+o[re+o[ke]]]]%32,De=o[ae+R+o[be+F+o[re+Y+o[ke+O]]]]%32,Ae=o[ae+X+o[be+ne+o[re+ve+o[ke+ge]]]]%32,Se=o[ae+Pe+o[be+ye+o[re+Ce+o[ke+je]]]]%32,U=o[ae+1+o[be+1+o[re+1+o[ke+1]]]]%32,fe=.6-_*_-M*M-k*k-P*P;fe<0?h=0:(fe*=fe,h=fe*fe*this.dot4(s[Fe],_,M,k,P));let Ie=.6-$*$-at*at-Ue*Ue-ze*ze;Ie<0?u=0:(Ie*=Ie,u=Ie*Ie*this.dot4(s[De],$,at,Ue,ze));let Ee=.6-pe*pe-ut*ut-Ne*Ne-D*D;Ee<0?d=0:(Ee*=Ee,d=Ee*Ee*this.dot4(s[Ae],pe,ut,Ne,D));let he=.6-C*C-K*K-de*de-le*le;he<0?f=0:(he*=he,f=he*he*this.dot4(s[Se],C,K,de,le));let V=.6-ue*ue-E*E-G*G-se*se;return V<0?m=0:(V*=V,m=V*V*this.dot4(s[U],ue,E,G,se)),27*(h+u+d+f+m)}};var Br=class r extends bn{constructor(e,t,n,i,s,a,o){super(),this.width=n!==void 0?n:512,this.height=i!==void 0?i:512,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=new Map,this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Sm(),this.pdNoiseTexture=this.generateNoise(),this.gtaoRenderTarget=new Et(this.width,this.height,{type:Rt}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new ft({defines:Object.assign({},Wa.defines),uniforms:Xt.clone(Wa.uniforms),vertexShader:Wa.vertexShader,fragmentShader:Wa.fragmentShader,blending:nn,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.definesPERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new Il,this.normalMaterial.blending=nn,this.pdMaterial=new ft({defines:Object.assign({},ja.defines),uniforms:Xt.clone(ja.uniforms),vertexShader:ja.vertexShader,fragmentShader:ja.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new ft({defines:Object.assign({},Xa.defines),uniforms:Xt.clone(Xa.uniforms),vertexShader:Xa.vertexShader,fragmentShader:Xa.fragmentShader,blending:nn}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new ft({uniforms:Xt.clone(us.uniforms),vertexShader:us.vertexShader,fragmentShader:us.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:Gl,blendDst:kr,blendEquation:Vn,blendSrcAlpha:Hl,blendDstAlpha:kr,blendEquationAlpha:Vn}),this.blendMaterial=new ft({uniforms:Xt.clone(tc.uniforms),vertexShader:tc.vertexShader,fragmentShader:tc.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:bu,blendSrc:Gl,blendDst:kr,blendEquation:Vn,blendSrcAlpha:Hl,blendDstAlpha:kr,blendEquationAlpha:Vn}),this.fsQuad=new Zn(null),this.originalClearColor=new we,this.setGBuffer(s?s.depthTexture:void 0,s?s.normalTexture:void 0),a!==void 0&&this.updateGtaoMaterial(a),o!==void 0&&this.updatePdMaterial(o)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this.fsQuad.dispose()}setGBuffer(e,t){e!==void 0?(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1):(this.depthTexture=new Ar,this.depthTexture.format=is,this.depthTexture.type=Ni,this.normalRenderTarget=new Et(this.width,this.height,{minFilter:_t,magFilter:_t,type:Rt,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0);let n=this.normalTexture?1:0,i=this.depthTexture===this.normalTexture?"w":"x";this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.defines.DEPTH_SWIZZLING=i,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.defines.DEPTH_SWIZZLING=i,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Nu(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,n){switch(this._renderGBuffer&&(this.overrideVisibility(),this.renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this.restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this.renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case r.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=n.texture,this.copyMaterial.blending=nn,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case r.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=nn,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case r.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=nn,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case r.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case r.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=nn,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case r.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=n.texture,this.copyMaterial.blending=nn,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}renderPass(e,t,n,i,s){e.getClearColor(this.originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,i!=null&&(e.setClearColor(i),e.setClearAlpha(s||0),e.clear()),this.fsQuad.material=t,this.fsQuad.render(e),e.autoClear=o,e.setClearColor(this.originalClearColor),e.setClearAlpha(a)}renderOverride(e,t,n,i,s){e.getClearColor(this.originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,i=t.clearColor||i,s=t.clearAlpha||s,i!=null&&(e.setClearColor(i),e.setClearAlpha(s||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this.originalClearColor),e.setClearAlpha(a)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(n){t.set(n,n.visible),(n.isPoints||n.isLine)&&(n.visible=!1)})}restoreVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(n){let i=t.get(n);n.visible=i}),t.clear()}generateNoise(e=64){let t=new nc,n=e*e*4,i=new Uint8Array(n);for(let a=0;a<e;a++)for(let o=0;o<e;o++){let l=a,c=o;i[(a*e+o)*4]=(t.noise(l,c)*.5+.5)*255,i[(a*e+o)*4+1]=(t.noise(l+e,c)*.5+.5)*255,i[(a*e+o)*4+2]=(t.noise(l,c+e)*.5+.5)*255,i[(a*e+o)*4+3]=(t.noise(l+e,c+e)*.5+.5)*255}let s=new fi(i,e,e,Mn,di);return s.wrapS=Bt,s.wrapT=Bt,s.needsUpdate=!0,s}};Br.OUTPUT={Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Em={name:"LuminosityHighPassShader",shaderID:"luminosityHighPass",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new we(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			vec3 luma = vec3( 0.299, 0.587, 0.114 );

			float v = dot( texel.xyz, luma );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var zr=class r extends bn{constructor(e,t,n,i){super(),this.strength=t!==void 0?t:1,this.radius=n,this.threshold=i,this.resolution=e!==void 0?new oe(e.x,e.y):new oe(256,256),this.clearColor=new we(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Et(s,a,{type:Rt}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){let d=new Et(s,a,{type:Rt});d.texture.name="UnrealBloomPass.h"+u,d.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(d);let f=new Et(s,a,{type:Rt});f.texture.name="UnrealBloomPass.v"+u,f.texture.generateMipmaps=!1,this.renderTargetsVertical.push(f),s=Math.round(s/2),a=Math.round(a/2)}let o=Em;this.highPassUniforms=Xt.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new ft({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let l=[3,5,7,9,11];s=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(l[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new oe(1/s,1/a),s=Math.round(s/2),a=Math.round(a/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new A(1,1,1),new A(1,1,1),new A(1,1,1),new A(1,1,1),new A(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;let h=us;this.copyUniforms=Xt.clone(h.uniforms),this.blendMaterial=new ft({uniforms:this.copyUniforms,vertexShader:h.vertexShader,fragmentShader:h.fragmentShader,blending:Oi,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new we,this.oldClearAlpha=1,this.basic=new sn,this.fsQuad=new Zn(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),i=Math.round(t/2);this.renderTargetBright.setSize(n,i);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(n,i),this.renderTargetsVertical[s].setSize(n,i),this.separableBlurMaterials[s].uniforms.invSize.value=new oe(1/n,1/i),n=Math.round(n/2),i=Math.round(i/2)}render(e,t,n,i,s){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();let a=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=n.texture,e.setRenderTarget(null),e.clear(),this.fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this.fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=r.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[l]),e.clear(),this.fsQuad.render(e),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=r.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[l]),e.clear(),this.fsQuad.render(e),o=this.renderTargetsVertical[l];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(n),this.fsQuad.render(e)),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=a}getSeperableBlurMaterial(e){let t=[];for(let n=0;n<e;n++)t.push(.39894*Math.exp(-.5*n*n/(e*e))/e);return new ft({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new oe(.5,.5)},direction:{value:new oe(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(e){return new ft({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}};zr.BlurDirectionX=new oe(1,0);zr.BlurDirectionY=new oe(0,1);var Tm={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`
	
		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = OptimizedCineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var ic=class extends bn{constructor(){super();let e=Tm;this.uniforms=Xt.clone(e.uniforms),this.material=new Ll({name:e.name,uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader}),this.fsQuad=new Zn(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ot.getTransfer(this._outputColorSpace)===gt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===xu?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===vu?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===yu?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Ba?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===_u&&(this.material.defines.AGX_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var qa={name:"SMAAEdgesShader",defines:{SMAA_THRESHOLD:"0.1"},uniforms:{tDiffuse:{value:null},resolution:{value:new oe(1/1024,1/512)}},vertexShader:`

		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 3 ];

		void SMAAEdgeDetectionVS( vec2 texcoord ) {
			vOffset[ 0 ] = texcoord.xyxy + resolution.xyxy * vec4( -1.0, 0.0, 0.0,  1.0 ); // WebGL port note: Changed sign in W component
			vOffset[ 1 ] = texcoord.xyxy + resolution.xyxy * vec4(  1.0, 0.0, 0.0, -1.0 ); // WebGL port note: Changed sign in W component
			vOffset[ 2 ] = texcoord.xyxy + resolution.xyxy * vec4( -2.0, 0.0, 0.0,  2.0 ); // WebGL port note: Changed sign in W component
		}

		void main() {

			vUv = uv;

			SMAAEdgeDetectionVS( vUv );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;

		varying vec2 vUv;
		varying vec4 vOffset[ 3 ];

		vec4 SMAAColorEdgeDetectionPS( vec2 texcoord, vec4 offset[3], sampler2D colorTex ) {
			vec2 threshold = vec2( SMAA_THRESHOLD, SMAA_THRESHOLD );

			// Calculate color deltas:
			vec4 delta;
			vec3 C = texture2D( colorTex, texcoord ).rgb;

			vec3 Cleft = texture2D( colorTex, offset[0].xy ).rgb;
			vec3 t = abs( C - Cleft );
			delta.x = max( max( t.r, t.g ), t.b );

			vec3 Ctop = texture2D( colorTex, offset[0].zw ).rgb;
			t = abs( C - Ctop );
			delta.y = max( max( t.r, t.g ), t.b );

			// We do the usual threshold:
			vec2 edges = step( threshold, delta.xy );

			// Then discard if there is no edge:
			if ( dot( edges, vec2( 1.0, 1.0 ) ) == 0.0 )
				discard;

			// Calculate right and bottom deltas:
			vec3 Cright = texture2D( colorTex, offset[1].xy ).rgb;
			t = abs( C - Cright );
			delta.z = max( max( t.r, t.g ), t.b );

			vec3 Cbottom  = texture2D( colorTex, offset[1].zw ).rgb;
			t = abs( C - Cbottom );
			delta.w = max( max( t.r, t.g ), t.b );

			// Calculate the maximum delta in the direct neighborhood:
			float maxDelta = max( max( max( delta.x, delta.y ), delta.z ), delta.w );

			// Calculate left-left and top-top deltas:
			vec3 Cleftleft  = texture2D( colorTex, offset[2].xy ).rgb;
			t = abs( C - Cleftleft );
			delta.z = max( max( t.r, t.g ), t.b );

			vec3 Ctoptop = texture2D( colorTex, offset[2].zw ).rgb;
			t = abs( C - Ctoptop );
			delta.w = max( max( t.r, t.g ), t.b );

			// Calculate the final maximum delta:
			maxDelta = max( max( maxDelta, delta.z ), delta.w );

			// Local contrast adaptation in action:
			edges.xy *= step( 0.5 * maxDelta, delta.xy );

			return vec4( edges, 0.0, 0.0 );
		}

		void main() {

			gl_FragColor = SMAAColorEdgeDetectionPS( vUv, vOffset, tDiffuse );

		}`},Ya={name:"SMAAWeightsShader",defines:{SMAA_MAX_SEARCH_STEPS:"8",SMAA_AREATEX_MAX_DISTANCE:"16",SMAA_AREATEX_PIXEL_SIZE:"( 1.0 / vec2( 160.0, 560.0 ) )",SMAA_AREATEX_SUBTEX_SIZE:"( 1.0 / 7.0 )"},uniforms:{tDiffuse:{value:null},tArea:{value:null},tSearch:{value:null},resolution:{value:new oe(1/1024,1/512)}},vertexShader:`

		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 3 ];
		varying vec2 vPixcoord;

		void SMAABlendingWeightCalculationVS( vec2 texcoord ) {
			vPixcoord = texcoord / resolution;

			// We will use these offsets for the searches later on (see @PSEUDO_GATHER4):
			vOffset[ 0 ] = texcoord.xyxy + resolution.xyxy * vec4( -0.25, 0.125, 1.25, 0.125 ); // WebGL port note: Changed sign in Y and W components
			vOffset[ 1 ] = texcoord.xyxy + resolution.xyxy * vec4( -0.125, 0.25, -0.125, -1.25 ); // WebGL port note: Changed sign in Y and W components

			// And these for the searches, they indicate the ends of the loops:
			vOffset[ 2 ] = vec4( vOffset[ 0 ].xz, vOffset[ 1 ].yw ) + vec4( -2.0, 2.0, -2.0, 2.0 ) * resolution.xxyy * float( SMAA_MAX_SEARCH_STEPS );

		}

		void main() {

			vUv = uv;

			SMAABlendingWeightCalculationVS( vUv );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		#define SMAASampleLevelZeroOffset( tex, coord, offset ) texture2D( tex, coord + float( offset ) * resolution, 0.0 )

		uniform sampler2D tDiffuse;
		uniform sampler2D tArea;
		uniform sampler2D tSearch;
		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[3];
		varying vec2 vPixcoord;

		#if __VERSION__ == 100
		vec2 round( vec2 x ) {
			return sign( x ) * floor( abs( x ) + 0.5 );
		}
		#endif

		float SMAASearchLength( sampler2D searchTex, vec2 e, float bias, float scale ) {
			// Not required if searchTex accesses are set to point:
			// float2 SEARCH_TEX_PIXEL_SIZE = 1.0 / float2(66.0, 33.0);
			// e = float2(bias, 0.0) + 0.5 * SEARCH_TEX_PIXEL_SIZE +
			//     e * float2(scale, 1.0) * float2(64.0, 32.0) * SEARCH_TEX_PIXEL_SIZE;
			e.r = bias + e.r * scale;
			return 255.0 * texture2D( searchTex, e, 0.0 ).r;
		}

		float SMAASearchXLeft( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			/**
				* @PSEUDO_GATHER4
				* This texcoord has been offset by (-0.25, -0.125) in the vertex shader to
				* sample between edge, thus fetching four edges in a row.
				* Sampling with different offsets in each direction allows to disambiguate
				* which edges are active from the four fetched ones.
				*/
			vec2 e = vec2( 0.0, 1.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord -= vec2( 2.0, 0.0 ) * resolution;
				if ( ! ( texcoord.x > end && e.g > 0.8281 && e.r == 0.0 ) ) break;
			}

			// We correct the previous (-0.25, -0.125) offset we applied:
			texcoord.x += 0.25 * resolution.x;

			// The searches are bias by 1, so adjust the coords accordingly:
			texcoord.x += resolution.x;

			// Disambiguate the length added by the last step:
			texcoord.x += 2.0 * resolution.x; // Undo last step
			texcoord.x -= resolution.x * SMAASearchLength(searchTex, e, 0.0, 0.5);

			return texcoord.x;
		}

		float SMAASearchXRight( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			vec2 e = vec2( 0.0, 1.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord += vec2( 2.0, 0.0 ) * resolution;
				if ( ! ( texcoord.x < end && e.g > 0.8281 && e.r == 0.0 ) ) break;
			}

			texcoord.x -= 0.25 * resolution.x;
			texcoord.x -= resolution.x;
			texcoord.x -= 2.0 * resolution.x;
			texcoord.x += resolution.x * SMAASearchLength( searchTex, e, 0.5, 0.5 );

			return texcoord.x;
		}

		float SMAASearchYUp( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			vec2 e = vec2( 1.0, 0.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord += vec2( 0.0, 2.0 ) * resolution; // WebGL port note: Changed sign
				if ( ! ( texcoord.y > end && e.r > 0.8281 && e.g == 0.0 ) ) break;
			}

			texcoord.y -= 0.25 * resolution.y; // WebGL port note: Changed sign
			texcoord.y -= resolution.y; // WebGL port note: Changed sign
			texcoord.y -= 2.0 * resolution.y; // WebGL port note: Changed sign
			texcoord.y += resolution.y * SMAASearchLength( searchTex, e.gr, 0.0, 0.5 ); // WebGL port note: Changed sign

			return texcoord.y;
		}

		float SMAASearchYDown( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			vec2 e = vec2( 1.0, 0.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord -= vec2( 0.0, 2.0 ) * resolution; // WebGL port note: Changed sign
				if ( ! ( texcoord.y < end && e.r > 0.8281 && e.g == 0.0 ) ) break;
			}

			texcoord.y += 0.25 * resolution.y; // WebGL port note: Changed sign
			texcoord.y += resolution.y; // WebGL port note: Changed sign
			texcoord.y += 2.0 * resolution.y; // WebGL port note: Changed sign
			texcoord.y -= resolution.y * SMAASearchLength( searchTex, e.gr, 0.5, 0.5 ); // WebGL port note: Changed sign

			return texcoord.y;
		}

		vec2 SMAAArea( sampler2D areaTex, vec2 dist, float e1, float e2, float offset ) {
			// Rounding prevents precision errors of bilinear filtering:
			vec2 texcoord = float( SMAA_AREATEX_MAX_DISTANCE ) * round( 4.0 * vec2( e1, e2 ) ) + dist;

			// We do a scale and bias for mapping to texel space:
			texcoord = SMAA_AREATEX_PIXEL_SIZE * texcoord + ( 0.5 * SMAA_AREATEX_PIXEL_SIZE );

			// Move to proper place, according to the subpixel offset:
			texcoord.y += SMAA_AREATEX_SUBTEX_SIZE * offset;

			return texture2D( areaTex, texcoord, 0.0 ).rg;
		}

		vec4 SMAABlendingWeightCalculationPS( vec2 texcoord, vec2 pixcoord, vec4 offset[ 3 ], sampler2D edgesTex, sampler2D areaTex, sampler2D searchTex, ivec4 subsampleIndices ) {
			vec4 weights = vec4( 0.0, 0.0, 0.0, 0.0 );

			vec2 e = texture2D( edgesTex, texcoord ).rg;

			if ( e.g > 0.0 ) { // Edge at north
				vec2 d;

				// Find the distance to the left:
				vec2 coords;
				coords.x = SMAASearchXLeft( edgesTex, searchTex, offset[ 0 ].xy, offset[ 2 ].x );
				coords.y = offset[ 1 ].y; // offset[1].y = texcoord.y - 0.25 * resolution.y (@CROSSING_OFFSET)
				d.x = coords.x;

				// Now fetch the left crossing edges, two at a time using bilinear
				// filtering. Sampling at -0.25 (see @CROSSING_OFFSET) enables to
				// discern what value each edge has:
				float e1 = texture2D( edgesTex, coords, 0.0 ).r;

				// Find the distance to the right:
				coords.x = SMAASearchXRight( edgesTex, searchTex, offset[ 0 ].zw, offset[ 2 ].y );
				d.y = coords.x;

				// We want the distances to be in pixel units (doing this here allow to
				// better interleave arithmetic and memory accesses):
				d = d / resolution.x - pixcoord.x;

				// SMAAArea below needs a sqrt, as the areas texture is compressed
				// quadratically:
				vec2 sqrt_d = sqrt( abs( d ) );

				// Fetch the right crossing edges:
				coords.y -= 1.0 * resolution.y; // WebGL port note: Added
				float e2 = SMAASampleLevelZeroOffset( edgesTex, coords, ivec2( 1, 0 ) ).r;

				// Ok, we know how this pattern looks like, now it is time for getting
				// the actual area:
				weights.rg = SMAAArea( areaTex, sqrt_d, e1, e2, float( subsampleIndices.y ) );
			}

			if ( e.r > 0.0 ) { // Edge at west
				vec2 d;

				// Find the distance to the top:
				vec2 coords;

				coords.y = SMAASearchYUp( edgesTex, searchTex, offset[ 1 ].xy, offset[ 2 ].z );
				coords.x = offset[ 0 ].x; // offset[1].x = texcoord.x - 0.25 * resolution.x;
				d.x = coords.y;

				// Fetch the top crossing edges:
				float e1 = texture2D( edgesTex, coords, 0.0 ).g;

				// Find the distance to the bottom:
				coords.y = SMAASearchYDown( edgesTex, searchTex, offset[ 1 ].zw, offset[ 2 ].w );
				d.y = coords.y;

				// We want the distances to be in pixel units:
				d = d / resolution.y - pixcoord.y;

				// SMAAArea below needs a sqrt, as the areas texture is compressed
				// quadratically:
				vec2 sqrt_d = sqrt( abs( d ) );

				// Fetch the bottom crossing edges:
				coords.y -= 1.0 * resolution.y; // WebGL port note: Added
				float e2 = SMAASampleLevelZeroOffset( edgesTex, coords, ivec2( 0, 1 ) ).g;

				// Get the area for this direction:
				weights.ba = SMAAArea( areaTex, sqrt_d, e1, e2, float( subsampleIndices.x ) );
			}

			return weights;
		}

		void main() {

			gl_FragColor = SMAABlendingWeightCalculationPS( vUv, vPixcoord, vOffset, tDiffuse, tArea, tSearch, ivec4( 0.0 ) );

		}`},sc={name:"SMAABlendShader",uniforms:{tDiffuse:{value:null},tColor:{value:null},resolution:{value:new oe(1/1024,1/512)}},vertexShader:`

		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 2 ];

		void SMAANeighborhoodBlendingVS( vec2 texcoord ) {
			vOffset[ 0 ] = texcoord.xyxy + resolution.xyxy * vec4( -1.0, 0.0, 0.0, 1.0 ); // WebGL port note: Changed sign in W component
			vOffset[ 1 ] = texcoord.xyxy + resolution.xyxy * vec4( 1.0, 0.0, 0.0, -1.0 ); // WebGL port note: Changed sign in W component
		}

		void main() {

			vUv = uv;

			SMAANeighborhoodBlendingVS( vUv );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform sampler2D tColor;
		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 2 ];

		vec4 SMAANeighborhoodBlendingPS( vec2 texcoord, vec4 offset[ 2 ], sampler2D colorTex, sampler2D blendTex ) {
			// Fetch the blending weights for current pixel:
			vec4 a;
			a.xz = texture2D( blendTex, texcoord ).xz;
			a.y = texture2D( blendTex, offset[ 1 ].zw ).g;
			a.w = texture2D( blendTex, offset[ 1 ].xy ).a;

			// Is there any blending weight with a value greater than 0.0?
			if ( dot(a, vec4( 1.0, 1.0, 1.0, 1.0 )) < 1e-5 ) {
				return texture2D( colorTex, texcoord, 0.0 );
			} else {
				// Up to 4 lines can be crossing a pixel (one through each edge). We
				// favor blending by choosing the line with the maximum weight for each
				// direction:
				vec2 offset;
				offset.x = a.a > a.b ? a.a : -a.b; // left vs. right
				offset.y = a.g > a.r ? -a.g : a.r; // top vs. bottom // WebGL port note: Changed signs

				// Then we go in the direction that has the maximum weight:
				if ( abs( offset.x ) > abs( offset.y )) { // horizontal vs. vertical
					offset.y = 0.0;
				} else {
					offset.x = 0.0;
				}

				// Fetch the opposite color and lerp by hand:
				vec4 C = texture2D( colorTex, texcoord, 0.0 );
				texcoord += sign( offset ) * resolution;
				vec4 Cop = texture2D( colorTex, texcoord, 0.0 );
				float s = abs( offset.x ) > abs( offset.y ) ? abs( offset.x ) : abs( offset.y );

				// WebGL port note: Added gamma correction
				C.xyz = pow(C.xyz, vec3(2.2));
				Cop.xyz = pow(Cop.xyz, vec3(2.2));
				vec4 mixed = mix(C, Cop, s);
				mixed.xyz = pow(mixed.xyz, vec3(1.0 / 2.2));

				return mixed;
			}
		}

		void main() {

			gl_FragColor = SMAANeighborhoodBlendingPS( vUv, vOffset, tColor, tDiffuse );

		}`};var rc=class extends bn{constructor(e,t){super(),this.edgesRT=new Et(e,t,{depthBuffer:!1,type:Rt}),this.edgesRT.texture.name="SMAAPass.edges",this.weightsRT=new Et(e,t,{depthBuffer:!1,type:Rt}),this.weightsRT.texture.name="SMAAPass.weights";let n=this,i=new Image;i.src=this.getAreaTexture(),i.onload=function(){n.areaTexture.needsUpdate=!0},this.areaTexture=new Zt,this.areaTexture.name="SMAAPass.area",this.areaTexture.image=i,this.areaTexture.minFilter=Mt,this.areaTexture.generateMipmaps=!1,this.areaTexture.flipY=!1;let s=new Image;s.src=this.getSearchTexture(),s.onload=function(){n.searchTexture.needsUpdate=!0},this.searchTexture=new Zt,this.searchTexture.name="SMAAPass.search",this.searchTexture.image=s,this.searchTexture.magFilter=_t,this.searchTexture.minFilter=_t,this.searchTexture.generateMipmaps=!1,this.searchTexture.flipY=!1,this.uniformsEdges=Xt.clone(qa.uniforms),this.uniformsEdges.resolution.value.set(1/e,1/t),this.materialEdges=new ft({defines:Object.assign({},qa.defines),uniforms:this.uniformsEdges,vertexShader:qa.vertexShader,fragmentShader:qa.fragmentShader}),this.uniformsWeights=Xt.clone(Ya.uniforms),this.uniformsWeights.resolution.value.set(1/e,1/t),this.uniformsWeights.tDiffuse.value=this.edgesRT.texture,this.uniformsWeights.tArea.value=this.areaTexture,this.uniformsWeights.tSearch.value=this.searchTexture,this.materialWeights=new ft({defines:Object.assign({},Ya.defines),uniforms:this.uniformsWeights,vertexShader:Ya.vertexShader,fragmentShader:Ya.fragmentShader}),this.uniformsBlend=Xt.clone(sc.uniforms),this.uniformsBlend.resolution.value.set(1/e,1/t),this.uniformsBlend.tDiffuse.value=this.weightsRT.texture,this.materialBlend=new ft({uniforms:this.uniformsBlend,vertexShader:sc.vertexShader,fragmentShader:sc.fragmentShader}),this.fsQuad=new Zn(null)}render(e,t,n){this.uniformsEdges.tDiffuse.value=n.texture,this.fsQuad.material=this.materialEdges,e.setRenderTarget(this.edgesRT),this.clear&&e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.materialWeights,e.setRenderTarget(this.weightsRT),this.clear&&e.clear(),this.fsQuad.render(e),this.uniformsBlend.tColor.value=n.texture,this.fsQuad.material=this.materialBlend,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(),this.fsQuad.render(e))}setSize(e,t){this.edgesRT.setSize(e,t),this.weightsRT.setSize(e,t),this.materialEdges.uniforms.resolution.value.set(1/e,1/t),this.materialWeights.uniforms.resolution.value.set(1/e,1/t),this.materialBlend.uniforms.resolution.value.set(1/e,1/t)}getAreaTexture(){return"data:image/png;base64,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"}getSearchTexture(){return"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEIAAAAhCAAAAABIXyLAAAAAOElEQVRIx2NgGAWjYBSMglEwEICREYRgFBZBqDCSLA2MGPUIVQETE9iNUAqLR5gIeoQKRgwXjwAAGn4AtaFeYLEAAAAASUVORK5CYII="}dispose(){this.edgesRT.dispose(),this.weightsRT.dispose(),this.areaTexture.dispose(),this.searchTexture.dispose(),this.materialEdges.dispose(),this.materialWeights.dispose(),this.materialBlend.dispose(),this.fsQuad.dispose()}};function Ka(r,e=!1){let t=r[0].index!==null,n=new Set(Object.keys(r[0].attributes)),i=new Set(Object.keys(r[0].morphAttributes)),s={},a={},o=r[0].morphTargetsRelative,l=new ct,c=0;for(let h=0;h<r.length;++h){let u=r[h],d=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in u.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;s[f]===void 0&&(s[f]=[]),s[f].push(u.attributes[f]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in u.morphAttributes){if(!i.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;a[f]===void 0&&(a[f]=[]),a[f].push(u.morphAttributes[f])}if(e){let f;if(t)f=u.index.count;else if(u.attributes.position!==void 0)f=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,h),c+=f}}if(t){let h=0,u=[];for(let d=0;d<r.length;++d){let f=r[d].index;for(let m=0;m<f.count;++m)u.push(f.getX(m)+h);h+=r[d].attributes.position.count}l.setIndex(u)}for(let h in s){let u=Am(s[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let v=0;v<a[h].length;++v)f.push(a[h][v][d]);let m=Am(f);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(m)}}return l}function Am(r){let e,t,n,i=-1,s=0;for(let c=0;c<r.length;++c){let h=r[c];if(h.isInterleavedBufferAttribute)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. InterleavedBufferAttributes are not supported."),null;if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=h.gpuType),i!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=h.array.length}let a=new e(s),o=0;for(let c=0;c<r.length;++c)a.set(r[c].array,o),o+=r[c].array.length;let l=new St(a,t,n);return i!==void 0&&(l.gpuType=i),l}function Ou(r,e){if(e===rm)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),r;if(e===za||e===Wl){let t=r.getIndex();if(t===null){let a=[],o=r.getAttribute("position");if(o!==void 0){for(let l=0;l<o.count;l++)a.push(l);r.setIndex(a),t=r.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),r}let n=t.count-2,i=[];if(e===za)for(let a=1;a<=n;a++)i.push(t.getX(0)),i.push(t.getX(a)),i.push(t.getX(a+1));else for(let a=0;a<n;a++)a%2===0?(i.push(t.getX(a)),i.push(t.getX(a+1)),i.push(t.getX(a+2))):(i.push(t.getX(a+2)),i.push(t.getX(a+1)),i.push(t.getX(a)));i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let s=r.clone();return s.setIndex(i),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),r}var ac=class extends mi{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Gu(t)}),this.register(function(t){return new Ju(t)}),this.register(function(t){return new Qu(t)}),this.register(function(t){return new $u(t)}),this.register(function(t){return new Wu(t)}),this.register(function(t){return new Xu(t)}),this.register(function(t){return new ju(t)}),this.register(function(t){return new qu(t)}),this.register(function(t){return new Hu(t)}),this.register(function(t){return new Yu(t)}),this.register(function(t){return new Vu(t)}),this.register(function(t){return new Zu(t)}),this.register(function(t){return new Ku(t)}),this.register(function(t){return new Bu(t)}),this.register(function(t){return new ed(t)}),this.register(function(t){return new td(t)})}load(e,t,n,i){let s=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=hs.extractUrlBase(e);a=hs.resolveURL(c,this.path)}else a=hs.extractUrlBase(e);this.manager.itemStart(e);let o=function(c){i?i(c):console.error(c),s.manager.itemError(e),s.manager.itemEnd(e)},l=new Ir(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{s.parse(c,a,function(h){t(h),s.manager.itemEnd(e)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setDDSLoader(){throw new Error('THREE.GLTFLoader: "MSFT_texture_dds" no longer supported. Please update to "KHR_texture_basisu".')}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let s,a={},o={},l=new TextDecoder;if(typeof e=="string")s=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Im){try{a[st.KHR_BINARY_GLTF]=new nd(e)}catch(u){i&&i(u);return}s=JSON.parse(a[st.KHR_BINARY_GLTF].content)}else s=JSON.parse(l.decode(e));else s=e;if(s.asset===void 0||s.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new cd(s,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,a[u.name]=!0}if(s.extensionsUsed)for(let h=0;h<s.extensionsUsed.length;++h){let u=s.extensionsUsed[h],d=s.extensionsRequired||[];switch(u){case st.KHR_MATERIALS_UNLIT:a[u]=new zu;break;case st.KHR_DRACO_MESH_COMPRESSION:a[u]=new id(s,this.dracoLoader);break;case st.KHR_TEXTURE_TRANSFORM:a[u]=new sd;break;case st.KHR_MESH_QUANTIZATION:a[u]=new rd;break;default:d.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(n,i)}parseAsync(e,t){let n=this;return new Promise(function(i,s){n.parse(e,t,i,s)})}};function eM(){let r={};return{get:function(e){return r[e]},add:function(e,t){r[e]=t},remove:function(e){delete r[e]},removeAll:function(){r={}}}}var st={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Bu=class{constructor(e){this.parser=e,this.name=st.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){let s=t[n];s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,i=t.cache.get(n);if(i)return i;let s=t.json,l=((s.extensions&&s.extensions[this.name]||{}).lights||[])[e],c,h=new we(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],Dt);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new Or(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Nr(h),c.distance=u;break;case"spot":c=new kl(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),c.decay=2,fs(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),i=Promise.resolve(c),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,s=n.json.nodes[e],o=(s.extensions&&s.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return n._getNodeRef(t.cache,o,l)})}},zu=class{constructor(){this.name=st.KHR_MATERIALS_UNLIT}getMaterialType(){return sn}extendParams(e,t,n){let i=[];e.color=new we(1,1,1),e.opacity=1;let s=t.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){let a=s.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],Dt),e.opacity=a[3]}s.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",s.baseColorTexture,Je))}return Promise.all(i)}},Hu=class{constructor(e){this.parser=e,this.name=st.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name].emissiveStrength;return s!==void 0&&(t.emissiveIntensity=s),Promise.resolve()}},Gu=class{constructor(e){this.parser=e,this.name=st.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Jt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],a=i.extensions[this.name];if(a.clearcoatFactor!==void 0&&(t.clearcoat=a.clearcoatFactor),a.clearcoatTexture!==void 0&&s.push(n.assignTexture(t,"clearcoatMap",a.clearcoatTexture)),a.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=a.clearcoatRoughnessFactor),a.clearcoatRoughnessTexture!==void 0&&s.push(n.assignTexture(t,"clearcoatRoughnessMap",a.clearcoatRoughnessTexture)),a.clearcoatNormalTexture!==void 0&&(s.push(n.assignTexture(t,"clearcoatNormalMap",a.clearcoatNormalTexture)),a.clearcoatNormalTexture.scale!==void 0)){let o=a.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new oe(o,o)}return Promise.all(s)}},Vu=class{constructor(e){this.parser=e,this.name=st.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Jt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],a=i.extensions[this.name];return a.iridescenceFactor!==void 0&&(t.iridescence=a.iridescenceFactor),a.iridescenceTexture!==void 0&&s.push(n.assignTexture(t,"iridescenceMap",a.iridescenceTexture)),a.iridescenceIor!==void 0&&(t.iridescenceIOR=a.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),a.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=a.iridescenceThicknessMinimum),a.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=a.iridescenceThicknessMaximum),a.iridescenceThicknessTexture!==void 0&&s.push(n.assignTexture(t,"iridescenceThicknessMap",a.iridescenceThicknessTexture)),Promise.all(s)}},Wu=class{constructor(e){this.parser=e,this.name=st.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Jt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[];t.sheenColor=new we(0,0,0),t.sheenRoughness=0,t.sheen=1;let a=i.extensions[this.name];if(a.sheenColorFactor!==void 0){let o=a.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],Dt)}return a.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=a.sheenRoughnessFactor),a.sheenColorTexture!==void 0&&s.push(n.assignTexture(t,"sheenColorMap",a.sheenColorTexture,Je)),a.sheenRoughnessTexture!==void 0&&s.push(n.assignTexture(t,"sheenRoughnessMap",a.sheenRoughnessTexture)),Promise.all(s)}},Xu=class{constructor(e){this.parser=e,this.name=st.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Jt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],a=i.extensions[this.name];return a.transmissionFactor!==void 0&&(t.transmission=a.transmissionFactor),a.transmissionTexture!==void 0&&s.push(n.assignTexture(t,"transmissionMap",a.transmissionTexture)),Promise.all(s)}},ju=class{constructor(e){this.parser=e,this.name=st.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Jt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],a=i.extensions[this.name];t.thickness=a.thicknessFactor!==void 0?a.thicknessFactor:0,a.thicknessTexture!==void 0&&s.push(n.assignTexture(t,"thicknessMap",a.thicknessTexture)),t.attenuationDistance=a.attenuationDistance||1/0;let o=a.attenuationColor||[1,1,1];return t.attenuationColor=new we().setRGB(o[0],o[1],o[2],Dt),Promise.all(s)}},qu=class{constructor(e){this.parser=e,this.name=st.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Jt}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name];return t.ior=s.ior!==void 0?s.ior:1.5,Promise.resolve()}},Yu=class{constructor(e){this.parser=e,this.name=st.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Jt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],a=i.extensions[this.name];t.specularIntensity=a.specularFactor!==void 0?a.specularFactor:1,a.specularTexture!==void 0&&s.push(n.assignTexture(t,"specularIntensityMap",a.specularTexture));let o=a.specularColorFactor||[1,1,1];return t.specularColor=new we().setRGB(o[0],o[1],o[2],Dt),a.specularColorTexture!==void 0&&s.push(n.assignTexture(t,"specularColorMap",a.specularColorTexture,Je)),Promise.all(s)}},Ku=class{constructor(e){this.parser=e,this.name=st.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Jt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],a=i.extensions[this.name];return t.bumpScale=a.bumpFactor!==void 0?a.bumpFactor:1,a.bumpTexture!==void 0&&s.push(n.assignTexture(t,"bumpMap",a.bumpTexture)),Promise.all(s)}},Zu=class{constructor(e){this.parser=e,this.name=st.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Jt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],a=i.extensions[this.name];return a.anisotropyStrength!==void 0&&(t.anisotropy=a.anisotropyStrength),a.anisotropyRotation!==void 0&&(t.anisotropyRotation=a.anisotropyRotation),a.anisotropyTexture!==void 0&&s.push(n.assignTexture(t,"anisotropyMap",a.anisotropyTexture)),Promise.all(s)}},Ju=class{constructor(e){this.parser=e,this.name=st.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;let s=i.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,s.source,a)}},Qu=class{constructor(e){this.parser=e,this.name=st.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,i=n.json,s=i.textures[e];if(!s.extensions||!s.extensions[t])return null;let a=s.extensions[t],o=i.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,a.source,l);if(i.extensionsRequired&&i.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},$u=class{constructor(e){this.parser=e,this.name=st.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,i=n.json,s=i.textures[e];if(!s.extensions||!s.extensions[t])return null;let a=s.extensions[t],o=i.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,a.source,l);if(i.extensionsRequired&&i.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},ed=class{constructor(e){this.name=st.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],s=this.parser.getDependency("buffer",i.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return s.then(function(o){let l=i.byteOffset||0,c=i.byteLength||0,h=i.count,u=i.byteStride,d=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,u,d,i.mode,i.filter).then(function(f){return f.buffer}):a.ready.then(function(){let f=new ArrayBuffer(h*u);return a.decodeGltfBuffer(new Uint8Array(f),h,u,d,i.mode,i.filter),f})})}else return null}},td=class{constructor(e){this.name=st.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=t.meshes[n.mesh];for(let c of i.primitives)if(c.mode!==Jn.TRIANGLES&&c.mode!==Jn.TRIANGLE_STRIP&&c.mode!==Jn.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],l={};for(let c in a)o.push(this.parser.getDependency("accessor",a[c]).then(h=>(l[c]=h,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],d=c[0].count,f=[];for(let m of u){let v=new Me,g=new A,p=new xt,b=new A(1,1,1),x=new mn(m.geometry,m.material,d);for(let y=0;y<d;y++)l.TRANSLATION&&g.fromBufferAttribute(l.TRANSLATION,y),l.ROTATION&&p.fromBufferAttribute(l.ROTATION,y),l.SCALE&&b.fromBufferAttribute(l.SCALE,y),x.setMatrixAt(y,v.compose(g,p,b));for(let y in l)if(y==="_COLOR_0"){let w=l[y];x.instanceColor=new Fs(w.array,w.itemSize,w.normalized)}else y!=="TRANSLATION"&&y!=="ROTATION"&&y!=="SCALE"&&m.geometry.setAttribute(y,l[y]);Nt.prototype.copy.call(x,m),this.parser.assignFinalMaterial(x),f.push(x)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},Im="glTF",Za=12,Rm={JSON:1313821514,BIN:5130562},nd=class{constructor(e){this.name=st.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Za),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Im)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-Za,s=new DataView(e,Za),a=0;for(;a<i;){let o=s.getUint32(a,!0);a+=4;let l=s.getUint32(a,!0);if(a+=4,l===Rm.JSON){let c=new Uint8Array(e,Za+a,o);this.content=n.decode(c)}else if(l===Rm.BIN){let c=Za+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},id=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=st.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,i=this.dracoLoader,s=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(let h in a){let u=od[h]||h.toLowerCase();o[u]=a[h]}for(let h in e.attributes){let u=od[h]||h.toLowerCase();if(a[h]!==void 0){let d=n.accessors[e.attributes[h]],f=Hr[d.componentType];c[u]=f.name,l[u]=d.normalized===!0}}return t.getDependency("bufferView",s).then(function(h){return new Promise(function(u,d){i.decodeDracoFile(h,function(f){for(let m in f.attributes){let v=f.attributes[m],g=l[m];g!==void 0&&(v.normalized=g)}u(f)},o,c,Dt,d)})})}},sd=class{constructor(){this.name=st.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},rd=class{constructor(){this.name=st.KHR_MESH_QUANTIZATION}},oc=class extends rs{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i*3+i;for(let a=0;a!==i;a++)t[a]=n[s+a];return t}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,h=i-t,u=(n-t)/h,d=u*u,f=d*u,m=e*c,v=m-c,g=-2*f+3*d,p=f-d,b=1-g,x=p-d+u;for(let y=0;y!==o;y++){let w=a[v+y+o],S=a[v+y+l]*h,T=a[m+y+o],N=a[m+y]*h;s[y]=b*w+x*S+g*T+p*N}return s}},tM=new xt,ad=class extends oc{interpolate_(e,t,n,i){let s=super.interpolate_(e,t,n,i);return tM.fromArray(s).normalize().toArray(s),s}},Jn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Hr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Cm={9728:_t,9729:Mt,9984:tl,9985:Mu,9986:da,9987:Ui},Pm={33071:Tn,33648:ya,10497:Bt},Uu={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},od={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},ds={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},nM={CUBICSPLINE:void 0,LINEAR:ks,STEP:wr},ku={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function iM(r){return r.DefaultMaterial===void 0&&(r.DefaultMaterial=new Xe({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Pn})),r.DefaultMaterial}function Xs(r,e,t){for(let n in t.extensions)r[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function fs(r,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(r.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function sM(r,e,t){let n=!1,i=!1,s=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(i=!0),u.COLOR_0!==void 0&&(s=!0),n&&i&&s)break}if(!n&&!i&&!s)return Promise.resolve(r);let a=[],o=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(n){let d=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):r.attributes.position;a.push(d)}if(i){let d=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):r.attributes.normal;o.push(d)}if(s){let d=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):r.attributes.color;l.push(d)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],d=c[2];return n&&(r.morphAttributes.position=h),i&&(r.morphAttributes.normal=u),s&&(r.morphAttributes.color=d),r.morphTargetsRelative=!0,r})}function rM(r,e){if(r.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)r.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(r.morphTargetInfluences.length===t.length){r.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)r.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function aM(r){let e,t=r.extensions&&r.extensions[st.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Fu(t.attributes):e=r.indices+":"+Fu(r.attributes)+":"+r.mode,r.targets!==void 0)for(let n=0,i=r.targets.length;n<i;n++)e+=":"+Fu(r.targets[n]);return e}function Fu(r){let e="",t=Object.keys(r).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+r[t[n]]+";";return e}function ld(r){switch(r){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function oM(r){return r.search(/\.jpe?g($|\?)/i)>0||r.search(/^data\:image\/jpeg/)===0?"image/jpeg":r.search(/\.webp($|\?)/i)>0||r.search(/^data\:image\/webp/)===0?"image/webp":"image/png"}var lM=new Me,cd=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new eM,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=!1,s=-1;typeof navigator<"u"&&(n=/^((?!chrome|android).)*safari/i.test(navigator.userAgent)===!0,i=navigator.userAgent.indexOf("Firefox")>-1,s=i?navigator.userAgent.match(/Firefox\/([0-9]+)\./)[1]:-1),typeof createImageBitmap>"u"||n||i&&s<98?this.textureLoader=new cs(this.options.manager):this.textureLoader=new Fl(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Ir(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,i=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][i.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:i.asset,parser:n,userData:{}};return Xs(s,o,i),fs(o,i),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,s=t.length;i<s;i++){let a=t[i].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let i=0,s=e.length;i<s;i++){let a=e[i];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let i=n.clone(),s=(a,o)=>{let l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(let[c,h]of a.children.entries())s(h,o.children[c])};return s(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let i=e(t[n]);if(i)return i}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let i=0;i<t.length;i++){let s=e(t[i]);s&&n.push(s)}return n}getDependency(e,t){let n=e+":"+t,i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(s){return s.loadNode&&s.loadNode(t)});break;case"mesh":i=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(s,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[st.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(s,a){n.load(hs.resolveURL(t.uri,i.path),s,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let i=t.byteLength||0,s=t.byteOffset||0;return n.slice(s,s+i)})}loadAccessor(e){let t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){let a=Uu[i.type],o=Hr[i.componentType],l=i.normalized===!0,c=new o(i.count*a);return Promise.resolve(new St(c,a,l))}let s=[];return i.bufferView!==void 0?s.push(this.getDependency("bufferView",i.bufferView)):s.push(null),i.sparse!==void 0&&(s.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(s).then(function(a){let o=a[0],l=Uu[i.type],c=Hr[i.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,d=i.byteOffset||0,f=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,m=i.normalized===!0,v,g;if(f&&f!==u){let p=Math.floor(d/f),b="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+p+":"+i.count,x=t.cache.get(b);x||(v=new c(o,p*f,i.count*f/h),x=new Ea(v,f/h),t.cache.add(b,x)),g=new Ta(x,l,d%f/h,m)}else o===null?v=new c(i.count*l):v=new c(o,d,i.count*l),g=new St(v,l,m);if(i.sparse!==void 0){let p=Uu.SCALAR,b=Hr[i.sparse.indices.componentType],x=i.sparse.indices.byteOffset||0,y=i.sparse.values.byteOffset||0,w=new b(a[1],x,i.sparse.count*p),S=new c(a[2],y,i.sparse.count*l);o!==null&&(g=new St(g.array.slice(),g.itemSize,g.normalized));for(let T=0,N=w.length;T<N;T++){let _=w[T];if(g.setX(_,S[T*l]),l>=2&&g.setY(_,S[T*l+1]),l>=3&&g.setZ(_,S[T*l+2]),l>=4&&g.setW(_,S[T*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}}return g})}loadTexture(e){let t=this.json,n=this.options,s=t.textures[e].source,a=t.images[s],o=this.textureLoader;if(a.uri){let l=n.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,s,o)}loadTextureImage(e,t,n){let i=this,s=this.json,a=s.textures[e],o=s.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let d=(s.samplers||{})[a.sampler]||{};return h.magFilter=Cm[d.magFilter]||Mt,h.minFilter=Cm[d.minFilter]||Ui,h.wrapS=Pm[d.wrapS]||Bt,h.wrapT=Pm[d.wrapT]||Bt,i.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,i=this.json,s=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let a=i.images[e],o=self.URL||self.webkitURL,l=a.uri||"",c=!1;if(a.bufferView!==void 0)l=n.getDependency("bufferView",a.bufferView).then(function(u){c=!0;let d=new Blob([u],{type:a.mimeType});return l=o.createObjectURL(d),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(l).then(function(u){return new Promise(function(d,f){let m=d;t.isImageBitmapLoader===!0&&(m=function(v){let g=new Zt(v);g.needsUpdate=!0,d(g)}),t.load(hs.resolveURL(u,s.path),m,void 0,f)})}).then(function(u){return c===!0&&o.revokeObjectURL(l),u.userData.mimeType=a.mimeType||oM(a.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),u});return this.sourceCache[e]=h,h}assignTexture(e,t,n,i){let s=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),s.extensions[st.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[st.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=s.associations.get(a);a=s.extensions[st.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),s.associations.set(a,l)}}return i!==void 0&&(a.colorSpace=i),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,i=t.attributes.tangent===void 0,s=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new Bs,Ln.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(o,l)),n=l}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new Ra,Ln.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(o,l)),n=l}if(i||s||a){let o="ClonedMaterial:"+n.uuid+":";i&&(o+="derivative-tangents:"),s&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=n.clone(),s&&(l.vertexColors=!0),a&&(l.flatShading=!0),i&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return Xe}loadMaterial(e){let t=this,n=this.json,i=this.extensions,s=n.materials[e],a,o={},l=s.extensions||{},c=[];if(l[st.KHR_MATERIALS_UNLIT]){let u=i[st.KHR_MATERIALS_UNLIT];a=u.getMaterialType(),c.push(u.extendParams(o,s,t))}else{let u=s.pbrMetallicRoughness||{};if(o.color=new we(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let d=u.baseColorFactor;o.color.setRGB(d[0],d[1],d[2],Dt),o.opacity=d[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",u.baseColorTexture,Je)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),a=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,o)})))}s.doubleSided===!0&&(o.side=wt);let h=s.alphaMode||ku.OPAQUE;if(h===ku.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===ku.MASK&&(o.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:.5)),s.normalTexture!==void 0&&a!==sn&&(c.push(t.assignTexture(o,"normalMap",s.normalTexture)),o.normalScale=new oe(1,1),s.normalTexture.scale!==void 0)){let u=s.normalTexture.scale;o.normalScale.set(u,u)}if(s.occlusionTexture!==void 0&&a!==sn&&(c.push(t.assignTexture(o,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=s.occlusionTexture.strength)),s.emissiveFactor!==void 0&&a!==sn){let u=s.emissiveFactor;o.emissive=new we().setRGB(u[0],u[1],u[2],Dt)}return s.emissiveTexture!==void 0&&a!==sn&&c.push(t.assignTexture(o,"emissiveMap",s.emissiveTexture,Je)),Promise.all(c).then(function(){let u=new a(o);return s.name&&(u.name=s.name),fs(u,s),t.associations.set(u,{materials:e}),s.extensions&&Xs(i,u,s),u})}createUniqueName(e){let t=bt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,i=this.primitiveCache;function s(o){return n[st.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return Lm(l,o,t)})}let a=[];for(let o=0,l=e.length;o<l;o++){let c=e[o],h=aM(c),u=i[h];if(u)a.push(u.promise);else{let d;c.extensions&&c.extensions[st.KHR_DRACO_MESH_COMPRESSION]?d=s(c):d=Lm(new ct,c,t),i[h]={primitive:c,promise:d},a.push(d)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,i=this.extensions,s=n.meshes[e],a=s.primitives,o=[];for(let l=0,c=a.length;l<c;l++){let h=a[l].material===void 0?iM(this.cache):this.getDependency("material",a[l].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let f=0,m=h.length;f<m;f++){let v=h[f],g=a[f],p,b=c[f];if(g.mode===Jn.TRIANGLES||g.mode===Jn.TRIANGLE_STRIP||g.mode===Jn.TRIANGLE_FAN||g.mode===void 0)p=s.isSkinnedMesh===!0?new xl(v,b):new Te(v,b),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),g.mode===Jn.TRIANGLE_STRIP?p.geometry=Ou(p.geometry,Wl):g.mode===Jn.TRIANGLE_FAN&&(p.geometry=Ou(p.geometry,za));else if(g.mode===Jn.LINES)p=new yl(v,b);else if(g.mode===Jn.LINE_STRIP)p=new Rr(v,b);else if(g.mode===Jn.LINE_LOOP)p=new _l(v,b);else if(g.mode===Jn.POINTS)p=new Cr(v,b);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(p.geometry.morphAttributes).length>0&&rM(p,s),p.name=t.createUniqueName(s.name||"mesh_"+e),fs(p,s),g.extensions&&Xs(i,p,g),t.assignFinalMaterial(p),u.push(p)}for(let f=0,m=u.length;f<m;f++)t.associations.set(u[f],{meshes:e,primitives:f});if(u.length===1)return s.extensions&&Xs(i,u[0],s),u[0];let d=new Ye;s.extensions&&Xs(i,d,s),t.associations.set(d,{meshes:e});for(let f=0,m=u.length;f<m;f++)d.add(u[f]);return d})}loadCamera(e){let t,n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Wt(jl.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new ss(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),fs(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let i=0,s=t.joints.length;i<s;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let s=i.pop(),a=i,o=[],l=[];for(let c=0,h=a.length;c<h;c++){let u=a[c];if(u){o.push(u);let d=new Me;s!==null&&d.fromArray(s.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new vl(o,l)})}loadAnimation(e){let t=this.json,n=this,i=t.animations[e],s=i.name?i.name:"animation_"+e,a=[],o=[],l=[],c=[],h=[];for(let u=0,d=i.channels.length;u<d;u++){let f=i.channels[u],m=i.samplers[f.sampler],v=f.target,g=v.node,p=i.parameters!==void 0?i.parameters[m.input]:m.input,b=i.parameters!==void 0?i.parameters[m.output]:m.output;v.node!==void 0&&(a.push(this.getDependency("node",g)),o.push(this.getDependency("accessor",p)),l.push(this.getDependency("accessor",b)),c.push(m),h.push(v))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let d=u[0],f=u[1],m=u[2],v=u[3],g=u[4],p=[];for(let b=0,x=d.length;b<x;b++){let y=d[b],w=f[b],S=m[b],T=v[b],N=g[b];if(y===void 0)continue;y.updateMatrix&&y.updateMatrix();let _=n._createAnimationTracks(y,w,S,T,N);if(_)for(let M=0;M<_.length;M++)p.push(_[M])}return new ls(s,void 0,p)})}createNodeMesh(e){let t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(s){let a=n._getNodeRef(n.meshCache,i.mesh,s);return i.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=i.weights.length;l<c;l++)o.morphTargetInfluences[l]=i.weights[l]}),a})}loadNode(e){let t=this.json,n=this,i=t.nodes[e],s=n._loadNodeShallow(e),a=[],o=i.children||[];for(let c=0,h=o.length;c<h;c++)a.push(n.getDependency("node",o[c]));let l=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([s,Promise.all(a),l]).then(function(c){let h=c[0],u=c[1],d=c[2];d!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(d,lM)});for(let f=0,m=u.length;f<m;f++)h.add(u[f]);return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let s=t.nodes[e],a=s.name?i.createUniqueName(s.name):"",o=[],l=i._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),s.camera!==void 0&&o.push(i.getDependency("camera",s.camera).then(function(c){return i._getNodeRef(i.cameraCache,s.camera,c)})),i._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let h;if(s.isBone===!0?h=new Aa:c.length>1?h=new Ye:c.length===1?h=c[0]:h=new Nt,h!==c[0])for(let u=0,d=c.length;u<d;u++)h.add(c[u]);if(s.name&&(h.userData.name=s.name,h.name=a),fs(h,s),s.extensions&&Xs(n,h,s),s.matrix!==void 0){let u=new Me;u.fromArray(s.matrix),h.applyMatrix4(u)}else s.translation!==void 0&&h.position.fromArray(s.translation),s.rotation!==void 0&&h.quaternion.fromArray(s.rotation),s.scale!==void 0&&h.scale.fromArray(s.scale);return i.associations.has(h)||i.associations.set(h,{}),i.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],i=this,s=new Ye;n.name&&(s.name=i.createUniqueName(n.name)),fs(s,n),n.extensions&&Xs(t,s,n);let a=n.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(i.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let h=0,u=l.length;h<u;h++)s.add(l[h]);let c=h=>{let u=new Map;for(let[d,f]of i.associations)(d instanceof Ln||d instanceof Zt)&&u.set(d,f);return h.traverse(d=>{let f=i.associations.get(d);f!=null&&u.set(d,f)}),u};return i.associations=c(s),s})}_createAnimationTracks(e,t,n,i,s){let a=[],o=e.name?e.name:e.uuid,l=[];ds[s.path]===ds.weights?e.traverse(function(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}):l.push(o);let c;switch(ds[s.path]){case ds.weights:c=Fi;break;case ds.rotation:c=Yn;break;case ds.position:case ds.scale:c=si;break;default:switch(n.itemSize){case 1:c=Fi;break;case 2:case 3:default:c=si;break}break}let h=i.interpolation!==void 0?nM[i.interpolation]:ks,u=this._getArrayFromAccessor(n);for(let d=0,f=l.length;d<f;d++){let m=new c(l[d]+"."+ds[s.path],t.array,u,h);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(m),a.push(m)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=ld(t.constructor),i=new Float32Array(t.length);for(let s=0,a=t.length;s<a;s++)i[s]=t[s]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let i=this instanceof Yn?ad:oc;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function cM(r,e,t){let n=e.attributes,i=new gn;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(i.set(new A(l[0],l[1],l[2]),new A(c[0],c[1],c[2])),o.normalized){let h=ld(Hr[o.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let s=e.targets;if(s!==void 0){let o=new A,l=new A;for(let c=0,h=s.length;c<h;c++){let u=s[c];if(u.POSITION!==void 0){let d=t.json.accessors[u.POSITION],f=d.min,m=d.max;if(f!==void 0&&m!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(m[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(m[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(m[2]))),d.normalized){let v=ld(Hr[d.componentType]);l.multiplyScalar(v)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(o)}r.boundingBox=i;let a=new Un;i.getCenter(a.center),a.radius=i.min.distanceTo(i.max)/2,r.boundingSphere=a}function Lm(r,e,t){let n=e.attributes,i=[];function s(a,o){return t.getDependency("accessor",a).then(function(l){r.setAttribute(o,l)})}for(let a in n){let o=od[a]||a.toLowerCase();o in r.attributes||i.push(s(n[a],o))}if(e.indices!==void 0&&!r.index){let a=t.getDependency("accessor",e.indices).then(function(o){r.setIndex(o)});i.push(a)}return ot.workingColorSpace!==Dt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ot.workingColorSpace}" not supported.`),fs(r,e),cM(r,e,t),Promise.all(i).then(function(){return e.targets!==void 0?sM(r,e.targets,t):r})}var Dm=function(){"use strict";var r="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuikqbeeedddillviebeoweuec:q;iekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbol79IV9Rbrq:P8Yqdbk;3sezu8Jjjjjbcj;eb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Radz1jjjbhwcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhDcbhqinaqae9pmeaDaeaq9RaqaDfae6Egkcsfgocl4cifcd4hxdndndndnaoc9WGgmTmbcbhPcehsawcjdfhzalhHinaraH9Rax6midnaraHaxfgl9RcK6mbczhoinawcj;cbfaogifgoc9WfhOdndndndndnaHaic9WfgAco4fRbbaAci4coG4ciGPlbedibkaO9cb83ibaOcwf9cb83ibxikaOalRblalRbbgAco4gCaCciSgCE86bbaocGfalclfaCfgORbbaAcl4ciGgCaCciSgCE86bbaocVfaOaCfgORbbaAcd4ciGgCaCciSgCE86bbaoc7faOaCfgORbbaAciGgAaAciSgAE86bbaoctfaOaAfgARbbalRbegOco4gCaCciSgCE86bbaoc91faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc4faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc93faAaCfgARbbaOciGgOaOciSgOE86bbaoc94faAaOfgARbbalRbdgOco4gCaCciSgCE86bbaoc95faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc96faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc97faAaCfgARbbaOciGgOaOciSgOE86bbaoc98faAaOfgORbbalRbiglco4gAaAciSgAE86bbaoc99faOaAfgORbbalcl4ciGgAaAciSgAE86bbaoc9:faOaAfgORbbalcd4ciGgAaAciSgAE86bbaocufaOaAfgoRbbalciGglalciSglE86bbaoalfhlxdkaOalRbwalRbbgAcl4gCaCcsSgCE86bbaocGfalcwfaCfgORbbaAcsGgAaAcsSgAE86bbaocVfaOaAfgORbbalRbegAcl4gCaCcsSgCE86bbaoc7faOaCfgORbbaAcsGgAaAcsSgAE86bbaoctfaOaAfgORbbalRbdgAcl4gCaCcsSgCE86bbaoc91faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc4faOaAfgORbbalRbigAcl4gCaCcsSgCE86bbaoc93faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc94faOaAfgORbbalRblgAcl4gCaCcsSgCE86bbaoc95faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc96faOaAfgORbbalRbvgAcl4gCaCcsSgCE86bbaoc97faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc98faOaAfgORbbalRbogAcl4gCaCcsSgCE86bbaoc99faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc9:faOaAfgORbbalRbrglcl4gAaAcsSgAE86bbaocufaOaAfgoRbbalcsGglalcsSglE86bbaoalfhlxekaOal8Pbb83bbaOcwfalcwf8Pbb83bbalczfhlkdnaiam9pmbaiczfhoaral9RcL0mekkaiam6mialTmidnakTmbawaPfRbbhOcbhoazhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkkazcefhzaPcefgPad6hsalhHaPad9hmexvkkcbhlasceGmdxikalaxad2fhCdnakTmbcbhHcehsawcjdfhminaral9Rax6mialTmdalaxfhlawaHfRbbhOcbhoamhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkamcefhmaHcefgHad6hsaHad9hmbkaChlxikcbhocehsinaral9Rax6mdalTmealaxfhlaocefgoad6hsadao9hmbkaChlxdkcbhlasceGTmekc9:hoxikabaqad2fawcjdfakad2z1jjjb8Aawawcjdfakcufad2fadz1jjjb8Aakaqfhqalmbkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;ebf8Kjjjjbaok;yzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecjez:jjjjb8AavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk;siliui99iue99dnaeTmbcbhiabhlindndnJ;Zl81Zalcof8UebgvciV:Y:vgoal8Ueb:YNgrJb;:FSNJbbbZJbbb:;arJbbbb9GEMgw:lJbbb9p9DTmbaw:OhDxekcjjjj94hDkalclf8Uebhqalcdf8UebhkabavcefciGaiVcetfaD87ebdndnaoak:YNgwJb;:FSNJbbbZJbbb:;awJbbbb9GEMgx:lJbbb9p9DTmbax:Ohkxekcjjjj94hkkabavcdfciGaiVcetfak87ebdndnaoaq:YNgoJb;:FSNJbbbZJbbb:;aoJbbbb9GEMgx:lJbbb9p9DTmbax:Ohqxekcjjjj94hqkabavcufciGaiVcetfaq87ebdndnJbbjZararN:tawawN:taoaoN:tgrJbbbbarJbbbb9GE:rJb;:FSNJbbbZMgr:lJbbb9p9DTmbar:Ohqxekcjjjj94hqkabavciGaiVcetfaq87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2geTmbinababydbgdcwtcw91:Yadce91cjjj;8ifcjjj98G::NUdbabclfhbaecufgembkkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaiczfhiaeczfheadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkkkebcjwklz9Kbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuikqbbebeedddilve9Weeeviebeoweuec:q;Aekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbwl79IV9RbDq;t9tqlbzik9:evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaec:q:yjjbfai86bbaecitc:q1jjbfab8Piw83ibaecefgecjd9hmbkk;h8JlHud97euo978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Rad;8qbbcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhwcbhDinaDae9pmeawaeaD9RaDawfae6Egqcsfgoc9WGgkci2hxakcethmaocl4cifcd4hPabaDad2fhscbhzdnincehHalhOcbhAdninaraO9RaP6miavcj;cbfaAak2fhCaOaPfhlcbhidnakc;ab6mbaral9Rc;Gb6mbcbhoinaCaofhidndndndndnaOaoco4fRbbgXciGPlbedibkaipxbbbbbbbbbbbbbbbbpklbxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklbalczfhlkdndndndndnaXcd4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklzxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklzalczfhlkdndndndndnaXcl4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklaxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklaalczfhlkdndndndndnaXco4Plbedibkaipxbbbbbbbbbbbbbbbbpkl8WxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalclfaYpQbfaXc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalcwfaYpQbfaXc:q:yjjbfRbbfhlxekaialpbbbpkl8Walczfhlkaoc;abfhiaocjefak0meaihoaral9Rc;Fb0mbkkdndnaiak9pmbaici4hoinaral9RcK6mdaCaifhXdndndndndnaOaico4fRbbaocoG4ciGPlbedibkaXpxbbbbbbbbbbbbbbbbpklbxikaXalpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaXalpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaXalpbbbpklbalczfhlkaocdfhoaiczfgiak6mbkkalTmbaAci6hHalhOaAcefgohAaoclSmdxekkcbhlaHceGmdkdnakTmbavcjdfazfhiavazfpbdbhYcbhXinaiavcj;cbfaXfgopblbgLcep9TaLpxeeeeeeeeeeeeeeeegQp9op9Hp9rgLaoakfpblbg8Acep9Ta8AaQp9op9Hp9rg8ApmbzeHdOiAlCvXoQrLgEaoamfpblbg3cep9Ta3aQp9op9Hp9rg3aoaxfpblbg5cep9Ta5aQp9op9Hp9rg5pmbzeHdOiAlCvXoQrLg8EpmbezHdiOAlvCXorQLgQaQpmbedibedibedibediaYp9UgYp9AdbbaiadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaEa8EpmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwKDYq8AkEx3m5P8Es8FgLa3a5pmwKDYq8AkEx3m5P8Es8Fg8ApmbezHdiOAlvCXorQLgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfhiaXczfgXak6mbkkazclfgzad6mbkasavcjdfaqad2;8qbbavavcjdfaqcufad2fad;8qbbaqaDfhDc9:hoalmexikkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;kbf8Kjjjjbaokwbz:bjjjbk;uzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecje;8kbavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:EPliuo97eue978Jjjjjbca9Rhidndnadcl9hmbdnaec98GglTmbcbhvabhdinadadpbbbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbadczfhdavclfgval6mbkkalae9pmeaiaeciGgvcdtgdVcbczad9R;8kbaiabalcdtfglad;8qbbdnavTmbaiaipblbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpklbkalaiad;8qbbskdnaec98GgxTmbcbhvabhdinadczfglalpbbbgopxbbbbbbFFbbbbbbFFgkp9oadpbbbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpkbbadaDakp9oawaopmbezHdiOAlvCXorQLp9qpkbbadcafhdavclfgvax6mbkkaxae9pmbaiaeciGgvcitgdfcbcaad9R;8kbaiabaxcitfglad;8qbbdnavTmbaiaipblzgopxbbbbbbFFbbbbbbFFgkp9oaipblbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpklzaiaDakp9oawaopmbezHdiOAlvCXorQLp9qpklbkalaiad;8qbbkk;4wllue97euv978Jjjjjbc8W9Rhidnaec98GglTmbcbhvabhoinaiaopbbbgraoczfgwpbbbgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklbaopxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblbpEb:T:j83ibaocwfarp5eaipblbpEe:T:j83ibawaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblbpEd:T:j83ibaocKfakp5eaipblbpEi:T:j83ibaocafhoavclfgval6mbkkdnalae9pmbaiaeciGgvcitgofcbcaao9R;8kbaiabalcitfgwao;8qbbdnavTmbaiaipblbgraipblzgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklaaipxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblapEb:T:j83ibaiarp5eaipblapEe:T:j83iwaiaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblapEd:T:j83izaiakp5eaipblapEi:T:j83iKkawaiao;8qbbkk:Pddiue978Jjjjjbc;ab9Rhidnadcd4ae2glc98GgvTmbcbhdabheinaeaepbbbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepkbbaeczfheadclfgdav6mbkkdnaval9pmbaialciGgdcdtgeVcbc;abae9R;8kbaiabavcdtfgvae;8qbbdnadTmbaiaipblbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepklbkavaiae;8qbbkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkkebcjwklz9Tbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var i=WebAssembly.validate(t)?e:r,s,a=WebAssembly.instantiate(o(i),{}).then(function(p){s=p.instance,s.exports.__wasm_call_ctors()});function o(p){for(var b=new Uint8Array(p.length),x=0;x<p.length;++x){var y=p.charCodeAt(x);b[x]=y>96?y-97:y>64?y-39:y+4}for(var w=0,x=0;x<p.length;++x)b[w++]=b[x]<60?n[b[x]]:(b[x]-60)*64+b[++x];return b.buffer.slice(0,w)}function l(p,b,x,y,w,S){var T=s.exports.sbrk,N=x+3&-4,_=T(N*y),M=T(w.length),k=new Uint8Array(s.exports.memory.buffer);k.set(w,M);var P=p(_,x,y,M,w.length);if(P==0&&S&&S(_,N,y),b.set(k.subarray(_,_+x*y)),T(_-T(0)),P!=0)throw new Error("Malformed buffer data: "+P)}var c={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp"},h={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},u=[],d=0;function f(p){var b={object:new Worker(p),pending:0,requests:{}};return b.object.onmessage=function(x){var y=x.data;b.pending-=y.count,b.requests[y.id][y.action](y.value),delete b.requests[y.id]},b}function m(p){for(var b="var instance; var ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(o(i))+"]), {}).then(function(result) { instance = result.instance; instance.exports.__wasm_call_ctors(); });self.onmessage = workerProcess;"+l.toString()+g.toString(),x=new Blob([b],{type:"text/javascript"}),y=URL.createObjectURL(x),w=0;w<p;++w)u[w]=f(y);URL.revokeObjectURL(y)}function v(p,b,x,y,w){for(var S=u[0],T=1;T<u.length;++T)u[T].pending<S.pending&&(S=u[T]);return new Promise(function(N,_){var M=new Uint8Array(x),k=d++;S.pending+=p,S.requests[k]={resolve:N,reject:_},S.object.postMessage({id:k,count:p,size:b,source:M,mode:y,filter:w},[M.buffer])})}function g(p){a.then(function(){var b=p.data;try{var x=new Uint8Array(b.count*b.size);l(s.exports[b.mode],x,b.count,b.size,b.source,s.exports[b.filter]),self.postMessage({id:b.id,count:b.count,action:"resolve",value:x},[x.buffer])}catch(y){self.postMessage({id:b.id,count:b.count,action:"reject",value:y})}})}return{ready:a,supported:!0,useWorkers:function(p){m(p)},decodeVertexBuffer:function(p,b,x,y,w){l(s.exports.meshopt_decodeVertexBuffer,p,b,x,y,s.exports[c[w]])},decodeIndexBuffer:function(p,b,x,y){l(s.exports.meshopt_decodeIndexBuffer,p,b,x,y)},decodeIndexSequence:function(p,b,x,y){l(s.exports.meshopt_decodeIndexSequence,p,b,x,y)},decodeGltfBuffer:function(p,b,x,y,w,S){l(s.exports[h[w]],p,b,x,y,s.exports[c[S]])},decodeGltfBufferAsync:function(p,b,x,y,w){return u.length>0?v(p,b,x,h[y],c[w]):a.then(function(){var S=new Uint8Array(p*b);return l(s.exports[h[y]],S,p,b,x,s.exports[c[w]]),S})}}}();var gi="world/assets/",hM=new cs,Nm=new ac().setMeshoptDecoder(Dm),Om=8;function Um(r){Om=r}var hd={},cc=new Map;function ud(r,e){let t=r+(e?"#s":"");if(!hd[t]){let n=hM.load(gi+"tex/"+r,()=>(cc.get(n)||[]).forEach(i=>{i.needsUpdate=!0}));n.wrapS=n.wrapT=Bt,n.anisotropy=Om,e&&(n.colorSpace=Je),hd[t]=n}return hd[t]}function Ja(r,e){let t=r.clone();return t.repeat.set(e[0],e[1]),r.image&&(t.needsUpdate=!0),cc.has(r)||cc.set(r,[]),cc.get(r).push(t),t}function jt(r,{size:e=4,repeat:t=null,color:n=16777215,rough:i=1,metal:s=0,normalScale:a=1,side:o=Pn,env:l=1}={}){let c=t||[1/e,1/e],h=ud(r+"_arm.webp"),u=new Xe({map:Ja(ud(r+"_diff.webp",!0),c),normalMap:Ja(ud(r+"_nor.webp"),c),aoMap:Ja(h,c),roughnessMap:Ja(h,c),metalnessMap:s?Ja(h,c):null,color:n,roughness:i,metalness:s,side:o,envMapIntensity:l});return u.normalScale.set(a,a),u}var Z={};function uM(){let r=document.createElement("canvas");r.width=256,r.height=512;let e=r.getContext("2d");e.fillStyle="#efe6d2",e.fillRect(0,0,256,512),e.fillStyle="#5a4634";for(let n=0;n<=4;n++)e.fillRect(n*64-3,0,6,512);for(let n=0;n<=8;n++)e.fillRect(0,n*64-3,256,6);e.fillRect(0,0,256,14),e.fillRect(0,498,256,14),e.fillRect(0,0,14,512),e.fillRect(242,0,14,512);let t=new zt(r);return t.colorSpace=Je,t.anisotropy=8,t}function km(){return Object.assign(Z,{stone:jt("japanese_stone_wall",{size:4.6,normalScale:1.5}),roof:jt("grey_roof_tiles",{size:2.4,color:7172214,normalScale:1.3}),thatch:jt("thatch_roof_angled",{size:2.5,color:11901552}),hinoki:jt("hinoki_planks",{size:2.2}),cedar:jt("japanese_cedar_planks",{size:2.4,color:9069640}),darkwood:jt("dark_wooden_planks",{size:2,color:7033926}),charred:jt("dark_wooden_planks",{size:2,color:2762018}),tatami:jt("tatami_mat",{size:1.8}),marble:jt("marble_01",{size:3,color:3815997,rough:.35,env:1.4}),whiteMarble:jt("marble_01",{size:3,color:15328474,rough:.3,env:1.2}),granite:jt("granite_tile",{size:2.5,color:12170411}),grass:jt("leafy_grass",{size:4.5,color:9411700}),gravel:jt("gravel_floor",{size:2.5,color:11053735}),rock:jt("rock_face",{size:9,color:10130572,normalScale:1.6}),sand:jt("coast_sand_01",{size:5}),paving:jt("herringbone_pavement",{size:3,color:12432808}),plaster:jt("plastered_wall",{size:3,color:15261904}),bamboo:jt("bamboo_wall",{size:2}),post:new Xe({color:2826523,roughness:.75}),bronze:new Xe({color:9202239,roughness:.35,metalness:1}),blackMetal:new Xe({color:1447706,roughness:.4,metalness:.8}),glass:new Jt({color:2767424,roughness:.03,metalness:.1,transparent:!0,opacity:.32,envMapIntensity:.9,depthWrite:!1,side:wt}),shoji:new Xe({map:uM(),color:13221542,roughness:.95,emissive:16767392,emissiveIntensity:0}),warmGlow:new Xe({color:16769712,emissive:16762746,emissiveIntensity:0}),soffit:jt("hinoki_planks",{size:1.6,color:10122582,side:pn}),pool:new Jt({color:2060154,roughness:.05,metalness:0,transparent:!0,opacity:.88,envMapIntensity:1.8,clearcoat:1}),poolTile:new Xe({color:998212,roughness:.6}),koi:new Jt({color:1912618,roughness:.05,transparent:!0,opacity:.92,envMapIntensity:1.5,clearcoat:1}),paper:new Xe({color:15916208,roughness:.9,emissive:16751176,emissiveIntensity:0,side:wt}),screenGlow:new Xe({color:727072,emissive:3843784,emissiveIntensity:.9,roughness:.3})}),Z.grass.onBeforeCompile=r=>{r.vertexShader=r.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWP;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;`),r.fragmentShader=r.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vWP;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`).replace("#include <map_fragment>",`#include <map_fragment>
float pn = vn(vWP.xz*0.035)*0.6 + vn(vWP.xz*0.11)*0.4;
diffuseColor.rgb *= mix(vec3(0.62,0.7,0.5), vec3(1.15,1.08,0.92), pn);`)},Z}var fd={};window.__pk=(r,e)=>{let t=fd[r];if(!t)return;let n=atob(e),i=new Uint8Array(n.length);for(let s=0;s<n.length;s++)i[s]=n.charCodeAt(s);delete fd[r],t.ok(i.buffer)};function Qa(r){return new Promise((e,t)=>{fd[r]={ok:e};let n=document.createElement("script");n.src=r+".js",n.onerror=()=>t(new Error("load "+r)),n.onload=()=>n.remove(),document.head.appendChild(n)})}var Gr=!!window.__PACKED;function dM(r){return Gr?Qa(r).then(e=>new Promise((t,n)=>Nm.parse(e,r.replace(/[^/]*$/,""),t,n))):Nm.loadAsync(r)}var dd={};function Vr(r){return dd[r]||(dd[r]=dM(gi+"models/"+r+".glb").then(e=>(e.scene.traverse(t=>{t.isMesh&&(t.castShadow=!0,t.receiveShadow=!0,t.material&&(t.material.envMapIntensity=1))}),e)).catch(e=>(console.warn("\u6A21\u578B\u8F09\u5165\u5931\u6557",r,e),null))),dd[r]}var Fm=[],$a=[];function Ct(r,e,{pos:t=[0,0,0],height:n=null,width:i=null,rotY:s=0,shadow:a=!0}={}){return Fm.push({parent:r,name:e,pos:t,height:n,width:i,rotY:s,shadow:a}),Vr(e),Promise.resolve(null)}async function Bm(r){let e={};Fm.splice(0).forEach(a=>(e[a.name]=e[a.name]||[]).push(a));let t=new Me,n=new Me,i=new Me,s=new Me;await Promise.all(Object.entries(e).map(async([a,o])=>{let l=await Vr(a);if(!l)return;let c=l.scene;c.updateMatrixWorld(!0);let h=new gn().setFromObject(c),u=h.getSize(new A),d=h.getCenter(new A),f=new Me().makeTranslation(-d.x,-h.min.y,-d.z),m=o.map(b=>{let x=b.height?b.height/u.y:b.width?b.width/Math.max(u.x,u.z):1;return b.parent.updateMatrixWorld(!0),t.makeTranslation(b.pos[0],b.pos[1],b.pos[2]),n.makeRotationY(b.rotY),i.makeScale(x,x,x),b.big=Math.max(u.x,u.y,u.z)*x>1.6,s.copy(b.parent.matrixWorld).multiply(t).multiply(n).multiply(i).multiply(f).clone()}),v=new gn(new A(-u.x/2,0,-u.z/2),new A(u.x/2,u.y,u.z/2)),g=o.map((b,x)=>{let y=new Me().copy(m[x]).multiply(new Me().copy(f).invert()),w={name:a,box:v.clone().applyMatrix4(y),ims:[],i:x};return $a.push(w),w}),p=o.some(b=>b.big)&&o.every(b=>b.shadow);c.traverse(b=>{if(!b.isMesh)return;let x=b.geometry;x.morphAttributes&&Object.keys(x.morphAttributes).length&&(x=x.clone(),x.morphAttributes={});let y=new mn(x,b.material,o.length);m.forEach((w,S)=>y.setMatrixAt(S,s.multiplyMatrices(w,b.matrixWorld))),y.castShadow=p,y.receiveShadow=!0,y.name=a,y.instanceMatrix.needsUpdate=!0,y.computeBoundingSphere(),g.forEach(w=>w.ims.push(y)),r.add(y)})}))}var fM=/chandelier|industrial_lamp|picture_frame|mirror|wall_clock|television_02|ceiling|projector|wooden_lantern|street_lamp|boulder|outdoor_table/i;function zm(r){let e=new Bi,t=new A(0,-1,0),n=new Me,i=new Me,s=new Set,a=0;return $a.slice().sort((o,l)=>o.box.min.y-l.box.min.y).forEach(o=>{if(fM.test(o.name))return;let l=o.box.getCenter(new A);e.set(new A(l.x,o.box.min.y+.35,l.z),t),e.far=14;let c=e.intersectObjects(r.children,!0).find(u=>u.object.name!==o.name&&u.object.visible&&!(u.object.material&&(u.object.material.transparent||u.object.material.isShaderMaterial))&&!u.object.userData.noSettle);if(!c)return;let h=c.point.y-o.box.min.y;Math.abs(h)<.005||h<-12||(i.makeTranslation(0,h,0),o.ims.forEach(u=>{u.getMatrixAt(o.i,n),u.setMatrixAt(o.i,n.premultiply(i)),u.instanceMatrix.needsUpdate=!0,u.computeBoundingSphere(),s.add(u)}),o.box.translate(new A(0,h,0)),a++)}),a}function z(r,e,t,n,i=0,s=0,a=0,o=null){let l=new rn(r,e,t);eo(l);let c=new Te(l,n);return c.position.set(i,s,a),c.castShadow=c.receiveShadow=!0,o&&o.add(c),c}function eo(r){let e=r.attributes.position,t=r.attributes.normal,n=r.attributes.uv;for(let i=0;i<e.count;i++){let s=Math.abs(t.getX(i)),a=Math.abs(t.getY(i)),o=Math.abs(t.getZ(i));a>=s&&a>=o?n.setXY(i,e.getX(i),e.getZ(i)):s>=o?n.setXY(i,e.getZ(i),e.getY(i)):n.setXY(i,e.getX(i),e.getY(i))}return n.needsUpdate=!0,r}function pd({w:r,d:e,overhang:t=2.2,h:n=null,eaveY:i=0,mat:s=Z.roof,ridgeMat:a=Z.post,sag:o=.16,lift:l=.9,seg:c=18}){let h=r/2,u=e/2,d=h+t,f=u+t;n=n??Math.min(h,u)*.85;let m=Math.max(h-u,.4),v=[[[-d,f],[d,f],[-m,0],[m,0]],[[d,-f],[-d,-f],[m,0],[-m,0]],[[d,f],[d,-f],[m,0],[m,0]],[[-d,-f],[-d,f],[-m,0],[-m,0]]],g=[],p=[],b=[],x=0;v.forEach(([_,M,k,P])=>{let W=Math.hypot(M[0]-_[0],M[1]-_[1]),L=Math.hypot(n,Math.hypot((_[0]+M[0])/2-(k[0]+P[0])/2,(_[1]+M[1])/2-(k[1]+P[1])/2));for(let B=0;B<=c;B++)for(let H=0;H<=c;H++){let j=H/c,Q=B/c,q=_[0]+(M[0]-_[0])*j,R=_[1]+(M[1]-_[1])*j,F=k[0]+(P[0]-k[0])*j,Y=k[1]+(P[1]-k[1])*j,O=q+(F-q)*Q,X=R+(Y-R)*Q,ne=Math.pow(Math.abs(2*j-1),6),ve=i+n*Q-n*o*Math.sin(Math.PI*Q)+l*ne*Math.pow(1-Q,2);g.push(O,ve,X),p.push(j*W,Q*L)}for(let B=0;B<c;B++)for(let H=0;H<c;H++){let j=x+B*(c+1)+H;b.push(j,j+1,j+c+1,j+1,j+c+2,j+c+1)}x+=(c+1)*(c+1)});let y=new ct;y.setAttribute("position",new We(g,3)),y.setAttribute("uv",new We(p,2)),y.setIndex(b),y.computeVertexNormals();let w=new Ye,S=new Te(y,s);S.castShadow=!0,S.receiveShadow=!0;let T=new Te(y,Z.soffit);T.position.y=-.22,T.receiveShadow=!0;let N=z(2*m+.6,.55,.7,a,0,i+n+.1,0,w);return[-1,1].forEach(_=>z(.5,1.1,.9,a,_*(m+.35),i+n+.35,0,w)),N.castShadow=!0,w.add(S,T),w}function lc(r,e){let t=Math.sin(r*12.9898+e*78.233)*43758.5453;return t-Math.floor(t)}function md(r,e){let t=Math.floor(r),n=Math.floor(e),i=r-t,s=e-n,a=i*i*(3-2*i),o=s*s*(3-2*s),l=lc(t,n),c=lc(t+1,n),h=lc(t,n+1),u=lc(t+1,n+1);return l+(c-l)*a+(h-l)*o+(l-c-h+u)*a*o}function ps(r,e,t=4){let n=0,i=.5,s=1;for(let a=0;a<t;a++)n+=i*md(r*s,e*s),s*=2,i*=.5;return n}var pM=gi+"sfx/",Hm={study:["calm-morning","golden-whisper","chopin-nocturne"],living:["jazz-cafe-morning","chillhop-jazz-coffee-shop","sundowners","bossa-nova-summer"],pilot:["rue-de-printemps","bossa-nova-summer","calm-morning"],forge:["lo-fi-chillhop","are-you-still-in-bed","golden-whisper"],audit:["piano-nocturne-lofi","autumn-autumn.mp3","golden-whisper"],atelier:["evening-all-piano-music","clair-de-lune-music-box","snowmallow"],drift:["morning-garden","morning-spring-spring","winter-morning","warm-summer-evening","summer-night"],contract:["autumn-piano-music","chopin-nocturne","holy-night"],tea:["morning-garden","clair-de-lune-music-box","spring"],gym:["lo-fi-chillhop","chillhop-jazz-coffee-shop","sundowners"],pool:["bossa-nova-summer","sundowners","warm-summer-evening"],guest:["piano-nocturne-lofi","summer-night","clair-de-lune-music-box"]},mM=r=>r>=3&&r<=5?"spring":r>=6&&r<=8?"summer":r>=9&&r<=11?"autumn":"winter",gM=r=>r<5?"night":r<11?"morning":r<17?"afternoon":r<22?"evening":"night",to=(window.OFFICE_PLAYLIST||[]).map(r=>{let e=r.f||r,[t,n]=e.split("-");return{f:e,slot:t,season:n,g:r.g||.6}}),js=(r,e)=>r+Math.random()*(e-r),gd=r=>r[Math.floor(Math.random()*r.length)],hc=class{constructor(){this.ctx=null,this.buf={},this.started=!1,this.music={},this.cur=null,this.ch="",this.played={},this.curBy={}}async start(){if(this.started)return;this.started=!0;let e=window.AudioContext||window.webkitAudioContext;if(!e)return;let t=this.ctx=new e;this.master=t.createGain(),this.master.gain.value=.9,this.lp=t.createBiquadFilter(),this.lp.type="lowpass",this.lp.frequency.value=18e3,this.amb=t.createGain(),this.amb.connect(this.lp),this.lp.connect(this.master),this.master.connect(t.destination);let n=["wave1","wave2","wave3","wave4","gull1","gull2","gull3","gull4","wind","birds","crickets"];await Promise.all(n.map(i=>this.load(i))),this.loops={};for(let i of["wind","birds","crickets"]){if(!this.buf[i])continue;let s=t.createBufferSource(),a=t.createGain();s.buffer=this.buf[i],s.loop=!0,a.gain.value=0,s.connect(a),a.connect(this.amb),s.start(0,Math.random()*this.buf[i].duration),this.loops[i]=a}this.waveT=.2,this.gullT=js(4,10),document.addEventListener("visibilitychange",()=>{document.hidden?t.suspend():t.resume()})}async load(e){try{let t=await fetch(pM+e+".mp3");this.buf[e]=await this.ctx.decodeAudioData(await t.arrayBuffer())}catch{}}one(e,t,n=0,i=1){let s=this.buf[e];if(!s)return;let a=this.ctx,o=a.createBufferSource(),l=a.createGain(),c=a.createStereoPanner?a.createStereoPanner():null;o.buffer=s,o.playbackRate.value=i,l.gain.value=t,c?(c.pan.value=n,o.connect(l),l.connect(c),c.connect(this.amb)):(o.connect(l),l.connect(this.amb)),o.start()}update(e,t,n,i,s){if(!this.ctx||!this.loops)return;let a=this.ctx.currentTime,o=!!s,l=Math.max(0,t.y),c=Math.hypot(t.x,t.z),h=Math.min(1,Math.max(.25,(c-60)/160+(l<40?.25:0))),u=Math.min(.55,.12+l/500)*(o?.35:1),d=i==="day"?1:i==="dusk"?.45:0,f=i==="night"?1:i==="dusk"?.25:0,m=(v,g)=>v&&v.gain.setTargetAtTime(g,a,.8);m(this.loops.wind,u),m(this.loops.birds,.35*d*(o?.4:1)*(l<120?1:.5)),m(this.loops.crickets,.3*f*(o?.5:1)),this.lp.frequency.setTargetAtTime(o?1400:18e3,a,.4),this.amb.gain.setTargetAtTime(o?.6:1,a,.4),this.waveT-=e,this.waveT<=0&&(this.waveT=js(1.4,3.6),this.one(gd(["wave1","wave2","wave3","wave4"]),.55*h,js(-.8,.8),js(.85,1.05))),this.gullT-=e,this.gullT<=0&&(this.gullT=js(9,26),i!=="night"&&!o&&this.one(gd(["gull1","gull2","gull3","gull4"]),.28,js(-.9,.9),js(.92,1.08))),this.musicFrame(n,s)}pool(e,t){let n=mM(+t.date.slice(5,7));if(Hm[e]){let s=to.filter(o=>Hm[e].some(l=>o.f.includes(l))),a=s.filter(o=>o.season==="all"||o.season===n);return a.length>=2?a:s}let i=to.filter(s=>s.slot===e&&(s.season==="all"||s.season===n));return i.length?i:to.filter(s=>s.slot===e)}next(e,t){let n=this.pool(e,t);if(!n.length)return null;let i=this.played[e]||[],s=n.filter(o=>!i.includes(o.f)),a=gd(s.length?s:n).f;return i.push(a),i.length>=n.length&&(i=[a]),this.played[e]=i,this.curBy[e]=a,a}player(e){if(!this.music[e]){let t=new Audio("audio/source/"+encodeURIComponent(e));t.preload="auto",t.volume=0,t.g=(to.find(n=>n.f===e)||{}).g||.6,t.addEventListener("ended",()=>{t.currentTime=0,t.done=!0}),this.music[e]=t}return this.music[e]}musicFrame(e,t){if(!to.length)return;let n=t?t.id:gM(e.h);(n!==this.ch||!this.cur)&&(this.ch=n,this.cur=this.curBy[n]||this.next(n,e));let i=this.cur&&this.player(this.cur);i&&(i.done||i.duration&&i.duration-i.currentTime<3)&&(i.done=!1,this.cur=this.next(this.ch,e));let s=document.hidden;for(let[a,o]of Object.entries(this.music)){let l=!s&&a===this.cur?.55*o.g:0;o.volume=Math.max(0,Math.min(1,o.volume+Math.sign(l-o.volume)*Math.min(Math.abs(l-o.volume),.01))),l>0&&o.paused&&o.play().catch(()=>{}),l===0&&o.volume===0&&!o.paused&&o.pause()}}};var uc=class extends Te{constructor(e,t={}){super(e),this.isWater=!0;let n=this,i=t.textureWidth!==void 0?t.textureWidth:512,s=t.textureHeight!==void 0?t.textureHeight:512,a=t.clipBias!==void 0?t.clipBias:0,o=t.alpha!==void 0?t.alpha:1,l=t.time!==void 0?t.time:0,c=t.waterNormals!==void 0?t.waterNormals:null,h=t.sunDirection!==void 0?t.sunDirection:new A(.70707,.70707,0),u=new we(t.sunColor!==void 0?t.sunColor:16777215),d=new we(t.waterColor!==void 0?t.waterColor:8355711),f=t.eye!==void 0?t.eye:new A(0,0,0),m=t.distortionScale!==void 0?t.distortionScale:20,v=t.side!==void 0?t.side:Pn,g=t.fog!==void 0?t.fog:!1,p=new En,b=new A,x=new A,y=new A,w=new Me,S=new A(0,0,-1),T=new dt,N=new A,_=new A,M=new dt,k=new Me,P=new Wt,W=new Et(i,s),L={name:"MirrorShader",uniforms:Xt.merge([xe.fog,xe.lights,{normalSampler:{value:null},mirrorSampler:{value:null},alpha:{value:1},time:{value:0},size:{value:1},distortionScale:{value:20},textureMatrix:{value:new Me},sunColor:{value:new we(8355711)},sunDirection:{value:new A(.70707,.70707,0)},eye:{value:new A},waterColor:{value:new we(5592405)}}]),vertexShader:`
				uniform mat4 textureMatrix;
				uniform float time;

				varying vec4 mirrorCoord;
				varying vec4 worldPosition;

				#include <common>
				#include <fog_pars_vertex>
				#include <shadowmap_pars_vertex>
				#include <logdepthbuf_pars_vertex>

				void main() {
					mirrorCoord = modelMatrix * vec4( position, 1.0 );
					worldPosition = mirrorCoord.xyzw;
					mirrorCoord = textureMatrix * mirrorCoord;
					vec4 mvPosition =  modelViewMatrix * vec4( position, 1.0 );
					gl_Position = projectionMatrix * mvPosition;

				#include <beginnormal_vertex>
				#include <defaultnormal_vertex>
				#include <logdepthbuf_vertex>
				#include <fog_vertex>
				#include <shadowmap_vertex>
			}`,fragmentShader:`
				uniform sampler2D mirrorSampler;
				uniform float alpha;
				uniform float time;
				uniform float size;
				uniform float distortionScale;
				uniform sampler2D normalSampler;
				uniform vec3 sunColor;
				uniform vec3 sunDirection;
				uniform vec3 eye;
				uniform vec3 waterColor;

				varying vec4 mirrorCoord;
				varying vec4 worldPosition;

				vec4 getNoise( vec2 uv ) {
					vec2 uv0 = ( uv / 103.0 ) + vec2(time / 17.0, time / 29.0);
					vec2 uv1 = uv / 107.0-vec2( time / -19.0, time / 31.0 );
					vec2 uv2 = uv / vec2( 8907.0, 9803.0 ) + vec2( time / 101.0, time / 97.0 );
					vec2 uv3 = uv / vec2( 1091.0, 1027.0 ) - vec2( time / 109.0, time / -113.0 );
					vec4 noise = texture2D( normalSampler, uv0 ) +
						texture2D( normalSampler, uv1 ) +
						texture2D( normalSampler, uv2 ) +
						texture2D( normalSampler, uv3 );
					return noise * 0.5 - 1.0;
				}

				void sunLight( const vec3 surfaceNormal, const vec3 eyeDirection, float shiny, float spec, float diffuse, inout vec3 diffuseColor, inout vec3 specularColor ) {
					vec3 reflection = normalize( reflect( -sunDirection, surfaceNormal ) );
					float direction = max( 0.0, dot( eyeDirection, reflection ) );
					specularColor += pow( direction, shiny ) * sunColor * spec;
					diffuseColor += max( dot( sunDirection, surfaceNormal ), 0.0 ) * sunColor * diffuse;
				}

				#include <common>
				#include <packing>
				#include <bsdfs>
				#include <fog_pars_fragment>
				#include <logdepthbuf_pars_fragment>
				#include <lights_pars_begin>
				#include <shadowmap_pars_fragment>
				#include <shadowmask_pars_fragment>

				void main() {

					#include <logdepthbuf_fragment>
					vec4 noise = getNoise( worldPosition.xz * size );
					vec3 surfaceNormal = normalize( noise.xzy * vec3( 1.5, 1.0, 1.5 ) );

					vec3 diffuseLight = vec3(0.0);
					vec3 specularLight = vec3(0.0);

					vec3 worldToEye = eye-worldPosition.xyz;
					vec3 eyeDirection = normalize( worldToEye );
					sunLight( surfaceNormal, eyeDirection, 100.0, 2.0, 0.5, diffuseLight, specularLight );

					float distance = length(worldToEye);

					vec2 distortion = surfaceNormal.xz * ( 0.001 + 1.0 / distance ) * distortionScale;
					vec3 reflectionSample = vec3( texture2D( mirrorSampler, mirrorCoord.xy / mirrorCoord.w + distortion ) );

					float theta = max( dot( eyeDirection, surfaceNormal ), 0.0 );
					float rf0 = 0.3;
					float reflectance = rf0 + ( 1.0 - rf0 ) * pow( ( 1.0 - theta ), 5.0 );
					vec3 scatter = max( 0.0, dot( surfaceNormal, eyeDirection ) ) * waterColor;
					vec3 albedo = mix( ( sunColor * diffuseLight * 0.3 + scatter ) * getShadowMask(), ( vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight ), reflectance);
					vec3 outgoingLight = albedo;
					gl_FragColor = vec4( outgoingLight, alpha );

					#include <tonemapping_fragment>
					#include <colorspace_fragment>
					#include <fog_fragment>	
				}`},B=new ft({name:L.name,uniforms:Xt.clone(L.uniforms),vertexShader:L.vertexShader,fragmentShader:L.fragmentShader,lights:!0,side:v,fog:g});B.uniforms.mirrorSampler.value=W.texture,B.uniforms.textureMatrix.value=k,B.uniforms.alpha.value=o,B.uniforms.time.value=l,B.uniforms.normalSampler.value=c,B.uniforms.sunColor.value=u,B.uniforms.waterColor.value=d,B.uniforms.sunDirection.value=h,B.uniforms.distortionScale.value=m,B.uniforms.eye.value=f,n.material=B,n.onBeforeRender=function(H,j,Q){if(x.setFromMatrixPosition(n.matrixWorld),y.setFromMatrixPosition(Q.matrixWorld),w.extractRotation(n.matrixWorld),b.set(0,0,1),b.applyMatrix4(w),N.subVectors(x,y),N.dot(b)>0)return;N.reflect(b).negate(),N.add(x),w.extractRotation(Q.matrixWorld),S.set(0,0,-1),S.applyMatrix4(w),S.add(y),_.subVectors(x,S),_.reflect(b).negate(),_.add(x),P.position.copy(N),P.up.set(0,1,0),P.up.applyMatrix4(w),P.up.reflect(b),P.lookAt(_),P.far=Q.far,P.updateMatrixWorld(),P.projectionMatrix.copy(Q.projectionMatrix),k.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),k.multiply(P.projectionMatrix),k.multiply(P.matrixWorldInverse),p.setFromNormalAndCoplanarPoint(b,x),p.applyMatrix4(P.matrixWorldInverse),T.set(p.normal.x,p.normal.y,p.normal.z,p.constant);let q=P.projectionMatrix;M.x=(Math.sign(T.x)+q.elements[8])/q.elements[0],M.y=(Math.sign(T.y)+q.elements[9])/q.elements[5],M.z=-1,M.w=(1+q.elements[10])/q.elements[14],T.multiplyScalar(2/T.dot(M)),q.elements[2]=T.x,q.elements[6]=T.y,q.elements[10]=T.z+1-a,q.elements[14]=T.w,f.setFromMatrixPosition(Q.matrixWorld);let R=H.getRenderTarget(),F=H.xr.enabled,Y=H.shadowMap.autoUpdate;n.visible=!1,H.xr.enabled=!1,H.shadowMap.autoUpdate=!1,H.setRenderTarget(W),H.state.buffers.depth.setMask(!0),H.autoClear===!1&&H.clear(),H.render(j,P),n.visible=!0,H.xr.enabled=F,H.shadowMap.autoUpdate=Y,H.setRenderTarget(R);let O=Q.viewport;O!==void 0&&H.state.viewport(O)}}};var Le={sea:0,l1:6,l2:14,l3:21},bi=[[-178,86],[-60,92],[60,84],[168,72],[180,10],[172,-104],[80,-124],[-60,-126],[-166,-114],[-186,-10]],qs=[[-150,62],[-75,70],[40,58],[150,54],[160,-20],[150,-100],[-140,-102],[-160,-20]],zi=[[-140,-14],[150,-16],[150,-102],[-140,-102]];function ln(r,e,t){let n=!1;for(let i=0,s=t.length-1;i<t.length;s=i++){let[a,o]=t[i],[l,c]=t[s];o>e!=c>e&&r<(l-a)*(e-o)/(c-o)+a&&(n=!n)}return n}function vd(r,e){return ln(r,e,zi)?Le.l3:ln(r,e,qs)?Le.l2:ln(r,e,bi)?Le.l1:Le.sea}function bd(r,e,t){let n=new Ia(r.map(([a,o])=>new oe(a,-o))),i=new Pl(n,4);i.rotateX(-Math.PI/2);let s=new Te(i,t);return s.position.y=e,s.receiveShadow=!0,s}function xd(r,e,t,n,{batter:i=.32,curve:s=.5,rows:a=6,rough:o=0}={}){let l=r.reduce((y,w)=>y+w[0],0)/r.length,c=r.reduce((y,w)=>y+w[1],0)/r.length,h=[],u=[],d=[],f=0,m=0,v=r.length,g=[];for(let y=0;y<v;y++){let w=r[y],S=r[(y+1)%v],T=S[0]-w[0],N=S[1]-w[1],_=Math.hypot(T,N),M=N/_,k=-T/_;(w[0]+T/2-l)*M+(w[1]+N/2-c)*k<0&&(M=-M,k=-k),g.push([M,k])}let p=r.map((y,w)=>{let S=g[(w-1+v)%v],T=g[w],N=S[0]+T[0],_=S[1]+T[1],M=Math.hypot(N,_)||1;N/=M,_/=M;let k=1/Math.max(.35,N*T[0]+_*T[1]);return[N*k,_*k]});for(let y=0;y<v;y++){let w=r[y],S=r[(y+1)%v],T=S[0]-w[0],N=S[1]-w[1],_=Math.hypot(T,N),M=Math.max(2,Math.ceil(_/3));for(let k=0;k<=a;k++)for(let P=0;P<=M;P++){let W=k/a,L=P/M,[B,H]=P===0?p[y]:P===M?p[(y+1)%v]:g[y],j=e-(e-t)*W,Q=e-j,q=i*Q*(1-s)+i*(e-t)*s*W*W,R=w[0]+T*L+B*q,F=w[1]+N*L+H*q,Y=j;if(o){let O=ps((m+_*L)*.15,j*.2)-.5;R+=B*O*o,F+=H*O*o,Y+=(md(R*.3,F*.3)-.5)*o*.4*W}h.push(R,Y,F),u.push(m+_*L,j)}for(let k=0;k<a;k++)for(let P=0;P<M;P++){let W=f+k*(M+1)+P;d.push(W,W+M+1,W+1,W+1,W+M+1,W+M+2)}f+=(a+1)*(M+1),m+=_}let b=new ct;b.setAttribute("position",new We(h,3)),b.setAttribute("uv",new We(u,2)),b.setIndex(d),b.computeVertexNormals();let x=new Te(b,n);return x.castShadow=!0,x.receiveShadow=!0,x.material=n.clone(),x.material.side=wt,x}function bM(){let e=document.createElement("canvas");e.width=e.height=512;let t=e.getContext("2d"),n=t.createImageData(512,512);for(let s=0;s<512;s++)for(let a=0;a<512;a++){let o=a/512*6,l=s/512*6,c=ps(o,l,5);c=Math.max(0,(c-.38)*2.4);let h=(s*512+a)*4;n.data[h]=n.data[h+1]=n.data[h+2]=255,n.data[h+3]=Math.min(255,c*255)}t.putImageData(n,0,0);let i=new zt(e);return i.wrapS=i.wrapT=Bt,i.colorSpace=Je,i}function Gm(r,e){let t=new Ye;r.add(t);let n=new cs().load(gi+"tex/waternormals.jpg",f=>{f.wrapS=f.wrapT=Bt}),i=new uc(new Ot(6e3,6e3),{textureWidth:e.waterRes||1024,textureHeight:e.waterRes||1024,waterNormals:n,sunDirection:e.sunDir.clone(),sunColor:16777215,waterColor:862771,distortionScale:2.2,fog:!0});i.rotation.x=-Math.PI/2,i.position.y=-.4,t.add(i),t.add(xd(bi,Le.l1,-6,Z.rock,{batter:.9,curve:.3,rows:8,rough:4})),t.add(bd(bi,Le.l1,Z.grass)),t.add(xd(qs,Le.l2,Le.l1,Z.stone,{batter:.28,curve:.6,rows:6})),t.add(bd(qs,Le.l2,Z.grass)),t.add(xd(zi,Le.l3,Le.l2,Z.stone,{batter:.26,curve:.6,rows:6})),t.add(bd(zi,Le.l3,Z.gravel)),z(290,.9,.5,Z.granite,5,Le.l3+.45,-14.2,t);let s=[],a=(f,m,v,g,p,b,x=6,y=Z.paving)=>{let w=Math.hypot(g-f,p-m),S=new rn(x,.3,w);eo(S);let T=new Te(S,y);T.position.set((f+g)/2,(v+b)/2+.15,(m+p)/2),T.rotation.y=Math.atan2(g-f,p-m),T.rotation.x=-Math.atan2(b-v,w),T.receiveShadow=!0,t.add(T),s.push([f,m,g,p])};a(-150,112,.6,-150,86,Le.l1,6,Z.hinoki),a(-150,86,Le.l1,-95,82,Le.l1),a(-95,82,Le.l1,-70,72,Le.l2-.2),a(-70,72,Le.l2,-62,50,Le.l2),a(-62,50,Le.l2,-10,40,Le.l2),a(-10,40,Le.l2,30,40,Le.l2),z(48,.3,22,Z.paving,0,Le.l2+.15,22,t);let o=new Te(new rn(26,.2,9),Z.koi);o.position.set(0,Le.l2+.25,27),t.add(o);for(let f=0;f<14;f++)z(16,.5,.9,Z.granite,0,Le.l2+.25+f*.5,-1-f*.9,t);z(16,7,13,Z.stone,0,Le.l2+3.5-.5,-6.5,t).visible=!1;for(let[f,m,v,g]of[[-95,30,34,18],[-100,-40,24,30],[75,-40,34,22],[-120,10,18,22]]){let p=z(v,.12,g,Z.gravel,f,Le.l2+.06,m,t);p.castShadow=!1,z(v+.6,.3,.4,Z.granite,f,Le.l2+.15,m-g/2,t),z(v+.6,.3,.4,Z.granite,f,Le.l2+.15,m+g/2,t),z(.4,.3,g,Z.granite,f-v/2,Le.l2+.15,m,t),z(.4,.3,g,Z.granite,f+v/2,Le.l2+.15,m,t)}z(10,1,40,Z.hinoki,-150,.6,132,t);for(let f=0;f<9;f++)[-4.5,4.5].forEach(m=>z(.5,4,.5,Z.post,-150+m,-1,114+f*5,t));let l=new Te(new An(14,14.5,1.2,48),Z.granite);l.position.set(-160,Le.l1+.6,66),l.receiveShadow=!0,t.add(l);let c=new Te(new Gs(9,.25,6,64),Z.warmGlow);c.rotation.x=Math.PI/2,c.position.set(-160,Le.l1+1.25,66),t.add(c);let h=bM(),u=[];[[1.2,0,.3]].forEach(([f,m,v],g)=>{let p=new Cl(700+g*40,3200,200,16),b=h.clone();b.repeat.set(10+g*3,10+g*3),b.needsUpdate=!0;let x=new Te(p,new sn({map:b,alphaMap:b,transparent:!0,opacity:v,depthWrite:!1,color:15921128,fog:!0}));x.rotation.x=-Math.PI/2,x.rotation.z=m,x.position.y=f,x.renderOrder=2,t.add(x),u.push(x)});let d=new Ye;return d.visible=!1,t.add(d),[[-900,-1200,160],[500,-1500,230],[1300,-700,140],[-1500,-300,120],[1600,400,90],[-700,1300,110],[200,-2200,300]].forEach(([f,m,v],g)=>{let p=new pi(v*1.4,v,40,12,!0),b=p.attributes.position;for(let y=0;y<b.count;y++){let w=b.getY(y),S=ps(b.getX(y)*.01+g,b.getZ(y)*.01,4);b.setX(y,b.getX(y)*(.75+S*.5)),b.setZ(y,b.getZ(y)*(.75+S*.5)),b.setY(y,w+S*v*.25)}p.computeVertexNormals();let x=new Te(p,Z.rock);x.position.set(f,v/2-10,m),d.add(x)}),{group:t,water:i,clouds:u,road:s}}async function ms(r,e,t,{height:n=10,jitter:i=.25,shadow:s=!0,variant:a=null}={}){let o=await Vr(e);if(!o||!t.length)return;let l=o.scene;if(a!==null){let m=[];l.traverse(p=>{if(p.isMesh){let b=p;for(;b.parent&&b.parent!==o.scene;)b=b.parent;m.includes(b)||m.push(b)}});let v=m[a%m.length];l=new Ye;let g=v.clone(!0);g.position.set(0,0,0),l.add(g)}l.updateMatrixWorld(!0);let c=new gn().setFromObject(l),h=c.getSize(new A),u=n/h.y,d=c.getCenter(new A),f=new Me().makeTranslation(-d.x,-c.min.y,-d.z);l.traverse(m=>{if(!m.isMesh)return;let v=new mn(m.geometry,m.material,t.length);v.castShadow=s,v.receiveShadow=!0;let g=new Me().multiplyMatrices(f,m.matrixWorld),p=new Me,b=new xt,x=new A;t.forEach(([y,w,S,T=1,N=Math.random()*6.28],_)=>{let M=u*T*(1+(Math.random()-.5)*i);b.setFromAxisAngle(new A(0,1,0),N),x.setScalar(M),p.compose(new A(y,w,S),b,x).multiply(g),v.setMatrixAt(_,p)}),v.instanceMatrix.needsUpdate=!0,v.computeBoundingSphere(),m.material&&/leaves|twig|leaf/i.test(m.material.name)&&(m.material.side=wt,m.material.transparent=!1,m.material.depthWrite=!0,m.material.alphaTest=.45),r.add(v)})}function Wr(r,e,t,n=1,i=6){let s=[],a=0,o=n,l=()=>(o=o*16807%2147483647,(o-1)/2147483646);for(;s.length<r&&a++<r*60;){let c=e[0]+l()*(e[2]-e[0]),h=e[1]+l()*(e[3]-e[1]);t(c,h)||s.some(u=>Math.hypot(u[0]-c,u[2]-h)<i)||s.push([c,vd(c,h),h,.75+l()*.5,l()*6.28])}return s}var fc=()=>window.TRADING_ROOM||null,Md="#ff5a5f",wd="#2fc98a",xM="#0b1016",Vm="rgba(160,190,210,.14)",Xr="#d9e4ec",gs="#7f93a3",pc="#e2bf72",Qt='"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif',jr=(r,e=2)=>r==null?"\u2014":Number(r).toLocaleString("en-US",{minimumFractionDigits:e,maximumFractionDigits:e}),no=r=>(r>0?"+":"")+jr(r),Sd=r=>r>0?Md:r<0?wd:gs;function mc(r,e,t,n,i){r.fillStyle=xM,r.fillRect(0,0,e,t),r.fillStyle="#121a22",r.fillRect(0,0,e,44),r.fillStyle=pc,r.font=`bold 22px ${Qt}`,r.textBaseline="middle",r.fillText(n,16,23),i&&(r.fillStyle=gs,r.font=`15px ${Qt}`,r.textAlign="right",r.fillText(i,e-14,23),r.textAlign="left")}function gc(r,e,t){r.fillStyle="rgba(226,191,114,.12)",r.fillRect(0,t-26,e,26),r.fillStyle=pc,r.font=`13px ${Qt}`,r.textBaseline="middle",r.fillText("\u7814\u7A76\u6574\u7406\u30FB\u4E0D\u69CB\u6210\u8CB7\u8CE3\u5EFA\u8B70\u30FB\u8CC7\u6599\uFF1A\u8B49\u4EA4\u6240\u6536\u76E4\u884C\u60C5",12,t-13)}function vM(r,e,t){let n=fc();if(mc(r,e,t,"\u52A0\u6B0A\u6307\u6578\u30FB\u65E5 K",n?n.date+" \u6536\u76E4":""),!n)return bc(r,e,t);let i=n.taiex,s=n.taiexHist||[];r.font=`bold 40px ${Qt}`,r.fillStyle=Sd(i.change),r.fillText(jr(i.close),16,80);let a=r.measureText(jr(i.close)).width;r.font=`22px ${Qt}`,r.fillText(`${no(i.change)}\uFF08${no(i.pct)}%\uFF09`,16+a+14,82);let o=110,l=t-120,c=16,h=e-70,u=Math.min(...s.map(b=>b.l)),d=Math.max(...s.map(b=>b.h)),f=b=>l-(b-u)/(d-u)*(l-o);r.strokeStyle=Vm,r.lineWidth=1,r.fillStyle=gs,r.font=`13px ${Qt}`;for(let b=0;b<=4;b++){let x=u+(d-u)*b/4,y=f(x);r.beginPath(),r.moveTo(c,y),r.lineTo(h,y),r.stroke(),r.fillText(jr(x,0),h+6,y)}let m=(h-c)/s.length;s.forEach((b,x)=>{let y=c+m*(x+.5),w=b.c>=b.o?Md:wd;r.strokeStyle=r.fillStyle=w,r.beginPath(),r.moveTo(y,f(b.h)),r.lineTo(y,f(b.l)),r.stroke();let S=f(Math.max(b.o,b.c)),T=f(Math.min(b.o,b.c));r.fillRect(y-m*.35,S,m*.7,Math.max(1.5,T-S))}),[["ma5","#f4d35e"],["ma20","#b48cff"],["ma60","#5ec8f4"]].forEach(([b,x])=>{r.strokeStyle=x,r.lineWidth=2,r.beginPath();let y=!1;s.forEach((w,S)=>{if(w[b]==null)return;let T=c+m*(S+.5);y?r.lineTo(T,f(w[b])):r.moveTo(T,f(w[b])),y=!0}),r.stroke()});let v=Math.max(...s.map(b=>b.v)),g=t-34,p=l+12;s.forEach((b,x)=>{r.fillStyle=b.c>=b.o?"rgba(255,90,95,.55)":"rgba(47,201,138,.55)";let y=b.v/v*(g-p);r.fillRect(c+m*x+m*.15,g-y,m*.7,y)}),r.font=`13px ${Qt}`,[["MA5","#f4d35e"],["MA20","#b48cff"],["MA60","#5ec8f4"]].forEach(([b,x],y)=>{r.fillStyle=x,r.fillText(b,h-170+y*60,o-8)}),gc(r,e,t)}function yM(r,e,t){let n=fc();if(mc(r,e,t,"\u985E\u80A1\u6F32\u8DCC\u71B1\u529B\u5716",n?n.date:""),!n)return bc(r,e,t);let i=(n.sectors||[]).slice().sort((c,h)=>h.pct-c.pct),s=6,a=Math.ceil(i.length/s),o=(e-20)/s,l=(t-44-36)/a;i.forEach((c,h)=>{let u=10+h%s*o,d=50+Math.floor(h/s)*l,f=Math.min(1,Math.abs(c.pct)/6);r.fillStyle=c.pct>=0?`rgba(229,72,77,${.15+f*.75})`:`rgba(31,157,107,${.15+f*.75})`,r.fillRect(u+2,d+2,o-4,l-4),r.fillStyle="#fff",r.font=`bold 15px ${Qt}`,r.fillText(c.name,u+8,d+l*.38),r.font=`14px ${Qt}`,r.fillText(no(c.pct)+"%",u+8,d+l*.72)}),gc(r,e,t)}function _M(r,e,t){let n=fc();if(mc(r,e,t,"\u5E02\u5834\u5BEC\u5EA6\u30FB\u4E09\u5927\u6CD5\u4EBA",n?n.date:""),!n)return bc(r,e,t);let i=n.breadth,s=i.up+i.down+i.flat,a=70;r.font=`17px ${Qt}`,r.fillStyle=Xr,r.fillText(`\u4E0A\u6F32 ${i.up}\u3000\u4E0B\u8DCC ${i.down}\u3000\u5E73\u76E4 ${i.flat}`,16,a),r.fillStyle=Md,r.fillRect(16,a+18,(e-32)*i.up/s,22),r.fillStyle=gs,r.fillRect(16+(e-32)*i.up/s,a+18,(e-32)*i.flat/s,22),r.fillStyle=wd,r.fillRect(16+(e-32)*(i.up+i.flat)/s,a+18,(e-32)*i.down/s,22),r.fillStyle=Xr,r.fillText(`\u6F32\u505C ${i.limitUp}\u3000\u8DCC\u505C ${i.limitDown}\u3000\u6210\u4EA4 ${jr(n.turnover.total/1e8,0)} \u5104`,16,a+66);let o=n.inst,l=[["\u5916\u8CC7",o.foreign],["\u6295\u4FE1",o.trust],["\u81EA\u71DF\u5546",o.dealer],["\u5408\u8A08",o.total]],c=Math.max(...l.map(h=>Math.abs(h[1])));l.forEach(([h,u],d)=>{let f=a+110+d*40,m=e/2+40,v=u/c*(e/2-80);r.fillStyle=Xr,r.fillText(h,16,f+12),r.fillStyle=Sd(u),r.fillRect(Math.min(m,m+v),f,Math.abs(v),22),r.fillStyle=Xr,r.fillText(no(u)+" \u5104",100,f+12)}),r.strokeStyle=Vm,r.beginPath(),r.moveTo(e/2+40,a+100),r.lineTo(e/2+40,a+270),r.stroke(),MM(r,n.summary||"",16,a+300,e-32,22,`15px ${Qt}`,gs,5),gc(r,e,t)}function dc(r){return(e,t,n)=>{let i=fc(),s={cards:"\u7814\u7A76\u5019\u9078\uFF08\u975E\u5EFA\u8B70\uFF09",risks:"\u98A8\u96AA\u540D\u55AE",gainers:"\u6210\u4EA4\u524D\u6BB5\u6F32\u5E45",news:"\u91CD\u5927\u8A0A\u606F"}[r];if(mc(e,t,n,s,i?i.date:""),!i)return bc(e,t,n);let a=r==="gainers"?i.movers&&i.movers.gainers||[]:r==="news"?i.news||[]:i[r]||[];e.font=`16px ${Qt}`,a.slice(0,Math.floor((n-90)/34)).forEach((o,l)=>{let c=66+l*34;if(e.fillStyle=l%2?"rgba(255,255,255,.03)":"transparent",e.fillRect(8,c-16,t-16,32),r==="news"){e.fillStyle=pc,e.fillText(`${o.code} ${o.name}`,14,c),e.fillStyle=Xr,e.fillText(String(o.title).slice(0,Math.floor((t-150)/16)),140,c);return}e.fillStyle=gs,e.fillText(o.code,14,c),e.fillStyle=Xr,e.fillText(o.name,78,c),e.fillStyle=Sd(o.pct),e.textAlign="right",e.fillText(jr(o.close),t*.62,c),e.fillText(no(o.pct)+"%",t*.8,c),e.textAlign="left",e.fillStyle=gs,e.font=`13px ${Qt}`,e.fillText((o.tags||[]).slice(0,2).join("\u30FB"),t*.82,c),e.font=`16px ${Qt}`}),gc(e,t,n)}}function bc(r,e,t){r.fillStyle=gs,r.font=`18px ${Qt}`,r.fillText("\u7B49\u5F85\u4ECA\u65E5\u6536\u76E4\u8CC7\u6599",16,t/2)}function MM(r,e,t,n,i,s,a,o,l=99){r.font=a,r.fillStyle=o;let c="",h=0;for(let u of e)if(r.measureText(c+u).width>i){if(r.fillText(c,t,n+h*s),c=u,++h>=l)return}else c+=u;r.fillText(c,t,n+h*s)}function wM(r){return(e,t,n)=>{e.fillStyle="#0d1117",e.fillRect(0,0,t,n),e.fillStyle="#161b22",e.fillRect(0,0,t,30),e.fillRect(0,30,120,n),["src"," world","  main.js","  people.js"," tools"," tests"].forEach((o,l)=>{e.fillStyle=l===2?"#e6edf3":"#7d8590",e.font="13px monospace",e.fillText(o,10,52+l*20)});let i=r*997,s=()=>(i=i*16807%2147483647)/2147483647,a=["#ff7b72","#79c0ff","#d2a8ff","#a5d6ff","#7ee787","#e6edf3","#ffa657"];for(let o=0;o<Math.floor((n-40)/18);o++){let l=160+Math.floor(s()*4)*18;e.fillStyle="#6e7681",e.font="12px monospace",e.fillText(String(o+1),128,48+o*18);let c=1+Math.floor(s()*5);for(let h=0;h<c;h++){let u=20+s()*110;if(e.fillStyle=a[Math.floor(s()*a.length)],e.fillRect(l,40+o*18,u,8),l+=u+8,l>t-20)break}}}}function SM(r){return(e,t,n)=>{e.fillStyle="#1e1e1e",e.fillRect(0,0,t,n),e.fillStyle="#2c2c2c",e.fillRect(0,0,t,32),e.fillRect(0,32,54,n),e.fillRect(t-150,32,150,n);let i=e.createLinearGradient(80,60,t-180,n-40);i.addColorStop(0,r%2?"#2b6b8a":"#7a3b5c"),i.addColorStop(1,"#f1d9a0"),e.fillStyle="#f6f0e4",e.fillRect(80,56,t-250,n-90),e.fillStyle=i,e.beginPath(),e.arc(80+(t-250)*.45,56+(n-90)*.5,(n-90)*.32,0,7),e.fill(),e.fillStyle="#1d1a24",e.font=`bold 28px ${Qt}`,e.fillText(r%2?"\u842C\u9328\u884C":"\u6F02\u57DF",100,100),["#7b5bc4","#e2bf72","#2fc98a","#ff5a5f","#5ec8f4","#1d1a24"].forEach((s,a)=>{e.fillStyle=s,e.fillRect(t-138+a%3*42,50+Math.floor(a/3)*42,36,36)})}}function EM(){return(r,e,t)=>{r.fillStyle="#f4f1ea",r.fillRect(0,0,e,t),r.fillStyle="#d8d2c4",r.fillRect(e/2-1,0,2,t);for(let n=0;n<Math.floor(t/22);n++){let i=10+n*22,s=n%7;s===2&&(r.fillStyle="rgba(229,72,77,.18)",r.fillRect(0,i-4,e/2,20)),(s===2||s===5)&&(r.fillStyle="rgba(47,201,138,.2)",r.fillRect(e/2,i-4,e/2,20)),r.fillStyle="#8a8496",r.fillRect(16,i+2,40+n*37%160,8),r.fillRect(e/2+16,i+2,40+n*53%170,8)}r.fillStyle="#d0505a",r.font=`bold 20px ${Qt}`,r.fillText("\u9A57\u5716 \u2713 3\u3000\u2717 1",e-170,t-18)}}function TM(){return(r,e,t)=>{r.fillStyle="#ece6da",r.fillRect(0,0,e,t),r.fillStyle="#fffdf8",r.fillRect(e*.18,14,e*.64,t-28),r.fillStyle="#1d1a24",r.font=`bold 20px ${Qt}`,r.fillText("\u9328\u5951\u30FB\u7B2C 7 \u689D",e*.22,46);for(let n=0;n<12;n++)r.fillStyle=n===4?"rgba(226,191,114,.6)":"#b9b2a4",r.fillRect(e*.22,66+n*18,e*(.4+n*13%17/80),7);r.strokeStyle="#c4302b",r.lineWidth=3,r.beginPath(),r.arc(e*.7,t-54,26,0,7),r.stroke(),r.fillStyle="#c4302b",r.font=`bold 16px ${Qt}`,r.fillText("\u9328",e*.7-8,t-48)}}function AM(){return(r,e,t)=>{r.fillStyle="#10161d",r.fillRect(0,0,e,t);let n=["\u5F85\u8FA6","\u9032\u884C\u4E2D","\u5BE9\u67E5","\u5B8C\u6210"],i=(e-20)/4;n.forEach((s,a)=>{r.fillStyle="#1a232d",r.fillRect(10+a*i+4,10,i-8,t-20),r.fillStyle=pc,r.font=`bold 18px ${Qt}`,r.fillText(s,22+a*i,36);for(let o=0;o<4-a%2;o++)r.fillStyle=["#2b6b8a","#7b5bc4","#b8893e","#2f8f6a"][(a+o)%4],r.fillRect(18+a*i,52+o*58,i-24,48),r.fillStyle="rgba(255,255,255,.75)",r.fillRect(26+a*i,64+o*58,(i-50)*(.5+(a+o)%3/6),8)})}}var Tt={taiex:vM,sectors:yM,breadth:_M,cards:dc("cards"),risks:dc("risks"),gainers:dc("gainers"),news:dc("news"),code:wM,design:SM,audit:EM(),contract:TM(),kanban:AM()},bs=[],yd={};function RM(r,e,t=1024,n=640){if(yd[r])return yd[r];let i=document.createElement("canvas");i.width=t,i.height=n;let s=i.getContext("2d");s.textBaseline="middle",e(s,t,n);let a=new zt(i);return a.colorSpace=Je,a.anisotropy=8,yd[r]=a}var _d={};function Hi(r,e,t,n){if(_d[r])return _d[r];let i=RM(r,e,t,n);return _d[r]=new Xe({map:i,emissiveMap:i,emissive:16777215,emissiveIntensity:.85,roughness:.25,metalness:0})}var ce={};function hn(){if(ce.ok)return;ce.ok=1;let r=(e,t=.8,n=0)=>new Xe({color:e,roughness:t,metalness:n});Object.assign(ce,{duvet:r(15854818,1),sheet:r(15130578,1),throwA:r(3029845,.95),throwB:r(7027502,.95),throwC:r(4016693,.95),boucle:r(14274753,1),velvet:r(2828858,.75),headboard:r(6969415,.9),rubber:r(1579291,.95),rubberGrey:r(2763824,.9),steel:r(10133670,.3,1),chrome:r(14212578,.12,1),matte:r(1908515,.5,.6),plate:r(1118740,.7,.3),plateRed:r(9051938,.6,.2),cushion:r(2500652,.7),travertine:r(13483942,.75),oakFloor:r(9071178,.6),towel:r(16052714,1),padBlue:r(3100527,.9),lacquer:r(1381139,.25,.1),mesh:r(657930,.6)})}var cn=(r,e,t,n,i=0)=>{let s=new Ye;return s.position.set(e,t,n),s.rotation.y=i,r.add(s),s};function yt(r,e,t,n,i,s,a,o,{rx:l=0,rz:c=0,seg:h=20}={}){let u=new Te(new An(r,e,t,h),n);return u.position.set(i,s,a),u.rotation.set(l,0,c),u.castShadow=!0,u.receiveShadow=!0,o.add(u),u}function Rn(r,e,t,n,i,s,a,o,l=.5){let c=new rn(r,e,t,6,3,6),h=c.attributes.position,u=new A;for(let f=0;f<h.count;f++){u.fromBufferAttribute(h,f);let m=u.x/(r/2),v=u.y/(e/2),g=u.z/(t/2),p=1-l*.35*Math.max(0,Math.abs(m)*Math.abs(g))**2;u.x*=1-l*.06*v*v,u.z*=1-l*.06*v*v,u.y*=p*(1-l*.25*(m*m*g*g)),h.setXYZ(f,u.x,u.y,u.z)}c.computeVertexNormals();let d=new Te(c,n);return d.position.set(i,s,a),d.castShadow=d.receiveShadow=!0,o.add(d),d}function xc(r,e,t,n,i=0,{w:s=2,l:a=2.15,throwMat:o=null}={}){hn();let l=cn(r,e,t,n,i),c=o||ce.throwA;z(s-.3,.16,a-.3,ce.lacquer,0,.08,0,l),z(s+.1,.18,a+.05,Oe.walnut,0,.25,0,l),z(s+1.6,1.25,.08,Oe.walnut,0,.62+.4,-a/2-.08,l);let h=Math.round((s+.3)/.22);for(let u=0;u<h;u++)Rn(.2,.95,.12,ce.headboard,-((s+.3)/2)+.11+u*((s+.3)/h),1,-a/2-0,l,.6);Rn(s,.26,a-.08,ce.sheet,0,.47,.02,l,.4),Rn(s+.08,.1,a*.68,ce.duvet,0,.62,a*.15,l,.9),Rn(s+.12,.05,.55,c,0,.69,a/2-.42,l,.9);for(let u of[-1,1])Rn(s*.42,.18,.5,ce.duvet,u*s*.23,.72,-a/2+.36,l,1),Rn(s*.36,.15,.4,c,u*s*.21,.8,-a/2+.6,l,1);z(s*.7,.08,.42,Oe.walnut,0,.42,a/2+.4,l),Rn(s*.68,.1,.4,ce.boucle,0,.5,a/2+.4,l,.8);for(let u of[-1,1])z(.05,.4,.38,Z.bronze,u*s*.33,.2,a/2+.4,l);return l}function vc(r,e,t,n,i=0){hn();let s=cn(r,e,t,n,i);z(.6,.42,.45,Oe.walnut,0,.36,0,s),z(.5,.012,.02,Z.bronze,0,.42,.23,s),z(.06,.15,.06,Z.bronze,0,.64,0,s),yt(.06,.08,.06,ce.travertine,0,.6,0,s);let a=yt(.17,.2,.22,Z.paper,0,.82,0,s,{seg:24});return un.glow.push(a),s}function Wm(r,e,t,n,i=0,{w:s=2.4,h:a=2.6,d:o=.62}={}){hn();let l=cn(r,e,t,n,i),c=Math.max(2,Math.round(s/.6));z(s,a,o,Oe.walnut,0,a/2,0,l);for(let h=1;h<c;h++)z(.012,a-.1,.01,ce.lacquer,-s/2+h*s/c,a/2,o/2+.002,l);for(let h=0;h<c;h++)z(.025,.7,.03,Z.bronze,-s/2+(h+(h%2?.12:.88))*s/c,a*.52,o/2+.02,l);return z(s+.04,.06,o+.04,ce.lacquer,0,.03,0,l),l}function yc(r,e,t,n,i=0,{w:s=3.4,d:a=1.5}={}){hn();let o=cn(r,e,t,n,i);z(s,.09,a,ce.travertine,0,.4,0,o),z(s+.03,.02,a+.03,Z.bronze,0,.35,0,o);for(let l of[-1,1])z(.7,.34,a-.3,ce.travertine,l*(s/2-.55),.17,0,o);return z(s-1.8,.03,a-.4,Oe.walnut,0,.12,0,o),z(.5,.06,.36,Oe.green,-.7,.475,.1,o),z(.46,.05,.33,Oe.leather,-.7,.53,.1,o),z(.7,.025,.4,Z.bronze,.6,.457,-.1,o),o}function Xm(r,e,t,n,i=0,{w:s=4}={}){hn();let a=cn(r,e,t,n,i);z(s+1.2,1.4,.5,Z.marble,0,.7,0,a),z(s,.42,.06,ce.mesh,0,.62,.23,a);let o=new Te(new Ot(s-.2,.32),Hi("fire",(c,h,u)=>{let d=c.createLinearGradient(0,u,0,0);d.addColorStop(0,"#fff2c0"),d.addColorStop(.3,"#ffb347"),d.addColorStop(.7,"#d2541f"),d.addColorStop(1,"rgba(40,10,0,0)"),c.fillStyle="#100604",c.fillRect(0,0,h,u);for(let f=0;f<70;f++){let m=f/70*h,v=u*(.45+.5*Math.abs(Math.sin(f*1.7)*Math.cos(f*.6)));c.fillStyle=d,c.beginPath(),c.moveTo(m-12,u),c.quadraticCurveTo(m,u-v*1.2,m+12,u),c.fill()}},1024,96));o.position.set(0,.6,.27),o.userData.screen=1,a.add(o);let l=0;return bs.push(c=>{l+=c;let h=o.material.map;h&&(h.offset.x=Math.sin(l*2.3)*.01,o.scale.y=1+Math.sin(l*7.1)*.06+Math.sin(l*13)*.03)}),z(s+1.3,.06,.6,Z.bronze,0,1.43,.02,a),a}var CM=(r,e,t)=>{r.fillStyle="#05070a",r.fillRect(0,0,e,t),r.fillStyle="#e2bf72",r.font="bold 30px sans-serif",r.fillText("\u842C\u9328\u9AD4\u80FD\u5BA4",20,44),r.fillStyle="#7fd3c4",r.font="22px sans-serif",r.fillText(`\u5FC3\u7387 128 bpm\u3000\u914D\u901F 5'40"\u3000\u8DDD\u96E2 3.2 km`,20,90),r.strokeStyle="#ff5a5f",r.lineWidth=4,r.beginPath();for(let n=0;n<e-40;n+=4)r.lineTo(20+n,150+Math.sin(n*.08)*18+(n%60<6?-30:0));r.stroke()};function _c(r,e,t,n,i=0,s="tm"){hn();let a=cn(r,e,t,n,i);z(.86,.2,2,ce.matte,0,.14,0,a),z(.56,.02,1.78,ce.rubber,0,.255,.04,a);for(let c of[-1,1]){z(.13,.05,1.9,ce.rubberGrey,c*.36,.26,.02,a);let h=z(.07,1.2,.1,ce.matte,c*.36,.78,-.82,a);h.rotation.x=.18,z(.04,.04,.55,ce.chrome,c*.36,1.08,-.55,a)}z(.8,.07,.1,ce.matte,0,1.36,-.93,a);let o=cn(a,0,1.38,-.9,0);o.rotation.x=-.5,z(.62,.38,.05,ce.matte,0,.2,0,o);let l=new Te(new Ot(.54,.3),Hi("gym-tm",CM,512,280));return l.position.set(0,.2,.027),l.userData.screen=1,o.add(l),a}function Mc(r,e,t,n,i=0){hn();let s=cn(r,e,t,n,i);z(.5,.06,.08,ce.matte,0,.03,.45,s),z(.5,.06,.08,ce.matte,0,.03,-.45,s);let a=z(.08,.95,.08,ce.matte,0,.48,.18,s);a.rotation.x=-.25;let o=z(.08,1,.08,ce.matte,0,.52,-.25,s);return o.rotation.x=.3,yt(.24,.24,.05,ce.chrome,0,.38,-.42,s,{rz:Math.PI/2,seg:28}),yt(.26,.26,.03,ce.plateRed,0,.38,-.42,s,{rz:Math.PI/2,seg:28}),Rn(.16,.06,.26,ce.cushion,0,1,.3,s,1),z(.45,.04,.04,ce.chrome,0,1.08,-.42,s),z(.04,.04,.24,ce.chrome,-.2,1.1,-.52,s),z(.04,.04,.24,ce.chrome,.2,1.1,-.52,s),z(.16,.1,.03,ce.matte,0,1.15,-.38,s),s}function wc(r,e,t,n,i=0){hn();let s=cn(r,e,t,n,i);z(.12,.08,2.3,ce.chrome,0,.32,.25,s);for(let a of[1.35,-.75])z(.5,.05,.08,ce.matte,0,.03,a,s);z(.06,.3,.06,ce.matte,0,.17,1.35,s),yt(.28,.28,.2,ce.matte,0,.42,-.9,s,{rz:Math.PI/2,seg:28}),Rn(.3,.06,.32,ce.cushion,0,.4,.6,s,1);for(let a of[-1,1]){let o=z(.14,.02,.28,ce.rubber,a*.12,.42,-.45,s);o.rotation.x=-.9}return z(.4,.03,.03,ce.rubber,0,.52,-.55,s),s}function Sc(r,e,t,n,i=0){hn();let s=cn(r,e,t,n,i);z(2.6,.05,2.6,Oe.oak,0,.025,0,s);for(let c of[-1,1])z(.8,.052,2.6,ce.rubber,c*.9,.027,0,s);let a=2.3;for(let c of[-.62,.62])for(let h of[-.55,.55]){z(.075,a,.075,ce.matte,c,a/2,h,s);for(let u=0;u<18;u++)z(.02,.025,.08,ce.steel,c+(c>0?-.04:.04),.4+u*.1,h,s)}for(let c of[-.55,.55])z(1.32,.075,.075,ce.matte,0,a,c,s);for(let c of[-.62,.62])z(.075,.075,1.18,ce.matte,c,a,0,s),z(.075,.075,1.18,ce.matte,c,.05,0,s),z(.06,.05,.75,ce.steel,c,.62,0,s);z(1,.04,.04,ce.chrome,0,a-.2,-.55,s);let o=1.42,l=.55;yt(.014,.014,2.2,ce.chrome,0,o,l,s,{rz:Math.PI/2});for(let c of[-1,1])yt(.025,.025,.4,ce.chrome,c*.9,o,l,s,{rz:Math.PI/2}),yt(.225,.225,.05,ce.plateRed,c*.77,o,l,s,{rz:Math.PI/2,seg:32}),yt(.225,.225,.05,ce.plate,c*.83,o,l,s,{rz:Math.PI/2,seg:32}),yt(.17,.17,.035,ce.plate,c*.875,o,l,s,{rz:Math.PI/2,seg:28});for(let c of[-1,1]){z(.08,.5,.08,ce.matte,c*1.1,.3,-1,s),z(.5,.05,.3,ce.matte,c*1.1,.05,-1,s);for(let h=0;h<4;h++)yt(.12+h*.03,.12+h*.03,.04,h%2?ce.plateRed:ce.plate,c*1.1,.25+(3-h)*.03,-1+.06*(h-1.5),s,{rx:Math.PI/2,seg:28})}return s}function jm(r,e,t,n,i=0,{span:s=3.2}={}){hn();let a=cn(r,e,t,n,i);for(let o of[-1,1]){let l=o*s/2;z(.5,.06,.6,ce.matte,l,.03,0,a),z(.08,2.3,.08,ce.matte,l-.2,1.15,0,a),z(.08,2.3,.08,ce.matte,l+.2,1.15,0,a),z(.5,.08,.15,ce.matte,l,2.3,0,a);for(let c=0;c<14;c++)z(.32,.045,.12,c%5===0?ce.plateRed:ce.plate,l,.12+c*.05,0,a);z(.02,1.5,.02,ce.chrome,l,1.5,0,a),yt(.07,.07,.04,ce.chrome,l,2.05,.18,a,{rx:Math.PI/2}),yt(.07,.07,.04,ce.chrome,l,.35,.18,a,{rx:Math.PI/2}),z(.18,.03,.03,ce.rubber,l,1.9,.3,a),z(.02,1.6,.5,ce.lacquer,l+o*.27,1,0,a)}return z(s+.5,.1,.12,ce.matte,0,2.38,0,a),z(1.2,.04,.04,ce.chrome,0,2.2,.05,a),a}function Ec(r,e,t,n,i=0,{n:s=10}={}){hn();let a=cn(r,e,t,n,i),o=s*.32+.2;for(let h of[-1,1])z(.07,.9,.5,ce.matte,h*o/2,.45,0,a);let l=z(o,.04,.24,ce.matte,0,.82,-.1,a);l.rotation.x=.25;let c=z(o,.04,.24,ce.matte,0,.5,.12,a);c.rotation.x=.25;for(let h=0;h<s;h++){let u=-o/2+.26+h*.32,d=.06+h*.006;for(let[f,m]of[[.9,-.1],[.58,.12]]){yt(.014,.014,.16,ce.chrome,u,f,m,a,{rz:Math.PI/2});for(let v of[-1,1])yt(d,d,.06+h*.004,ce.plate,u+v*(.09+h*.002),f,m,a,{rz:Math.PI/2,seg:6})}}return a}function Ed(r,e,t,n,i=0,s=0){hn();let a=cn(r,e,t,n,i);z(.12,.06,1.2,ce.matte,0,.05,0,a),z(.5,.05,.08,ce.matte,0,.03,.55,a),z(.5,.05,.08,ce.matte,0,.03,-.55,a),z(.08,.36,.08,ce.matte,0,.22,.3,a),z(.08,.36,.08,ce.matte,0,.22,-.3,a),Rn(.3,.08,.38,ce.cushion,0,.44,.38,a,.7);let o=Rn(.3,.08,.8,ce.cushion,0,.44+Math.sin(s)*.4,-.2-(1-Math.cos(s))*.4,a,.7);return o.rotation.x=s,a}function qm(r,e,t,n,i=0){hn();let s=cn(r,e,t,n,i);for(let a=0;a<6;a++){let o=.12+a*.015,l=new Te(new Hs(o,16,12),ce.plate);l.position.set(a*.42,o,0),l.castShadow=!0,s.add(l);let c=new Te(new Gs(o*.6,.018,8,16,Math.PI),ce.plate);c.position.set(a*.42,o*1.8,0),s.add(c)}for(let[a,o,l]of[[3.2,0,.6],[3.9,0,.5],[3.55,.7,.45]])z(l,l,l*1.2,Oe.oak,a,l/2,o,s);for(let a=0;a<3;a++){let o=new Te(new Hs(.17,18,14),a===1?ce.plateRed:ce.rubberGrey);o.position.set(4.7+a*.4,.17,.1),o.castShadow=!0,s.add(o)}return s}function Tc(r,e,t,n,i,s){hn();let a=cn(r,e,t,n,i);z(.62,.012,1.8,new Xe({color:s,roughness:1}),0,.006,0,a);let o=yt(.07,.07,.62,ce.rubberGrey,0,.07,-1.05,a,{rz:Math.PI/2});return a}function Ym(r,e,t,n,i=0){hn();let s=cn(r,e,t,n,i);z(1.6,1.8,.45,Oe.walnut,0,.9,0,s);for(let a=0;a<3;a++){z(1.5,.03,.42,Oe.walnut,0,.35+a*.5,.01,s);for(let o=0;o<4;o++)Rn(.3,.14,.34,ce.towel,-.55+o*.36,.44+a*.5,.02,s,.8)}return s}function Km(r,e,t,n,i=0){hn();let s=cn(r,e,t,n,i);z(.7,.06,2,Oe.oak,0,.3,0,s);for(let o of[-.3,.3])for(let l of[-.9,.9])z(.05,.3,.05,Oe.oak,o,.15,l,s);Rn(.66,.08,1.3,ce.towel,0,.37,.32,s,.7);let a=Rn(.66,.08,.7,ce.towel,0,.55,-.62,s,.7);return a.rotation.x=-.6,s}function Zm(r,e,t,n){hn();for(let i=0;i<3;i++)Rn(.42,.1,.3,ce.towel,e,t+.05+i*.1,n,r,.8)}function Jm(r,e,t,n){hn();let i=cn(r,e,t,n,0);yt(.03,.03,2.5,Oe.oak,0,1.25,0,i),yt(.3,.35,.1,Z.granite,0,.05,0,i);let s=new Te(new pi(1.5,.45,8,1,!0),ce.duvet);return s.position.y=2.4,s.castShadow=!0,s.material.side=wt,i.add(s),i}var qr=null;function PM(){if(qr)return qr;let r=256,e=document.createElement("canvas");e.width=e.height=r;let t=e.getContext("2d"),n=t.createImageData(r,r),i=(s,a)=>Math.sin(s*.19+Math.sin(a*.11)*2)*.5+Math.sin(a*.23+s*.07)*.35+Math.sin((s+a)*.31)*.15;for(let s=0;s<r;s++)for(let a=0;a<r;a++){let o=i(a+1,s)-i(a-1,s),l=i(a,s+1)-i(a,s-1),c=(s*r+a)*4;n.data[c]=128+o*60,n.data[c+1]=128+l*60,n.data[c+2]=255,n.data[c+3]=255}return t.putImageData(n,0,0),qr=new zt(e),qr.wrapS=qr.wrapT=Bt,qr}function Td(r,e,t,n,i,s,{color:a=2793392,repeat:o=3,opacity:l=.82,round:c=!1}={}){let h=PM().clone();h.needsUpdate=!0,h.repeat.set(o*e/10,o*t/10);let u=new Jt({color:a,roughness:.04,metalness:0,transmission:0,transparent:!0,opacity:l,envMapIntensity:1.6,clearcoat:1,clearcoatRoughness:.05,normalMap:h,normalScale:new oe(.35,.35),emissive:336940,emissiveIntensity:.1}),d=c?new Pr(e/2,40):new Ot(e,t);d.rotateX(-Math.PI/2);let f=new Te(d,u);f.position.set(n,i,s),f.receiveShadow=!0,f.userData.keep=1,f.renderOrder=2,r.add(f);let m=0;return bs.push(v=>{m+=v,h.offset.set(m*.012,m*.007)}),un.glow.push(f),f}function Ac(r,e,t,n){hn();let i=window.TRADING_ROOM,s=cn(r,e,t,n,0);yt(1.75,1.45,.86,ce.lacquer,0,.43,0,s,{seg:48}),yt(1.82,1.82,.05,Z.bronze,0,.87,0,s,{seg:48});let a=yt(1.68,1.68,.02,new Xe({color:731699,emissive:1746616,emissiveIntensity:.35,roughness:.2,metalness:.2}),0,.9,0,s,{seg:48});a.userData.screen=1;let o=new Ye;o.position.y=.95,o.userData.keep=1,s.add(o);let l=new Te(new An(1.55,1.65,1.5,48,1,!0),new sn({color:4247776,transparent:!0,opacity:.05,side:wt,depthWrite:!1,blending:Oi}));l.position.y=.75,o.add(l);let c=(i&&i.sectors?i.sectors:[]).slice(0,24),h=S=>new sn({color:S,transparent:!0,opacity:.78,depthWrite:!1,blending:Oi}),u=h(16734815),d=h(3131786),f=h(10466240);c.forEach((S,T)=>{let N=T/c.length*Math.PI*2,_=1.25,M=.06+Math.min(1.1,Math.abs(S.pct)*.22),k=new Te(new rn(.12,M,.12),S.pct>0?u:S.pct<0?d:f);k.position.set(Math.cos(N)*_,M/2,Math.sin(N)*_),o.add(k)});let m=new Te(new pi(.55,.35,9,1),new sn({color:6283503,wireframe:!0,transparent:!0,opacity:.6}));m.position.y=.45,m.rotation.x=Math.PI,o.add(m),(i&&i.cards||[]).slice(0,6).forEach((S,T)=>{let N=T/6*Math.PI*2+.3,_=new Te(new pi(.05,.22,6),h(14860146));_.position.set(Math.cos(N)*.7,.75,Math.sin(N)*.7),_.rotation.x=Math.PI,o.add(_);let M=new Te(new An(.12,.08,.05,7),h(6283503));M.position.set(Math.cos(N)*.7,.58,Math.sin(N)*.7),o.add(M)});let g=new Te(new Gs(1.25,.008,6,96),h(14860146));g.rotation.x=Math.PI/2,g.position.y=.01,o.add(g);let p=document.createElement("canvas");p.width=512,p.height=160;let b=p.getContext("2d");b.fillStyle="rgba(0,0,0,0)",b.clearRect(0,0,512,160),b.font="bold 54px sans-serif",b.textAlign="center",b.fillStyle="#e2bf72",b.fillText("\u52A0\u6B0A "+(i?i.taiex.close.toLocaleString():"\u2014"),256,70),b.font="bold 40px sans-serif",b.fillStyle=i&&i.taiex.pct<0?"#2fc98a":"#ff5a5f",b.fillText(i?(i.taiex.pct>0?"\u25B2":"\u25BC")+Math.abs(i.taiex.pct).toFixed(2)+"%":"",256,125);let x=new zt(p);x.colorSpace=Je;let y=new Te(new Ot(1.3,.4),new sn({map:x,transparent:!0,depthWrite:!1,side:wt}));y.position.y=1.25,o.add(y),o.traverse(S=>{S.raycast=()=>{}});let w=0;return bs.push(S=>{w+=S,o.rotation.y+=S*.12,m.position.y=.45+Math.sin(w*1.3)*.03,l.material.opacity=.045+Math.sin(w*2)*.01}),s}var kn=[],Rd=[],un={glow:[],lights:Rd};function xi(r,e){let{x:t,z:n,y:i,w:s,d:a,h:o=4.4,plinth:l=.9,floor:c=Z.hinoki,walls:h="glass",roof:u="hip",overhang:d=2.4,roofH:f=null,wallMat:m=null,rotY:v=0,plaque:g=null,lanterns:p=!0}=e,b=new Ye;b.position.set(t,i,n),b.rotation.y=v,r.add(b);let x=l+.2;z(s+3.2,l,a+3.2,Z.granite,0,l/2,0,b),z(s+2.6,.18,a+2.6,Z.hinoki,0,l+.05,0,b),z(s,.2,a,c,0,l+.1,0,b);let y=Math.max(2,Math.round(s/3.6)),w=Math.max(2,Math.round(a/3.6)),S=[];for(let P=0;P<=y;P++)for(let W of[-1,1])S.push([-s/2+s*P/y,W*a/2]);for(let P=1;P<w;P++)for(let W of[-1,1])S.push([W*s/2,-a/2+a*P/w]);S.forEach(([P,W])=>z(.34,o,.34,Z.post,P,x+o/2,W,b)),z(s+.4,.45,.4,Z.post,0,x+o-.2,a/2,b),z(s+.4,.45,.4,Z.post,0,x+o-.2,-a/2,b),z(.4,.45,a+.4,Z.post,s/2,x+o-.2,0,b),z(.4,.45,a+.4,Z.post,-s/2,x+o-.2,0,b);let T=z(s,.15,a,Z.hinoki,0,x+o+.05,0,b);Rd.push({parent:b,at:new A(0,x+o-1,0),dist:Math.max(s,a)*1.4,on:Math.max(s,a)*18});let N=[],_=(P,W,L,B)=>{let H=h==="glass"?Z.glass:h==="shoji"?Z.shoji:m||Z.charred,j=h==="glass"?.05:.18,Q=W?z(P,o-.45,j,H,L,x+(o-.45)/2,B,b):z(j,o-.45,P,H,L,x+(o-.45)/2,B,b);return h==="glass"&&(Q.castShadow=!1,Q.renderOrder=3,z(W?P:.08,.08,W?.08:P,Z.blackMetal,L,x+2.5,B,b)),h==="shoji"&&un.glow.push(Q),N.push({m:Q,ox:W?0:Math.sign(L),oz:W?Math.sign(B):0,trim:h==="glass"?b.children[b.children.length-1]:null}),Q};for(let P=0;P<y;P++){let W=-s/2+s*(P+.5)/y;_(s/y-.34,!0,W,a/2),_(s/y-.34,!0,W,-a/2)}for(let P=0;P<w;P++){let W=-a/2+a*(P+.5)/w;_(a/w-.34,!1,s/2,W),_(a/w-.34,!1,-s/2,W)}if(h==="solid"){let W=Math.floor(s/.32),L=Math.floor(a/.32),B=o-.7,H=new mn(new rn(.06,B,.07),Z.post,(W+L)*2),j=new Me,Q=0;for(let q=0;q<W;q++)for(let R of[-1,1])j.makeTranslation(-s/2+(q+.5)*.32,x+.25+B/2,R*(a/2+.13)),H.setMatrixAt(Q++,j);for(let q=0;q<L;q++)for(let R of[-1,1])j.makeTranslation(R*(s/2+.13),x+.25+B/2,-a/2+(q+.5)*.32),H.setMatrixAt(Q++,j);H.count=Q,H.castShadow=!0,b.add(H),N.push({m:H,ox:0,oz:0,slats:!0})}{let P=l+.75,W=s/2+1.25,L=a/2+1.25;for(let q of[-1,1])z(s+2.5,.08,.1,Z.darkwood,0,P,q*L,b);for(let q of[-1,1])z(.1,.08,a+2.5,Z.darkwood,q*W,P,0,b);let B=Math.round(s/1.8),H=new mn(new rn(.1,.62,.1),Z.darkwood,(B+1)*2+Math.round(a/1.8)*2+2),j=new Me,Q=0;for(let q=0;q<=B;q++)for(let R of[-1,1]){let F=-W+2*W*q/B;R>0&&Math.abs(F)<1.6||(j.makeTranslation(F,l+.45,R*L),H.setMatrixAt(Q++,j))}for(let q=1;q<Math.round(a/1.8);q++)for(let R of[-1,1])j.makeTranslation(R*W,l+.45,-L+2*L*q/Math.round(a/1.8)),H.setMatrixAt(Q++,j);H.count=Q,b.add(H)}if(p)for(let P of[-1,1]){let W=P*(s/2+.6),L=a/2+.9,B=x+o-.7;z(.03,.5,.03,Z.blackMetal,W,B+.55,L,b);let H=new Te(new An(.26,.26,.6,14),Z.paper);H.position.set(W,B,L),b.add(H),un.glow.push(H),z(.4,.06,.4,Z.blackMetal,W,B+.33,L,b),z(.4,.06,.4,Z.blackMetal,W,B-.33,L,b)}if(g){let P=LM(g);P.position.set(e.plaqueX||0,x+o+.15,a/2+.32),b.add(P)}let M=null,k=x+o+.25;if(u==="hip")M=pd({w:s,d:a,overhang:d,h:f,eaveY:k});else if(u==="thatch")M=pd({w:s,d:a,overhang:1.6,h:f??Math.max(s,a)*.7,eaveY:k,mat:Z.thatch,sag:.05,lift:.2});else if(u==="flat")M=new Ye,z(s+d*2,.7,a+d*2,Z.charred,0,k+.35,0,M),z(s+d*2-.3,.1,a+d*2-.3,Z.gravel,0,k+.75,0,M);else if(u==="glass"){M=new Ye;let P=z(s+1.2,.08,a+1.2,Z.glass,0,k+.2,0,M);P.castShadow=!1;for(let W=0;W<=Math.round(s/1.2);W++)z(.12,.3,a+1.2,Z.cedar,-s/2-.6+(s+1.2)*W/Math.round(s/1.2),k+.05,0,M)}return M&&b.add(M),{group:b,roof:M,ceil:T,sides:N,floorY:i+x,w:s,d:a,x:t,z:n,h:o}}function LM(r){let e=document.createElement("canvas");e.width=128*Math.max(2,r.length),e.height=160;let t=e.getContext("2d");t.fillStyle="#2a1c14",t.fillRect(0,0,e.width,e.height),t.strokeStyle="#b48a4a",t.lineWidth=10,t.strokeRect(8,8,e.width-16,e.height-16),t.fillStyle="#e2bf72",t.font='bold 104px "Noto Serif TC","Songti TC","PMingLiU","Source Han Serif TC",serif',t.textAlign="center",t.textBaseline="middle",t.fillText(r,e.width/2,e.height/2+6);let n=new zt(e);n.colorSpace=Je,n.anisotropy=8;let i=.55*Math.max(2,r.length),s=new Ye,a=new Te(new Ot(i,.7),new Xe({map:n,roughness:.6,metalness:.15}));a.position.z=.06,s.add(a);let o=new Te(new rn(i+.1,.8,.1),Z.charred);return s.add(o),s}async function xs(r,e,t,{cols:n=3,margin:i=3,gapX:s=null,gapZ:a=null,cx:o=0,cz:l=0,screen:c="code",two:h=!0,w:u=1.8,props:d=[],chair:f="modern_arm_chair_01"}={}){let m=[],v=Math.ceil(t/n),g=e.floorY-e.group.position.y,p=s??(n===1?0:Math.min(4.2,(e.w-i*2)/(n-1))),b=a??(v===1?0:Math.min(4.6,(e.d-i*2)/(v-1)));for(let x=0;x<t;x++){let y=x%n,w=Math.floor(x/n),S=o+(y-(n-1)/2)*p,T=l+(w-(v-1)/2)*b;Yr(r,S,g,T,0,{w:u});let N=Tt[c],_=k=>c+x%3+k,M=typeof N=="function"&&N.length===1?N(x+1):N;h?($n(r,S-.36,g+.76,T-.2,.18,_("a"),M),$n(r,S+.36,g+.76,T-.2,-.18,_("b"),typeof N=="function"&&N.length===1?N(x+7):M)):$n(r,S,g+.76,T-.2,0,_("a"),M,{w:.8,h:.46}),Ct(r,"desk_lamp_arm_01",{pos:[S-u/2+.18,g+.76,T-.22],height:.5,rotY:.6}),d.length&&Ct(r,d[x%d.length],{pos:[S+u/2-.25,g+.76,T+.1],width:.28,rotY:x}),Ct(r,f,{pos:[S,g,T+.9],height:.95,rotY:Math.PI}),m.push({x:e.x+S,y:e.floorY,z:e.z+T+.85,r:Math.PI})}return m}function io(r,e,t,n,i=40,s=18){Rd.push({parent:r,at:new A(e,t,n),dist:s,on:i*8})}function Fn(r,e,t,n,i,s=0){let a=new Ye;a.position.set(e,t,n),a.rotation.y=s,r.add(a),z(i,.55,.6,Oe.walnut,0,.275,0,a),z(i-.1,.04,.5,Z.gravel,0,.56,0,a);let o=Math.max(2,Math.round(i/1.1));for(let l=0;l<o;l++)Ct(a,l%2?"calathea_orbifolia_01":"anthurium_botany_01",{pos:[-i/2+(l+.5)*i/o,.56,0],height:.9,rotY:l*1.7});return a}function vs(r,e,t,n,i=0,s=3814192){let a=new Ye;a.position.set(e,t,n),a.rotation.y=i,r.add(a);let o=z(4.4,.03,3.6,new Xe({color:s,roughness:1}),0,.015,0,a);return o.castShadow=!1,Ct(a,"sofa_02",{pos:[0,0,-1.1],width:2.6}),Ct(a,"GreenChair_01",{pos:[-1.4,0,.9],height:.95,rotY:Math.PI*.8}),Ct(a,"GreenChair_01",{pos:[1.4,0,.9],height:.95,rotY:-Math.PI*.8}),Ct(a,"coffee_table_round_01",{pos:[0,0,0],height:.45}),Ct(a,"ceramic_vase_02",{pos:[.15,.45,0],height:.32}),Ct(a,"potted_plant_02",{pos:[1.9,0,-1.4],height:1.4}),a}function vi(r,e,t,n,i,s,a,o=3.6,l=2){return $n(r,e,t,n,i,s,a,{w:o,h:l,arm:0})}function Kr(r,e,t,n,i,s=0,a=4){let o=new Ye;o.position.set(e,t,n),o.rotation.y=s,r.add(o),z(i,.06,.6,Oe.walnut,0,1.05,0,o);for(let l of[-1,1])z(.06,1.02,.5,Z.blackMetal,l*(i/2-.1),.51,0,o);for(let l=0;l<a;l++)Ct(o,"bar_chair_round_01",{pos:[-i/2+(l+.5)*i/a,0,.6],height:1,rotY:Math.PI});return o}async function Qm(r){let e=new Ye;r.add(e);let t=Le.l3,n=Le.l2,i=xi(e,{x:22,z:-60,y:t,w:78,d:28,h:7.5,plinth:1.4,overhang:4,roofH:13,floor:Z.marble,plaque:"\u842C\u9328\u884C",plaqueX:8});z(.4,7.2,26,Z.cedar,8,i.floorY+3.6,-60,e);let s=i.floorY,a=(E,G,se,ae,be={})=>Ct(e,E,{pos:[G,se,ae],...be}),o=(E,G,se,ae,be,re)=>{let ke=z(E,.03,G,new Xe({color:re,roughness:1}),se,ae+.02,be,e);ke.castShadow=!1,ke.receiveShadow=!0},l=(E,G,se=1.1,ae=1.1)=>z(se,ae,se,Z.marble,E,s+ae/2,G,e);for(let E=0;E<8;E++)At(e,-15.1+E*2.95,s,-73.4,0,{w:2.9,h:6.6,n:13,fill:.95});z(23.6,.05,.05,Z.bronze,-3.3,s+5.2,-72.95,e);{let E=new Ye;E.position.set(-9.5,s,-72.4),E.rotation.x=-.13,e.add(E);for(let G of[-.25,.25])z(.05,5.4,.05,Oe.walnut,G,2.7,0,E);for(let G=0;G<16;G++)z(.5,.03,.04,Oe.walnut,0,.3+G*.32,0,E)}Yr(e,-4,s,-66.1,Math.PI,{w:3.2,d:1.3,pedestal:!0}),a("chinese_armchair",-4,s,-67.5,{height:1.25}),$n(e,-4.6,s+.76,-65.75,Math.PI+.12,"study-taiex",Tt.taiex,{w:.9,h:.52,arm:.22}),Rc(e,-3.1,s+.76,-66.25,Math.PI-.25,"study-kanban",Tt.kanban),a("desk_lamp_arm_01",-5.4,s+.76,-66.4,{height:.55,rotY:2.4}),a("seadogs_compass",-2.9,s+.76,-65.75,{height:.12}),a("pocket_watch",-3.5,s+.76,-65.6,{width:.08}),a("mantel_clock_01",-5.35,s+.76,-65.65,{height:.32,rotY:Math.PI}),a("binder_notebook",-2.9,s+.76,-66.6,{width:.32,rotY:.3}),a("chinese_chandelier",-4,s+5.6,-66,{height:1.5}),o(8,6,-4,s,-65.5,3810848),z(7,.12,4.4,Oe.walnut,-4,s+.84,-55,e);for(let E of[-1,1])z(7.1,.16,.3,Oe.walnut,-4,s+.98,-55+E*2.1,e),z(.3,.16,4.5,Oe.walnut,-4+E*3.4,s+.98,-55,e);for(let E of[-1,1])z(7.1,.02,.32,Z.bronze,-4,s+1.07,-55+E*2.1,e),z(.32,.02,4.5,Z.bronze,-4+E*3.4,s+1.07,-55,e);for(let E of[-1,1])for(let G of[-1,1])z(.16,.78,.16,Oe.walnut,-4+E*3.3,s+.39,-55+G*2,e);{let E=new Ot(6.4,3.8,96,56);E.rotateX(-Math.PI/2);let G=E.attributes.position,se=[];for(let be=0;be<G.count;be++){let re=G.getX(be),ke=G.getZ(be),Fe=re/3.2,De=ke/1.9,Ae=Math.hypot(Fe*1.05,De*1.25)+(ps(re*1.6,ke*1.6,3)-.5)*.35,Se=Ae<.82?.05+(Ae<.62?.08:0)+(Ae<.45&&De<.1?.07:0):0;G.setY(be,Se);let U=new we(Ae>=.82?2055540:Ae>.76?13218954:Ae<.45&&De<.1?10131088:5204538);se.push(U.r,U.g,U.b)}E.setAttribute("color",new We(se,3)),E.computeVertexNormals();let ae=new Te(E,new Xe({vertexColors:!0,roughness:.8,emissive:930882,emissiveIntensity:0}));ae.position.set(-4,s+.93,-55),ae.material.polygonOffset=!0,ae.material.polygonOffsetFactor=-1,ae.receiveShadow=!0,e.add(ae),un.glow.push(ae);for(let[be,re]of[[-5.2,-55.6],[-3.4,-55.8],[-2.2,-54.6],[-5.8,-54.4]])z(.12,.14,.1,Z.bronze,be,s+1.1,re,e)}a("lantern_chandelier_01",-4,s+5.4,-55,{height:1.4}),a("vintage_binocular",-1.2,s+.96,-53.3,{width:.3,rotY:.6}),Qn(e,-16.7,s+3.4,-62,Math.PI/2,"chart",3.6,2.3),a("chinese_console_table",-16.2,s,-56,{width:2.4,rotY:Math.PI/2}),a("dutch_ship_medium",-16.2,s+.92,-56,{width:1.4,rotY:Math.PI/2}),l(-15,-67.5),a("bronze_whale_statue",-15,s+1.1,-67.5,{width:1.1,rotY:Math.PI/2}),a("chinese_console_table",-16.2,s,-50.5,{width:2.2,rotY:Math.PI/2}),a("katana_stand_01",-16.2,s+.92,-50.5,{width:.9,rotY:Math.PI/2}),Qn(e,7.75,s+3.6,-60,-Math.PI/2,"ink",5,3),a("vintage_grandfather_clock_01",7.2,s,-68.5,{height:2.4,rotY:-Math.PI/2}),l(6.6,-51.5,.9,1.1),a("marble_bust_01",6.6,s+1.1,-51.5,{height:.75,rotY:-Math.PI/2}),a("Rockingchair_01",-13.5,s,-49.5,{height:1.1,rotY:.6}),a("side_table_tall_01",-12.2,s,-48.8,{height:.7}),a("vintage_oil_lamp",-12.2,s+.7,-48.8,{height:.35}),a("pachira_aquatica_01",-15.5,s,-47.8,{height:2.2}),o(4,3,-13.5,s,-49.5,5913130),a("coffee_table_round_01",3,s,-49.5,{height:.6}),a("chess_set",3,s+.6,-49.5,{width:.48}),a("GreenChair_01",1.6,s,-49.5,{height:.95,rotY:Math.PI/2}),a("GreenChair_01",4.4,s,-49.5,{height:.95,rotY:-Math.PI/2}),a("calathea_orbifolia_01",5.6,s,-47.8,{height:1.1}),a("anthurium_botany_01",-9,s,-47.8,{height:1.2}),vs(e,-12.2,s,-60.5,Math.PI/2,3811876);for(let E of[-11,3])Fn(e,E,s,-46.9,5);a("vintage_cabinet_01",6.9,s,-58,{height:1.9,rotY:-Math.PI/2}),a("vintage_video_camera",2.6,s,-61.8,{height:1.4,rotY:-.6}),o(10,7,-4,s,-55,2892832),io(e,-4,s+6,-62,60,26);let c=22;o(12,9.5,c,s,-64.5,4861990),o(9,6.6,c,s+.01,-64.5,7033922),a("sofa_03",c,s,-60.4,{width:3.6,rotY:Math.PI}),a("sofa_03",c-4.6,s,-64.6,{width:3.2,rotY:Math.PI/2}),a("sofa_03",c+4.6,s,-64.6,{width:3.2,rotY:-Math.PI/2});for(let E of[-1,1])a("mid_century_lounge_chair",c+E*2.4,s,-68.7,{height:1,rotY:-E*.35});yc(e,c,s,-64.6,0,{w:3.6,d:1.6}),a("ceramic_vase_02",c+1.1,s+.45,-64.8,{height:.5}),a("brass_candleholders",c-.7,s+.45,-64.3,{height:.3}),a("wooden_bowl_01",c+.4,s+.45,-64.2,{width:.42}),a("throw_pillows_01",c,s+.5,-60.2,{width:1.6,rotY:Math.PI});for(let[E,G]of[[c-4.6,-62],[c+4.6,-62],[c-4.6,-67.2],[c+4.6,-67.2]])a("side_table_01",E,s,G,{height:.55}),a("vintage_oil_lamp",E,s+.55,G,{height:.38});a("Chandelier_02",c,s+4.6,-64.5,{height:2.4}),z(15,6.8,.25,Z.cedar,c,s+3.4,-73.3,e),Xm(e,c,s,-72.9,0,{w:5}),Qn(e,c,s+4.1,-73.1,0,"ink",6.4,2.8);for(let E of[-1,1]){let G=c+E*5.9;At(e,G,s,-72.95,0,{w:2.6,h:4.2,n:6,fill:.5}),a("ceramic_vase_03",G-.5,s+.77,-72.9,{height:.4}),a("carved_wooden_elephant",G+.6,s+1.45,-72.9,{height:.3}),a("brass_vase_01",G,s+2.15,-72.9,{height:.35}),a("ceramic_pot",G+.5,s+2.83,-72.9,{height:.3})}for(let E of[-1,1])a("calathea_orbifolia_01",c+E*3.4,s,-72.4,{height:1.1});Qn(e,8.25,s+3.4,-62,Math.PI/2,"gold",4.2,2.6),a("chinese_console_table",9,s,-62,{width:2.6,rotY:Math.PI/2}),a("brass_vase_01",9,s+.92,-61.4,{height:.45}),a("mantel_clock_01",9,s+.92,-62.6,{height:.32,rotY:Math.PI/2});for(let[E]of[[13],[26]]){for(let G of[-1,1])a("mid_century_lounge_chair",E+G*2,s,-48.4,{height:1,rotY:Math.PI});a("modern_coffee_table_02",E,s,-49.6,{width:1.3}),o(9,4.5,E,s,-50,3029567)}a("pachira_aquatica_01",9.5,s,-48,{height:2.3}),a("anthurium_botany_01",9.5,s,-71.5,{height:1.3}),a("pachira_aquatica_01",31,s,-48,{height:2.2});for(let E of[-66.6,-55.6])z(.55,1,4.6,Oe.walnut,33,s+.5,E,e),z(.6,.04,4.7,Z.bronze,33,s+1.02,E,e),a("ceramic_vase_01",33,s+1.04,E-1.4,{height:.42}),a("brass_candleholders",33,s+1.04,E+1.2,{height:.3}),a("book_encyclopedia_set_01",33,s+1.04,E,{width:.5,rotY:Math.PI/2});vs(e,39.5,s,-58.4,-Math.PI/2,3879984),l(39.5,-52,1.2,1),a("bronze_whale_statue",39.5,s+1,-52,{width:1.4,rotY:.4});let h=38.4;z(8,1.1,1.2,Z.marble,h,s+.55,-70.2,e),z(8.3,.08,1.4,Z.bronze,h,s+1.12,-70.2,e);for(let E=0;E<4;E++)a("bar_chair_round_01",h-2.7+E*1.8,s,-68.9,{height:1.05,rotY:Math.PI});for(let E of[h-3.3,h,h+3.3]){At(e,E,s,-73.5,0,{w:3.25,h:2.8,n:5,fill:0});for(let G=1;G<5;G++)a(G%2?"wine_bottles_01":"brass_goblets",E-.6+G%2*.4,s+.09+G*.54,-73.45,{width:G%2?.75:.45}),G%2&&a("wine_bottles_01",E+.7,s+.09+G*.54,-73.45,{width:.75})}a("brass_vase_01",h-3,s+1.16,-70.2,{height:.4}),a("tea_set_01",h+2.6,s+1.16,-70.2,{width:.6}),a("brass_goblets",h,s+1.16,-70.2,{width:.4}),a("wine_barrel_01",h+5.2,s,-72.4,{height:1.1});for(let E of[h-2.5,h,h+2.5])Gi(e,E,s+7.4,-70.2,4.6);let u=48;ro(e,u,s,-60,Math.PI/2,{w:7.8,d:1.8});for(let E=0;E<6;E++)for(let G of[-1,1])a("dining_chair_02",u+G*1.3,s,-63.1+E*1.24,{height:1.05,rotY:G>0?-Math.PI/2:Math.PI/2});a("dining_chair_02",u,s,-64.5,{height:1.05}),a("dining_chair_02",u,s,-55.5,{height:1.05,rotY:Math.PI});for(let E of[-62,-58])a("Chandelier_02",u,s+4.9,E,{height:1.9});for(let E of[-62.5,-60,-57.5])a("brass_candleholders",u,s+.78,E,{height:.32});for(let E of[-61.3,-58.7])a("wooden_bowl_01",u,s+.78,E,{width:.42});for(let E=0;E<6;E++)for(let G of[-1,1]){let se=-63.1+E*1.24;z(.32,.01,.42,Oe.linen,u+G*.62,s+.785,se,e),a("brass_goblets",u+G*.5,s+.79,se+.2,{width:.12})}o(6,10.5,u,s,-60,2894382),a("modern_wooden_cabinet",u,s,-72.8,{width:3.4}),Qn(e,u,s+3.4,-73.3,0,"gold",3.4,2);for(let E of[-1,1])a("ceramic_vase_03",u+E*1.2,s+.85,-72.7,{height:.5});l(58,-55),a("horse_statue_01",58,s+1.1,-55,{height:.9,rotY:-Math.PI/2}),l(58,-65),a("lambis_shell",58,s+1.1,-65,{width:.4}),l(58,-60,1,1.2),a("antique_ceramic_vase_01",58,s+1.2,-60,{height:.7}),a("ornate_mirror_01",60.6,s+1.4,-60,{height:1.9,rotY:-Math.PI/2}),a("chinese_cabinet",54,s,-72.8,{height:2.2}),a("chinese_cabinet",58,s,-72.8,{height:2.2});for(let[E,G]of[[58,-48],[44,-48]])a("calathea_orbifolia_01",E,s,G,{height:1.2});a("pachira_aquatica_01",60,s,-71.5,{height:2.3});for(let E of[-1,1])a("mid_century_lounge_chair",52+E*2,s,-48.4,{height:1,rotY:Math.PI});a("modern_coffee_table_02",52,s,-49.6,{width:1.3}),o(9,4.5,52,s,-50,3029567),io(e,c,s+6,-63,70,30),io(e,u,s+6,-60,50,22),io(e,h,s+5,-70,30,14),kn.push({id:"study",name:"\u66F8\u623F",sub:"\u884C\u4E3B\u967D\u53F0",dept:"direct",p:i,center:[-4,s,-60],view:[-4,s+26,-33],seats:[{x:-4,y:s,z:-67.4,r:0},{x:.1,y:s,z:-55,r:-Math.PI/2,act:"stand"},{x:-8.1,y:s,z:-55,r:Math.PI/2,act:"stand"}]}),kn.push({id:"living",name:"\u5BA2\u5EF3\u30FB\u9910\u5EF3",sub:"\u4E3B\u5C4B",p:i,center:[34,s,-60],view:[34,s+28,-32],rest:[[22,-60.7,Math.PI],[20.8,-60.7,Math.PI],[23.2,-60.7,Math.PI],[17.7,-64,Math.PI/2],[26.3,-64,-Math.PI/2],[46.7,-61.9,Math.PI/2],[49.3,-61.9,-Math.PI/2],[46.7,-59.4,Math.PI/2],[49.3,-58.2,-Math.PI/2],[37.5,-68.2,Math.PI,"stand"],[39.3,-68.2,Math.PI,"stand"]].map(([E,G,se,ae])=>({x:E,y:s,z:G,r:se,act:ae||"sit",in:Math.abs(E-48)<2?"side":"front"}))});let d=[-118,-58],f=12,m=t+.4;z(f*2+4,.8,f*2+4,Z.granite,d[0],t+.4,d[1],e);let v=new Te(new An(f,f,1.6,48,1,!0),Z.charred);v.position.set(d[0],m+1.2,d[1]),v.castShadow=!0,e.add(v);let g=new Lr(f,3),p=new Te(g,Z.glass);p.position.set(d[0],m+2,d[1]),p.renderOrder=3,e.add(p);let b=new Rl(g),x=b.attributes.position,y=[];for(let E=0;E<x.count;E+=2){let G=new A().fromBufferAttribute(x,E),se=new A().fromBufferAttribute(x,E+1);G.y>-.2&&se.y>-.2&&y.push([G,se])}let w=new mn(new An(.07,.07,1,5),Z.bronze,y.length),S=new Me,T=new A(0,1,0);y.forEach(([E,G],se)=>{let ae=E.clone().add(G).multiplyScalar(.5),be=G.clone().sub(E),re=new xt().setFromUnitVectors(T,be.clone().normalize());S.compose(ae.add(new A(d[0],m+2,d[1])),re,new A(1,be.length(),1)),w.setMatrixAt(se,S)}),w.castShadow=!0,e.add(w);let N=new En(new A(0,1,0),-(m+2));p.material=Z.glass.clone(),p.material.clippingPlanes=[N];let _=z(f*2-.4,.2,f*2-.4,Z.marble,d[0],m+.5,d[1],e),M=m+.6,k=E=>Math.atan2(-Math.cos(E),-Math.sin(E));[["news",1.18,2.4,1.5],["sectors",1.34,2.9,1.8],["taiex",1.5,3.8,2.3],["breadth",1.66,2.9,1.8],["gainers",1.82,2.4,1.5]].forEach(([E,G,se,ae])=>{let be=G*Math.PI,re=9.6,ke=d[0]+Math.cos(be)*re,Fe=d[1]+Math.sin(be)*re;$n(e,ke,M,Fe,k(be),"wall-"+E,Tt[E],{w:se,h:ae,arm:1}).traverse(Ae=>{Ae.userData.open="trading"})}),z(13,.12,.6,Oe.bezel,d[0],M+.06,d[1]-9.4,e);let W=[],L=[["cards","taiex","risks"],["gainers","sectors","news"],["breadth","taiex","cards"],["risks","sectors","gainers"],["news","taiex","breadth"],["cards","sectors","risks"]];for(let E=0;E<6;E++){let G=Math.PI*(.95+E*.22),se=k(G),ae=d[0]+Math.cos(G)*6.4,be=d[1]+Math.sin(G)*6.4;Yr(e,ae,M,be,se,{w:2.2,d:.85,top:Z.marble});let re=new Ye;re.position.set(ae,M+.76,be),re.rotation.y=se,e.add(re),L[E].forEach((ke,Fe)=>$n(re,(Fe-1)*.66,0,-.2,(1-Fe)*.28,"desk-"+ke,Tt[ke],{w:.6,h:.36,arm:.18})),Ct(re,"office_notepads",{pos:[.75,0,.18],width:.25}),Ct(e,"modern_arm_chair_01",{pos:[d[0]+Math.cos(G)*5.45,M,d[1]+Math.sin(G)*5.45],height:.95,rotY:se+Math.PI}),W.push({x:d[0]+Math.cos(G)*5.5,y:M,z:d[1]+Math.sin(G)*5.5,r:se+Math.PI})}Ac(e,d[0],M,d[1]);{let E=window.TRADING_ROOM,G=document.createElement("canvas");G.width=4096,G.height=64;let se=G.getContext("2d");se.fillStyle="#05080b",se.fillRect(0,0,4096,64),se.font='bold 34px "Noto Sans TC",sans-serif',se.textBaseline="middle";let ae=20,be=E?[{name:"\u52A0\u6B0A",close:E.taiex.close,pct:E.taiex.pct},{name:"\u6AC3\u8CB7",close:E.otc.close,pct:E.otc.pct},...E.movers&&E.movers.gainers||[],...E.cards||[],...E.risks||[]]:[];for(let Fe=0;Fe<3&&be.length;Fe++)for(let De of be){if(ae>4e3)break;se.fillStyle="#e2bf72",se.fillText(De.name,ae,32),ae+=se.measureText(De.name).width+12,se.fillStyle=De.pct>0?"#ff5a5f":De.pct<0?"#2fc98a":"#999";let Ae=`${Number(De.close).toLocaleString()} ${De.pct>0?"\u25B2":De.pct<0?"\u25BC":""}${Math.abs(De.pct).toFixed(2)}%`;se.fillText(Ae,ae,32),ae+=se.measureText(Ae).width+50}be.length||(se.fillStyle="#e2bf72",se.fillText("\u842C\u9328\u884C\u30FB\u6F02\u50F9\u5EF3\u3000\u7B49\u5F85\u4ECA\u65E5\u6536\u76E4\u8CC7\u6599",20,32));let re=new zt(G);re.colorSpace=Je,re.wrapS=Bt,re.repeat.set(2,1);let ke=new Te(new An(f-.08,f-.08,.42,96,1,!0),new Xe({map:re,emissiveMap:re,emissive:16777215,emissiveIntensity:.9,side:pn}));ke.position.set(d[0],m+1.75,d[1]),ke.userData.screen=1,e.add(ke),bs.push(Fe=>{re.offset.x=(re.offset.x+Fe*.012)%1})}Ct(e,"seadogs_compass",{pos:[d[0]+7.4,M,d[1]+6.6],height:1.2}),Ct(e,"bronze_shark_statue",{pos:[d[0]-7.4,M,d[1]+6.6],width:1.6,rotY:.6});for(let E of[.08,.5,.92])Ct(e,E===.5?"pachira_aquatica_01":"calathea_orbifolia_01",{pos:[d[0]+Math.cos(E*Math.PI)*10.2,M,d[1]+Math.sin(E*Math.PI)*10.2],height:E===.5?2.2:1.2});At(e,d[0]+3.5,M,d[1]+10,Math.PI,{w:3,h:1.8,n:4}),At(e,d[0]-3.5,M,d[1]+10,Math.PI,{w:3,h:1.8,n:4}),io(e,d[0],m+7,d[1],40,20);let B={group:{position:new A(d[0],m,d[1])},x:d[0],z:d[1],w:f*2,d:f*2,floorY:M,roof:null};kn.push({id:"drift",name:"\u6F02\u50F9\u5EF3",sub:"\u64CD\u76E4\u7814\u7A76\u5BA4",dept:"fin",p:B,center:[d[0],m,d[1]],view:[d[0]+2,m+13,d[1]+17],seats:W,skin:p,open:"trading"});let H=xi(e,{x:-84,z:-62,y:t,w:26,d:16,h:5.2,roof:"glass",floor:Z.granite,plaque:"\u7E6A\u7C64\u9928"}),j=H.floorY,Q=await xs(H.group,H,6,{cols:3,gapX:7,gapZ:5,cz:-1.5,screen:"design",props:["ceramic_vase_01","stationery_supplies","postcard_set_01"]});At(e,-94.5,j,-69.6,0,{w:2.9,h:2.6,n:5}),At(e,-91.6,j,-69.6,0,{w:2.9,h:2.6,n:5});for(let E of[-79.6,-76.4])At(e,E,j,-69.6,0,{w:3.1,h:2.6,n:4,fill:.35}),a("ceramic_vase_03",E-.7,j+.7,-69.55,{height:.42}),a("brass_vase_01",E+.6,j+1.33,-69.55,{height:.32}),a("ceramic_vase_01",E,j+1.96,-69.55,{height:.36}),a("carved_wooden_elephant",E+.8,j+.7,-69.55,{height:.25});a("drawer_cabinet",-86,j,-69.4,{height:1.1}),a("ceramic_pot",-86,j+1.1,-69.4,{height:.35}),Ad(e,-95.4,j,-57,Math.PI/2),Ad(e,-72.6,j,-57,-Math.PI/2),a("standing_chalkboard_01",-95.6,j,-65.5,{height:2,rotY:Math.PI/2}),a("standing_chalkboard_01",-72.4,j,-65.5,{height:2,rotY:-Math.PI/2}),so(e,-84,j,-56.4,0,{w:3.6,d:1.3,h:.92}),a("postcard_set_01",-84,j+.92,-56.3,{width:.6}),a("ceramic_vase_01",-82.8,j+.92,-56.5,{height:.35}),a("Camera_01",-83.3,j+.92,-56.1,{width:.18}),a("anthurium_botany_01",-96.2,j,-69,{height:1.3}),a("pachira_aquatica_01",-71.8,j,-69,{height:2.1}),o(16,8.5,-84,j,-62.5,3095098);for(let E of[-91,-84,-77])Gi(e,E,j+5.2,-62,2.2);vi(e,-84,j+1.3,-69.75,0,"atelier-wall",Tt.design(9),4.2,2.3);for(let E of[-92,-76])Fn(e,E,j,-54.6,4.4);vs(e,-92.4,j,-57.6,Math.PI/2,3358778),$n(e,-77.2,j,-58.6,-.25,"atelier-review1",Tt.design(12),{w:1.6,h:.95,arm:1}),$n(e,-75.2,j,-58.6,.25,"atelier-review2",Tt.design(15),{w:1.6,h:.95,arm:1}),Kr(e,-76.2,j,-56.2,3.2,Math.PI,3);for(let E=0;E<12;E++){let G=new Xe({color:new we().setHSL(E/12,.45,.5),roughness:.8});z(.32,.45,.02,G,-96.85,j+1.3+Math.floor(E/6)*.55,-66+E%6*.4,e).rotation.y=Math.PI/2}a("standing_picture_frame_01",-88.6,j+.92,-56.4,{height:.35}),kn.push({id:"atelier",name:"\u7E6A\u7C64\u9928",sub:"\u7E6A\u7C64\u623F",dept:"design",p:H,center:[-84,j,-62],view:[-84,j+13,-38],seats:Q});let q=xi(e,{x:-48,z:-62,y:t,w:24,d:16,h:4.8,walls:"solid",wallMat:Z.charred,roofH:5.5,plaque:"\u58A8\u5DE5\u9928"});q.group.children.filter(E=>E.isMesh&&Math.abs(E.position.z-8)<.01&&E.material===Z.charred).forEach(E=>{E.material=Z.glass,E.castShadow=!1});let R=q.floorY,F=await xs(q.group,q,4,{cols:2,gapX:6,gapZ:4.6,cz:-1,screen:"code",props:["office_notepads","binder_notebook"]});for(let E=0;E<3;E++){let G=-58.6+E*.75;z(.7,2.2,1,Oe.bezel,G,R+1.1,-69.2,e);let se=new Te(new Ot(.6,2),Hi("rack",(ae,be,re)=>{ae.fillStyle="#07090b",ae.fillRect(0,0,be,re);for(let ke=0;ke<28;ke++){ae.fillStyle="#1a1f25",ae.fillRect(20,20+ke*22,be-40,16);for(let Fe=0;Fe<4;Fe++)ae.fillStyle=["#2fc98a","#5ec8f4","#e2bf72","#2fc98a"][(ke+Fe)%4],ae.fillRect(be-120+Fe*22,25+ke*22,8,6)}},256,640));se.position.set(G,R+1.1,-68.69),se.userData.screen=1,e.add(se)}so(e,-40,R,-68.6,0,{w:3.2}),a("circuit_board",-41,R+.9,-68.6,{width:.4,rotY:.3}),a("retro_multimeter",-39.8,R+.9,-68.5,{height:.18}),a("industrial_microscope",-38.9,R+.9,-68.7,{height:.45}),a("vintage_radio_transceiver",-41.3,R+.18,-68.6,{width:.6}),a("steel_frame_shelves_03",-36.8,R,-64,{height:2.4,rotY:-Math.PI/2}),a("steel_frame_shelves_03",-36.8,R,-60.4,{height:2.4,rotY:-Math.PI/2}),a("standing_chalkboard_01",-59,R,-58.5,{height:2,rotY:Math.PI/2}),a("sofa_02",-55.5,R,-55.6,{width:2.4,rotY:Math.PI}),a("coffee_table_round_01",-55.5,R,-57,{height:.45}),a("boombox",-57.4,R,-55.4,{width:.4}),a("small_wooden_table_01",-55.5,R,-59.4,{height:.6}),a("television_02",-55.5,R+.6,-59.4,{height:.55}),a("gaming_console",-55.3,R+.45,-56.8,{width:.3}),a("potted_plant_04",-37.2,R,-55.4,{height:1.1}),a("calathea_orbifolia_01",-59.2,R,-69,{height:1.1}),o(10,7.5,-48,R,-63,2369582);for(let E of[-51,-45])a("hanging_industrial_lamp",E,R+4.3,-63,{height:1});vi(e,-47,R+1.4,-69.75,0,"forge-wall",Tt.code(21),4.4,2.3),Kr(e,-42,R,-55.2,5.2,Math.PI,4);for(let E=0;E<2;E++){let G=-56.4+E*.75;z(.7,2.2,1,Oe.bezel,G,R+1.1,-69.2,e)}so(e,-37.6,R,-58.2,-Math.PI/2,{w:2,d:.8}),z(.5,.5,.5,Oe.bezel,-37.6,R+1.15,-58.6,e),z(.4,.02,.4,Z.bronze,-37.6,R+1.41,-58.6,e),a("chemistry_set",-37.6,R+.9,-57.6,{width:.5,rotY:-Math.PI/2}),Fn(e,-54.5,R,-69.4,3,0),a("potted_plant_04",-52,R,-55.2,{height:1.1}),a("Ottoman_01",-53.2,R,-57,{height:.42}),a("Ottoman_01",-57.8,R,-57,{height:.42}),kn.push({id:"forge",name:"\u58A8\u5DE5\u9928",sub:"\u58A8\u5DE5\u623F",dept:"rnd",p:q,center:[-48,R,-62],view:[-48,R+13,-38],seats:F});let Y=xi(e,{x:-84,z:-30,y:t,w:30,d:12,h:4.4,roofH:5,plaque:"\u5F15\u822A\u9928"}),O=Y.floorY;ro(e,-84,O,-30,0,{w:8,d:2.4});for(let E of[-87,-84,-81])a("modern_arm_chair_01",E,O,-27.6,{height:.95,rotY:Math.PI}),a("modern_arm_chair_01",E,O,-32.4,{height:.95});a("modern_arm_chair_01",-88.8,O,-30,{height:.95,rotY:Math.PI/2}),a("modern_arm_chair_01",-79.2,O,-30,{height:.95,rotY:-Math.PI/2});for(let[E,G,se]of[[-87,-29.4,Math.PI],[-81,-29.4,Math.PI],[-87,-30.6,0],[-81,-30.6,0]])Rc(e,E,O+.78,G,se+Math.PI,"pilot-kanban",Tt.kanban);a("clipboard",-84.6,O+.78,-30.2,{width:.3}),a("office_notepads",-83.2,O+.78,-29.8,{width:.3}),$n(e,-98.5,O,-30,Math.PI/2,"pilot-wall",Tt.kanban,{w:3.6,h:2,arm:.9}),a("standing_chalkboard_01",-90,O,-35.2,{height:2}),a("standing_chalkboard_01",-78,O,-35.2,{height:2}),a("Sofa_01",-70.6,O,-30,{width:2.8,rotY:-Math.PI/2}),a("modern_coffee_table_01",-72.4,O,-30,{width:1.2,rotY:Math.PI/2}),a("potted_plant_01",-70.5,O,-25.5,{height:1.6}),a("anthurium_botany_01",-97.6,O,-25.4,{height:1.2});for(let E of[-87,-84,-81])Gi(e,E,O+4.4,-30,1.9);for(let E of[-90,-78]){z(4.6,2.2,.06,Z.whiteMarble,E,O+1.7,-35.75,e);for(let G=0;G<24;G++)z(.22,.22,.01,new Xe({color:[16044894,15893634,8701428,10216352][G%4],roughness:1}),E-1.9+G%6*.75+G%2*.1,O+2.4-Math.floor(G/6)*.45,-35.7,e)}Kr(e,-84,O,-25.2,4.6,Math.PI,0);for(let E of[-86,-84,-82])Rc(e,E,O+1.08,-25.2,Math.PI,"pilot-kanban",Tt.kanban);At(e,-70,O,-35.6,0,{w:2.6,h:2.4,n:5}),Fn(e,-95,O,-24.6,4),kn.push({id:"pilot",name:"\u5F15\u822A\u9928",sub:"\u5F15\u822A\u5BA4",dept:"project",p:Y,center:[-84,O,-30],view:[-84,O+12,-8],seats:[[-87,-27.7],[-81,-27.7],[-87,-32.3],[-81,-32.3]].map(([E,G])=>({x:E,y:O,z:G,r:G>-30?Math.PI:0}))});let X=xi(e,{x:-38,z:22,y:n,w:22,d:14,h:5,walls:"solid",wallMat:Z.plaster,roofH:6,plaque:"\u5951\u6AAF\u9928"});X.group.children.filter(E=>E.isMesh&&Math.abs(E.position.z-7)<.01&&E.material===Z.plaster).forEach(E=>{E.material=Z.glass,E.castShadow=!1});let ne=X.floorY;{let E=yt(1,.5,.06,Z.marble,-38,ne+.75,26.4,e,{seg:40});yt(.12,.35,.72,Z.bronze,-38,ne+.36,26.4,e);for(let G of[0,Math.PI/2,Math.PI,-Math.PI/2])a("chinese_armchair",-38+Math.sin(G)*1.35,ne,26.4+Math.cos(G)*1.35,{height:1.1,rotY:G+Math.PI});a("binder_notebook",-38.2,ne+.78,26.3,{width:.32,rotY:.4}),a("wooden_candlestick",-37.6,ne+.78,26.6,{height:.25}),a("magnifying_glass_01",-38.5,ne+.78,26.7,{width:.16})}for(let E of[-32.5,-30])At(e,E,ne,28.4,Math.PI,{w:2.4,h:2.2,n:4,frame:Oe.walnut,fill:.7});let ve=await xs(X.group,X,3,{cols:3,gapX:6,cz:-2,screen:"contract",two:!1,props:["binder_notebook","stationery_supplies","magnifying_glass_01"]});for(let E=0;E<7;E++)At(e,-46.7+E*2.9,ne,15.4,0,{w:2.85,h:4.3,n:8,fill:.97});Yr(e,-45,ne,25.5,0,{w:2.2,d:1.1,top:Oe.walnut,pedestal:!0}),a("chinese_armchair",-45,ne,26.7,{height:1.15,rotY:Math.PI}),a("vintage_oil_lamp",-45.8,ne+.76,25.3,{height:.35}),a("book_encyclopedia_set_01",-44.3,ne+.76,25.3,{width:.5}),a("potted_plant_02",-48,ne,28,{height:1.4}),a("pachira_aquatica_01",-28,ne,28,{height:2}),a("wall_clock",-27.2,ne+3,22,{height:.5,rotY:-Math.PI/2}),o(14,5,-38,ne,20.5,3812906);for(let E of[-44,-38,-32])Gi(e,E,ne+5,20.5,2);vi(e,-27.35,ne+1.5,21,-Math.PI/2,"contract-wall",Tt.contract,3.8,2.1),a("chinese_sofa",-30.5,ne,23.6,{width:2.2,rotY:-Math.PI/2}),a("coffee_table_round_01",-32.2,ne,23.6,{height:.45}),a("vintage_oil_lamp",-32.2,ne+.45,23.6,{height:.3});{let E=new Ye;E.position.set(-41,ne,16.1),E.rotation.x=.13,e.add(E);for(let G of[-.25,.25])z(.05,4.1,.05,Oe.walnut,G,2.05,0,E);for(let G=0;G<12;G++)z(.5,.03,.04,Oe.walnut,0,.3+G*.32,0,E)}Qn(e,-48.8,ne+2.6,22,Math.PI/2,"chart",3.2,2),a("seadogs_compass",-47.6,ne,18,{height:1.1}),kn.push({id:"contract",name:"\u5951\u6AAF\u9928",sub:"\u5951\u6AAF",dept:"intel",p:X,center:[-38,ne,22],view:[-38,ne+12,44],seats:ve});let ge=xi(e,{x:-48,z:52,y:n,w:18,d:14,h:5.5,walls:"solid",wallMat:Z.plaster,roofH:4.2,overhang:2,plaque:"\u9A57\u5716\u9928"});ge.group.children.filter(E=>E.isMesh&&Math.abs(E.position.z-7)<.01&&E.material===Z.plaster).forEach(E=>{E.material=Z.glass,E.castShadow=!1});let Pe=xi(e,{x:-48,z:52,y:n+7.4,w:11,d:9,h:3.4,walls:"solid",wallMat:Z.plaster,plinth:.3,roofH:4.5,overhang:1.8,lanterns:!1}),ye=ge.floorY,Ce=await xs(ge.group,ge,7,{cols:4,gapX:3.9,gapZ:4.2,cz:-1.6,w:1.6,screen:"audit",two:!1,props:["magnifying_glass_01","vintage_microscope","clipboard"]});so(e,-48,ye,56.6,0,{w:3.4,d:1.2});{let E=new Te(new Ot(3.1,1),Hi("lightbox",(G,se,ae)=>{G.fillStyle="#f7f3ea",G.fillRect(0,0,se,ae),G.strokeStyle="rgba(208,80,90,.6)",G.lineWidth=3,G.strokeRect(se*.1,ae*.2,se*.25,ae*.5),G.strokeRect(se*.55,ae*.15,se*.3,ae*.6)},512,168));E.rotation.x=-Math.PI/2,E.position.set(-48,ye+.905,56.6),E.userData.screen=1,e.add(E)}a("steel_frame_shelves_03",-55.5,ye,45.6,{height:2.4}),a("steel_frame_shelves_03",-40.5,ye,45.6,{height:2.4}),At(e,-48,ye,45.4,0,{w:5.6,h:2.4,n:5}),Qn(e,-56.8,ye+2.6,52,Math.PI/2,"chart",3,1.8),a("calathea_orbifolia_01",-56.2,ye,58.2,{height:1.1}),a("calathea_orbifolia_01",-39.8,ye,58.2,{height:1.1});for(let E of[-52,-44])Gi(e,E,ye+5.5,51,2.4);vi(e,-39.35,ye+1.5,51,-Math.PI/2,"audit-wall",Tt.audit,3.2,1.8),Fn(e,-53.5,ye,58.4,3),Fn(e,-42.5,ye,58.4,3),At(e,-56.6,ye,49,Math.PI/2,{w:2.8,h:2.2,n:4,fill:.6}),kn.push({id:"audit",name:"\u9A57\u5716\u9928",sub:"\u9A57\u5716\u6AAF",dept:"quality",p:ge,extraRoof:Pe,center:[-48,ye,52],view:[-48,ye+13,74],seats:Ce});let je=z(30,.5,20,Z.koi,46,n+.05,6,e);je.receiveShadow=!0;let $=xi(e,{x:46,z:6,y:n,w:7,d:7,h:3,walls:"shoji",roof:"thatch",plinth:.8,floor:Z.tatami,overhang:1.6}),at=$.floorY;a("chinese_tea_table",46,at,6,{width:1.3}),a("tea_set_01",46,at+.42,6,{width:.55});let Ue=[[44.8,6],[47.2,6],[46,4.8],[46,7.2]];for(let[E,G]of Ue)a("chinese_stool",E,at,G,{height:.46,rotY:Math.atan2(46-E,6-G)});Qn(e,46,at+1.7,2.75,0,"ink",.9,1.5),a("ceramic_vase_03",46,at,3.1,{height:.55}),a("vintage_oil_lamp",43.2,at,8.8,{height:.4}),a("brass_pot_01",48.7,at,3.3,{height:.3}),a("wicker_basket_01",43.3,at,3.3,{height:.3}),z(2.4,.18,1.6,Z.hinoki,33,n+.6,6,e),kn.push({id:"tea",name:"\u8336\u5BA4",sub:"\u9326\u9BC9\u6C60\u4E0A",p:$,center:[46,at,6],view:[46,at+9,20],rest:Ue.map(([E,G])=>({x:E,y:at,z:G,r:Math.atan2(46-E,6-G),act:"sit",in:"side"}))});let ze=xi(e,{x:102,z:2,y:n,w:26,d:14,h:4.6,roof:"flat",floor:Z.darkwood,overhang:2.5,lanterns:!1,plaque:"\u9AD4\u80FD\u5BA4"}),pe=ze.floorY,ut=new Xe({color:14673642,metalness:1,roughness:.04});z(24,2.6,.06,ut,102,pe+1.6,-4.8,e),z(24.2,.08,.1,Z.bronze,102,pe+2.95,-4.78,e);{let E=z(11,.03,13.4,ce.rubber,109.5,pe+.015,2,e);E.castShadow=!1;let G=z(9.5,.025,2.8,ce.rubberGrey,97.5,pe+.013,-2.6,e);G.castShadow=!1}for(let E=0;E<4;E++)_c(e,90.8+E*1.5,pe,-2.4,0,"tm"+E);for(let E=0;E<2;E++)Mc(e,97.4+E*1.3,pe,-2.8,0);for(let E=0;E<2;E++)wc(e,100.6+E*1.2,pe,-2.2,0);Sc(e,109.6,pe,-1.6,0),jm(e,113.6,pe,2.2,-Math.PI/2,{span:3.4}),Ec(e,108.2,pe,7.9,Math.PI,{n:10}),Ed(e,107,pe,4.6,Math.PI/2,0),Ed(e,110,pe,4.6,Math.PI/2,.6);for(let E=0;E<4;E++)Tc(e,91.2+E*1.1,pe,5.4,0,[3890027,7027530,4873019,5917291][E]);qm(e,96.6,pe,3.6,0);{let E=yt(.24,.24,1.15,Oe.leather,104.6,pe+1.55,6.6,e,{seg:18});z(.02,1.6,.02,Z.blackMetal,104.6,pe+2.9,6.6,e)}Ym(e,89.5,pe,1.6,Math.PI/2),$n(e,89.3,pe+1.2,6,Math.PI/2,"gym-class",(E,G,se)=>{E.fillStyle="#0b0d10",E.fillRect(0,0,G,se),E.fillStyle="#e2bf72",E.font="bold 54px sans-serif",E.fillText("\u6668\u9593\u8AB2\u8868",40,90),E.font="36px sans-serif",E.fillStyle="#d9e4ec",["06:30 \u6668\u8DD1 5 \u516C\u91CC","07:00 \u6838\u5FC3 20 \u5206\u9418","12:10 \u5348\u9593\u98DB\u8F2A","18:30 \u91CD\u8A13\uFF1A\u6DF1\u8E72 5\xD75","21:00 \u4F38\u5C55\u8207\u745C\u4F3D"].forEach((ae,be)=>E.fillText(ae,40,170+be*62))},{w:2.2,h:1.25,arm:0}),a("boombox",89.8,pe,8.2,{width:.45}),a("potted_plant_01",114,pe,7.8,{height:1.6}),a("calathea_orbifolia_01",89.8,pe,-4,{height:1.1}),a("wall_clock",102,pe+3.55,-4.7,{height:.5});for(let E of[94,102,110])a("modern_ceiling_lamp_01",E,pe+4.4,2,{height:.5});kn.push({id:"gym",name:"\u5065\u8EAB\u623F",sub:"\u61F8\u5D16\u73BB\u7483\u5C4B",p:ze,center:[102,pe,2],view:[102,pe+11,24],rest:[[90.8,-2.2,Math.PI,.26],[92.3,-2.2,Math.PI,.26],[93.8,-2.2,Math.PI,.26],[95.3,-2.2,Math.PI,.26],[109.6,-1,Math.PI,.05],[91.2,5.6,Math.PI,0],[92.3,5.6,Math.PI,0],[104.6,5.8,Math.PI,0],[112.6,2.2,Math.PI/2,0],[96.6,4.6,Math.PI,0]].map(([E,G,se,ae])=>({x:E,y:pe+ae,z:G,r:se,act:ae>.2?"run":"stand",gym:1}))});let Ne=new Ye;Ne.position.set(108,n,40),e.add(Ne),z(48,1.4,3.1,Z.whiteMarble,0,-.5,-6.45,Ne),z(2,1.4,11,Z.whiteMarble,-23,-.5,.6,Ne),z(2,1.4,11,Z.whiteMarble,23,-.5,.6,Ne),z(48,1.25,1.9,Z.whiteMarble,0,-.575,7.05,Ne),z(44,.2,11,Z.poolTile,0,-1.6,.6,Ne);for(let E of[-1,1])z(44,1.6,.1,Z.poolTile,0,-.8,.6+E*5.45,Ne),z(.1,1.6,11,Z.poolTile,E*21.95,-.8,.6,Ne);for(let E=0;E<4;E++)z(3,.25,.4,Z.whiteMarble,-19.5,-.25-E*.3,-4.7+E*.4,Ne);let D=Td(Ne,44,11,0,.1,.6,{color:4175044,repeat:4});for(let E=0;E<8;E++){let G=z(.5,.06,.04,Z.warmGlow,-18+E*5.2,-.55,-4.84,Ne);G.castShadow=!1,un.glow.push(G)}z(48,6,1,Z.whiteMarble,0,-3.5,8,Ne);for(let E=0;E<8;E++)Km(e,89+E*2.6+(E>3?13:0),n+.2,33.4,0);for(let E of[93,117])Jm(e,E,n+.2,31.2);a("stone_fire_pit",128,n+.2,31.6,{width:1.6});for(let E of[104,108,112])yt(.35,.35,.5,Oe.oak,E,n+.45,33.6,e),Zm(e,E,n+.7,33.6);a("lifebuoy",131.4,n+.2,34,{height:.75,rotY:-Math.PI/2}),kn.push({id:"pool",name:"\u6CF3\u6C60\u9732\u53F0",sub:"\u7121\u908A\u969B\u6CF3\u6C60",p:{x:108,z:40,w:48,d:16,floorY:n+.2,group:Ne,roof:null},center:[108,n,40],view:[108,n+12,66],rest:[[96,39,.02,"swim"],[110,41.5,.02,"swim"],[120,38.5,.02,"swim"],...[89,94.2,115,117.6].map(E=>[E+.12,33.5,.2,"sit"]),[128,30.2,.2,"stand"]].map(([E,G,se,ae])=>({x:E,y:n+se,z:G,r:ae==="swim"||ae==="sit"?Math.PI/2:Math.PI,act:ae,in:"front"}))});let C=xi(e,{x:106,z:-64,y:t,w:32,d:16,h:4.2,walls:"shoji",floor:Z.tatami,roofH:6,plaque:"\u5BA2\u623F"}),K=C.floorY,de=[ce.throwA,ce.throwB,ce.throwC];[95.33,106,116.67].forEach((E,G)=>{o(4.2,4.6,E,K,-69.6,[9075302,6122355,8022618][G]),xc(e,E,K,-70.4,0,{w:2,l:2.15,throwMat:de[G]});for(let se of[-1,1])vc(e,E+se*1.75,K,-71.3,0);Qn(e,E,K+2.55,-71.85,0,G===1?"gold":"ink",2.6,1),Wm(e,E-4.95,K,-68.2,Math.PI/2,{w:2.6,h:2.6}),a("ArmChair_01",E+3.6,K,-66.2,{height:1,rotY:-Math.PI*.8}),a("side_table_tall_01",E+4.4,K,-67.2,{height:.65}),a("vintage_oil_lamp",E+4.4,K+.65,-67.2,{height:.32}),Yr(e,E-3.4,K,-62.2,Math.PI,{w:1.4,d:.6,top:Oe.walnut}),a("dining_chair_02",E-3.4,K,-63,{height:1}),a("desk_lamp_arm_01",E-3.9,K+.76,-62.1,{height:.45,rotY:2.4}),a(["potted_plant_04","calathea_orbifolia_01","anthurium_botany_01"][G],E+4.6,K,-71.2,{height:1.1}),a("vintage_suitcase",E-1.4,K,-66.6,{width:.75,rotY:.3}),Gi(e,E,K+4.2,-66,1.6),vs(e,E+2.3,K,-62.6,Math.PI,[4866104,3688016,4603962][G])});for(let E of[100.67,111.33])z(.16,4.2,11.5,Z.cedar,E,K+2.1,-66.25,e);for(let E=0;E<3;E++)a("ArmChair_01",95.33+E*10.67,K,-58.2,{height:1,rotY:Math.PI});a("wicker_basket_01",120.5,K,-58,{height:.4}),a("chinese_sofa",121,K,-61,{width:2.2,rotY:-Math.PI/2});let le=new Ye;le.position.set(128,t,-34),e.add(le);let ue=new Te(new An(6,6.4,1.2,28),Z.rock);ue.position.y=.3,ue.receiveShadow=!0,le.add(ue),Td(le,10.6,10.6,0,.92,0,{color:7317920,round:!0,repeat:3,opacity:.85});for(let E=0;E<10;E++){let G=E/10*Math.PI*2;Ct(le,"rock_moss_set_01",{pos:[Math.cos(G)*5.9,.9,Math.sin(G)*5.9],height:.6,rotY:G})}return kn.push({id:"guest",name:"\u5BA2\u623F\u30FB\u6E6F\u5C4B",sub:"\u53F3\u7FFC",p:C,center:[106,K,-64],view:[112,K+14,-34],rest:[[95.33,-69.5,0,"sleep",95.33],[106,-69.5,0,"sleep",106],[116.67,-69.5,0,"sleep",116.67],[98.93,-66.2,-Math.PI*.8,"sit"],[125.4,-35.2,.6,"soak"],[130,-32.8,3.4,"soak"]].map(([E,G,se,ae,be])=>({x:E,y:G>-40?t+.92:K,z:G,r:se,act:ae,in:"front",via:be?[be,-59]:null}))}),[-6,6].forEach(E=>z(1.6,7,1.6,Z.bronze,E,n+3.5,38,e)),z(14,1,1.4,Z.bronze,0,n+7.2,38,e),{root:e,halls:kn}}async function $m(r,e){for(let[t,,n]of e){if(!ln(t,n,bi))continue;let i=vd(t,n);await Ct(r,"wooden_lantern_01",{pos:[t,i,n],height:1.6});let s=z(.32,.32,.32,Z.warmGlow,t,i+1.05,n,r);s.castShadow=!1,un.glow.push(s)}}var Oe={};function n0(){Object.assign(Oe,{walnut:Z.darkwood.clone(),leather:new Xe({color:3810328,roughness:.55}),green:new Xe({color:2046508,roughness:.7}),bezel:new Xe({color:789776,roughness:.35,metalness:.6}),oak:Z.hinoki.clone(),linen:new Xe({color:15261904,roughness:1}),felt:new Xe({color:2371642,roughness:1})}),Oe.walnut.color.set(5913384),Oe.walnut.roughness=.45,Oe.oak.color.set(14268812)}var Vi=(r,e,t,n,i)=>{let s=new Ye;return s.position.set(e,t,n),s.rotation.y=i,r.add(s),s};function Yr(r,e,t,n,i=0,{w:s=1.8,d:a=.8,top:o=Oe.walnut,legs:l=Z.blackMetal,pedestal:c=!1}={}){let h=Vi(r,e,t,n,i),u=.76;if(z(s,.05,a,o,0,u-.025,0,h),c){for(let d of[-1,1]){z(.5,u-.05,a-.06,o,d*(s/2-.27),(u-.05)/2,0,h);for(let f=0;f<3;f++)z(.36,.015,.02,Z.bronze,d*(s/2-.27),.16+f*.2,a/2-.02,h)}z(s-1.1,.4,.03,o,0,u-.25,-a/2+.04,h),z(s*.5,.006,a*.55,Oe.leather,0,u+.003,.02,h)}else{for(let d of[-1,1])z(.04,u-.05,.04,l,d*(s/2-.08),(u-.05)/2,a/2-.08,h),z(.04,u-.05,.04,l,d*(s/2-.08),(u-.05)/2,-a/2+.08,h),z(.04,.04,a-.16,l,d*(s/2-.08),.12,0,h);z(s-.2,.06,.03,l,0,u-.09,-a/2+.1,h)}return h}function $n(r,e,t,n,i,s,a,{w:o=.62,h:l=.38,arm:c=.2}={}){let h=Vi(r,e,t,n,i);z(.22,.015,.16,Oe.bezel,0,.008,0,h),z(.04,c+l/2,.03,Oe.bezel,0,(c+l/2)/2,-.03,h),z(o+.03,l+.03,.03,Oe.bezel,0,c+l/2,0,h);let u=new Te(new Ot(o,l),Hi(s,a));return u.position.set(0,c+l/2,.016),h.add(u),u.userData.screen=1,h}function Rc(r,e,t,n,i,s,a){let o=Vi(r,e,t,n,i);z(.34,.016,.23,Oe.bezel,0,.008,0,o);let l=new Ye;l.position.set(0,.016,-.115),l.rotation.x=-.28,o.add(l),z(.34,.22,.01,Oe.bezel,0,.11,0,l);let c=new Te(new Ot(.31,.19),Hi(s,a,640,400));return c.position.set(0,.112,.006),l.add(c),o}var ao=[],e0=[5971743,2046555,2902570,7031327,3811914,9071162,14208436,1842204,8007466,3231834,10124111,4864554],t0=7,ys=()=>(t0=t0*16807%2147483647)/2147483647;function At(r,e,t,n,i,{w:s=3,h:a=3.2,d:o=.42,n:l=6,frame:c=Oe.walnut,fill:h=.9}={}){let u=Vi(r,e,t,n,i);r.updateMatrixWorld(!0),u.updateMatrixWorld(!0),z(s,a,.03,c,0,a/2,-o/2+.015,u);for(let x of[-1,1])z(.04,a,o,c,x*(s/2-.02),a/2,0,u);let d=Math.max(1,Math.round(s/.9)),f=(s-.04)/d;for(let x=1;x<d;x++)z(.03,a,o,c,-s/2+.02+x*f,a/2,0,u);let m=(a-.1)/l;for(let x=0;x<=l;x++)z(s,.035,o,c,0,.05+x*m,0,u);let v=new Me,g=new xt,p=new A,b=new A;for(let x=0;x<l;x++)for(let y=0;y<d;y++){if(ys()>h)continue;let w=-s/2+.04+y*f+.02,S=w+f-.06,T=.07+x*m;for(;w<S;){let N=.025+ys()*.035,_=Math.min(m-.06,.2+ys()*.14),M=o-.06-ys()*.06;if(w+N>S)break;let k=ys()<.05?.25:0;b.set(w+N/2,T+_/2,.01),g.setFromAxisAngle(new A(0,0,1),k),p.set(N,_,M),v.compose(b,g,p).premultiply(u.matrixWorld),ao.push([v.clone(),e0[Math.floor(ys()*e0.length)]]),w+=N+(ys()<.08?.12:.002)}}return u}function i0(r){if(!ao.length)return;let e=new Xe({roughness:.75}),t=new mn(new rn(1,1,1),e,ao.length),n=new we;ao.forEach(([i,s],a)=>{t.setMatrixAt(a,i),t.setColorAt(a,n.set(s).offsetHSL(0,0,(ys()-.5)*.08))}),t.castShadow=!1,t.receiveShadow=!0,t.computeBoundingSphere(),t.name="books",r.add(t),ao.length=0}var Cd={};function IM(r){if(Cd[r])return Cd[r];let e=document.createElement("canvas");e.width=1024,e.height=640;let t=e.getContext("2d");if(r==="ink"){t.fillStyle="#efe6d2",t.fillRect(0,0,1024,640);for(let i=0;i<4;i++){t.fillStyle=`rgba(30,32,36,${.18+i*.17})`,t.beginPath(),t.moveTo(0,640);let s=250+i*70;for(let a=0;a<=1024;a+=16)s+=Math.sin(a*.013+i*2)*6+Math.sin(a*.051+i)*4-0,t.lineTo(a,s-Math.max(0,120-Math.abs(a-300-i*140)*.5)*(i<2?1:.4));t.lineTo(1024,640),t.fill(),t.fillStyle="rgba(239,230,210,.55)",t.fillRect(0,300+i*70,1024,22)}t.fillStyle="#c4302b",t.fillRect(900,60,46,46),t.fillStyle="#efe6d2",t.font="bold 30px serif",t.fillText("\u9328",908,94),t.fillStyle="#222",t.font='44px "Noto Serif TC",serif',["\u842C","\u9328","\u5B9A","\u9727"].forEach((i,s)=>t.fillText(i,960,170+s*52))}else if(r==="gold"){t.fillStyle="#16181c",t.fillRect(0,0,1024,640);for(let i=0;i<9;i++)t.strokeStyle=`rgba(226,191,114,${.25+i*.07})`,t.lineWidth=2+i,t.beginPath(),t.arc(520+i*12,760,260+i*46,Math.PI*1.1,Math.PI*1.85),t.stroke();t.fillStyle="#e2bf72",t.beginPath(),t.arc(760,200,60,0,7),t.fill()}else{t.fillStyle="#e9dfc6",t.fillRect(0,0,1024,640),t.strokeStyle="rgba(80,60,40,.35)";for(let i=0;i<1024;i+=64)t.beginPath(),t.moveTo(i,0),t.lineTo(i,640),t.stroke();for(let i=0;i<640;i+=64)t.beginPath(),t.moveTo(0,i),t.lineTo(1024,i),t.stroke();t.fillStyle="#b9a27a",t.beginPath(),t.ellipse(520,330,220,120,.2,0,7),t.fill(),t.strokeStyle="#6b4a2a",t.lineWidth=3,t.stroke(),t.strokeStyle="#7a2f2a",t.lineWidth=2;for(let i=0;i<16;i++)t.beginPath(),t.moveTo(160,480),t.lineTo(160+Math.cos(i/16*6.283)*110,480+Math.sin(i/16*6.283)*110),t.stroke()}let n=new zt(e);return n.colorSpace=Je,n.anisotropy=8,Cd[r]=new Xe({map:n,roughness:.85})}function Qn(r,e,t,n,i,s="ink",a=2.4,o=1.5){let l=Vi(r,e,t,n,i);z(a+.16,o+.16,.05,Z.bronze,0,0,0,l);let c=new Te(new Ot(a,o),IM(s));return c.position.z=.03,l.add(c),l}function ro(r,e,t,n,i,{w:s=4.2,d:a=1.3}={}){let o=Vi(r,e,t,n,i);z(s,.06,a,Z.marble,0,.75,0,o),z(s-.1,.06,a-.1,Oe.walnut,0,.69,0,o);for(let l of[-1,1])z(.12,.66,a*.7,Oe.walnut,l*(s/2-.5),.33,0,o),z(.5,.05,a*.8,Oe.walnut,l*(s/2-.5),.025,0,o);return z(s-1.2,.08,.08,Oe.walnut,0,.25,0,o),o}function so(r,e,t,n,i,{w:s=2.2,d:a=.8,h:o=.9}={}){let l=Vi(r,e,t,n,i);z(s,.07,a,Oe.oak,0,o-.035,0,l),z(s-.1,.03,a-.1,Oe.oak,0,.18,0,l);for(let c of[-1,1])for(let h of[-1,1])z(.06,o-.07,.06,Z.blackMetal,c*(s/2-.06),(o-.07)/2,h*(a/2-.06),l);return l}function Ad(r,e,t,n,i){let s=Vi(r,e,t,n,i);for(let o of[-1,1])z(.05,.9,.05,Oe.oak,o*.55,.45,.25,s),z(.05,.9,.05,Oe.oak,o*.55,.45,-.25,s);let a=new Ye;return a.position.set(0,.95,0),a.rotation.x=.35,s.add(a),z(1.3,.04,.85,Oe.oak,0,0,0,a),z(.9,.005,.6,Oe.linen,0,.025,0,a),s}function Gi(r,e,t,n,i=1.2){let s=Vi(r,e,t,n,0);z(.012,i,.012,Z.blackMetal,0,-i/2,0,s);let a=new Te(new pi(.22,.24,18,1,!0),Z.blackMetal);a.position.y=-i-.1,s.add(a);let o=new Te(new Hs(.07,10,8),Z.warmGlow);return o.position.y=-i-.17,s.add(o),un.glow.push(o),s}function s0(r,e){r.updateMatrixWorld(!0);let t=new Set;e.forEach(a=>a&&a.traverse(o=>t.add(o)));let n=new Map,i=[];r.traverse(a=>{if(!a.isMesh||a.isInstancedMesh||a.isSkinnedMesh||t.has(a)||a.userData.screen)return;let o=a.material;if(Array.isArray(o)||!o.isMeshStandardMaterial||o.transparent||a.material.clippingPlanes)return;let l=a.geometry;if(l.morphAttributes&&Object.keys(l.morphAttributes).length)return;let c=Object.keys(l.attributes).sort().join(",");if(!l.attributes.normal)return;let h=o.uuid+"|"+c+"|"+a.castShadow+a.receiveShadow+"|"+!!l.index;n.has(h)||n.set(h,{m:o,cast:a.castShadow,recv:a.receiveShadow,list:[]}),n.get(h).list.push(a),i.push(a)});let s=0;for(let{m:a,cast:o,recv:l,list:c}of n.values()){if(c.length<2)continue;let h=c.map(f=>{let m=f.geometry.clone();return m.applyMatrix4(f.matrixWorld),m}),u=DM(h);if(!u)continue;let d=new Te(u,a);d.castShadow=o,d.receiveShadow=l,r.add(d),c.forEach(f=>f.parent&&f.parent.remove(f)),s+=c.length}return s}function DM(r){let e=Object.keys(r[0].attributes),t=!!r[0].index,n=new ct,i=0,s=0;r.forEach(a=>{i+=a.attributes.position.count,t&&(s+=a.index.count)});for(let a of e){let o=r[0].attributes[a].itemSize,l=new Float32Array(i*o),c=0;for(let h of r){let u=h.attributes[a];if(!u||u.itemSize!==o)return null;for(let d=0;d<u.count;d++)for(let f=0;f<o;f++)l[c++]=u.getComponent(d,f)}n.setAttribute(a,new St(l,o))}if(t){let a=new Uint32Array(s),o=0,l=0;for(let c of r){for(let h=0;h<c.index.count;h++)a[o++]=c.index.getX(h)+l;l+=c.attributes.position.count}n.setIndex(new St(a,1))}return n.computeBoundingSphere(),n.computeBoundingBox(),n}function r0(r){let e=new Map,t=new Map,n=r.clone();return a0(r,n,function(i,s){e.set(s,i),t.set(i,s)}),n.traverse(function(i){if(!i.isSkinnedMesh)return;let s=i,a=e.get(i),o=a.skeleton.bones;s.skeleton=a.skeleton.clone(),s.bindMatrix.copy(a.bindMatrix),s.skeleton.bones=o.map(function(l){return t.get(l)}),s.bind(s.skeleton,s.bindMatrix)}),n}function a0(r,e,t){t(r,e);for(let n=0;n<r.children.length;n++)a0(r.children[n],e.children[n],t)}var o0=["Female_Adult_01","Female_Adult_02","Female_Adult_03","Female_Adult_04","Female_Adult_05","Female_Adult_07","Female_Adult_08","Female_Adult_09","Female_Adult_11","Female_Adult_12","Female_Adult_13","Female_Adult_14","Female_Adult_15"],l0=["Male_Adult_02","Male_Adult_03","Male_Adult_04","Male_Adult_05","Male_Adult_06","Male_Adult_07","Male_Adult_08","Male_Adult_09","Male_Adult_10","Male_Adult_11","Male_Adult_12","Male_Adult_13","Male_Adult_14","Male_Adult_16","Male_Adult_17","Male_Adult_20"],OM=new Set(["analyst","artist","copywriter","devops","fin-chart","fin-chief","fin-model","fin-news","gatekeeper","inventory","legal","manager","secretary","support","ux"]);function h0(r){let e=0,t=0,n={};for(let i of r)n[i.id]=OM.has(i.id)?{g:"f",name:o0[e++%o0.length]}:{g:"m",name:l0[t++%l0.length]};return n}async function c0(r){if(Gr)return Qa(r);let e=await fetch(r);if(!e.ok)throw new Error(r);return e.arrayBuffer()}var Pd={};function Ld(r){return Pd[r]||(Pd[r]=(async()=>{let e=gi+"models/people/clips_"+r,[t,n]=await Promise.all([c0(e+".json").then(o=>JSON.parse(new TextDecoder().decode(o))),c0(e+".bin")]),i=new Int16Array(n),s=t.fps,a={};for(let[o,l]of Object.entries(t.clips)){let c=new Float32Array(l.n);for(let u=0;u<l.n;u++)c[u]=Math.min(l.d,u/s);let h=l.tr.map(([u,d,f])=>{let m=u.endsWith(".position"),v=m?10:32767,g=new Float32Array(l.n*d);for(let p=0;p<g.length;p++)g[p]=i[f+p]/v;return m?new si(u,c,g):new Yn(u,c,g)});a[o]=new ls(o,l.d,h)}return a})()),Pd[r]}var u0=r=>Vr("people/"+r);var Id=(r,e=Math.random())=>r[Math.floor(e*r.length)%r.length],d0=[{k:"\u51CC\u6668",from:0,to:5},{k:"\u65E9\u6668",from:5,to:8},{k:"\u65E9\u4E0A",from:8,to:11},{k:"\u4E2D\u5348",from:11,to:13},{k:"\u4E0B\u5348",from:13,to:17},{k:"\u665A\u4E0A",from:17,to:24}];function x0(r){return(d0.find(e=>r>=e.from&&r<e.to)||d0[0]).k}function v0(r){return r>=3&&r<=5?"\u6625":r>=6&&r<=8?"\u590F":r>=9&&r<=11?"\u79CB":"\u51AC"}var f0={direct:["\u4ECA\u5929\u54EA\u4E00\u4EF6\u4E8B\u6700\u503C\u5F97\u884C\u4E3B\u89AA\u81EA\u770B\uFF1F\u5148\u6392\u51FA\u524D\u4E09\u540D\u3002","\u628A\u5404\u9928\u7684\u9032\u5EA6\u4E32\u8D77\u4F86\u770B\uFF0C\u5361\u5728\u54EA\u88E1\u5C31\u5148\u89E3\u54EA\u88E1\u3002","\u9019\u9031\u7684\u9328\u5951\u8981\u4E0D\u8981\u518D\u52A0\u4E00\u689D\u9A57\u6536\u6A19\u6E96\uFF1F","\u5148\u56DE\u8986 Quan \u7B49\u7684\u90A3\u4EF6\u4E8B\uFF0C\u5176\u4ED6\u7684\u5F80\u5F8C\u6392\u3002"],project:["\u7518\u7279\u5716\u4E0A\u6709\u5169\u689D\u7DDA\u649E\u5728\u4E00\u8D77\uFF0C\u8981\u627E\u9928\u4E3B\u5354\u8ABF\u3002","\u9019\u500B\u9700\u6C42\u5BEB\u5F97\u592A\u5927\uFF0C\u6211\u628A\u5B83\u5207\u6210\u4E09\u5F35\u5361\u3002","\u4E0B\u5348\u7684\u7AD9\u6703\u8981\u5148\u554F\u6E05\u695A\u8AB0\u88AB\u5361\u4F4F\u3002","\u4EA4\u671F\u5F80\u524D\u63A8\u4E00\u5929\uFF0C\u98A8\u96AA\u6211\u5148\u5BEB\u9032\u770B\u677F\u3002"],rnd:["\u9019\u500B\u51FD\u5F0F\u592A\u9577\u4E86\uFF0C\u62C6\u6210\u4E09\u6BB5\u6BD4\u8F03\u597D\u6E2C\u3002","\u6E2C\u8A66\u5168\u7DA0\u4E86\uFF0C\u518D\u8DD1\u4E00\u6B21\u6548\u80FD\u91CF\u6E2C\u3002","\u525B\u525B\u90A3\u500B bug \u53EA\u5728\u624B\u6A5F\u91CD\u73FE\uFF0C\u5148\u770B\u6E32\u67D3\u9806\u5E8F\u3002","\u628A\u91CD\u8907\u7684\u7A0B\u5F0F\u62BD\u6210\u5171\u7528\u5143\u4EF6\uFF0C\u4E0B\u6B21\u5C31\u4E0D\u7528\u518D\u5BEB\u3002"],quality:["\u622A\u5716\u8DDF\u898F\u683C\u4E26\u6392\u6BD4\u4E00\u6B21\uFF0C\u53F3\u4E0B\u89D2\u5DEE\u4E86 4 \u50CF\u7D20\u3002","\u9019\u6BB5\u6587\u6848\u7684\u6578\u5B57\u9084\u6C92\u5C0D\u8B49\uFF0C\u5148\u6A19\u300C\u5F85\u6838\u5C0D\u300D\u3002","\u56DE\u6B78\u6E2C\u8A66\u518D\u52A0\u4E00\u689D\uFF1A\u6DF1\u591C\u6A21\u5F0F\u7684\u5B57\u8981\u770B\u5F97\u6E05\u695A\u3002","\u9000\u4EF6\u7406\u7531\u8981\u5BEB\u5177\u9AD4\uFF0C\u5C0D\u65B9\u624D\u77E5\u9053\u600E\u9EBC\u6539\u3002"],design:["\u9019\u500B\u8272\u7968\u5728\u591C\u88E1\u6703\u592A\u6697\uFF0C\u8981\u63D0\u9AD8\u660E\u5EA6\u3002","\u7248\u9762\u7559\u767D\u4E0D\u5920\uFF0C\u8CC7\u8A0A\u64E0\u5728\u4E00\u8D77\u4E86\u3002","\u5148\u756B\u4E09\u500B\u65B9\u5411\u7684\u8349\u5716\uFF0C\u518D\u6311\u4E00\u500B\u6DF1\u5165\u3002","\u5B57\u7D1A\u5C64\u6B21\u53EA\u8981\u4E09\u968E\u5C31\u5920\uFF0C\u591A\u4E86\u53CD\u800C\u4E82\u3002"],intel:["\u9019\u4EFD\u5408\u7D04\u7B2C 7 \u689D\u7684\u8CAC\u4EFB\u6B78\u5C6C\u5BEB\u5F97\u6A21\u7CCA\u3002","\u8CC7\u6599\u4F86\u6E90\u8981\u9644\u9023\u7D50\uFF0C\u7D50\u8AD6\u624D\u7AD9\u5F97\u4F4F\u3002","\u628A\u7AF6\u54C1\u7684\u5B9A\u50F9\u6574\u7406\u6210\u4E00\u5F35\u8868\u6BD4\u8F03\u6E05\u695A\u3002","\u9019\u500B\u6578\u5B57\u770B\u8D77\u4F86\u592A\u6F02\u4EAE\uFF0C\u5148\u627E\u7B2C\u4E8C\u500B\u4F86\u6E90\u6838\u5C0D\u3002"],fin:["\u5148\u770B\u91CF\u80FD\uFF1A\u4ECA\u5929\u6210\u4EA4\u503C\u6BD4\u6628\u5929{v}\u3002","\u52A0\u6B0A{p}\uFF0C\u98A8\u96AA\u8868\u8981\u91CD\u7B97\u4E00\u904D\u505C\u640D\u8DDD\u96E2\u3002","{s}\u4ECA\u5929\u6700\u5F37\uFF0C\u67E5\u4E00\u4E0B\u662F\u4E0D\u662F\u6709\u6D88\u606F\u9762\u3002","\u53EA\u505A\u7814\u7A76\u6574\u7406\uFF0C\u4E0D\u7D66\u8CB7\u8CE3\u5EFA\u8B70\uFF0C\u9019\u689D\u7DDA\u4E0D\u80FD\u78B0\u3002","\u5916\u8CC7\u52D5\u5411\u548C\u6307\u6578\u65B9\u5411\u4E0D\u4E00\u81F4\uFF0C\u8A18\u4E0B\u4F86\u660E\u5929\u8FFD\u3002"]},p0={coffee:["\u624B\u6C96\u4E00\u676F\uFF0C\u9806\u4FBF\u8B93\u8166\u888B\u653E\u7A7A\u4E09\u5206\u9418\u3002","\u53BB\u5012\u676F\u8336\uFF0C\u56DE\u4F86\u518D\u770B\u4E00\u6B21\u3002","\u5496\u5561\u56E0\u88DC\u7D66\u4E2D\u3002"],stretch:["\u5750\u592A\u4E45\u4E86\uFF0C\u8D77\u4F86\u4F38\u5C55\u4E00\u4E0B\u80A9\u9838\u3002","\u7AD9\u8D77\u4F86\u8D70\u5169\u6B65\uFF0C\u60F3\u6CD5\u6703\u6BD4\u8F03\u6E05\u695A\u3002"],read:["\u53BB\u66F8\u6AC3\u7FFB\u90A3\u672C\u53C3\u8003\u66F8\uFF0C\u525B\u597D\u7528\u5F97\u4E0A\u3002","\u627E\u4E00\u4E0B\u4E0A\u6B21\u7684\u7B46\u8A18\u653E\u5728\u54EA\u672C\u518A\u5B50\u88E1\u3002"],window:["\u770B\u4E00\u4E0B\u6D77\uFF0C\u4ECA\u5929\u7684\u9727\u6563\u5F97\u6BD4\u8F03\u65E9\u3002","\u7A97\u5916\u7684\u6F02\u5CF6\u53C8\u79FB\u4E86\u4E00\u9EDE\uFF0C\u8A18\u9032\u822A\u6D77\u65E5\u8A8C\u3002"],chat:["\u9019\u4EF6\u4E8B\u7576\u9762\u8B1B\u6BD4\u8F03\u5FEB\u3002","\u53BB\u554F\u4E00\u4E0B\u9928\u4E3B\u7684\u610F\u898B\u3002"]},m0={gym:["\u8DD1\u5B8C\u4E94\u516C\u91CC\uFF0C\u8166\u888B\u6E05\u9192\u591A\u4E86\u3002","\u4ECA\u5929\u7DF4\u817F\uFF0C\u660E\u5929\u5927\u6982\u6703\u9435\u817F\u3002","\u5728\u5065\u8EAB\u623F\u60F3\u5230\u4E00\u500B\u597D\u9EDE\u5B50\uFF0C\u5148\u8A18\u4E0B\u4F86\u3002"],pool:["\u6E38\u4E86\u5E7E\u8D9F\uFF0C\u6C34\u6EAB\u525B\u597D\u3002","\u5728\u6C60\u908A\u770B\u6D77\uFF0C\u4EC0\u9EBC\u90FD\u4E0D\u60F3\u3002"],tea:["\u5728\u8336\u5BA4\u6CE1\u4E86\u4E00\u58FA\u9AD8\u5C71\u8336\uFF0C\u6162\u6162\u559D\u3002","\u8336\u5BA4\u5F88\u5B89\u975C\uFF0C\u9069\u5408\u60F3\u4E8B\u60C5\u3002"],living:["\u5927\u5BB6\u4E00\u8D77\u5403\u98EF\uFF0C\u804A\u4E86\u4E0D\u5C11\u5DE5\u4F5C\u4EE5\u5916\u7684\u4E8B\u3002","\u5728\u5BA2\u5EF3\u5750\u4E00\u4E0B\uFF0C\u7B49\u7B49\u518D\u56DE\u53BB\u3002","\u9910\u5EF3\u4ECA\u5929\u7684\u83DC\u5F88\u5408\u80C3\u53E3\u3002"],guest:["\u4ECA\u5929\u5148\u5728\u5BA2\u623F\u4F11\u606F\uFF0C\u660E\u5929\u65E9\u9EDE\u8D77\u4F86\u3002","\u7761\u524D\u628A\u660E\u5929\u7684\u4E09\u4EF6\u4E8B\u5BEB\u5728\u7D19\u4E0A\u3002"],home:["\u4E0B\u73ED\u56DE\u5BB6\u4E86\u3002","\u4ECA\u5929\u5C31\u5230\u9019\u88E1\uFF0C\u660E\u5929\u7E7C\u7E8C\u3002"]},Zr=[["\u75B2\u618A","\u{1F62A}"],["\u5E73\u975C","\u{1F642}"],["\u5C08\u6CE8","\u{1F9D0}"],["\u958B\u5FC3","\u{1F604}"],["\u7126\u616E","\u{1F623}"],["\u8208\u596E","\u{1F929}"]];function UM(r){let e=window.TRADING_ROOM;if(!e)return r.replace(/\{.\}/g,"\u6709\u8B8A\u5316");let t=e.taiex.pct,n=e.turnover&&e.turnover.value&&e.turnover.prev?e.turnover.value>e.turnover.prev?"\u653E\u5927":"\u7E2E\u5C0F":e.taiex.value>e.taiex.prevValue?"\u653E\u5927":"\u7E2E\u5C0F",i=(e.sectors||[]).slice().sort((s,a)=>a.pct-s.pct)[0];return r.replace("{p}",(t>0?"\u6F32 ":"\u8DCC ")+Math.abs(t).toFixed(2)+"%").replace("{v}",n).replace("{s}",i?i.name:"\u67D0\u500B\u985E\u80A1")}var Cc=class{constructor(e){this.p=e;let t=[...e.r.id].reduce((n,i)=>n*31+i.charCodeAt(0)>>>0,7);this.trait={social:.3+t%7/10,stamina:.4+(t>>3)%6/10,curious:.3+(t>>6)%7/10},this.need={energy:.6+Math.random()*.4,focus:.5+Math.random()*.5,social:Math.random(),hunger:Math.random()*.4},this.thought="",this.doing="\u4E0A\u5DE5",this.t=4+Math.random()*20}get mood(){let e=this.need,t=e.energy*.4+e.focus*.3+(1-e.hunger)*.2+(1-Math.abs(e.social-.5))*.1;return e.energy<.25?Zr[0]:e.hunger>.8?Zr[4]:t>.78?this.p.r.dept==="fin"&&window.TRADING_ROOM&&Math.abs(window.TRADING_ROOM.taiex.pct)>2?Zr[5]:Zr[3]:t>.6?Zr[2]:Zr[1]}tick(e,t,n){let i=this.need,s=e/60;t==="work"?(i.focus-=s*.25/this.trait.stamina,i.energy-=s*.08,i.social+=s*.12*this.trait.social):(i.focus=Math.min(1,i.focus+s*.4),i.energy=Math.min(1,i.energy+s*(t==="guest"||t==="home"?.6:.1)),i.social=Math.max(0,i.social-s*.3)),i.hunger=Math.min(1,i.hunger+s*.06),t==="living"&&(i.hunger=Math.max(0,i.hunger-s*.8));for(let a in i)i[a]=Math.max(0,Math.min(1,i[a]));return this.t-=e,this.t<=0}decide(){let e=this.need,t=Math.random();return this.t=18+Math.random()*30,e.focus<.3?(e.focus=Math.min(1,e.focus+.5),t<.5?"coffee":t<.8?"stretch":"window"):e.social>.75?(e.social=.2,"chat"):t<.12*this.trait.curious?"read":t<.2?"stretch":"work"}workThought(){let e=Id(f0[this.p.r.dept]||f0.direct);return this.p.r.dept==="fin"?UM(e):e}breakThought(e){return Id(p0[e]||p0.stretch)}placeThought(e){return Id(m0[e]||m0.living)}},y0=r=>"wm-diary-"+r,oo=null,g0="";function Jr(r){if(g0===r&&oo)return oo;g0=r;try{oo=JSON.parse(localStorage.getItem(y0(r))||"{}")}catch{oo={}}return oo}var b0=null;function _0(r,e,t){let n=Jr(r);(n[e]=n[e]||[]).push(t),n[e].length>60&&n[e].shift(),clearTimeout(b0),b0=setTimeout(()=>{try{localStorage.setItem(y0(r),JSON.stringify(n))}catch{}},800)}var _s={direct:{n:"\u884C\u4E3B\u967D\u53F0",c:"#c7a0e8",hall:"study"},project:{n:"\u5F15\u822A\u5BA4",c:"#7cc4f0",hall:"pilot"},rnd:{n:"\u58A8\u5DE5\u623F",c:"#e08a4a",hall:"forge"},quality:{n:"\u9A57\u5716\u6AAF",c:"#d0505a",hall:"audit"},design:{n:"\u7E6A\u7C64\u623F",c:"#3fb58a",hall:"atelier"},intel:{n:"\u5951\u6AAF",c:"#b9bec6",hall:"contract"},fin:{n:"\u6F02\u50F9\u5EF3",c:"#36a3ad",hall:"drift"}},$r={},co={};function vt(r,e,t,n){$r[r]=new A(e,t,n),co[r]=co[r]||new Set}function $t(r,e){co[r].add(e),co[e].add(r)}function Qr(...r){for(let e=1;e<r.length;e++)$t(r[e-1],r[e])}function E0(r){let e=Le.l3,t=Le.l2;[-122,-100,-84,-66,-48,-26,0,22,44,66,90,106,128].forEach(s=>vt("p"+s,s,e,-20)),Qr(...[-122,-100,-84,-66,-48,-26,0,22,44,66,90,106,128].map(s=>"p"+s)),vt("b-66",-66,e,-46),$t("b-66","p-66"),vt("b-100",-100,e,-46),$t("b-100","p-100"),Qr("b-100","b-66"),vt("stairTop",0,e,-15),vt("stairBot",0,t,1),$t("p0","stairTop"),$t("stairTop","stairBot"),vt("court",0,t,16),vt("gate",0,t,40),vt("w1",-20,t,34),vt("w2",-48,t,64),vt("e1",26,t,18),vt("bridge",31,t,6),vt("e2",70,t,20),vt("gymDoor",102,t,12),vt("poolDeck",104,t,30),Qr("stairBot","court","gate"),Qr("court","w1","w2"),Qr("court","e1","e2","gymDoor"),$t("e2","poolDeck"),$t("gymDoor","poolDeck"),$t("e1","bridge");let n=(s,a)=>{let o=s.p,l=(o.d||10)/2+2.2,c="door:"+s.id,h="in:"+s.id;vt(c,o.x,o.floorY,o.z+l),vt(h,o.x,o.floorY,o.z+l-3.5),$t(c,a),$t(c,h)},i=Object.fromEntries(r.map(s=>[s.id,s]));n(i.study,"p0"),n(i.living,"p44"),n(i.atelier,"b-100"),n(i.forge,"b-66"),n(i.pilot,"p-84"),n(i.guest,"p106"),n(i.contract,"w1"),n(i.audit,"w2"),$r["door:study"].set(-4,i.study.p.floorY,-44),$r["in:study"].set(-4,i.study.p.floorY,-50),$r["door:living"].set(34,i.living.p.floorY,-44),$r["in:living"].set(34,i.living.p.floorY,-50),vt("door:drift",-118,i.drift.p.floorY,-44),vt("in:drift",-118,i.drift.p.floorY,-52),Qr("p-122","door:drift","in:drift"),vt("door:tea",46,i.tea.p.floorY,6),$t("bridge","door:tea"),vt("in:tea",46,i.tea.p.floorY,6.01),$t("door:tea","in:tea"),vt("door:gym",102,i.gym.p.floorY,9),$t("gymDoor","door:gym"),vt("in:gym",102,i.gym.p.floorY,4),$t("door:gym","in:gym"),vt("door:pool",106,t+.2,32),$t("poolDeck","door:pool"),vt("in:pool",106,t+.2,31.5),$t("door:pool","in:pool"),vt("onsen",128,e+.9,-36),$t("p128","onsen")}function T0(r){for(let e of r.nav)vt("in:"+e.id,e.x,e.y,e.z);r.floors.forEach((e,t)=>{vt("core:"+t,0,e,9),t&&$t("core:"+t,"core:"+(t-1))});for(let e of r.nav)$t("in:"+e.id,"core:"+e.fi);for(let e=0;e<r.nav.length;e++)for(let t=e+1;t<r.nav.length;t++)r.nav[e].fi===r.nav[t].fi&&$t("in:"+r.nav[e].id,"in:"+r.nav[t].id)}function kM(r,e){if(r===e)return[e];let t={[r]:null},n=[r];for(;n.length;){let s=n.shift();if(s===e)break;for(let a of co[s]||[])a in t||(t[a]=s,n.push(a))}if(!(e in t))return[e];let i=[];for(let s=e;s;s=t[s])i.unshift(s);return i}function FM(r){let e=2166136261;for(let t of r)e^=t.codePointAt(0),e=Math.imul(e,16777619);return(e>>>0)/4294967296}var Dd=x0;function BM(r,e,t){let n=FM(r+t+e);switch(e){case"\u65E9\u4E0A":case"\u4E0B\u5348":return n<.92?"work":n<.96?"tea":"living";case"\u4E2D\u5348":return n<.55?"living":n<.68?"tea":n<.78?"pool":"work";case"\u65E9\u6668":return n<.28?"gym":n<.42?"pool":n<.5?"tea":n<.7?"living":"work";case"\u665A\u4E0A":return n<.3?"work":n<.52?"living":n<.62?"tea":n<.74?"gym":n<.84?"pool":n<.9?"guest":"home";default:return n<.18?"work":n<.32?"guest":n<.38?"tea":"home"}}var M0=new Set(["study","atelier","forge","pilot","contract","audit","drift"]),yi={work:"\u5728\u5EA7\u4F4D\u4E0A\u505A\u4E8B",coffee:"\u53BB\u5012\u8336",stretch:"\u8D77\u4F86\u4F38\u5C55",read:"\u53BB\u7FFB\u66F8",window:"\u770B\u7A97\u5916",chat:"\u627E\u4EBA\u804A",walk:"\u8D70\u8DEF\u4E2D",run:"\u5728\u8DD1\u6B65\u6A5F\u4E0A\u8DD1\u6B65",swim:"\u5728\u6E38\u6CF3",soak:"\u5728\u6CE1\u6E6F",sleep:"\u5728\u7761\u89BA",idle:"\u4F11\u606F\u4E2D",sit:"\u5750\u8457\u4F11\u606F",talk:"\u804A\u5929\u4E2D"},lo={desk:["desk","deskThink","desk","deskLook"],sit:["sit","sitTalk","sit"],stand:["idle","breathe","look","idle"],gym:["stretch","breathe","stretch","idle"]},w0={coffee:"drink",stretch:"stretch",read:"look",window:"breathe",chat:"talk"},S0=1.25,Pc=class{constructor(e,t,n,i,s){this.scene=e,this.halls=Object.fromEntries(t.map(a=>[a.id,a])),this.roster=n,this.talk=i,this.layer=s,this.list=[],this.live={},this.usedRest={},this.ray=new Bi}async init(e){let t=h0(this.roster),[n,i]=await Promise.all([Ld("m"),Ld("f")]);this.clips={m:n,f:i};let s={};await Promise.all([...new Set(Object.values(t).map(o=>o.name))].map(async o=>{s[o]=await u0(o)}));let a={};for(let o of this.roster){let l=_s[o.dept]||_s.direct,c=this.halls[l.hall],h=t[o.id],u=s[h.name];if(!u)continue;let d=a[l.hall]=(a[l.hall]??-1)+1,f=c.seats[d%c.seats.length],m=r0(u.scene);m.scale.setScalar(.01),m.traverse(y=>{if(!y.isMesh)return;y.castShadow=!0,y.receiveShadow=!0,y.frustumCulled=!1;let w=y.material;w&&!w.userData.fixed&&(w.userData.fixed=1,w.map&&(w.map.anisotropy=4),w.envMapIntensity=.55,w.name==="head"&&(w.roughness=.5))});let v=new Ye;v.rotation.order="YXZ",v.add(m),v.userData.personId=o.id,this.scene.add(v);let g=new Bl(m),p=document.createElement("div");p.className="pl",p.style.setProperty("--c",l.c),p.innerHTML=`<b>${o.name}</b><i></i>`,this.layer.appendChild(p);let b=document.createElement("div");b.className="pb",this.layer.appendChild(b);let x={r:o,d:l,o:v,body:m,g:h.g,avatar:h.name,mixer:g,act:{},cur:null,seat:f,home:l.hall,path:[],target:null,wait:0,label:p,bub:b,bubT:0,at:null,speed:1.3,log:[],pose:"stand",loopK:"stand",loopI:0,loopT:0};x.mind=new Cc(x),this.play(x,"idle",0),g.setTime(Math.random()*3),this.list.push(x)}this.replan(e,!0)}action(e,t){if(!e.act[t]){let n=this.clips[e.g][t];if(!n)return null;e.act[t]=e.mixer.clipAction(n)}return e.act[t]}play(e,t,n=.35,i=1){let s=this.action(e,t);if(!s||(s.timeScale=i,e.cur===t))return;s.reset().fadeIn(n).play();let a=e.cur&&e.act[e.cur];a&&a.fadeOut(n),e.cur=t}loop(e,t,n=.6){e.loopK=t,e.loopI=Math.floor(Math.random()*3),e.loopT=4+Math.random()*8,this.play(e,lo[t][e.loopI%lo[t].length],n)}solids(){return this.scene.children.filter(e=>!e.userData.personId&&!e.isPoints&&e.visible)}surface(e,t,n,i=1.4){this.ray.set(new A(e,t+i,n),new A(0,-1,0)),this.ray.far=i+.4;let s=this.ray.intersectObjects(this.solids(),!0).find(a=>a.object.visible&&!(a.object.material&&a.object.material.transparent&&a.object.material.opacity<.5));return s?s.point.y-t:null}clear(e,t,n){for(let[i,s]of[[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]]){let a=this.surface(e+i,t,n+s,2.2);if(a===null||a>.12||a<-.3)return!1}return!0}taken(e,t){return this.list.some(n=>n!==t&&!n.away&&(n.target&&n.path.length===0?n.target:n.o.position).distanceTo(e)<.8)}open(e,t,n){let i=new A(t.x-e.x,0,t.z-e.z),s=i.length();if(s<.05)return!0;for(let a of[.35,.9])if(this.ray.set(new A(e.x,n+a,e.z),i.clone().normalize()),this.ray.far=s,this.ray.intersectObjects(this.solids(),!0).some(o=>o.object.visible&&!(o.object.material&&o.object.material.transparent)))return!1;return!0}spotFor(e,t){if(t==="work"){let o=e.seat;return{node:"in:"+e.home,pos:new A(o.x,o.y,o.z),r:o.r,act:o.act||(M0.has(e.home)?"desk":"stand"),seat:o,in:o.in||"side"}}if(t==="home")return null;let n=this.halls[t];if(!n||!n.rest)return null;let i=this.usedRest[t]=this.usedRest[t]||new Set,s=n.rest.findIndex((o,l)=>!i.has(l));if(s<0)return null;i.add(s),e.restKey=[t,s];let a=n.rest[s];return{node:"in:"+t,pos:new A(a.x,a.y,a.z),r:a.r,act:a.act||"stand",via:a.via,seat:a,in:a.in||"front"}}note(e,t,n="do"){let i=new Date(Date.now()+288e5),s=`${String(i.getUTCHours()).padStart(2,"0")}:${String(i.getUTCMinutes()).padStart(2,"0")}`;e.log.push({t:s,text:t,kind:n}),e.log.length>40&&e.log.shift(),this.env&&_0(this.env.date,e.r.id,{t:s,text:t,kind:n,mood:e.mind?e.mind.mood[0]:""})}think(e,t){e.mind.thought=t,this.note(e,t,"think"),this.say(e,t,!0)}placeName(e){if(e==="work")return null;let t=this.halls[e];return t?t.name:null}replan(e,t=!1){this.usedRest={},this.env=e,Jr(e.date);for(let n of this.list){let i=this.live[n.r.id],s=i&&i.status==="working"?"work":BM(n.r.id,e.period,e.date),a=this.spotFor(n,s);if(!a&&s!=="home"&&(a=this.spotFor(n,"work")),n.away=!a,n.o.visible=!!a,n.label.style.display=a?"":"none",!a){n.where!=="home"&&this.note(n,`${e.period}\uFF1A\u4E0B\u73ED\u56DE\u5BB6`),n.where="home",n.mind.doing="\u4E0B\u73ED\u56DE\u5BB6",this.unpose(n);continue}n.goal=a,n.where=s;{let o=s==="work"?this.halls[n.home]?this.halls[n.home].name:"\u81EA\u5DF1\u7684\u9928":this.placeName(s);o&&this.note(n,`${e.period}\uFF1A${s==="work"?"\u56DE\u5230"+o+"\u7684\u5EA7\u4F4D\u505A\u4E8B":"\u5230"+o}`)}s!=="work"&&s!=="home"&&(n.mind.thought=n.mind.placeThought(s)),n.trip=null,t||!n.at?(this.unpose(n),n.o.position.copy(a.pos),n.o.rotation.y=a.r,n.at=a.node,n.path=[],n.target=null,n.arriveAs=a,this.arrive(n,!0)):this.walkTo(n,a)}}approach(e){let t=e.act;if(t!=="sit"&&t!=="desk"&&t!=="sleep")return null;let n=Math.sin(e.r),i=Math.cos(e.r),s=e.pos;if(t==="sleep")return null;if(e.in==="front")return new A(s.x+n*.75,s.y,s.z+i*.75);for(let a of[1,-1]){let o=new A(s.x+i*.75*a-n*.1,s.y,s.z-n*.75*a-i*.1);if(this.clear(o.x,o.y,o.z))return o}return new A(s.x-n*.9,s.y,s.z-i*.9)}walkTo(e,t,n=!1){let i=e.o.position.clone();this.unpose(e);let s=e.leaveFrom;e.leaveFrom=null;let a=n?[]:kM(e.at,t.node);e.path=[],s&&e.path.push(s),e.path.push(...a.map(l=>$r[l].clone())),t.via&&e.path.push(new A(t.via[0],t.pos.y,t.via[1]));let o=this.approach(t);o&&e.path.push(o),e.path.push(t.pos.clone()),e.seatIn=!!o,e.finalR=t.r,n||(e.at=t.node),e.arriveAs=t,i.distanceTo(e.path[0])<.05&&e.path.shift(),e.target=e.path.shift(),this.play(e,"walk",.3,e.speed/S0),e.mind.doing=yi.walk}arrive(e,t=!1){let n=e.arriveAs||e.goal||{};e.arriveAs=null;let i=n.act||"stand";e.o.rotation.y=n.r??e.o.rotation.y;let s=e.o.position,a=s.y;if(e.baseY=a,e.lift=0,i==="sit"||i==="desk"){let o=n.seat||{};if(o.sh==null){let l=this.surface(s.x,a,s.z,.9);o.sh=l!==null&&l>.25&&l<.8?l:.45}e.lift=o.sh-(e.g==="f"?.475:.46),e.pose="sit",e.leaveFrom=this.approach(n),this.loop(e,i==="desk"&&e.where==="work"?"desk":"sit",t?0:.6)}else if(i==="sleep"){let o=this.surface(s.x-Math.sin(e.o.rotation.y)*.8,a,s.z-Math.cos(e.o.rotation.y)*.8,1.2);e.lift=(o!==null&&o>.2&&o<1?o:.6)+.1,e.pose="sleep",e.o.rotation.x=-Math.PI/2,this.play(e,"breathe",t?0:.5,.6)}else i==="swim"?(e.pose="swim",e.o.rotation.x=Math.PI/2-.15,e.swim={x0:s.x,dir:1},this.play(e,"walk",.5,.7)):i==="soak"?(e.pose="soak",e.lift=-.88,this.play(e,"sit",.5)):i==="run"?(e.pose="run",this.play(e,"run",.4,1)):(e.pose="stand",e.trip&&w0[e.trip.kind]?this.play(e,w0[e.trip.kind],.5):this.loop(e,n.gym?"gym":"stand",t?0:.6));e.liftT=t?1:0,e.mind.doing=e.trip?yi[e.trip.kind]:e.where==="work"?yi.work:yi[i]||yi.idle}unpose(e){e.baseY!=null&&(e.o.position.y=e.baseY,e.baseY=null),e.lift=0,e.o.rotation.x=0,e.pose="stand",e.swim=null}trip(e,t){let n=this.halls[e.home];if(!n||!n.p||!n.p.w)return!1;let i=n.p,s=e.seat,a=i.x,o=i.z,l=i.w/2-1.2,c=i.d/2-1,h=s.y,u=e.leaveFrom||new A(s.x,h,s.z),d=null;for(let f=0;f<24&&!d;f++){let m,v,g;if(n.id==="drift"){let b=Math.random()*Math.PI*2,x=7.6+Math.random()*1.2;m=a+Math.cos(b)*x,v=o+Math.sin(b)*x,g=Math.atan2(-Math.cos(b),-Math.sin(b))}else if(t==="window")m=a+(Math.random()-.5)*2*l,v=o+c-Math.random()*.8,g=0;else if(t==="read"||t==="coffee")m=a+(Math.random()-.5)*2*l,v=o-c+.6+Math.random()*1.2,g=Math.PI;else{let b=Math.random()*Math.PI*2,x=1.2+Math.random()*1.5;m=u.x+Math.cos(b)*x,v=u.z+Math.sin(b)*x,g=Math.random()*6}m=Math.max(a-l,Math.min(a+l,m)),v=Math.max(o-c,Math.min(o+c,v));let p=new A(m,h,v);!this.taken(p,e)&&this.clear(m,h,v)&&this.open(u,p,h)&&(d={pos:p,r:g})}return d?(e.trip={kind:t,t:t==="stretch"?7:8+Math.random()*8,back:{node:e.at,pos:new A(s.x,s.y,s.z),r:s.r,act:s.act||(M0.has(e.home)?"desk":"stand"),seat:s,in:s.in||"side"},phase:"go"},this.think(e,e.mind.breakThought(t)),this.walkTo(e,{node:e.at,pos:d.pos,r:d.r,act:"stand"},!0),!0):!1}errand(){let e=this.list.filter(h=>!h.away&&!h.target&&!h.talking&&!h.trip&&(h.pose==="sit"||h.pose==="stand"));if(e.length<2)return;let t=this.wantChat&&e.includes(this.wantChat)?this.wantChat:e[Math.floor(Math.random()*e.length)];this.wantChat=null;let n=(this.talk.talks||[]).filter(h=>h.a===t.r.id||h.b===t.r.id),i=n.length?n[Math.floor(Math.random()*n.length)]:null,s=i?i.a===t.r.id?i.b:i.a:null,a=this.list.find(h=>h.r.id===s&&!h.away&&!h.target&&!h.trip&&!h.talking)||e.find(h=>h!==t&&h.home===t.home);if(!a)return;let o=a.o.position,l=a.baseY??o.y,c=null;for(let h of[1.2,-1.2,1.9,-1.9,.6,-.6,2.6,-2.6,Math.PI]){let u=a.o.rotation.y+h,d=new A(o.x+Math.sin(u)*1.1,l,o.z+Math.cos(u)*1.1);if(!this.taken(d,t)&&this.clear(d.x,l,d.z)){c={node:a.at,pos:d,r:u+Math.PI,act:"stand"};break}}c&&(t.back=t.goal,t.visit={b:a,t:i},this.walkTo(t,c),t.mind.doing="\u53BB\u627E "+a.r.name)}converse(e,t,n){let i=n?n.lines.map(l=>({who:l[0]?n.a===e.r.id?t:e:n.a===e.r.id?e:t,text:l[1]})):[{who:e,text:"\u9019\u4EFD\u6211\u770B\u4E00\u4E0B\uFF0C\u7B49\u7B49\u56DE\u4F60\u3002"},{who:t,text:"\u597D\uFF0C\u6211\u5148\u8655\u7406\u624B\u4E0A\u9019\u4EF6\u3002"}];e.talking=t.talking=!0,this.note(e,`\u627E ${t.r.name} \u804A${n&&n.topic?"\u300C"+n.topic+"\u300D":"\u5DE5\u4F5C"}`),this.note(t,`${e.r.name} \u4F86\u627E\u6211\u804A${n&&n.topic?"\u300C"+n.topic+"\u300D":"\u5DE5\u4F5C"}`);let s=(l,c)=>{l.o.rotation.y=Math.atan2(c.o.position.x-l.o.position.x,c.o.position.z-l.o.position.z)};s(e,t),t.pose!=="sit"&&s(t,e),e.mind.doing=t.mind.doing=yi.talk;let a=0,o=()=>{if(a>=i.length){e.talking=t.talking=!1,this.play(e,"idle"),t.pose==="sit"?this.loop(t,t.where==="work"&&t.seat&&!t.trip?"desk":"sit"):this.play(t,"idle"),e.back&&this.walkTo(e,e.back),e.back=null,t.mind.doing=t.where==="work"?yi.work:yi.idle;return}let l=i[a++];this.say(l.who,l.text);let c=l.who===e?t:e;this.play(l.who,l.who.pose==="sit"?"sitTalk":Math.random()<.5?"talk":"talk2",.4),this.play(c,c.pose==="sit"?"sit":"idle",.4),setTimeout(o,Math.min(5200,1800+l.text.length*70))};o()}say(e,t,n=!1){e.bub.textContent=t,e.bub.classList.toggle("think",n),e.bubT=Math.min(6,2.4+t.length*.08),e.bub.classList.add("on")}live1(e,t){let n=e.mind;if(e.pose==="swim"&&e.swim){let i=e.swim.dir*t*.55;e.o.position.x+=i;let a=(e.swim.dir>0?Math.PI/2:-Math.PI/2)-e.o.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a)),e.o.rotation.y+=a*Math.min(1,t*2),Math.abs(e.o.position.x-e.swim.x0)>3&&(e.swim.dir*=-1)}if(e.trip){if(e.target)return;if(e.trip.t-=t,e.trip.t<=0){let i=e.trip.back;e.trip=null,this.walkTo(e,i,!0),e.at=i.node}return}if(n.tick(t,e.where,e.pose==="sit"))if(e.where==="work"){let i=n.decide();i==="work"?(this.think(e,n.workThought()),n.doing=yi.work):i==="chat"?this.wantChat=e:this.trip(e,i)||(this.think(e,n.workThought()),n.doing=yi.work)}else n.t=25+Math.random()*40,Math.random()<.6&&this.think(e,n.placeThought(e.where))}update(e,t,n,i,s){let a=new A;this.time=(this.time||0)+e;for(let o of this.list){if(o.away)continue;let l=o.o.position.distanceTo(t.position)>(s?90:170);if(o.o.visible=!l,l||o.mixer.update(e),o.baseY!=null&&o.liftT<1?(o.liftT=Math.min(1,o.liftT+e*1.8),o.o.position.y=o.baseY+o.lift*o.liftT):o.baseY!=null&&(o.o.position.y=o.baseY+o.lift),!o.target&&!o.talking&&!o.trip&&lo[o.loopK]&&(o.pose==="sit"||o.pose==="stand")&&(o.loopT-=e,o.loopT<=0&&(o.loopI++,o.loopT=5+Math.random()*9,this.play(o,lo[o.loopK][o.loopI%lo[o.loopK].length],.8))),!o.target&&!o.talking&&this.live1(o,e),o.target){let m=o.o.position,v=a.subVectors(o.target,m);v.y=0;let g=v.length(),p=!o.path.length,b=p&&o.seatIn,x=b?.6:o.path.length>6?o.speed*1.25:o.speed;if(g<.08)if(m.x=o.target.x,m.z=o.target.z,m.y=o.target.y,o.path.length)o.target=o.path.shift(),!o.path.length&&o.seatIn&&this.play(o,"walkSlow",.3,.8);else if(o.target=null,this.play(o,"idle"),o.visit){let{b:y,t:w}=o.visit;o.visit=null,this.converse(o,y,w)}else o.o.rotation.y=o.finalR??o.o.rotation.y,this.arrive(o);else{let y=Math.min(g,x*e);m.addScaledVector(v.normalize(),y),m.y+=(o.target.y-m.y)*Math.min(1,e*6),b||this.play(o,"walk",.3,x/S0);let S=(b?o.finalR:Math.atan2(v.x,v.z))-o.o.rotation.y;S=Math.atan2(Math.sin(S),Math.cos(S)),o.o.rotation.y+=S*Math.min(1,e*7)}}a.copy(o.o.position),a.y+=o.pose==="sleep"||o.pose==="swim"?.9:o.pose==="sit"||o.pose==="soak"?1.65:2.05;let c=a.distanceTo(t.position);a.project(t);let h=a.z<1&&Math.abs(a.x)<1.1&&Math.abs(a.y)<1.1&&c<(s?60:140),u=(a.x+1)/2*n,d=(1-a.y)/2*i;h?(o.label.style.display="",o.label.style.transform=`translate(${u}px,${d}px) translate(-50%,-100%) scale(${Math.max(.6,Math.min(1,40/c))})`):o.label.style.display="none",o.bubT>0&&(o.bubT-=e,(o.bubT<=0||!h)&&o.bub.classList.remove("on"),o.bub.style.transform=`translate(${u}px,${d-26}px) translate(-50%,-100%)`);let f=this.live[o.r.id]?.status||(o.target?"walking":"working");o.label.dataset.s=f}}pick(e){let t=e.intersectObjects(this.list.filter(i=>i.o.visible).map(i=>i.o),!0);if(!t.length)return null;let n=t[0].object;for(;n&&!n.userData.personId;)n=n.parent;return n?this.list.find(i=>i.o===n):null}};var ea={W:48,D:28,FH:5.6,Y0:.5,cols:[[-24,-8],[-8,12],[12,24]]},Wi=r=>ea.Y0+r*ea.FH,ho=new Jt({color:11125968,roughness:.04,metalness:.1,transparent:!0,opacity:.13,envMapIntensity:1.2,depthWrite:!1,side:wt}),Ys=new Xe({color:2895925,roughness:.45,metalness:.8}),A0=[[{id:"study",name:"\u884C\u4E3B\u967D\u53F0",sub:"\u4E00\u6A13\u5DE6",dept:"direct"},{id:"living",name:"\u63A5\u5F85\u5927\u5EF3",sub:"\u5BA2\u5EF3\u6C99\u767C\u5340"},{id:"tea",name:"\u8336\u6C34\u9593",sub:"\u5427\u6AAF"}],[{id:"pilot",name:"\u5F15\u822A\u5BA4",sub:"\u4E8C\u6A13\u5DE6",dept:"project"},{id:"atelier",name:"\u7E6A\u7C64\u623F",sub:"\u8A2D\u8A08",dept:"design"},{id:"contract",name:"\u5951\u6AAF",sub:"\u60C5\u5831",dept:"intel"}],[{id:"forge",name:"\u58A8\u5DE5\u623F",sub:"\u4E09\u6A13\u5DE6",dept:"rnd"},{id:"audit",name:"\u9A57\u5716\u6AAF",sub:"\u54C1\u8CEA",dept:"quality"},{id:"meet",name:"\u6703\u8B70\u5BA4",sub:"\u4E09\u6A13\u53F3"}],[{id:"guest",name:"\u5BA2\u623F",sub:"\u56DB\u6A13\u5DE6"},{id:"drift",name:"\u6F02\u50F9\u5EF3",sub:"\u64CD\u76E4\u7814\u7A76\u5BA4",dept:"fin",open:"trading"},{id:"gym",name:"\u5065\u8EAB\u623F",sub:"\u56DB\u6A13\u53F3"}]];async function R0(r){let e=new Ye;r.add(e);let t=[],{W:n,D:i,FH:s}=ea,a=A0.length,o=(R,F,Y,O,X={})=>Ct(e,R,{pos:[F,Y,O],...X}),l=(R,F,Y,O,X,ne)=>{let ve=z(F,.03,Y,new Xe({color:ne,roughness:1}),O,.02,X,R);ve.castShadow=!1,ve.receiveShadow=!0},c=(R,F,Y,O,X=48,ne=22)=>un.lights.push({parent:R,at:new A(F,Y,O),dist:ne,on:X*8}),h=new Te(eo(new Pr(700,48).rotateX(-Math.PI/2)),Z.grass);h.rotation.x=0,h.position.y=-.2,h.receiveShadow=!0,r.add(h),z(96,.2,76,Z.whiteMarble,0,-.1,4,e),z(n+4,.5,i+4,Z.granite,0,0,0,e);for(let[R,F]of[[-44,32],[44,32],[-44,-30],[44,-30],[-30,40],[30,40],[0,-38]])z(5,.6,2,Z.whiteMarble,R,.3,F,e),o("pachira_aquatica_01",R,.6,F,{height:3});for(let[R,F]of[[-60,24],[58,20],[-62,-22],[60,-26],[-52,46],[50,46]])o("island_tree_01",R,0,F,{height:10});for(let R of[-36,-20,20,36])o("street_lamp_02",R,.1,38,{height:4.2});for(let R of[-22,22])for(let F=0;F<4;F++)o("shrub_02",R+(F-1.5)*2.2,.1,30,{height:1.2});let u=[];for(let R=0;R<=a;R++)u[R]=ea.cols.map(([F,Y])=>{let O=R===a?Z.charred:R===0?Z.whiteMarble:Z.granite;return z(Y-F,.5,i,O,(F+Y)/2,Wi(R)-.25,0,e)});for(let R of[-1,1])z(n+1,.6,.4,Z.whiteMarble,0,Wi(a)+.3,R*(i/2+.1),e);for(let R of[-1,1])z(.4,.6,i+.8,Z.whiteMarble,R*(n/2+.1),Wi(a)+.3,0,e);let d=s-.5,f=16,m=[];for(let R=0;R<a;R++){let F=Wi(R),Y=F+d/2;{let O=z(n,d,.06,ho,0,Y,-i/2,e);O.castShadow=!1,O.renderOrder=3;for(let X=0;X<=f;X++)z(.12,d,.2,Ys,-n/2+n*X/f,Y,-i/2,e);z(n+.4,.14,.24,Ys,0,F+2.7,-i/2,e),z(n+.5,.5,.5,Z.whiteMarble,0,F+d+.25,-i/2-.05,e)}ea.cols.forEach(([O,X],ne)=>{let ve=new Ye;e.add(ve);let ge=X-O,Pe=(O+X)/2,ye=Math.round(ge/3),Ce=z(ge,d,.06,ho,Pe,Y,i/2,ve);Ce.castShadow=!1,Ce.renderOrder=3;for(let je=0;je<=ye;je++)z(.12,d,.2,Ys,O+ge*je/ye,Y,i/2,ve);z(ge,.14,.24,Ys,Pe,F+2.7,i/2,ve),m[R*3+ne]={m:ve,ox:0,oz:1},z(ge,.5,.5,Z.whiteMarble,Pe,F+d+.25,i/2+.05,e)});for(let O of[-1,1]){let X=z(.06,d,i,ho,O*n/2,Y,0,e);X.castShadow=!1,X.renderOrder=3;for(let ne=0;ne<=8;ne++)z(.2,d,.12,Ys,O*n/2,Y,-i/2+i*ne/8,e);z(.24,.14,i,Ys,O*n/2,F+2.7,0,e),z(.5,.5,i+.5,Z.whiteMarble,O*(n/2+.05),F+d+.25,0,e)}}{let R=document.createElement("canvas");R.width=1024,R.height=220;let F=R.getContext("2d");F.fillStyle="#15171b",F.fillRect(0,0,1024,220),F.fillStyle="#e2bf72",F.font='bold 110px "Noto Serif TC","Songti TC",serif',F.textAlign="center",F.textBaseline="middle",F.fillText("\u842C\u3000\u9328\u3000\u884C",512,118);let Y=new zt(R);Y.colorSpace=Je,Y.anisotropy=8,z(9,2.4,.5,Z.whiteMarble,0,1.2,i/2+12,e);let O=new Te(new Ot(8.4,1.8),new Xe({map:Y,emissiveMap:Y,emissive:16777215,emissiveIntensity:.2,roughness:.5}));O.position.set(0,1.25,i/2+12.27),O.userData.screen=1,e.add(O)}let v=z(3.4,a*s,3.4,ho,0,Wi(0)+a*s/2,i/2-1.9,e);v.castShadow=!1;for(let R of[-1,1])for(let F of[-1,1])z(.16,a*s,.16,Ys,R*1.7,Wi(0)+a*s/2,i/2-1.9+F*1.7,e);let g=z(2.4,2.6,2.4,Z.bronze,0,Wi(1)+1.3,i/2-1.9,e);g.userData.keep=1;let p=[];A0.forEach((R,F)=>R.forEach((Y,O)=>{let[X,ne]=ea.cols[O],ve=ne-X,ge=(X+ne)/2,Pe=Wi(F),ye=new Ye;ye.position.set(ge,Pe,0),e.add(ye);let Ce={group:ye,x:ge,z:0,w:ve,d:i,floorY:Pe,roof:null,ceil:u[F+1][O],sides:[m[F*3+O]]};p.push({h:Y,g:ye,p:Ce,cx:ge,y:Pe,w:ve,fi:F,ci:O})}));let b=R=>p.find(F=>F.h.id===R),x=4.4,y=(R,F,Y,O,X=4.2,ne=2.3)=>vi(R.g,F,1.3,-i/2+.2,0,Y,O,X,ne),w=(R,F,Y=-2)=>F.forEach(O=>Gi(R.g,O,5,Y,2.2));{let R=b("study"),F=R.g,Y=R.p;R.seats=await xs(F,Y,3,{cols:3,gapX:4.6,cz:-4,screen:"code",two:!0,w:2,props:["ceramic_vase_01","binder_notebook"]}),At(F,-4.2,0,-i/2+.4,0,{w:3,h:3.6,n:6}),At(F,0,0,-i/2+.4,0,{w:3,h:3.6,n:6}),At(F,4.2,0,-i/2+.4,0,{w:3,h:3.6,n:6}),Qn(F,0,4.2,-i/2+.25,0,"ink",5,1.4),vs(F,-4,0,6.5,0,3879984),Fn(F,6.2,0,11,3.6,Math.PI/2),o("marble_bust_01",R.cx+6.6,R.y,-9,{height:1.2}),l(F,12,8,0,-4,2892832),w(R,[-4.6,0,4.6],-4),c(F,0,4.5,-2)}{let R=b("living"),F=R.g,Y=R.cx,O=R.y;l(F,16,11,0,-3,4861990),l(F,11,7,0,-3,7033922),o("sofa_03",Y,O,-.2,{width:3.8,rotY:Math.PI}),o("sofa_03",Y,O,-7,{width:3.8,rotY:0}),o("sofa_03",Y-5.6,O,-3.6,{width:3.2,rotY:Math.PI/2}),o("sofa_03",Y+5.6,O,-3.6,{width:3.2,rotY:-Math.PI/2}),yc(F,0,0,-3.6,0,{w:3.4,d:1.5}),o("Chandelier_02",Y,O+4.8,-3.6,{height:2.2}),z(6,1.1,1.2,Z.marble,0,.55,-i/2+3,F),z(6.2,.08,1.4,Z.bronze,0,1.13,-i/2+3,F),o("classic_laptop",Y-1,O+1.2,-i/2+3,{width:.35}),o("tea_set_01",Y+1.6,O+1.2,-i/2+3,{width:.5}),vi(F,0,1.4,-i/2+.2,0,"lobby-wall",Tt.taiex,7,3.2);for(let X of[-1,1])o("pachira_aquatica_01",Y+X*8.4,O,-11,{height:2.4}),Fn(F,X*8.6,0,3,4,Math.PI/2),o("marble_bust_01",Y+X*8.5,O,9,{height:1.1});w(R,[-5,5],-2),c(F,0,4.5,-3,60,26)}{let R=b("tea"),F=R.g,Y=R.y,O=R.cx;Kr(F,0,0,-3,7,0,4),o("wine_barrel_01",O+4.8,Y,-12.6,{height:1.1}),o("tea_set_01",O-2.2,Y+1.1,-3,{width:.5}),o("brass_goblets",O+1.2,Y+1.1,-3,{width:.4});for(let X of[-3.6,0,3.6])At(F,X,0,-i/2+.4,0,{w:3.2,h:3,n:5,fill:0});for(let X=1;X<5;X++)for(let ne of[-3.6,0,3.6])o(X%2?"wine_bottles_01":"brass_goblets",O+ne-.4,Y+.1+X*.52,-i/2+.45,{width:X%2?.7:.4});o("round_wooden_table_01",O,Y,6,{width:1.5});for(let X of[-1,1])o("dining_chair_02",O+X*1.3,Y,6,{height:1,rotY:-X*Math.PI/2});o("pachira_aquatica_01",O-4.6,Y,11,{height:2.2}),w(R,[-2.4,0,2.4],-3),c(F,0,4.5,-2,36,16)}let S=async(R,F,Y,O)=>{let X=b(R),ne=X.g;return X.seats=await xs(ne,X.p,F,{cz:-3,...Y}),O(X,ne),l(ne,Math.min(X.w-2,14),12,0,-3,3095098),c(ne,0,4.5,-3),X};await S("atelier",6,{cols:3,gapX:6,gapZ:5.2,screen:"design",props:["ceramic_vase_01","stationery_supplies","postcard_set_01"]},(R,F)=>{y(R,0,"atelier-wall",Tt.design(9),5,2.4),At(F,-7.4,0,-i/2+.4,0,{w:3,h:3,n:5}),At(F,7.4,0,-i/2+.4,0,{w:3,h:3,n:5}),o("standing_chalkboard_01",R.cx-9,R.y,-9,{height:2,rotY:Math.PI/2}),o("standing_chalkboard_01",R.cx+9,R.y,-9,{height:2,rotY:-Math.PI/2}),Fn(F,-5,0,12,4.4),Fn(F,5,0,12,4.4),w(R,[-6,0,6])}),await S("audit",7,{cols:4,gapX:4.4,gapZ:5.2,screen:"audit",two:!1,w:1.7,props:["magnifying_glass_01","vintage_microscope","clipboard"]},(R,F)=>{y(R,-4.6,"audit-wall",Tt.audit,4.2,2.3),y(R,4.6,"audit-wall2",Tt.audit,4.2,2.3),At(F,-9,0,-i/2+.4,0,{w:2.2,h:3,n:5}),At(F,9,0,-i/2+.4,0,{w:2.2,h:3,n:5}),Fn(F,0,0,12,5),w(R,[-6,0,6])}),await S("contract",3,{cols:3,gapX:3.4,screen:"contract",two:!1,w:1.6,props:["binder_notebook","stationery_supplies","magnifying_glass_01"]},(R,F)=>{y(R,0,"contract-wall",Tt.contract,4.6,2.3),At(F,-4.4,0,-i/2+.4,0,{w:2.2,h:3,n:5}),At(F,4.4,0,-i/2+.4,0,{w:2.2,h:3,n:5}),o("chinese_cabinet",R.cx,R.y,8,{height:2.2,rotY:Math.PI}),w(R,[-3.4,0,3.4])}),await S("forge",4,{cols:2,gapX:5.4,gapZ:5,screen:"code",props:["office_notepads","binder_notebook"]},(R,F)=>{y(R,0,"forge-wall",Tt.code,5,2.4);for(let Y of[-6.4,6.4]){z(1.2,2.4,1,Z.blackMetal,Y,1.2,-i/2+1,F);for(let O=0;O<8;O++)z(1,.1,.02,Z.screenGlow,Y,.5+O*.28,-i/2+1.52,F)}vs(F,0,0,8,0,3879984),w(R,[-5.4,0,5.4])}),await S("pilot",4,{cols:2,gapX:5.4,gapZ:5,screen:"kanban",props:["clipboard","office_notepads"]},(R,F)=>{y(R,0,"pilot-wall",Tt.kanban,5.4,2.6),o("standing_chalkboard_01",R.cx-6.4,R.y,-9,{height:2}),o("standing_chalkboard_01",R.cx+6.4,R.y,-9,{height:2}),Kr(F,0,0,7.5,4.6,Math.PI,3),w(R,[-5.4,0,5.4])});{let R=b("drift"),F=R.g;R.seats=await xs(F,R.p,6,{cols:3,gapX:5.4,gapZ:5,cz:-1,screen:"taiex",two:!1,w:2});for(let Y=0;Y<3;Y++){let O=["taiex","sectors","breadth"][Y];vi(F,(Y-1)*5.8,1.1,-i/2+.2,0,"drift-wall-"+O,Tt[O],5.2,3)}Ac(F,0,0,-9.4),o("seadogs_compass",R.cx+8.6,R.y,10,{height:1.2}),o("bronze_shark_statue",R.cx-8.6,R.y,10,{width:1.5,rotY:.6}),Fn(F,0,0,12.4,6),l(F,15,12,0,-3,1845808),w(R,[-5.4,0,5.4],-2),c(F,0,4.6,-3,55,24)}{let R=b("meet"),F=R.g,Y=R.y,O=R.cx;ro(F,0,0,-3,0,{w:6.4,d:2});for(let X=0;X<4;X++)for(let ne of[-1,1])o("modern_arm_chair_01",O-2.4+X*1.6,Y,-3+ne*1.7,{height:.95,rotY:ne>0?Math.PI:0});vi(F,0,1.2,-i/2+.2,0,"meet-wall",Tt.kanban,5,2.6),w(R,[-2,2],-3),c(F,0,4.5,-3,36,16)}let T=[];{let R=b("guest"),F=R.g,Y=R.y,O=R.cx;[-5,0,5].forEach((X,ne)=>{xc(F,X,0,-i/2+2,0,{w:2,l:2.15,throwMat:[ce.throwA,ce.throwB,ce.throwC][ne]}),vc(F,X+1.75,0,-i/2+1.1,0),T.push({x:O+X,z:-i/2+2.9})});for(let X of[-2.5,2.5])z(.16,4.8,9,ho,X,2.4,-i/2+4.6,F);o("vintage_suitcase",O-6,Y,0,{width:.75,rotY:.3}),vs(F,0,0,6,0,3688016),w(R,[-5,0,5],-9),c(F,0,4.5,-8,30,16)}let N=[];{let R=b("gym"),F=R.g,Y=R.y,O=R.cx;for(let X=0;X<3;X++)_c(F,-3.6+X*2.2,0,-9,0,"tm"+X),N.push({x:O-3.6+X*2.2,z:-9.1});for(let X=0;X<2;X++)Mc(F,-3+X*2,0,-3.6,0);for(let X=0;X<2;X++)wc(F,1.6+X*1.3,0,-3.4,0);Sc(F,3.6,0,3,0),Ec(F,-3.6,0,11,Math.PI,{n:8});for(let X=0;X<4;X++)Tc(F,-3.4+X*1.1,0,5,0,[3890027,7027530,4873019,5917291][X]);vi(F,0,1.3,-i/2+.2,0,"gym-class",(X,ne,ve)=>{X.fillStyle="#0b0d10",X.fillRect(0,0,ne,ve),X.fillStyle="#e2bf72",X.font="bold 54px sans-serif",X.fillText("\u6668\u9593\u8AB2\u8868",40,90),X.font="36px sans-serif",X.fillStyle="#d9e4ec",["06:30 \u6668\u8DD1 5 \u516C\u91CC","07:00 \u6838\u5FC3 20 \u5206\u9418","12:10 \u5348\u9593\u98DB\u8F2A","18:30 \u91CD\u8A13\uFF1A\u6DF1\u8E72 5\xD75"].forEach((ge,Pe)=>X.fillText(ge,40,170+Pe*62))},4.4,2.4),c(F,0,4.5,0,36,16)}let _=9,M=(R,F={})=>({id:R.h.id,name:R.h.name,sub:R.h.sub,dept:R.h.dept,p:R.p,center:[R.cx,R.y+1,0],view:[R.cx+(R.cx>0?4:-4),R.y+9,24],seats:R.seats,open:R.h.open,...F}),k=[],P=b("living");[[P.cx,-.2,Math.PI],[P.cx,-7,0],[P.cx-5.6,-3.6,Math.PI/2],[P.cx+5.6,-3.6,-Math.PI/2]].forEach(([R,F,Y],O)=>{let X=[Math.sin(Y),Math.cos(Y)],ne=[Math.cos(Y),-Math.sin(Y)];for(let ve of O<2?[-1.2,0,1.2]:[-.9,.9])k.push({x:R+X[0]*.3+ne[0]*ve,y:P.y,z:F+X[1]*.3+ne[1]*ve,r:Y,act:"sit",in:"front"})});let W=b("tea"),L=[0,1,2,3].map(R=>({x:W.cx-2.7+R*1.8,y:W.y,z:-3+.6-.3,r:Math.PI,act:"sit",in:"front"})),B=b("guest"),H=T.map(R=>({x:R.x,y:B.y,z:R.z,r:0,act:"sleep",via:[R.x,_]})),j=b("gym"),Q=[...N.map(R=>({x:R.x,y:j.y+.26,z:R.z,r:Math.PI,act:"run",gym:1})),{x:j.cx-3.4,y:j.y,z:5.9,r:Math.PI,act:"stand",gym:1},{x:j.cx-2.3,y:j.y,z:5.9,r:Math.PI,act:"stand",gym:1}],q=["study","pilot","forge","audit","atelier","contract","drift","living","tea","gym","guest","meet"];for(let R of q){let F=b(R),Y=R==="living"?{rest:k}:R==="tea"?{rest:L}:R==="guest"?{rest:H}:R==="gym"?{rest:Q}:{};t.push(M(F,Y))}return t.nav=p.map(R=>({id:R.h.id,x:R.cx,y:R.y,z:_,fi:R.fi})),t.floors=Array.from({length:a},(R,F)=>Wi(F)),{root:e,halls:t}}var C0={working:"\u5DE5\u4F5C\u4E2D",waiting:"\u7B49\u5F85",done:"\u5B8C\u6210",error:"\u932F\u8AA4"},P0=[["energy","\u7CBE\u529B"],["focus","\u5C08\u6CE8"],["social","\u793E\u4EA4"],["hunger","\u98E2\u9913"]],zM="(max-width: 699px)",Cn=r=>String(r??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function Ks(r,e,t){let n=document.createElement(r);return e&&(n.className=e),t!=null&&(n.innerHTML=t),n}function Ut(r,e){let t=String(e??"");r.textContent!==t&&(r.textContent=t)}function Ms(r,e){r._html!==e&&(r._html=e,r.innerHTML=e)}var L0=r=>r.live&&(r.live.status==="waiting"||r.live.status==="error"),I0=r=>!!r.where;function D0(r,e){let t=e.avatar||(P=>`estate/p/${P}.jpg`),n=new Map(e.roster.map(P=>[P.id,P])),i={query:"",selected:null,sheetOpen:!1,diaryKey:""};r.classList.add("wm-ui"),r.innerHTML="";let s=Ks("header","wm-top wm-card");s.innerHTML=`
    <div class="wm-brand"><span class="wm-brand-mark">\u9328</span><span>\u842C\u9328\u884C</span></div>
    <label class="wm-search">
      <span class="wm-search-icon" aria-hidden="true">\u2315</span>
      <input type="search" placeholder="\u641C\u5C0B\u540D\u5B57\u6216\u8077\u4F4D" aria-label="\u641C\u5C0B\u540D\u5B57\u6216\u8077\u4F4D" autocomplete="off">
      <div class="wm-results" role="listbox" hidden></div>
    </label>
    <div class="wm-clockbox">
      <span class="wm-pill wm-period"></span>
      <span class="wm-pill wm-season"></span>
      <span class="wm-clock"></span>
      <span class="wm-live"><i></i>Live</span>
    </div>`;let a={input:s.querySelector("input"),results:s.querySelector(".wm-results"),period:s.querySelector(".wm-period"),season:s.querySelector(".wm-season"),clock:s.querySelector(".wm-clock")},o=Ks("section","wm-kpis"),l=[["present","\u5728\u5834\u4EBA\u6578","\u{1F465}"],["working","\u5DE5\u4F5C\u4E2D","\u{1F4BC}"],["resting","\u4F11\u606F\u4E2D","\u2615"],["attention","\u9700\u8981\u8655\u7406","\u26A0\uFE0F"]],c={};for(let[P,W,L]of l){let B=Ks("div",`wm-kpi wm-card wm-kpi-${P}`);B.innerHTML=`<span class="wm-kpi-icon" aria-hidden="true">${L}</span><div><div class="wm-kpi-label">${W}</div><div class="wm-kpi-val">0</div></div>`,c[P]=B.querySelector(".wm-kpi-val"),o.append(B)}let h=Ks("section","wm-bottom");h.innerHTML=`
    <button class="wm-sheet-handle wm-card" type="button" aria-expanded="false">
      <i class="wm-grip"></i><span class="wm-sheet-sum"></span>
    </button>
    <div class="wm-bottom-body">
      <div class="wm-depts wm-card">
        <div class="wm-section-title">\u90E8\u9580</div>
        <div class="wm-dept-grid"></div>
      </div>
      <div class="wm-attn wm-card">
        <div class="wm-section-title">\u9700\u8981\u8655\u7406</div>
        <ul class="wm-attn-list"></ul>
      </div>
    </div>`;let u=h.querySelector(".wm-sheet-handle"),d=h.querySelector(".wm-sheet-sum"),f=h.querySelector(".wm-dept-grid"),m=h.querySelector(".wm-attn-list"),v={};for(let[P,W]of Object.entries(e.depts)){let L=Ks("button","wm-dept");L.type="button",L.dataset.dept=P,L.style.setProperty("--dc",W.c),L.innerHTML=`<span class="wm-dot"></span><span class="wm-dept-name">${Cn(W.n)}</span><span class="wm-dept-nums"><b class="wm-dept-here">0</b>\uFF0F<span class="wm-dept-total">0</span></span><span class="wm-dept-work">\u5DE5\u4F5C\u4E2D 0</span>`,v[P]={here:L.querySelector(".wm-dept-here"),total:L.querySelector(".wm-dept-total"),work:L.querySelector(".wm-dept-work")},f.append(L)}let g=Ks("aside","wm-drawer wm-card");g.setAttribute("aria-hidden","true"),g.innerHTML=`
    <button class="wm-close" type="button" aria-label="\u95DC\u9589">\xD7</button>
    <div class="wm-dbar"></div>
    <div class="wm-dhead">
      <div class="wm-avatar wm-avatar-lg"></div>
      <div>
        <div class="wm-dname"></div>
        <div class="wm-dpost"></div>
        <div class="wm-ddept"><span class="wm-dot"></span><span></span></div>
      </div>
    </div>
    <div class="wm-dscroll">
      <div class="wm-field"><div class="wm-flabel">\u73FE\u5728\u5728\u505A\u4EC0\u9EBC</div><div class="wm-doing"></div><div class="wm-where"></div></div>
      <div class="wm-field wm-row2">
        <div><div class="wm-flabel">\u5FC3\u60C5</div><div class="wm-mood"></div></div>
        <div><div class="wm-flabel">\u72C0\u614B</div><div class="wm-status"></div></div>
      </div>
      <div class="wm-field"><div class="wm-flabel">\u9700\u6C42</div><div class="wm-needs"></div></div>
      <div class="wm-field"><div class="wm-flabel">\u8166\u4E2D\u60F3\u6CD5</div><div class="wm-thought"></div></div>
      <div class="wm-field"><div class="wm-flabel">\u4ECA\u65E5\u65E5\u8A18</div><ol class="wm-diary"></ol></div>
    </div>
    <button class="wm-seat" type="button">\u770B\u4ED6\u7684\u5EA7\u4F4D</button>`;let p={bar:g.querySelector(".wm-dbar"),avatar:g.querySelector(".wm-avatar"),name:g.querySelector(".wm-dname"),post:g.querySelector(".wm-dpost"),dept:g.querySelector(".wm-ddept"),doing:g.querySelector(".wm-doing"),where:g.querySelector(".wm-where"),mood:g.querySelector(".wm-mood"),status:g.querySelector(".wm-status"),needs:g.querySelector(".wm-needs"),thought:g.querySelector(".wm-thought"),diary:g.querySelector(".wm-diary")},b={};for(let[P,W]of P0){let L=Ks("div",`wm-need wm-need-${P}`);L.innerHTML=`<span>${W}</span><div class="wm-track"><i></i></div><b>0</b>`,b[P]={fill:L.querySelector("i"),num:L.querySelector("b")},p.needs.append(L)}r.append(s,o,h,g);function x(P){let W=n.get(P),L=t(P),B=Cn((W?.name||"?").slice(0,1)),H=L?`<img src="${Cn(L)}" alt="" loading="lazy" onerror="this.remove()">`:"";return`<span class="wm-initial">${B}</span>${H}`}function y(P){i.selected=P,i.diaryKey="",g.classList.toggle("is-open",!!P),g.setAttribute("aria-hidden",P?"false":"true"),r.classList.toggle("wm-has-drawer",!!P),P&&(Ms(p.avatar,x(P)),w(!1)),N()}function w(P){i.sheetOpen=P,h.classList.toggle("is-open",P),u.setAttribute("aria-expanded",String(P))}a.input.addEventListener("input",()=>{i.query=a.input.value.trim().toLowerCase(),T()}),a.input.addEventListener("keydown",P=>{if(P.key==="Escape")a.input.value="",i.query="",T();else if(P.key==="Enter"){let W=a.results.querySelector("[data-id]");W&&W.click()}}),a.input.addEventListener("focus",T),a.results.addEventListener("mousedown",P=>P.preventDefault()),a.results.addEventListener("click",P=>{let W=P.target.closest("[data-id]");W&&(y(W.dataset.id),a.input.blur(),a.results.hidden=!0)}),a.input.addEventListener("blur",()=>setTimeout(()=>a.results.hidden=!0,120)),f.addEventListener("click",P=>{let W=P.target.closest("[data-dept]");W&&e.onDept&&(e.onDept(W.dataset.dept),w(!1))}),m.addEventListener("click",P=>{let W=P.target.closest("[data-id]");W&&y(W.dataset.id)}),u.addEventListener("click",()=>w(!i.sheetOpen)),g.querySelector(".wm-close").addEventListener("click",()=>y(null)),g.querySelector(".wm-seat").addEventListener("click",()=>{i.selected&&e.onSelect&&e.onSelect(i.selected)});let S=P=>{P.key==="Escape"&&i.selected&&document.activeElement!==a.input&&y(null)};document.addEventListener("keydown",S);function T(){let P=i.query;if(!P){a.results.hidden=!0,Ms(a.results,"");return}let W=e.roster.filter(B=>`${B.name} ${B.post}`.toLowerCase().includes(P)).slice(0,8),L=W.length?W.map(B=>{let H=e.depts[B.dept];return`<button type="button" class="wm-result" data-id="${Cn(B.id)}" role="option">
              <span class="wm-avatar">${x(B.id)}</span>
              <span class="wm-result-text"><b>${Cn(B.name)}</b><small>${Cn(B.post)}</small></span>
              <span class="wm-dot" style="--dc:${Cn(H?.c||"#bbb")}"></span>
            </button>`}).join(""):'<div class="wm-empty">\u627E\u4E0D\u5230\u7B26\u5408\u7684\u4EBA</div>';Ms(a.results,L),a.results.hidden=document.activeElement!==a.input}function N(){var F;let P=e.people()||[],W=new Map(P.map(Y=>[Y.id,Y])),L=e.clock?e.clock():{};Ut(a.period,L.period||""),Ut(a.season,L.season||""),Ut(a.clock,L.text||""),a.period.hidden=!L.period,a.season.hidden=!L.season;let B=P.filter(I0),H=B.filter(Y=>Y.live?.status==="working").length,j=P.filter(L0),Q=Math.max(0,B.length-H-B.filter(L0).length);Ut(c.present,`${B.length}\uFF0F${e.roster.length}`),Ut(c.working,H),Ut(c.resting,Q),Ut(c.attention,j.length),o.querySelector(".wm-kpi-attention").classList.toggle("is-alert",j.length>0);let q={};for(let Y of e.roster){let O=q[F=Y.dept]||(q[F]={total:0,here:0,work:0});O.total++;let X=W.get(Y.id);X&&I0(X)&&O.here++,X&&X.live?.status==="working"&&O.work++}for(let[Y,O]of Object.entries(v)){let X=q[Y]||{total:0,here:0,work:0};Ut(O.here,X.here),Ut(O.total,X.total),Ut(O.work,`\u5DE5\u4F5C\u4E2D ${X.work}`)}let R=j.slice().sort((Y,O)=>(Y.live.status==="error"?0:1)-(O.live.status==="error"?0:1));Ms(m,R.length?R.slice(0,5).map(Y=>{let O=n.get(Y.id),X=Y.live.status;return`<li data-id="${Cn(Y.id)}" class="wm-attn-item is-${X}">
                <span class="wm-badge is-${X}">${C0[X]}</span>
                <span class="wm-attn-text"><b>${Cn(O?.name||Y.id)}</b><small>${Cn(Y.live.message||"")}</small></span>
              </li>`}).join("")+(R.length>5?`<li class="wm-more">\u9084\u6709 ${R.length-5} \u7B46</li>`:""):'<li class="wm-empty">\u76EE\u524D\u6C92\u6709\u8981\u8655\u7406\u7684\u4E8B \u2728</li>'),Ut(d,`\u90E8\u9580 \u25B4 \u3000\u5728\u5834 ${B.length} \xB7 \u5DE5\u4F5C\u4E2D ${H}`),u.classList.toggle("is-alert",j.length>0),i.selected&&_(W.get(i.selected)),i.query&&T()}function _(P){let W=n.get(i.selected)||{},L=e.depts[W.dept]||{n:"",c:"#bbb"};if(g.style.setProperty("--dc",L.c),Ut(p.name,W.name||i.selected),Ut(p.post,W.post||""),Ut(p.dept.lastElementChild,L.n),!P){Ut(p.doing,"\u4E0D\u5728\u5834"),Ut(p.where,""),Ut(p.mood,"\u2014"),Ms(p.status,""),Ut(p.thought,""),Ms(p.diary,"");return}Ut(p.doing,P.doing||"\u2014"),Ut(p.where,P.where?`\u{1F4CD} ${P.where}`:"\u4E0D\u5728\u5834");let[B,H]=P.mood||[];Ut(p.mood,`${H||""} ${B||"\u2014"}`.trim());let j=P.live?.status;Ms(p.status,j?`<span class="wm-badge is-${j}">${C0[j]||Cn(j)}</span>${P.live.message?`<small>${Cn(P.live.message)}</small>`:""}`:"\u2014");for(let[R]of P0){let F=Math.max(0,Math.min(1,Number(P.needs?.[R])||0)),Y=Math.round(F*100),O=`${Y}%`;b[R].fill.style.width!==O&&(b[R].fill.style.width=O),b[R].fill.classList.toggle("is-low",R==="hunger"?F>.75:F<.25),Ut(b[R].num,Y)}Ut(p.thought,P.thought?`\u{1F4AD} ${P.thought}`:"\uFF08\u653E\u7A7A\u4E2D\uFF09");let Q=P.diary||[],q=`${i.selected}:${Q.length}:${Q.at(-1)?.t??""}`;q!==i.diaryKey&&(i.diaryKey=q,Ms(p.diary,Q.length?Q.slice().reverse().map(R=>`<li class="wm-entry is-${Cn(R.kind||"note")}"><time>${Cn(R.t)}</time><p>${Cn(R.text)}</p></li>`).join(""):'<li class="wm-empty">\u4ECA\u5929\u9084\u6C92\u5BEB\u65E5\u8A18</li>'))}let M=window.matchMedia(zM),k=()=>w(!1);return M.addEventListener?.("change",k),N(),{update:N,select:y,destroy(){document.removeEventListener("keydown",S),M.removeEventListener?.("change",k),r.innerHTML="",r.classList.remove("wm-ui","wm-has-drawer")}}}var N0=[{k:"midnight",from:0,to:5,sky:"sky_midnight",sun:[.3,.6,-.5],sunC:9414364,sunI:.3,exp:1,bgI:.55,fog:1185830,fogD:.0011,hemi:.07,night:1},{k:"sunrise",from:5,to:7,sky:"sky_sunrise",sun:[.85,.16,.25],sunC:16756858,sunI:2.4,exp:.95,bgI:1,fog:14137510,fogD:9e-4,hemi:.18,night:.45},{k:"morning",from:7,to:11,sky:"sky_morning",sun:[.6,.55,.45],sunC:16773336,sunI:3,exp:1,bgI:1,fog:13293794,fogD:9e-4,hemi:.32,night:0},{k:"noon",from:11,to:13,sky:"sky_noon",sun:[.15,.95,.25],sunC:16775920,sunI:3.4,exp:.92,bgI:1,fog:13819366,fogD:8e-4,hemi:.38,night:0},{k:"afternoon",from:13,to:17,sky:"sky_afternoon",sun:[-.55,.5,.45],sunC:16769720,sunI:3.1,exp:.98,bgI:1,fog:13685970,fogD:9e-4,hemi:.3,night:0},{k:"dusk",from:17,to:19,sky:"sky_dusk",sun:[-.8,.14,.3],sunC:16751196,sunI:2.6,exp:.95,bgI:1,fog:12096895,fogD:7e-4,hemi:.16,night:.6},{k:"night",from:19,to:24,sky:"sky_night",sun:[-.4,.5,-.4],sunC:11122918,sunI:.45,exp:1,bgI:.7,fog:1581103,fogD:.001,hemi:.09,night:1}],fo=r=>N0.find(e=>r>=e.from&&r<e.to)||N0[0],O0=r=>{let e=fo(r).k;return e==="midnight"||e==="night"?"night":e==="sunrise"||e==="dusk"?"dusk":"day"},Nd={\u6625:{sunMul:16773362,sunK:.95,fogMul:16181486,leaf:13231016,leafB:15775944,grass:12573082,fall:"petal"},\u590F:{sunMul:16777215,sunK:1.12,fogMul:16777215,leaf:10470012,leafB:9285738,grass:10929278,fall:"firefly"},\u79CB:{sunMul:16770756,sunK:1,fogMul:15917772,leaf:14716990,leafB:12737068,grass:13153914,fall:"leaf"},\u51AC:{sunMul:14674175,sunK:.82,fogMul:15134198,leaf:9413522,leafB:14673642,grass:14278624,fall:"snow"}},uo=null;function HM(r,e){uo=[];let t=new Set;r.traverse(n=>{(n.material?Array.isArray(n.material)?n.material:[n.material]:[]).forEach(s=>{t.has(s)||!s.color||/leaves|shrub|niwaki_leaf|niwaki_foliage/i.test(s.name)&&(t.add(s),uo.push({m:s,base:s.color.clone(),alt:/shrub|foliage/i.test(s.name)}))})}),e.grass&&uo.push({m:e.grass,base:e.grass.color.clone(),grass:!0})}function U0(r,e,t){uo||HM(r,e);let n=Nd[t],i=new we;uo.forEach(s=>{i.set(s.grass?n.grass:s.alt?n.leaf:n.leafB),s.m.color.copy(s.base).multiply(i).multiplyScalar(s.grass?1.15:1.35)})}var Lc=class{constructor(e){this.n=900;let t=new ct;this.pos=new Float32Array(this.n*3),this.vel=new Float32Array(this.n*3),this.ph=new Float32Array(this.n);for(let n=0;n<this.n;n++)this.ph[n]=Math.random()*100,this.reset(n,!0);t.setAttribute("position",new St(this.pos,3)),this.mat=new Bs({size:.35,transparent:!0,depthWrite:!1,sizeAttenuation:!0,map:this.sprite()}),this.pts=new Cr(t,this.mat),this.pts.frustumCulled=!1,this.pts.raycast=()=>{},this.pts.userData.screen=1,e.add(this.pts),this.center=new A,this.kind=null}sprite(){let e=document.createElement("canvas");e.width=e.height=64;let t=e.getContext("2d"),n=t.createRadialGradient(32,32,0,32,32,32);return n.addColorStop(0,"rgba(255,255,255,1)"),n.addColorStop(.45,"rgba(255,255,255,.8)"),n.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=n,t.fillRect(0,0,64,64),new zt(e)}reset(e,t){this.pos[e*3]=(Math.random()-.5)*60*2,this.pos[e*3+1]=t?Math.random()*30:30,this.pos[e*3+2]=(Math.random()-.5)*60*2}set(e,t){this.kind=e,this.night=t;let n=e==="firefly"?t>.5:e!==null;this.pts.visible=n;let i={petal:[16762070,.32,.9],leaf:[14251822,.38,.95],snow:[16777215,.26,.85],firefly:[14221178,.3,1]}[e]||[16777215,.3,.8];this.mat.color.set(i[0]),this.mat.size=i[1],this.mat.opacity=i[2],this.mat.blending=e==="firefly"?Oi:ts,this.pts.geometry.setDrawRange(0,e==="firefly"?260:e==="snow"?this.n:520)}update(e,t,n){if(!this.pts.visible)return;this.pts.position.set(t.x,Math.max(0,t.y-6),t.z);let i=this.kind,s=this.pos;for(let a=0;a<this.n;a++){let o=a*3,l=this.ph[a];if(i==="firefly"){s[o]+=Math.sin(n*.7+l)*e*.8,s[o+1]=1.5+l%6+Math.sin(n*.9+l*2)*.8,s[o+2]+=Math.cos(n*.6+l)*e*.8;continue}let c=i==="snow"?1.1:i==="leaf"?1.6:.9,h=i==="snow"?.4:1.4;s[o]+=(Math.sin(n*.8+l)*h+.6)*e,s[o+1]-=c*e*(.7+l%1*.6),s[o+2]+=Math.cos(n*.6+l*1.3)*h*e,(s[o+1]<-2||Math.abs(s[o])>70||Math.abs(s[o+2])>70)&&this.reset(a,!1)}this.pts.geometry.attributes.position.needsUpdate=!0,i==="firefly"&&(this.mat.opacity=.7+Math.sin(n*3)*.3)}};function k0(r,e,t){let n=new Lr(r,3),i=n.attributes.position;for(let s=0;s<i.count;s++){let a=i.getX(s),o=i.getY(s),l=i.getZ(s),c=.75+ps(a*.9+t,l*.9+o*.7+t*3,4)*.55;i.setXYZ(s,a*c,o*e*c*(o<0?.55:1),l*c)}return n.computeVertexNormals(),n}var ta=null;function GM(){if(ta)return ta;let r=document.createElement("canvas");r.width=r.height=256;let e=r.getContext("2d"),t=7,n=()=>(t=t*16807%2147483647)/2147483647;for(let i=0;i<9;i++){let s=40+n()*176,a=50+n()*160;for(let o=0;o<46;o++){let l=n()*Math.PI*2,c=28+n()*34,h=22+n()*22,u=95+n()*25;e.strokeStyle=`hsl(${u},${18+n()*16}%,${h}%)`,e.lineWidth=1.4+n()*1.4,e.lineCap="round",e.beginPath(),e.moveTo(s,a),e.quadraticCurveTo(s+Math.cos(l)*c*.5,a+Math.sin(l)*c*.5-4,s+Math.cos(l)*c,a+Math.sin(l)*c),e.stroke()}}return ta=new zt(r),ta.colorSpace=Je,ta.anisotropy=4,ta}function F0(r,e,t,n,i,s,a){let o=a*7919+13,l=()=>(o=o*16807%2147483647)/2147483647,c=[];for(let h=0;h<s;h++){let u=l()*Math.PI*2,d=Math.acos(1-1.6*l()),f=Math.sin(d)*Math.cos(u),m=Math.cos(d),v=Math.sin(d)*Math.sin(u),g=(.55+l()*.45)*Math.min(n,1.3),p=new Ot(g,g*.8),b=new Me().lookAt(new A(0,0,0),new A(f,m*.6,v),new A(0,1,0));p.applyMatrix4(new Me().makeRotationZ(l()*Math.PI*2)),p.applyMatrix4(new Me().makeRotationX((l()-.5)*.9)),p.applyMatrix4(b),p.translate(r+f*n*.85,e+m*i*.9,t+v*n*.85);let x=p.attributes.normal;for(let y=0;y<x.count;y++)x.setXYZ(y,f,m+.35,v);c.push(p)}return Ka(c)}function Od(r){let e=(()=>{let f=r*9301+49297;return()=>(f=f*16807%2147483647)/2147483647})(),t=[],n=[],i=[],s=(e()-.5)*.7,a=5+e()*2.5,o=[];for(let f=0;f<=6;f++){let m=f/6;o.push(new A(Math.sin(m*2.4+r)*.9+s*m*3,m*a,Math.cos(m*1.7+r)*.5))}let l=new Pa(o);t.push(new Ua(l,16,.32,7,!1));let c=4+Math.floor(e()*3);for(let f=0;f<c;f++){let m=.35+f/c*.65,v=l.getPoint(m),g=e()*Math.PI*2,p=1.6+e()*2.2*(1-m*.5),b=v.clone().add(new A(Math.cos(g)*p,.4+e()*.6,Math.sin(g)*p));t.push(new Ua(new La(v,b),2,.14,5,!1));let x=1.3+e()*.9*(1.1-m*.4),y=k0(x*.82,.4,r*7+f);y.translate(b.x,b.y+.25,b.z),n.push(y),i.push(F0(b.x,b.y+.3,b.z,x,x*.42,Math.round(55*x),r*31+f))}let h=1.4+e()*.5,u=l.getPoint(1),d=k0(h*.82,.5,r*11);return d.translate(u.x,u.y+.3,u.z),n.push(d),i.push(F0(u.x,u.y+.35,u.z,h,h*.5,Math.round(60*h),r*53)),{trunk:Ka(t),foliage:Ka(n),leaves:Ka(i)}}function Ic(r,e,t=7){let n=new Xe({color:1845785,roughness:1,name:"niwaki_foliage"}),i=new Xe({map:GM(),alphaTest:.4,side:wt,roughness:.85,color:10135698,name:"niwaki_leaf"}),s=jt("rock_face",{size:.8,color:9074018}),a=[Od(1),Od(2),Od(3)];a.forEach((o,l)=>{let c=e.filter((g,p)=>p%a.length===l);if(!c.length)return;let h=new mn(o.trunk,s,c.length),u=new mn(o.foliage,n,c.length),d=new mn(o.leaves,i,c.length),f=new Me,m=new xt,v=new A;c.forEach(([g,p,b,x=1,y=0],w)=>{m.setFromAxisAngle(new A(0,1,0),y),v.setScalar(x*t/7),f.compose(new A(g,p,b),m,v),h.setMatrixAt(w,f),u.setMatrixAt(w,f),d.setMatrixAt(w,f)}),[h,u,d].forEach(g=>{g.castShadow=!0,g.receiveShadow=!0,g.computeBoundingSphere(),r.add(g)})})}var Ss=new URLSearchParams(location.search),B0=/^\d{1,2}$/.test(Ss.get("h")||"")?+Ss.get("h"):null,Zd=Ss.has("shot"),SE=(()=>{try{return localStorage.getItem("wm-quality")}catch{return null}})(),Mi=["low","mid","high"].includes(Ss.get("q"))?Ss.get("q"):"high",li={low:{pr:1,floor:.8,shadow:1024,soft:!1,bloom:!1,smaa:!1,gtao:!1,lights:2,trees:.6},mid:{pr:1.5,floor:1,shadow:2048,soft:!1,bloom:!0,smaa:!0,gtao:!1,lights:4,trees:1},high:{pr:2,floor:1.5,shadow:4096,soft:!0,bloom:!0,smaa:!0,gtao:!0,lights:6,trees:1}}[Mi],na=!Ss.has("island"),Wd=window.__ROSTER__||[],j0=window.__TALK__||{talks:[]},ht=r=>document.querySelector(r),ji=r=>{let e=ht("#load b");e&&(e.textContent=r)},Ht=new Sa({antialias:!1,powerPreference:"high-performance"}),kc=Math.min(devicePixelRatio,li.pr),z0=Math.min(kc,li.floor),ri=kc;Ht.setPixelRatio(ri);Ht.setSize(innerWidth,innerHeight);Ht.toneMapping=Ba;Ht.toneMappingExposure=.9;Ht.shadowMap.enabled=!0;Ht.shadowMap.type=li.soft?gu:zl;Ht.shadowMap.autoUpdate=!1;Ht.localClippingEnabled=!0;ht("#app").appendChild(Ht.domElement);Um(Ht.capabilities.getMaxAnisotropy());var rt=new bl,en=new Wt(38,innerWidth/innerHeight,.3,9e3);en.position.set(...na?innerWidth/innerHeight<1?[-100,48,152]:[-48,24,74]:[-125,115,185]);var Pt=new Zl(en,Ht.domElement);Pt.target.set(...na?innerWidth/innerHeight<1?[0,4,0]:[0,2,0]:[-5,14,-25]);Pt.enableDamping=!0;Pt.dampingFactor=.07;Pt.maxPolarAngle=Math.PI*.47;Pt.minDistance=1.5;Pt.maxDistance=900;Pt.screenSpacePanning=!1;var VM={spring:"\u6625",summer:"\u590F",autumn:"\u79CB",fall:"\u79CB",winter:"\u51AC",\u6625:"\u6625",\u590F:"\u590F",\u79CB:"\u79CB",\u51AC:"\u51AC"}[Ss.get("season")||""]||null;function q0(){let r=new Date(Date.now()+288e5);return{h:B0??r.getUTCHours(),m:B0===null?r.getUTCMinutes():0,date:r.toISOString().slice(0,10),season:VM||v0(r.getUTCMonth()+1)}}var mt={...q0()};mt.period=Dd(mt.h);var WM=O0,zn=new Or(16777215,3);zn.castShadow=!0;zn.shadow.mapSize.set(li.shadow,li.shadow);Object.assign(zn.shadow.camera,{left:-200,right:200,top:160,bottom:-160,near:10,far:900});zn.shadow.bias=-4e-4;zn.shadow.normalBias=.04;rt.add(zn,zn.target);var Y0=new Ul(12572415,3813926,.3);rt.add(Y0);var ws={sunDir:new A(.5,.6,.4).normalize(),waterRes:Mi==="high"?1024:512},XM=new Tr(Ht),Dc={};function jM(r){let e=gi+"hdri/"+r+".hdr",t=Dc[r]?null:Gr?Qa(e).then(n=>{let i=new Ga().parse(n),s=new fi(i.data,i.width,i.height,Mn,i.type);return s.colorSpace=Dt,s.minFilter=s.magFilter=Mt,s.generateMipmaps=!1,s.flipY=!0,s.needsUpdate=!0,s}):new Ga().loadAsync(e);return Dc[r]||(Dc[r]=t.then(n=>(n.mapping=va,{bg:n,env:XM.fromEquirectangular(n).texture}))),Dc[r]}var ai;async function mo(){let r=fo(mt.h),e=Nd[mt.season],t=await jM(r.sky);rt.background=t.bg,rt.environment=t.env,rt.backgroundIntensity=r.bgI,rt.fog=new gl(new we(r.fog).multiply(new we(e.fogMul)),r.fogD*(mt.season==="\u51AC"?1.5:mt.season==="\u6625"?1.2:1)),ws.sunDir.set(...r.sun).normalize(),mt.season==="\u51AC"&&(ws.sunDir.y*=.75,ws.sunDir.normalize()),mt.season==="\u590F"&&(ws.sunDir.y*=1.15,ws.sunDir.normalize()),zn.color.set(r.sunC).multiply(new we(e.sunMul)),zn.intensity=r.sunI*e.sunK,Y0.intensity=r.hemi,Ht.toneMappingExposure=r.exp,Z0&&U0(rt,Z,mt.season),go&&go.set(e.fall,r.night),ai&&ai.water.material.uniforms.sunDirection.value.copy(ws.sunDir),ai&&ai.clouds.forEach(n=>n.material.color.set(r.night>.9?7042960:r.night>.3?15979197:16052972)),un.glow.forEach(n=>{n.material.emissive&&(n.userData.own||(n.userData.screen=n.material===Z.screenGlow,n.material=n.material.clone(),n.userData.own=1),n.material.emissiveIntensity=n.userData.screen?1.2:.03+r.night*2.6)}),Xd=r.night,Oc=0,Z.glass.emissive.set(16756838),Z.glass.emissiveIntensity=r.night*.55,ht("#clock").innerHTML=K0()}var K0=()=>`<b>${String(mt.h).padStart(2,"0")}:${String(mt.m).padStart(2,"0")}</b>\u53F0\u7063\u6642\u9593\u30FB${mt.season}\u30FB${mt.period}`,Z0=!1,go=null,Xd=0,Oc=0,qM=Array.from({length:li.lights},()=>{let r=new Nr(16763274,0,20,2);return rt.add(r),r});function YM(r){if(Oc-=r,Oc>0||(Oc=.5,!un.lights.length))return;un.lights[0].world||un.lights.forEach(n=>{n.parent.updateMatrixWorld(!0),n.world=n.at.clone().applyMatrix4(n.parent.matrixWorld)});let e=Pt.target,t=Xd>0?un.lights.slice().sort((n,i)=>n.world.distanceToSquared(e)-i.world.distanceToSquared(e)):[];qM.forEach((n,i)=>{let s=t[i];s?(n.position.copy(s.world),n.distance=s.dist,n.intensity=s.on*Xd):n.intensity=0})}function KM(){let r=Pt.target;zn.target.position.copy(r),zn.position.copy(r).addScaledVector(ws.sunDir,400);let e=Math.min(200,Math.max(40,en.position.distanceTo(r)*.9));Object.assign(zn.shadow.camera,{left:-e,right:e,top:e,bottom:-e}),zn.shadow.camera.updateProjectionMatrix()}var Es=new $l(Ht,new Et(innerWidth*ri,innerHeight*ri,{type:Rt,samples:Mi==="high"?4:Mi==="mid"?2:0}));Es.addPass(new ec(rt,en));var qi=null;li.gtao&&(qi=new Br(rt,en,innerWidth,innerHeight),qi.output=Br.OUTPUT.Default,qi.blendIntensity=.85,Es.addPass(qi));var Fc=new zr(new oe(innerWidth/2,innerHeight/2),.35,.6,.9);Fc.enabled=li.bloom;Es.addPass(Fc);Es.addPass(new ic);var J0=new rc(innerWidth*Ht.getPixelRatio(),innerHeight*Ht.getPixelRatio());J0.enabled=li.smaa;Es.addPass(J0);var tn,xn=[],wi=null,Bc=null;async function ZM(){if(ji("\u6E96\u5099\u6750\u8CEA"),km(),n0(),await mo(),na){ji("\u84CB\u5927\u6A13");let e=await R0(rt);xn=e.halls,xn.nav=e.halls.nav,xn.floors=e.halls.floors,await mo()}else{ji("\u84CB\u5CF6"),ai=Gm(rt,ws),await mo(),ji("\u84CB\u5EFA\u7BC9"),xn=(await Qm(rt)).halls;let t=xn.map(h=>h.p).filter(h=>h&&h.w).map(h=>[h.x-h.w/2-5,h.z-h.d/2-5,h.x+h.w/2+5,h.z+h.d/2+5]);t.push([-112,21,-78,39],[-112,-55,-88,-25],[58,-51,92,-29],[-129,-1,-111,21]),t.push([-12,-16,12,44],[-26,10,26,40],[30,-6,62,18],[82,26,134,50],[116,-46,140,-24]);let n=(h,u)=>ai.road.some(([d,f,m,v])=>{let g=Math.hypot(m-d,v-f),p=Math.max(0,Math.min(1,((h-d)*(m-d)+(u-f)*(v-f))/(g*g)));return Math.hypot(h-(d+p*(m-d)),u-(f+p*(v-f)))<7}),i=(h,u)=>t.some(([d,f,m,v])=>h>d&&h<m&&u>f&&u<v)||n(h,u)||!ln(h,u,bi)||ln(h,u,zi)&&u>-24&&u<-14||Math.abs(u+20)<4&&ln(h,u,zi),s=(h,u,d)=>ln(h,u,d)&&(!ln(h+9,u,d)||!ln(h-9,u,d)||!ln(h,u+9,d)||!ln(h,u-9,d));ji("\u7A2E\u6A39");let a=Wr(Math.round((Mi==="high"?110:80)*li.trees),[-190,-130,185,95],(h,u)=>i(h,u)||ln(h,u,qs)&&!s(h,u,qs)&&Math.random()<.55,7,7),o=Wr(34,[-190,-130,185,95],(h,u)=>i(h,u)||ln(h,u,zi),13,12),l=Wr(Math.round(420*li.trees),[-190,-130,185,95],i,23,2.6),c=[];bi.forEach(([h,u],d)=>{let[f,m]=bi[(d+1)%bi.length];for(let v=0;v<1;v+=.12)c.push([h+(f-h)*v,-1,u+(m-u)*v,1+Math.random(),Math.random()*6])}),await Promise.all([ms(rt,"island_tree_01",o.slice(0,10),{height:11}),ms(rt,"island_tree_02",o.slice(10,Mi==="high"?26:18),{height:9}),ms(rt,"shrub_02",l.filter((h,u)=>u%3===0),{height:1.4,shadow:!1}),ms(rt,"shrub_04",l.filter((h,u)=>u%3===1),{height:1,shadow:!1}),ms(rt,"rock_moss_set_01",l.filter((h,u)=>u%3===2).slice(0,30),{height:1.2}),ms(rt,"boulder_01",c,{height:9}),ms(rt,"boulder_01",[[-100,Le.l2,28,.25],[-90,Le.l2,33,.18],[-104,Le.l2,-44,.22],[72,Le.l2,-38,.25],[80,Le.l2,-44,.16],[-122,Le.l2,12,.2]],{height:9})]),Ic(rt,a,8),Ic(rt,Wr(60,[-150,-100,150,60],(h,u)=>i(h,u)||!(ln(h,u,qs)&&!ln(h,u,zi)),41,6),5.5),Ic(rt,Wr(45,[-140,-102,150,-14],(h,u)=>i(h,u)||!ln(h,u,zi),59,5),5),ji("\u9EDE\u71C8\u7C60"),await $m(rt,[[-150,Le.l1,100],[-130,Le.l1,98],[-110,Le.l1,95],[-88,Le.l1+3,84],[-74,Le.l2,66],[-50,Le.l2,46],[-26,Le.l2,44],[8,Le.l2,44],[-8,Le.l2,44],[24,Le.l2,44],[-8,Le.l3,-17],[8,Le.l3,-17],[40,Le.l2,18],[60,Le.l2,18]]);for(let[h,u]of[[-60,-18],[-30,-18],[30,-18],[60,-18],[90,-18],[120,-18]])Ct(rt,"street_lamp_02",{pos:[h,Le.l3,u],height:4.2})}ji("\u64FA\u5BB6\u5177"),await Bm(rt),i0(rt);let r=[...un.glow];if(rt.traverse(e=>{e.userData.keep&&r.push(e)}),xn.forEach(e=>{let t=e.p||{};r.push(t.roof,t.ceil,e.skin,e.extraRoof&&e.extraRoof.group,e.extraRoof&&e.extraRoof.roof,e.extraRoof&&e.extraRoof.ceil),(t.sides||[]).forEach(n=>r.push(n.m,n.trim)),(e.extraRoof&&e.extraRoof.sides||[]).forEach(n=>r.push(n.m,n.trim))}),s0(rt,r.filter(Boolean)),zm(rt),!Ss.has("rawwater")&&ai){let e=new Set;$a.forEach(l=>l.ims.forEach(c=>e.add(c))),rt.traverse(l=>{(l.name==="books"||l.userData.screen)&&e.add(l)});let t=ai.water,n=t.onBeforeRender,i=Mi==="high"?1:Mi==="mid"?2:4,s=0,a=new A,o=new xt;t.onBeforeRender=function(...l){let c=l[2];if(c&&a.distanceToSquared(c.position)<1e-6&&Math.abs(o.dot(c.quaternion))>.999999&&s++%i)return;c&&(a.copy(c.position),o.copy(c.quaternion));let u=[];e.forEach(f=>{u.push(f.visible),f.visible=!1}),n.apply(this,l);let d=0;e.forEach(f=>{f.visible=u[d++]})}}if(go=new Lc(rt),Z0=!0,await mo(),ji("\u53EB\u5927\u5BB6\u4F86\u4E0A\u73ED"),na?T0(xn):E0(xn),tn=new Pc(rt,xn,Wd,j0,ht("#labels")),await tn.init(mt),JM(),na){document.body.classList.add("office");let e=Object.fromEntries(Object.entries(_s).map(([i,s])=>[i,{n:s.n,c:s.c}])),t=i=>{let s=xn.find(a=>a.id===(i.where==="work"?i.home:i.where));return s?s.name:""},n={roster:Wd,depts:e,people:()=>tn.list.map(i=>{let s=tn.live[i.r.id]||{},a=["working","waiting","done","error"].includes(s.status)?s.status:i.where==="work"?"working":"done";return{id:i.r.id,where:i.away?"":t(i)||"\u5927\u6A13",doing:i.mind.doing,mood:i.mind.mood,needs:i.mind.need,thought:i.mind.thought,diary:(Jr(mt.date)[i.r.id]||i.log).slice(-40),live:{status:a,message:s.message||""}}}),clock:()=>({text:`${String(mt.h).padStart(2,"0")}:${String(mt.m).padStart(2,"0")}`,period:mt.period,season:mt.season}),onSelect:i=>{let s=tn.list.find(a=>a.r.id===i);if(s&&!s.away){oi=s;let a=s.o.position.clone();bo(a.clone().add(new A(4,3.2,5)),a.clone().setY(a.y+1),1.2)}},onDept:i=>{let s=_s[i]&&_s[i].hall;s&&ia(s)}};Bc=D0(ht("#ui"),n),setInterval(()=>Bc.update(),1e3)}location.hash.length>1&&ia(location.hash.slice(1)),window.__gap=(e,t,n,i)=>{let a=new Bi(new A(e,t,n),new A(0,-1,0),0,6).intersectObjects(rt.children,!0).find(o=>o.object.name!==i&&o.object.visible&&!(o.object.material&&o.object.material.transparent));return a?a.distance-.03:9},ht("#load").classList.add("done"),window.__world={placed:$a,scene:rt,camera:en,controls:Pt,people:tn,halls:xn,go:ia,renderer:Ht,step:(e=1,t=.1)=>{for(let n=0;n<e;n++)qd.getDelta(),Yd=t,ef();Yd=0}}}var Bn=null,oi=null;function bo(r,e,t=1.6){Bn={t:0,dur:t,p0:en.position.clone(),t0:Pt.target.clone(),p1:new A(...r),t1:new A(...e)}}var H0=na?{get pos(){return innerWidth/innerHeight<1?[-100,48,152]:[-48,24,74]},get target(){return innerWidth/innerHeight<1?[0,4,0]:[0,2,0]}}:{pos:[-125,115,185],target:[-5,12,-25]};function G0(r){xn.forEach(e=>{let t=!r||e.p!==r.p;e.p&&e.p.roof&&(e.p.roof.visible=t),e.p&&e.p.ceil&&(e.p.ceil.visible=t),e.extraRoof&&(e.extraRoof.group.visible=t),e.skin&&(e.skin.visible=t),e.p&&e.p.sides&&e.p.sides.forEach(n=>{let i=!0;if(!t&&n.slats)i=!1;else if(!t&&e.view){let s=e.view[0]-e.p.x,a=e.view[2]-e.p.z;i=!(n.ox*s+n.oz*a>0)}n.m.visible=i,n.trim&&(n.trim.visible=i)})})}function ia(r,e=!1){oi=null,Qd();let t=xn.find(n=>n.id===r);if(!t){wi=null,G0(null),bo(H0.pos,H0.target,e?.01:1.6),ht("#crumb").textContent="",document.body.classList.remove("focus","drift"),history.replaceState(null,"",location.pathname+location.search),jd();return}wi=t,G0(t),bo(t.view,t.center,e?.01:1.6),document.body.classList.toggle("drift",t.id==="drift"),ht("#crumb").textContent=`${t.name}\u30FB${t.sub}`,document.body.classList.add("focus"),history.replaceState(null,"","#"+r),jd()}function Q0(){let r=ht("#trading");if(!r)return;let e=r.querySelector("iframe");e.src||(e.src="trading-room.html"),r.classList.add("on")}{let r=ht("#trading");r&&(r.querySelector(".x").onclick=()=>r.classList.remove("on"));let e=ht("#openTR");e&&(e.onclick=Q0)}function JM(){ht("#dock").innerHTML='<button data-id="">\u5168\u5CF6</button>'+xn.map(r=>`<button data-id="${r.id}" style="${r.dept?`--c:${_s[r.dept].c}`:""}">${r.name}</button>`).join(""),ht("#dock").querySelectorAll("button").forEach(r=>r.onclick=()=>ia(r.dataset.id)),jd()}function jd(){ht("#dock").querySelectorAll("button").forEach(r=>r.classList.toggle("cur",(wi?wi.id:"")===r.dataset.id))}var Ud=new Bi,V0=new oe,Uc=null;Ht.domElement.addEventListener("pointerdown",r=>{Uc=[r.clientX,r.clientY]});Ht.domElement.addEventListener("pointerup",r=>{if(!Uc||Math.hypot(r.clientX-Uc[0],r.clientY-Uc[1])>6)return;V0.set(r.clientX/innerWidth*2-1,-(r.clientY/innerHeight)*2+1),Ud.setFromCamera(V0,en);let e=tn&&tn.pick(Ud);if(e){oi=e,Bc?Bc.select(e.r.id):Jd(e);return}let t=Ud.intersectObjects(rt.children,!0).find(s=>s.object.visible);if(!t)return;if(t.object.userData.open==="trading"&&wi&&wi.id==="drift"){Q0();return}let n=t.point,i=xn.filter(s=>s.p&&s.p.w).find(s=>Math.abs(n.x-s.p.x)<s.p.w/2+4&&Math.abs(n.z-s.p.z)<s.p.d/2+4);if(i&&i!==wi)ia(i.id);else if(wi&&!oi){let s=n.clone().setY(Pt.target.y).sub(Pt.target),a=Pt.target.clone().add(s);bo(en.position.clone().add(s).toArray(),a.toArray(),.9)}});addEventListener("keydown",r=>{r.key==="Escape"&&(ht("#card").classList.contains("on")?Qd():ia(null))});var _i={};addEventListener("keydown",r=>_i[r.key.toLowerCase()]=!0);addEventListener("keyup",r=>_i[r.key.toLowerCase()]=!1);function Jd(r){let e=r.r,t=r.d,n=Wd.find(p=>p.id===e.sup),i=[];Object.values(j0.meetings||{}).forEach(p=>(p.items||[]).forEach(([b,x])=>{b===e.id&&i.push(x)}));let s=p=>String(p).replace(/[&<>"]/g,b=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[b]),a=tn.live[e.id]||{},o=xn.find(p=>p.id===(r.where==="work"?r.home:r.where)),l=r.away?"\u5DF2\u7D93\u4E0B\u73ED\u56DE\u5BB6":`${o?o.name:"\u5CF6\u4E0A"}${r.target?"\uFF08\u8D70\u52D5\u4E2D\uFF09":r.talking?"\uFF08\u804A\u5929\u4E2D\uFF09":""}`,c=r.mind,[h,u]=c.mood,d=c.need,m=(Jr(mt.date)[e.id]||r.log).slice(-40).reverse().map(p=>`<li class="${p.kind==="think"?"th":""}"><time>${p.t}</time>${p.kind==="think"?"\u60F3\uFF1A":""}${s(p.text)}${p.mood?`<small>\u5FC3\u60C5\uFF1A${s(p.mood)}</small>`:""}</li>`).join(""),v=[];(a.journal||[]).slice().reverse().forEach(p=>{let b;if(b=p.match(/^## (\d{4}-\d{2}-\d{2})/))v.push(`<li class="day">${b[1]}</li>`);else if(b=p.match(/^- (\d{2}:\d{2})｜(.*)$/)){let[x,y,w]=b[2].split("\uFF5C");v.push(`<li><time>${b[1]}</time>${s(x)}${y?`<small>\u5FC3\u60C5\uFF1A${s(y)}${w?"\u3000\u4E0B\u4E00\u6B65\uFF1A"+s(w):""}</small>`:""}</li>`)}else(b=p.match(/^### (.*)$/))&&v.push(`<li>\u6C7A\u7B56\uFF5C${s(b[1])}</li>`)});let g=ht("#card").classList.contains("on")&&oi===r?ht("#card").scrollTop:0;ht("#card").style.setProperty("--c",t.c),ht("#cardBody").innerHTML=`<div class="hd"><img src="estate/p/${e.id}.jpg" alt=""><div><h3>${s(e.name)}</h3><div class="post">${t.n}\u30FB${s(e.post)}${e.lead?"\u30FB\u9928\u4E3B":""}</div><div class="post">${n?"\u5411 "+s(n.name)+" \u56DE\u5831":""}</div></div></div>
    <div class="where">\u73FE\u5728\u5728\uFF1A${l}\u30FB${s(r.away?"\u4E0B\u73ED":c.doing)}\u3000${u} ${h}</div>
    ${c.thought?`<div class="think">${s(c.thought)}</div>`:""}
    <div class="need"><b>\u9AD4\u529B</b><span style="--v:${Math.round(d.energy*100)}%"></span><b>\u5C08\u6CE8</b><span style="--v:${Math.round(d.focus*100)}%"></span><b>\u60F3\u804A\u5929</b><span style="--v:${Math.round(d.social*100)}%"></span><b>\u9913</b><span style="--v:${Math.round(d.hunger*100)}%"></span></div>
    <div class="msg">${s(a.message||i[0]||"\u5728\u5EA7\u4F4D\u4E0A\u5FD9\u3002")}</div>
    ${(e.skills||[]).length?`<span class="lbl">\u5C08\u696D</span><div class="chips">${e.skills.map(p=>`<span>${s(p)}</span>`).join("")}</div>`:""}
    ${(e.tools||[]).length?`<span class="lbl">\u6280\u80FD\u8207\u5DE5\u5177</span><div class="chips">${e.tools.map(p=>`<span class="t">${s(p)}</span>`).join("")}</div>`:""}
    <span class="lbl">\u4ECA\u65E5\u65E5\u8A18\uFF08\u81EA\u5DF1\u5BEB\u7684\uFF0C\u5B58\u5728\u9019\u53F0\u88DD\u7F6E\uFF09</span>${m?`<ol>${m}</ol>`:'<div class="where">\u9084\u6C92\u6709\u7D00\u9304</div>'}
    <span class="lbl">\u5DE5\u4F5C\u65E5\u8A18</span>${v.length?`<ol>${v.slice(0,30).join("")}</ol>`:`<div class="where">${location.protocol.startsWith("http")&&!Gr?"\u9019\u500B\u6708\u9084\u6C92\u6709\u65E5\u8A18":"\u7528 npm run serve \u958B\u555F\u6642\uFF0C\u9019\u88E1\u6703\u986F\u793A memory/journals \u7684\u5DE5\u4F5C\u65E5\u8A18\u8207\u6C7A\u7B56"}</div>`}
    <div class="tip">\u93E1\u982D\u6703\u8DDF\u8457\u4ED6\u8D70\uFF1B\u6309 Esc \u6216\u300C\u5168\u5CF6\u300D\u96E2\u958B\u3002</div>`,ht("#card").classList.add("on"),ht("#card").scrollTop=g}function Qd(){ht("#card").classList.remove("on"),oi=null}var Nc="all",kd=0;function $d(){if(!tn||!ht("#roster").classList.contains("on"))return;let r=n=>String(n).replace(/[&<>"]/g,i=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[i]),e=ht("#roster .flt");e.children.length||(e.innerHTML=[["all","\u5168\u90E8"],...Object.entries(_s).map(([n,i])=>[n,i.n])].map(([n,i])=>`<button data-k="${n}">${i}</button>`).join(""),e.onclick=n=>{let i=n.target.closest("button");i&&(Nc=i.dataset.k,$d())}),e.querySelectorAll("button").forEach(n=>n.classList.toggle("cur",n.dataset.k===Nc));let t=tn.list.filter(n=>Nc==="all"||n.r.dept===Nc).sort((n,i)=>n.away-i.away||n.r.dept.localeCompare(i.r.dept));ht("#roster .list").innerHTML=t.map(n=>{let i=xn.find(a=>a.id===(n.where==="work"?n.home:n.where)),s=n.mind;return`<div class="r${n.away?" away":""}" data-id="${n.r.id}" style="--c:${n.d.c}"><i></i><b>${r(n.r.name)}</b><em>${n.away?"\u4E0B\u73ED\u4E86":(i?i.name:"")+"\u30FB"+r(s.doing)} ${s.mood[1]}</em>${s.thought&&!n.away?`<small>\u{1F4AD} ${r(s.thought)}</small>`:""}</div>`}).join("")}ht("#roster").addEventListener("click",r=>{let e=r.target.closest(".r");if(!e)return;let t=tn.list.find(n=>n.r.id===e.dataset.id);if(t){if(!t.away){oi=t;let n=t.o.position.clone();bo(n.clone().add(new A(5,5,7)),n.clone().setY(n.y+1),1.2)}Jd(t)}});ht("#rosterBtn").onclick=()=>{ht("#roster").classList.toggle("on"),$d()};ht("#card .x").onclick=Qd;async function $0(){if(!(!/^https?:/.test(location.protocol)||!tn))try{let r=await fetch("/data.json",{cache:"no-store"});if(!r.ok)return;((await r.json()).roles||[]).forEach(t=>{t&&t.id&&(tn.live[t.id]={status:t.state&&t.state.status,message:t.state&&t.state.message,journal:Array.isArray(t.journal)?t.journal:[]})})}catch{}}var eg=new hc;if(!Zd){let r=()=>{eg.start(),removeEventListener("pointerdown",r),removeEventListener("keydown",r)};addEventListener("pointerdown",r),addEventListener("keydown",r)}var qd=new Ur,QM=0,Fd=8,Bd=0,Yd=0;function ef(){let r=Yd||Math.min(qd.getDelta(),.1);if(Bn){Bn.t+=r/Bn.dur;let s=Bn.t>=1?1:1-Math.pow(1-Bn.t,3);en.position.lerpVectors(Bn.p0,Bn.p1,s),Pt.target.lerpVectors(Bn.t0,Bn.t1,s),Bn.t>=1&&(Bn=null)}else if(oi){let s=oi.o.position.clone();s.y+=1.2;let a=s.clone().sub(Pt.target);Pt.target.add(a.multiplyScalar(Math.min(1,r*3))),en.position.add(a)}let e=new A,t=new A().subVectors(Pt.target,en.position).setY(0).normalize(),n=new A().crossVectors(t,new A(0,1,0));if((_i.w||_i.arrowup)&&e.add(t),(_i.s||_i.arrowdown)&&e.sub(t),(_i.d||_i.arrowright)&&e.add(n),(_i.a||_i.arrowleft)&&e.sub(n),e.lengthSq()&&(e.normalize().multiplyScalar(r*Math.max(8,en.position.distanceTo(Pt.target)*.8)),en.position.add(e),Pt.target.add(e),Bn=null),Pt.update(),ai&&(ai.water.material.uniforms.time.value+=r*.4,ai.clouds.forEach((s,a)=>{s.material.map.offset.x+=r*.0012*(a+1)})),KM(),YM(r),Vd-=r,(!en.position.equals(W0)||!Pt.target.equals(X0)||Vd<=0)&&(Ht.shadowMap.needsUpdate=!0,Vd=1/12,W0.copy(en.position),X0.copy(Pt.target)),tn&&(tn.update(r,en,innerWidth,innerHeight,wi),Fd-=r,Fd<=0&&(tn.errand(),Fd=14+Math.random()*16),kd-=r,kd<=0&&(kd=2,$d(),oi&&ht("#card").classList.contains("on")&&Math.random()<.3&&Jd(oi))),Bd-=r,Bd<=0){Bd=60;let s=q0(),a=Dd(s.h),o=a!==mt.period||fo(s.h)!==fo(mt.h)||s.season!==mt.season,l=a!==mt.period;mt={...s,period:a},o?(mo(),l&&tn&&tn.replan(mt)):ht("#clock").innerHTML=K0()}eg.update(r,en.position,mt,WM(mt.h),wi),bs.forEach(s=>s(r)),go&&go.update(r,Pt.target,qd.elapsedTime+(QM+=r)),Es.render(),Zd||($M(r),requestAnimationFrame(ef))}var zd=0,Hd=0,Gd=0,Xi=0,po=0;function $M(r){if(!tn||document.hidden||(zd+=r,Hd++,Gd+=r,Gd<2))return;let e=Hd/zd;zd=Hd=Gd=0,e<28?(Xi++,po=0):e>52?(po++,Xi=0):Xi=po=0,Xi>=1&&qi&&qi.enabled?(qi.enabled=!1,Xi=0):Xi>=2&&Fc.enabled?(Fc.enabled=!1,Xi=0):Xi>=2&&ri>z0?(ri=Math.max(z0,ri-.25),Kd(),Xi=0):po>=3&&ri<kc&&(ri=Math.min(kc,ri+.25),Kd(),po=0)}function Kd(){Ht.setPixelRatio(ri),Ht.setSize(innerWidth,innerHeight),Es.setPixelRatio(ri),Es.setSize(innerWidth,innerHeight),qi&&qi.setSize(innerWidth,innerHeight)}var W0=new A,X0=new A,Vd=0;{let r=ht("#quality");if(r){let e={low:"\u4F4E",mid:"\u4E2D",high:"\u9AD8"};r.textContent="\u756B\u8CEA\uFF1A"+e[Mi],r.onclick=()=>{let t={low:"mid",mid:"high",high:"low"}[Mi];try{localStorage.setItem("wm-quality",t)}catch{}let n=new URL(location.href);n.searchParams.set("q",t),location.href=n.toString()}}}addEventListener("resize",()=>{en.aspect=innerWidth/innerHeight,en.updateProjectionMatrix(),Kd()});ZM().catch(r=>{console.error(r),ji("\u8F09\u5165\u5931\u6557\uFF1A"+r.message)});$0();setInterval($0,15e3);Zd||requestAnimationFrame(ef);})();
/*! Bundled license information:

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2023 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
