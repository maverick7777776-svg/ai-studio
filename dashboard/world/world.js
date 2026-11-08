(()=>{var Lo={boss:"\u5468\u632F\u5B87",secretary:"\u6797\u7B71\u5A77",awakener:"\u5F35\u627F\u6069",manager:"\u6C5F\u96C5\u742A",product:"\u8607\u5F65\u5EF7",proposal:"\u7C21\u5B8F\u6BC5",support:"\u5B6B\u6021\u8431",architect:"\u738B\u5EFA\u5B8F",frontend:"\u5ED6\u54F2\u744B",builder:"\u674E\u4FCA\u5091",devops:"\u694A\u4F69\u73CA",gatekeeper:"\u8CF4\u8A69\u6DB5",inventory:"\u4F55\u5B9C\u84C1",verifier:"\u6731\u54F2\u5B87",tester:"\u99AC\u627F\u7FF0",reviewer:"\u6F58\u5EFA\u5FD7",legal:"\u8449\u601D\u59A4",security:"\u65B9\u4FCA\u5B8F",ux:"\u9AD8\u90C1\u5A77",artist:"\u9673\u6021\u541B",copywriter:"\u8521\u96C5\u5A77",growth:"\u5F90\u5FD7\u8C6A",composer:"\u5433\u5B87\u7FD4",video:"\u5F6D\u5B50\u7FD4",analyst:"\u6797\u4F73\u7A4E",researcher:"\u5442\u51A0\u5B87",finance:"\u66FE\u67CF\u7FF0","fin-chief":"\u912D\u96C5\u96EF","fin-model":"\u8B1D\u6B23\u59A4","fin-research":"\u90ED\u51A0\u5EF7","fin-chart":"\u8A31\u5FC3\u6021","fin-news":"\u5289\u54C1\u598D","fin-watch":"\u6D2A\u5BB6\u8C6A",cloud:"\u5C0F\u96F2"},Pg={awakener:"\u71DF\u904B\u7E3D\u76E3",gatekeeper:"\u54C1\u7BA1\u4E3B\u7BA1","fin-chief":"\u8CA1\u7D93\u7814\u7A76\u5BA4\u4E3B\u4EFB","fin-chart":"\u6280\u8853\u5206\u6790\u5E2B","fin-news":"\u65B0\u805E\u5206\u6790\u5E2B","fin-watch":"\u76E4\u4E2D\u76E3\u770B\u54E1"};var Cg={\u884C\u4E3B\u967D\u53F0:"\u8001\u95C6\u8FA6\u516C\u5BA4",\u5F15\u822A\u5BA4:"\u5C08\u6848\u90E8",\u58A8\u5DE5\u623F:"\u5DE5\u7A0B\u90E8",\u9A57\u5716\u6AAF:"\u54C1\u7BA1\u90E8",\u7E6A\u7C64\u623F:"\u7E6A\u756B\u5BA4",\u5951\u6AAF:"\u7814\u7A76\u5BA4",\u6F02\u50F9\u5EF3:"\u8CA1\u7D93\u7814\u7A76\u5BA4",\u89C0\u6F6E\u95A3:"\u8CA1\u7D93\u7814\u7A76\u5BA4",\u842C\u9328\u838A\u5712:"\u8FA6\u516C\u5BA4"},Lg=[["\u57CE\u8235\u516C","Quan"],["\u9928\u4E3B","\u4E3B\u7BA1"],["\u5404\u9928","\u5404\u90E8\u9580"],["\u884C\u4E3B","\u8001\u95C6"],["\u5DE5\u5177\u6AC3","\u5DE5\u5177\u7BB1"],["\u9328\u5951","\u5C08\u6848\u76EE\u6A19"],["\u8336\u5BA4","\u8336\u6C34\u9593"],["\u5BA2\u623F","\u4F11\u606F\u5BA4"],["\u822A\u6D77\u65E5\u8A8C","\u7B46\u8A18"],["\u4E0A\u5DE5","\u4E0A\u73ED"]],js=null;function Ig(i,e){if(!i||typeof i!="string")return i;if(!js){js=[];for(let t of e||[])Lo[t.id]&&(t.oldName||t.name)!==Lo[t.id]&&js.push([t.oldName||t.name,Lo[t.id]]);for(let[t,n]of Object.entries(Cg))js.push([t,n]);js.push(...Lg),js.sort((t,n)=>n[0].length-t[0].length)}for(let[t,n]of js)i.includes(t)&&(i=i.split(t).join(n));return i}function Ef(i){return i.map(e=>({...e,oldName:e.name,name:Lo[e.id]||e.name,post:Pg[e.id]||e.post}))}function Tf(i,e){let t=n=>typeof n=="string"?Ig(n,e):Array.isArray(n)?n.map(t):n&&typeof n=="object"?Object.fromEntries(Object.entries(n).map(([s,r])=>[s,t(r)])):n;return t(i)}var Au="160",ar={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},or={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Dg=0,Af=1,kg=2;var Jc=1,Ru=2,Wi=3,Bn=0,cn=1,Tt=2;var pn=0,bs=1,Yi=2,Rf=3,Pf=4,Pu=5,ei=100,Ng=101,Og=102,Cf=103,Lf=104,$r=200,Ug=201,Fg=202,zg=203,Bh=204,Hh=205,Qc=206,Bg=207,$c=208,Hg=209,Gg=210,Vg=211,Wg=212,Xg=213,jg=214,qg=0,Yg=1,Kg=2,dc=3,Zg=4,Jg=5,Qg=6,$g=7,x0=0,eb=1,tb=2,xs=0,Cu=1,Lu=2,Iu=3,Qa=4,nb=5,Du=6,If="attached",ib="detached",v0=300,Fr=301,zr=302,Ia=303,Gh=304,el=306,Kt=1e3,On=1001,Da=1002,Ct=1003,fc=1004;var Ta=1005;var Lt=1006,ku=1007;var Ki=1008;var yi=1009,sb=1010,rb=1011,Nu=1012,y0=1013,ms=1014,jn=1015,Ut=1016,_0=1017,M0=1018,qi=1020,ab=1021,In=1023,ob=1024,cb=1025,er=1026,ys=1027,lb=1028,w0=1029,hb=1030,S0=1031,E0=1033,ih=33776,sh=33777,rh=33778,ah=33779,Df=35840,kf=35841,Nf=35842,Of=35843,T0=36196,Uf=37492,Ff=37496,zf=37808,Bf=37809,Hf=37810,Gf=37811,Vf=37812,Wf=37813,Xf=37814,jf=37815,qf=37816,Yf=37817,Kf=37818,Zf=37819,Jf=37820,Qf=37821,oh=36492,$f=36494,ep=36495,ub=36283,tp=36284,np=36285,ip=36286;var Br=2300,nr=2301,ch=2302,sp=2400,rp=2401,ap=2402,db=2500;var A0=0,tl=1,$a=2,R0=3e3,tr=3001,fb=3200,pb=3201,Ou=0,mb=1,ti="",tt="srgb",Wt="srgb-linear",Uu="display-p3",nl="display-p3-linear",pc="linear",Et="srgb",mc="rec709",gc="p3";var mr=7680;var op=519,gb=512,bb=513,xb=514,P0=515,vb=516,yb=517,_b=518,Mb=519,Vh=35044;var cp="300 es",Wh=1035,ji=2e3,bc=2001,_i=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let s=this._listeners[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let n=this._listeners[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Cn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],lp=1234567,Nr=Math.PI/180,Hr=180/Math.PI;function ni(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Cn[i&255]+Cn[i>>8&255]+Cn[i>>16&255]+Cn[i>>24&255]+"-"+Cn[e&255]+Cn[e>>8&255]+"-"+Cn[e>>16&15|64]+Cn[e>>24&255]+"-"+Cn[t&63|128]+Cn[t>>8&255]+"-"+Cn[t>>16&255]+Cn[t>>24&255]+Cn[n&255]+Cn[n>>8&255]+Cn[n>>16&255]+Cn[n>>24&255]).toLowerCase()}function $t(i,e,t){return Math.max(e,Math.min(t,i))}function Fu(i,e){return(i%e+e)%e}function wb(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Sb(i,e,t){return i!==e?(t-i)/(e-i):0}function Aa(i,e,t){return(1-t)*i+t*e}function Eb(i,e,t,n){return Aa(i,e,1-Math.exp(-t*n))}function Tb(i,e=1){return e-Math.abs(Fu(i,e*2)-e)}function Ab(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Rb(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Pb(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Cb(i,e){return i+Math.random()*(e-i)}function Lb(i){return i*(.5-Math.random())}function Ib(i){i!==void 0&&(lp=i);let e=lp+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Db(i){return i*Nr}function kb(i){return i*Hr}function Xh(i){return(i&i-1)===0&&i!==0}function Nb(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function xc(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Ob(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),c=a(t/2),l=r((e+n)/2),h=a((e+n)/2),u=r((e-n)/2),d=a((e-n)/2),f=r((n-e)/2),g=a((n-e)/2);switch(s){case"XYX":i.set(o*h,c*u,c*d,o*l);break;case"YZY":i.set(c*d,o*h,c*u,o*l);break;case"ZXZ":i.set(c*u,c*d,o*h,o*l);break;case"XZX":i.set(o*h,c*g,c*f,o*l);break;case"YXY":i.set(c*f,o*h,c*g,o*l);break;case"ZYZ":i.set(c*g,c*f,o*h,o*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function vi(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function _t(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var As={DEG2RAD:Nr,RAD2DEG:Hr,generateUUID:ni,clamp:$t,euclideanModulo:Fu,mapLinear:wb,inverseLerp:Sb,lerp:Aa,damp:Eb,pingpong:Tb,smoothstep:Ab,smootherstep:Rb,randInt:Pb,randFloat:Cb,randFloatSpread:Lb,seededRandom:Ib,degToRad:Db,radToDeg:kb,isPowerOfTwo:Xh,ceilPowerOfTwo:Nb,floorPowerOfTwo:xc,setQuaternionFromProperEuler:Ob,normalize:_t,denormalize:vi},de=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($t(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},at=class i{constructor(e,t,n,s,r,a,o,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],v=s[0],m=s[3],p=s[6],x=s[1],b=s[4],y=s[7],S=s[2],w=s[5],E=s[8];return r[0]=a*v+o*x+c*S,r[3]=a*m+o*b+c*w,r[6]=a*p+o*y+c*E,r[1]=l*v+h*x+u*S,r[4]=l*m+h*b+u*w,r[7]=l*p+h*y+u*E,r[2]=d*v+f*x+g*S,r[5]=d*m+f*b+g*w,r[8]=d*p+f*y+g*E,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*a*h-t*o*l-n*r*h+n*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],u=h*a-o*l,d=o*c-h*r,f=l*r-a*c,g=t*u+n*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/g;return e[0]=u*v,e[1]=(s*l-h*n)*v,e[2]=(o*n-s*a)*v,e[3]=d*v,e[4]=(h*t-s*c)*v,e[5]=(s*r-o*t)*v,e[6]=f*v,e[7]=(n*c-l*t)*v,e[8]=(a*t-n*r)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(lh.makeScale(e,t)),this}rotate(e){return this.premultiply(lh.makeRotation(-e)),this}translate(e,t){return this.premultiply(lh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},lh=new at;function C0(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function ka(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Ub(){let i=ka("canvas");return i.style.display="block",i}var hp={};function Ra(i){i in hp||(hp[i]=!0,console.warn(i))}var up=new at().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),dp=new at().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Io={[Wt]:{transfer:pc,primaries:mc,toReference:i=>i,fromReference:i=>i},[tt]:{transfer:Et,primaries:mc,toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[nl]:{transfer:pc,primaries:gc,toReference:i=>i.applyMatrix3(dp),fromReference:i=>i.applyMatrix3(up)},[Uu]:{transfer:Et,primaries:gc,toReference:i=>i.convertSRGBToLinear().applyMatrix3(dp),fromReference:i=>i.applyMatrix3(up).convertLinearToSRGB()}},Fb=new Set([Wt,nl]),pt={enabled:!0,_workingColorSpace:Wt,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!Fb.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,e,t){if(this.enabled===!1||e===t||!e||!t)return i;let n=Io[e].toReference,s=Io[t].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,e){return this.convert(i,this._workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this._workingColorSpace)},getPrimaries:function(i){return Io[i].primaries},getTransfer:function(i){return i===ti?pc:Io[i].transfer}};function Or(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function hh(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var gr,vc=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{gr===void 0&&(gr=ka("canvas")),gr.width=e.width,gr.height=e.height;let n=gr.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=gr}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ka("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Or(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Or(t[n]/255)*255):t[n]=Or(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},zb=0,yc=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:zb++}),this.uuid=ni(),this.data=e,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(uh(s[a].image)):r.push(uh(s[a]))}else r=uh(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function uh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?vc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Bb=0,ln=class i extends _i{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=On,s=On,r=Lt,a=Ki,o=In,c=yi,l=i.DEFAULT_ANISOTROPY,h=ti){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Bb++}),this.uuid=ni(),this.name="",this.source=new yc(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new de(0,0),this.repeat=new de(1,1),this.center=new de(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new at,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(Ra("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===tr?tt:ti),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==v0)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Kt:e.x=e.x-Math.floor(e.x);break;case On:e.x=e.x<0?0:1;break;case Da:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Kt:e.y=e.y-Math.floor(e.y);break;case On:e.y=e.y<0?0:1;break;case Da:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return Ra("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===tt?tr:R0}set encoding(e){Ra("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=e===tr?tt:ti}};ln.DEFAULT_IMAGE=null;ln.DEFAULT_MAPPING=v0;ln.DEFAULT_ANISOTROPY=1;var bt=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],h=c[4],u=c[8],d=c[1],f=c[5],g=c[9],v=c[2],m=c[6],p=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+v)<.1&&Math.abs(g+m)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let b=(l+1)/2,y=(f+1)/2,S=(p+1)/2,w=(h+d)/4,E=(u+v)/4,L=(g+m)/4;return b>y&&b>S?b<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(b),s=w/n,r=E/n):y>S?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=w/s,r=L/s):S<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),n=E/r,s=L/r),this.set(n,s,r,t),this}let x=Math.sqrt((m-g)*(m-g)+(u-v)*(u-v)+(d-h)*(d-h));return Math.abs(x)<.001&&(x=1),this.x=(m-g)/x,this.y=(u-v)/x,this.z=(d-h)/x,this.w=Math.acos((l+f+p-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},jh=class extends _i{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new bt(0,0,e,t),this.scissorTest=!1,this.viewport=new bt(0,0,e,t);let s={width:e,height:t,depth:1};n.encoding!==void 0&&(Ra("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===tr?tt:ti),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Lt,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new ln(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(e,t,n=1){(this.width!==e||this.height!==t||this.depth!==n)&&(this.width=e,this.height=t,this.depth=n,this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.texture.isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new yc(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},It=class extends jh{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},_c=class extends ln{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Ct,this.minFilter=Ct,this.wrapR=On,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var qh=class extends ln{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Ct,this.minFilter=Ct,this.wrapR=On,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ft=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],f=r[a+1],g=r[a+2],v=r[a+3];if(o===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=d,e[t+1]=f,e[t+2]=g,e[t+3]=v;return}if(u!==v||c!==d||l!==f||h!==g){let m=1-o,p=c*d+l*f+h*g+u*v,x=p>=0?1:-1,b=1-p*p;if(b>Number.EPSILON){let S=Math.sqrt(b),w=Math.atan2(S,p*x);m=Math.sin(m*w)/S,o=Math.sin(o*w)/S}let y=o*x;if(c=c*m+d*y,l=l*m+f*y,h=h*m+g*y,u=u*m+v*y,m===1-o){let S=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=S,l*=S,h*=S,u*=S}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[a],d=r[a+1],f=r[a+2],g=r[a+3];return e[t]=o*g+h*u+c*f-l*d,e[t+1]=c*g+h*d+l*u-o*f,e[t+2]=l*g+h*f+o*d-c*u,e[t+3]=h*g-o*u-c*d-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(s/2),u=o(r/2),d=c(n/2),f=c(s/2),g=c(r/2);switch(a){case"XYZ":this._x=d*h*u+l*f*g,this._y=l*f*u-d*h*g,this._z=l*h*g+d*f*u,this._w=l*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+l*f*g,this._y=l*f*u-d*h*g,this._z=l*h*g-d*f*u,this._w=l*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-l*f*g,this._y=l*f*u+d*h*g,this._z=l*h*g+d*f*u,this._w=l*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-l*f*g,this._y=l*f*u+d*h*g,this._z=l*h*g-d*f*u,this._w=l*h*u+d*f*g;break;case"YZX":this._x=d*h*u+l*f*g,this._y=l*f*u+d*h*g,this._z=l*h*g-d*f*u,this._w=l*h*u-d*f*g;break;case"XZY":this._x=d*h*u-l*f*g,this._y=l*f*u-d*h*g,this._z=l*h*g+d*f*u,this._w=l*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],u=t[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-c)*f,this._y=(r-l)*f,this._z=(a-s)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-c)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+l)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(r-l)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(c+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs($t(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-s*o,this._w=a*h-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let c=1-o*o;if(c<=Number.EPSILON){let f=1-t;return this._w=f*a+t*this._w,this._x=f*n+t*this._x,this._y=f*s+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,o),u=Math.sin((1-t)*h)/l,d=Math.sin(t*h)/l;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=Math.random(),t=Math.sqrt(1-e),n=Math.sqrt(e),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(t*Math.cos(s),n*Math.sin(r),n*Math.cos(r),t*Math.sin(s))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},R=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(fp.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(fp.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),h=2*(o*t-r*s),u=2*(r*n-a*t);return this.x=t+c*l+a*u-o*h,this.y=n+c*h+o*l-r*u,this.z=s+c*u+r*h-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return dh.copy(this).projectOnVector(e),this.sub(dh)}reflect(e){return this.sub(dh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($t(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=(Math.random()-.5)*2,t=Math.random()*Math.PI*2,n=Math.sqrt(1-e**2);return this.x=n*Math.cos(t),this.y=n*Math.sin(t),this.z=e,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},dh=new R,fp=new Ft,Tn=class{constructor(e=new R(1/0,1/0,1/0),t=new R(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(hi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(hi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=hi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,hi):hi.fromBufferAttribute(r,a),hi.applyMatrix4(e.matrixWorld),this.expandByPoint(hi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Do.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Do.copy(n.boundingBox)),Do.applyMatrix4(e.matrixWorld),this.union(Do)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,hi),hi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(va),ko.subVectors(this.max,va),br.subVectors(e.a,va),xr.subVectors(e.b,va),vr.subVectors(e.c,va),hs.subVectors(xr,br),us.subVectors(vr,xr),qs.subVectors(br,vr);let t=[0,-hs.z,hs.y,0,-us.z,us.y,0,-qs.z,qs.y,hs.z,0,-hs.x,us.z,0,-us.x,qs.z,0,-qs.x,-hs.y,hs.x,0,-us.y,us.x,0,-qs.y,qs.x,0];return!fh(t,br,xr,vr,ko)||(t=[1,0,0,0,1,0,0,0,1],!fh(t,br,xr,vr,ko))?!1:(No.crossVectors(hs,us),t=[No.x,No.y,No.z],fh(t,br,xr,vr,ko))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,hi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(hi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Fi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Fi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Fi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Fi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Fi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Fi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Fi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Fi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Fi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Fi=[new R,new R,new R,new R,new R,new R,new R,new R],hi=new R,Do=new Tn,br=new R,xr=new R,vr=new R,hs=new R,us=new R,qs=new R,va=new R,ko=new R,No=new R,Ys=new R;function fh(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Ys.fromArray(i,r);let o=s.x*Math.abs(Ys.x)+s.y*Math.abs(Ys.y)+s.z*Math.abs(Ys.z),c=e.dot(Ys),l=t.dot(Ys),h=n.dot(Ys);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var Hb=new Tn,ya=new R,ph=new R,qn=class{constructor(e=new R,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Hb.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ya.subVectors(e,this.center);let t=ya.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(ya,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ph.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ya.copy(e.center).add(ph)),this.expandByPoint(ya.copy(e.center).sub(ph))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},zi=new R,mh=new R,Oo=new R,ds=new R,gh=new R,Uo=new R,bh=new R,Zi=class{constructor(e=new R,t=new R(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,zi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=zi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(zi.copy(this.origin).addScaledVector(this.direction,t),zi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){mh.copy(e).add(t).multiplyScalar(.5),Oo.copy(t).sub(e).normalize(),ds.copy(this.origin).sub(mh);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Oo),o=ds.dot(this.direction),c=-ds.dot(Oo),l=ds.lengthSq(),h=Math.abs(1-a*a),u,d,f,g;if(h>0)if(u=a*c-o,d=a*o-c,g=r*h,u>=0)if(d>=-g)if(d<=g){let v=1/h;u*=v,d*=v,f=u*(u+a*d+2*o)+d*(a*u+d+2*c)+l}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l):d<=g?(u=0,d=Math.min(Math.max(-r,-c),r),f=d*(d+2*c)+l):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(mh).addScaledVector(Oo,d),f}intersectSphere(e,t){zi.subVectors(e.center,this.origin);let n=zi.dot(this.direction),s=zi.dot(zi)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,s=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,s=(e.min.x-d.x)*l),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-d.z)*u,c=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,c=(e.min.z-d.z)*u),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,zi)!==null}intersectTriangle(e,t,n,s,r){gh.subVectors(t,e),Uo.subVectors(n,e),bh.crossVectors(gh,Uo);let a=this.direction.dot(bh),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ds.subVectors(this.origin,e);let c=o*this.direction.dot(Uo.crossVectors(ds,Uo));if(c<0)return null;let l=o*this.direction.dot(gh.cross(ds));if(l<0||c+l>a)return null;let h=-o*ds.dot(bh);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Re=class i{constructor(e,t,n,s,r,a,o,c,l,h,u,d,f,g,v,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,h,u,d,f,g,v,m)}set(e,t,n,s,r,a,o,c,l,h,u,d,f,g,v,m){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=g,p[11]=v,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/yr.setFromMatrixColumn(e,0).length(),r=1/yr.setFromMatrixColumn(e,1).length(),a=1/yr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=a*h,f=a*u,g=o*h,v=o*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=f+g*l,t[5]=d-v*l,t[9]=-o*c,t[2]=v-d*l,t[6]=g+f*l,t[10]=a*c}else if(e.order==="YXZ"){let d=c*h,f=c*u,g=l*h,v=l*u;t[0]=d+v*o,t[4]=g*o-f,t[8]=a*l,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-g,t[6]=v+d*o,t[10]=a*c}else if(e.order==="ZXY"){let d=c*h,f=c*u,g=l*h,v=l*u;t[0]=d-v*o,t[4]=-a*u,t[8]=g+f*o,t[1]=f+g*o,t[5]=a*h,t[9]=v-d*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let d=a*h,f=a*u,g=o*h,v=o*u;t[0]=c*h,t[4]=g*l-f,t[8]=d*l+v,t[1]=c*u,t[5]=v*l+d,t[9]=f*l-g,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let d=a*c,f=a*l,g=o*c,v=o*l;t[0]=c*h,t[4]=v-d*u,t[8]=g*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=f*u+g,t[10]=d-v*u}else if(e.order==="XZY"){let d=a*c,f=a*l,g=o*c,v=o*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=d*u+v,t[5]=a*h,t[9]=f*u-g,t[2]=g*u-f,t[6]=o*h,t[10]=v*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Gb,e,Vb)}lookAt(e,t,n){let s=this.elements;return Wn.subVectors(e,t),Wn.lengthSq()===0&&(Wn.z=1),Wn.normalize(),fs.crossVectors(n,Wn),fs.lengthSq()===0&&(Math.abs(n.z)===1?Wn.x+=1e-4:Wn.z+=1e-4,Wn.normalize(),fs.crossVectors(n,Wn)),fs.normalize(),Fo.crossVectors(Wn,fs),s[0]=fs.x,s[4]=Fo.x,s[8]=Wn.x,s[1]=fs.y,s[5]=Fo.y,s[9]=Wn.y,s[2]=fs.z,s[6]=Fo.z,s[10]=Wn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],v=n[6],m=n[10],p=n[14],x=n[3],b=n[7],y=n[11],S=n[15],w=s[0],E=s[4],L=s[8],_=s[12],M=s[1],O=s[5],I=s[9],V=s[13],C=s[2],U=s[6],H=s[10],Y=s[14],$=s[3],K=s[7],J=s[11],he=s[15];return r[0]=a*w+o*M+c*C+l*$,r[4]=a*E+o*O+c*U+l*K,r[8]=a*L+o*I+c*H+l*J,r[12]=a*_+o*V+c*Y+l*he,r[1]=h*w+u*M+d*C+f*$,r[5]=h*E+u*O+d*U+f*K,r[9]=h*L+u*I+d*H+f*J,r[13]=h*_+u*V+d*Y+f*he,r[2]=g*w+v*M+m*C+p*$,r[6]=g*E+v*O+m*U+p*K,r[10]=g*L+v*I+m*H+p*J,r[14]=g*_+v*V+m*Y+p*he,r[3]=x*w+b*M+y*C+S*$,r[7]=x*E+b*O+y*U+S*K,r[11]=x*L+b*I+y*H+S*J,r[15]=x*_+b*V+y*Y+S*he,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],u=e[6],d=e[10],f=e[14],g=e[3],v=e[7],m=e[11],p=e[15];return g*(+r*c*u-s*l*u-r*o*d+n*l*d+s*o*f-n*c*f)+v*(+t*c*f-t*l*d+r*a*d-s*a*f+s*l*h-r*c*h)+m*(+t*l*u-t*o*f-r*a*u+n*a*f+r*o*h-n*l*h)+p*(-s*o*h-t*c*u+t*o*d+s*a*u-n*a*d+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],u=e[9],d=e[10],f=e[11],g=e[12],v=e[13],m=e[14],p=e[15],x=u*m*l-v*d*l+v*c*f-o*m*f-u*c*p+o*d*p,b=g*d*l-h*m*l-g*c*f+a*m*f+h*c*p-a*d*p,y=h*v*l-g*u*l+g*o*f-a*v*f-h*o*p+a*u*p,S=g*u*c-h*v*c-g*o*d+a*v*d+h*o*m-a*u*m,w=t*x+n*b+s*y+r*S;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let E=1/w;return e[0]=x*E,e[1]=(v*d*r-u*m*r-v*s*f+n*m*f+u*s*p-n*d*p)*E,e[2]=(o*m*r-v*c*r+v*s*l-n*m*l-o*s*p+n*c*p)*E,e[3]=(u*c*r-o*d*r-u*s*l+n*d*l+o*s*f-n*c*f)*E,e[4]=b*E,e[5]=(h*m*r-g*d*r+g*s*f-t*m*f-h*s*p+t*d*p)*E,e[6]=(g*c*r-a*m*r-g*s*l+t*m*l+a*s*p-t*c*p)*E,e[7]=(a*d*r-h*c*r+h*s*l-t*d*l-a*s*f+t*c*f)*E,e[8]=y*E,e[9]=(g*u*r-h*v*r-g*n*f+t*v*f+h*n*p-t*u*p)*E,e[10]=(a*v*r-g*o*r+g*n*l-t*v*l-a*n*p+t*o*p)*E,e[11]=(h*o*r-a*u*r-h*n*l+t*u*l+a*n*f-t*o*f)*E,e[12]=S*E,e[13]=(h*v*s-g*u*s+g*n*d-t*v*d-h*n*m+t*u*m)*E,e[14]=(g*o*s-a*v*s-g*n*c+t*v*c+a*n*m-t*o*m)*E,e[15]=(a*u*s-h*o*s+h*n*c-t*u*c-a*n*d+t*o*d)*E,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+n,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,h=a+a,u=o+o,d=r*l,f=r*h,g=r*u,v=a*h,m=a*u,p=o*u,x=c*l,b=c*h,y=c*u,S=n.x,w=n.y,E=n.z;return s[0]=(1-(v+p))*S,s[1]=(f+y)*S,s[2]=(g-b)*S,s[3]=0,s[4]=(f-y)*w,s[5]=(1-(d+p))*w,s[6]=(m+x)*w,s[7]=0,s[8]=(g+b)*E,s[9]=(m-x)*E,s[10]=(1-(d+v))*E,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=yr.set(s[0],s[1],s[2]).length(),a=yr.set(s[4],s[5],s[6]).length(),o=yr.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],ui.copy(this);let l=1/r,h=1/a,u=1/o;return ui.elements[0]*=l,ui.elements[1]*=l,ui.elements[2]*=l,ui.elements[4]*=h,ui.elements[5]*=h,ui.elements[6]*=h,ui.elements[8]*=u,ui.elements[9]*=u,ui.elements[10]*=u,t.setFromRotationMatrix(ui),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=ji){let c=this.elements,l=2*r/(t-e),h=2*r/(n-s),u=(t+e)/(t-e),d=(n+s)/(n-s),f,g;if(o===ji)f=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===bc)f=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=ji){let c=this.elements,l=1/(t-e),h=1/(n-s),u=1/(a-r),d=(t+e)*l,f=(n+s)*h,g,v;if(o===ji)g=(a+r)*u,v=-2*u;else if(o===bc)g=r*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-d,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=v,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},yr=new R,ui=new Re,Gb=new R(0,0,0),Vb=new R(1,1,1),fs=new R,Fo=new R,Wn=new R,pp=new Re,mp=new Ft,Mc=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin($t(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-$t(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin($t(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-$t(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin($t(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-$t(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return pp.makeRotationFromQuaternion(e),this.setFromRotationMatrix(pp,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return mp.setFromEuler(this),this.setFromQuaternion(mp,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Mc.DEFAULT_ORDER="XYZ";var Na=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Wb=0,gp=new R,_r=new Ft,Bi=new Re,zo=new R,_a=new R,Xb=new R,jb=new Ft,bp=new R(1,0,0),xp=new R(0,1,0),vp=new R(0,0,1),qb={type:"added"},Yb={type:"removed"},Xt=class i extends _i{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Wb++}),this.uuid=ni(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new R,t=new Mc,n=new Ft,s=new R(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Re},normalMatrix:{value:new at}}),this.matrix=new Re,this.matrixWorld=new Re,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Na,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return _r.setFromAxisAngle(e,t),this.quaternion.multiply(_r),this}rotateOnWorldAxis(e,t){return _r.setFromAxisAngle(e,t),this.quaternion.premultiply(_r),this}rotateX(e){return this.rotateOnAxis(bp,e)}rotateY(e){return this.rotateOnAxis(xp,e)}rotateZ(e){return this.rotateOnAxis(vp,e)}translateOnAxis(e,t){return gp.copy(e).applyQuaternion(this.quaternion),this.position.add(gp.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(bp,e)}translateY(e){return this.translateOnAxis(xp,e)}translateZ(e){return this.translateOnAxis(vp,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Bi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?zo.copy(e):zo.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),_a.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Bi.lookAt(_a,zo,this.up):Bi.lookAt(zo,_a,this.up),this.quaternion.setFromRotationMatrix(Bi),s&&(Bi.extractRotation(s.matrixWorld),_r.setFromRotationMatrix(Bi),this.quaternion.premultiply(_r.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(qb)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Yb)),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Bi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Bi.multiply(e.parent.matrixWorld)),e.applyMatrix4(Bi),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_a,e,Xb),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_a,jb,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++){let r=t[n];(r.matrixWorldAutoUpdate===!0||e===!0)&&r.updateMatrixWorld(e)}}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++){let o=s[r];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(e.shapes,u)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),f=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};Xt.DEFAULT_UP=new R(0,1,0);Xt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Xt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var di=new R,Hi=new R,xh=new R,Gi=new R,Mr=new R,wr=new R,yp=new R,vh=new R,yh=new R,_h=new R,Bo=!1,$s=class i{constructor(e=new R,t=new R,n=new R){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),di.subVectors(e,t),s.cross(di);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){di.subVectors(s,t),Hi.subVectors(n,t),xh.subVectors(e,t);let a=di.dot(di),o=di.dot(Hi),c=di.dot(xh),l=Hi.dot(Hi),h=Hi.dot(xh),u=a*l-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(l*c-o*h)*d,g=(a*h-o*c)*d;return r.set(1-f-g,g,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Gi)===null?!1:Gi.x>=0&&Gi.y>=0&&Gi.x+Gi.y<=1}static getUV(e,t,n,s,r,a,o,c){return Bo===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Bo=!0),this.getInterpolation(e,t,n,s,r,a,o,c)}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,Gi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Gi.x),c.addScaledVector(a,Gi.y),c.addScaledVector(o,Gi.z),c)}static isFrontFacing(e,t,n,s){return di.subVectors(n,t),Hi.subVectors(e,t),di.cross(Hi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return di.subVectors(this.c,this.b),Hi.subVectors(this.a,this.b),di.cross(Hi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getUV(e,t,n,s,r){return Bo===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Bo=!0),i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;Mr.subVectors(s,n),wr.subVectors(r,n),vh.subVectors(e,n);let c=Mr.dot(vh),l=wr.dot(vh);if(c<=0&&l<=0)return t.copy(n);yh.subVectors(e,s);let h=Mr.dot(yh),u=wr.dot(yh);if(h>=0&&u<=h)return t.copy(s);let d=c*u-h*l;if(d<=0&&c>=0&&h<=0)return a=c/(c-h),t.copy(n).addScaledVector(Mr,a);_h.subVectors(e,r);let f=Mr.dot(_h),g=wr.dot(_h);if(g>=0&&f<=g)return t.copy(r);let v=f*l-c*g;if(v<=0&&l>=0&&g<=0)return o=l/(l-g),t.copy(n).addScaledVector(wr,o);let m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return yp.subVectors(r,s),o=(u-h)/(u-h+(f-g)),t.copy(s).addScaledVector(yp,o);let p=1/(m+v+d);return a=v*p,o=d*p,t.copy(n).addScaledVector(Mr,a).addScaledVector(wr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},L0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ps={h:0,s:0,l:0},Ho={h:0,s:0,l:0};function Mh(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Ae=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=tt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,pt.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=pt.workingColorSpace){return this.r=e,this.g=t,this.b=n,pt.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=pt.workingColorSpace){if(e=Fu(e,1),t=$t(t,0,1),n=$t(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Mh(a,r,e+1/3),this.g=Mh(a,r,e),this.b=Mh(a,r,e-1/3)}return pt.toWorkingColorSpace(this,s),this}setStyle(e,t=tt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=tt){let n=L0[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Or(e.r),this.g=Or(e.g),this.b=Or(e.b),this}copyLinearToSRGB(e){return this.r=hh(e.r),this.g=hh(e.g),this.b=hh(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=tt){return pt.fromWorkingColorSpace(Ln.copy(this),e),Math.round($t(Ln.r*255,0,255))*65536+Math.round($t(Ln.g*255,0,255))*256+Math.round($t(Ln.b*255,0,255))}getHexString(e=tt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=pt.workingColorSpace){pt.fromWorkingColorSpace(Ln.copy(this),t);let n=Ln.r,s=Ln.g,r=Ln.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let u=a-o;switch(l=h<=.5?u/(a+o):u/(2-a-o),a){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=pt.workingColorSpace){return pt.fromWorkingColorSpace(Ln.copy(this),t),e.r=Ln.r,e.g=Ln.g,e.b=Ln.b,e}getStyle(e=tt){pt.fromWorkingColorSpace(Ln.copy(this),e);let t=Ln.r,n=Ln.g,s=Ln.b;return e!==tt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(ps),this.setHSL(ps.h+e,ps.s+t,ps.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ps),e.getHSL(Ho);let n=Aa(ps.h,Ho.h,t),s=Aa(ps.s,Ho.s,t),r=Aa(ps.l,Ho.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ln=new Ae;Ae.NAMES=L0;var Kb=0,Hn=class extends _i{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Kb++}),this.uuid=ni(),this.name="",this.type="Material",this.blending=bs,this.side=Bn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Bh,this.blendDst=Hh,this.blendEquation=ei,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ae(0,0,0),this.blendAlpha=0,this.depthFunc=dc,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=op,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=mr,this.stencilZFail=mr,this.stencilZPass=mr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==bs&&(n.blending=this.blending),this.side!==Bn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Bh&&(n.blendSrc=this.blendSrc),this.blendDst!==Hh&&(n.blendDst=this.blendDst),this.blendEquation!==ei&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==dc&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==op&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==mr&&(n.stencilFail=this.stencilFail),this.stencilZFail!==mr&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==mr&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},tn=class extends Hn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ae(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=x0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Xi=Zb();function Zb(){let i=new ArrayBuffer(4),e=new Float32Array(i),t=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let c=0;c<256;++c){let l=c-127;l<-27?(n[c]=0,n[c|256]=32768,s[c]=24,s[c|256]=24):l<-14?(n[c]=1024>>-l-14,n[c|256]=1024>>-l-14|32768,s[c]=-l-1,s[c|256]=-l-1):l<=15?(n[c]=l+15<<10,n[c|256]=l+15<<10|32768,s[c]=13,s[c|256]=13):l<128?(n[c]=31744,n[c|256]=64512,s[c]=24,s[c|256]=24):(n[c]=31744,n[c|256]=64512,s[c]=13,s[c|256]=13)}let r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let c=1;c<1024;++c){let l=c<<13,h=0;for(;!(l&8388608);)l<<=1,h-=8388608;l&=-8388609,h+=947912704,r[c]=l|h}for(let c=1024;c<2048;++c)r[c]=939524096+(c-1024<<13);for(let c=1;c<31;++c)a[c]=c<<23;a[31]=1199570944,a[32]=2147483648;for(let c=33;c<63;++c)a[c]=2147483648+(c-32<<23);a[63]=3347054592;for(let c=1;c<64;++c)c!==32&&(o[c]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:a,offsetTable:o}}function Jb(i){Math.abs(i)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),i=$t(i,-65504,65504),Xi.floatView[0]=i;let e=Xi.uint32View[0],t=e>>23&511;return Xi.baseTable[t]+((e&8388607)>>Xi.shiftTable[t])}function Qb(i){let e=i>>10;return Xi.uint32View[0]=Xi.mantissaTable[Xi.offsetTable[e]+(i&1023)]+Xi.exponentTable[e],Xi.floatView[0]}var eo={toHalfFloat:Jb,fromHalfFloat:Qb},on=new R,Go=new de,xt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Vh,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=jn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Go.fromBufferAttribute(this,t),Go.applyMatrix3(e),this.setXY(t,Go.x,Go.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.applyMatrix3(e),this.setXYZ(t,on.x,on.y,on.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.applyMatrix4(e),this.setXYZ(t,on.x,on.y,on.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.applyNormalMatrix(e),this.setXYZ(t,on.x,on.y,on.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.transformDirection(e),this.setXYZ(t,on.x,on.y,on.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=vi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=_t(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=vi(t,this.array)),t}setX(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=vi(t,this.array)),t}setY(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=vi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=vi(t,this.array)),t}setW(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array),s=_t(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array),s=_t(s,this.array),r=_t(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Vh&&(e.usage=this.usage),e}};var wc=class extends xt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Sc=class extends xt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Ke=class extends xt{constructor(e,t,n){super(new Float32Array(e),t,n)}};var $b=0,$n=new Re,wh=new Xt,Sr=new R,Xn=new Tn,Ma=new Tn,Sn=new R,lt=class i extends _i{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:$b++}),this.uuid=ni(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(C0(e)?Sc:wc)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new at().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return $n.makeRotationFromQuaternion(e),this.applyMatrix4($n),this}rotateX(e){return $n.makeRotationX(e),this.applyMatrix4($n),this}rotateY(e){return $n.makeRotationY(e),this.applyMatrix4($n),this}rotateZ(e){return $n.makeRotationZ(e),this.applyMatrix4($n),this}translate(e,t,n){return $n.makeTranslation(e,t,n),this.applyMatrix4($n),this}scale(e,t,n){return $n.makeScale(e,t,n),this.applyMatrix4($n),this}lookAt(e){return wh.lookAt(e),wh.updateMatrix(),this.applyMatrix4(wh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Sr).negate(),this.translate(Sr.x,Sr.y,Sr.z),this}setFromPoints(e){let t=[];for(let n=0,s=e.length;n<s;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new Ke(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Tn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new R(-1/0,-1/0,-1/0),new R(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Xn.setFromBufferAttribute(r),this.morphTargetsRelative?(Sn.addVectors(this.boundingBox.min,Xn.min),this.boundingBox.expandByPoint(Sn),Sn.addVectors(this.boundingBox.max,Xn.max),this.boundingBox.expandByPoint(Sn)):(this.boundingBox.expandByPoint(Xn.min),this.boundingBox.expandByPoint(Xn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new qn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new R,1/0);return}if(e){let n=this.boundingSphere.center;if(Xn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Ma.setFromBufferAttribute(o),this.morphTargetsRelative?(Sn.addVectors(Xn.min,Ma.min),Xn.expandByPoint(Sn),Sn.addVectors(Xn.max,Ma.max),Xn.expandByPoint(Sn)):(Xn.expandByPoint(Ma.min),Xn.expandByPoint(Ma.max))}Xn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Sn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Sn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Sn.fromBufferAttribute(o,l),c&&(Sr.fromBufferAttribute(e,l),Sn.add(Sr)),s=Math.max(s,n.distanceToSquared(Sn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.array,s=t.position.array,r=t.normal.array,a=t.uv.array,o=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new xt(new Float32Array(4*o),4));let c=this.getAttribute("tangent").array,l=[],h=[];for(let M=0;M<o;M++)l[M]=new R,h[M]=new R;let u=new R,d=new R,f=new R,g=new de,v=new de,m=new de,p=new R,x=new R;function b(M,O,I){u.fromArray(s,M*3),d.fromArray(s,O*3),f.fromArray(s,I*3),g.fromArray(a,M*2),v.fromArray(a,O*2),m.fromArray(a,I*2),d.sub(u),f.sub(u),v.sub(g),m.sub(g);let V=1/(v.x*m.y-m.x*v.y);isFinite(V)&&(p.copy(d).multiplyScalar(m.y).addScaledVector(f,-v.y).multiplyScalar(V),x.copy(f).multiplyScalar(v.x).addScaledVector(d,-m.x).multiplyScalar(V),l[M].add(p),l[O].add(p),l[I].add(p),h[M].add(x),h[O].add(x),h[I].add(x))}let y=this.groups;y.length===0&&(y=[{start:0,count:n.length}]);for(let M=0,O=y.length;M<O;++M){let I=y[M],V=I.start,C=I.count;for(let U=V,H=V+C;U<H;U+=3)b(n[U+0],n[U+1],n[U+2])}let S=new R,w=new R,E=new R,L=new R;function _(M){E.fromArray(r,M*3),L.copy(E);let O=l[M];S.copy(O),S.sub(E.multiplyScalar(E.dot(O))).normalize(),w.crossVectors(L,O);let V=w.dot(h[M])<0?-1:1;c[M*4]=S.x,c[M*4+1]=S.y,c[M*4+2]=S.z,c[M*4+3]=V}for(let M=0,O=y.length;M<O;++M){let I=y[M],V=I.start,C=I.count;for(let U=V,H=V+C;U<H;U+=3)_(n[U+0]),_(n[U+1]),_(n[U+2])}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new xt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new R,r=new R,a=new R,o=new R,c=new R,l=new R,h=new R,u=new R;if(e)for(let d=0,f=e.count;d<f;d+=3){let g=e.getX(d+0),v=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,g),c.fromBufferAttribute(n,v),l.fromBufferAttribute(n,m),o.add(h),c.add(h),l.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(v,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Sn.fromBufferAttribute(e,t),Sn.normalize(),e.setXYZ(t,Sn.x,Sn.y,Sn.z)}toNonIndexed(){function e(o,c){let l=o.array,h=o.itemSize,u=o.normalized,d=new l.constructor(c.length*h),f=0,g=0;for(let v=0,m=c.length;v<m;v++){o.isInterleavedBufferAttribute?f=c[v]*o.data.stride+o.offset:f=c[v]*h;for(let p=0;p<h;p++)d[g++]=l[f++]}return new xt(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,u=l.length;h<u;h++){let d=l[h],f=e(d,n);c.push(f)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){let f=l[u];h.push(f.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],u=r[l];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,h=a.length;l<h;l++){let u=a[l];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},_p=new Re,Ks=new Zi,Vo=new qn,Mp=new R,Er=new R,Tr=new R,Ar=new R,Sh=new R,Wo=new R,Xo=new de,jo=new de,qo=new de,wp=new R,Sp=new R,Ep=new R,Yo=new R,Ko=new R,Te=class extends Xt{constructor(e=new lt,t=new tn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){Wo.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=o[c],u=r[c];h!==0&&(Sh.fromBufferAttribute(u,e),a?Wo.addScaledVector(Sh,h):Wo.addScaledVector(Sh.sub(t),h))}t.add(Wo)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Vo.copy(n.boundingSphere),Vo.applyMatrix4(r),Ks.copy(e.ray).recast(e.near),!(Vo.containsPoint(Ks.origin)===!1&&(Ks.intersectSphere(Vo,Mp)===null||Ks.origin.distanceToSquared(Mp)>(e.far-e.near)**2))&&(_p.copy(r).invert(),Ks.copy(e.ray).applyMatrix4(_p),!(n.boundingBox!==null&&Ks.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ks)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=d.length;g<v;g++){let m=d[g],p=a[m.materialIndex],x=Math.max(m.start,f.start),b=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let y=x,S=b;y<S;y+=3){let w=o.getX(y),E=o.getX(y+1),L=o.getX(y+2);s=Zo(this,p,e,n,l,h,u,w,E,L),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){let x=o.getX(m),b=o.getX(m+1),y=o.getX(m+2);s=Zo(this,a,e,n,l,h,u,x,b,y),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let g=0,v=d.length;g<v;g++){let m=d[g],p=a[m.materialIndex],x=Math.max(m.start,f.start),b=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let y=x,S=b;y<S;y+=3){let w=y,E=y+1,L=y+2;s=Zo(this,p,e,n,l,h,u,w,E,L),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,f.start),v=Math.min(c.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){let x=m,b=m+1,y=m+2;s=Zo(this,a,e,n,l,h,u,x,b,y),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function ex(i,e,t,n,s,r,a,o){let c;if(e.side===cn?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===Bn,o),c===null)return null;Ko.copy(o),Ko.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Ko);return l<t.near||l>t.far?null:{distance:l,point:Ko.clone(),object:i}}function Zo(i,e,t,n,s,r,a,o,c,l){i.getVertexPosition(o,Er),i.getVertexPosition(c,Tr),i.getVertexPosition(l,Ar);let h=ex(i,e,t,n,Er,Tr,Ar,Yo);if(h){s&&(Xo.fromBufferAttribute(s,o),jo.fromBufferAttribute(s,c),qo.fromBufferAttribute(s,l),h.uv=$s.getInterpolation(Yo,Er,Tr,Ar,Xo,jo,qo,new de)),r&&(Xo.fromBufferAttribute(r,o),jo.fromBufferAttribute(r,c),qo.fromBufferAttribute(r,l),h.uv1=$s.getInterpolation(Yo,Er,Tr,Ar,Xo,jo,qo,new de),h.uv2=h.uv1),a&&(wp.fromBufferAttribute(a,o),Sp.fromBufferAttribute(a,c),Ep.fromBufferAttribute(a,l),h.normal=$s.getInterpolation(Yo,Er,Tr,Ar,wp,Sp,Ep,new R),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:c,c:l,normal:new R,materialIndex:0};$s.getNormal(Er,Tr,Ar,u.normal),h.face=u}return h}var nn=class i extends lt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],h=[],u=[],d=0,f=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,s,a,2),g("x","z","y",1,-1,e,n,-t,s,a,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Ke(l,3)),this.setAttribute("normal",new Ke(h,3)),this.setAttribute("uv",new Ke(u,2));function g(v,m,p,x,b,y,S,w,E,L,_){let M=y/E,O=S/L,I=y/2,V=S/2,C=w/2,U=E+1,H=L+1,Y=0,$=0,K=new R;for(let J=0;J<H;J++){let he=J*O-V;for(let fe=0;fe<U;fe++){let Z=fe*M-I;K[v]=Z*x,K[m]=he*b,K[p]=C,l.push(K.x,K.y,K.z),K[v]=0,K[m]=0,K[p]=w>0?1:-1,h.push(K.x,K.y,K.z),u.push(fe/E),u.push(1-J/L),Y+=1}}for(let J=0;J<L;J++)for(let he=0;he<E;he++){let fe=d+he+U*J,Z=d+he+U*(J+1),ue=d+(he+1)+U*(J+1),be=d+(he+1)+U*J;c.push(fe,Z,be),c.push(Z,ue,be),$+=6}o.addGroup(f,$,_),f+=$,d+=Y}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Gr(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function kn(i){let e={};for(let t=0;t<i.length;t++){let n=Gr(i[t]);for(let s in n)e[s]=n[s]}return e}function tx(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function I0(i){return i.getRenderTarget()===null?i.outputColorSpace:pt.workingColorSpace}var sn={clone:Gr,merge:kn},nx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ix=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,vt=class extends Hn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=nx,this.fragmentShader=ix,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Gr(e.uniforms),this.uniformsGroups=tx(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Ec=class extends Xt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Re,this.projectionMatrix=new Re,this.projectionMatrixInverse=new Re,this.coordinateSystem=ji}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},en=class extends Ec{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Hr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Nr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Hr*2*Math.atan(Math.tan(Nr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Nr*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Rr=-90,Pr=1,Yh=class extends Xt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new en(Rr,Pr,e,t);s.layers=this.layers,this.add(s);let r=new en(Rr,Pr,e,t);r.layers=this.layers,this.add(r);let a=new en(Rr,Pr,e,t);a.layers=this.layers,this.add(a);let o=new en(Rr,Pr,e,t);o.layers=this.layers,this.add(o);let c=new en(Rr,Pr,e,t);c.layers=this.layers,this.add(c);let l=new en(Rr,Pr,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===ji)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===bc)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=v,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Tc=class extends ln{constructor(e,t,n,s,r,a,o,c,l,h){e=e!==void 0?e:[],t=t!==void 0?t:Fr,super(e,t,n,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Kh=class extends It{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];t.encoding!==void 0&&(Ra("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),t.colorSpace=t.encoding===tr?tt:ti),this.texture=new Tc(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Lt}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new nn(5,5,5),r=new vt({name:"CubemapFromEquirect",uniforms:Gr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:cn,blending:pn});r.uniforms.tEquirect.value=t;let a=new Te(s,r),o=t.minFilter;return t.minFilter===Ki&&(t.minFilter=Lt),new Yh(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,s){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},Eh=new R,sx=new R,rx=new at,Nn=class{constructor(e=new R(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Eh.subVectors(n,t).cross(sx.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(Eh),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||rx.getNormalMatrix(e),s=this.coplanarPoint(Eh).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Zs=new qn,Jo=new R,Oa=class{constructor(e=new Nn,t=new Nn,n=new Nn,s=new Nn,r=new Nn,a=new Nn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ji){let n=this.planes,s=e.elements,r=s[0],a=s[1],o=s[2],c=s[3],l=s[4],h=s[5],u=s[6],d=s[7],f=s[8],g=s[9],v=s[10],m=s[11],p=s[12],x=s[13],b=s[14],y=s[15];if(n[0].setComponents(c-r,d-l,m-f,y-p).normalize(),n[1].setComponents(c+r,d+l,m+f,y+p).normalize(),n[2].setComponents(c+a,d+h,m+g,y+x).normalize(),n[3].setComponents(c-a,d-h,m-g,y-x).normalize(),n[4].setComponents(c-o,d-u,m-v,y-b).normalize(),t===ji)n[5].setComponents(c+o,d+u,m+v,y+b).normalize();else if(t===bc)n[5].setComponents(o,u,v,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Zs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Zs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Zs)}intersectsSprite(e){return Zs.center.set(0,0,0),Zs.radius=.7071067811865476,Zs.applyMatrix4(e.matrixWorld),this.intersectsSphere(Zs)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Jo.x=s.normal.x>0?e.max.x:e.min.x,Jo.y=s.normal.y>0?e.max.y:e.min.y,Jo.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Jo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function D0(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function ax(i,e){let t=e.isWebGL2,n=new WeakMap;function s(l,h){let u=l.array,d=l.usage,f=u.byteLength,g=i.createBuffer();i.bindBuffer(h,g),i.bufferData(h,u,d),l.onUploadCallback();let v;if(u instanceof Float32Array)v=i.FLOAT;else if(u instanceof Uint16Array)if(l.isFloat16BufferAttribute)if(t)v=i.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else v=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)v=i.SHORT;else if(u instanceof Uint32Array)v=i.UNSIGNED_INT;else if(u instanceof Int32Array)v=i.INT;else if(u instanceof Int8Array)v=i.BYTE;else if(u instanceof Uint8Array)v=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)v=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:g,type:v,bytesPerElement:u.BYTES_PER_ELEMENT,version:l.version,size:f}}function r(l,h,u){let d=h.array,f=h._updateRange,g=h.updateRanges;if(i.bindBuffer(u,l),f.count===-1&&g.length===0&&i.bufferSubData(u,0,d),g.length!==0){for(let v=0,m=g.length;v<m;v++){let p=g[v];t?i.bufferSubData(u,p.start*d.BYTES_PER_ELEMENT,d,p.start,p.count):i.bufferSubData(u,p.start*d.BYTES_PER_ELEMENT,d.subarray(p.start,p.start+p.count))}h.clearUpdateRanges()}f.count!==-1&&(t?i.bufferSubData(u,f.offset*d.BYTES_PER_ELEMENT,d,f.offset,f.count):i.bufferSubData(u,f.offset*d.BYTES_PER_ELEMENT,d.subarray(f.offset,f.offset+f.count)),f.count=-1),h.onUploadCallback()}function a(l){return l.isInterleavedBufferAttribute&&(l=l.data),n.get(l)}function o(l){l.isInterleavedBufferAttribute&&(l=l.data);let h=n.get(l);h&&(i.deleteBuffer(h.buffer),n.delete(l))}function c(l,h){if(l.isGLBufferAttribute){let d=n.get(l);(!d||d.version<l.version)&&n.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}l.isInterleavedBufferAttribute&&(l=l.data);let u=n.get(l);if(u===void 0)n.set(l,s(l,h));else if(u.version<l.version){if(u.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(u.buffer,l,h),u.version=l.version}}return{get:a,remove:o,update:c}}var yt=class i extends lt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,h=c+1,u=e/o,d=t/c,f=[],g=[],v=[],m=[];for(let p=0;p<h;p++){let x=p*d-a;for(let b=0;b<l;b++){let y=b*u-r;g.push(y,-x,0),v.push(0,0,1),m.push(b/o),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let x=0;x<o;x++){let b=x+l*p,y=x+l*(p+1),S=x+1+l*(p+1),w=x+1+l*p;f.push(b,y,w),f.push(y,S,w)}this.setIndex(f),this.setAttribute("position",new Ke(g,3)),this.setAttribute("normal",new Ke(v,3)),this.setAttribute("uv",new Ke(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},ox=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,cx=`#ifdef USE_ALPHAHASH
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
#endif`,lx=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,hx=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ux=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,dx=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,fx=`#ifdef USE_AOMAP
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
#endif`,px=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,mx=`#ifdef USE_BATCHING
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
#endif`,gx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,bx=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,xx=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,vx=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,yx=`#ifdef USE_IRIDESCENCE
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
#endif`,_x=`#ifdef USE_BUMPMAP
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
#endif`,Mx=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,wx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Sx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ex=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Tx=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ax=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Rx=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,Px=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,Cx=`#define PI 3.141592653589793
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
} // validated`,Lx=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Ix=`vec3 transformedNormal = objectNormal;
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
#endif`,Dx=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,kx=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Nx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ox=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ux="gl_FragColor = linearToOutputTexel( gl_FragColor );",Fx=`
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
}`,zx=`#ifdef USE_ENVMAP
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
#endif`,Bx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Hx=`#ifdef USE_ENVMAP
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
#endif`,Gx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Vx=`#ifdef USE_ENVMAP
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
#endif`,Wx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Xx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,jx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,qx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Yx=`#ifdef USE_GRADIENTMAP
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
}`,Kx=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,Zx=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Jx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Qx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,$x=`uniform bool receiveShadow;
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
#endif`,ev=`#ifdef USE_ENVMAP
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
#endif`,tv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,nv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,iv=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,sv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,rv=`PhysicalMaterial material;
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
#endif`,av=`struct PhysicalMaterial {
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
}`,ov=`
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
#endif`,cv=`#if defined( RE_IndirectDiffuse )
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
#endif`,lv=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,hv=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,uv=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,dv=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,fv=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,pv=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,mv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,gv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,bv=`#if defined( USE_POINTS_UV )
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
#endif`,xv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,vv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,yv=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,_v=`#ifdef USE_MORPHNORMALS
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
#endif`,Mv=`#ifdef USE_MORPHTARGETS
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
#endif`,wv=`#ifdef USE_MORPHTARGETS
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
#endif`,Sv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Ev=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Tv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Av=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Rv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Pv=`#ifdef USE_NORMALMAP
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
#endif`,Cv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Lv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Iv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Dv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,kv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Nv=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Ov=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Uv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Fv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,zv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Bv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Hv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Gv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Vv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Wv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Xv=`float getShadowMask() {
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
}`,jv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,qv=`#ifdef USE_SKINNING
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
#endif`,Yv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Kv=`#ifdef USE_SKINNING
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
#endif`,Zv=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Jv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Qv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,$v=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,e1=`#ifdef USE_TRANSMISSION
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
#endif`,t1=`#ifdef USE_TRANSMISSION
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
#endif`,n1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,i1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,s1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,r1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,a1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,o1=`uniform sampler2D t2D;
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
}`,c1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,l1=`#ifdef ENVMAP_TYPE_CUBE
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
}`,h1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,u1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,d1=`#include <common>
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
}`,f1=`#if DEPTH_PACKING == 3200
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
}`,p1=`#define DISTANCE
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
}`,m1=`#define DISTANCE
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
}`,g1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,b1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,x1=`uniform float scale;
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
}`,v1=`uniform vec3 diffuse;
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
}`,y1=`#include <common>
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
}`,_1=`uniform vec3 diffuse;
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
}`,M1=`#define LAMBERT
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
}`,w1=`#define LAMBERT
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
}`,S1=`#define MATCAP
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
}`,E1=`#define MATCAP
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
}`,T1=`#define NORMAL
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
}`,A1=`#define NORMAL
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
}`,R1=`#define PHONG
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
}`,P1=`#define PHONG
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
}`,C1=`#define STANDARD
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
}`,L1=`#define STANDARD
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
}`,I1=`#define TOON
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
}`,D1=`#define TOON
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
}`,k1=`uniform float size;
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
}`,N1=`uniform vec3 diffuse;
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
}`,O1=`#include <common>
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
}`,U1=`uniform vec3 color;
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
}`,F1=`uniform float rotation;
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
}`,z1=`uniform vec3 diffuse;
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
}`,rt={alphahash_fragment:ox,alphahash_pars_fragment:cx,alphamap_fragment:lx,alphamap_pars_fragment:hx,alphatest_fragment:ux,alphatest_pars_fragment:dx,aomap_fragment:fx,aomap_pars_fragment:px,batching_pars_vertex:mx,batching_vertex:gx,begin_vertex:bx,beginnormal_vertex:xx,bsdfs:vx,iridescence_fragment:yx,bumpmap_pars_fragment:_x,clipping_planes_fragment:Mx,clipping_planes_pars_fragment:wx,clipping_planes_pars_vertex:Sx,clipping_planes_vertex:Ex,color_fragment:Tx,color_pars_fragment:Ax,color_pars_vertex:Rx,color_vertex:Px,common:Cx,cube_uv_reflection_fragment:Lx,defaultnormal_vertex:Ix,displacementmap_pars_vertex:Dx,displacementmap_vertex:kx,emissivemap_fragment:Nx,emissivemap_pars_fragment:Ox,colorspace_fragment:Ux,colorspace_pars_fragment:Fx,envmap_fragment:zx,envmap_common_pars_fragment:Bx,envmap_pars_fragment:Hx,envmap_pars_vertex:Gx,envmap_physical_pars_fragment:ev,envmap_vertex:Vx,fog_vertex:Wx,fog_pars_vertex:Xx,fog_fragment:jx,fog_pars_fragment:qx,gradientmap_pars_fragment:Yx,lightmap_fragment:Kx,lightmap_pars_fragment:Zx,lights_lambert_fragment:Jx,lights_lambert_pars_fragment:Qx,lights_pars_begin:$x,lights_toon_fragment:tv,lights_toon_pars_fragment:nv,lights_phong_fragment:iv,lights_phong_pars_fragment:sv,lights_physical_fragment:rv,lights_physical_pars_fragment:av,lights_fragment_begin:ov,lights_fragment_maps:cv,lights_fragment_end:lv,logdepthbuf_fragment:hv,logdepthbuf_pars_fragment:uv,logdepthbuf_pars_vertex:dv,logdepthbuf_vertex:fv,map_fragment:pv,map_pars_fragment:mv,map_particle_fragment:gv,map_particle_pars_fragment:bv,metalnessmap_fragment:xv,metalnessmap_pars_fragment:vv,morphcolor_vertex:yv,morphnormal_vertex:_v,morphtarget_pars_vertex:Mv,morphtarget_vertex:wv,normal_fragment_begin:Sv,normal_fragment_maps:Ev,normal_pars_fragment:Tv,normal_pars_vertex:Av,normal_vertex:Rv,normalmap_pars_fragment:Pv,clearcoat_normal_fragment_begin:Cv,clearcoat_normal_fragment_maps:Lv,clearcoat_pars_fragment:Iv,iridescence_pars_fragment:Dv,opaque_fragment:kv,packing:Nv,premultiplied_alpha_fragment:Ov,project_vertex:Uv,dithering_fragment:Fv,dithering_pars_fragment:zv,roughnessmap_fragment:Bv,roughnessmap_pars_fragment:Hv,shadowmap_pars_fragment:Gv,shadowmap_pars_vertex:Vv,shadowmap_vertex:Wv,shadowmask_pars_fragment:Xv,skinbase_vertex:jv,skinning_pars_vertex:qv,skinning_vertex:Yv,skinnormal_vertex:Kv,specularmap_fragment:Zv,specularmap_pars_fragment:Jv,tonemapping_fragment:Qv,tonemapping_pars_fragment:$v,transmission_fragment:e1,transmission_pars_fragment:t1,uv_pars_fragment:n1,uv_pars_vertex:i1,uv_vertex:s1,worldpos_vertex:r1,background_vert:a1,background_frag:o1,backgroundCube_vert:c1,backgroundCube_frag:l1,cube_vert:h1,cube_frag:u1,depth_vert:d1,depth_frag:f1,distanceRGBA_vert:p1,distanceRGBA_frag:m1,equirect_vert:g1,equirect_frag:b1,linedashed_vert:x1,linedashed_frag:v1,meshbasic_vert:y1,meshbasic_frag:_1,meshlambert_vert:M1,meshlambert_frag:w1,meshmatcap_vert:S1,meshmatcap_frag:E1,meshnormal_vert:T1,meshnormal_frag:A1,meshphong_vert:R1,meshphong_frag:P1,meshphysical_vert:C1,meshphysical_frag:L1,meshtoon_vert:I1,meshtoon_frag:D1,points_vert:k1,points_frag:N1,shadow_vert:O1,shadow_frag:U1,sprite_vert:F1,sprite_frag:z1},Ee={common:{diffuse:{value:new Ae(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new at},alphaMap:{value:null},alphaMapTransform:{value:new at},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new at}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new at}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new at}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new at},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new at},normalScale:{value:new de(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new at},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new at}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new at}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new at}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ae(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ae(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new at},alphaTest:{value:0},uvTransform:{value:new at}},sprite:{diffuse:{value:new Ae(16777215)},opacity:{value:1},center:{value:new de(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new at},alphaMap:{value:null},alphaMapTransform:{value:new at},alphaTest:{value:0}}},xi={basic:{uniforms:kn([Ee.common,Ee.specularmap,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.fog]),vertexShader:rt.meshbasic_vert,fragmentShader:rt.meshbasic_frag},lambert:{uniforms:kn([Ee.common,Ee.specularmap,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.fog,Ee.lights,{emissive:{value:new Ae(0)}}]),vertexShader:rt.meshlambert_vert,fragmentShader:rt.meshlambert_frag},phong:{uniforms:kn([Ee.common,Ee.specularmap,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.fog,Ee.lights,{emissive:{value:new Ae(0)},specular:{value:new Ae(1118481)},shininess:{value:30}}]),vertexShader:rt.meshphong_vert,fragmentShader:rt.meshphong_frag},standard:{uniforms:kn([Ee.common,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.roughnessmap,Ee.metalnessmap,Ee.fog,Ee.lights,{emissive:{value:new Ae(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:rt.meshphysical_vert,fragmentShader:rt.meshphysical_frag},toon:{uniforms:kn([Ee.common,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.gradientmap,Ee.fog,Ee.lights,{emissive:{value:new Ae(0)}}]),vertexShader:rt.meshtoon_vert,fragmentShader:rt.meshtoon_frag},matcap:{uniforms:kn([Ee.common,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.fog,{matcap:{value:null}}]),vertexShader:rt.meshmatcap_vert,fragmentShader:rt.meshmatcap_frag},points:{uniforms:kn([Ee.points,Ee.fog]),vertexShader:rt.points_vert,fragmentShader:rt.points_frag},dashed:{uniforms:kn([Ee.common,Ee.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:rt.linedashed_vert,fragmentShader:rt.linedashed_frag},depth:{uniforms:kn([Ee.common,Ee.displacementmap]),vertexShader:rt.depth_vert,fragmentShader:rt.depth_frag},normal:{uniforms:kn([Ee.common,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,{opacity:{value:1}}]),vertexShader:rt.meshnormal_vert,fragmentShader:rt.meshnormal_frag},sprite:{uniforms:kn([Ee.sprite,Ee.fog]),vertexShader:rt.sprite_vert,fragmentShader:rt.sprite_frag},background:{uniforms:{uvTransform:{value:new at},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:rt.background_vert,fragmentShader:rt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:rt.backgroundCube_vert,fragmentShader:rt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:rt.cube_vert,fragmentShader:rt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:rt.equirect_vert,fragmentShader:rt.equirect_frag},distanceRGBA:{uniforms:kn([Ee.common,Ee.displacementmap,{referencePosition:{value:new R},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:rt.distanceRGBA_vert,fragmentShader:rt.distanceRGBA_frag},shadow:{uniforms:kn([Ee.lights,Ee.fog,{color:{value:new Ae(0)},opacity:{value:1}}]),vertexShader:rt.shadow_vert,fragmentShader:rt.shadow_frag}};xi.physical={uniforms:kn([xi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new at},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new at},clearcoatNormalScale:{value:new de(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new at},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new at},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new at},sheen:{value:0},sheenColor:{value:new Ae(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new at},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new at},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new at},transmissionSamplerSize:{value:new de},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new at},attenuationDistance:{value:0},attenuationColor:{value:new Ae(0)},specularColor:{value:new Ae(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new at},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new at},anisotropyVector:{value:new de},anisotropyMap:{value:null},anisotropyMapTransform:{value:new at}}]),vertexShader:rt.meshphysical_vert,fragmentShader:rt.meshphysical_frag};var Qo={r:0,b:0,g:0};function B1(i,e,t,n,s,r,a){let o=new Ae(0),c=r===!0?0:1,l,h,u=null,d=0,f=null;function g(m,p){let x=!1,b=p.isScene===!0?p.background:null;b&&b.isTexture&&(b=(p.backgroundBlurriness>0?t:e).get(b)),b===null?v(o,c):b&&b.isColor&&(v(b,1),x=!0);let y=i.xr.getEnvironmentBlendMode();y==="additive"?n.buffers.color.setClear(0,0,0,1,a):y==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||x)&&i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil),b&&(b.isCubeTexture||b.mapping===el)?(h===void 0&&(h=new Te(new nn(1,1,1),new vt({name:"BackgroundCubeMaterial",uniforms:Gr(xi.backgroundCube.uniforms),vertexShader:xi.backgroundCube.vertexShader,fragmentShader:xi.backgroundCube.fragmentShader,side:cn,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(S,w,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),h.material.uniforms.envMap.value=b,h.material.uniforms.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=p.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,h.material.toneMapped=pt.getTransfer(b.colorSpace)!==Et,(u!==b||d!==b.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=b,d=b.version,f=i.toneMapping),h.layers.enableAll(),m.unshift(h,h.geometry,h.material,0,0,null)):b&&b.isTexture&&(l===void 0&&(l=new Te(new yt(2,2),new vt({name:"BackgroundMaterial",uniforms:Gr(xi.background.uniforms),vertexShader:xi.background.vertexShader,fragmentShader:xi.background.fragmentShader,side:Bn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=b,l.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,l.material.toneMapped=pt.getTransfer(b.colorSpace)!==Et,b.matrixAutoUpdate===!0&&b.updateMatrix(),l.material.uniforms.uvTransform.value.copy(b.matrix),(u!==b||d!==b.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,u=b,d=b.version,f=i.toneMapping),l.layers.enableAll(),m.unshift(l,l.geometry,l.material,0,0,null))}function v(m,p){m.getRGB(Qo,I0(i)),n.buffers.color.setClear(Qo.r,Qo.g,Qo.b,p,a)}return{getClearColor:function(){return o},setClearColor:function(m,p=1){o.set(m),c=p,v(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(m){c=m,v(o,c)},render:g}}function H1(i,e,t,n){let s=i.getParameter(i.MAX_VERTEX_ATTRIBS),r=n.isWebGL2?null:e.get("OES_vertex_array_object"),a=n.isWebGL2||r!==null,o={},c=m(null),l=c,h=!1;function u(C,U,H,Y,$){let K=!1;if(a){let J=v(Y,H,U);l!==J&&(l=J,f(l.object)),K=p(C,Y,H,$),K&&x(C,Y,H,$)}else{let J=U.wireframe===!0;(l.geometry!==Y.id||l.program!==H.id||l.wireframe!==J)&&(l.geometry=Y.id,l.program=H.id,l.wireframe=J,K=!0)}$!==null&&t.update($,i.ELEMENT_ARRAY_BUFFER),(K||h)&&(h=!1,L(C,U,H,Y),$!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get($).buffer))}function d(){return n.isWebGL2?i.createVertexArray():r.createVertexArrayOES()}function f(C){return n.isWebGL2?i.bindVertexArray(C):r.bindVertexArrayOES(C)}function g(C){return n.isWebGL2?i.deleteVertexArray(C):r.deleteVertexArrayOES(C)}function v(C,U,H){let Y=H.wireframe===!0,$=o[C.id];$===void 0&&($={},o[C.id]=$);let K=$[U.id];K===void 0&&(K={},$[U.id]=K);let J=K[Y];return J===void 0&&(J=m(d()),K[Y]=J),J}function m(C){let U=[],H=[],Y=[];for(let $=0;$<s;$++)U[$]=0,H[$]=0,Y[$]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:H,attributeDivisors:Y,object:C,attributes:{},index:null}}function p(C,U,H,Y){let $=l.attributes,K=U.attributes,J=0,he=H.getAttributes();for(let fe in he)if(he[fe].location>=0){let ue=$[fe],be=K[fe];if(be===void 0&&(fe==="instanceMatrix"&&C.instanceMatrix&&(be=C.instanceMatrix),fe==="instanceColor"&&C.instanceColor&&(be=C.instanceColor)),ue===void 0||ue.attribute!==be||be&&ue.data!==be.data)return!0;J++}return l.attributesNum!==J||l.index!==Y}function x(C,U,H,Y){let $={},K=U.attributes,J=0,he=H.getAttributes();for(let fe in he)if(he[fe].location>=0){let ue=K[fe];ue===void 0&&(fe==="instanceMatrix"&&C.instanceMatrix&&(ue=C.instanceMatrix),fe==="instanceColor"&&C.instanceColor&&(ue=C.instanceColor));let be={};be.attribute=ue,ue&&ue.data&&(be.data=ue.data),$[fe]=be,J++}l.attributes=$,l.attributesNum=J,l.index=Y}function b(){let C=l.newAttributes;for(let U=0,H=C.length;U<H;U++)C[U]=0}function y(C){S(C,0)}function S(C,U){let H=l.newAttributes,Y=l.enabledAttributes,$=l.attributeDivisors;H[C]=1,Y[C]===0&&(i.enableVertexAttribArray(C),Y[C]=1),$[C]!==U&&((n.isWebGL2?i:e.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](C,U),$[C]=U)}function w(){let C=l.newAttributes,U=l.enabledAttributes;for(let H=0,Y=U.length;H<Y;H++)U[H]!==C[H]&&(i.disableVertexAttribArray(H),U[H]=0)}function E(C,U,H,Y,$,K,J){J===!0?i.vertexAttribIPointer(C,U,H,$,K):i.vertexAttribPointer(C,U,H,Y,$,K)}function L(C,U,H,Y){if(n.isWebGL2===!1&&(C.isInstancedMesh||Y.isInstancedBufferGeometry)&&e.get("ANGLE_instanced_arrays")===null)return;b();let $=Y.attributes,K=H.getAttributes(),J=U.defaultAttributeValues;for(let he in K){let fe=K[he];if(fe.location>=0){let Z=$[he];if(Z===void 0&&(he==="instanceMatrix"&&C.instanceMatrix&&(Z=C.instanceMatrix),he==="instanceColor"&&C.instanceColor&&(Z=C.instanceColor)),Z!==void 0){let ue=Z.normalized,be=Z.itemSize,ke=t.get(Z);if(ke===void 0)continue;let Se=ke.buffer,He=ke.type,Le=ke.bytesPerElement,Pe=n.isWebGL2===!0&&(He===i.INT||He===i.UNSIGNED_INT||Z.gpuType===y0);if(Z.isInterleavedBufferAttribute){let Ye=Z.data,G=Ye.stride,N=Z.offset;if(Ye.isInstancedInterleavedBuffer){for(let k=0;k<fe.locationSize;k++)S(fe.location+k,Ye.meshPerAttribute);C.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=Ye.meshPerAttribute*Ye.count)}else for(let k=0;k<fe.locationSize;k++)y(fe.location+k);i.bindBuffer(i.ARRAY_BUFFER,Se);for(let k=0;k<fe.locationSize;k++)E(fe.location+k,be/fe.locationSize,He,ue,G*Le,(N+be/fe.locationSize*k)*Le,Pe)}else{if(Z.isInstancedBufferAttribute){for(let Ye=0;Ye<fe.locationSize;Ye++)S(fe.location+Ye,Z.meshPerAttribute);C.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let Ye=0;Ye<fe.locationSize;Ye++)y(fe.location+Ye);i.bindBuffer(i.ARRAY_BUFFER,Se);for(let Ye=0;Ye<fe.locationSize;Ye++)E(fe.location+Ye,be/fe.locationSize,He,ue,be*Le,be/fe.locationSize*Ye*Le,Pe)}}else if(J!==void 0){let ue=J[he];if(ue!==void 0)switch(ue.length){case 2:i.vertexAttrib2fv(fe.location,ue);break;case 3:i.vertexAttrib3fv(fe.location,ue);break;case 4:i.vertexAttrib4fv(fe.location,ue);break;default:i.vertexAttrib1fv(fe.location,ue)}}}}w()}function _(){I();for(let C in o){let U=o[C];for(let H in U){let Y=U[H];for(let $ in Y)g(Y[$].object),delete Y[$];delete U[H]}delete o[C]}}function M(C){if(o[C.id]===void 0)return;let U=o[C.id];for(let H in U){let Y=U[H];for(let $ in Y)g(Y[$].object),delete Y[$];delete U[H]}delete o[C.id]}function O(C){for(let U in o){let H=o[U];if(H[C.id]===void 0)continue;let Y=H[C.id];for(let $ in Y)g(Y[$].object),delete Y[$];delete H[C.id]}}function I(){V(),h=!0,l!==c&&(l=c,f(l.object))}function V(){c.geometry=null,c.program=null,c.wireframe=!1}return{setup:u,reset:I,resetDefaultState:V,dispose:_,releaseStatesOfGeometry:M,releaseStatesOfProgram:O,initAttributes:b,enableAttribute:y,disableUnusedAttributes:w}}function G1(i,e,t,n){let s=n.isWebGL2,r;function a(h){r=h}function o(h,u){i.drawArrays(r,h,u),t.update(u,r,1)}function c(h,u,d){if(d===0)return;let f,g;if(s)f=i,g="drawArraysInstanced";else if(f=e.get("ANGLE_instanced_arrays"),g="drawArraysInstancedANGLE",f===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}f[g](r,h,u,d),t.update(u,r,d)}function l(h,u,d){if(d===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<d;g++)this.render(h[g],u[g]);else{f.multiDrawArraysWEBGL(r,h,0,u,0,d);let g=0;for(let v=0;v<d;v++)g+=u[v];t.update(g,r,1)}}this.setMode=a,this.render=o,this.renderInstances=c,this.renderMultiDraw=l}function V1(i,e,t){let n;function s(){if(n!==void 0)return n;if(e.has("EXT_texture_filter_anisotropic")===!0){let E=e.get("EXT_texture_filter_anisotropic");n=i.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(E){if(E==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let a=typeof WebGL2RenderingContext<"u"&&i.constructor.name==="WebGL2RenderingContext",o=t.precision!==void 0?t.precision:"highp",c=r(o);c!==o&&(console.warn("THREE.WebGLRenderer:",o,"not supported, using",c,"instead."),o=c);let l=a||e.has("WEBGL_draw_buffers"),h=t.logarithmicDepthBuffer===!0,u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),d=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),v=i.getParameter(i.MAX_VERTEX_ATTRIBS),m=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),p=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),b=d>0,y=a||e.has("OES_texture_float"),S=b&&y,w=a?i.getParameter(i.MAX_SAMPLES):0;return{isWebGL2:a,drawBuffers:l,getMaxAnisotropy:s,getMaxPrecision:r,precision:o,logarithmicDepthBuffer:h,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:g,maxAttributes:v,maxVertexUniforms:m,maxVaryings:p,maxFragmentUniforms:x,vertexTextures:b,floatFragmentTextures:y,floatVertexTextures:S,maxSamples:w}}function W1(i){let e=this,t=null,n=0,s=!1,r=!1,a=new Nn,o=new at,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let g=u.clippingPlanes,v=u.clipIntersection,m=u.clipShadows,p=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):l();else{let x=r?0:n,b=x*4,y=p.clippingState||null;c.value=y,y=h(g,d,b,f);for(let S=0;S!==b;++S)y[S]=t[S];p.clippingState=y,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=x}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,g){let v=u!==null?u.length:0,m=null;if(v!==0){if(m=c.value,g!==!0||m===null){let p=f+v*4,x=d.matrixWorldInverse;o.getNormalMatrix(x),(m===null||m.length<p)&&(m=new Float32Array(p));for(let b=0,y=f;b!==v;++b,y+=4)a.copy(u[b]).applyMatrix4(x,o),a.normal.toArray(m,y),m[y+3]=a.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,m}}function X1(i){let e=new WeakMap;function t(a,o){return o===Ia?a.mapping=Fr:o===Gh&&(a.mapping=zr),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===Ia||o===Gh)if(e.has(a)){let c=e.get(a).texture;return t(c,a.mapping)}else{let c=a.image;if(c&&c.height>0){let l=new Kh(c.height/2);return l.fromEquirectangularTexture(i,a),e.set(a,l),a.addEventListener("dispose",s),t(l.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var _s=class extends Ec{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ir=4,Tp=[.125,.215,.35,.446,.526,.582],Qs=20,Th=new _s,Ap=new Ae,Ah=null,Rh=0,Ph=0,Js=(1+Math.sqrt(5))/2,Cr=1/Js,Rp=[new R(1,1,1),new R(-1,1,1),new R(1,1,-1),new R(-1,1,-1),new R(0,Js,Cr),new R(0,Js,-Cr),new R(Cr,0,Js),new R(-Cr,0,Js),new R(Js,Cr,0),new R(-Js,Cr,0)],Vr=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){Ah=this._renderer.getRenderTarget(),Rh=this._renderer.getActiveCubeFace(),Ph=this._renderer.getActiveMipmapLevel(),this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,n,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Lp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Cp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Ah,Rh,Ph),e.scissorTest=!1,$o(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Fr||e.mapping===zr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ah=this._renderer.getRenderTarget(),Rh=this._renderer.getActiveCubeFace(),Ph=this._renderer.getActiveMipmapLevel();let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Lt,minFilter:Lt,generateMipmaps:!1,type:Ut,format:In,colorSpace:Wt,depthBuffer:!1},s=Pp(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Pp(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=j1(r)),this._blurMaterial=q1(r,e,t)}return s}_compileMaterial(e){let t=new Te(this._lodPlanes[0],e);this._renderer.compile(t,Th)}_sceneToCubeUV(e,t,n,s){let o=new en(90,1,t,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(Ap),h.toneMapping=xs,h.autoClear=!1;let f=new tn({name:"PMREM.Background",side:cn,depthWrite:!1,depthTest:!1}),g=new Te(new nn,f),v=!1,m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,v=!0):(f.color.copy(Ap),v=!0);for(let p=0;p<6;p++){let x=p%3;x===0?(o.up.set(0,c[p],0),o.lookAt(l[p],0,0)):x===1?(o.up.set(0,0,c[p]),o.lookAt(0,l[p],0)):(o.up.set(0,c[p],0),o.lookAt(0,0,l[p]));let b=this._cubeSize;$o(s,x*b,p>2?b:0,b,b),h.setRenderTarget(s),v&&h.render(g,o),h.render(e,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=d,h.autoClear=u,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===Fr||e.mapping===zr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Lp()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Cp());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new Te(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;let c=this._cubeSize;$o(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(a,Th)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){let r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=Rp[(s-1)%Rp.length];this._blur(e,s-1,s,r,a)}t.autoClear=n}_blur(e,t,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){let c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new Te(this._lodPlanes[s],l),d=l.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Qs-1),v=r/g,m=isFinite(r)?1+Math.floor(h*v):Qs;m>Qs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Qs}`);let p=[],x=0;for(let E=0;E<Qs;++E){let L=E/v,_=Math.exp(-L*L/2);p.push(_),E===0?x+=_:E<m&&(x+=2*_)}for(let E=0;E<p.length;E++)p[E]=p[E]/x;d.envMap.value=e.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:b}=this;d.dTheta.value=g,d.mipInt.value=b-n;let y=this._sizeLods[s],S=3*y*(s>b-Ir?s-b+Ir:0),w=4*(this._cubeSize-y);$o(t,S,w,3*y,2*y),c.setRenderTarget(t),c.render(u,Th)}};function j1(i){let e=[],t=[],n=[],s=i,r=i-Ir+1+Tp.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);t.push(o);let c=1/o;a>i-Ir?c=Tp[a-i+Ir-1]:a===0&&(c=0),n.push(c);let l=1/(o-2),h=-l,u=1+l,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,v=3,m=2,p=1,x=new Float32Array(v*g*f),b=new Float32Array(m*g*f),y=new Float32Array(p*g*f);for(let w=0;w<f;w++){let E=w%3*2/3-1,L=w>2?0:-1,_=[E,L,0,E+2/3,L,0,E+2/3,L+1,0,E,L,0,E+2/3,L+1,0,E,L+1,0];x.set(_,v*g*w),b.set(d,m*g*w);let M=[w,w,w,w,w,w];y.set(M,p*g*w)}let S=new lt;S.setAttribute("position",new xt(x,v)),S.setAttribute("uv",new xt(b,m)),S.setAttribute("faceIndex",new xt(y,p)),e.push(S),s>Ir&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Pp(i,e,t){let n=new It(i,e,t);return n.texture.mapping=el,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function $o(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function q1(i,e,t){let n=new Float32Array(Qs),s=new R(0,1,0);return new vt({name:"SphericalGaussianBlur",defines:{n:Qs,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:zu(),fragmentShader:`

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
		`,blending:pn,depthTest:!1,depthWrite:!1})}function Cp(){return new vt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:zu(),fragmentShader:`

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
		`,blending:pn,depthTest:!1,depthWrite:!1})}function Lp(){return new vt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:zu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:pn,depthTest:!1,depthWrite:!1})}function zu(){return`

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
	`}function Y1(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){let c=o.mapping,l=c===Ia||c===Gh,h=c===Fr||c===zr;if(l||h)if(o.isRenderTargetTexture&&o.needsPMREMUpdate===!0){o.needsPMREMUpdate=!1;let u=e.get(o);return t===null&&(t=new Vr(i)),u=l?t.fromEquirectangular(o,u):t.fromCubemap(o,u),e.set(o,u),u.texture}else{if(e.has(o))return e.get(o).texture;{let u=o.image;if(l&&u&&u.height>0||h&&u&&s(u)){t===null&&(t=new Vr(i));let d=l?t.fromEquirectangular(o):t.fromCubemap(o);return e.set(o,d),o.addEventListener("dispose",r),d.texture}else return null}}}return o}function s(o){let c=0,l=6;for(let h=0;h<l;h++)o[h]!==void 0&&c++;return c===l}function r(o){let c=o.target;c.removeEventListener("dispose",r);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function K1(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(n){n.isWebGL2?(t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance")):(t("WEBGL_depth_texture"),t("OES_texture_float"),t("OES_texture_half_float"),t("OES_texture_half_float_linear"),t("OES_standard_derivatives"),t("OES_element_index_uint"),t("OES_vertex_array_object"),t("ANGLE_instanced_arrays")),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture")},get:function(n){let s=t(n);return s===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Z1(i,e,t,n){let s={},r=new WeakMap;function a(u){let d=u.target;d.index!==null&&e.remove(d.index);for(let g in d.attributes)e.remove(d.attributes[g]);for(let g in d.morphAttributes){let v=d.morphAttributes[g];for(let m=0,p=v.length;m<p;m++)e.remove(v[m])}d.removeEventListener("dispose",a),delete s[d.id];let f=r.get(d);f&&(e.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,t.memory.geometries++),d}function c(u){let d=u.attributes;for(let g in d)e.update(d[g],i.ARRAY_BUFFER);let f=u.morphAttributes;for(let g in f){let v=f[g];for(let m=0,p=v.length;m<p;m++)e.update(v[m],i.ARRAY_BUFFER)}}function l(u){let d=[],f=u.index,g=u.attributes.position,v=0;if(f!==null){let x=f.array;v=f.version;for(let b=0,y=x.length;b<y;b+=3){let S=x[b+0],w=x[b+1],E=x[b+2];d.push(S,w,w,E,E,S)}}else if(g!==void 0){let x=g.array;v=g.version;for(let b=0,y=x.length/3-1;b<y;b+=3){let S=b+0,w=b+1,E=b+2;d.push(S,w,w,E,E,S)}}else return;let m=new(C0(d)?Sc:wc)(d,1);m.version=v;let p=r.get(u);p&&e.remove(p),r.set(u,m)}function h(u){let d=r.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&l(u)}else l(u);return r.get(u)}return{get:o,update:c,getWireframeAttribute:h}}function J1(i,e,t,n){let s=n.isWebGL2,r;function a(f){r=f}let o,c;function l(f){o=f.type,c=f.bytesPerElement}function h(f,g){i.drawElements(r,g,o,f*c),t.update(g,r,1)}function u(f,g,v){if(v===0)return;let m,p;if(s)m=i,p="drawElementsInstanced";else if(m=e.get("ANGLE_instanced_arrays"),p="drawElementsInstancedANGLE",m===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[p](r,g,o,f*c,v),t.update(g,r,v)}function d(f,g,v){if(v===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<v;p++)this.render(f[p]/c,g[p]);else{m.multiDrawElementsWEBGL(r,g,0,o,f,0,v);let p=0;for(let x=0;x<v;x++)p+=g[x];t.update(p,r,1)}}this.setMode=a,this.setIndex=l,this.render=h,this.renderInstances=u,this.renderMultiDraw=d}function Q1(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function $1(i,e){return i[0]-e[0]}function ey(i,e){return Math.abs(e[1])-Math.abs(i[1])}function ty(i,e,t){let n={},s=new Float32Array(8),r=new WeakMap,a=new bt,o=[];for(let l=0;l<8;l++)o[l]=[l,0];function c(l,h,u){let d=l.morphTargetInfluences;if(e.isWebGL2===!0){let f=h.morphAttributes.position||h.morphAttributes.normal||h.morphAttributes.color,g=f!==void 0?f.length:0,v=r.get(h);if(v===void 0||v.count!==g){let C=function(){I.dispose(),r.delete(h),h.removeEventListener("dispose",C)};v!==void 0&&v.texture.dispose();let x=h.morphAttributes.position!==void 0,b=h.morphAttributes.normal!==void 0,y=h.morphAttributes.color!==void 0,S=h.morphAttributes.position||[],w=h.morphAttributes.normal||[],E=h.morphAttributes.color||[],L=0;x===!0&&(L=1),b===!0&&(L=2),y===!0&&(L=3);let _=h.attributes.position.count*L,M=1;_>e.maxTextureSize&&(M=Math.ceil(_/e.maxTextureSize),_=e.maxTextureSize);let O=new Float32Array(_*M*4*g),I=new _c(O,_,M,g);I.type=jn,I.needsUpdate=!0;let V=L*4;for(let U=0;U<g;U++){let H=S[U],Y=w[U],$=E[U],K=_*M*4*U;for(let J=0;J<H.count;J++){let he=J*V;x===!0&&(a.fromBufferAttribute(H,J),O[K+he+0]=a.x,O[K+he+1]=a.y,O[K+he+2]=a.z,O[K+he+3]=0),b===!0&&(a.fromBufferAttribute(Y,J),O[K+he+4]=a.x,O[K+he+5]=a.y,O[K+he+6]=a.z,O[K+he+7]=0),y===!0&&(a.fromBufferAttribute($,J),O[K+he+8]=a.x,O[K+he+9]=a.y,O[K+he+10]=a.z,O[K+he+11]=$.itemSize===4?a.w:1)}}v={count:g,texture:I,size:new de(_,M)},r.set(h,v),h.addEventListener("dispose",C)}let m=0;for(let x=0;x<d.length;x++)m+=d[x];let p=h.morphTargetsRelative?1:1-m;u.getUniforms().setValue(i,"morphTargetBaseInfluence",p),u.getUniforms().setValue(i,"morphTargetInfluences",d),u.getUniforms().setValue(i,"morphTargetsTexture",v.texture,t),u.getUniforms().setValue(i,"morphTargetsTextureSize",v.size)}else{let f=d===void 0?0:d.length,g=n[h.id];if(g===void 0||g.length!==f){g=[];for(let b=0;b<f;b++)g[b]=[b,0];n[h.id]=g}for(let b=0;b<f;b++){let y=g[b];y[0]=b,y[1]=d[b]}g.sort(ey);for(let b=0;b<8;b++)b<f&&g[b][1]?(o[b][0]=g[b][0],o[b][1]=g[b][1]):(o[b][0]=Number.MAX_SAFE_INTEGER,o[b][1]=0);o.sort($1);let v=h.morphAttributes.position,m=h.morphAttributes.normal,p=0;for(let b=0;b<8;b++){let y=o[b],S=y[0],w=y[1];S!==Number.MAX_SAFE_INTEGER&&w?(v&&h.getAttribute("morphTarget"+b)!==v[S]&&h.setAttribute("morphTarget"+b,v[S]),m&&h.getAttribute("morphNormal"+b)!==m[S]&&h.setAttribute("morphNormal"+b,m[S]),s[b]=w,p+=w):(v&&h.hasAttribute("morphTarget"+b)===!0&&h.deleteAttribute("morphTarget"+b),m&&h.hasAttribute("morphNormal"+b)===!0&&h.deleteAttribute("morphNormal"+b),s[b]=0)}let x=h.morphTargetsRelative?1:1-p;u.getUniforms().setValue(i,"morphTargetBaseInfluence",x),u.getUniforms().setValue(i,"morphTargetInfluences",s)}}return{update:c}}function ny(i,e,t,n){let s=new WeakMap;function r(c){let l=n.render.frame,h=c.geometry,u=e.get(c,h);if(s.get(u)!==l&&(e.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let d=c.skeleton;s.get(d)!==l&&(d.update(),s.set(d,l))}return u}function a(){s=new WeakMap}function o(c){let l=c.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:a}}var Wr=class extends ln{constructor(e,t,n,s,r,a,o,c,l,h){if(h=h!==void 0?h:er,h!==er&&h!==ys)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===er&&(n=ms),n===void 0&&h===ys&&(n=qi),super(null,s,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:Ct,this.minFilter=c!==void 0?c:Ct,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},k0=new ln,N0=new Wr(1,1);N0.compareFunction=P0;var O0=new _c,U0=new qh,F0=new Tc,Ip=[],Dp=[],kp=new Float32Array(16),Np=new Float32Array(9),Op=new Float32Array(4);function ea(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Ip[s];if(r===void 0&&(r=new Float32Array(s),Ip[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function mn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function gn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function il(i,e){let t=Dp[e];t===void 0&&(t=new Int32Array(e),Dp[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function iy(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function sy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(mn(t,e))return;i.uniform2fv(this.addr,e),gn(t,e)}}function ry(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(mn(t,e))return;i.uniform3fv(this.addr,e),gn(t,e)}}function ay(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(mn(t,e))return;i.uniform4fv(this.addr,e),gn(t,e)}}function oy(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(mn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),gn(t,e)}else{if(mn(t,n))return;Op.set(n),i.uniformMatrix2fv(this.addr,!1,Op),gn(t,n)}}function cy(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(mn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),gn(t,e)}else{if(mn(t,n))return;Np.set(n),i.uniformMatrix3fv(this.addr,!1,Np),gn(t,n)}}function ly(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(mn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),gn(t,e)}else{if(mn(t,n))return;kp.set(n),i.uniformMatrix4fv(this.addr,!1,kp),gn(t,n)}}function hy(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function uy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(mn(t,e))return;i.uniform2iv(this.addr,e),gn(t,e)}}function dy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(mn(t,e))return;i.uniform3iv(this.addr,e),gn(t,e)}}function fy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(mn(t,e))return;i.uniform4iv(this.addr,e),gn(t,e)}}function py(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function my(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(mn(t,e))return;i.uniform2uiv(this.addr,e),gn(t,e)}}function gy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(mn(t,e))return;i.uniform3uiv(this.addr,e),gn(t,e)}}function by(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(mn(t,e))return;i.uniform4uiv(this.addr,e),gn(t,e)}}function xy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r=this.type===i.SAMPLER_2D_SHADOW?N0:k0;t.setTexture2D(e||r,s)}function vy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||U0,s)}function yy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||F0,s)}function _y(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||O0,s)}function My(i){switch(i){case 5126:return iy;case 35664:return sy;case 35665:return ry;case 35666:return ay;case 35674:return oy;case 35675:return cy;case 35676:return ly;case 5124:case 35670:return hy;case 35667:case 35671:return uy;case 35668:case 35672:return dy;case 35669:case 35673:return fy;case 5125:return py;case 36294:return my;case 36295:return gy;case 36296:return by;case 35678:case 36198:case 36298:case 36306:case 35682:return xy;case 35679:case 36299:case 36307:return vy;case 35680:case 36300:case 36308:case 36293:return yy;case 36289:case 36303:case 36311:case 36292:return _y}}function wy(i,e){i.uniform1fv(this.addr,e)}function Sy(i,e){let t=ea(e,this.size,2);i.uniform2fv(this.addr,t)}function Ey(i,e){let t=ea(e,this.size,3);i.uniform3fv(this.addr,t)}function Ty(i,e){let t=ea(e,this.size,4);i.uniform4fv(this.addr,t)}function Ay(i,e){let t=ea(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Ry(i,e){let t=ea(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Py(i,e){let t=ea(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Cy(i,e){i.uniform1iv(this.addr,e)}function Ly(i,e){i.uniform2iv(this.addr,e)}function Iy(i,e){i.uniform3iv(this.addr,e)}function Dy(i,e){i.uniform4iv(this.addr,e)}function ky(i,e){i.uniform1uiv(this.addr,e)}function Ny(i,e){i.uniform2uiv(this.addr,e)}function Oy(i,e){i.uniform3uiv(this.addr,e)}function Uy(i,e){i.uniform4uiv(this.addr,e)}function Fy(i,e,t){let n=this.cache,s=e.length,r=il(t,s);mn(n,r)||(i.uniform1iv(this.addr,r),gn(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||k0,r[a])}function zy(i,e,t){let n=this.cache,s=e.length,r=il(t,s);mn(n,r)||(i.uniform1iv(this.addr,r),gn(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||U0,r[a])}function By(i,e,t){let n=this.cache,s=e.length,r=il(t,s);mn(n,r)||(i.uniform1iv(this.addr,r),gn(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||F0,r[a])}function Hy(i,e,t){let n=this.cache,s=e.length,r=il(t,s);mn(n,r)||(i.uniform1iv(this.addr,r),gn(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||O0,r[a])}function Gy(i){switch(i){case 5126:return wy;case 35664:return Sy;case 35665:return Ey;case 35666:return Ty;case 35674:return Ay;case 35675:return Ry;case 35676:return Py;case 5124:case 35670:return Cy;case 35667:case 35671:return Ly;case 35668:case 35672:return Iy;case 35669:case 35673:return Dy;case 5125:return ky;case 36294:return Ny;case 36295:return Oy;case 36296:return Uy;case 35678:case 36198:case 36298:case 36306:case 35682:return Fy;case 35679:case 36299:case 36307:return zy;case 35680:case 36300:case 36308:case 36293:return By;case 36289:case 36303:case 36311:case 36292:return Hy}}var Zh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=My(t.type)}},Jh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Gy(t.type)}},Qh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},Ch=/(\w+)(\])?(\[|\.)?/g;function Up(i,e){i.seq.push(e),i.map[e.id]=e}function Vy(i,e,t){let n=i.name,s=n.length;for(Ch.lastIndex=0;;){let r=Ch.exec(n),a=Ch.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){Up(t,l===void 0?new Zh(o,i,e):new Jh(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new Qh(o),Up(t,u)),t=u}}}var Ur=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);Vy(r,a,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function Fp(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Wy=37297,Xy=0;function jy(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}function qy(i){let e=pt.getPrimaries(pt.workingColorSpace),t=pt.getPrimaries(i),n;switch(e===t?n="":e===gc&&t===mc?n="LinearDisplayP3ToLinearSRGB":e===mc&&t===gc&&(n="LinearSRGBToLinearDisplayP3"),i){case Wt:case nl:return[n,"LinearTransferOETF"];case tt:case Uu:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function zp(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+jy(i.getShaderSource(e),a)}else return s}function Yy(i,e){let t=qy(e);return`vec4 ${i}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function Ky(i,e){let t;switch(e){case Cu:t="Linear";break;case Lu:t="Reinhard";break;case Iu:t="OptimizedCineon";break;case Qa:t="ACESFilmic";break;case Du:t="AgX";break;case nb:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function Zy(i){return[i.extensionDerivatives||i.envMapCubeUVHeight||i.bumpMap||i.normalMapTangentSpace||i.clearcoatNormalMap||i.flatShading||i.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(i.extensionFragDepth||i.logarithmicDepthBuffer)&&i.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",i.extensionDrawBuffers&&i.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(i.extensionShaderTextureLOD||i.envMap||i.transmission)&&i.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Dr).join(`
`)}function Jy(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(Dr).join(`
`)}function Qy(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function $y(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Dr(i){return i!==""}function Bp(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Hp(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var e_=/^[ \t]*#include +<([\w\d./]+)>/gm;function $h(i){return i.replace(e_,n_)}var t_=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function n_(i,e){let t=rt[e];if(t===void 0){let n=t_.get(e);if(n!==void 0)t=rt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return $h(t)}var i_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Gp(i){return i.replace(i_,s_)}function s_(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Vp(i){let e="precision "+i.precision+` float;
precision `+i.precision+" int;";return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function r_(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Jc?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Ru?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Wi&&(e="SHADOWMAP_TYPE_VSM"),e}function a_(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Fr:case zr:e="ENVMAP_TYPE_CUBE";break;case el:e="ENVMAP_TYPE_CUBE_UV";break}return e}function o_(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case zr:e="ENVMAP_MODE_REFRACTION";break}return e}function c_(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case x0:e="ENVMAP_BLENDING_MULTIPLY";break;case eb:e="ENVMAP_BLENDING_MIX";break;case tb:e="ENVMAP_BLENDING_ADD";break}return e}function l_(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function h_(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=r_(t),l=a_(t),h=o_(t),u=c_(t),d=l_(t),f=t.isWebGL2?"":Zy(t),g=Jy(t),v=Qy(r),m=s.createProgram(),p,x,b=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(Dr).join(`
`),p.length>0&&(p+=`
`),x=[f,"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(Dr).join(`
`),x.length>0&&(x+=`
`)):(p=[Vp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors&&t.isWebGL2?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Dr).join(`
`),x=[f,Vp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==xs?"#define TONE_MAPPING":"",t.toneMapping!==xs?rt.tonemapping_pars_fragment:"",t.toneMapping!==xs?Ky("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",rt.colorspace_pars_fragment,Yy("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Dr).join(`
`)),a=$h(a),a=Bp(a,t),a=Hp(a,t),o=$h(o),o=Bp(o,t),o=Hp(o,t),a=Gp(a),o=Gp(o),t.isWebGL2&&t.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,p=[g,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,x=["precision mediump sampler2DArray;","#define varying in",t.glslVersion===cp?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===cp?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);let y=b+p+a,S=b+x+o,w=Fp(s,s.VERTEX_SHADER,y),E=Fp(s,s.FRAGMENT_SHADER,S);s.attachShader(m,w),s.attachShader(m,E),t.index0AttributeName!==void 0?s.bindAttribLocation(m,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function L(I){if(i.debug.checkShaderErrors){let V=s.getProgramInfoLog(m).trim(),C=s.getShaderInfoLog(w).trim(),U=s.getShaderInfoLog(E).trim(),H=!0,Y=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,w,E);else{let $=zp(s,w,"vertex"),K=zp(s,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Program Info Log: `+V+`
`+$+`
`+K)}else V!==""?console.warn("THREE.WebGLProgram: Program Info Log:",V):(C===""||U==="")&&(Y=!1);Y&&(I.diagnostics={runnable:H,programLog:V,vertexShader:{log:C,prefix:p},fragmentShader:{log:U,prefix:x}})}s.deleteShader(w),s.deleteShader(E),_=new Ur(s,m),M=$y(s,m)}let _;this.getUniforms=function(){return _===void 0&&L(this),_};let M;this.getAttributes=function(){return M===void 0&&L(this),M};let O=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return O===!1&&(O=s.getProgramParameter(m,Wy)),O},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Xy++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=w,this.fragmentShader=E,this}var u_=0,eu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new tu(e),t.set(e,n)),n}},tu=class{constructor(e){this.id=u_++,this.code=e,this.usedTimes=0}};function d_(i,e,t,n,s,r,a){let o=new Na,c=new eu,l=[],h=s.isWebGL2,u=s.logarithmicDepthBuffer,d=s.vertexTextures,f=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(_){return _===0?"uv":`uv${_}`}function m(_,M,O,I,V){let C=I.fog,U=V.geometry,H=_.isMeshStandardMaterial?I.environment:null,Y=(_.isMeshStandardMaterial?t:e).get(_.envMap||H),$=Y&&Y.mapping===el?Y.image.height:null,K=g[_.type];_.precision!==null&&(f=s.getMaxPrecision(_.precision),f!==_.precision&&console.warn("THREE.WebGLProgram.getParameters:",_.precision,"not supported, using",f,"instead."));let J=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,he=J!==void 0?J.length:0,fe=0;U.morphAttributes.position!==void 0&&(fe=1),U.morphAttributes.normal!==void 0&&(fe=2),U.morphAttributes.color!==void 0&&(fe=3);let Z,ue,be,ke;if(K){let Jt=xi[K];Z=Jt.vertexShader,ue=Jt.fragmentShader}else Z=_.vertexShader,ue=_.fragmentShader,c.update(_),be=c.getVertexShaderID(_),ke=c.getFragmentShaderID(_);let Se=i.getRenderTarget(),He=V.isInstancedMesh===!0,Le=V.isBatchedMesh===!0,Pe=!!_.map,Ye=!!_.matcap,G=!!Y,N=!!_.aoMap,k=!!_.lightMap,Q=!!_.bumpMap,z=!!_.normalMap,ee=!!_.displacementMap,ie=!!_.emissiveMap,P=!!_.metalnessMap,T=!!_.roughnessMap,q=_.anisotropy>0,pe=_.clearcoat>0,me=_.iridescence>0,ge=_.sheen>0,A=_.transmission>0,W=q&&!!_.anisotropyMap,ce=pe&&!!_.clearcoatMap,xe=pe&&!!_.clearcoatNormalMap,we=pe&&!!_.clearcoatRoughnessMap,le=me&&!!_.iridescenceMap,Ge=me&&!!_.iridescenceThicknessMap,Xe=ge&&!!_.sheenColorMap,Ve=ge&&!!_.sheenRoughnessMap,Ne=!!_.specularMap,Ie=!!_.specularColorMap,F=!!_.specularIntensityMap,_e=A&&!!_.transmissionMap,Be=A&&!!_.thicknessMap,De=!!_.gradientMap,ye=!!_.alphaMap,X=_.alphaTest>0,Me=!!_.alphaHash,Ce=!!_.extensions,Je=!!U.attributes.uv1,Ze=!!U.attributes.uv2,ht=!!U.attributes.uv3,ut=xs;return _.toneMapped&&(Se===null||Se.isXRRenderTarget===!0)&&(ut=i.toneMapping),{isWebGL2:h,shaderID:K,shaderType:_.type,shaderName:_.name,vertexShader:Z,fragmentShader:ue,defines:_.defines,customVertexShaderID:be,customFragmentShaderID:ke,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:f,batching:Le,instancing:He,instancingColor:He&&V.instanceColor!==null,supportsVertexTextures:d,outputColorSpace:Se===null?i.outputColorSpace:Se.isXRRenderTarget===!0?Se.texture.colorSpace:Wt,map:Pe,matcap:Ye,envMap:G,envMapMode:G&&Y.mapping,envMapCubeUVHeight:$,aoMap:N,lightMap:k,bumpMap:Q,normalMap:z,displacementMap:d&&ee,emissiveMap:ie,normalMapObjectSpace:z&&_.normalMapType===mb,normalMapTangentSpace:z&&_.normalMapType===Ou,metalnessMap:P,roughnessMap:T,anisotropy:q,anisotropyMap:W,clearcoat:pe,clearcoatMap:ce,clearcoatNormalMap:xe,clearcoatRoughnessMap:we,iridescence:me,iridescenceMap:le,iridescenceThicknessMap:Ge,sheen:ge,sheenColorMap:Xe,sheenRoughnessMap:Ve,specularMap:Ne,specularColorMap:Ie,specularIntensityMap:F,transmission:A,transmissionMap:_e,thicknessMap:Be,gradientMap:De,opaque:_.transparent===!1&&_.blending===bs,alphaMap:ye,alphaTest:X,alphaHash:Me,combine:_.combine,mapUv:Pe&&v(_.map.channel),aoMapUv:N&&v(_.aoMap.channel),lightMapUv:k&&v(_.lightMap.channel),bumpMapUv:Q&&v(_.bumpMap.channel),normalMapUv:z&&v(_.normalMap.channel),displacementMapUv:ee&&v(_.displacementMap.channel),emissiveMapUv:ie&&v(_.emissiveMap.channel),metalnessMapUv:P&&v(_.metalnessMap.channel),roughnessMapUv:T&&v(_.roughnessMap.channel),anisotropyMapUv:W&&v(_.anisotropyMap.channel),clearcoatMapUv:ce&&v(_.clearcoatMap.channel),clearcoatNormalMapUv:xe&&v(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:we&&v(_.clearcoatRoughnessMap.channel),iridescenceMapUv:le&&v(_.iridescenceMap.channel),iridescenceThicknessMapUv:Ge&&v(_.iridescenceThicknessMap.channel),sheenColorMapUv:Xe&&v(_.sheenColorMap.channel),sheenRoughnessMapUv:Ve&&v(_.sheenRoughnessMap.channel),specularMapUv:Ne&&v(_.specularMap.channel),specularColorMapUv:Ie&&v(_.specularColorMap.channel),specularIntensityMapUv:F&&v(_.specularIntensityMap.channel),transmissionMapUv:_e&&v(_.transmissionMap.channel),thicknessMapUv:Be&&v(_.thicknessMap.channel),alphaMapUv:ye&&v(_.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(z||q),vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,vertexUv1s:Je,vertexUv2s:Ze,vertexUv3s:ht,pointsUvs:V.isPoints===!0&&!!U.attributes.uv&&(Pe||ye),fog:!!C,useFog:_.fog===!0,fogExp2:C&&C.isFogExp2,flatShading:_.flatShading===!0,sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,skinning:V.isSkinnedMesh===!0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:he,morphTextureStride:fe,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&O.length>0,shadowMapType:i.shadowMap.type,toneMapping:ut,useLegacyLights:i._useLegacyLights,decodeVideoTexture:Pe&&_.map.isVideoTexture===!0&&pt.getTransfer(_.map.colorSpace)===Et,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Tt,flipSided:_.side===cn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionDerivatives:Ce&&_.extensions.derivatives===!0,extensionFragDepth:Ce&&_.extensions.fragDepth===!0,extensionDrawBuffers:Ce&&_.extensions.drawBuffers===!0,extensionShaderTextureLOD:Ce&&_.extensions.shaderTextureLOD===!0,extensionClipCullDistance:Ce&&_.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()}}function p(_){let M=[];if(_.shaderID?M.push(_.shaderID):(M.push(_.customVertexShaderID),M.push(_.customFragmentShaderID)),_.defines!==void 0)for(let O in _.defines)M.push(O),M.push(_.defines[O]);return _.isRawShaderMaterial===!1&&(x(M,_),b(M,_),M.push(i.outputColorSpace)),M.push(_.customProgramCacheKey),M.join()}function x(_,M){_.push(M.precision),_.push(M.outputColorSpace),_.push(M.envMapMode),_.push(M.envMapCubeUVHeight),_.push(M.mapUv),_.push(M.alphaMapUv),_.push(M.lightMapUv),_.push(M.aoMapUv),_.push(M.bumpMapUv),_.push(M.normalMapUv),_.push(M.displacementMapUv),_.push(M.emissiveMapUv),_.push(M.metalnessMapUv),_.push(M.roughnessMapUv),_.push(M.anisotropyMapUv),_.push(M.clearcoatMapUv),_.push(M.clearcoatNormalMapUv),_.push(M.clearcoatRoughnessMapUv),_.push(M.iridescenceMapUv),_.push(M.iridescenceThicknessMapUv),_.push(M.sheenColorMapUv),_.push(M.sheenRoughnessMapUv),_.push(M.specularMapUv),_.push(M.specularColorMapUv),_.push(M.specularIntensityMapUv),_.push(M.transmissionMapUv),_.push(M.thicknessMapUv),_.push(M.combine),_.push(M.fogExp2),_.push(M.sizeAttenuation),_.push(M.morphTargetsCount),_.push(M.morphAttributeCount),_.push(M.numDirLights),_.push(M.numPointLights),_.push(M.numSpotLights),_.push(M.numSpotLightMaps),_.push(M.numHemiLights),_.push(M.numRectAreaLights),_.push(M.numDirLightShadows),_.push(M.numPointLightShadows),_.push(M.numSpotLightShadows),_.push(M.numSpotLightShadowsWithMaps),_.push(M.numLightProbes),_.push(M.shadowMapType),_.push(M.toneMapping),_.push(M.numClippingPlanes),_.push(M.numClipIntersection),_.push(M.depthPacking)}function b(_,M){o.disableAll(),M.isWebGL2&&o.enable(0),M.supportsVertexTextures&&o.enable(1),M.instancing&&o.enable(2),M.instancingColor&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),_.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.skinning&&o.enable(4),M.morphTargets&&o.enable(5),M.morphNormals&&o.enable(6),M.morphColors&&o.enable(7),M.premultipliedAlpha&&o.enable(8),M.shadowMapEnabled&&o.enable(9),M.useLegacyLights&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),_.push(o.mask)}function y(_){let M=g[_.type],O;if(M){let I=xi[M];O=sn.clone(I.uniforms)}else O=_.uniforms;return O}function S(_,M){let O;for(let I=0,V=l.length;I<V;I++){let C=l[I];if(C.cacheKey===M){O=C,++O.usedTimes;break}}return O===void 0&&(O=new h_(i,M,_,r),l.push(O)),O}function w(_){if(--_.usedTimes===0){let M=l.indexOf(_);l[M]=l[l.length-1],l.pop(),_.destroy()}}function E(_){c.remove(_)}function L(){c.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:y,acquireProgram:S,releaseProgram:w,releaseShaderCache:E,programs:l,dispose:L}}function f_(){let i=new WeakMap;function e(r){let a=i.get(r);return a===void 0&&(a={},i.set(r,a)),a}function t(r){i.delete(r)}function n(r,a,o){i.get(r)[a]=o}function s(){i=new WeakMap}return{get:e,remove:t,update:n,dispose:s}}function p_(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Wp(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Xp(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u,d,f,g,v,m){let p=i[e];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:v,group:m},i[e]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=v,p.group=m),e++,p}function o(u,d,f,g,v,m){let p=a(u,d,f,g,v,m);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):t.push(p)}function c(u,d,f,g,v,m){let p=a(u,d,f,g,v,m);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):t.unshift(p)}function l(u,d){t.length>1&&t.sort(u||p_),n.length>1&&n.sort(d||Wp),s.length>1&&s.sort(d||Wp)}function h(){for(let u=e,d=i.length;u<d;u++){let f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:c,finish:h,sort:l}}function m_(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new Xp,i.set(n,[a])):s>=r.length?(a=new Xp,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function g_(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new R,color:new Ae};break;case"SpotLight":t={position:new R,direction:new R,color:new Ae,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new R,color:new Ae,distance:0,decay:0};break;case"HemisphereLight":t={direction:new R,skyColor:new Ae,groundColor:new Ae};break;case"RectAreaLight":t={color:new Ae,position:new R,halfWidth:new R,halfHeight:new R};break}return i[e.id]=t,t}}}function b_(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new de};break;case"SpotLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new de};break;case"PointLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new de,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var x_=0;function v_(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function y_(i,e){let t=new g_,n=b_(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)s.probe.push(new R);let r=new R,a=new Re,o=new Re;function c(h,u){let d=0,f=0,g=0;for(let I=0;I<9;I++)s.probe[I].set(0,0,0);let v=0,m=0,p=0,x=0,b=0,y=0,S=0,w=0,E=0,L=0,_=0;h.sort(v_);let M=u===!0?Math.PI:1;for(let I=0,V=h.length;I<V;I++){let C=h[I],U=C.color,H=C.intensity,Y=C.distance,$=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)d+=U.r*H*M,f+=U.g*H*M,g+=U.b*H*M;else if(C.isLightProbe){for(let K=0;K<9;K++)s.probe[K].addScaledVector(C.sh.coefficients[K],H);_++}else if(C.isDirectionalLight){let K=t.get(C);if(K.color.copy(C.color).multiplyScalar(C.intensity*M),C.castShadow){let J=C.shadow,he=n.get(C);he.shadowBias=J.bias,he.shadowNormalBias=J.normalBias,he.shadowRadius=J.radius,he.shadowMapSize=J.mapSize,s.directionalShadow[v]=he,s.directionalShadowMap[v]=$,s.directionalShadowMatrix[v]=C.shadow.matrix,y++}s.directional[v]=K,v++}else if(C.isSpotLight){let K=t.get(C);K.position.setFromMatrixPosition(C.matrixWorld),K.color.copy(U).multiplyScalar(H*M),K.distance=Y,K.coneCos=Math.cos(C.angle),K.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),K.decay=C.decay,s.spot[p]=K;let J=C.shadow;if(C.map&&(s.spotLightMap[E]=C.map,E++,J.updateMatrices(C),C.castShadow&&L++),s.spotLightMatrix[p]=J.matrix,C.castShadow){let he=n.get(C);he.shadowBias=J.bias,he.shadowNormalBias=J.normalBias,he.shadowRadius=J.radius,he.shadowMapSize=J.mapSize,s.spotShadow[p]=he,s.spotShadowMap[p]=$,w++}p++}else if(C.isRectAreaLight){let K=t.get(C);K.color.copy(U).multiplyScalar(H),K.halfWidth.set(C.width*.5,0,0),K.halfHeight.set(0,C.height*.5,0),s.rectArea[x]=K,x++}else if(C.isPointLight){let K=t.get(C);if(K.color.copy(C.color).multiplyScalar(C.intensity*M),K.distance=C.distance,K.decay=C.decay,C.castShadow){let J=C.shadow,he=n.get(C);he.shadowBias=J.bias,he.shadowNormalBias=J.normalBias,he.shadowRadius=J.radius,he.shadowMapSize=J.mapSize,he.shadowCameraNear=J.camera.near,he.shadowCameraFar=J.camera.far,s.pointShadow[m]=he,s.pointShadowMap[m]=$,s.pointShadowMatrix[m]=C.shadow.matrix,S++}s.point[m]=K,m++}else if(C.isHemisphereLight){let K=t.get(C);K.skyColor.copy(C.color).multiplyScalar(H*M),K.groundColor.copy(C.groundColor).multiplyScalar(H*M),s.hemi[b]=K,b++}}x>0&&(e.isWebGL2?i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=Ee.LTC_FLOAT_1,s.rectAreaLTC2=Ee.LTC_FLOAT_2):(s.rectAreaLTC1=Ee.LTC_HALF_1,s.rectAreaLTC2=Ee.LTC_HALF_2):i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=Ee.LTC_FLOAT_1,s.rectAreaLTC2=Ee.LTC_FLOAT_2):i.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=Ee.LTC_HALF_1,s.rectAreaLTC2=Ee.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=d,s.ambient[1]=f,s.ambient[2]=g;let O=s.hash;(O.directionalLength!==v||O.pointLength!==m||O.spotLength!==p||O.rectAreaLength!==x||O.hemiLength!==b||O.numDirectionalShadows!==y||O.numPointShadows!==S||O.numSpotShadows!==w||O.numSpotMaps!==E||O.numLightProbes!==_)&&(s.directional.length=v,s.spot.length=p,s.rectArea.length=x,s.point.length=m,s.hemi.length=b,s.directionalShadow.length=y,s.directionalShadowMap.length=y,s.pointShadow.length=S,s.pointShadowMap.length=S,s.spotShadow.length=w,s.spotShadowMap.length=w,s.directionalShadowMatrix.length=y,s.pointShadowMatrix.length=S,s.spotLightMatrix.length=w+E-L,s.spotLightMap.length=E,s.numSpotLightShadowsWithMaps=L,s.numLightProbes=_,O.directionalLength=v,O.pointLength=m,O.spotLength=p,O.rectAreaLength=x,O.hemiLength=b,O.numDirectionalShadows=y,O.numPointShadows=S,O.numSpotShadows=w,O.numSpotMaps=E,O.numLightProbes=_,s.version=x_++)}function l(h,u){let d=0,f=0,g=0,v=0,m=0,p=u.matrixWorldInverse;for(let x=0,b=h.length;x<b;x++){let y=h[x];if(y.isDirectionalLight){let S=s.directional[d];S.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),S.direction.sub(r),S.direction.transformDirection(p),d++}else if(y.isSpotLight){let S=s.spot[g];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(p),S.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),S.direction.sub(r),S.direction.transformDirection(p),g++}else if(y.isRectAreaLight){let S=s.rectArea[v];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(p),o.identity(),a.copy(y.matrixWorld),a.premultiply(p),o.extractRotation(a),S.halfWidth.set(y.width*.5,0,0),S.halfHeight.set(0,y.height*.5,0),S.halfWidth.applyMatrix4(o),S.halfHeight.applyMatrix4(o),v++}else if(y.isPointLight){let S=s.point[f];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(p),f++}else if(y.isHemisphereLight){let S=s.hemi[m];S.direction.setFromMatrixPosition(y.matrixWorld),S.direction.transformDirection(p),m++}}}return{setup:c,setupView:l,state:s}}function jp(i,e){let t=new y_(i,e),n=[],s=[];function r(){n.length=0,s.length=0}function a(u){n.push(u)}function o(u){s.push(u)}function c(u){t.setup(n,u)}function l(u){t.setupView(n,u)}return{init:r,state:{lightsArray:n,shadowsArray:s,lights:t},setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function __(i,e){let t=new WeakMap;function n(r,a=0){let o=t.get(r),c;return o===void 0?(c=new jp(i,e),t.set(r,[c])):a>=o.length?(c=new jp(i,e),o.push(c)):c=o[a],c}function s(){t=new WeakMap}return{get:n,dispose:s}}var nu=class extends Hn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=fb,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},iu=class extends Hn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},M_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,w_=`uniform sampler2D shadow_pass;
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
}`;function S_(i,e,t){let n=new Oa,s=new de,r=new de,a=new bt,o=new nu({depthPacking:pb}),c=new iu,l={},h=t.maxTextureSize,u={[Bn]:cn,[cn]:Bn,[Tt]:Tt},d=new vt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new de},radius:{value:4}},vertexShader:M_,fragmentShader:w_}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let g=new lt;g.setAttribute("position",new xt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new Te(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Jc;let p=this.type;this.render=function(w,E,L){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;let _=i.getRenderTarget(),M=i.getActiveCubeFace(),O=i.getActiveMipmapLevel(),I=i.state;I.setBlending(pn),I.buffers.color.setClear(1,1,1,1),I.buffers.depth.setTest(!0),I.setScissorTest(!1);let V=p!==Wi&&this.type===Wi,C=p===Wi&&this.type!==Wi;for(let U=0,H=w.length;U<H;U++){let Y=w[U],$=Y.shadow;if($===void 0){console.warn("THREE.WebGLShadowMap:",Y,"has no shadow.");continue}if($.autoUpdate===!1&&$.needsUpdate===!1)continue;s.copy($.mapSize);let K=$.getFrameExtents();if(s.multiply(K),r.copy($.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/K.x),s.x=r.x*K.x,$.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/K.y),s.y=r.y*K.y,$.mapSize.y=r.y)),$.map===null||V===!0||C===!0){let he=this.type!==Wi?{minFilter:Ct,magFilter:Ct}:{};$.map!==null&&$.map.dispose(),$.map=new It(s.x,s.y,he),$.map.texture.name=Y.name+".shadowMap",$.camera.updateProjectionMatrix()}i.setRenderTarget($.map),i.clear();let J=$.getViewportCount();for(let he=0;he<J;he++){let fe=$.getViewport(he);a.set(r.x*fe.x,r.y*fe.y,r.x*fe.z,r.y*fe.w),I.viewport(a),$.updateMatrices(Y,he),n=$.getFrustum(),y(E,L,$.camera,Y,this.type)}$.isPointLightShadow!==!0&&this.type===Wi&&x($,L),$.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(_,M,O)};function x(w,E){let L=e.update(v);d.defines.VSM_SAMPLES!==w.blurSamples&&(d.defines.VSM_SAMPLES=w.blurSamples,f.defines.VSM_SAMPLES=w.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new It(s.x,s.y)),d.uniforms.shadow_pass.value=w.map.texture,d.uniforms.resolution.value=w.mapSize,d.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(E,null,L,d,v,null),f.uniforms.shadow_pass.value=w.mapPass.texture,f.uniforms.resolution.value=w.mapSize,f.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(E,null,L,f,v,null)}function b(w,E,L,_){let M=null,O=L.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(O!==void 0)M=O;else if(M=L.isPointLight===!0?c:o,i.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0){let I=M.uuid,V=E.uuid,C=l[I];C===void 0&&(C={},l[I]=C);let U=C[V];U===void 0&&(U=M.clone(),C[V]=U,E.addEventListener("dispose",S)),M=U}if(M.visible=E.visible,M.wireframe=E.wireframe,_===Wi?M.side=E.shadowSide!==null?E.shadowSide:E.side:M.side=E.shadowSide!==null?E.shadowSide:u[E.side],M.alphaMap=E.alphaMap,M.alphaTest=E.alphaTest,M.map=E.map,M.clipShadows=E.clipShadows,M.clippingPlanes=E.clippingPlanes,M.clipIntersection=E.clipIntersection,M.displacementMap=E.displacementMap,M.displacementScale=E.displacementScale,M.displacementBias=E.displacementBias,M.wireframeLinewidth=E.wireframeLinewidth,M.linewidth=E.linewidth,L.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let I=i.properties.get(M);I.light=L}return M}function y(w,E,L,_,M){if(w.visible===!1)return;if(w.layers.test(E.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&M===Wi)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,w.matrixWorld);let V=e.update(w),C=w.material;if(Array.isArray(C)){let U=V.groups;for(let H=0,Y=U.length;H<Y;H++){let $=U[H],K=C[$.materialIndex];if(K&&K.visible){let J=b(w,K,_,M);w.onBeforeShadow(i,w,E,L,V,J,$),i.renderBufferDirect(L,null,V,J,w,$),w.onAfterShadow(i,w,E,L,V,J,$)}}}else if(C.visible){let U=b(w,C,_,M);w.onBeforeShadow(i,w,E,L,V,U,null),i.renderBufferDirect(L,null,V,U,w,null),w.onAfterShadow(i,w,E,L,V,U,null)}}let I=w.children;for(let V=0,C=I.length;V<C;V++)y(I[V],E,L,_,M)}function S(w){w.target.removeEventListener("dispose",S);for(let L in l){let _=l[L],M=w.target.uuid;M in _&&(_[M].dispose(),delete _[M])}}}function E_(i,e,t){let n=t.isWebGL2;function s(){let X=!1,Me=new bt,Ce=null,Je=new bt(0,0,0,0);return{setMask:function(Ze){Ce!==Ze&&!X&&(i.colorMask(Ze,Ze,Ze,Ze),Ce=Ze)},setLocked:function(Ze){X=Ze},setClear:function(Ze,ht,ut,qt,Jt){Jt===!0&&(Ze*=qt,ht*=qt,ut*=qt),Me.set(Ze,ht,ut,qt),Je.equals(Me)===!1&&(i.clearColor(Ze,ht,ut,qt),Je.copy(Me))},reset:function(){X=!1,Ce=null,Je.set(-1,0,0,0)}}}function r(){let X=!1,Me=null,Ce=null,Je=null;return{setTest:function(Ze){Ze?Le(i.DEPTH_TEST):Pe(i.DEPTH_TEST)},setMask:function(Ze){Me!==Ze&&!X&&(i.depthMask(Ze),Me=Ze)},setFunc:function(Ze){if(Ce!==Ze){switch(Ze){case qg:i.depthFunc(i.NEVER);break;case Yg:i.depthFunc(i.ALWAYS);break;case Kg:i.depthFunc(i.LESS);break;case dc:i.depthFunc(i.LEQUAL);break;case Zg:i.depthFunc(i.EQUAL);break;case Jg:i.depthFunc(i.GEQUAL);break;case Qg:i.depthFunc(i.GREATER);break;case $g:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Ce=Ze}},setLocked:function(Ze){X=Ze},setClear:function(Ze){Je!==Ze&&(i.clearDepth(Ze),Je=Ze)},reset:function(){X=!1,Me=null,Ce=null,Je=null}}}function a(){let X=!1,Me=null,Ce=null,Je=null,Ze=null,ht=null,ut=null,qt=null,Jt=null;return{setTest:function(mt){X||(mt?Le(i.STENCIL_TEST):Pe(i.STENCIL_TEST))},setMask:function(mt){Me!==mt&&!X&&(i.stencilMask(mt),Me=mt)},setFunc:function(mt,an,bi){(Ce!==mt||Je!==an||Ze!==bi)&&(i.stencilFunc(mt,an,bi),Ce=mt,Je=an,Ze=bi)},setOp:function(mt,an,bi){(ht!==mt||ut!==an||qt!==bi)&&(i.stencilOp(mt,an,bi),ht=mt,ut=an,qt=bi)},setLocked:function(mt){X=mt},setClear:function(mt){Jt!==mt&&(i.clearStencil(mt),Jt=mt)},reset:function(){X=!1,Me=null,Ce=null,Je=null,Ze=null,ht=null,ut=null,qt=null,Jt=null}}}let o=new s,c=new r,l=new a,h=new WeakMap,u=new WeakMap,d={},f={},g=new WeakMap,v=[],m=null,p=!1,x=null,b=null,y=null,S=null,w=null,E=null,L=null,_=new Ae(0,0,0),M=0,O=!1,I=null,V=null,C=null,U=null,H=null,Y=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),$=!1,K=0,J=i.getParameter(i.VERSION);J.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(J)[1]),$=K>=1):J.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(J)[1]),$=K>=2);let he=null,fe={},Z=i.getParameter(i.SCISSOR_BOX),ue=i.getParameter(i.VIEWPORT),be=new bt().fromArray(Z),ke=new bt().fromArray(ue);function Se(X,Me,Ce,Je){let Ze=new Uint8Array(4),ht=i.createTexture();i.bindTexture(X,ht),i.texParameteri(X,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(X,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ut=0;ut<Ce;ut++)n&&(X===i.TEXTURE_3D||X===i.TEXTURE_2D_ARRAY)?i.texImage3D(Me,0,i.RGBA,1,1,Je,0,i.RGBA,i.UNSIGNED_BYTE,Ze):i.texImage2D(Me+ut,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Ze);return ht}let He={};He[i.TEXTURE_2D]=Se(i.TEXTURE_2D,i.TEXTURE_2D,1),He[i.TEXTURE_CUBE_MAP]=Se(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(He[i.TEXTURE_2D_ARRAY]=Se(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),He[i.TEXTURE_3D]=Se(i.TEXTURE_3D,i.TEXTURE_3D,1,1)),o.setClear(0,0,0,1),c.setClear(1),l.setClear(0),Le(i.DEPTH_TEST),c.setFunc(dc),ie(!1),P(Af),Le(i.CULL_FACE),z(pn);function Le(X){d[X]!==!0&&(i.enable(X),d[X]=!0)}function Pe(X){d[X]!==!1&&(i.disable(X),d[X]=!1)}function Ye(X,Me){return f[X]!==Me?(i.bindFramebuffer(X,Me),f[X]=Me,n&&(X===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=Me),X===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=Me)),!0):!1}function G(X,Me){let Ce=v,Je=!1;if(X)if(Ce=g.get(Me),Ce===void 0&&(Ce=[],g.set(Me,Ce)),X.isWebGLMultipleRenderTargets){let Ze=X.texture;if(Ce.length!==Ze.length||Ce[0]!==i.COLOR_ATTACHMENT0){for(let ht=0,ut=Ze.length;ht<ut;ht++)Ce[ht]=i.COLOR_ATTACHMENT0+ht;Ce.length=Ze.length,Je=!0}}else Ce[0]!==i.COLOR_ATTACHMENT0&&(Ce[0]=i.COLOR_ATTACHMENT0,Je=!0);else Ce[0]!==i.BACK&&(Ce[0]=i.BACK,Je=!0);Je&&(t.isWebGL2?i.drawBuffers(Ce):e.get("WEBGL_draw_buffers").drawBuffersWEBGL(Ce))}function N(X){return m!==X?(i.useProgram(X),m=X,!0):!1}let k={[ei]:i.FUNC_ADD,[Ng]:i.FUNC_SUBTRACT,[Og]:i.FUNC_REVERSE_SUBTRACT};if(n)k[Cf]=i.MIN,k[Lf]=i.MAX;else{let X=e.get("EXT_blend_minmax");X!==null&&(k[Cf]=X.MIN_EXT,k[Lf]=X.MAX_EXT)}let Q={[$r]:i.ZERO,[Ug]:i.ONE,[Fg]:i.SRC_COLOR,[Bh]:i.SRC_ALPHA,[Gg]:i.SRC_ALPHA_SATURATE,[$c]:i.DST_COLOR,[Qc]:i.DST_ALPHA,[zg]:i.ONE_MINUS_SRC_COLOR,[Hh]:i.ONE_MINUS_SRC_ALPHA,[Hg]:i.ONE_MINUS_DST_COLOR,[Bg]:i.ONE_MINUS_DST_ALPHA,[Vg]:i.CONSTANT_COLOR,[Wg]:i.ONE_MINUS_CONSTANT_COLOR,[Xg]:i.CONSTANT_ALPHA,[jg]:i.ONE_MINUS_CONSTANT_ALPHA};function z(X,Me,Ce,Je,Ze,ht,ut,qt,Jt,mt){if(X===pn){p===!0&&(Pe(i.BLEND),p=!1);return}if(p===!1&&(Le(i.BLEND),p=!0),X!==Pu){if(X!==x||mt!==O){if((b!==ei||w!==ei)&&(i.blendEquation(i.FUNC_ADD),b=ei,w=ei),mt)switch(X){case bs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Yi:i.blendFunc(i.ONE,i.ONE);break;case Rf:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Pf:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",X);break}else switch(X){case bs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Yi:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Rf:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Pf:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",X);break}y=null,S=null,E=null,L=null,_.set(0,0,0),M=0,x=X,O=mt}return}Ze=Ze||Me,ht=ht||Ce,ut=ut||Je,(Me!==b||Ze!==w)&&(i.blendEquationSeparate(k[Me],k[Ze]),b=Me,w=Ze),(Ce!==y||Je!==S||ht!==E||ut!==L)&&(i.blendFuncSeparate(Q[Ce],Q[Je],Q[ht],Q[ut]),y=Ce,S=Je,E=ht,L=ut),(qt.equals(_)===!1||Jt!==M)&&(i.blendColor(qt.r,qt.g,qt.b,Jt),_.copy(qt),M=Jt),x=X,O=!1}function ee(X,Me){X.side===Tt?Pe(i.CULL_FACE):Le(i.CULL_FACE);let Ce=X.side===cn;Me&&(Ce=!Ce),ie(Ce),X.blending===bs&&X.transparent===!1?z(pn):z(X.blending,X.blendEquation,X.blendSrc,X.blendDst,X.blendEquationAlpha,X.blendSrcAlpha,X.blendDstAlpha,X.blendColor,X.blendAlpha,X.premultipliedAlpha),c.setFunc(X.depthFunc),c.setTest(X.depthTest),c.setMask(X.depthWrite),o.setMask(X.colorWrite);let Je=X.stencilWrite;l.setTest(Je),Je&&(l.setMask(X.stencilWriteMask),l.setFunc(X.stencilFunc,X.stencilRef,X.stencilFuncMask),l.setOp(X.stencilFail,X.stencilZFail,X.stencilZPass)),q(X.polygonOffset,X.polygonOffsetFactor,X.polygonOffsetUnits),X.alphaToCoverage===!0?Le(i.SAMPLE_ALPHA_TO_COVERAGE):Pe(i.SAMPLE_ALPHA_TO_COVERAGE)}function ie(X){I!==X&&(X?i.frontFace(i.CW):i.frontFace(i.CCW),I=X)}function P(X){X!==Dg?(Le(i.CULL_FACE),X!==V&&(X===Af?i.cullFace(i.BACK):X===kg?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Pe(i.CULL_FACE),V=X}function T(X){X!==C&&($&&i.lineWidth(X),C=X)}function q(X,Me,Ce){X?(Le(i.POLYGON_OFFSET_FILL),(U!==Me||H!==Ce)&&(i.polygonOffset(Me,Ce),U=Me,H=Ce)):Pe(i.POLYGON_OFFSET_FILL)}function pe(X){X?Le(i.SCISSOR_TEST):Pe(i.SCISSOR_TEST)}function me(X){X===void 0&&(X=i.TEXTURE0+Y-1),he!==X&&(i.activeTexture(X),he=X)}function ge(X,Me,Ce){Ce===void 0&&(he===null?Ce=i.TEXTURE0+Y-1:Ce=he);let Je=fe[Ce];Je===void 0&&(Je={type:void 0,texture:void 0},fe[Ce]=Je),(Je.type!==X||Je.texture!==Me)&&(he!==Ce&&(i.activeTexture(Ce),he=Ce),i.bindTexture(X,Me||He[X]),Je.type=X,Je.texture=Me)}function A(){let X=fe[he];X!==void 0&&X.type!==void 0&&(i.bindTexture(X.type,null),X.type=void 0,X.texture=void 0)}function W(){try{i.compressedTexImage2D.apply(i,arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function ce(){try{i.compressedTexImage3D.apply(i,arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function xe(){try{i.texSubImage2D.apply(i,arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function we(){try{i.texSubImage3D.apply(i,arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function le(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function Ge(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function Xe(){try{i.texStorage2D.apply(i,arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function Ve(){try{i.texStorage3D.apply(i,arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function Ne(){try{i.texImage2D.apply(i,arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function Ie(){try{i.texImage3D.apply(i,arguments)}catch(X){console.error("THREE.WebGLState:",X)}}function F(X){be.equals(X)===!1&&(i.scissor(X.x,X.y,X.z,X.w),be.copy(X))}function _e(X){ke.equals(X)===!1&&(i.viewport(X.x,X.y,X.z,X.w),ke.copy(X))}function Be(X,Me){let Ce=u.get(Me);Ce===void 0&&(Ce=new WeakMap,u.set(Me,Ce));let Je=Ce.get(X);Je===void 0&&(Je=i.getUniformBlockIndex(Me,X.name),Ce.set(X,Je))}function De(X,Me){let Je=u.get(Me).get(X);h.get(Me)!==Je&&(i.uniformBlockBinding(Me,Je,X.__bindingPointIndex),h.set(Me,Je))}function ye(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),n===!0&&(i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null)),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),d={},he=null,fe={},f={},g=new WeakMap,v=[],m=null,p=!1,x=null,b=null,y=null,S=null,w=null,E=null,L=null,_=new Ae(0,0,0),M=0,O=!1,I=null,V=null,C=null,U=null,H=null,be.set(0,0,i.canvas.width,i.canvas.height),ke.set(0,0,i.canvas.width,i.canvas.height),o.reset(),c.reset(),l.reset()}return{buffers:{color:o,depth:c,stencil:l},enable:Le,disable:Pe,bindFramebuffer:Ye,drawBuffers:G,useProgram:N,setBlending:z,setMaterial:ee,setFlipSided:ie,setCullFace:P,setLineWidth:T,setPolygonOffset:q,setScissorTest:pe,activeTexture:me,bindTexture:ge,unbindTexture:A,compressedTexImage2D:W,compressedTexImage3D:ce,texImage2D:Ne,texImage3D:Ie,updateUBOMapping:Be,uniformBlockBinding:De,texStorage2D:Xe,texStorage3D:Ve,texSubImage2D:xe,texSubImage3D:we,compressedTexSubImage2D:le,compressedTexSubImage3D:Ge,scissor:F,viewport:_e,reset:ye}}function T_(i,e,t,n,s,r,a){let o=s.isWebGL2,c=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap,u,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,T){return f?new OffscreenCanvas(P,T):ka("canvas")}function v(P,T,q,pe){let me=1;if((P.width>pe||P.height>pe)&&(me=pe/Math.max(P.width,P.height)),me<1||T===!0)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap){let ge=T?xc:Math.floor,A=ge(me*P.width),W=ge(me*P.height);u===void 0&&(u=g(A,W));let ce=q?g(A,W):u;return ce.width=A,ce.height=W,ce.getContext("2d").drawImage(P,0,0,A,W),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+P.width+"x"+P.height+") to ("+A+"x"+W+")."),ce}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+P.width+"x"+P.height+")."),P;return P}function m(P){return Xh(P.width)&&Xh(P.height)}function p(P){return o?!1:P.wrapS!==On||P.wrapT!==On||P.minFilter!==Ct&&P.minFilter!==Lt}function x(P,T){return P.generateMipmaps&&T&&P.minFilter!==Ct&&P.minFilter!==Lt}function b(P){i.generateMipmap(P)}function y(P,T,q,pe,me=!1){if(o===!1)return T;if(P!==null){if(i[P]!==void 0)return i[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let ge=T;if(T===i.RED&&(q===i.FLOAT&&(ge=i.R32F),q===i.HALF_FLOAT&&(ge=i.R16F),q===i.UNSIGNED_BYTE&&(ge=i.R8)),T===i.RED_INTEGER&&(q===i.UNSIGNED_BYTE&&(ge=i.R8UI),q===i.UNSIGNED_SHORT&&(ge=i.R16UI),q===i.UNSIGNED_INT&&(ge=i.R32UI),q===i.BYTE&&(ge=i.R8I),q===i.SHORT&&(ge=i.R16I),q===i.INT&&(ge=i.R32I)),T===i.RG&&(q===i.FLOAT&&(ge=i.RG32F),q===i.HALF_FLOAT&&(ge=i.RG16F),q===i.UNSIGNED_BYTE&&(ge=i.RG8)),T===i.RGBA){let A=me?pc:pt.getTransfer(pe);q===i.FLOAT&&(ge=i.RGBA32F),q===i.HALF_FLOAT&&(ge=i.RGBA16F),q===i.UNSIGNED_BYTE&&(ge=A===Et?i.SRGB8_ALPHA8:i.RGBA8),q===i.UNSIGNED_SHORT_4_4_4_4&&(ge=i.RGBA4),q===i.UNSIGNED_SHORT_5_5_5_1&&(ge=i.RGB5_A1)}return(ge===i.R16F||ge===i.R32F||ge===i.RG16F||ge===i.RG32F||ge===i.RGBA16F||ge===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ge}function S(P,T,q){return x(P,q)===!0||P.isFramebufferTexture&&P.minFilter!==Ct&&P.minFilter!==Lt?Math.log2(Math.max(T.width,T.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?T.mipmaps.length:1}function w(P){return P===Ct||P===fc||P===Ta?i.NEAREST:i.LINEAR}function E(P){let T=P.target;T.removeEventListener("dispose",E),_(T),T.isVideoTexture&&h.delete(T)}function L(P){let T=P.target;T.removeEventListener("dispose",L),O(T)}function _(P){let T=n.get(P);if(T.__webglInit===void 0)return;let q=P.source,pe=d.get(q);if(pe){let me=pe[T.__cacheKey];me.usedTimes--,me.usedTimes===0&&M(P),Object.keys(pe).length===0&&d.delete(q)}n.remove(P)}function M(P){let T=n.get(P);i.deleteTexture(T.__webglTexture);let q=P.source,pe=d.get(q);delete pe[T.__cacheKey],a.memory.textures--}function O(P){let T=P.texture,q=n.get(P),pe=n.get(T);if(pe.__webglTexture!==void 0&&(i.deleteTexture(pe.__webglTexture),a.memory.textures--),P.depthTexture&&P.depthTexture.dispose(),P.isWebGLCubeRenderTarget)for(let me=0;me<6;me++){if(Array.isArray(q.__webglFramebuffer[me]))for(let ge=0;ge<q.__webglFramebuffer[me].length;ge++)i.deleteFramebuffer(q.__webglFramebuffer[me][ge]);else i.deleteFramebuffer(q.__webglFramebuffer[me]);q.__webglDepthbuffer&&i.deleteRenderbuffer(q.__webglDepthbuffer[me])}else{if(Array.isArray(q.__webglFramebuffer))for(let me=0;me<q.__webglFramebuffer.length;me++)i.deleteFramebuffer(q.__webglFramebuffer[me]);else i.deleteFramebuffer(q.__webglFramebuffer);if(q.__webglDepthbuffer&&i.deleteRenderbuffer(q.__webglDepthbuffer),q.__webglMultisampledFramebuffer&&i.deleteFramebuffer(q.__webglMultisampledFramebuffer),q.__webglColorRenderbuffer)for(let me=0;me<q.__webglColorRenderbuffer.length;me++)q.__webglColorRenderbuffer[me]&&i.deleteRenderbuffer(q.__webglColorRenderbuffer[me]);q.__webglDepthRenderbuffer&&i.deleteRenderbuffer(q.__webglDepthRenderbuffer)}if(P.isWebGLMultipleRenderTargets)for(let me=0,ge=T.length;me<ge;me++){let A=n.get(T[me]);A.__webglTexture&&(i.deleteTexture(A.__webglTexture),a.memory.textures--),n.remove(T[me])}n.remove(T),n.remove(P)}let I=0;function V(){I=0}function C(){let P=I;return P>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),I+=1,P}function U(P){let T=[];return T.push(P.wrapS),T.push(P.wrapT),T.push(P.wrapR||0),T.push(P.magFilter),T.push(P.minFilter),T.push(P.anisotropy),T.push(P.internalFormat),T.push(P.format),T.push(P.type),T.push(P.generateMipmaps),T.push(P.premultiplyAlpha),T.push(P.flipY),T.push(P.unpackAlignment),T.push(P.colorSpace),T.join()}function H(P,T){let q=n.get(P);if(P.isVideoTexture&&ee(P),P.isRenderTargetTexture===!1&&P.version>0&&q.__version!==P.version){let pe=P.image;if(pe===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(pe.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{be(q,P,T);return}}t.bindTexture(i.TEXTURE_2D,q.__webglTexture,i.TEXTURE0+T)}function Y(P,T){let q=n.get(P);if(P.version>0&&q.__version!==P.version){be(q,P,T);return}t.bindTexture(i.TEXTURE_2D_ARRAY,q.__webglTexture,i.TEXTURE0+T)}function $(P,T){let q=n.get(P);if(P.version>0&&q.__version!==P.version){be(q,P,T);return}t.bindTexture(i.TEXTURE_3D,q.__webglTexture,i.TEXTURE0+T)}function K(P,T){let q=n.get(P);if(P.version>0&&q.__version!==P.version){ke(q,P,T);return}t.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture,i.TEXTURE0+T)}let J={[Kt]:i.REPEAT,[On]:i.CLAMP_TO_EDGE,[Da]:i.MIRRORED_REPEAT},he={[Ct]:i.NEAREST,[fc]:i.NEAREST_MIPMAP_NEAREST,[Ta]:i.NEAREST_MIPMAP_LINEAR,[Lt]:i.LINEAR,[ku]:i.LINEAR_MIPMAP_NEAREST,[Ki]:i.LINEAR_MIPMAP_LINEAR},fe={[gb]:i.NEVER,[Mb]:i.ALWAYS,[bb]:i.LESS,[P0]:i.LEQUAL,[xb]:i.EQUAL,[_b]:i.GEQUAL,[vb]:i.GREATER,[yb]:i.NOTEQUAL};function Z(P,T,q){if(q?(i.texParameteri(P,i.TEXTURE_WRAP_S,J[T.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,J[T.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,J[T.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,he[T.magFilter]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,he[T.minFilter])):(i.texParameteri(P,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(P,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,i.CLAMP_TO_EDGE),(T.wrapS!==On||T.wrapT!==On)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),i.texParameteri(P,i.TEXTURE_MAG_FILTER,w(T.magFilter)),i.texParameteri(P,i.TEXTURE_MIN_FILTER,w(T.minFilter)),T.minFilter!==Ct&&T.minFilter!==Lt&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),T.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,fe[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){let pe=e.get("EXT_texture_filter_anisotropic");if(T.magFilter===Ct||T.minFilter!==Ta&&T.minFilter!==Ki||T.type===jn&&e.has("OES_texture_float_linear")===!1||o===!1&&T.type===Ut&&e.has("OES_texture_half_float_linear")===!1)return;(T.anisotropy>1||n.get(T).__currentAnisotropy)&&(i.texParameterf(P,pe.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy)}}function ue(P,T){let q=!1;P.__webglInit===void 0&&(P.__webglInit=!0,T.addEventListener("dispose",E));let pe=T.source,me=d.get(pe);me===void 0&&(me={},d.set(pe,me));let ge=U(T);if(ge!==P.__cacheKey){me[ge]===void 0&&(me[ge]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,q=!0),me[ge].usedTimes++;let A=me[P.__cacheKey];A!==void 0&&(me[P.__cacheKey].usedTimes--,A.usedTimes===0&&M(T)),P.__cacheKey=ge,P.__webglTexture=me[ge].texture}return q}function be(P,T,q){let pe=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(pe=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(pe=i.TEXTURE_3D);let me=ue(P,T),ge=T.source;t.bindTexture(pe,P.__webglTexture,i.TEXTURE0+q);let A=n.get(ge);if(ge.version!==A.__version||me===!0){t.activeTexture(i.TEXTURE0+q);let W=pt.getPrimaries(pt.workingColorSpace),ce=T.colorSpace===ti?null:pt.getPrimaries(T.colorSpace),xe=T.colorSpace===ti||W===ce?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,xe);let we=p(T)&&m(T.image)===!1,le=v(T.image,we,!1,s.maxTextureSize);le=ie(T,le);let Ge=m(le)||o,Xe=r.convert(T.format,T.colorSpace),Ve=r.convert(T.type),Ne=y(T.internalFormat,Xe,Ve,T.colorSpace,T.isVideoTexture);Z(pe,T,Ge);let Ie,F=T.mipmaps,_e=o&&T.isVideoTexture!==!0&&Ne!==T0,Be=A.__version===void 0||me===!0,De=S(T,le,Ge);if(T.isDepthTexture)Ne=i.DEPTH_COMPONENT,o?T.type===jn?Ne=i.DEPTH_COMPONENT32F:T.type===ms?Ne=i.DEPTH_COMPONENT24:T.type===qi?Ne=i.DEPTH24_STENCIL8:Ne=i.DEPTH_COMPONENT16:T.type===jn&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),T.format===er&&Ne===i.DEPTH_COMPONENT&&T.type!==Nu&&T.type!==ms&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),T.type=ms,Ve=r.convert(T.type)),T.format===ys&&Ne===i.DEPTH_COMPONENT&&(Ne=i.DEPTH_STENCIL,T.type!==qi&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),T.type=qi,Ve=r.convert(T.type))),Be&&(_e?t.texStorage2D(i.TEXTURE_2D,1,Ne,le.width,le.height):t.texImage2D(i.TEXTURE_2D,0,Ne,le.width,le.height,0,Xe,Ve,null));else if(T.isDataTexture)if(F.length>0&&Ge){_e&&Be&&t.texStorage2D(i.TEXTURE_2D,De,Ne,F[0].width,F[0].height);for(let ye=0,X=F.length;ye<X;ye++)Ie=F[ye],_e?t.texSubImage2D(i.TEXTURE_2D,ye,0,0,Ie.width,Ie.height,Xe,Ve,Ie.data):t.texImage2D(i.TEXTURE_2D,ye,Ne,Ie.width,Ie.height,0,Xe,Ve,Ie.data);T.generateMipmaps=!1}else _e?(Be&&t.texStorage2D(i.TEXTURE_2D,De,Ne,le.width,le.height),t.texSubImage2D(i.TEXTURE_2D,0,0,0,le.width,le.height,Xe,Ve,le.data)):t.texImage2D(i.TEXTURE_2D,0,Ne,le.width,le.height,0,Xe,Ve,le.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){_e&&Be&&t.texStorage3D(i.TEXTURE_2D_ARRAY,De,Ne,F[0].width,F[0].height,le.depth);for(let ye=0,X=F.length;ye<X;ye++)Ie=F[ye],T.format!==In?Xe!==null?_e?t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ye,0,0,0,Ie.width,Ie.height,le.depth,Xe,Ie.data,0,0):t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ye,Ne,Ie.width,Ie.height,le.depth,0,Ie.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):_e?t.texSubImage3D(i.TEXTURE_2D_ARRAY,ye,0,0,0,Ie.width,Ie.height,le.depth,Xe,Ve,Ie.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ye,Ne,Ie.width,Ie.height,le.depth,0,Xe,Ve,Ie.data)}else{_e&&Be&&t.texStorage2D(i.TEXTURE_2D,De,Ne,F[0].width,F[0].height);for(let ye=0,X=F.length;ye<X;ye++)Ie=F[ye],T.format!==In?Xe!==null?_e?t.compressedTexSubImage2D(i.TEXTURE_2D,ye,0,0,Ie.width,Ie.height,Xe,Ie.data):t.compressedTexImage2D(i.TEXTURE_2D,ye,Ne,Ie.width,Ie.height,0,Ie.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):_e?t.texSubImage2D(i.TEXTURE_2D,ye,0,0,Ie.width,Ie.height,Xe,Ve,Ie.data):t.texImage2D(i.TEXTURE_2D,ye,Ne,Ie.width,Ie.height,0,Xe,Ve,Ie.data)}else if(T.isDataArrayTexture)_e?(Be&&t.texStorage3D(i.TEXTURE_2D_ARRAY,De,Ne,le.width,le.height,le.depth),t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,le.width,le.height,le.depth,Xe,Ve,le.data)):t.texImage3D(i.TEXTURE_2D_ARRAY,0,Ne,le.width,le.height,le.depth,0,Xe,Ve,le.data);else if(T.isData3DTexture)_e?(Be&&t.texStorage3D(i.TEXTURE_3D,De,Ne,le.width,le.height,le.depth),t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,le.width,le.height,le.depth,Xe,Ve,le.data)):t.texImage3D(i.TEXTURE_3D,0,Ne,le.width,le.height,le.depth,0,Xe,Ve,le.data);else if(T.isFramebufferTexture){if(Be)if(_e)t.texStorage2D(i.TEXTURE_2D,De,Ne,le.width,le.height);else{let ye=le.width,X=le.height;for(let Me=0;Me<De;Me++)t.texImage2D(i.TEXTURE_2D,Me,Ne,ye,X,0,Xe,Ve,null),ye>>=1,X>>=1}}else if(F.length>0&&Ge){_e&&Be&&t.texStorage2D(i.TEXTURE_2D,De,Ne,F[0].width,F[0].height);for(let ye=0,X=F.length;ye<X;ye++)Ie=F[ye],_e?t.texSubImage2D(i.TEXTURE_2D,ye,0,0,Xe,Ve,Ie):t.texImage2D(i.TEXTURE_2D,ye,Ne,Xe,Ve,Ie);T.generateMipmaps=!1}else _e?(Be&&t.texStorage2D(i.TEXTURE_2D,De,Ne,le.width,le.height),t.texSubImage2D(i.TEXTURE_2D,0,0,0,Xe,Ve,le)):t.texImage2D(i.TEXTURE_2D,0,Ne,Xe,Ve,le);x(T,Ge)&&b(pe),A.__version=ge.version,T.onUpdate&&T.onUpdate(T)}P.__version=T.version}function ke(P,T,q){if(T.image.length!==6)return;let pe=ue(P,T),me=T.source;t.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+q);let ge=n.get(me);if(me.version!==ge.__version||pe===!0){t.activeTexture(i.TEXTURE0+q);let A=pt.getPrimaries(pt.workingColorSpace),W=T.colorSpace===ti?null:pt.getPrimaries(T.colorSpace),ce=T.colorSpace===ti||A===W?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ce);let xe=T.isCompressedTexture||T.image[0].isCompressedTexture,we=T.image[0]&&T.image[0].isDataTexture,le=[];for(let ye=0;ye<6;ye++)!xe&&!we?le[ye]=v(T.image[ye],!1,!0,s.maxCubemapSize):le[ye]=we?T.image[ye].image:T.image[ye],le[ye]=ie(T,le[ye]);let Ge=le[0],Xe=m(Ge)||o,Ve=r.convert(T.format,T.colorSpace),Ne=r.convert(T.type),Ie=y(T.internalFormat,Ve,Ne,T.colorSpace),F=o&&T.isVideoTexture!==!0,_e=ge.__version===void 0||pe===!0,Be=S(T,Ge,Xe);Z(i.TEXTURE_CUBE_MAP,T,Xe);let De;if(xe){F&&_e&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Be,Ie,Ge.width,Ge.height);for(let ye=0;ye<6;ye++){De=le[ye].mipmaps;for(let X=0;X<De.length;X++){let Me=De[X];T.format!==In?Ve!==null?F?t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,X,0,0,Me.width,Me.height,Ve,Me.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,X,Ie,Me.width,Me.height,0,Me.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):F?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,X,0,0,Me.width,Me.height,Ve,Ne,Me.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,X,Ie,Me.width,Me.height,0,Ve,Ne,Me.data)}}}else{De=T.mipmaps,F&&_e&&(De.length>0&&Be++,t.texStorage2D(i.TEXTURE_CUBE_MAP,Be,Ie,le[0].width,le[0].height));for(let ye=0;ye<6;ye++)if(we){F?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,0,0,le[ye].width,le[ye].height,Ve,Ne,le[ye].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,Ie,le[ye].width,le[ye].height,0,Ve,Ne,le[ye].data);for(let X=0;X<De.length;X++){let Ce=De[X].image[ye].image;F?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,X+1,0,0,Ce.width,Ce.height,Ve,Ne,Ce.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,X+1,Ie,Ce.width,Ce.height,0,Ve,Ne,Ce.data)}}else{F?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,0,0,Ve,Ne,le[ye]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,Ie,Ve,Ne,le[ye]);for(let X=0;X<De.length;X++){let Me=De[X];F?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,X+1,0,0,Ve,Ne,Me.image[ye]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ye,X+1,Ie,Ve,Ne,Me.image[ye])}}}x(T,Xe)&&b(i.TEXTURE_CUBE_MAP),ge.__version=me.version,T.onUpdate&&T.onUpdate(T)}P.__version=T.version}function Se(P,T,q,pe,me,ge){let A=r.convert(q.format,q.colorSpace),W=r.convert(q.type),ce=y(q.internalFormat,A,W,q.colorSpace);if(!n.get(T).__hasExternalTextures){let we=Math.max(1,T.width>>ge),le=Math.max(1,T.height>>ge);me===i.TEXTURE_3D||me===i.TEXTURE_2D_ARRAY?t.texImage3D(me,ge,ce,we,le,T.depth,0,A,W,null):t.texImage2D(me,ge,ce,we,le,0,A,W,null)}t.bindFramebuffer(i.FRAMEBUFFER,P),z(T)?c.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,pe,me,n.get(q).__webglTexture,0,Q(T)):(me===i.TEXTURE_2D||me>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&me<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,pe,me,n.get(q).__webglTexture,ge),t.bindFramebuffer(i.FRAMEBUFFER,null)}function He(P,T,q){if(i.bindRenderbuffer(i.RENDERBUFFER,P),T.depthBuffer&&!T.stencilBuffer){let pe=o===!0?i.DEPTH_COMPONENT24:i.DEPTH_COMPONENT16;if(q||z(T)){let me=T.depthTexture;me&&me.isDepthTexture&&(me.type===jn?pe=i.DEPTH_COMPONENT32F:me.type===ms&&(pe=i.DEPTH_COMPONENT24));let ge=Q(T);z(T)?c.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ge,pe,T.width,T.height):i.renderbufferStorageMultisample(i.RENDERBUFFER,ge,pe,T.width,T.height)}else i.renderbufferStorage(i.RENDERBUFFER,pe,T.width,T.height);i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.RENDERBUFFER,P)}else if(T.depthBuffer&&T.stencilBuffer){let pe=Q(T);q&&z(T)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,pe,i.DEPTH24_STENCIL8,T.width,T.height):z(T)?c.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,pe,i.DEPTH24_STENCIL8,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,i.DEPTH_STENCIL,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.RENDERBUFFER,P)}else{let pe=T.isWebGLMultipleRenderTargets===!0?T.texture:[T.texture];for(let me=0;me<pe.length;me++){let ge=pe[me],A=r.convert(ge.format,ge.colorSpace),W=r.convert(ge.type),ce=y(ge.internalFormat,A,W,ge.colorSpace),xe=Q(T);q&&z(T)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,xe,ce,T.width,T.height):z(T)?c.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,xe,ce,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,ce,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Le(P,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,P),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(T.depthTexture).__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),H(T.depthTexture,0);let pe=n.get(T.depthTexture).__webglTexture,me=Q(T);if(T.depthTexture.format===er)z(T)?c.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,pe,0,me):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,pe,0);else if(T.depthTexture.format===ys)z(T)?c.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,pe,0,me):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,pe,0);else throw new Error("Unknown depthTexture format")}function Pe(P){let T=n.get(P),q=P.isWebGLCubeRenderTarget===!0;if(P.depthTexture&&!T.__autoAllocateDepthBuffer){if(q)throw new Error("target.depthTexture not supported in Cube render targets");Le(T.__webglFramebuffer,P)}else if(q){T.__webglDepthbuffer=[];for(let pe=0;pe<6;pe++)t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[pe]),T.__webglDepthbuffer[pe]=i.createRenderbuffer(),He(T.__webglDepthbuffer[pe],P,!1)}else t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer=i.createRenderbuffer(),He(T.__webglDepthbuffer,P,!1);t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ye(P,T,q){let pe=n.get(P);T!==void 0&&Se(pe.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),q!==void 0&&Pe(P)}function G(P){let T=P.texture,q=n.get(P),pe=n.get(T);P.addEventListener("dispose",L),P.isWebGLMultipleRenderTargets!==!0&&(pe.__webglTexture===void 0&&(pe.__webglTexture=i.createTexture()),pe.__version=T.version,a.memory.textures++);let me=P.isWebGLCubeRenderTarget===!0,ge=P.isWebGLMultipleRenderTargets===!0,A=m(P)||o;if(me){q.__webglFramebuffer=[];for(let W=0;W<6;W++)if(o&&T.mipmaps&&T.mipmaps.length>0){q.__webglFramebuffer[W]=[];for(let ce=0;ce<T.mipmaps.length;ce++)q.__webglFramebuffer[W][ce]=i.createFramebuffer()}else q.__webglFramebuffer[W]=i.createFramebuffer()}else{if(o&&T.mipmaps&&T.mipmaps.length>0){q.__webglFramebuffer=[];for(let W=0;W<T.mipmaps.length;W++)q.__webglFramebuffer[W]=i.createFramebuffer()}else q.__webglFramebuffer=i.createFramebuffer();if(ge)if(s.drawBuffers){let W=P.texture;for(let ce=0,xe=W.length;ce<xe;ce++){let we=n.get(W[ce]);we.__webglTexture===void 0&&(we.__webglTexture=i.createTexture(),a.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(o&&P.samples>0&&z(P)===!1){let W=ge?T:[T];q.__webglMultisampledFramebuffer=i.createFramebuffer(),q.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let ce=0;ce<W.length;ce++){let xe=W[ce];q.__webglColorRenderbuffer[ce]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,q.__webglColorRenderbuffer[ce]);let we=r.convert(xe.format,xe.colorSpace),le=r.convert(xe.type),Ge=y(xe.internalFormat,we,le,xe.colorSpace,P.isXRRenderTarget===!0),Xe=Q(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,Xe,Ge,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ce,i.RENDERBUFFER,q.__webglColorRenderbuffer[ce])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(q.__webglDepthRenderbuffer=i.createRenderbuffer(),He(q.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(me){t.bindTexture(i.TEXTURE_CUBE_MAP,pe.__webglTexture),Z(i.TEXTURE_CUBE_MAP,T,A);for(let W=0;W<6;W++)if(o&&T.mipmaps&&T.mipmaps.length>0)for(let ce=0;ce<T.mipmaps.length;ce++)Se(q.__webglFramebuffer[W][ce],P,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+W,ce);else Se(q.__webglFramebuffer[W],P,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+W,0);x(T,A)&&b(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ge){let W=P.texture;for(let ce=0,xe=W.length;ce<xe;ce++){let we=W[ce],le=n.get(we);t.bindTexture(i.TEXTURE_2D,le.__webglTexture),Z(i.TEXTURE_2D,we,A),Se(q.__webglFramebuffer,P,we,i.COLOR_ATTACHMENT0+ce,i.TEXTURE_2D,0),x(we,A)&&b(i.TEXTURE_2D)}t.unbindTexture()}else{let W=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(o?W=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),t.bindTexture(W,pe.__webglTexture),Z(W,T,A),o&&T.mipmaps&&T.mipmaps.length>0)for(let ce=0;ce<T.mipmaps.length;ce++)Se(q.__webglFramebuffer[ce],P,T,i.COLOR_ATTACHMENT0,W,ce);else Se(q.__webglFramebuffer,P,T,i.COLOR_ATTACHMENT0,W,0);x(T,A)&&b(W),t.unbindTexture()}P.depthBuffer&&Pe(P)}function N(P){let T=m(P)||o,q=P.isWebGLMultipleRenderTargets===!0?P.texture:[P.texture];for(let pe=0,me=q.length;pe<me;pe++){let ge=q[pe];if(x(ge,T)){let A=P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,W=n.get(ge).__webglTexture;t.bindTexture(A,W),b(A),t.unbindTexture()}}}function k(P){if(o&&P.samples>0&&z(P)===!1){let T=P.isWebGLMultipleRenderTargets?P.texture:[P.texture],q=P.width,pe=P.height,me=i.COLOR_BUFFER_BIT,ge=[],A=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,W=n.get(P),ce=P.isWebGLMultipleRenderTargets===!0;if(ce)for(let xe=0;xe<T.length;xe++)t.bindFramebuffer(i.FRAMEBUFFER,W.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+xe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,W.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+xe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,W.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,W.__webglFramebuffer);for(let xe=0;xe<T.length;xe++){ge.push(i.COLOR_ATTACHMENT0+xe),P.depthBuffer&&ge.push(A);let we=W.__ignoreDepthValues!==void 0?W.__ignoreDepthValues:!1;if(we===!1&&(P.depthBuffer&&(me|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&(me|=i.STENCIL_BUFFER_BIT)),ce&&i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,W.__webglColorRenderbuffer[xe]),we===!0&&(i.invalidateFramebuffer(i.READ_FRAMEBUFFER,[A]),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[A])),ce){let le=n.get(T[xe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,le,0)}i.blitFramebuffer(0,0,q,pe,0,0,q,pe,me,i.NEAREST),l&&i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ge)}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ce)for(let xe=0;xe<T.length;xe++){t.bindFramebuffer(i.FRAMEBUFFER,W.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+xe,i.RENDERBUFFER,W.__webglColorRenderbuffer[xe]);let we=n.get(T[xe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,W.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+xe,i.TEXTURE_2D,we,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,W.__webglMultisampledFramebuffer)}}function Q(P){return Math.min(s.maxSamples,P.samples)}function z(P){let T=n.get(P);return o&&P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function ee(P){let T=a.render.frame;h.get(P)!==T&&(h.set(P,T),P.update())}function ie(P,T){let q=P.colorSpace,pe=P.format,me=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||P.format===Wh||q!==Wt&&q!==ti&&(pt.getTransfer(q)===Et?o===!1?e.has("EXT_sRGB")===!0&&pe===In?(P.format=Wh,P.minFilter=Lt,P.generateMipmaps=!1):T=vc.sRGBToLinear(T):(pe!==In||me!==yi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",q)),T}this.allocateTextureUnit=C,this.resetTextureUnits=V,this.setTexture2D=H,this.setTexture2DArray=Y,this.setTexture3D=$,this.setTextureCube=K,this.rebindTextures=Ye,this.setupRenderTarget=G,this.updateRenderTargetMipmap=N,this.updateMultisampleRenderTarget=k,this.setupDepthRenderbuffer=Pe,this.setupFrameBufferTexture=Se,this.useMultisampledRTT=z}function A_(i,e,t){let n=t.isWebGL2;function s(r,a=ti){let o,c=pt.getTransfer(a);if(r===yi)return i.UNSIGNED_BYTE;if(r===_0)return i.UNSIGNED_SHORT_4_4_4_4;if(r===M0)return i.UNSIGNED_SHORT_5_5_5_1;if(r===sb)return i.BYTE;if(r===rb)return i.SHORT;if(r===Nu)return i.UNSIGNED_SHORT;if(r===y0)return i.INT;if(r===ms)return i.UNSIGNED_INT;if(r===jn)return i.FLOAT;if(r===Ut)return n?i.HALF_FLOAT:(o=e.get("OES_texture_half_float"),o!==null?o.HALF_FLOAT_OES:null);if(r===ab)return i.ALPHA;if(r===In)return i.RGBA;if(r===ob)return i.LUMINANCE;if(r===cb)return i.LUMINANCE_ALPHA;if(r===er)return i.DEPTH_COMPONENT;if(r===ys)return i.DEPTH_STENCIL;if(r===Wh)return o=e.get("EXT_sRGB"),o!==null?o.SRGB_ALPHA_EXT:null;if(r===lb)return i.RED;if(r===w0)return i.RED_INTEGER;if(r===hb)return i.RG;if(r===S0)return i.RG_INTEGER;if(r===E0)return i.RGBA_INTEGER;if(r===ih||r===sh||r===rh||r===ah)if(c===Et)if(o=e.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(r===ih)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===sh)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===rh)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===ah)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=e.get("WEBGL_compressed_texture_s3tc"),o!==null){if(r===ih)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===sh)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===rh)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===ah)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===Df||r===kf||r===Nf||r===Of)if(o=e.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(r===Df)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===kf)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===Nf)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===Of)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===T0)return o=e.get("WEBGL_compressed_texture_etc1"),o!==null?o.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===Uf||r===Ff)if(o=e.get("WEBGL_compressed_texture_etc"),o!==null){if(r===Uf)return c===Et?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(r===Ff)return c===Et?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===zf||r===Bf||r===Hf||r===Gf||r===Vf||r===Wf||r===Xf||r===jf||r===qf||r===Yf||r===Kf||r===Zf||r===Jf||r===Qf)if(o=e.get("WEBGL_compressed_texture_astc"),o!==null){if(r===zf)return c===Et?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===Bf)return c===Et?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===Hf)return c===Et?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===Gf)return c===Et?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===Vf)return c===Et?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===Wf)return c===Et?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===Xf)return c===Et?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===jf)return c===Et?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===qf)return c===Et?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===Yf)return c===Et?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===Kf)return c===Et?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===Zf)return c===Et?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===Jf)return c===Et?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Qf)return c===Et?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===oh||r===$f||r===ep)if(o=e.get("EXT_texture_compression_bptc"),o!==null){if(r===oh)return c===Et?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===$f)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===ep)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===ub||r===tp||r===np||r===ip)if(o=e.get("EXT_texture_compression_rgtc"),o!==null){if(r===oh)return o.COMPRESSED_RED_RGTC1_EXT;if(r===tp)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===np)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===ip)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===qi?n?i.UNSIGNED_INT_24_8:(o=e.get("WEBGL_depth_texture"),o!==null?o.UNSIGNED_INT_24_8_WEBGL:null):i[r]!==void 0?i[r]:null}return{convert:s}}var su=class extends en{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},je=class extends Xt{constructor(){super(),this.isGroup=!0,this.type="Group"}},R_={type:"move"},Pa=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new je,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new je,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new R,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new R),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new je,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new R,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new R),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let v of e.hand.values()){let m=t.getJointPose(v,n),p=this._getHandJoint(l,v);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;l.inputState.pinching&&d>f+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=f-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(R_)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new je;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ru=class extends _i{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,u=null,d=null,f=null,g=null,v=t.getContextAttributes(),m=null,p=null,x=[],b=[],y=new de,S=null,w=new en;w.layers.enable(1),w.viewport=new bt;let E=new en;E.layers.enable(2),E.viewport=new bt;let L=[w,E],_=new su;_.layers.enable(1),_.layers.enable(2);let M=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let ue=x[Z];return ue===void 0&&(ue=new Pa,x[Z]=ue),ue.getTargetRaySpace()},this.getControllerGrip=function(Z){let ue=x[Z];return ue===void 0&&(ue=new Pa,x[Z]=ue),ue.getGripSpace()},this.getHand=function(Z){let ue=x[Z];return ue===void 0&&(ue=new Pa,x[Z]=ue),ue.getHandSpace()};function I(Z){let ue=b.indexOf(Z.inputSource);if(ue===-1)return;let be=x[ue];be!==void 0&&(be.update(Z.inputSource,Z.frame,l||a),be.dispatchEvent({type:Z.type,data:Z.inputSource}))}function V(){s.removeEventListener("select",I),s.removeEventListener("selectstart",I),s.removeEventListener("selectend",I),s.removeEventListener("squeeze",I),s.removeEventListener("squeezestart",I),s.removeEventListener("squeezeend",I),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",C);for(let Z=0;Z<x.length;Z++){let ue=b[Z];ue!==null&&(b[Z]=null,x[Z].disconnect(ue))}M=null,O=null,e.setRenderTarget(m),f=null,d=null,u=null,s=null,p=null,fe.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(y.width,y.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(Z){l=Z},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(m=e.getRenderTarget(),s.addEventListener("select",I),s.addEventListener("selectstart",I),s.addEventListener("selectend",I),s.addEventListener("squeeze",I),s.addEventListener("squeezestart",I),s.addEventListener("squeezeend",I),s.addEventListener("end",V),s.addEventListener("inputsourceschange",C),v.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(y),s.renderState.layers===void 0||e.capabilities.isWebGL2===!1){let ue={antialias:s.renderState.layers===void 0?v.antialias:!0,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,ue),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),p=new It(f.framebufferWidth,f.framebufferHeight,{format:In,type:yi,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil})}else{let ue=null,be=null,ke=null;v.depth&&(ke=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ue=v.stencil?ys:er,be=v.stencil?qi:ms);let Se={colorFormat:t.RGBA8,depthFormat:ke,scaleFactor:r};u=new XRWebGLBinding(s,t),d=u.createProjectionLayer(Se),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),p=new It(d.textureWidth,d.textureHeight,{format:In,type:yi,depthTexture:new Wr(d.textureWidth,d.textureHeight,be,void 0,void 0,void 0,void 0,void 0,void 0,ue),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0});let He=e.properties.get(p);He.__ignoreDepthValues=d.ignoreDepthValues}p.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),fe.setContext(s),fe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function C(Z){for(let ue=0;ue<Z.removed.length;ue++){let be=Z.removed[ue],ke=b.indexOf(be);ke>=0&&(b[ke]=null,x[ke].disconnect(be))}for(let ue=0;ue<Z.added.length;ue++){let be=Z.added[ue],ke=b.indexOf(be);if(ke===-1){for(let He=0;He<x.length;He++)if(He>=b.length){b.push(be),ke=He;break}else if(b[He]===null){b[He]=be,ke=He;break}if(ke===-1)break}let Se=x[ke];Se&&Se.connect(be)}}let U=new R,H=new R;function Y(Z,ue,be){U.setFromMatrixPosition(ue.matrixWorld),H.setFromMatrixPosition(be.matrixWorld);let ke=U.distanceTo(H),Se=ue.projectionMatrix.elements,He=be.projectionMatrix.elements,Le=Se[14]/(Se[10]-1),Pe=Se[14]/(Se[10]+1),Ye=(Se[9]+1)/Se[5],G=(Se[9]-1)/Se[5],N=(Se[8]-1)/Se[0],k=(He[8]+1)/He[0],Q=Le*N,z=Le*k,ee=ke/(-N+k),ie=ee*-N;ue.matrixWorld.decompose(Z.position,Z.quaternion,Z.scale),Z.translateX(ie),Z.translateZ(ee),Z.matrixWorld.compose(Z.position,Z.quaternion,Z.scale),Z.matrixWorldInverse.copy(Z.matrixWorld).invert();let P=Le+ee,T=Pe+ee,q=Q-ie,pe=z+(ke-ie),me=Ye*Pe/T*P,ge=G*Pe/T*P;Z.projectionMatrix.makePerspective(q,pe,me,ge,P,T),Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert()}function $(Z,ue){ue===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(ue.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;_.near=E.near=w.near=Z.near,_.far=E.far=w.far=Z.far,(M!==_.near||O!==_.far)&&(s.updateRenderState({depthNear:_.near,depthFar:_.far}),M=_.near,O=_.far);let ue=Z.parent,be=_.cameras;$(_,ue);for(let ke=0;ke<be.length;ke++)$(be[ke],ue);be.length===2?Y(_,w,E):_.projectionMatrix.copy(w.projectionMatrix),K(Z,_,ue)};function K(Z,ue,be){be===null?Z.matrix.copy(ue.matrixWorld):(Z.matrix.copy(be.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(ue.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(ue.projectionMatrix),Z.projectionMatrixInverse.copy(ue.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=Hr*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return _},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function(Z){c=Z,d!==null&&(d.fixedFoveation=Z),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Z)};let J=null;function he(Z,ue){if(h=ue.getViewerPose(l||a),g=ue,h!==null){let be=h.views;f!==null&&(e.setRenderTargetFramebuffer(p,f.framebuffer),e.setRenderTarget(p));let ke=!1;be.length!==_.cameras.length&&(_.cameras.length=0,ke=!0);for(let Se=0;Se<be.length;Se++){let He=be[Se],Le=null;if(f!==null)Le=f.getViewport(He);else{let Ye=u.getViewSubImage(d,He);Le=Ye.viewport,Se===0&&(e.setRenderTargetTextures(p,Ye.colorTexture,d.ignoreDepthValues?void 0:Ye.depthStencilTexture),e.setRenderTarget(p))}let Pe=L[Se];Pe===void 0&&(Pe=new en,Pe.layers.enable(Se),Pe.viewport=new bt,L[Se]=Pe),Pe.matrix.fromArray(He.transform.matrix),Pe.matrix.decompose(Pe.position,Pe.quaternion,Pe.scale),Pe.projectionMatrix.fromArray(He.projectionMatrix),Pe.projectionMatrixInverse.copy(Pe.projectionMatrix).invert(),Pe.viewport.set(Le.x,Le.y,Le.width,Le.height),Se===0&&(_.matrix.copy(Pe.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale)),ke===!0&&_.cameras.push(Pe)}}for(let be=0;be<x.length;be++){let ke=b[be],Se=x[be];ke!==null&&Se!==void 0&&Se.update(ke,ue,l||a)}J&&J(Z,ue),ue.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ue}),g=null}let fe=new D0;fe.setAnimationLoop(he),this.setAnimationLoop=function(Z){J=Z},this.dispose=function(){}}};function P_(i,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,I0(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,x,b,y){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,y)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),v(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?c(m,p,x,b):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===cn&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===cn&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let x=e.get(p).envMap;if(x&&(m.envMap.value=x,m.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap){m.lightMap.value=p.lightMap;let b=i._useLegacyLights===!0?Math.PI:1;m.lightMapIntensity.value=p.lightMapIntensity*b,t(p.lightMap,m.lightMapTransform)}p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,x,b){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*x,m.scale.value=b*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),e.get(p).envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,x){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===cn&&m.clearcoatNormalScale.value.negate())),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=x.texture,m.transmissionSamplerSize.value.set(x.width,x.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function v(m,p){let x=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(x.matrixWorld),m.nearDistance.value=x.shadow.camera.near,m.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function C_(i,e,t,n){let s={},r={},a=[],o=t.isWebGL2?i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS):0;function c(x,b){let y=b.program;n.uniformBlockBinding(x,y)}function l(x,b){let y=s[x.id];y===void 0&&(g(x),y=h(x),s[x.id]=y,x.addEventListener("dispose",m));let S=b.program;n.updateUBOMapping(x,S);let w=e.render.frame;r[x.id]!==w&&(d(x),r[x.id]=w)}function h(x){let b=u();x.__bindingPointIndex=b;let y=i.createBuffer(),S=x.__size,w=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,S,w),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,b,y),y}function u(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(x){let b=s[x.id],y=x.uniforms,S=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,b);for(let w=0,E=y.length;w<E;w++){let L=Array.isArray(y[w])?y[w]:[y[w]];for(let _=0,M=L.length;_<M;_++){let O=L[_];if(f(O,w,_,S)===!0){let I=O.__offset,V=Array.isArray(O.value)?O.value:[O.value],C=0;for(let U=0;U<V.length;U++){let H=V[U],Y=v(H);typeof H=="number"||typeof H=="boolean"?(O.__data[0]=H,i.bufferSubData(i.UNIFORM_BUFFER,I+C,O.__data)):H.isMatrix3?(O.__data[0]=H.elements[0],O.__data[1]=H.elements[1],O.__data[2]=H.elements[2],O.__data[3]=0,O.__data[4]=H.elements[3],O.__data[5]=H.elements[4],O.__data[6]=H.elements[5],O.__data[7]=0,O.__data[8]=H.elements[6],O.__data[9]=H.elements[7],O.__data[10]=H.elements[8],O.__data[11]=0):(H.toArray(O.__data,C),C+=Y.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,I,O.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(x,b,y,S){let w=x.value,E=b+"_"+y;if(S[E]===void 0)return typeof w=="number"||typeof w=="boolean"?S[E]=w:S[E]=w.clone(),!0;{let L=S[E];if(typeof w=="number"||typeof w=="boolean"){if(L!==w)return S[E]=w,!0}else if(L.equals(w)===!1)return L.copy(w),!0}return!1}function g(x){let b=x.uniforms,y=0,S=16;for(let E=0,L=b.length;E<L;E++){let _=Array.isArray(b[E])?b[E]:[b[E]];for(let M=0,O=_.length;M<O;M++){let I=_[M],V=Array.isArray(I.value)?I.value:[I.value];for(let C=0,U=V.length;C<U;C++){let H=V[C],Y=v(H),$=y%S;$!==0&&S-$<Y.boundary&&(y+=S-$),I.__data=new Float32Array(Y.storage/Float32Array.BYTES_PER_ELEMENT),I.__offset=y,y+=Y.storage}}}let w=y%S;return w>0&&(y+=S-w),x.__size=y,x.__cache={},this}function v(x){let b={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(b.boundary=4,b.storage=4):x.isVector2?(b.boundary=8,b.storage=8):x.isVector3||x.isColor?(b.boundary=16,b.storage=12):x.isVector4?(b.boundary=16,b.storage=16):x.isMatrix3?(b.boundary=48,b.storage=48):x.isMatrix4?(b.boundary=64,b.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),b}function m(x){let b=x.target;b.removeEventListener("dispose",m);let y=a.indexOf(b.__bindingPointIndex);a.splice(y,1),i.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function p(){for(let x in s)i.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:c,update:l,dispose:p}}var Ua=class{constructor(e={}){let{canvas:t=Ub(),context:n=null,depth:s=!0,stencil:r=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1}=e;this.isWebGLRenderer=!0;let d;n!==null?d=n.getContextAttributes().alpha:d=a;let f=new Uint32Array(4),g=new Int32Array(4),v=null,m=null,p=[],x=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=tt,this._useLegacyLights=!1,this.toneMapping=xs,this.toneMappingExposure=1;let b=this,y=!1,S=0,w=0,E=null,L=-1,_=null,M=new bt,O=new bt,I=null,V=new Ae(0),C=0,U=t.width,H=t.height,Y=1,$=null,K=null,J=new bt(0,0,U,H),he=new bt(0,0,U,H),fe=!1,Z=new Oa,ue=!1,be=!1,ke=null,Se=new Re,He=new de,Le=new R,Pe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Ye(){return E===null?Y:1}let G=n;function N(D,te){for(let ae=0;ae<D.length;ae++){let oe=D[ae],re=t.getContext(oe,te);if(re!==null)return re}return null}try{let D={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Au}`),t.addEventListener("webglcontextlost",ye,!1),t.addEventListener("webglcontextrestored",X,!1),t.addEventListener("webglcontextcreationerror",Me,!1),G===null){let te=["webgl2","webgl","experimental-webgl"];if(b.isWebGL1Renderer===!0&&te.shift(),G=N(te,D),G===null)throw N(te)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&G instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),G.getShaderPrecisionFormat===void 0&&(G.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(D){throw console.error("THREE.WebGLRenderer: "+D.message),D}let k,Q,z,ee,ie,P,T,q,pe,me,ge,A,W,ce,xe,we,le,Ge,Xe,Ve,Ne,Ie,F,_e;function Be(){k=new K1(G),Q=new V1(G,k,e),k.init(Q),Ie=new A_(G,k,Q),z=new E_(G,k,Q),ee=new Q1(G),ie=new f_,P=new T_(G,k,z,ie,Q,Ie,ee),T=new X1(b),q=new Y1(b),pe=new ax(G,Q),F=new H1(G,k,pe,Q),me=new Z1(G,pe,ee,F),ge=new ny(G,me,pe,ee),Xe=new ty(G,Q,P),we=new W1(ie),A=new d_(b,T,q,k,Q,F,we),W=new P_(b,ie),ce=new m_,xe=new __(k,Q),Ge=new B1(b,T,q,z,ge,d,c),le=new S_(b,ge,Q),_e=new C_(G,ee,Q,z),Ve=new G1(G,k,ee,Q),Ne=new J1(G,k,ee,Q),ee.programs=A.programs,b.capabilities=Q,b.extensions=k,b.properties=ie,b.renderLists=ce,b.shadowMap=le,b.state=z,b.info=ee}Be();let De=new ru(b,G);this.xr=De,this.getContext=function(){return G},this.getContextAttributes=function(){return G.getContextAttributes()},this.forceContextLoss=function(){let D=k.get("WEBGL_lose_context");D&&D.loseContext()},this.forceContextRestore=function(){let D=k.get("WEBGL_lose_context");D&&D.restoreContext()},this.getPixelRatio=function(){return Y},this.setPixelRatio=function(D){D!==void 0&&(Y=D,this.setSize(U,H,!1))},this.getSize=function(D){return D.set(U,H)},this.setSize=function(D,te,ae=!0){if(De.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}U=D,H=te,t.width=Math.floor(D*Y),t.height=Math.floor(te*Y),ae===!0&&(t.style.width=D+"px",t.style.height=te+"px"),this.setViewport(0,0,D,te)},this.getDrawingBufferSize=function(D){return D.set(U*Y,H*Y).floor()},this.setDrawingBufferSize=function(D,te,ae){U=D,H=te,Y=ae,t.width=Math.floor(D*ae),t.height=Math.floor(te*ae),this.setViewport(0,0,D,te)},this.getCurrentViewport=function(D){return D.copy(M)},this.getViewport=function(D){return D.copy(J)},this.setViewport=function(D,te,ae,oe){D.isVector4?J.set(D.x,D.y,D.z,D.w):J.set(D,te,ae,oe),z.viewport(M.copy(J).multiplyScalar(Y).floor())},this.getScissor=function(D){return D.copy(he)},this.setScissor=function(D,te,ae,oe){D.isVector4?he.set(D.x,D.y,D.z,D.w):he.set(D,te,ae,oe),z.scissor(O.copy(he).multiplyScalar(Y).floor())},this.getScissorTest=function(){return fe},this.setScissorTest=function(D){z.setScissorTest(fe=D)},this.setOpaqueSort=function(D){$=D},this.setTransparentSort=function(D){K=D},this.getClearColor=function(D){return D.copy(Ge.getClearColor())},this.setClearColor=function(){Ge.setClearColor.apply(Ge,arguments)},this.getClearAlpha=function(){return Ge.getClearAlpha()},this.setClearAlpha=function(){Ge.setClearAlpha.apply(Ge,arguments)},this.clear=function(D=!0,te=!0,ae=!0){let oe=0;if(D){let re=!1;if(E!==null){let Oe=E.texture.format;re=Oe===E0||Oe===S0||Oe===w0}if(re){let Oe=E.texture.type,qe=Oe===yi||Oe===ms||Oe===Nu||Oe===qi||Oe===_0||Oe===M0,Qe=Ge.getClearColor(),et=Ge.getClearAlpha(),ot=Qe.r,it=Qe.g,st=Qe.b;qe?(f[0]=ot,f[1]=it,f[2]=st,f[3]=et,G.clearBufferuiv(G.COLOR,0,f)):(g[0]=ot,g[1]=it,g[2]=st,g[3]=et,G.clearBufferiv(G.COLOR,0,g))}else oe|=G.COLOR_BUFFER_BIT}te&&(oe|=G.DEPTH_BUFFER_BIT),ae&&(oe|=G.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G.clear(oe)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ye,!1),t.removeEventListener("webglcontextrestored",X,!1),t.removeEventListener("webglcontextcreationerror",Me,!1),ce.dispose(),xe.dispose(),ie.dispose(),T.dispose(),q.dispose(),ge.dispose(),F.dispose(),_e.dispose(),A.dispose(),De.dispose(),De.removeEventListener("sessionstart",Jt),De.removeEventListener("sessionend",mt),ke&&(ke.dispose(),ke=null),an.stop()};function ye(D){D.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),y=!0}function X(){console.log("THREE.WebGLRenderer: Context Restored."),y=!1;let D=ee.autoReset,te=le.enabled,ae=le.autoUpdate,oe=le.needsUpdate,re=le.type;Be(),ee.autoReset=D,le.enabled=te,le.autoUpdate=ae,le.needsUpdate=oe,le.type=re}function Me(D){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",D.statusMessage)}function Ce(D){let te=D.target;te.removeEventListener("dispose",Ce),Je(te)}function Je(D){Ze(D),ie.remove(D)}function Ze(D){let te=ie.get(D).programs;te!==void 0&&(te.forEach(function(ae){A.releaseProgram(ae)}),D.isShaderMaterial&&A.releaseShaderCache(D))}this.renderBufferDirect=function(D,te,ae,oe,re,Oe){te===null&&(te=Pe);let qe=re.isMesh&&re.matrixWorld.determinant()<0,Qe=Eg(D,te,ae,oe,re);z.setMaterial(oe,qe);let et=ae.index,ot=1;if(oe.wireframe===!0){if(et=me.getWireframeAttribute(ae),et===void 0)return;ot=2}let it=ae.drawRange,st=ae.attributes.position,Qt=it.start*ot,Vn=(it.start+it.count)*ot;Oe!==null&&(Qt=Math.max(Qt,Oe.start*ot),Vn=Math.min(Vn,(Oe.start+Oe.count)*ot)),et!==null?(Qt=Math.max(Qt,0),Vn=Math.min(Vn,et.count)):st!=null&&(Qt=Math.max(Qt,0),Vn=Math.min(Vn,st.count));let wn=Vn-Qt;if(wn<0||wn===1/0)return;F.setup(re,oe,Qe,ae,et);let Ui,Gt=Ve;if(et!==null&&(Ui=pe.get(et),Gt=Ne,Gt.setIndex(Ui)),re.isMesh)oe.wireframe===!0?(z.setLineWidth(oe.wireframeLinewidth*Ye()),Gt.setMode(G.LINES)):Gt.setMode(G.TRIANGLES);else if(re.isLine){let ct=oe.linewidth;ct===void 0&&(ct=1),z.setLineWidth(ct*Ye()),re.isLineSegments?Gt.setMode(G.LINES):re.isLineLoop?Gt.setMode(G.LINE_LOOP):Gt.setMode(G.LINE_STRIP)}else re.isPoints?Gt.setMode(G.POINTS):re.isSprite&&Gt.setMode(G.TRIANGLES);if(re.isBatchedMesh)Gt.renderMultiDraw(re._multiDrawStarts,re._multiDrawCounts,re._multiDrawCount);else if(re.isInstancedMesh)Gt.renderInstances(Qt,wn,re.count);else if(ae.isInstancedBufferGeometry){let ct=ae._maxInstanceCount!==void 0?ae._maxInstanceCount:1/0,$l=Math.min(ae.instanceCount,ct);Gt.renderInstances(Qt,wn,$l)}else Gt.render(Qt,wn)};function ht(D,te,ae){D.transparent===!0&&D.side===Tt&&D.forceSinglePass===!1?(D.side=cn,D.needsUpdate=!0,Co(D,te,ae),D.side=Bn,D.needsUpdate=!0,Co(D,te,ae),D.side=Tt):Co(D,te,ae)}this.compile=function(D,te,ae=null){ae===null&&(ae=D),m=xe.get(ae),m.init(),x.push(m),ae.traverseVisible(function(re){re.isLight&&re.layers.test(te.layers)&&(m.pushLight(re),re.castShadow&&m.pushShadow(re))}),D!==ae&&D.traverseVisible(function(re){re.isLight&&re.layers.test(te.layers)&&(m.pushLight(re),re.castShadow&&m.pushShadow(re))}),m.setupLights(b._useLegacyLights);let oe=new Set;return D.traverse(function(re){let Oe=re.material;if(Oe)if(Array.isArray(Oe))for(let qe=0;qe<Oe.length;qe++){let Qe=Oe[qe];ht(Qe,ae,re),oe.add(Qe)}else ht(Oe,ae,re),oe.add(Oe)}),x.pop(),m=null,oe},this.compileAsync=function(D,te,ae=null){let oe=this.compile(D,te,ae);return new Promise(re=>{function Oe(){if(oe.forEach(function(qe){ie.get(qe).currentProgram.isReady()&&oe.delete(qe)}),oe.size===0){re(D);return}setTimeout(Oe,10)}k.get("KHR_parallel_shader_compile")!==null?Oe():setTimeout(Oe,10)})};let ut=null;function qt(D){ut&&ut(D)}function Jt(){an.stop()}function mt(){an.start()}let an=new D0;an.setAnimationLoop(qt),typeof self<"u"&&an.setContext(self),this.setAnimationLoop=function(D){ut=D,De.setAnimationLoop(D),D===null?an.stop():an.start()},De.addEventListener("sessionstart",Jt),De.addEventListener("sessionend",mt),this.render=function(D,te){if(te!==void 0&&te.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(y===!0)return;D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),te.parent===null&&te.matrixWorldAutoUpdate===!0&&te.updateMatrixWorld(),De.enabled===!0&&De.isPresenting===!0&&(De.cameraAutoUpdate===!0&&De.updateCamera(te),te=De.getCamera()),D.isScene===!0&&D.onBeforeRender(b,D,te,E),m=xe.get(D,x.length),m.init(),x.push(m),Se.multiplyMatrices(te.projectionMatrix,te.matrixWorldInverse),Z.setFromProjectionMatrix(Se),be=this.localClippingEnabled,ue=we.init(this.clippingPlanes,be),v=ce.get(D,p.length),v.init(),p.push(v),bi(D,te,0,b.sortObjects),v.finish(),b.sortObjects===!0&&v.sort($,K),this.info.render.frame++,ue===!0&&we.beginShadows();let ae=m.state.shadowsArray;if(le.render(ae,D,te),ue===!0&&we.endShadows(),this.info.autoReset===!0&&this.info.reset(),Ge.render(v,D),m.setupLights(b._useLegacyLights),te.isArrayCamera){let oe=te.cameras;for(let re=0,Oe=oe.length;re<Oe;re++){let qe=oe[re];vf(v,D,qe,qe.viewport)}}else vf(v,D,te);E!==null&&(P.updateMultisampleRenderTarget(E),P.updateRenderTargetMipmap(E)),D.isScene===!0&&D.onAfterRender(b,D,te),F.resetDefaultState(),L=-1,_=null,x.pop(),x.length>0?m=x[x.length-1]:m=null,p.pop(),p.length>0?v=p[p.length-1]:v=null};function bi(D,te,ae,oe){if(D.visible===!1)return;if(D.layers.test(te.layers)){if(D.isGroup)ae=D.renderOrder;else if(D.isLOD)D.autoUpdate===!0&&D.update(te);else if(D.isLight)m.pushLight(D),D.castShadow&&m.pushShadow(D);else if(D.isSprite){if(!D.frustumCulled||Z.intersectsSprite(D)){oe&&Le.setFromMatrixPosition(D.matrixWorld).applyMatrix4(Se);let qe=ge.update(D),Qe=D.material;Qe.visible&&v.push(D,qe,Qe,ae,Le.z,null)}}else if((D.isMesh||D.isLine||D.isPoints)&&(!D.frustumCulled||Z.intersectsObject(D))){let qe=ge.update(D),Qe=D.material;if(oe&&(D.boundingSphere!==void 0?(D.boundingSphere===null&&D.computeBoundingSphere(),Le.copy(D.boundingSphere.center)):(qe.boundingSphere===null&&qe.computeBoundingSphere(),Le.copy(qe.boundingSphere.center)),Le.applyMatrix4(D.matrixWorld).applyMatrix4(Se)),Array.isArray(Qe)){let et=qe.groups;for(let ot=0,it=et.length;ot<it;ot++){let st=et[ot],Qt=Qe[st.materialIndex];Qt&&Qt.visible&&v.push(D,qe,Qt,ae,Le.z,st)}}else Qe.visible&&v.push(D,qe,Qe,ae,Le.z,null)}}let Oe=D.children;for(let qe=0,Qe=Oe.length;qe<Qe;qe++)bi(Oe[qe],te,ae,oe)}function vf(D,te,ae,oe){let re=D.opaque,Oe=D.transmissive,qe=D.transparent;m.setupLightsView(ae),ue===!0&&we.setGlobalState(b.clippingPlanes,ae),Oe.length>0&&Sg(re,Oe,te,ae),oe&&z.viewport(M.copy(oe)),re.length>0&&Po(re,te,ae),Oe.length>0&&Po(Oe,te,ae),qe.length>0&&Po(qe,te,ae),z.buffers.depth.setTest(!0),z.buffers.depth.setMask(!0),z.buffers.color.setMask(!0),z.setPolygonOffset(!1)}function Sg(D,te,ae,oe){if((ae.isScene===!0?ae.overrideMaterial:null)!==null)return;let Oe=Q.isWebGL2;ke===null&&(ke=new It(1,1,{generateMipmaps:!0,type:k.has("EXT_color_buffer_half_float")?Ut:yi,minFilter:Ki,samples:Oe?4:0})),b.getDrawingBufferSize(He),Oe?ke.setSize(He.x,He.y):ke.setSize(xc(He.x),xc(He.y));let qe=b.getRenderTarget();b.setRenderTarget(ke),b.getClearColor(V),C=b.getClearAlpha(),C<1&&b.setClearColor(16777215,.5),b.clear();let Qe=b.toneMapping;b.toneMapping=xs,Po(D,ae,oe),P.updateMultisampleRenderTarget(ke),P.updateRenderTargetMipmap(ke);let et=!1;for(let ot=0,it=te.length;ot<it;ot++){let st=te[ot],Qt=st.object,Vn=st.geometry,wn=st.material,Ui=st.group;if(wn.side===Tt&&Qt.layers.test(oe.layers)){let Gt=wn.side;wn.side=cn,wn.needsUpdate=!0,yf(Qt,ae,oe,Vn,wn,Ui),wn.side=Gt,wn.needsUpdate=!0,et=!0}}et===!0&&(P.updateMultisampleRenderTarget(ke),P.updateRenderTargetMipmap(ke)),b.setRenderTarget(qe),b.setClearColor(V,C),b.toneMapping=Qe}function Po(D,te,ae){let oe=te.isScene===!0?te.overrideMaterial:null;for(let re=0,Oe=D.length;re<Oe;re++){let qe=D[re],Qe=qe.object,et=qe.geometry,ot=oe===null?qe.material:oe,it=qe.group;Qe.layers.test(ae.layers)&&yf(Qe,te,ae,et,ot,it)}}function yf(D,te,ae,oe,re,Oe){D.onBeforeRender(b,te,ae,oe,re,Oe),D.modelViewMatrix.multiplyMatrices(ae.matrixWorldInverse,D.matrixWorld),D.normalMatrix.getNormalMatrix(D.modelViewMatrix),re.onBeforeRender(b,te,ae,oe,D,Oe),re.transparent===!0&&re.side===Tt&&re.forceSinglePass===!1?(re.side=cn,re.needsUpdate=!0,b.renderBufferDirect(ae,te,oe,re,D,Oe),re.side=Bn,re.needsUpdate=!0,b.renderBufferDirect(ae,te,oe,re,D,Oe),re.side=Tt):b.renderBufferDirect(ae,te,oe,re,D,Oe),D.onAfterRender(b,te,ae,oe,re,Oe)}function Co(D,te,ae){te.isScene!==!0&&(te=Pe);let oe=ie.get(D),re=m.state.lights,Oe=m.state.shadowsArray,qe=re.state.version,Qe=A.getParameters(D,re.state,Oe,te,ae),et=A.getProgramCacheKey(Qe),ot=oe.programs;oe.environment=D.isMeshStandardMaterial?te.environment:null,oe.fog=te.fog,oe.envMap=(D.isMeshStandardMaterial?q:T).get(D.envMap||oe.environment),ot===void 0&&(D.addEventListener("dispose",Ce),ot=new Map,oe.programs=ot);let it=ot.get(et);if(it!==void 0){if(oe.currentProgram===it&&oe.lightsStateVersion===qe)return Mf(D,Qe),it}else Qe.uniforms=A.getUniforms(D),D.onBuild(ae,Qe,b),D.onBeforeCompile(Qe,b),it=A.acquireProgram(Qe,et),ot.set(et,it),oe.uniforms=Qe.uniforms;let st=oe.uniforms;return(!D.isShaderMaterial&&!D.isRawShaderMaterial||D.clipping===!0)&&(st.clippingPlanes=we.uniform),Mf(D,Qe),oe.needsLights=Ag(D),oe.lightsStateVersion=qe,oe.needsLights&&(st.ambientLightColor.value=re.state.ambient,st.lightProbe.value=re.state.probe,st.directionalLights.value=re.state.directional,st.directionalLightShadows.value=re.state.directionalShadow,st.spotLights.value=re.state.spot,st.spotLightShadows.value=re.state.spotShadow,st.rectAreaLights.value=re.state.rectArea,st.ltc_1.value=re.state.rectAreaLTC1,st.ltc_2.value=re.state.rectAreaLTC2,st.pointLights.value=re.state.point,st.pointLightShadows.value=re.state.pointShadow,st.hemisphereLights.value=re.state.hemi,st.directionalShadowMap.value=re.state.directionalShadowMap,st.directionalShadowMatrix.value=re.state.directionalShadowMatrix,st.spotShadowMap.value=re.state.spotShadowMap,st.spotLightMatrix.value=re.state.spotLightMatrix,st.spotLightMap.value=re.state.spotLightMap,st.pointShadowMap.value=re.state.pointShadowMap,st.pointShadowMatrix.value=re.state.pointShadowMatrix),oe.currentProgram=it,oe.uniformsList=null,it}function _f(D){if(D.uniformsList===null){let te=D.currentProgram.getUniforms();D.uniformsList=Ur.seqWithValue(te.seq,D.uniforms)}return D.uniformsList}function Mf(D,te){let ae=ie.get(D);ae.outputColorSpace=te.outputColorSpace,ae.batching=te.batching,ae.instancing=te.instancing,ae.instancingColor=te.instancingColor,ae.skinning=te.skinning,ae.morphTargets=te.morphTargets,ae.morphNormals=te.morphNormals,ae.morphColors=te.morphColors,ae.morphTargetsCount=te.morphTargetsCount,ae.numClippingPlanes=te.numClippingPlanes,ae.numIntersection=te.numClipIntersection,ae.vertexAlphas=te.vertexAlphas,ae.vertexTangents=te.vertexTangents,ae.toneMapping=te.toneMapping}function Eg(D,te,ae,oe,re){te.isScene!==!0&&(te=Pe),P.resetTextureUnits();let Oe=te.fog,qe=oe.isMeshStandardMaterial?te.environment:null,Qe=E===null?b.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:Wt,et=(oe.isMeshStandardMaterial?q:T).get(oe.envMap||qe),ot=oe.vertexColors===!0&&!!ae.attributes.color&&ae.attributes.color.itemSize===4,it=!!ae.attributes.tangent&&(!!oe.normalMap||oe.anisotropy>0),st=!!ae.morphAttributes.position,Qt=!!ae.morphAttributes.normal,Vn=!!ae.morphAttributes.color,wn=xs;oe.toneMapped&&(E===null||E.isXRRenderTarget===!0)&&(wn=b.toneMapping);let Ui=ae.morphAttributes.position||ae.morphAttributes.normal||ae.morphAttributes.color,Gt=Ui!==void 0?Ui.length:0,ct=ie.get(oe),$l=m.state.lights;if(ue===!0&&(be===!0||D!==_)){let Qn=D===_&&oe.id===L;we.setState(oe,D,Qn)}let Yt=!1;oe.version===ct.__version?(ct.needsLights&&ct.lightsStateVersion!==$l.state.version||ct.outputColorSpace!==Qe||re.isBatchedMesh&&ct.batching===!1||!re.isBatchedMesh&&ct.batching===!0||re.isInstancedMesh&&ct.instancing===!1||!re.isInstancedMesh&&ct.instancing===!0||re.isSkinnedMesh&&ct.skinning===!1||!re.isSkinnedMesh&&ct.skinning===!0||re.isInstancedMesh&&ct.instancingColor===!0&&re.instanceColor===null||re.isInstancedMesh&&ct.instancingColor===!1&&re.instanceColor!==null||ct.envMap!==et||oe.fog===!0&&ct.fog!==Oe||ct.numClippingPlanes!==void 0&&(ct.numClippingPlanes!==we.numPlanes||ct.numIntersection!==we.numIntersection)||ct.vertexAlphas!==ot||ct.vertexTangents!==it||ct.morphTargets!==st||ct.morphNormals!==Qt||ct.morphColors!==Vn||ct.toneMapping!==wn||Q.isWebGL2===!0&&ct.morphTargetsCount!==Gt)&&(Yt=!0):(Yt=!0,ct.__version=oe.version);let Ws=ct.currentProgram;Yt===!0&&(Ws=Co(oe,te,re));let wf=!1,xa=!1,eh=!1,Pn=Ws.getUniforms(),Xs=ct.uniforms;if(z.useProgram(Ws.program)&&(wf=!0,xa=!0,eh=!0),oe.id!==L&&(L=oe.id,xa=!0),wf||_!==D){Pn.setValue(G,"projectionMatrix",D.projectionMatrix),Pn.setValue(G,"viewMatrix",D.matrixWorldInverse);let Qn=Pn.map.cameraPosition;Qn!==void 0&&Qn.setValue(G,Le.setFromMatrixPosition(D.matrixWorld)),Q.logarithmicDepthBuffer&&Pn.setValue(G,"logDepthBufFC",2/(Math.log(D.far+1)/Math.LN2)),(oe.isMeshPhongMaterial||oe.isMeshToonMaterial||oe.isMeshLambertMaterial||oe.isMeshBasicMaterial||oe.isMeshStandardMaterial||oe.isShaderMaterial)&&Pn.setValue(G,"isOrthographic",D.isOrthographicCamera===!0),_!==D&&(_=D,xa=!0,eh=!0)}if(re.isSkinnedMesh){Pn.setOptional(G,re,"bindMatrix"),Pn.setOptional(G,re,"bindMatrixInverse");let Qn=re.skeleton;Qn&&(Q.floatVertexTextures?(Qn.boneTexture===null&&Qn.computeBoneTexture(),Pn.setValue(G,"boneTexture",Qn.boneTexture,P)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}re.isBatchedMesh&&(Pn.setOptional(G,re,"batchingTexture"),Pn.setValue(G,"batchingTexture",re._matricesTexture,P));let th=ae.morphAttributes;if((th.position!==void 0||th.normal!==void 0||th.color!==void 0&&Q.isWebGL2===!0)&&Xe.update(re,ae,Ws),(xa||ct.receiveShadow!==re.receiveShadow)&&(ct.receiveShadow=re.receiveShadow,Pn.setValue(G,"receiveShadow",re.receiveShadow)),oe.isMeshGouraudMaterial&&oe.envMap!==null&&(Xs.envMap.value=et,Xs.flipEnvMap.value=et.isCubeTexture&&et.isRenderTargetTexture===!1?-1:1),xa&&(Pn.setValue(G,"toneMappingExposure",b.toneMappingExposure),ct.needsLights&&Tg(Xs,eh),Oe&&oe.fog===!0&&W.refreshFogUniforms(Xs,Oe),W.refreshMaterialUniforms(Xs,oe,Y,H,ke),Ur.upload(G,_f(ct),Xs,P)),oe.isShaderMaterial&&oe.uniformsNeedUpdate===!0&&(Ur.upload(G,_f(ct),Xs,P),oe.uniformsNeedUpdate=!1),oe.isSpriteMaterial&&Pn.setValue(G,"center",re.center),Pn.setValue(G,"modelViewMatrix",re.modelViewMatrix),Pn.setValue(G,"normalMatrix",re.normalMatrix),Pn.setValue(G,"modelMatrix",re.matrixWorld),oe.isShaderMaterial||oe.isRawShaderMaterial){let Qn=oe.uniformsGroups;for(let nh=0,Rg=Qn.length;nh<Rg;nh++)if(Q.isWebGL2){let Sf=Qn[nh];_e.update(Sf,Ws),_e.bind(Sf,Ws)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Ws}function Tg(D,te){D.ambientLightColor.needsUpdate=te,D.lightProbe.needsUpdate=te,D.directionalLights.needsUpdate=te,D.directionalLightShadows.needsUpdate=te,D.pointLights.needsUpdate=te,D.pointLightShadows.needsUpdate=te,D.spotLights.needsUpdate=te,D.spotLightShadows.needsUpdate=te,D.rectAreaLights.needsUpdate=te,D.hemisphereLights.needsUpdate=te}function Ag(D){return D.isMeshLambertMaterial||D.isMeshToonMaterial||D.isMeshPhongMaterial||D.isMeshStandardMaterial||D.isShadowMaterial||D.isShaderMaterial&&D.lights===!0}this.getActiveCubeFace=function(){return S},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(D,te,ae){ie.get(D.texture).__webglTexture=te,ie.get(D.depthTexture).__webglTexture=ae;let oe=ie.get(D);oe.__hasExternalTextures=!0,oe.__hasExternalTextures&&(oe.__autoAllocateDepthBuffer=ae===void 0,oe.__autoAllocateDepthBuffer||k.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),oe.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(D,te){let ae=ie.get(D);ae.__webglFramebuffer=te,ae.__useDefaultFramebuffer=te===void 0},this.setRenderTarget=function(D,te=0,ae=0){E=D,S=te,w=ae;let oe=!0,re=null,Oe=!1,qe=!1;if(D){let et=ie.get(D);et.__useDefaultFramebuffer!==void 0?(z.bindFramebuffer(G.FRAMEBUFFER,null),oe=!1):et.__webglFramebuffer===void 0?P.setupRenderTarget(D):et.__hasExternalTextures&&P.rebindTextures(D,ie.get(D.texture).__webglTexture,ie.get(D.depthTexture).__webglTexture);let ot=D.texture;(ot.isData3DTexture||ot.isDataArrayTexture||ot.isCompressedArrayTexture)&&(qe=!0);let it=ie.get(D).__webglFramebuffer;D.isWebGLCubeRenderTarget?(Array.isArray(it[te])?re=it[te][ae]:re=it[te],Oe=!0):Q.isWebGL2&&D.samples>0&&P.useMultisampledRTT(D)===!1?re=ie.get(D).__webglMultisampledFramebuffer:Array.isArray(it)?re=it[ae]:re=it,M.copy(D.viewport),O.copy(D.scissor),I=D.scissorTest}else M.copy(J).multiplyScalar(Y).floor(),O.copy(he).multiplyScalar(Y).floor(),I=fe;if(z.bindFramebuffer(G.FRAMEBUFFER,re)&&Q.drawBuffers&&oe&&z.drawBuffers(D,re),z.viewport(M),z.scissor(O),z.setScissorTest(I),Oe){let et=ie.get(D.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_CUBE_MAP_POSITIVE_X+te,et.__webglTexture,ae)}else if(qe){let et=ie.get(D.texture),ot=te||0;G.framebufferTextureLayer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,et.__webglTexture,ae||0,ot)}L=-1},this.readRenderTargetPixels=function(D,te,ae,oe,re,Oe,qe){if(!(D&&D.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Qe=ie.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&qe!==void 0&&(Qe=Qe[qe]),Qe){z.bindFramebuffer(G.FRAMEBUFFER,Qe);try{let et=D.texture,ot=et.format,it=et.type;if(ot!==In&&Ie.convert(ot)!==G.getParameter(G.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}let st=it===Ut&&(k.has("EXT_color_buffer_half_float")||Q.isWebGL2&&k.has("EXT_color_buffer_float"));if(it!==yi&&Ie.convert(it)!==G.getParameter(G.IMPLEMENTATION_COLOR_READ_TYPE)&&!(it===jn&&(Q.isWebGL2||k.has("OES_texture_float")||k.has("WEBGL_color_buffer_float")))&&!st){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}te>=0&&te<=D.width-oe&&ae>=0&&ae<=D.height-re&&G.readPixels(te,ae,oe,re,Ie.convert(ot),Ie.convert(it),Oe)}finally{let et=E!==null?ie.get(E).__webglFramebuffer:null;z.bindFramebuffer(G.FRAMEBUFFER,et)}}},this.copyFramebufferToTexture=function(D,te,ae=0){let oe=Math.pow(2,-ae),re=Math.floor(te.image.width*oe),Oe=Math.floor(te.image.height*oe);P.setTexture2D(te,0),G.copyTexSubImage2D(G.TEXTURE_2D,ae,0,0,D.x,D.y,re,Oe),z.unbindTexture()},this.copyTextureToTexture=function(D,te,ae,oe=0){let re=te.image.width,Oe=te.image.height,qe=Ie.convert(ae.format),Qe=Ie.convert(ae.type);P.setTexture2D(ae,0),G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,ae.flipY),G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,ae.premultiplyAlpha),G.pixelStorei(G.UNPACK_ALIGNMENT,ae.unpackAlignment),te.isDataTexture?G.texSubImage2D(G.TEXTURE_2D,oe,D.x,D.y,re,Oe,qe,Qe,te.image.data):te.isCompressedTexture?G.compressedTexSubImage2D(G.TEXTURE_2D,oe,D.x,D.y,te.mipmaps[0].width,te.mipmaps[0].height,qe,te.mipmaps[0].data):G.texSubImage2D(G.TEXTURE_2D,oe,D.x,D.y,qe,Qe,te.image),oe===0&&ae.generateMipmaps&&G.generateMipmap(G.TEXTURE_2D),z.unbindTexture()},this.copyTextureToTexture3D=function(D,te,ae,oe,re=0){if(b.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}let Oe=D.max.x-D.min.x+1,qe=D.max.y-D.min.y+1,Qe=D.max.z-D.min.z+1,et=Ie.convert(oe.format),ot=Ie.convert(oe.type),it;if(oe.isData3DTexture)P.setTexture3D(oe,0),it=G.TEXTURE_3D;else if(oe.isDataArrayTexture||oe.isCompressedArrayTexture)P.setTexture2DArray(oe,0),it=G.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,oe.flipY),G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,oe.premultiplyAlpha),G.pixelStorei(G.UNPACK_ALIGNMENT,oe.unpackAlignment);let st=G.getParameter(G.UNPACK_ROW_LENGTH),Qt=G.getParameter(G.UNPACK_IMAGE_HEIGHT),Vn=G.getParameter(G.UNPACK_SKIP_PIXELS),wn=G.getParameter(G.UNPACK_SKIP_ROWS),Ui=G.getParameter(G.UNPACK_SKIP_IMAGES),Gt=ae.isCompressedTexture?ae.mipmaps[re]:ae.image;G.pixelStorei(G.UNPACK_ROW_LENGTH,Gt.width),G.pixelStorei(G.UNPACK_IMAGE_HEIGHT,Gt.height),G.pixelStorei(G.UNPACK_SKIP_PIXELS,D.min.x),G.pixelStorei(G.UNPACK_SKIP_ROWS,D.min.y),G.pixelStorei(G.UNPACK_SKIP_IMAGES,D.min.z),ae.isDataTexture||ae.isData3DTexture?G.texSubImage3D(it,re,te.x,te.y,te.z,Oe,qe,Qe,et,ot,Gt.data):ae.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),G.compressedTexSubImage3D(it,re,te.x,te.y,te.z,Oe,qe,Qe,et,Gt.data)):G.texSubImage3D(it,re,te.x,te.y,te.z,Oe,qe,Qe,et,ot,Gt),G.pixelStorei(G.UNPACK_ROW_LENGTH,st),G.pixelStorei(G.UNPACK_IMAGE_HEIGHT,Qt),G.pixelStorei(G.UNPACK_SKIP_PIXELS,Vn),G.pixelStorei(G.UNPACK_SKIP_ROWS,wn),G.pixelStorei(G.UNPACK_SKIP_IMAGES,Ui),re===0&&oe.generateMipmaps&&G.generateMipmap(it),z.unbindTexture()},this.initTexture=function(D){D.isCubeTexture?P.setTextureCube(D,0):D.isData3DTexture?P.setTexture3D(D,0):D.isDataArrayTexture||D.isCompressedArrayTexture?P.setTexture2DArray(D,0):P.setTexture2D(D,0),z.unbindTexture()},this.resetState=function(){S=0,w=0,E=null,z.reset(),F.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ji}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=e===Uu?"display-p3":"srgb",t.unpackColorSpace=pt.workingColorSpace===nl?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===tt?tr:R0}set outputEncoding(e){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=e===tr?tt:Wt}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(e){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=e}},au=class extends Ua{};au.prototype.isWebGL1Renderer=!0;var Ac=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ae(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Rc=class extends Xt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t}},Fa=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Vh,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=ni()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.InterleavedBuffer: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ni()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ni()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Dn=new R,za=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Dn.fromBufferAttribute(this,t),Dn.applyMatrix4(e),this.setXYZ(t,Dn.x,Dn.y,Dn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Dn.fromBufferAttribute(this,t),Dn.applyNormalMatrix(e),this.setXYZ(t,Dn.x,Dn.y,Dn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Dn.fromBufferAttribute(this,t),Dn.transformDirection(e),this.setXYZ(t,Dn.x,Dn.y,Dn.z);return this}setX(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=vi(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=vi(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=vi(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=vi(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array),s=_t(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=_t(t,this.array),n=_t(n,this.array),s=_t(s,this.array),r=_t(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new xt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var qp=new R,Yp=new bt,Kp=new bt,L_=new R,Zp=new Re,ec=new R,Lh=new qn,Jp=new Re,Ih=new Zi,Pc=class extends Te{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=If,this.bindMatrix=new Re,this.bindMatrixInverse=new Re,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Tn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,ec),this.boundingBox.expandByPoint(ec)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new qn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,ec),this.boundingSphere.expandByPoint(ec)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Lh.copy(this.boundingSphere),Lh.applyMatrix4(s),e.ray.intersectsSphere(Lh)!==!1&&(Jp.copy(s).invert(),Ih.copy(e.ray).applyMatrix4(Jp),!(this.boundingBox!==null&&Ih.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Ih)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new bt,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===If?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===ib?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;Yp.fromBufferAttribute(s.attributes.skinIndex,e),Kp.fromBufferAttribute(s.attributes.skinWeight,e),qp.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let a=Kp.getComponent(r);if(a!==0){let o=Yp.getComponent(r);Zp.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(L_.copy(qp).applyMatrix4(Zp),a)}}return t.applyMatrix4(this.bindMatrixInverse)}boneTransform(e,t){return console.warn("THREE.SkinnedMesh: .boneTransform() was renamed to .applyBoneTransform() in r151."),this.applyBoneTransform(e,t)}},Ba=class extends Xt{constructor(){super(),this.isBone=!0,this.type="Bone"}},Mi=class extends ln{constructor(e=null,t=1,n=1,s,r,a,o,c,l=Ct,h=Ct,u,d){super(null,a,o,c,l,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Qp=new Re,I_=new Re,Cc=class i{constructor(e=[],t=[]){this.uuid=ni(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new Re)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Re;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:I_;Qp.multiplyMatrices(o,t[r]),Qp.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Mi(t,e,e,In,jn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],a=t[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new Ba),this.bones.push(a),this.boneInverses.push(new Re().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=n[s];e.boneInverses.push(o.toArray())}return e}},ir=class extends xt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Lr=new Re,$p=new Re,tc=[],e0=new Tn,D_=new Re,wa=new Te,Sa=new qn,En=class extends Te{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ir(new Float32Array(n*16),16),this.instanceColor=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,D_)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Tn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Lr),e0.copy(e.boundingBox).applyMatrix4(Lr),this.boundingBox.union(e0)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new qn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Lr),Sa.copy(e.boundingSphere).applyMatrix4(Lr),this.boundingSphere.union(Sa)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}raycast(e,t){let n=this.matrixWorld,s=this.count;if(wa.geometry=this.geometry,wa.material=this.material,wa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Sa.copy(this.boundingSphere),Sa.applyMatrix4(n),e.ray.intersectsSphere(Sa)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Lr),$p.multiplyMatrices(n,Lr),wa.matrixWorld=$p,wa.raycast(e,tc);for(let a=0,o=tc.length;a<o;a++){let c=tc[a];c.instanceId=r,c.object=this,t.push(c)}tc.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new ir(new Float32Array(this.instanceMatrix.count*3),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}};var Ha=class extends Hn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ae(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},t0=new R,n0=new R,i0=new Re,Dh=new Zi,nc=new qn,Xr=class extends Xt{constructor(e=new lt,t=new Ha){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)t0.fromBufferAttribute(t,s-1),n0.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=t0.distanceTo(n0);e.setAttribute("lineDistance",new Ke(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),nc.copy(n.boundingSphere),nc.applyMatrix4(s),nc.radius+=r,e.ray.intersectsSphere(nc)===!1)return;i0.copy(s).invert(),Dh.copy(e.ray).applyMatrix4(i0);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=new R,h=new R,u=new R,d=new R,f=this.isLineSegments?2:1,g=n.index,m=n.attributes.position;if(g!==null){let p=Math.max(0,a.start),x=Math.min(g.count,a.start+a.count);for(let b=p,y=x-1;b<y;b+=f){let S=g.getX(b),w=g.getX(b+1);if(l.fromBufferAttribute(m,S),h.fromBufferAttribute(m,w),Dh.distanceSqToSegment(l,h,d,u)>c)continue;d.applyMatrix4(this.matrixWorld);let L=e.ray.origin.distanceTo(d);L<e.near||L>e.far||t.push({distance:L,point:u.clone().applyMatrix4(this.matrixWorld),index:b,face:null,faceIndex:null,object:this})}}else{let p=Math.max(0,a.start),x=Math.min(m.count,a.start+a.count);for(let b=p,y=x-1;b<y;b+=f){if(l.fromBufferAttribute(m,b),h.fromBufferAttribute(m,b+1),Dh.distanceSqToSegment(l,h,d,u)>c)continue;d.applyMatrix4(this.matrixWorld);let w=e.ray.origin.distanceTo(d);w<e.near||w>e.far||t.push({distance:w,point:u.clone().applyMatrix4(this.matrixWorld),index:b,face:null,faceIndex:null,object:this})}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}},s0=new R,r0=new R,Lc=class extends Xr{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)s0.fromBufferAttribute(t,s),r0.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+s0.distanceTo(r0);e.setAttribute("lineDistance",new Ke(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Ic=class extends Xr{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},sr=class extends Hn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ae(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},a0=new Re,ou=new Zi,ic=new qn,sc=new R,jr=class extends Xt{constructor(e=new lt,t=new sr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ic.copy(n.boundingSphere),ic.applyMatrix4(s),ic.radius+=r,e.ray.intersectsSphere(ic)===!1)return;a0.copy(s).invert(),ou.copy(e.ray).applyMatrix4(a0);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=n.index,u=n.attributes.position;if(l!==null){let d=Math.max(0,a.start),f=Math.min(l.count,a.start+a.count);for(let g=d,v=f;g<v;g++){let m=l.getX(g);sc.fromBufferAttribute(u,m),o0(sc,m,c,s,e,t,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let g=d,v=f;g<v;g++)sc.fromBufferAttribute(u,g),o0(sc,g,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function o0(i,e,t,n,s,r,a){let o=ou.distanceSqToPoint(i);if(o<t){let c=new R;ou.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,object:a})}}var Dt=class extends ln{constructor(e,t,n,s,r,a,o,c,l){super(e,t,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},ii=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),l=n[s]-a,l<0)o=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===a)return s/(r-1);let h=n[s],d=n[s+1]-h,f=(a-h)/d;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=t||(a.isVector2?new de:new R);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){let n=new R,s=[],r=[],a=[],o=new R,c=new Re;for(let f=0;f<=e;f++){let g=f/e;s[f]=this.getTangentAt(g,new R)}r[0]=new R,a[0]=new R;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),d<=l&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let g=Math.acos($t(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(o,g))}a[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos($t(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let g=1;g<=e;g++)r[g].applyMatrix4(c.makeRotationAxis(s[g],f*g)),a[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Ga=class extends ii{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(e,t){let n=t||new de,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=c-this.aX,f=l-this.aY;c=d*h-f*u+this.aX,l=d*u+f*h+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},cu=class extends Ga{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Bu(){let i=0,e=0,t=0,n=0;function s(r,a,o,c){i=r,e=o,t=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){s(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,h,u){let d=(a-r)/l-(o-r)/(l+h)+(o-a)/h,f=(o-a)/h-(c-a)/(h+u)+(c-o)/u;d*=h,f*=h,s(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var rc=new R,kh=new Bu,Nh=new Bu,Oh=new Bu,Va=class extends ii{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new R){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,h;this.closed||o>0?l=s[(o-1)%r]:(rc.subVectors(s[0],s[1]).add(s[0]),l=rc);let u=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(rc.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=rc),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,g=Math.pow(l.distanceToSquared(u),f),v=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);v<1e-4&&(v=1),g<1e-4&&(g=v),m<1e-4&&(m=v),kh.initNonuniformCatmullRom(l.x,u.x,d.x,h.x,g,v,m),Nh.initNonuniformCatmullRom(l.y,u.y,d.y,h.y,g,v,m),Oh.initNonuniformCatmullRom(l.z,u.z,d.z,h.z,g,v,m)}else this.curveType==="catmullrom"&&(kh.initCatmullRom(l.x,u.x,d.x,h.x,this.tension),Nh.initCatmullRom(l.y,u.y,d.y,h.y,this.tension),Oh.initCatmullRom(l.z,u.z,d.z,h.z,this.tension));return n.set(kh.calc(c),Nh.calc(c),Oh.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new R().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function c0(i,e,t,n,s){let r=(n-e)*.5,a=(s-t)*.5,o=i*i,c=i*o;return(2*t-2*n+r+a)*c+(-3*t+3*n-2*r-a)*o+r*i+t}function k_(i,e){let t=1-i;return t*t*e}function N_(i,e){return 2*(1-i)*i*e}function O_(i,e){return i*i*e}function Ca(i,e,t,n){return k_(i,e)+N_(i,t)+O_(i,n)}function U_(i,e){let t=1-i;return t*t*t*e}function F_(i,e){let t=1-i;return 3*t*t*i*e}function z_(i,e){return 3*(1-i)*i*i*e}function B_(i,e){return i*i*i*e}function La(i,e,t,n,s){return U_(i,e)+F_(i,t)+z_(i,n)+B_(i,s)}var Dc=class extends ii{constructor(e=new de,t=new de,n=new de,s=new de){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new de){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(La(e,s.x,r.x,a.x,o.x),La(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},lu=class extends ii{constructor(e=new R,t=new R,n=new R,s=new R){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new R){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(La(e,s.x,r.x,a.x,o.x),La(e,s.y,r.y,a.y,o.y),La(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},kc=class extends ii{constructor(e=new de,t=new de){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new de){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new de){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Wa=class extends ii{constructor(e=new R,t=new R){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new R){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new R){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Nc=class extends ii{constructor(e=new de,t=new de,n=new de){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new de){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Ca(e,s.x,r.x,a.x),Ca(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Oc=class extends ii{constructor(e=new R,t=new R,n=new R){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new R){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Ca(e,s.x,r.x,a.x),Ca(e,s.y,r.y,a.y),Ca(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Uc=class extends ii{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new de){let n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,c=s[a===0?a:a-1],l=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(c0(o,c.x,l.x,h.x,u.x),c0(o,c.y,l.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new de().fromArray(s))}return this}},Fc=Object.freeze({__proto__:null,ArcCurve:cu,CatmullRomCurve3:Va,CubicBezierCurve:Dc,CubicBezierCurve3:lu,EllipseCurve:Ga,LineCurve:kc,LineCurve3:Wa,QuadraticBezierCurve:Nc,QuadraticBezierCurve3:Oc,SplineCurve:Uc}),hu=class extends ii{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Fc[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],c=o.getLength(),l=c===0?0:1-a/c;return o.getPointAt(l,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,c=a.getPoints(o);for(let l=0;l<c.length;l++){let h=c[l];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new Fc[s.type]().fromJSON(s))}return this}},Xa=class extends hu{constructor(e){super(),this.type="Path",this.currentPoint=new de,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new kc(this.currentPoint.clone(),new de(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new Nc(this.currentPoint.clone(),new de(e,t),new de(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,a){let o=new Dc(this.currentPoint.clone(),new de(e,t),new de(n,s),new de(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Uc(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,a){let o=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+o,t+c,n,s,r,a),this}absarc(e,t,n,s,r,a){return this.absellipse(e,t,n,n,s,r,a),this}ellipse(e,t,n,s,r,a,o,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+l,t+h,n,s,r,a,o,c),this}absellipse(e,t,n,s,r,a,o,c){let l=new Ga(e,t,n,s,r,a,o,c);if(this.curves.length>0){let u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},uu=class i extends lt{constructor(e=[new de(0,-.5),new de(.5,0),new de(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=$t(s,0,Math.PI*2);let r=[],a=[],o=[],c=[],l=[],h=1/t,u=new R,d=new de,f=new R,g=new R,v=new R,m=0,p=0;for(let x=0;x<=e.length-1;x++)switch(x){case 0:m=e[x+1].x-e[x].x,p=e[x+1].y-e[x].y,f.x=p*1,f.y=-m,f.z=p*0,v.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case e.length-1:c.push(v.x,v.y,v.z);break;default:m=e[x+1].x-e[x].x,p=e[x+1].y-e[x].y,f.x=p*1,f.y=-m,f.z=p*0,g.copy(f),f.x+=v.x,f.y+=v.y,f.z+=v.z,f.normalize(),c.push(f.x,f.y,f.z),v.copy(g)}for(let x=0;x<=t;x++){let b=n+x*h*s,y=Math.sin(b),S=Math.cos(b);for(let w=0;w<=e.length-1;w++){u.x=e[w].x*y,u.y=e[w].y,u.z=e[w].x*S,a.push(u.x,u.y,u.z),d.x=x/t,d.y=w/(e.length-1),o.push(d.x,d.y);let E=c[3*w+0]*y,L=c[3*w+1],_=c[3*w+0]*S;l.push(E,L,_)}}for(let x=0;x<t;x++)for(let b=0;b<e.length-1;b++){let y=b+x*e.length,S=y,w=y+e.length,E=y+e.length+1,L=y+1;r.push(S,w,L),r.push(E,L,w)}this.setIndex(r),this.setAttribute("position",new Ke(a,3)),this.setAttribute("uv",new Ke(o,2)),this.setAttribute("normal",new Ke(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.points,e.segments,e.phiStart,e.phiLength)}},zc=class i extends uu{constructor(e=1,t=1,n=4,s=8){let r=new Xa;r.absarc(0,-t/2,e,Math.PI*1.5,0),r.absarc(0,t/2,e,0,Math.PI*.5),super(r.getPoints(n),s),this.type="CapsuleGeometry",this.parameters={radius:e,length:t,capSegments:n,radialSegments:s}}static fromJSON(e){return new i(e.radius,e.length,e.capSegments,e.radialSegments)}},wi=class i extends lt{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],c=[],l=new R,h=new de;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){let f=n+u/t*s;l.x=e*Math.cos(f),l.y=e*Math.sin(f),a.push(l.x,l.y,l.z),o.push(0,0,1),h.x=(a[d]/e+1)/2,h.y=(a[d+1]/e+1)/2,c.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Ke(a,3)),this.setAttribute("normal",new Ke(o,3)),this.setAttribute("uv",new Ke(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},bn=class i extends lt{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],g=0,v=[],m=n/2,p=0;x(),a===!1&&(e>0&&b(!0),t>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new Ke(u,3)),this.setAttribute("normal",new Ke(d,3)),this.setAttribute("uv",new Ke(f,2));function x(){let y=new R,S=new R,w=0,E=(t-e)/n;for(let L=0;L<=r;L++){let _=[],M=L/r,O=M*(t-e)+e;for(let I=0;I<=s;I++){let V=I/s,C=V*c+o,U=Math.sin(C),H=Math.cos(C);S.x=O*U,S.y=-M*n+m,S.z=O*H,u.push(S.x,S.y,S.z),y.set(U,E,H).normalize(),d.push(y.x,y.y,y.z),f.push(V,1-M),_.push(g++)}v.push(_)}for(let L=0;L<s;L++)for(let _=0;_<r;_++){let M=v[_][L],O=v[_+1][L],I=v[_+1][L+1],V=v[_][L+1];h.push(M,O,V),h.push(O,I,V),w+=6}l.addGroup(p,w,0),p+=w}function b(y){let S=g,w=new de,E=new R,L=0,_=y===!0?e:t,M=y===!0?1:-1;for(let I=1;I<=s;I++)u.push(0,m*M,0),d.push(0,M,0),f.push(.5,.5),g++;let O=g;for(let I=0;I<=s;I++){let C=I/s*c+o,U=Math.cos(C),H=Math.sin(C);E.x=_*H,E.y=m*M,E.z=_*U,u.push(E.x,E.y,E.z),d.push(0,M,0),w.x=U*.5+.5,w.y=H*.5*M+.5,f.push(w.x,w.y),g++}for(let I=0;I<s;I++){let V=S+I,C=O+I;y===!0?h.push(C,C+1,V):h.push(C+1,C,V),L+=3}l.addGroup(p,L,y===!0?1:2),p+=L}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},xn=class i extends bn{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},du=class i extends lt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),l(n),h(),this.setAttribute("position",new Ke(r,3)),this.setAttribute("normal",new Ke(r.slice(),3)),this.setAttribute("uv",new Ke(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(x){let b=new R,y=new R,S=new R;for(let w=0;w<t.length;w+=3)f(t[w+0],b),f(t[w+1],y),f(t[w+2],S),c(b,y,S,x)}function c(x,b,y,S){let w=S+1,E=[];for(let L=0;L<=w;L++){E[L]=[];let _=x.clone().lerp(y,L/w),M=b.clone().lerp(y,L/w),O=w-L;for(let I=0;I<=O;I++)I===0&&L===w?E[L][I]=_:E[L][I]=_.clone().lerp(M,I/O)}for(let L=0;L<w;L++)for(let _=0;_<2*(w-L)-1;_++){let M=Math.floor(_/2);_%2===0?(d(E[L][M+1]),d(E[L+1][M]),d(E[L][M])):(d(E[L][M+1]),d(E[L+1][M+1]),d(E[L+1][M]))}}function l(x){let b=new R;for(let y=0;y<r.length;y+=3)b.x=r[y+0],b.y=r[y+1],b.z=r[y+2],b.normalize().multiplyScalar(x),r[y+0]=b.x,r[y+1]=b.y,r[y+2]=b.z}function h(){let x=new R;for(let b=0;b<r.length;b+=3){x.x=r[b+0],x.y=r[b+1],x.z=r[b+2];let y=m(x)/2/Math.PI+.5,S=p(x)/Math.PI+.5;a.push(y,1-S)}g(),u()}function u(){for(let x=0;x<a.length;x+=6){let b=a[x+0],y=a[x+2],S=a[x+4],w=Math.max(b,y,S),E=Math.min(b,y,S);w>.9&&E<.1&&(b<.2&&(a[x+0]+=1),y<.2&&(a[x+2]+=1),S<.2&&(a[x+4]+=1))}}function d(x){r.push(x.x,x.y,x.z)}function f(x,b){let y=x*3;b.x=e[y+0],b.y=e[y+1],b.z=e[y+2]}function g(){let x=new R,b=new R,y=new R,S=new R,w=new de,E=new de,L=new de;for(let _=0,M=0;_<r.length;_+=9,M+=6){x.set(r[_+0],r[_+1],r[_+2]),b.set(r[_+3],r[_+4],r[_+5]),y.set(r[_+6],r[_+7],r[_+8]),w.set(a[M+0],a[M+1]),E.set(a[M+2],a[M+3]),L.set(a[M+4],a[M+5]),S.copy(x).add(b).add(y).divideScalar(3);let O=m(S);v(w,M+0,x,O),v(E,M+2,b,O),v(L,M+4,y,O)}}function v(x,b,y,S){S<0&&x.x===1&&(a[b]=x.x-1),y.x===0&&y.z===0&&(a[b]=S/2/Math.PI+.5)}function m(x){return Math.atan2(x.z,-x.x)}function p(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.details)}};var ac=new R,oc=new R,Uh=new R,cc=new $s,Bc=class extends lt{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){let s=Math.pow(10,4),r=Math.cos(Nr*t),a=e.getIndex(),o=e.getAttribute("position"),c=a?a.count:o.count,l=[0,0,0],h=["a","b","c"],u=new Array(3),d={},f=[];for(let g=0;g<c;g+=3){a?(l[0]=a.getX(g),l[1]=a.getX(g+1),l[2]=a.getX(g+2)):(l[0]=g,l[1]=g+1,l[2]=g+2);let{a:v,b:m,c:p}=cc;if(v.fromBufferAttribute(o,l[0]),m.fromBufferAttribute(o,l[1]),p.fromBufferAttribute(o,l[2]),cc.getNormal(Uh),u[0]=`${Math.round(v.x*s)},${Math.round(v.y*s)},${Math.round(v.z*s)}`,u[1]=`${Math.round(m.x*s)},${Math.round(m.y*s)},${Math.round(m.z*s)}`,u[2]=`${Math.round(p.x*s)},${Math.round(p.y*s)},${Math.round(p.z*s)}`,!(u[0]===u[1]||u[1]===u[2]||u[2]===u[0]))for(let x=0;x<3;x++){let b=(x+1)%3,y=u[x],S=u[b],w=cc[h[x]],E=cc[h[b]],L=`${y}_${S}`,_=`${S}_${y}`;_ in d&&d[_]?(Uh.dot(d[_].normal)<=r&&(f.push(w.x,w.y,w.z),f.push(E.x,E.y,E.z)),d[_]=null):L in d||(d[L]={index0:l[x],index1:l[b],normal:Uh.clone()})}}for(let g in d)if(d[g]){let{index0:v,index1:m}=d[g];ac.fromBufferAttribute(o,v),oc.fromBufferAttribute(o,m),f.push(ac.x,ac.y,ac.z),f.push(oc.x,oc.y,oc.z)}this.setAttribute("position",new Ke(f,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},Ji=class extends Xa{constructor(e){super(e),this.uuid=ni(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new Xa().fromJSON(s))}return this}},H_={triangulate:function(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=z0(i,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,c,l,h,u,d,f;if(n&&(r=j_(i,e,r,t)),i.length>80*t){o=l=i[0],c=h=i[1];for(let g=t;g<s;g+=t)u=i[g],d=i[g+1],u<o&&(o=u),d<c&&(c=d),u>l&&(l=u),d>h&&(h=d);f=Math.max(l-o,h-c),f=f!==0?32767/f:0}return ja(r,a,t,o,c,f,0),a}};function z0(i,e,t,n,s){let r,a;if(s===iM(i,e,t,n)>0)for(r=e;r<t;r+=n)a=l0(r,i[r],i[r+1],a);else for(r=t-n;r>=e;r-=n)a=l0(r,i[r],i[r+1],a);return a&&sl(a,a.next)&&(Ya(a),a=a.next),a}function rr(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(sl(t,t.next)||Vt(t.prev,t,t.next)===0)){if(Ya(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function ja(i,e,t,n,s,r,a){if(!i)return;!a&&r&&J_(i,n,s,r);let o=i,c,l;for(;i.prev!==i.next;){if(c=i.prev,l=i.next,r?V_(i,n,s,r):G_(i)){e.push(c.i/t|0),e.push(i.i/t|0),e.push(l.i/t|0),Ya(i),i=l.next,o=l.next;continue}if(i=l,i===o){a?a===1?(i=W_(rr(i),e,t),ja(i,e,t,n,s,r,2)):a===2&&X_(i,e,t,n,s,r):ja(rr(i),e,t,n,s,r,1);break}}}function G_(i){let e=i.prev,t=i,n=i.next;if(Vt(e,t,n)>=0)return!1;let s=e.x,r=t.x,a=n.x,o=e.y,c=t.y,l=n.y,h=s<r?s<a?s:a:r<a?r:a,u=o<c?o<l?o:l:c<l?c:l,d=s>r?s>a?s:a:r>a?r:a,f=o>c?o>l?o:l:c>l?c:l,g=n.next;for(;g!==e;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=f&&kr(s,o,r,c,a,l,g.x,g.y)&&Vt(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function V_(i,e,t,n){let s=i.prev,r=i,a=i.next;if(Vt(s,r,a)>=0)return!1;let o=s.x,c=r.x,l=a.x,h=s.y,u=r.y,d=a.y,f=o<c?o<l?o:l:c<l?c:l,g=h<u?h<d?h:d:u<d?u:d,v=o>c?o>l?o:l:c>l?c:l,m=h>u?h>d?h:d:u>d?u:d,p=fu(f,g,e,t,n),x=fu(v,m,e,t,n),b=i.prevZ,y=i.nextZ;for(;b&&b.z>=p&&y&&y.z<=x;){if(b.x>=f&&b.x<=v&&b.y>=g&&b.y<=m&&b!==s&&b!==a&&kr(o,h,c,u,l,d,b.x,b.y)&&Vt(b.prev,b,b.next)>=0||(b=b.prevZ,y.x>=f&&y.x<=v&&y.y>=g&&y.y<=m&&y!==s&&y!==a&&kr(o,h,c,u,l,d,y.x,y.y)&&Vt(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;b&&b.z>=p;){if(b.x>=f&&b.x<=v&&b.y>=g&&b.y<=m&&b!==s&&b!==a&&kr(o,h,c,u,l,d,b.x,b.y)&&Vt(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;y&&y.z<=x;){if(y.x>=f&&y.x<=v&&y.y>=g&&y.y<=m&&y!==s&&y!==a&&kr(o,h,c,u,l,d,y.x,y.y)&&Vt(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function W_(i,e,t){let n=i;do{let s=n.prev,r=n.next.next;!sl(s,r)&&B0(s,n,n.next,r)&&qa(s,r)&&qa(r,s)&&(e.push(s.i/t|0),e.push(n.i/t|0),e.push(r.i/t|0),Ya(n),Ya(n.next),n=i=r),n=n.next}while(n!==i);return rr(n)}function X_(i,e,t,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&eM(a,o)){let c=H0(a,o);a=rr(a,a.next),c=rr(c,c.next),ja(a,e,t,n,s,r,0),ja(c,e,t,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function j_(i,e,t,n){let s=[],r,a,o,c,l;for(r=0,a=e.length;r<a;r++)o=e[r]*n,c=r<a-1?e[r+1]*n:i.length,l=z0(i,o,c,n,!1),l===l.next&&(l.steiner=!0),s.push($_(l));for(s.sort(q_),r=0;r<s.length;r++)t=Y_(s[r],t);return t}function q_(i,e){return i.x-e.x}function Y_(i,e){let t=K_(i,e);if(!t)return e;let n=H0(t,i);return rr(n,n.next),rr(t,t.next)}function K_(i,e){let t=e,n=-1/0,s,r=i.x,a=i.y;do{if(a<=t.y&&a>=t.next.y&&t.next.y!==t.y){let d=t.x+(a-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=r&&d>n&&(n=d,s=t.x<t.next.x?t:t.next,d===r))return s}t=t.next}while(t!==e);if(!s)return null;let o=s,c=s.x,l=s.y,h=1/0,u;t=s;do r>=t.x&&t.x>=c&&r!==t.x&&kr(a<l?r:n,a,c,l,a<l?n:r,a,t.x,t.y)&&(u=Math.abs(a-t.y)/(r-t.x),qa(t,i)&&(u<h||u===h&&(t.x>s.x||t.x===s.x&&Z_(s,t)))&&(s=t,h=u)),t=t.next;while(t!==o);return s}function Z_(i,e){return Vt(i.prev,i,e.prev)<0&&Vt(e.next,i,i.next)<0}function J_(i,e,t,n){let s=i;do s.z===0&&(s.z=fu(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Q_(s)}function Q_(i){let e,t,n,s,r,a,o,c,l=1;do{for(t=i,i=null,r=null,a=0;t;){for(a++,n=t,o=0,e=0;e<l&&(o++,n=n.nextZ,!!n);e++);for(c=l;o>0||c>0&&n;)o!==0&&(c===0||!n||t.z<=n.z)?(s=t,t=t.nextZ,o--):(s=n,n=n.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;t=n}r.nextZ=null,l*=2}while(a>1);return i}function fu(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function $_(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function kr(i,e,t,n,s,r,a,o){return(s-a)*(e-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(n-o)}function eM(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!tM(i,e)&&(qa(i,e)&&qa(e,i)&&nM(i,e)&&(Vt(i.prev,i,e.prev)||Vt(i,e.prev,e))||sl(i,e)&&Vt(i.prev,i,i.next)>0&&Vt(e.prev,e,e.next)>0)}function Vt(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function sl(i,e){return i.x===e.x&&i.y===e.y}function B0(i,e,t,n){let s=hc(Vt(i,e,t)),r=hc(Vt(i,e,n)),a=hc(Vt(t,n,i)),o=hc(Vt(t,n,e));return!!(s!==r&&a!==o||s===0&&lc(i,t,e)||r===0&&lc(i,n,e)||a===0&&lc(t,i,n)||o===0&&lc(t,e,n))}function lc(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function hc(i){return i>0?1:i<0?-1:0}function tM(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&B0(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function qa(i,e){return Vt(i.prev,i,i.next)<0?Vt(i,e,i.next)>=0&&Vt(i,i.prev,e)>=0:Vt(i,e,i.prev)<0||Vt(i,i.next,e)<0}function nM(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function H0(i,e){let t=new pu(i.i,i.x,i.y),n=new pu(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function l0(i,e,t,n){let s=new pu(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Ya(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function pu(i,e,t){this.i=i,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function iM(i,e,t,n){let s=0;for(let r=e,a=t-n;r<t;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var vs=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];h0(e),u0(n,e);let a=e.length;t.forEach(h0);for(let c=0;c<t.length;c++)s.push(a),a+=t[c].length,u0(n,t[c]);let o=H_.triangulate(n,s);for(let c=0;c<o.length;c+=3)r.push(o.slice(c,c+3));return r}};function h0(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function u0(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var Hc=class i extends lt{constructor(e=new Ji([new de(.5,.5),new de(-.5,.5),new de(-.5,-.5),new de(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,s=[],r=[];for(let o=0,c=e.length;o<c;o++){let l=e[o];a(l)}this.setAttribute("position",new Ke(s,3)),this.setAttribute("uv",new Ke(r,2)),this.computeVertexNormals();function a(o){let c=[],l=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1,d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:f-.1,v=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3,p=t.extrudePath,x=t.UVGenerator!==void 0?t.UVGenerator:sM,b,y=!1,S,w,E,L;p&&(b=p.getSpacedPoints(h),y=!0,d=!1,S=p.computeFrenetFrames(h,!1),w=new R,E=new R,L=new R),d||(m=0,f=0,g=0,v=0);let _=o.extractPoints(l),M=_.shape,O=_.holes;if(!vs.isClockWise(M)){M=M.reverse();for(let G=0,N=O.length;G<N;G++){let k=O[G];vs.isClockWise(k)&&(O[G]=k.reverse())}}let V=vs.triangulateShape(M,O),C=M;for(let G=0,N=O.length;G<N;G++){let k=O[G];M=M.concat(k)}function U(G,N,k){return N||console.error("THREE.ExtrudeGeometry: vec does not exist"),G.clone().addScaledVector(N,k)}let H=M.length,Y=V.length;function $(G,N,k){let Q,z,ee,ie=G.x-N.x,P=G.y-N.y,T=k.x-G.x,q=k.y-G.y,pe=ie*ie+P*P,me=ie*q-P*T;if(Math.abs(me)>Number.EPSILON){let ge=Math.sqrt(pe),A=Math.sqrt(T*T+q*q),W=N.x-P/ge,ce=N.y+ie/ge,xe=k.x-q/A,we=k.y+T/A,le=((xe-W)*q-(we-ce)*T)/(ie*q-P*T);Q=W+ie*le-G.x,z=ce+P*le-G.y;let Ge=Q*Q+z*z;if(Ge<=2)return new de(Q,z);ee=Math.sqrt(Ge/2)}else{let ge=!1;ie>Number.EPSILON?T>Number.EPSILON&&(ge=!0):ie<-Number.EPSILON?T<-Number.EPSILON&&(ge=!0):Math.sign(P)===Math.sign(q)&&(ge=!0),ge?(Q=-P,z=ie,ee=Math.sqrt(pe)):(Q=ie,z=P,ee=Math.sqrt(pe/2))}return new de(Q/ee,z/ee)}let K=[];for(let G=0,N=C.length,k=N-1,Q=G+1;G<N;G++,k++,Q++)k===N&&(k=0),Q===N&&(Q=0),K[G]=$(C[G],C[k],C[Q]);let J=[],he,fe=K.concat();for(let G=0,N=O.length;G<N;G++){let k=O[G];he=[];for(let Q=0,z=k.length,ee=z-1,ie=Q+1;Q<z;Q++,ee++,ie++)ee===z&&(ee=0),ie===z&&(ie=0),he[Q]=$(k[Q],k[ee],k[ie]);J.push(he),fe=fe.concat(he)}for(let G=0;G<m;G++){let N=G/m,k=f*Math.cos(N*Math.PI/2),Q=g*Math.sin(N*Math.PI/2)+v;for(let z=0,ee=C.length;z<ee;z++){let ie=U(C[z],K[z],Q);Se(ie.x,ie.y,-k)}for(let z=0,ee=O.length;z<ee;z++){let ie=O[z];he=J[z];for(let P=0,T=ie.length;P<T;P++){let q=U(ie[P],he[P],Q);Se(q.x,q.y,-k)}}}let Z=g+v;for(let G=0;G<H;G++){let N=d?U(M[G],fe[G],Z):M[G];y?(E.copy(S.normals[0]).multiplyScalar(N.x),w.copy(S.binormals[0]).multiplyScalar(N.y),L.copy(b[0]).add(E).add(w),Se(L.x,L.y,L.z)):Se(N.x,N.y,0)}for(let G=1;G<=h;G++)for(let N=0;N<H;N++){let k=d?U(M[N],fe[N],Z):M[N];y?(E.copy(S.normals[G]).multiplyScalar(k.x),w.copy(S.binormals[G]).multiplyScalar(k.y),L.copy(b[G]).add(E).add(w),Se(L.x,L.y,L.z)):Se(k.x,k.y,u/h*G)}for(let G=m-1;G>=0;G--){let N=G/m,k=f*Math.cos(N*Math.PI/2),Q=g*Math.sin(N*Math.PI/2)+v;for(let z=0,ee=C.length;z<ee;z++){let ie=U(C[z],K[z],Q);Se(ie.x,ie.y,u+k)}for(let z=0,ee=O.length;z<ee;z++){let ie=O[z];he=J[z];for(let P=0,T=ie.length;P<T;P++){let q=U(ie[P],he[P],Q);y?Se(q.x,q.y+b[h-1].y,b[h-1].x+k):Se(q.x,q.y,u+k)}}}ue(),be();function ue(){let G=s.length/3;if(d){let N=0,k=H*N;for(let Q=0;Q<Y;Q++){let z=V[Q];He(z[2]+k,z[1]+k,z[0]+k)}N=h+m*2,k=H*N;for(let Q=0;Q<Y;Q++){let z=V[Q];He(z[0]+k,z[1]+k,z[2]+k)}}else{for(let N=0;N<Y;N++){let k=V[N];He(k[2],k[1],k[0])}for(let N=0;N<Y;N++){let k=V[N];He(k[0]+H*h,k[1]+H*h,k[2]+H*h)}}n.addGroup(G,s.length/3-G,0)}function be(){let G=s.length/3,N=0;ke(C,N),N+=C.length;for(let k=0,Q=O.length;k<Q;k++){let z=O[k];ke(z,N),N+=z.length}n.addGroup(G,s.length/3-G,1)}function ke(G,N){let k=G.length;for(;--k>=0;){let Q=k,z=k-1;z<0&&(z=G.length-1);for(let ee=0,ie=h+m*2;ee<ie;ee++){let P=H*ee,T=H*(ee+1),q=N+Q+P,pe=N+z+P,me=N+z+T,ge=N+Q+T;Le(q,pe,me,ge)}}}function Se(G,N,k){c.push(G),c.push(N),c.push(k)}function He(G,N,k){Pe(G),Pe(N),Pe(k);let Q=s.length/3,z=x.generateTopUV(n,s,Q-3,Q-2,Q-1);Ye(z[0]),Ye(z[1]),Ye(z[2])}function Le(G,N,k,Q){Pe(G),Pe(N),Pe(Q),Pe(N),Pe(k),Pe(Q);let z=s.length/3,ee=x.generateSideWallUV(n,s,z-6,z-3,z-2,z-1);Ye(ee[0]),Ye(ee[1]),Ye(ee[3]),Ye(ee[1]),Ye(ee[2]),Ye(ee[3])}function Pe(G){s.push(c[G*3+0]),s.push(c[G*3+1]),s.push(c[G*3+2])}function Ye(G){r.push(G.x),r.push(G.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return rM(t,n,e)}static fromJSON(e,t){let n=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];n.push(o)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new Fc[s.type]().fromJSON(s)),new i(n,e.options)}},sM={generateTopUV:function(i,e,t,n,s){let r=e[t*3],a=e[t*3+1],o=e[n*3],c=e[n*3+1],l=e[s*3],h=e[s*3+1];return[new de(r,a),new de(o,c),new de(l,h)]},generateSideWallUV:function(i,e,t,n,s,r){let a=e[t*3],o=e[t*3+1],c=e[t*3+2],l=e[n*3],h=e[n*3+1],u=e[n*3+2],d=e[s*3],f=e[s*3+1],g=e[s*3+2],v=e[r*3],m=e[r*3+1],p=e[r*3+2];return Math.abs(o-h)<Math.abs(a-l)?[new de(a,1-c),new de(l,1-u),new de(d,1-g),new de(v,1-p)]:[new de(o,1-c),new de(h,1-u),new de(f,1-g),new de(m,1-p)]}};function rM(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var qr=class i extends du{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var Gc=class i extends lt{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],c=[],l=[],h=[],u=e,d=(t-e)/s,f=new R,g=new de;for(let v=0;v<=s;v++){for(let m=0;m<=n;m++){let p=r+m/n*a;f.x=u*Math.cos(p),f.y=u*Math.sin(p),c.push(f.x,f.y,f.z),l.push(0,0,1),g.x=(f.x/t+1)/2,g.y=(f.y/t+1)/2,h.push(g.x,g.y)}u+=d}for(let v=0;v<s;v++){let m=v*(n+1);for(let p=0;p<n;p++){let x=p+m,b=x,y=x+n+1,S=x+n+2,w=x+1;o.push(b,y,w),o.push(y,S,w)}}this.setIndex(o),this.setAttribute("position",new Ke(c,3)),this.setAttribute("normal",new Ke(l,3)),this.setAttribute("uv",new Ke(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},Yr=class i extends lt{constructor(e=new Ji([new de(0,.5),new de(-.5,-.5),new de(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],s=[],r=[],a=[],o=0,c=0;if(Array.isArray(e)===!1)l(e);else for(let h=0;h<e.length;h++)l(e[h]),this.addGroup(o,c,h),o+=c,c=0;this.setIndex(n),this.setAttribute("position",new Ke(s,3)),this.setAttribute("normal",new Ke(r,3)),this.setAttribute("uv",new Ke(a,2));function l(h){let u=s.length/3,d=h.extractPoints(t),f=d.shape,g=d.holes;vs.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,p=g.length;m<p;m++){let x=g[m];vs.isClockWise(x)===!0&&(g[m]=x.reverse())}let v=vs.triangulateShape(f,g);for(let m=0,p=g.length;m<p;m++){let x=g[m];f=f.concat(x)}for(let m=0,p=f.length;m<p;m++){let x=f[m];s.push(x.x,x.y,0),r.push(0,0,1),a.push(x.x,x.y)}for(let m=0,p=v.length;m<p;m++){let x=v[m],b=x[0]+u,y=x[1]+u,S=x[2]+u;n.push(b,y,S),c+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return aM(t,e)}static fromJSON(e,t){let n=[];for(let s=0,r=e.shapes.length;s<r;s++){let a=t[e.shapes[s]];n.push(a)}return new i(n,e.curveSegments)}};function aM(i,e){if(e.shapes=[],Array.isArray(i))for(let t=0,n=i.length;t<n;t++){let s=i[t];e.shapes.push(s.uuid)}else e.shapes.push(i.uuid);return e}var Gn=class i extends lt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,h=[],u=new R,d=new R,f=[],g=[],v=[],m=[];for(let p=0;p<=n;p++){let x=[],b=p/n,y=0;p===0&&a===0?y=.5/t:p===n&&c===Math.PI&&(y=-.5/t);for(let S=0;S<=t;S++){let w=S/t;u.x=-e*Math.cos(s+w*r)*Math.sin(a+b*o),u.y=e*Math.cos(a+b*o),u.z=e*Math.sin(s+w*r)*Math.sin(a+b*o),g.push(u.x,u.y,u.z),d.copy(u).normalize(),v.push(d.x,d.y,d.z),m.push(w+y,1-b),x.push(l++)}h.push(x)}for(let p=0;p<n;p++)for(let x=0;x<t;x++){let b=h[p][x+1],y=h[p][x],S=h[p+1][x],w=h[p+1][x+1];(p!==0||a>0)&&f.push(b,y,w),(p!==n-1||c<Math.PI)&&f.push(y,S,w)}this.setIndex(f),this.setAttribute("position",new Ke(g,3)),this.setAttribute("normal",new Ke(v,3)),this.setAttribute("uv",new Ke(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Mt=class i extends lt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let a=[],o=[],c=[],l=[],h=new R,u=new R,d=new R;for(let f=0;f<=n;f++)for(let g=0;g<=s;g++){let v=g/s*r,m=f/n*Math.PI*2;u.x=(e+t*Math.cos(m))*Math.cos(v),u.y=(e+t*Math.cos(m))*Math.sin(v),u.z=t*Math.sin(m),o.push(u.x,u.y,u.z),h.x=e*Math.cos(v),h.y=e*Math.sin(v),d.subVectors(u,h).normalize(),c.push(d.x,d.y,d.z),l.push(g/s),l.push(f/n)}for(let f=1;f<=n;f++)for(let g=1;g<=s;g++){let v=(s+1)*f+g-1,m=(s+1)*(f-1)+g-1,p=(s+1)*(f-1)+g,x=(s+1)*f+g;a.push(v,m,x),a.push(m,p,x)}this.setIndex(a),this.setAttribute("position",new Ke(o,3)),this.setAttribute("normal",new Ke(c,3)),this.setAttribute("uv",new Ke(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var Ka=class i extends lt{constructor(e=new Oc(new R(-1,-1,0),new R(-1,1,0),new R(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new R,c=new R,l=new de,h=new R,u=[],d=[],f=[],g=[];v(),this.setIndex(g),this.setAttribute("position",new Ke(u,3)),this.setAttribute("normal",new Ke(d,3)),this.setAttribute("uv",new Ke(f,2));function v(){for(let b=0;b<t;b++)m(b);m(r===!1?t:0),x(),p()}function m(b){h=e.getPointAt(b/t,h);let y=a.normals[b],S=a.binormals[b];for(let w=0;w<=s;w++){let E=w/s*Math.PI*2,L=Math.sin(E),_=-Math.cos(E);c.x=_*y.x+L*S.x,c.y=_*y.y+L*S.y,c.z=_*y.z+L*S.z,c.normalize(),d.push(c.x,c.y,c.z),o.x=h.x+n*c.x,o.y=h.y+n*c.y,o.z=h.z+n*c.z,u.push(o.x,o.y,o.z)}}function p(){for(let b=1;b<=t;b++)for(let y=1;y<=s;y++){let S=(s+1)*(b-1)+(y-1),w=(s+1)*b+(y-1),E=(s+1)*b+y,L=(s+1)*(b-1)+y;g.push(S,w,L),g.push(w,E,L)}}function x(){for(let b=0;b<=t;b++)for(let y=0;y<=s;y++)l.x=b/t,l.y=y/s,f.push(l.x,l.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new Fc[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};var Vc=class extends vt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Fe=class extends Hn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Ae(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ae(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ou,this.normalScale=new de(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},wt=class extends Fe{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new de(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return $t(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Ae(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ae(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ae(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Wc=class extends Hn{constructor(e){super(),this.isMeshNormalMaterial=!0,this.type="MeshNormalMaterial",this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ou,this.normalScale=new de(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(e)}copy(e){return super.copy(e),this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.flatShading=e.flatShading,this}};function uc(i,e,t){return!i||!t&&i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function oM(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function cM(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function d0(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){let o=t[r]*e;for(let c=0;c!==e;++c)s[a++]=i[o+c]}return s}function G0(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push.apply(t,a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=i[s++];while(r!==void 0)}var Ms=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},mu=class extends Ms{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:sp,endingEnd:sp}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case rp:r=e,o=2*t-n;break;case ap:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case rp:a=e,c=2*n-t;break;case ap:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,g=(n-t)/(s-t),v=g*g,m=v*g,p=-d*m+2*d*v-d*g,x=(1+d)*m+(-1.5-2*d)*v+(-.5+d)*g+1,b=(-1-f)*m+(1.5+f)*v+.5*g,y=f*m-f*v;for(let S=0;S!==o;++S)r[S]=p*a[h+S]+x*a[l+S]+b*a[c+S]+y*a[u+S];return r}},gu=class extends Ms{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=(n-t)/(s-t),u=1-h;for(let d=0;d!==o;++d)r[d]=a[l+d]*u+a[c+d]*h;return r}},bu=class extends Ms{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},si=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=uc(t,this.TimeBufferType),this.values=uc(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:uc(e.times,Array),values:uc(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new bu(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new gu(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new mu(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Br:t=this.InterpolantFactoryMethodDiscrete;break;case nr:t=this.InterpolantFactoryMethodLinear;break;case ch:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Br;case this.InterpolantFactoryMethodLinear:return nr;case this.InterpolantFactoryMethodSmooth:return ch}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&oM(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===ch,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],h=e[o+1];if(l!==h&&(o!==1||l!==e[0]))if(s)c=!0;else{let u=o*n,d=u-n,f=u+n;for(let g=0;g!==n;++g){let v=t[u+g];if(v!==t[d+g]||v!==t[f+g]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)t[d+f]=t[u+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};si.prototype.TimeBufferType=Float32Array;si.prototype.ValueBufferType=Float32Array;si.prototype.DefaultInterpolation=nr;var ws=class extends si{};ws.prototype.ValueTypeName="bool";ws.prototype.ValueBufferType=Array;ws.prototype.DefaultInterpolation=Br;ws.prototype.InterpolantFactoryMethodLinear=void 0;ws.prototype.InterpolantFactoryMethodSmooth=void 0;var Xc=class extends si{};Xc.prototype.ValueTypeName="color";var Qi=class extends si{};Qi.prototype.ValueTypeName="number";var xu=class extends Ms{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),l=e*o;for(let h=l+o;l!==h;l+=4)Ft.slerpFlat(r,0,a,l-o,a,l,c);return r}},Si=class extends si{InterpolantFactoryMethodLinear(e){return new xu(this.times,this.values,this.getValueSize(),e)}};Si.prototype.ValueTypeName="quaternion";Si.prototype.DefaultInterpolation=nr;Si.prototype.InterpolantFactoryMethodSmooth=void 0;var Ss=class extends si{};Ss.prototype.ValueTypeName="string";Ss.prototype.ValueBufferType=Array;Ss.prototype.DefaultInterpolation=Br;Ss.prototype.InterpolantFactoryMethodLinear=void 0;Ss.prototype.InterpolantFactoryMethodSmooth=void 0;var $i=class extends si{};$i.prototype.ValueTypeName="vector";var jc=class{constructor(e,t=-1,n,s=db){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=ni(),this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(hM(n[a]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let r=0,a=n.length;r!==a;++r)t.push(si.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,a=[];for(let o=0;o<r;o++){let c=[],l=[];c.push((o+r-1)%r,o,(o+1)%r),l.push(0,1,0);let h=cM(c);c=d0(c,1,h),l=d0(l,1,h),!s&&c[0]===0&&(c.push(r),l.push(l[0])),a.push(new Qi(".morphTargetInfluences["+t[o].name+"]",c,l).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,c=e.length;o<c;o++){let l=e[o],h=l.name.match(r);if(h&&h.length>1){let u=h[1],d=s[u];d||(s[u]=d=[]),d.push(l)}}let a=[];for(let o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,n));return a}static parseAnimation(e,t){if(!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(u,d,f,g,v){if(f.length!==0){let m=[],p=[];G0(f,m,p,g),m.length!==0&&v.push(new u(d,m,p))}},s=[],r=e.name||"default",a=e.fps||30,o=e.blendMode,c=e.length||-1,l=e.hierarchy||[];for(let u=0;u<l.length;u++){let d=l[u].keys;if(!(!d||d.length===0))if(d[0].morphTargets){let f={},g;for(g=0;g<d.length;g++)if(d[g].morphTargets)for(let v=0;v<d[g].morphTargets.length;v++)f[d[g].morphTargets[v]]=-1;for(let v in f){let m=[],p=[];for(let x=0;x!==d[g].morphTargets.length;++x){let b=d[g];m.push(b.time),p.push(b.morphTarget===v?1:0)}s.push(new Qi(".morphTargetInfluence["+v+"]",m,p))}c=f.length*a}else{let f=".bones["+t[u].name+"]";n($i,f+".position",d,"pos",s),n(Si,f+".quaternion",d,"rot",s),n($i,f+".scale",d,"scl",s)}}return s.length===0?null:new this(r,c,s,o)}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function lM(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Qi;case"vector":case"vector2":case"vector3":case"vector4":return $i;case"color":return Xc;case"quaternion":return Si;case"bool":case"boolean":return ws;case"string":return Ss}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function hM(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=lM(i.type);if(i.times===void 0){let t=[],n=[];G0(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}var gs={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},vu=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=l.length;u<d;u+=2){let f=l[u],g=l[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return g}return null}}},uM=new vu,Ei=class{constructor(e){this.manager=e!==void 0?e:uM,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};Ei.DEFAULT_MATERIAL_NAME="__DEFAULT";var Vi={},yu=class extends Error{constructor(e,t){super(e),this.response=t}},Kr=class extends Ei{constructor(e){super(e)}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=gs.get(e);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(Vi[e]!==void 0){Vi[e].push({onLoad:t,onProgress:n,onError:s});return}Vi[e]=[],Vi[e].push({onLoad:t,onProgress:n,onError:s});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,c=this.responseType;fetch(a).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let h=Vi[e],u=l.body.getReader(),d=l.headers.get("Content-Length")||l.headers.get("X-File-Size"),f=d?parseInt(d):0,g=f!==0,v=0,m=new ReadableStream({start(p){x();function x(){u.read().then(({done:b,value:y})=>{if(b)p.close();else{v+=y.byteLength;let S=new ProgressEvent("progress",{lengthComputable:g,loaded:v,total:f});for(let w=0,E=h.length;w<E;w++){let L=h[w];L.onProgress&&L.onProgress(S)}p.enqueue(y),x()}})}}});return new Response(m)}else throw new yu(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return l.json();default:if(o===void 0)return l.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return l.arrayBuffer().then(g=>f.decode(g))}}}).then(l=>{gs.add(e,l);let h=Vi[e];delete Vi[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onLoad&&f.onLoad(l)}}).catch(l=>{let h=Vi[e];if(h===void 0)throw this.manager.itemError(e),l;delete Vi[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onError&&f.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var _u=class extends Ei{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=gs.get(e);if(a!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a;let o=ka("img");function c(){h(),gs.add(e,this),t&&t(this),r.manager.itemEnd(e)}function l(u){h(),s&&s(u),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),r.manager.itemStart(e),o.src=e,o}};var qc=class extends Ei{constructor(e){super(e)}load(e,t,n,s){let r=this,a=new Mi,o=new Kr(this.manager);return o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(r.withCredentials),o.load(e,function(c){let l;try{l=r.parse(c)}catch(h){if(s!==void 0)s(h);else{console.error(h);return}}l.image!==void 0?a.image=l.image:l.data!==void 0&&(a.image.width=l.width,a.image.height=l.height,a.image.data=l.data),a.wrapS=l.wrapS!==void 0?l.wrapS:On,a.wrapT=l.wrapT!==void 0?l.wrapT:On,a.magFilter=l.magFilter!==void 0?l.magFilter:Lt,a.minFilter=l.minFilter!==void 0?l.minFilter:Lt,a.anisotropy=l.anisotropy!==void 0?l.anisotropy:1,l.colorSpace!==void 0?a.colorSpace=l.colorSpace:l.encoding!==void 0&&(a.encoding=l.encoding),l.flipY!==void 0&&(a.flipY=l.flipY),l.format!==void 0&&(a.format=l.format),l.type!==void 0&&(a.type=l.type),l.mipmaps!==void 0&&(a.mipmaps=l.mipmaps,a.minFilter=Ki),l.mipmapCount===1&&(a.minFilter=Lt),l.generateMipmaps!==void 0&&(a.generateMipmaps=l.generateMipmaps),a.needsUpdate=!0,t&&t(a,l)},n,s),a}},Es=class extends Ei{constructor(e){super(e)}load(e,t,n,s){let r=new ln,a=new _u(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Zr=class extends Xt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ae(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}},Yc=class extends Zr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Xt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ae(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Fh=new Re,f0=new R,p0=new R,Za=class{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new de(512,512),this.map=null,this.mapPass=null,this.matrix=new Re,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Oa,this._frameExtents=new de(1,1),this._viewportCount=1,this._viewports=[new bt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;f0.setFromMatrixPosition(e.matrixWorld),t.position.copy(f0),p0.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(p0),t.updateMatrixWorld(),Fh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Fh),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Fh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Mu=class extends Za{constructor(){super(new en(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,n=Hr*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},Kc=class extends Zr{constructor(e,t,n=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Xt.DEFAULT_UP),this.updateMatrix(),this.target=new Xt,this.distance=n,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Mu}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},m0=new Re,Ea=new R,zh=new R,wu=class extends Za{constructor(){super(new en(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new de(4,2),this._viewportCount=6,this._viewports=[new bt(2,1,1,1),new bt(0,1,1,1),new bt(3,1,1,1),new bt(1,1,1,1),new bt(3,0,1,1),new bt(1,0,1,1)],this._cubeDirections=[new R(1,0,0),new R(-1,0,0),new R(0,0,1),new R(0,0,-1),new R(0,1,0),new R(0,-1,0)],this._cubeUps=[new R(0,1,0),new R(0,1,0),new R(0,1,0),new R(0,1,0),new R(0,0,1),new R(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Ea.setFromMatrixPosition(e.matrixWorld),n.position.copy(Ea),zh.copy(n.position),zh.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(zh),n.updateMatrixWorld(),s.makeTranslation(-Ea.x,-Ea.y,-Ea.z),m0.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(m0)}},Ti=class extends Zr{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new wu}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},Su=class extends Za{constructor(){super(new _s(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Jr=class extends Zr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Xt.DEFAULT_UP),this.updateMatrix(),this.target=new Xt,this.shadow=new Su}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Ts=class{static decodeText(e){if(typeof TextDecoder<"u")return new TextDecoder().decode(e);let t="";for(let n=0,s=e.length;n<s;n++)t+=String.fromCharCode(e[n]);try{return decodeURIComponent(escape(t))}catch{return t}}static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Zc=class extends Ei{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=gs.get(e);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(l=>{t&&t(l),r.manager.itemEnd(e)}).catch(l=>{s&&s(l)});return}return setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader;let c=fetch(e,o).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(l){return gs.add(e,l),t&&t(l),r.manager.itemEnd(e),l}).catch(function(l){s&&s(l),gs.remove(e),r.manager.itemError(e),r.manager.itemEnd(e)});gs.add(e,c),r.manager.itemStart(e)}};var Qr=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=g0(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=g0();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}};function g0(){return(typeof performance>"u"?Date:performance).now()}var Hu="\\[\\]\\.:\\/",dM=new RegExp("["+Hu+"]","g"),Gu="[^"+Hu+"]",fM="[^"+Hu.replace("\\.","")+"]",pM=/((?:WC+[\/:])*)/.source.replace("WC",Gu),mM=/(WCOD+)?/.source.replace("WCOD",fM),gM=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Gu),bM=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Gu),xM=new RegExp("^"+pM+mM+gM+bM+"$"),vM=["material","materials","bones","map"],Eu=class{constructor(e,t,n){let s=n||Rt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Rt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(dM,"")}static parseTrackName(e){let t=xM.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);vM.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Rt.Composite=Eu;Rt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Rt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Rt.prototype.GetterByBindingType=[Rt.prototype._getValue_direct,Rt.prototype._getValue_array,Rt.prototype._getValue_arrayElement,Rt.prototype._getValue_toArray];Rt.prototype.SetterByBindingTypeAndVersioning=[[Rt.prototype._setValue_direct,Rt.prototype._setValue_direct_setNeedsUpdate,Rt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Rt.prototype._setValue_array,Rt.prototype._setValue_array_setNeedsUpdate,Rt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Rt.prototype._setValue_arrayElement,Rt.prototype._setValue_arrayElement_setNeedsUpdate,Rt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Rt.prototype._setValue_fromArray,Rt.prototype._setValue_fromArray_setNeedsUpdate,Rt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var zw=new Float32Array(1);var es=class{constructor(e,t,n=0,s=1/0){this.ray=new Zi(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new Na,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}intersectObject(e,t=!0,n=[]){return Tu(e,this,n,t),n.sort(b0),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Tu(e[s],this,n,t);return n.sort(b0),n}};function b0(i,e){return i.distance-e.distance}function Tu(i,e,t,n){if(i.layers.test(e.layers)&&i.raycast(e,t),n===!0){let s=i.children;for(let r=0,a=s.length;r<a;r++)Tu(s[r],e,t,!0)}}var Ja=class{constructor(e=1,t=0,n=0){return this.radius=e,this.phi=t,this.theta=n,this}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos($t(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Au}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Au);var V0={type:"change"},Vu={type:"start"},W0={type:"end"},rl=new Zi,X0=new Nn,yM=Math.cos(70*As.DEG2RAD),al=class extends _i{constructor(e,t){super(),this.object=e,this.domElement=t,this.domElement.style.touchAction="none",this.enabled=!0,this.target=new R,this.cursor=new R,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:ar.ROTATE,MIDDLE:ar.DOLLY,RIGHT:ar.PAN},this.touches={ONE:or.ROTATE,TWO:or.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this.getPolarAngle=function(){return o.phi},this.getAzimuthalAngle=function(){return o.theta},this.getDistance=function(){return this.object.position.distanceTo(this.target)},this.listenToKeyEvents=function(F){F.addEventListener("keydown",xe),this._domElementKeyEvents=F},this.stopListenToKeyEvents=function(){this._domElementKeyEvents.removeEventListener("keydown",xe),this._domElementKeyEvents=null},this.saveState=function(){n.target0.copy(n.target),n.position0.copy(n.object.position),n.zoom0=n.object.zoom},this.reset=function(){n.target.copy(n.target0),n.object.position.copy(n.position0),n.object.zoom=n.zoom0,n.object.updateProjectionMatrix(),n.dispatchEvent(V0),n.update(),r=s.NONE},this.update=function(){let F=new R,_e=new Ft().setFromUnitVectors(e.up,new R(0,1,0)),Be=_e.clone().invert(),De=new R,ye=new Ft,X=new R,Me=2*Math.PI;return function(Je=null){let Ze=n.object.position;F.copy(Ze).sub(n.target),F.applyQuaternion(_e),o.setFromVector3(F),n.autoRotate&&r===s.NONE&&I(M(Je)),n.enableDamping?(o.theta+=c.theta*n.dampingFactor,o.phi+=c.phi*n.dampingFactor):(o.theta+=c.theta,o.phi+=c.phi);let ht=n.minAzimuthAngle,ut=n.maxAzimuthAngle;isFinite(ht)&&isFinite(ut)&&(ht<-Math.PI?ht+=Me:ht>Math.PI&&(ht-=Me),ut<-Math.PI?ut+=Me:ut>Math.PI&&(ut-=Me),ht<=ut?o.theta=Math.max(ht,Math.min(ut,o.theta)):o.theta=o.theta>(ht+ut)/2?Math.max(ht,o.theta):Math.min(ut,o.theta)),o.phi=Math.max(n.minPolarAngle,Math.min(n.maxPolarAngle,o.phi)),o.makeSafe(),n.enableDamping===!0?n.target.addScaledVector(h,n.dampingFactor):n.target.add(h),n.target.sub(n.cursor),n.target.clampLength(n.minTargetRadius,n.maxTargetRadius),n.target.add(n.cursor),n.zoomToCursor&&w||n.object.isOrthographicCamera?o.radius=J(o.radius):o.radius=J(o.radius*l),F.setFromSpherical(o),F.applyQuaternion(Be),Ze.copy(n.target).add(F),n.object.lookAt(n.target),n.enableDamping===!0?(c.theta*=1-n.dampingFactor,c.phi*=1-n.dampingFactor,h.multiplyScalar(1-n.dampingFactor)):(c.set(0,0,0),h.set(0,0,0));let qt=!1;if(n.zoomToCursor&&w){let Jt=null;if(n.object.isPerspectiveCamera){let mt=F.length();Jt=J(mt*l);let an=mt-Jt;n.object.position.addScaledVector(y,an),n.object.updateMatrixWorld()}else if(n.object.isOrthographicCamera){let mt=new R(S.x,S.y,0);mt.unproject(n.object),n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/l)),n.object.updateProjectionMatrix(),qt=!0;let an=new R(S.x,S.y,0);an.unproject(n.object),n.object.position.sub(an).add(mt),n.object.updateMatrixWorld(),Jt=F.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),n.zoomToCursor=!1;Jt!==null&&(this.screenSpacePanning?n.target.set(0,0,-1).transformDirection(n.object.matrix).multiplyScalar(Jt).add(n.object.position):(rl.origin.copy(n.object.position),rl.direction.set(0,0,-1).transformDirection(n.object.matrix),Math.abs(n.object.up.dot(rl.direction))<yM?e.lookAt(n.target):(X0.setFromNormalAndCoplanarPoint(n.object.up,n.target),rl.intersectPlane(X0,n.target))))}else n.object.isOrthographicCamera&&(n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/l)),n.object.updateProjectionMatrix(),qt=!0);return l=1,w=!1,qt||De.distanceToSquared(n.object.position)>a||8*(1-ye.dot(n.object.quaternion))>a||X.distanceToSquared(n.target)>0?(n.dispatchEvent(V0),De.copy(n.object.position),ye.copy(n.object.quaternion),X.copy(n.target),!0):!1}}(),this.dispose=function(){n.domElement.removeEventListener("contextmenu",Ge),n.domElement.removeEventListener("pointerdown",P),n.domElement.removeEventListener("pointercancel",q),n.domElement.removeEventListener("wheel",ge),n.domElement.removeEventListener("pointermove",T),n.domElement.removeEventListener("pointerup",q),n._domElementKeyEvents!==null&&(n._domElementKeyEvents.removeEventListener("keydown",xe),n._domElementKeyEvents=null)};let n=this,s={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},r=s.NONE,a=1e-6,o=new Ja,c=new Ja,l=1,h=new R,u=new de,d=new de,f=new de,g=new de,v=new de,m=new de,p=new de,x=new de,b=new de,y=new R,S=new de,w=!1,E=[],L={},_=!1;function M(F){return F!==null?2*Math.PI/60*n.autoRotateSpeed*F:2*Math.PI/60/60*n.autoRotateSpeed}function O(F){let _e=Math.abs(F*.01);return Math.pow(.95,n.zoomSpeed*_e)}function I(F){c.theta-=F}function V(F){c.phi-=F}let C=function(){let F=new R;return function(Be,De){F.setFromMatrixColumn(De,0),F.multiplyScalar(-Be),h.add(F)}}(),U=function(){let F=new R;return function(Be,De){n.screenSpacePanning===!0?F.setFromMatrixColumn(De,1):(F.setFromMatrixColumn(De,0),F.crossVectors(n.object.up,F)),F.multiplyScalar(Be),h.add(F)}}(),H=function(){let F=new R;return function(Be,De){let ye=n.domElement;if(n.object.isPerspectiveCamera){let X=n.object.position;F.copy(X).sub(n.target);let Me=F.length();Me*=Math.tan(n.object.fov/2*Math.PI/180),C(2*Be*Me/ye.clientHeight,n.object.matrix),U(2*De*Me/ye.clientHeight,n.object.matrix)}else n.object.isOrthographicCamera?(C(Be*(n.object.right-n.object.left)/n.object.zoom/ye.clientWidth,n.object.matrix),U(De*(n.object.top-n.object.bottom)/n.object.zoom/ye.clientHeight,n.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),n.enablePan=!1)}}();function Y(F){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?l/=F:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function $(F){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?l*=F:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function K(F,_e){if(!n.zoomToCursor)return;w=!0;let Be=n.domElement.getBoundingClientRect(),De=F-Be.left,ye=_e-Be.top,X=Be.width,Me=Be.height;S.x=De/X*2-1,S.y=-(ye/Me)*2+1,y.set(S.x,S.y,1).unproject(n.object).sub(n.object.position).normalize()}function J(F){return Math.max(n.minDistance,Math.min(n.maxDistance,F))}function he(F){u.set(F.clientX,F.clientY)}function fe(F){K(F.clientX,F.clientX),p.set(F.clientX,F.clientY)}function Z(F){g.set(F.clientX,F.clientY)}function ue(F){d.set(F.clientX,F.clientY),f.subVectors(d,u).multiplyScalar(n.rotateSpeed);let _e=n.domElement;I(2*Math.PI*f.x/_e.clientHeight),V(2*Math.PI*f.y/_e.clientHeight),u.copy(d),n.update()}function be(F){x.set(F.clientX,F.clientY),b.subVectors(x,p),b.y>0?Y(O(b.y)):b.y<0&&$(O(b.y)),p.copy(x),n.update()}function ke(F){v.set(F.clientX,F.clientY),m.subVectors(v,g).multiplyScalar(n.panSpeed),H(m.x,m.y),g.copy(v),n.update()}function Se(F){K(F.clientX,F.clientY),F.deltaY<0?$(O(F.deltaY)):F.deltaY>0&&Y(O(F.deltaY)),n.update()}function He(F){let _e=!1;switch(F.code){case n.keys.UP:F.ctrlKey||F.metaKey||F.shiftKey?V(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):H(0,n.keyPanSpeed),_e=!0;break;case n.keys.BOTTOM:F.ctrlKey||F.metaKey||F.shiftKey?V(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):H(0,-n.keyPanSpeed),_e=!0;break;case n.keys.LEFT:F.ctrlKey||F.metaKey||F.shiftKey?I(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):H(n.keyPanSpeed,0),_e=!0;break;case n.keys.RIGHT:F.ctrlKey||F.metaKey||F.shiftKey?I(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):H(-n.keyPanSpeed,0),_e=!0;break}_e&&(F.preventDefault(),n.update())}function Le(F){if(E.length===1)u.set(F.pageX,F.pageY);else{let _e=Ie(F),Be=.5*(F.pageX+_e.x),De=.5*(F.pageY+_e.y);u.set(Be,De)}}function Pe(F){if(E.length===1)g.set(F.pageX,F.pageY);else{let _e=Ie(F),Be=.5*(F.pageX+_e.x),De=.5*(F.pageY+_e.y);g.set(Be,De)}}function Ye(F){let _e=Ie(F),Be=F.pageX-_e.x,De=F.pageY-_e.y,ye=Math.sqrt(Be*Be+De*De);p.set(0,ye)}function G(F){n.enableZoom&&Ye(F),n.enablePan&&Pe(F)}function N(F){n.enableZoom&&Ye(F),n.enableRotate&&Le(F)}function k(F){if(E.length==1)d.set(F.pageX,F.pageY);else{let Be=Ie(F),De=.5*(F.pageX+Be.x),ye=.5*(F.pageY+Be.y);d.set(De,ye)}f.subVectors(d,u).multiplyScalar(n.rotateSpeed);let _e=n.domElement;I(2*Math.PI*f.x/_e.clientHeight),V(2*Math.PI*f.y/_e.clientHeight),u.copy(d)}function Q(F){if(E.length===1)v.set(F.pageX,F.pageY);else{let _e=Ie(F),Be=.5*(F.pageX+_e.x),De=.5*(F.pageY+_e.y);v.set(Be,De)}m.subVectors(v,g).multiplyScalar(n.panSpeed),H(m.x,m.y),g.copy(v)}function z(F){let _e=Ie(F),Be=F.pageX-_e.x,De=F.pageY-_e.y,ye=Math.sqrt(Be*Be+De*De);x.set(0,ye),b.set(0,Math.pow(x.y/p.y,n.zoomSpeed)),Y(b.y),p.copy(x);let X=(F.pageX+_e.x)*.5,Me=(F.pageY+_e.y)*.5;K(X,Me)}function ee(F){n.enableZoom&&z(F),n.enablePan&&Q(F)}function ie(F){n.enableZoom&&z(F),n.enableRotate&&k(F)}function P(F){n.enabled!==!1&&(E.length===0&&(n.domElement.setPointerCapture(F.pointerId),n.domElement.addEventListener("pointermove",T),n.domElement.addEventListener("pointerup",q)),Xe(F),F.pointerType==="touch"?we(F):pe(F))}function T(F){n.enabled!==!1&&(F.pointerType==="touch"?le(F):me(F))}function q(F){Ve(F),E.length===0&&(n.domElement.releasePointerCapture(F.pointerId),n.domElement.removeEventListener("pointermove",T),n.domElement.removeEventListener("pointerup",q)),n.dispatchEvent(W0),r=s.NONE}function pe(F){let _e;switch(F.button){case 0:_e=n.mouseButtons.LEFT;break;case 1:_e=n.mouseButtons.MIDDLE;break;case 2:_e=n.mouseButtons.RIGHT;break;default:_e=-1}switch(_e){case ar.DOLLY:if(n.enableZoom===!1)return;fe(F),r=s.DOLLY;break;case ar.ROTATE:if(F.ctrlKey||F.metaKey||F.shiftKey){if(n.enablePan===!1)return;Z(F),r=s.PAN}else{if(n.enableRotate===!1)return;he(F),r=s.ROTATE}break;case ar.PAN:if(F.ctrlKey||F.metaKey||F.shiftKey){if(n.enableRotate===!1)return;he(F),r=s.ROTATE}else{if(n.enablePan===!1)return;Z(F),r=s.PAN}break;default:r=s.NONE}r!==s.NONE&&n.dispatchEvent(Vu)}function me(F){switch(r){case s.ROTATE:if(n.enableRotate===!1)return;ue(F);break;case s.DOLLY:if(n.enableZoom===!1)return;be(F);break;case s.PAN:if(n.enablePan===!1)return;ke(F);break}}function ge(F){n.enabled===!1||n.enableZoom===!1||r!==s.NONE||(F.preventDefault(),n.dispatchEvent(Vu),Se(A(F)),n.dispatchEvent(W0))}function A(F){let _e=F.deltaMode,Be={clientX:F.clientX,clientY:F.clientY,deltaY:F.deltaY};switch(_e){case 1:Be.deltaY*=16;break;case 2:Be.deltaY*=100;break}return F.ctrlKey&&!_&&(Be.deltaY*=10),Be}function W(F){F.key==="Control"&&(_=!0,document.addEventListener("keyup",ce,{passive:!0,capture:!0}))}function ce(F){F.key==="Control"&&(_=!1,document.removeEventListener("keyup",ce,{passive:!0,capture:!0}))}function xe(F){n.enabled===!1||n.enablePan===!1||He(F)}function we(F){switch(Ne(F),E.length){case 1:switch(n.touches.ONE){case or.ROTATE:if(n.enableRotate===!1)return;Le(F),r=s.TOUCH_ROTATE;break;case or.PAN:if(n.enablePan===!1)return;Pe(F),r=s.TOUCH_PAN;break;default:r=s.NONE}break;case 2:switch(n.touches.TWO){case or.DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;G(F),r=s.TOUCH_DOLLY_PAN;break;case or.DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;N(F),r=s.TOUCH_DOLLY_ROTATE;break;default:r=s.NONE}break;default:r=s.NONE}r!==s.NONE&&n.dispatchEvent(Vu)}function le(F){switch(Ne(F),r){case s.TOUCH_ROTATE:if(n.enableRotate===!1)return;k(F),n.update();break;case s.TOUCH_PAN:if(n.enablePan===!1)return;Q(F),n.update();break;case s.TOUCH_DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;ee(F),n.update();break;case s.TOUCH_DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;ie(F),n.update();break;default:r=s.NONE}}function Ge(F){n.enabled!==!1&&F.preventDefault()}function Xe(F){E.push(F.pointerId)}function Ve(F){delete L[F.pointerId];for(let _e=0;_e<E.length;_e++)if(E[_e]==F.pointerId){E.splice(_e,1);return}}function Ne(F){let _e=L[F.pointerId];_e===void 0&&(_e=new de,L[F.pointerId]=_e),_e.set(F.pageX,F.pageY)}function Ie(F){let _e=F.pointerId===E[0]?E[1]:E[0];return L[_e]}n.domElement.addEventListener("contextmenu",Ge),n.domElement.addEventListener("pointerdown",P),n.domElement.addEventListener("pointercancel",q),n.domElement.addEventListener("wheel",ge,{passive:!1}),document.addEventListener("keydown",W,{passive:!0,capture:!0}),this.update()}};var to=class extends qc{constructor(e){super(e),this.type=Ut}parse(e){let a=function(L,_){switch(L){case 1:throw new Error("THREE.RGBELoader: Read Error: "+(_||""));case 2:throw new Error("THREE.RGBELoader: Write Error: "+(_||""));case 3:throw new Error("THREE.RGBELoader: Bad File Format: "+(_||""));default:case 4:throw new Error("THREE.RGBELoader: Memory Error: "+(_||""))}},h=`
`,u=function(L,_,M){_=_||1024;let I=L.pos,V=-1,C=0,U="",H=String.fromCharCode.apply(null,new Uint16Array(L.subarray(I,I+128)));for(;0>(V=H.indexOf(h))&&C<_&&I<L.byteLength;)U+=H,C+=H.length,I+=128,H+=String.fromCharCode.apply(null,new Uint16Array(L.subarray(I,I+128)));return-1<V?(M!==!1&&(L.pos+=C+V+1),U+H.slice(0,V)):!1},d=function(L){let _=/^#\?(\S+)/,M=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,O=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,I=/^\s*FORMAT=(\S+)\s*$/,V=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,C={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0},U,H;for((L.pos>=L.byteLength||!(U=u(L)))&&a(1,"no header found"),(H=U.match(_))||a(3,"bad initial token"),C.valid|=1,C.programtype=H[1],C.string+=U+`
`;U=u(L),U!==!1;){if(C.string+=U+`
`,U.charAt(0)==="#"){C.comments+=U+`
`;continue}if((H=U.match(M))&&(C.gamma=parseFloat(H[1])),(H=U.match(O))&&(C.exposure=parseFloat(H[1])),(H=U.match(I))&&(C.valid|=2,C.format=H[1]),(H=U.match(V))&&(C.valid|=4,C.height=parseInt(H[1],10),C.width=parseInt(H[2],10)),C.valid&2&&C.valid&4)break}return C.valid&2||a(3,"missing format specifier"),C.valid&4||a(3,"missing image size specifier"),C},f=function(L,_,M){let O=_;if(O<8||O>32767||L[0]!==2||L[1]!==2||L[2]&128)return new Uint8Array(L);O!==(L[2]<<8|L[3])&&a(3,"wrong scanline width");let I=new Uint8Array(4*_*M);I.length||a(4,"unable to allocate buffer space");let V=0,C=0,U=4*O,H=new Uint8Array(4),Y=new Uint8Array(U),$=M;for(;$>0&&C<L.byteLength;){C+4>L.byteLength&&a(1),H[0]=L[C++],H[1]=L[C++],H[2]=L[C++],H[3]=L[C++],(H[0]!=2||H[1]!=2||(H[2]<<8|H[3])!=O)&&a(3,"bad rgbe scanline format");let K=0,J;for(;K<U&&C<L.byteLength;){J=L[C++];let fe=J>128;if(fe&&(J-=128),(J===0||K+J>U)&&a(3,"bad scanline data"),fe){let Z=L[C++];for(let ue=0;ue<J;ue++)Y[K++]=Z}else Y.set(L.subarray(C,C+J),K),K+=J,C+=J}let he=O;for(let fe=0;fe<he;fe++){let Z=0;I[V]=Y[fe+Z],Z+=O,I[V+1]=Y[fe+Z],Z+=O,I[V+2]=Y[fe+Z],Z+=O,I[V+3]=Y[fe+Z],V+=4}$--}return I},g=function(L,_,M,O){let I=L[_+3],V=Math.pow(2,I-128)/255;M[O+0]=L[_+0]*V,M[O+1]=L[_+1]*V,M[O+2]=L[_+2]*V,M[O+3]=1},v=function(L,_,M,O){let I=L[_+3],V=Math.pow(2,I-128)/255;M[O+0]=eo.toHalfFloat(Math.min(L[_+0]*V,65504)),M[O+1]=eo.toHalfFloat(Math.min(L[_+1]*V,65504)),M[O+2]=eo.toHalfFloat(Math.min(L[_+2]*V,65504)),M[O+3]=eo.toHalfFloat(1)},m=new Uint8Array(e);m.pos=0;let p=d(m),x=p.width,b=p.height,y=f(m.subarray(m.pos),x,b),S,w,E;switch(this.type){case jn:E=y.length/4;let L=new Float32Array(E*4);for(let M=0;M<E;M++)g(y,M*4,L,M*4);S=L,w=jn;break;case Ut:E=y.length/4;let _=new Uint16Array(E*4);for(let M=0;M<E;M++)v(y,M*4,_,M*4);S=_,w=Ut;break;default:throw new Error("THREE.RGBELoader: Unsupported type: "+this.type)}return{width:x,height:b,data:S,header:p.string,gamma:p.gamma,exposure:p.exposure,type:w}}setDataType(e){return this.type=e,this}load(e,t,n,s){function r(a,o){switch(a.type){case jn:case Ut:a.colorSpace=Wt,a.minFilter=Lt,a.magFilter=Lt,a.generateMipmaps=!1,a.flipY=!0;break}t&&t(a,o)}return super.load(e,r,n,s)}};var Rs={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var An=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},_M=new _s(-1,1,1,-1,0,1),Wu=class extends lt{constructor(){super(),this.setAttribute("position",new Ke([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Ke([0,2,0,0,2,0],2))}},MM=new Wu,ai=class{constructor(e){this._mesh=new Te(MM,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,_M)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var ol=class extends An{constructor(e,t){super(),this.textureID=t!==void 0?t:"tDiffuse",e instanceof vt?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=sn.clone(e.uniforms),this.material=new vt({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new ai(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var no=class extends An{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let s=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},cl=class extends An{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var ll=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new de);this._width=n.width,this._height=n.height,t=new It(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Ut}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new ol(Rs),this.copyPass.material.blending=pn,this.clock=new Qr}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let s=0,r=this.passes.length;s<r;s++){let a=this.passes[s];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),a.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),a.needsSwap){if(n){let o=this.renderer.getContext(),c=this.renderer.state.buffers.stencil;c.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),c.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}no!==void 0&&(a instanceof no?n=!0:a instanceof cl&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new de);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var hl=class extends An{constructor(e,t,n=null,s=null,r=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new Ae}render(e,t,n){let s=e.autoClear;e.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor)),this.clearAlpha!==null&&(r=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=s}};var io={name:"GTAOShader",defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:"x",SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new de},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new Re},cameraProjectionMatrixInverse:{value:new Re},cameraWorldMatrix:{value:new Re},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new R(-1,-1,-1)},sceneBoxMax:{value:new R(1,1,1)}},vertexShader:`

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
		}`},so={name:"GTAODepthShader",defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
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

		}`},ul={name:"GTAOBlendShader",uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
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
		}`};function j0(i=5){let e=Math.floor(i)%2===0?Math.floor(i)+1:Math.floor(i),t=wM(e),n=t.length,s=new Uint8Array(n*4);for(let a=0;a<n;++a){let o=t[a],c=2*Math.PI*o/n,l=new R(Math.cos(c),Math.sin(c),0).normalize();s[a*4]=(l.x*.5+.5)*255,s[a*4+1]=(l.y*.5+.5)*255,s[a*4+2]=127,s[a*4+3]=255}let r=new Mi(s,e,e);return r.wrapS=Kt,r.wrapT=Kt,r.needsUpdate=!0,r}function wM(i){let e=Math.floor(i)%2===0?Math.floor(i)+1:Math.floor(i),t=e*e,n=Array(t).fill(0),s=Math.floor(e/2),r=e-1;for(let a=1;a<=t;){if(s===-1&&r===e?(r=e-2,s=0):(r===e&&(r=0),s<0&&(s=e-1)),n[s*e+r]!==0){r-=2,s++;continue}else n[s*e+r]=a++;r++,s--}return n}var ro={name:"PoissonDenoiseShader",defines:{SAMPLES:16,SAMPLE_VECTORS:Xu(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new de},cameraProjectionMatrixInverse:{value:new Re},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function Xu(i,e,t){let n=SM(i,e,t),s="vec3[SAMPLES](";for(let r=0;r<i;r++){let a=n[r];s+=`vec3(${a.x}, ${a.y}, ${a.z})${r<i-1?",":")"}`}return s}function SM(i,e,t){let n=[];for(let s=0;s<i;s++){let r=2*Math.PI*e*s/i,a=Math.pow(s/(i-1),t);n.push(new R(Math.cos(r),Math.sin(r),a))}return n}var dl=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}dot(e,t,n){return e[0]*t+e[1]*n}dot3(e,t,n,s){return e[0]*t+e[1]*n+e[2]*s}dot4(e,t,n,s,r){return e[0]*t+e[1]*n+e[2]*s+e[3]*r}noise(e,t){let n,s,r,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,c=Math.floor(e+o),l=Math.floor(t+o),h=(3-Math.sqrt(3))/6,u=(c+l)*h,d=c-u,f=l-u,g=e-d,v=t-f,m,p;g>v?(m=1,p=0):(m=0,p=1);let x=g-m+h,b=v-p+h,y=g-1+2*h,S=v-1+2*h,w=c&255,E=l&255,L=this.perm[w+this.perm[E]]%12,_=this.perm[w+m+this.perm[E+p]]%12,M=this.perm[w+1+this.perm[E+1]]%12,O=.5-g*g-v*v;O<0?n=0:(O*=O,n=O*O*this.dot(this.grad3[L],g,v));let I=.5-x*x-b*b;I<0?s=0:(I*=I,s=I*I*this.dot(this.grad3[_],x,b));let V=.5-y*y-S*S;return V<0?r=0:(V*=V,r=V*V*this.dot(this.grad3[M],y,S)),70*(n+s+r)}noise3d(e,t,n){let s,r,a,o,l=(e+t+n)*.3333333333333333,h=Math.floor(e+l),u=Math.floor(t+l),d=Math.floor(n+l),f=1/6,g=(h+u+d)*f,v=h-g,m=u-g,p=d-g,x=e-v,b=t-m,y=n-p,S,w,E,L,_,M;x>=b?b>=y?(S=1,w=0,E=0,L=1,_=1,M=0):x>=y?(S=1,w=0,E=0,L=1,_=0,M=1):(S=0,w=0,E=1,L=1,_=0,M=1):b<y?(S=0,w=0,E=1,L=0,_=1,M=1):x<y?(S=0,w=1,E=0,L=0,_=1,M=1):(S=0,w=1,E=0,L=1,_=1,M=0);let O=x-S+f,I=b-w+f,V=y-E+f,C=x-L+2*f,U=b-_+2*f,H=y-M+2*f,Y=x-1+3*f,$=b-1+3*f,K=y-1+3*f,J=h&255,he=u&255,fe=d&255,Z=this.perm[J+this.perm[he+this.perm[fe]]]%12,ue=this.perm[J+S+this.perm[he+w+this.perm[fe+E]]]%12,be=this.perm[J+L+this.perm[he+_+this.perm[fe+M]]]%12,ke=this.perm[J+1+this.perm[he+1+this.perm[fe+1]]]%12,Se=.6-x*x-b*b-y*y;Se<0?s=0:(Se*=Se,s=Se*Se*this.dot3(this.grad3[Z],x,b,y));let He=.6-O*O-I*I-V*V;He<0?r=0:(He*=He,r=He*He*this.dot3(this.grad3[ue],O,I,V));let Le=.6-C*C-U*U-H*H;Le<0?a=0:(Le*=Le,a=Le*Le*this.dot3(this.grad3[be],C,U,H));let Pe=.6-Y*Y-$*$-K*K;return Pe<0?o=0:(Pe*=Pe,o=Pe*Pe*this.dot3(this.grad3[ke],Y,$,K)),32*(s+r+a+o)}noise4d(e,t,n,s){let r=this.grad4,a=this.simplex,o=this.perm,c=(Math.sqrt(5)-1)/4,l=(5-Math.sqrt(5))/20,h,u,d,f,g,v=(e+t+n+s)*c,m=Math.floor(e+v),p=Math.floor(t+v),x=Math.floor(n+v),b=Math.floor(s+v),y=(m+p+x+b)*l,S=m-y,w=p-y,E=x-y,L=b-y,_=e-S,M=t-w,O=n-E,I=s-L,V=_>M?32:0,C=_>O?16:0,U=M>O?8:0,H=_>I?4:0,Y=M>I?2:0,$=O>I?1:0,K=V+C+U+H+Y+$,J=a[K][0]>=3?1:0,he=a[K][1]>=3?1:0,fe=a[K][2]>=3?1:0,Z=a[K][3]>=3?1:0,ue=a[K][0]>=2?1:0,be=a[K][1]>=2?1:0,ke=a[K][2]>=2?1:0,Se=a[K][3]>=2?1:0,He=a[K][0]>=1?1:0,Le=a[K][1]>=1?1:0,Pe=a[K][2]>=1?1:0,Ye=a[K][3]>=1?1:0,G=_-J+l,N=M-he+l,k=O-fe+l,Q=I-Z+l,z=_-ue+2*l,ee=M-be+2*l,ie=O-ke+2*l,P=I-Se+2*l,T=_-He+3*l,q=M-Le+3*l,pe=O-Pe+3*l,me=I-Ye+3*l,ge=_-1+4*l,A=M-1+4*l,W=O-1+4*l,ce=I-1+4*l,xe=m&255,we=p&255,le=x&255,Ge=b&255,Xe=o[xe+o[we+o[le+o[Ge]]]]%32,Ve=o[xe+J+o[we+he+o[le+fe+o[Ge+Z]]]]%32,Ne=o[xe+ue+o[we+be+o[le+ke+o[Ge+Se]]]]%32,Ie=o[xe+He+o[we+Le+o[le+Pe+o[Ge+Ye]]]]%32,F=o[xe+1+o[we+1+o[le+1+o[Ge+1]]]]%32,_e=.6-_*_-M*M-O*O-I*I;_e<0?h=0:(_e*=_e,h=_e*_e*this.dot4(r[Xe],_,M,O,I));let Be=.6-G*G-N*N-k*k-Q*Q;Be<0?u=0:(Be*=Be,u=Be*Be*this.dot4(r[Ve],G,N,k,Q));let De=.6-z*z-ee*ee-ie*ie-P*P;De<0?d=0:(De*=De,d=De*De*this.dot4(r[Ne],z,ee,ie,P));let ye=.6-T*T-q*q-pe*pe-me*me;ye<0?f=0:(ye*=ye,f=ye*ye*this.dot4(r[Ie],T,q,pe,me));let X=.6-ge*ge-A*A-W*W-ce*ce;return X<0?g=0:(X*=X,g=X*X*this.dot4(r[F],ge,A,W,ce)),27*(h+u+d+f+g)}};var ta=class i extends An{constructor(e,t,n,s,r,a,o){super(),this.width=n!==void 0?n:512,this.height=s!==void 0?s:512,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=new Map,this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=j0(),this.pdNoiseTexture=this.generateNoise(),this.gtaoRenderTarget=new It(this.width,this.height,{type:Ut}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new vt({defines:Object.assign({},io.defines),uniforms:sn.clone(io.uniforms),vertexShader:io.vertexShader,fragmentShader:io.fragmentShader,blending:pn,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.definesPERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new Wc,this.normalMaterial.blending=pn,this.pdMaterial=new vt({defines:Object.assign({},ro.defines),uniforms:sn.clone(ro.uniforms),vertexShader:ro.vertexShader,fragmentShader:ro.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new vt({defines:Object.assign({},so.defines),uniforms:sn.clone(so.uniforms),vertexShader:so.vertexShader,fragmentShader:so.fragmentShader,blending:pn}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new vt({uniforms:sn.clone(Rs.uniforms),vertexShader:Rs.vertexShader,fragmentShader:Rs.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:$c,blendDst:$r,blendEquation:ei,blendSrcAlpha:Qc,blendDstAlpha:$r,blendEquationAlpha:ei}),this.blendMaterial=new vt({uniforms:sn.clone(ul.uniforms),vertexShader:ul.vertexShader,fragmentShader:ul.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:Pu,blendSrc:$c,blendDst:$r,blendEquation:ei,blendSrcAlpha:Qc,blendDstAlpha:$r,blendEquationAlpha:ei}),this.fsQuad=new ai(null),this.originalClearColor=new Ae,this.setGBuffer(r?r.depthTexture:void 0,r?r.normalTexture:void 0),a!==void 0&&this.updateGtaoMaterial(a),o!==void 0&&this.updatePdMaterial(o)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this.fsQuad.dispose()}setGBuffer(e,t){e!==void 0?(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1):(this.depthTexture=new Wr,this.depthTexture.format=ys,this.depthTexture.type=qi,this.normalRenderTarget=new It(this.width,this.height,{minFilter:Ct,magFilter:Ct,type:Ut,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0);let n=this.normalTexture?1:0,s=this.depthTexture===this.normalTexture?"w":"x";this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.defines.DEPTH_SWIZZLING=s,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.defines.DEPTH_SWIZZLING=s,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Xu(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,n){switch(this._renderGBuffer&&(this.overrideVisibility(),this.renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this.restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this.renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case i.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=n.texture,this.copyMaterial.blending=pn,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case i.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=pn,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case i.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=pn,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case i.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case i.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=pn,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case i.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=n.texture,this.copyMaterial.blending=pn,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}renderPass(e,t,n,s,r){e.getClearColor(this.originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,s!=null&&(e.setClearColor(s),e.setClearAlpha(r||0),e.clear()),this.fsQuad.material=t,this.fsQuad.render(e),e.autoClear=o,e.setClearColor(this.originalClearColor),e.setClearAlpha(a)}renderOverride(e,t,n,s,r){e.getClearColor(this.originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,s=t.clearColor||s,r=t.clearAlpha||r,s!=null&&(e.setClearColor(s),e.setClearAlpha(r||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this.originalClearColor),e.setClearAlpha(a)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(n){t.set(n,n.visible),(n.isPoints||n.isLine)&&(n.visible=!1)})}restoreVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(n){let s=t.get(n);n.visible=s}),t.clear()}generateNoise(e=64){let t=new dl,n=e*e*4,s=new Uint8Array(n);for(let a=0;a<e;a++)for(let o=0;o<e;o++){let c=a,l=o;s[(a*e+o)*4]=(t.noise(c,l)*.5+.5)*255,s[(a*e+o)*4+1]=(t.noise(c+e,l)*.5+.5)*255,s[(a*e+o)*4+2]=(t.noise(c,l+e)*.5+.5)*255,s[(a*e+o)*4+3]=(t.noise(c+e,l+e)*.5+.5)*255}let r=new Mi(s,e,e,In,yi);return r.wrapS=Kt,r.wrapT=Kt,r.needsUpdate=!0,r}};ta.OUTPUT={Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var q0={name:"LuminosityHighPassShader",shaderID:"luminosityHighPass",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Ae(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};var na=class i extends An{constructor(e,t,n,s){super(),this.strength=t!==void 0?t:1,this.radius=n,this.threshold=s,this.resolution=e!==void 0?new de(e.x,e.y):new de(256,256),this.clearColor=new Ae(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new It(r,a,{type:Ut}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){let d=new It(r,a,{type:Ut});d.texture.name="UnrealBloomPass.h"+u,d.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(d);let f=new It(r,a,{type:Ut});f.texture.name="UnrealBloomPass.v"+u,f.texture.generateMipmaps=!1,this.renderTargetsVertical.push(f),r=Math.round(r/2),a=Math.round(a/2)}let o=q0;this.highPassUniforms=sn.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new vt({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let c=[3,5,7,9,11];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(c[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new de(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let l=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=l,this.bloomTintColors=[new R(1,1,1),new R(1,1,1),new R(1,1,1),new R(1,1,1),new R(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;let h=Rs;this.copyUniforms=sn.clone(h.uniforms),this.blendMaterial=new vt({uniforms:this.copyUniforms,vertexShader:h.vertexShader,fragmentShader:h.fragmentShader,blending:Yi,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new Ae,this.oldClearAlpha=1,this.basic=new tn,this.fsQuad=new ai(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new de(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(e,t,n,s,r){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();let a=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=n.texture,e.setRenderTarget(null),e.clear(),this.fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let o=this.renderTargetBright;for(let c=0;c<this.nMips;c++)this.fsQuad.material=this.separableBlurMaterials[c],this.separableBlurMaterials[c].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[c].uniforms.direction.value=i.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[c]),e.clear(),this.fsQuad.render(e),this.separableBlurMaterials[c].uniforms.colorTexture.value=this.renderTargetsHorizontal[c].texture,this.separableBlurMaterials[c].uniforms.direction.value=i.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[c]),e.clear(),this.fsQuad.render(e),o=this.renderTargetsVertical[c];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(n),this.fsQuad.render(e)),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=a}getSeperableBlurMaterial(e){let t=[];for(let n=0;n<e;n++)t.push(.39894*Math.exp(-.5*n*n/(e*e))/e);return new vt({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new de(.5,.5)},direction:{value:new de(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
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
				}`})}getCompositeMaterial(e){return new vt({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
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
				}`})}};na.BlurDirectionX=new de(1,0);na.BlurDirectionY=new de(0,1);var Y0={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var fl=class extends An{constructor(){super();let e=Y0;this.uniforms=sn.clone(e.uniforms),this.material=new Vc({name:e.name,uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader}),this.fsQuad=new ai(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},pt.getTransfer(this._outputColorSpace)===Et&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Cu?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Lu?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Iu?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Qa?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Du&&(this.material.defines.AGX_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var ao={name:"SMAAEdgesShader",defines:{SMAA_THRESHOLD:"0.1"},uniforms:{tDiffuse:{value:null},resolution:{value:new de(1/1024,1/512)}},vertexShader:`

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

		}`},oo={name:"SMAAWeightsShader",defines:{SMAA_MAX_SEARCH_STEPS:"8",SMAA_AREATEX_MAX_DISTANCE:"16",SMAA_AREATEX_PIXEL_SIZE:"( 1.0 / vec2( 160.0, 560.0 ) )",SMAA_AREATEX_SUBTEX_SIZE:"( 1.0 / 7.0 )"},uniforms:{tDiffuse:{value:null},tArea:{value:null},tSearch:{value:null},resolution:{value:new de(1/1024,1/512)}},vertexShader:`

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

		}`},pl={name:"SMAABlendShader",uniforms:{tDiffuse:{value:null},tColor:{value:null},resolution:{value:new de(1/1024,1/512)}},vertexShader:`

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

		}`};var ml=class extends An{constructor(e,t){super(),this.edgesRT=new It(e,t,{depthBuffer:!1,type:Ut}),this.edgesRT.texture.name="SMAAPass.edges",this.weightsRT=new It(e,t,{depthBuffer:!1,type:Ut}),this.weightsRT.texture.name="SMAAPass.weights";let n=this,s=new Image;s.src=this.getAreaTexture(),s.onload=function(){n.areaTexture.needsUpdate=!0},this.areaTexture=new ln,this.areaTexture.name="SMAAPass.area",this.areaTexture.image=s,this.areaTexture.minFilter=Lt,this.areaTexture.generateMipmaps=!1,this.areaTexture.flipY=!1;let r=new Image;r.src=this.getSearchTexture(),r.onload=function(){n.searchTexture.needsUpdate=!0},this.searchTexture=new ln,this.searchTexture.name="SMAAPass.search",this.searchTexture.image=r,this.searchTexture.magFilter=Ct,this.searchTexture.minFilter=Ct,this.searchTexture.generateMipmaps=!1,this.searchTexture.flipY=!1,this.uniformsEdges=sn.clone(ao.uniforms),this.uniformsEdges.resolution.value.set(1/e,1/t),this.materialEdges=new vt({defines:Object.assign({},ao.defines),uniforms:this.uniformsEdges,vertexShader:ao.vertexShader,fragmentShader:ao.fragmentShader}),this.uniformsWeights=sn.clone(oo.uniforms),this.uniformsWeights.resolution.value.set(1/e,1/t),this.uniformsWeights.tDiffuse.value=this.edgesRT.texture,this.uniformsWeights.tArea.value=this.areaTexture,this.uniformsWeights.tSearch.value=this.searchTexture,this.materialWeights=new vt({defines:Object.assign({},oo.defines),uniforms:this.uniformsWeights,vertexShader:oo.vertexShader,fragmentShader:oo.fragmentShader}),this.uniformsBlend=sn.clone(pl.uniforms),this.uniformsBlend.resolution.value.set(1/e,1/t),this.uniformsBlend.tDiffuse.value=this.weightsRT.texture,this.materialBlend=new vt({uniforms:this.uniformsBlend,vertexShader:pl.vertexShader,fragmentShader:pl.fragmentShader}),this.fsQuad=new ai(null)}render(e,t,n){this.uniformsEdges.tDiffuse.value=n.texture,this.fsQuad.material=this.materialEdges,e.setRenderTarget(this.edgesRT),this.clear&&e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.materialWeights,e.setRenderTarget(this.weightsRT),this.clear&&e.clear(),this.fsQuad.render(e),this.uniformsBlend.tColor.value=n.texture,this.fsQuad.material=this.materialBlend,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(),this.fsQuad.render(e))}setSize(e,t){this.edgesRT.setSize(e,t),this.weightsRT.setSize(e,t),this.materialEdges.uniforms.resolution.value.set(1/e,1/t),this.materialWeights.uniforms.resolution.value.set(1/e,1/t),this.materialBlend.uniforms.resolution.value.set(1/e,1/t)}getAreaTexture(){return"data:image/png;base64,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"}getSearchTexture(){return"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEIAAAAhCAAAAABIXyLAAAAAOElEQVRIx2NgGAWjYBSMglEwEICREYRgFBZBqDCSLA2MGPUIVQETE9iNUAqLR5gIeoQKRgwXjwAAGn4AtaFeYLEAAAAASUVORK5CYII="}dispose(){this.edgesRT.dispose(),this.weightsRT.dispose(),this.areaTexture.dispose(),this.searchTexture.dispose(),this.materialEdges.dispose(),this.materialWeights.dispose(),this.materialBlend.dispose(),this.fsQuad.dispose()}};function co(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,c=new lt,l=0;for(let h=0;h<i.length;++h){let u=i[h],d=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in u.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;r[f]===void 0&&(r[f]=[]),r[f].push(u.attributes[f]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in u.morphAttributes){if(!s.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;a[f]===void 0&&(a[f]=[]),a[f].push(u.morphAttributes[f])}if(e){let f;if(t)f=u.index.count;else if(u.attributes.position!==void 0)f=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,f,h),l+=f}}if(t){let h=0,u=[];for(let d=0;d<i.length;++d){let f=i[d].index;for(let g=0;g<f.count;++g)u.push(f.getX(g)+h);h+=i[d].attributes.position.count}c.setIndex(u)}for(let h in r){let u=K0(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let v=0;v<a[h].length;++v)f.push(a[h][v][d]);let g=K0(f);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(g)}}return c}function K0(i){let e,t,n,s=-1,r=0;for(let l=0;l<i.length;++l){let h=i[l];if(h.isInterleavedBufferAttribute)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. InterleavedBufferAttributes are not supported."),null;if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.array.length}let a=new e(r),o=0;for(let l=0;l<i.length;++l)a.set(i[l].array,o),o+=i[l].array.length;let c=new xt(a,t,n);return s!==void 0&&(c.gpuType=s),c}function ju(i,e){if(e===A0)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===$a||e===tl){let t=i.getIndex();if(t===null){let a=[],o=i.getAttribute("position");if(o!==void 0){for(let c=0;c<o.count;c++)a.push(c);i.setIndex(a),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===$a)for(let a=1;a<=n;a++)s.push(t.getX(0)),s.push(t.getX(a)),s.push(t.getX(a+1));else for(let a=0;a<n;a++)a%2===0?(s.push(t.getX(a)),s.push(t.getX(a+1)),s.push(t.getX(a+2))):(s.push(t.getX(a+2)),s.push(t.getX(a+1)),s.push(t.getX(a)));s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let r=i.clone();return r.setIndex(s),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}var gl=class extends Ei{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new $u(t)}),this.register(function(t){return new cd(t)}),this.register(function(t){return new ld(t)}),this.register(function(t){return new hd(t)}),this.register(function(t){return new td(t)}),this.register(function(t){return new nd(t)}),this.register(function(t){return new id(t)}),this.register(function(t){return new sd(t)}),this.register(function(t){return new Qu(t)}),this.register(function(t){return new rd(t)}),this.register(function(t){return new ed(t)}),this.register(function(t){return new od(t)}),this.register(function(t){return new ad(t)}),this.register(function(t){return new Zu(t)}),this.register(function(t){return new ud(t)}),this.register(function(t){return new dd(t)})}load(e,t,n,s){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let l=Ts.extractUrlBase(e);a=Ts.resolveURL(l,this.path)}else a=Ts.extractUrlBase(e);this.manager.itemStart(e);let o=function(l){s?s(l):console.error(l),r.manager.itemError(e),r.manager.itemEnd(e)},c=new Kr(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(l){try{r.parse(l,a,function(h){t(h),r.manager.itemEnd(e)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setDDSLoader(){throw new Error('THREE.GLTFLoader: "MSFT_texture_dds" no longer supported. Please update to "KHR_texture_basisu".')}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,a={},o={},c=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===em){try{a[dt.KHR_BINARY_GLTF]=new fd(e)}catch(u){s&&s(u);return}r=JSON.parse(a[dt.KHR_BINARY_GLTF].content)}else r=JSON.parse(c.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new yd(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](l);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,a[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],d=r.extensionsRequired||[];switch(u){case dt.KHR_MATERIALS_UNLIT:a[u]=new Ju;break;case dt.KHR_DRACO_MESH_COMPRESSION:a[u]=new pd(r,this.dracoLoader);break;case dt.KHR_TEXTURE_TRANSFORM:a[u]=new md;break;case dt.KHR_MESH_QUANTIZATION:a[u]=new gd;break;default:d.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}l.setExtensions(a),l.setPlugins(o),l.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function EM(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}var dt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Zu=class{constructor(e){this.parser=e,this.name=dt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,c=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],l,h=new Ae(16777215);c.color!==void 0&&h.setRGB(c.color[0],c.color[1],c.color[2],Wt);let u=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new Jr(h),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new Ti(h),l.distance=u;break;case"spot":l=new Kc(h),l.distance=u,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),l.decay=2,Cs(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=t.createUniqueName(c.name||"light_"+e),s=Promise.resolve(l),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(c){return n._getNodeRef(t.cache,o,c)})}},Ju=class{constructor(){this.name=dt.KHR_MATERIALS_UNLIT}getMaterialType(){return tn}extendParams(e,t,n){let s=[];e.color=new Ae(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],Wt),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,tt))}return Promise.all(s)}},Qu=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}},$u=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:wt}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];if(a.clearcoatFactor!==void 0&&(t.clearcoat=a.clearcoatFactor),a.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",a.clearcoatTexture)),a.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=a.clearcoatRoughnessFactor),a.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",a.clearcoatRoughnessTexture)),a.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",a.clearcoatNormalTexture)),a.clearcoatNormalTexture.scale!==void 0)){let o=a.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new de(o,o)}return Promise.all(r)}},ed=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:wt}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];return a.iridescenceFactor!==void 0&&(t.iridescence=a.iridescenceFactor),a.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",a.iridescenceTexture)),a.iridescenceIor!==void 0&&(t.iridescenceIOR=a.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),a.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=a.iridescenceThicknessMinimum),a.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=a.iridescenceThicknessMaximum),a.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",a.iridescenceThicknessTexture)),Promise.all(r)}},td=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:wt}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[];t.sheenColor=new Ae(0,0,0),t.sheenRoughness=0,t.sheen=1;let a=s.extensions[this.name];if(a.sheenColorFactor!==void 0){let o=a.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],Wt)}return a.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=a.sheenRoughnessFactor),a.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",a.sheenColorTexture,tt)),a.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",a.sheenRoughnessTexture)),Promise.all(r)}},nd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:wt}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];return a.transmissionFactor!==void 0&&(t.transmission=a.transmissionFactor),a.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",a.transmissionTexture)),Promise.all(r)}},id=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:wt}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];t.thickness=a.thicknessFactor!==void 0?a.thicknessFactor:0,a.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",a.thicknessTexture)),t.attenuationDistance=a.attenuationDistance||1/0;let o=a.attenuationColor||[1,1,1];return t.attenuationColor=new Ae().setRGB(o[0],o[1],o[2],Wt),Promise.all(r)}},sd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:wt}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}},rd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:wt}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];t.specularIntensity=a.specularFactor!==void 0?a.specularFactor:1,a.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",a.specularTexture));let o=a.specularColorFactor||[1,1,1];return t.specularColor=new Ae().setRGB(o[0],o[1],o[2],Wt),a.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",a.specularColorTexture,tt)),Promise.all(r)}},ad=class{constructor(e){this.parser=e,this.name=dt.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:wt}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];return t.bumpScale=a.bumpFactor!==void 0?a.bumpFactor:1,a.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",a.bumpTexture)),Promise.all(r)}},od=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:wt}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];return a.anisotropyStrength!==void 0&&(t.anisotropy=a.anisotropyStrength),a.anisotropyRotation!==void 0&&(t.anisotropyRotation=a.anisotropyRotation),a.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",a.anisotropyTexture)),Promise.all(r)}},cd=class{constructor(e){this.parser=e,this.name=dt.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},ld=class{constructor(e){this.parser=e,this.name=dt.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return this.detectSupport().then(function(l){if(l)return n.loadTextureImage(e,a.source,c);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},hd=class{constructor(e){this.parser=e,this.name=dt.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return this.detectSupport().then(function(l){if(l)return n.loadTextureImage(e,a.source,c);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},ud=class{constructor(e){this.name=dt.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let c=s.byteOffset||0,l=s.byteLength||0,h=s.count,u=s.byteStride,d=new Uint8Array(o,c,l);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,u,d,s.mode,s.filter).then(function(f){return f.buffer}):a.ready.then(function(){let f=new ArrayBuffer(h*u);return a.decodeGltfBuffer(new Uint8Array(f),h,u,d,s.mode,s.filter),f})})}else return null}},dd=class{constructor(e){this.name=dt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let l of s.primitives)if(l.mode!==oi.TRIANGLES&&l.mode!==oi.TRIANGLE_STRIP&&l.mode!==oi.TRIANGLE_FAN&&l.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],c={};for(let l in a)o.push(this.parser.getDependency("accessor",a[l]).then(h=>(c[l]=h,c[l])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(l=>{let h=l.pop(),u=h.isGroup?h.children:[h],d=l[0].count,f=[];for(let g of u){let v=new Re,m=new R,p=new Ft,x=new R(1,1,1),b=new En(g.geometry,g.material,d);for(let y=0;y<d;y++)c.TRANSLATION&&m.fromBufferAttribute(c.TRANSLATION,y),c.ROTATION&&p.fromBufferAttribute(c.ROTATION,y),c.SCALE&&x.fromBufferAttribute(c.SCALE,y),b.setMatrixAt(y,v.compose(m,p,x));for(let y in c)if(y==="_COLOR_0"){let S=c[y];b.instanceColor=new ir(S.array,S.itemSize,S.normalized)}else y!=="TRANSLATION"&&y!=="ROTATION"&&y!=="SCALE"&&g.geometry.setAttribute(y,c[y]);Xt.prototype.copy.call(b,g),this.parser.assignFinalMaterial(b),f.push(b)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},em="glTF",lo=12,Z0={JSON:1313821514,BIN:5130562},fd=class{constructor(e){this.name=dt.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,lo),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==em)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-lo,r=new DataView(e,lo),a=0;for(;a<s;){let o=r.getUint32(a,!0);a+=4;let c=r.getUint32(a,!0);if(a+=4,c===Z0.JSON){let l=new Uint8Array(e,lo+a,o);this.content=n.decode(l)}else if(c===Z0.BIN){let l=lo+a;this.body=e.slice(l,l+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},pd=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=dt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},c={},l={};for(let h in a){let u=xd[h]||h.toLowerCase();o[u]=a[h]}for(let h in e.attributes){let u=xd[h]||h.toLowerCase();if(a[h]!==void 0){let d=n.accessors[e.attributes[h]],f=ia[d.componentType];l[u]=f.name,c[u]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,d){s.decodeDracoFile(h,function(f){for(let g in f.attributes){let v=f.attributes[g],m=c[g];m!==void 0&&(v.normalized=m)}u(f)},o,l,Wt,d)})})}},md=class{constructor(){this.name=dt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},gd=class{constructor(){this.name=dt.KHR_MESH_QUANTIZATION}},bl=class extends Ms{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=o*2,l=o*3,h=s-t,u=(n-t)/h,d=u*u,f=d*u,g=e*l,v=g-l,m=-2*f+3*d,p=f-d,x=1-m,b=p-d+u;for(let y=0;y!==o;y++){let S=a[v+y+o],w=a[v+y+c]*h,E=a[g+y+o],L=a[g+y]*h;r[y]=x*S+b*w+m*E+p*L}return r}},TM=new Ft,bd=class extends bl{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return TM.fromArray(r).normalize().toArray(r),r}},oi={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},ia={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},J0={9728:Ct,9729:Lt,9984:fc,9985:ku,9986:Ta,9987:Ki},Q0={33071:On,33648:Da,10497:Kt},qu={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},xd={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Ps={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},AM={CUBICSPLINE:void 0,LINEAR:nr,STEP:Br},Yu={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function RM(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new Fe({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Bn})),i.DefaultMaterial}function cr(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Cs(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function PM(i,e,t){let n=!1,s=!1,r=!1;for(let l=0,h=e.length;l<h;l++){let u=e[l];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let a=[],o=[],c=[];for(let l=0,h=e.length;l<h;l++){let u=e[l];if(n){let d=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):i.attributes.position;a.push(d)}if(s){let d=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):i.attributes.normal;o.push(d)}if(r){let d=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):i.attributes.color;c.push(d)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(c)]).then(function(l){let h=l[0],u=l[1],d=l[2];return n&&(i.morphAttributes.position=h),s&&(i.morphAttributes.normal=u),r&&(i.morphAttributes.color=d),i.morphTargetsRelative=!0,i})}function CM(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function LM(i){let e,t=i.extensions&&i.extensions[dt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Ku(t.attributes):e=i.indices+":"+Ku(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+Ku(i.targets[n]);return e}function Ku(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function vd(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function IM(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":"image/png"}var DM=new Re,yd=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new EM,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=!1,r=-1;typeof navigator<"u"&&(n=/^((?!chrome|android).)*safari/i.test(navigator.userAgent)===!0,s=navigator.userAgent.indexOf("Firefox")>-1,r=s?navigator.userAgent.match(/Firefox\/([0-9]+)\./)[1]:-1),typeof createImageBitmap>"u"||n||s&&r<98?this.textureLoader=new Es(this.options.manager):this.textureLoader=new Zc(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Kr(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:n,userData:{}};return cr(r,o,s),Cs(o,s),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(o)})).then(function(){e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let a=t[s].joints;for(let o=0,c=a.length;o<c;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(a,o)=>{let c=this.associations.get(a);c!=null&&this.associations.set(o,c);for(let[l,h]of a.children.entries())r(h,o.children[l])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[dt.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,a){n.load(Ts.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let a=qu[s.type],o=ia[s.componentType],c=s.normalized===!0,l=new o(s.count*a);return Promise.resolve(new xt(l,a,c))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],c=qu[s.type],l=ia[s.componentType],h=l.BYTES_PER_ELEMENT,u=h*c,d=s.byteOffset||0,f=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,g=s.normalized===!0,v,m;if(f&&f!==u){let p=Math.floor(d/f),x="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+p+":"+s.count,b=t.cache.get(x);b||(v=new l(o,p*f,s.count*f/h),b=new Fa(v,f/h),t.cache.add(x,b)),m=new za(b,c,d%f/h,g)}else o===null?v=new l(s.count*c):v=new l(o,d,s.count*c),m=new xt(v,c,g);if(s.sparse!==void 0){let p=qu.SCALAR,x=ia[s.sparse.indices.componentType],b=s.sparse.indices.byteOffset||0,y=s.sparse.values.byteOffset||0,S=new x(a[1],b,s.sparse.count*p),w=new l(a[2],y,s.sparse.count*c);o!==null&&(m=new xt(m.array.slice(),m.itemSize,m.normalized));for(let E=0,L=S.length;E<L;E++){let _=S[E];if(m.setX(_,w[E*c]),c>=2&&m.setY(_,w[E*c+1]),c>=3&&m.setZ(_,w[E*c+2]),c>=4&&m.setW(_,w[E*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}}return m})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let c=n.manager.getHandler(a.uri);c!==null&&(o=c)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){let s=this,r=this.json,a=r.textures[e],o=r.images[t],c=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let d=(r.samplers||{})[a.sampler]||{};return h.magFilter=J0[d.magFilter]||Lt,h.minFilter=J0[d.minFilter]||Ki,h.wrapS=Q0[d.wrapS]||Kt,h.wrapT=Q0[d.wrapT]||Kt,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let a=s.images[e],o=self.URL||self.webkitURL,c=a.uri||"",l=!1;if(a.bufferView!==void 0)c=n.getDependency("bufferView",a.bufferView).then(function(u){l=!0;let d=new Blob([u],{type:a.mimeType});return c=o.createObjectURL(d),c});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(c).then(function(u){return new Promise(function(d,f){let g=d;t.isImageBitmapLoader===!0&&(g=function(v){let m=new ln(v);m.needsUpdate=!0,d(m)}),t.load(Ts.resolveURL(u,r.path),g,void 0,f)})}).then(function(u){return l===!0&&o.revokeObjectURL(c),u.userData.mimeType=a.mimeType||IM(a.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),u});return this.sourceCache[e]=h,h}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[dt.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[dt.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let c=r.associations.get(a);a=r.extensions[dt.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,c)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new sr,Hn.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(o,c)),n=c}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new Ha,Hn.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(o,c)),n=c}if(s||r||a){let o="ClonedMaterial:"+n.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let c=this.cache.get(o);c||(c=n.clone(),r&&(c.vertexColors=!0),a&&(c.flatShading=!0),s&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(o,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return Fe}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],a,o={},c=r.extensions||{},l=[];if(c[dt.KHR_MATERIALS_UNLIT]){let u=s[dt.KHR_MATERIALS_UNLIT];a=u.getMaterialType(),l.push(u.extendParams(o,r,t))}else{let u=r.pbrMetallicRoughness||{};if(o.color=new Ae(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let d=u.baseColorFactor;o.color.setRGB(d[0],d[1],d[2],Wt),o.opacity=d[3]}u.baseColorTexture!==void 0&&l.push(t.assignTexture(o,"map",u.baseColorTexture,tt)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(l.push(t.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),l.push(t.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),a=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=Tt);let h=r.alphaMode||Yu.OPAQUE;if(h===Yu.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===Yu.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==tn&&(l.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new de(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;o.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&a!==tn&&(l.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==tn){let u=r.emissiveFactor;o.emissive=new Ae().setRGB(u[0],u[1],u[2],Wt)}return r.emissiveTexture!==void 0&&a!==tn&&l.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,tt)),Promise.all(l).then(function(){let u=new a(o);return r.name&&(u.name=r.name),Cs(u,r),t.associations.set(u,{materials:e}),r.extensions&&cr(s,u,r),u})}createUniqueName(e){let t=Rt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(o){return n[dt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(c){return $0(c,o,t)})}let a=[];for(let o=0,c=e.length;o<c;o++){let l=e[o],h=LM(l),u=s[h];if(u)a.push(u.promise);else{let d;l.extensions&&l.extensions[dt.KHR_DRACO_MESH_COMPRESSION]?d=r(l):d=$0(new lt,l,t),s[h]={primitive:l,promise:d},a.push(d)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let c=0,l=a.length;c<l;c++){let h=a[c].material===void 0?RM(this.cache):this.getDependency("material",a[c].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(function(c){let l=c.slice(0,c.length-1),h=c[c.length-1],u=[];for(let f=0,g=h.length;f<g;f++){let v=h[f],m=a[f],p,x=l[f];if(m.mode===oi.TRIANGLES||m.mode===oi.TRIANGLE_STRIP||m.mode===oi.TRIANGLE_FAN||m.mode===void 0)p=r.isSkinnedMesh===!0?new Pc(v,x):new Te(v,x),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),m.mode===oi.TRIANGLE_STRIP?p.geometry=ju(p.geometry,tl):m.mode===oi.TRIANGLE_FAN&&(p.geometry=ju(p.geometry,$a));else if(m.mode===oi.LINES)p=new Lc(v,x);else if(m.mode===oi.LINE_STRIP)p=new Xr(v,x);else if(m.mode===oi.LINE_LOOP)p=new Ic(v,x);else if(m.mode===oi.POINTS)p=new jr(v,x);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(p.geometry.morphAttributes).length>0&&CM(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),Cs(p,r),m.extensions&&cr(s,p,m),t.assignFinalMaterial(p),u.push(p)}for(let f=0,g=u.length;f<g;f++)t.associations.set(u[f],{meshes:e,primitives:f});if(u.length===1)return r.extensions&&cr(s,u[0],r),u[0];let d=new je;r.extensions&&cr(s,d,r),t.associations.set(d,{meshes:e});for(let f=0,g=u.length;f<g;f++)d.add(u[f]);return d})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new en(As.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new _s(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Cs(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),a=s,o=[],c=[];for(let l=0,h=a.length;l<h;l++){let u=a[l];if(u){o.push(u);let d=new Re;r!==null&&d.fromArray(r.array,l*16),c.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new Cc(o,c)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],c=[],l=[],h=[];for(let u=0,d=s.channels.length;u<d;u++){let f=s.channels[u],g=s.samplers[f.sampler],v=f.target,m=v.node,p=s.parameters!==void 0?s.parameters[g.input]:g.input,x=s.parameters!==void 0?s.parameters[g.output]:g.output;v.node!==void 0&&(a.push(this.getDependency("node",m)),o.push(this.getDependency("accessor",p)),c.push(this.getDependency("accessor",x)),l.push(g),h.push(v))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(c),Promise.all(l),Promise.all(h)]).then(function(u){let d=u[0],f=u[1],g=u[2],v=u[3],m=u[4],p=[];for(let x=0,b=d.length;x<b;x++){let y=d[x],S=f[x],w=g[x],E=v[x],L=m[x];if(y===void 0)continue;y.updateMatrix&&y.updateMatrix();let _=n._createAnimationTracks(y,S,w,E,L);if(_)for(let M=0;M<_.length;M++)p.push(_[M])}return new jc(r,void 0,p)})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let a=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let c=0,l=s.weights.length;c<l;c++)o.morphTargetInfluences[c]=s.weights[c]}),a})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=s.children||[];for(let l=0,h=o.length;l<h;l++)a.push(n.getDependency("node",o[l]));let c=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),c]).then(function(l){let h=l[0],u=l[1],d=l[2];d!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(d,DM)});for(let f=0,g=u.length;f<g;f++)h.add(u[f]);return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],c=s._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});return c&&o.push(c),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(l){return s._getNodeRef(s.cameraCache,r.camera,l)})),s._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){o.push(l)}),this.nodeCache[e]=Promise.all(o).then(function(l){let h;if(r.isBone===!0?h=new Ba:l.length>1?h=new je:l.length===1?h=l[0]:h=new Xt,h!==l[0])for(let u=0,d=l.length;u<d;u++)h.add(l[u]);if(r.name&&(h.userData.name=r.name,h.name=a),Cs(h,r),r.extensions&&cr(n,h,r),r.matrix!==void 0){let u=new Re;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);return s.associations.has(h)||s.associations.set(h,{}),s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new je;n.name&&(r.name=s.createUniqueName(n.name)),Cs(r,n),n.extensions&&cr(t,r,n);let a=n.nodes||[],o=[];for(let c=0,l=a.length;c<l;c++)o.push(s.getDependency("node",a[c]));return Promise.all(o).then(function(c){for(let h=0,u=c.length;h<u;h++)r.add(c[h]);let l=h=>{let u=new Map;for(let[d,f]of s.associations)(d instanceof Hn||d instanceof ln)&&u.set(d,f);return h.traverse(d=>{let f=s.associations.get(d);f!=null&&u.set(d,f)}),u};return s.associations=l(r),r})}_createAnimationTracks(e,t,n,s,r){let a=[],o=e.name?e.name:e.uuid,c=[];Ps[r.path]===Ps.weights?e.traverse(function(d){d.morphTargetInfluences&&c.push(d.name?d.name:d.uuid)}):c.push(o);let l;switch(Ps[r.path]){case Ps.weights:l=Qi;break;case Ps.rotation:l=Si;break;case Ps.position:case Ps.scale:l=$i;break;default:switch(n.itemSize){case 1:l=Qi;break;case 2:case 3:default:l=$i;break}break}let h=s.interpolation!==void 0?AM[s.interpolation]:nr,u=this._getArrayFromAccessor(n);for(let d=0,f=c.length;d<f;d++){let g=new l(c[d]+"."+Ps[r.path],t.array,u,h);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),a.push(g)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=vd(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof Si?bd:bl;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function kM(i,e,t){let n=e.attributes,s=new Tn;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],c=o.min,l=o.max;if(c!==void 0&&l!==void 0){if(s.set(new R(c[0],c[1],c[2]),new R(l[0],l[1],l[2])),o.normalized){let h=vd(ia[o.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new R,c=new R;for(let l=0,h=r.length;l<h;l++){let u=r[l];if(u.POSITION!==void 0){let d=t.json.accessors[u.POSITION],f=d.min,g=d.max;if(f!==void 0&&g!==void 0){if(c.setX(Math.max(Math.abs(f[0]),Math.abs(g[0]))),c.setY(Math.max(Math.abs(f[1]),Math.abs(g[1]))),c.setZ(Math.max(Math.abs(f[2]),Math.abs(g[2]))),d.normalized){let v=vd(ia[d.componentType]);c.multiplyScalar(v)}o.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}i.boundingBox=s;let a=new qn;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=a}function $0(i,e,t){let n=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(c){i.setAttribute(o,c)})}for(let a in n){let o=xd[a]||a.toLowerCase();o in i.attributes||s.push(r(n[a],o))}if(e.indices!==void 0&&!i.index){let a=t.getDependency("accessor",e.indices).then(function(o){i.setIndex(o)});s.push(a)}return pt.workingColorSpace!==Wt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${pt.workingColorSpace}" not supported.`),Cs(i,e),kM(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?PM(i,e.targets,t):i})}var tm=function(){"use strict";var i="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuikqbeeedddillviebeoweuec:q;iekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbol79IV9Rbrq:P8Yqdbk;3sezu8Jjjjjbcj;eb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Radz1jjjbhwcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhDcbhqinaqae9pmeaDaeaq9RaqaDfae6Egkcsfgocl4cifcd4hxdndndndnaoc9WGgmTmbcbhPcehsawcjdfhzalhHinaraH9Rax6midnaraHaxfgl9RcK6mbczhoinawcj;cbfaogifgoc9WfhOdndndndndnaHaic9WfgAco4fRbbaAci4coG4ciGPlbedibkaO9cb83ibaOcwf9cb83ibxikaOalRblalRbbgAco4gCaCciSgCE86bbaocGfalclfaCfgORbbaAcl4ciGgCaCciSgCE86bbaocVfaOaCfgORbbaAcd4ciGgCaCciSgCE86bbaoc7faOaCfgORbbaAciGgAaAciSgAE86bbaoctfaOaAfgARbbalRbegOco4gCaCciSgCE86bbaoc91faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc4faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc93faAaCfgARbbaOciGgOaOciSgOE86bbaoc94faAaOfgARbbalRbdgOco4gCaCciSgCE86bbaoc95faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc96faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc97faAaCfgARbbaOciGgOaOciSgOE86bbaoc98faAaOfgORbbalRbiglco4gAaAciSgAE86bbaoc99faOaAfgORbbalcl4ciGgAaAciSgAE86bbaoc9:faOaAfgORbbalcd4ciGgAaAciSgAE86bbaocufaOaAfgoRbbalciGglalciSglE86bbaoalfhlxdkaOalRbwalRbbgAcl4gCaCcsSgCE86bbaocGfalcwfaCfgORbbaAcsGgAaAcsSgAE86bbaocVfaOaAfgORbbalRbegAcl4gCaCcsSgCE86bbaoc7faOaCfgORbbaAcsGgAaAcsSgAE86bbaoctfaOaAfgORbbalRbdgAcl4gCaCcsSgCE86bbaoc91faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc4faOaAfgORbbalRbigAcl4gCaCcsSgCE86bbaoc93faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc94faOaAfgORbbalRblgAcl4gCaCcsSgCE86bbaoc95faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc96faOaAfgORbbalRbvgAcl4gCaCcsSgCE86bbaoc97faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc98faOaAfgORbbalRbogAcl4gCaCcsSgCE86bbaoc99faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc9:faOaAfgORbbalRbrglcl4gAaAcsSgAE86bbaocufaOaAfgoRbbalcsGglalcsSglE86bbaoalfhlxekaOal8Pbb83bbaOcwfalcwf8Pbb83bbalczfhlkdnaiam9pmbaiczfhoaral9RcL0mekkaiam6mialTmidnakTmbawaPfRbbhOcbhoazhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkkazcefhzaPcefgPad6hsalhHaPad9hmexvkkcbhlasceGmdxikalaxad2fhCdnakTmbcbhHcehsawcjdfhminaral9Rax6mialTmdalaxfhlawaHfRbbhOcbhoamhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkamcefhmaHcefgHad6hsaHad9hmbkaChlxikcbhocehsinaral9Rax6mdalTmealaxfhlaocefgoad6hsadao9hmbkaChlxdkcbhlasceGTmekc9:hoxikabaqad2fawcjdfakad2z1jjjb8Aawawcjdfakcufad2fadz1jjjb8Aakaqfhqalmbkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;ebf8Kjjjjbaok;yzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecjez:jjjjb8AavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk;siliui99iue99dnaeTmbcbhiabhlindndnJ;Zl81Zalcof8UebgvciV:Y:vgoal8Ueb:YNgrJb;:FSNJbbbZJbbb:;arJbbbb9GEMgw:lJbbb9p9DTmbaw:OhDxekcjjjj94hDkalclf8Uebhqalcdf8UebhkabavcefciGaiVcetfaD87ebdndnaoak:YNgwJb;:FSNJbbbZJbbb:;awJbbbb9GEMgx:lJbbb9p9DTmbax:Ohkxekcjjjj94hkkabavcdfciGaiVcetfak87ebdndnaoaq:YNgoJb;:FSNJbbbZJbbb:;aoJbbbb9GEMgx:lJbbb9p9DTmbax:Ohqxekcjjjj94hqkabavcufciGaiVcetfaq87ebdndnJbbjZararN:tawawN:taoaoN:tgrJbbbbarJbbbb9GE:rJb;:FSNJbbbZMgr:lJbbb9p9DTmbar:Ohqxekcjjjj94hqkabavciGaiVcetfaq87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2geTmbinababydbgdcwtcw91:Yadce91cjjj;8ifcjjj98G::NUdbabclfhbaecufgembkkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaiczfhiaeczfheadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkkkebcjwklz9Kbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuikqbbebeedddilve9Weeeviebeoweuec:q;Aekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbwl79IV9RbDq;t9tqlbzik9:evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaec:q:yjjbfai86bbaecitc:q1jjbfab8Piw83ibaecefgecjd9hmbkk;h8JlHud97euo978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Rad;8qbbcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhwcbhDinaDae9pmeawaeaD9RaDawfae6Egqcsfgoc9WGgkci2hxakcethmaocl4cifcd4hPabaDad2fhscbhzdnincehHalhOcbhAdninaraO9RaP6miavcj;cbfaAak2fhCaOaPfhlcbhidnakc;ab6mbaral9Rc;Gb6mbcbhoinaCaofhidndndndndnaOaoco4fRbbgXciGPlbedibkaipxbbbbbbbbbbbbbbbbpklbxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklbalczfhlkdndndndndnaXcd4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklzxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklzalczfhlkdndndndndnaXcl4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklaxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklaalczfhlkdndndndndnaXco4Plbedibkaipxbbbbbbbbbbbbbbbbpkl8WxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalclfaYpQbfaXc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalcwfaYpQbfaXc:q:yjjbfRbbfhlxekaialpbbbpkl8Walczfhlkaoc;abfhiaocjefak0meaihoaral9Rc;Fb0mbkkdndnaiak9pmbaici4hoinaral9RcK6mdaCaifhXdndndndndnaOaico4fRbbaocoG4ciGPlbedibkaXpxbbbbbbbbbbbbbbbbpklbxikaXalpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaXalpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaXalpbbbpklbalczfhlkaocdfhoaiczfgiak6mbkkalTmbaAci6hHalhOaAcefgohAaoclSmdxekkcbhlaHceGmdkdnakTmbavcjdfazfhiavazfpbdbhYcbhXinaiavcj;cbfaXfgopblbgLcep9TaLpxeeeeeeeeeeeeeeeegQp9op9Hp9rgLaoakfpblbg8Acep9Ta8AaQp9op9Hp9rg8ApmbzeHdOiAlCvXoQrLgEaoamfpblbg3cep9Ta3aQp9op9Hp9rg3aoaxfpblbg5cep9Ta5aQp9op9Hp9rg5pmbzeHdOiAlCvXoQrLg8EpmbezHdiOAlvCXorQLgQaQpmbedibedibedibediaYp9UgYp9AdbbaiadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaEa8EpmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwKDYq8AkEx3m5P8Es8FgLa3a5pmwKDYq8AkEx3m5P8Es8Fg8ApmbezHdiOAlvCXorQLgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfhiaXczfgXak6mbkkazclfgzad6mbkasavcjdfaqad2;8qbbavavcjdfaqcufad2fad;8qbbaqaDfhDc9:hoalmexikkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;kbf8Kjjjjbaokwbz:bjjjbk;uzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecje;8kbavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:EPliuo97eue978Jjjjjbca9Rhidndnadcl9hmbdnaec98GglTmbcbhvabhdinadadpbbbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbadczfhdavclfgval6mbkkalae9pmeaiaeciGgvcdtgdVcbczad9R;8kbaiabalcdtfglad;8qbbdnavTmbaiaipblbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpklbkalaiad;8qbbskdnaec98GgxTmbcbhvabhdinadczfglalpbbbgopxbbbbbbFFbbbbbbFFgkp9oadpbbbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpkbbadaDakp9oawaopmbezHdiOAlvCXorQLp9qpkbbadcafhdavclfgvax6mbkkaxae9pmbaiaeciGgvcitgdfcbcaad9R;8kbaiabaxcitfglad;8qbbdnavTmbaiaipblzgopxbbbbbbFFbbbbbbFFgkp9oaipblbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpklzaiaDakp9oawaopmbezHdiOAlvCXorQLp9qpklbkalaiad;8qbbkk;4wllue97euv978Jjjjjbc8W9Rhidnaec98GglTmbcbhvabhoinaiaopbbbgraoczfgwpbbbgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklbaopxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblbpEb:T:j83ibaocwfarp5eaipblbpEe:T:j83ibawaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblbpEd:T:j83ibaocKfakp5eaipblbpEi:T:j83ibaocafhoavclfgval6mbkkdnalae9pmbaiaeciGgvcitgofcbcaao9R;8kbaiabalcitfgwao;8qbbdnavTmbaiaipblbgraipblzgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklaaipxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblapEb:T:j83ibaiarp5eaipblapEe:T:j83iwaiaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblapEd:T:j83izaiakp5eaipblapEi:T:j83iKkawaiao;8qbbkk:Pddiue978Jjjjjbc;ab9Rhidnadcd4ae2glc98GgvTmbcbhdabheinaeaepbbbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepkbbaeczfheadclfgdav6mbkkdnaval9pmbaialciGgdcdtgeVcbc;abae9R;8kbaiabavcdtfgvae;8qbbdnadTmbaiaipblbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepklbkavaiae;8qbbkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkkebcjwklz9Tbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var s=WebAssembly.validate(t)?e:i,r,a=WebAssembly.instantiate(o(s),{}).then(function(p){r=p.instance,r.exports.__wasm_call_ctors()});function o(p){for(var x=new Uint8Array(p.length),b=0;b<p.length;++b){var y=p.charCodeAt(b);x[b]=y>96?y-97:y>64?y-39:y+4}for(var S=0,b=0;b<p.length;++b)x[S++]=x[b]<60?n[x[b]]:(x[b]-60)*64+x[++b];return x.buffer.slice(0,S)}function c(p,x,b,y,S,w){var E=r.exports.sbrk,L=b+3&-4,_=E(L*y),M=E(S.length),O=new Uint8Array(r.exports.memory.buffer);O.set(S,M);var I=p(_,b,y,M,S.length);if(I==0&&w&&w(_,L,y),x.set(O.subarray(_,_+b*y)),E(_-E(0)),I!=0)throw new Error("Malformed buffer data: "+I)}var l={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp"},h={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},u=[],d=0;function f(p){var x={object:new Worker(p),pending:0,requests:{}};return x.object.onmessage=function(b){var y=b.data;x.pending-=y.count,x.requests[y.id][y.action](y.value),delete x.requests[y.id]},x}function g(p){for(var x="var instance; var ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(o(s))+"]), {}).then(function(result) { instance = result.instance; instance.exports.__wasm_call_ctors(); });self.onmessage = workerProcess;"+c.toString()+m.toString(),b=new Blob([x],{type:"text/javascript"}),y=URL.createObjectURL(b),S=0;S<p;++S)u[S]=f(y);URL.revokeObjectURL(y)}function v(p,x,b,y,S){for(var w=u[0],E=1;E<u.length;++E)u[E].pending<w.pending&&(w=u[E]);return new Promise(function(L,_){var M=new Uint8Array(b),O=d++;w.pending+=p,w.requests[O]={resolve:L,reject:_},w.object.postMessage({id:O,count:p,size:x,source:M,mode:y,filter:S},[M.buffer])})}function m(p){a.then(function(){var x=p.data;try{var b=new Uint8Array(x.count*x.size);c(r.exports[x.mode],b,x.count,x.size,x.source,r.exports[x.filter]),self.postMessage({id:x.id,count:x.count,action:"resolve",value:b},[b.buffer])}catch(y){self.postMessage({id:x.id,count:x.count,action:"reject",value:y})}})}return{ready:a,supported:!0,useWorkers:function(p){g(p)},decodeVertexBuffer:function(p,x,b,y,S){c(r.exports.meshopt_decodeVertexBuffer,p,x,b,y,r.exports[l[S]])},decodeIndexBuffer:function(p,x,b,y){c(r.exports.meshopt_decodeIndexBuffer,p,x,b,y)},decodeIndexSequence:function(p,x,b,y){c(r.exports.meshopt_decodeIndexSequence,p,x,b,y)},decodeGltfBuffer:function(p,x,b,y,S,w){c(r.exports[h[S]],p,x,b,y,r.exports[l[w]])},decodeGltfBufferAsync:function(p,x,b,y,S){return u.length>0?v(p,x,b,h[y],l[S]):a.then(function(){var w=new Uint8Array(p*x);return c(r.exports[h[y]],w,p,x,b,r.exports[l[S]]),w})}}}();var Ls="world/assets/",NM=new Es,nm=new gl().setMeshoptDecoder(tm),im=8;function sm(i){im=i}var _d={},vl=new Map;function Md(i,e){let t=i+(e?"#s":"");if(!_d[t]){let n=NM.load(Ls+"tex/"+i,()=>(vl.get(n)||[]).forEach(s=>{s.needsUpdate=!0}));n.wrapS=n.wrapT=Kt,n.anisotropy=im,e&&(n.colorSpace=tt),_d[t]=n}return _d[t]}function ho(i,e){let t=i.clone();return t.repeat.set(e[0],e[1]),i.image&&(t.needsUpdate=!0),vl.has(i)||vl.set(i,[]),vl.get(i).push(t),t}function rn(i,{size:e=4,repeat:t=null,color:n=16777215,rough:s=1,metal:r=0,normalScale:a=1,side:o=Bn,env:c=1}={}){let l=t||[1/e,1/e],h=Md(i+"_arm.webp"),u=new Fe({map:ho(Md(i+"_diff.webp",!0),l),normalMap:ho(Md(i+"_nor.webp"),l),aoMap:ho(h,l),roughnessMap:ho(h,l),metalnessMap:r?ho(h,l):null,color:n,roughness:s,metalness:r,side:o,envMapIntensity:c});return u.normalScale.set(a,a),u}var ne={};function OM(){let i=document.createElement("canvas");i.width=256,i.height=512;let e=i.getContext("2d");e.fillStyle="#efe6d2",e.fillRect(0,0,256,512),e.fillStyle="#5a4634";for(let n=0;n<=4;n++)e.fillRect(n*64-3,0,6,512);for(let n=0;n<=8;n++)e.fillRect(0,n*64-3,256,6);e.fillRect(0,0,256,14),e.fillRect(0,498,256,14),e.fillRect(0,0,14,512),e.fillRect(242,0,14,512);let t=new Dt(i);return t.colorSpace=tt,t.anisotropy=8,t}function rm(){return Object.assign(ne,{stone:rn("japanese_stone_wall",{size:4.6,normalScale:1.5}),roof:rn("grey_roof_tiles",{size:2.4,color:7172214,normalScale:1.3}),thatch:rn("thatch_roof_angled",{size:2.5,color:11901552}),hinoki:rn("hinoki_planks",{size:2.2}),cedar:rn("japanese_cedar_planks",{size:2.4,color:9069640}),darkwood:rn("dark_wooden_planks",{size:2,color:7033926}),charred:rn("dark_wooden_planks",{size:2,color:2762018}),tatami:rn("tatami_mat",{size:1.8}),marble:rn("marble_01",{size:3,color:3815997,rough:.35,env:1.4}),whiteMarble:rn("marble_01",{size:3,color:15328474,rough:.3,env:1.2}),granite:rn("granite_tile",{size:2.5,color:12170411}),grass:rn("leafy_grass",{size:4.5,color:9411700}),gravel:rn("gravel_floor",{size:2.5,color:11053735}),rock:rn("rock_face",{size:9,color:10130572,normalScale:1.6}),sand:rn("coast_sand_01",{size:5}),paving:rn("herringbone_pavement",{size:3,color:12432808}),plaster:rn("plastered_wall",{size:3,color:15261904}),bamboo:rn("bamboo_wall",{size:2}),post:new Fe({color:2826523,roughness:.75}),bronze:new Fe({color:9202239,roughness:.35,metalness:1}),blackMetal:new Fe({color:1447706,roughness:.4,metalness:.8}),glass:new wt({color:2767424,roughness:.03,metalness:.1,transparent:!0,opacity:.32,envMapIntensity:.9,depthWrite:!1,side:Tt}),shoji:new Fe({map:OM(),color:13221542,roughness:.95,emissive:16767392,emissiveIntensity:0}),warmGlow:new Fe({color:16769712,emissive:16762746,emissiveIntensity:0}),soffit:rn("hinoki_planks",{size:1.6,color:10122582,side:cn}),pool:new wt({color:2060154,roughness:.05,metalness:0,transparent:!0,opacity:.88,envMapIntensity:1.8,clearcoat:1}),poolTile:new Fe({color:998212,roughness:.6}),koi:new wt({color:1912618,roughness:.05,transparent:!0,opacity:.92,envMapIntensity:1.5,clearcoat:1}),paper:new Fe({color:15916208,roughness:.9,emissive:16751176,emissiveIntensity:0,side:Tt}),screenGlow:new Fe({color:727072,emissive:3843784,emissiveIntensity:.9,roughness:.3})}),ne.grass.onBeforeCompile=i=>{i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWP;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vWP;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`).replace("#include <map_fragment>",`#include <map_fragment>
float pn = vn(vWP.xz*0.035)*0.6 + vn(vWP.xz*0.11)*0.4;
diffuseColor.rgb *= mix(vec3(0.62,0.7,0.5), vec3(1.15,1.08,0.92), pn);`)},ne}var Sd={};window.__pk=(i,e)=>{let t=Sd[i];if(!t)return;let n=atob(e),s=new Uint8Array(n.length);for(let r=0;r<n.length;r++)s[r]=n.charCodeAt(r);delete Sd[i],t.ok(s.buffer)};function Ed(i){return new Promise((e,t)=>{Sd[i]={ok:e};let n=document.createElement("script");n.src=i+".js",n.onerror=()=>t(new Error("load "+i)),n.onload=()=>n.remove(),document.head.appendChild(n)})}var yl=!!window.__PACKED;function UM(i){return yl?Ed(i).then(e=>new Promise((t,n)=>nm.parse(e,i.replace(/[^/]*$/,""),t,n))):nm.loadAsync(i)}var wd={};function _l(i){return wd[i]||(wd[i]=UM(Ls+"models/"+i+".glb").then(e=>(e.scene.traverse(t=>{t.isMesh&&(t.castShadow=!0,t.receiveShadow=!0,t.material&&(t.material.envMapIntensity=1))}),e)).catch(e=>(console.warn("\u6A21\u578B\u8F09\u5165\u5931\u6557",i,e),null))),wd[i]}var am=[],uo=[];function zt(i,e,{pos:t=[0,0,0],height:n=null,width:s=null,rotY:r=0,shadow:a=!0}={}){return am.push({parent:i,name:e,pos:t,height:n,width:s,rotY:r,shadow:a}),_l(e),Promise.resolve(null)}async function om(i){let e={};am.splice(0).forEach(a=>(e[a.name]=e[a.name]||[]).push(a));let t=new Re,n=new Re,s=new Re,r=new Re;await Promise.all(Object.entries(e).map(async([a,o])=>{let c=await _l(a);if(!c)return;let l=c.scene;l.updateMatrixWorld(!0);let h=new Tn().setFromObject(l),u=h.getSize(new R),d=h.getCenter(new R),f=new Re().makeTranslation(-d.x,-h.min.y,-d.z),g=o.map(x=>{let b=x.height?x.height/u.y:x.width?x.width/Math.max(u.x,u.z):1;return x.parent.updateMatrixWorld(!0),t.makeTranslation(x.pos[0],x.pos[1],x.pos[2]),n.makeRotationY(x.rotY),s.makeScale(b,b,b),x.big=Math.max(u.x,u.y,u.z)*b>1.6,r.copy(x.parent.matrixWorld).multiply(t).multiply(n).multiply(s).multiply(f).clone()}),v=new Tn(new R(-u.x/2,0,-u.z/2),new R(u.x/2,u.y,u.z/2)),m=o.map((x,b)=>{let y=new Re().copy(g[b]).multiply(new Re().copy(f).invert()),S={name:a,box:v.clone().applyMatrix4(y),ims:[],i:b};return uo.push(S),S}),p=o.some(x=>x.big)&&o.every(x=>x.shadow);l.traverse(x=>{if(!x.isMesh)return;let b=x.geometry;b.morphAttributes&&Object.keys(b.morphAttributes).length&&(b=b.clone(),b.morphAttributes={});let y=new En(b,x.material,o.length);g.forEach((S,w)=>y.setMatrixAt(w,r.multiplyMatrices(S,x.matrixWorld))),y.castShadow=p,y.receiveShadow=!0,y.name=a,y.instanceMatrix.needsUpdate=!0,y.computeBoundingSphere(),m.forEach(S=>S.ims.push(y)),i.add(y)})}))}var FM=/chandelier|industrial_lamp|picture_frame|mirror|wall_clock|television_02|ceiling|projector|wooden_lantern|street_lamp|boulder|outdoor_table/i;function cm(i){let e=new es,t=new R(0,-1,0),n=new Re,s=new Re,r=new Set,a=0;return uo.slice().sort((o,c)=>o.box.min.y-c.box.min.y).forEach(o=>{if(FM.test(o.name))return;let c=o.box.getCenter(new R);e.set(new R(c.x,o.box.min.y+.35,c.z),t),e.far=14;let l=e.intersectObjects(i.children,!0).find(u=>u.object.name!==o.name&&u.object.visible&&!(u.object.material&&(u.object.material.transparent||u.object.material.isShaderMaterial))&&!u.object.userData.noSettle);if(!l)return;let h=l.point.y-o.box.min.y;Math.abs(h)<.005||h<-12||(s.makeTranslation(0,h,0),o.ims.forEach(u=>{u.getMatrixAt(o.i,n),u.setMatrixAt(o.i,n.premultiply(s)),u.instanceMatrix.needsUpdate=!0,u.computeBoundingSphere(),r.add(u)}),o.box.translate(new R(0,h,0)),a++)}),a}function B(i,e,t,n,s=0,r=0,a=0,o=null){let c=new nn(i,e,t);Td(c);let l=new Te(c,n);return l.position.set(s,r,a),l.castShadow=l.receiveShadow=!0,o&&o.add(l),l}function Td(i){let e=i.attributes.position,t=i.attributes.normal,n=i.attributes.uv;for(let s=0;s<e.count;s++){let r=Math.abs(t.getX(s)),a=Math.abs(t.getY(s)),o=Math.abs(t.getZ(s));a>=r&&a>=o?n.setXY(s,e.getX(s),e.getZ(s)):r>=o?n.setXY(s,e.getZ(s),e.getY(s)):n.setXY(s,e.getX(s),e.getY(s))}return n.needsUpdate=!0,i}function Ad({w:i,d:e,overhang:t=2.2,h:n=null,eaveY:s=0,mat:r=ne.roof,ridgeMat:a=ne.post,sag:o=.16,lift:c=.9,seg:l=18}){let h=i/2,u=e/2,d=h+t,f=u+t;n=n??Math.min(h,u)*.85;let g=Math.max(h-u,.4),v=[[[-d,f],[d,f],[-g,0],[g,0]],[[d,-f],[-d,-f],[g,0],[-g,0]],[[d,f],[d,-f],[g,0],[g,0]],[[-d,-f],[-d,f],[-g,0],[-g,0]]],m=[],p=[],x=[],b=0;v.forEach(([_,M,O,I])=>{let V=Math.hypot(M[0]-_[0],M[1]-_[1]),C=Math.hypot(n,Math.hypot((_[0]+M[0])/2-(O[0]+I[0])/2,(_[1]+M[1])/2-(O[1]+I[1])/2));for(let U=0;U<=l;U++)for(let H=0;H<=l;H++){let Y=H/l,$=U/l,K=_[0]+(M[0]-_[0])*Y,J=_[1]+(M[1]-_[1])*Y,he=O[0]+(I[0]-O[0])*Y,fe=O[1]+(I[1]-O[1])*Y,Z=K+(he-K)*$,ue=J+(fe-J)*$,be=Math.pow(Math.abs(2*Y-1),6),ke=s+n*$-n*o*Math.sin(Math.PI*$)+c*be*Math.pow(1-$,2);m.push(Z,ke,ue),p.push(Y*V,$*C)}for(let U=0;U<l;U++)for(let H=0;H<l;H++){let Y=b+U*(l+1)+H;x.push(Y,Y+1,Y+l+1,Y+1,Y+l+2,Y+l+1)}b+=(l+1)*(l+1)});let y=new lt;y.setAttribute("position",new Ke(m,3)),y.setAttribute("uv",new Ke(p,2)),y.setIndex(x),y.computeVertexNormals();let S=new je,w=new Te(y,r);w.castShadow=!0,w.receiveShadow=!0;let E=new Te(y,ne.soffit);E.position.y=-.22,E.receiveShadow=!0;let L=B(2*g+.6,.55,.7,a,0,s+n+.1,0,S);return[-1,1].forEach(_=>B(.5,1.1,.9,a,_*(g+.35),s+n+.35,0,S)),L.castShadow=!0,S.add(w,E),S}function xl(i,e){let t=Math.sin(i*12.9898+e*78.233)*43758.5453;return t-Math.floor(t)}function Rd(i,e){let t=Math.floor(i),n=Math.floor(e),s=i-t,r=e-n,a=s*s*(3-2*s),o=r*r*(3-2*r),c=xl(t,n),l=xl(t+1,n),h=xl(t,n+1),u=xl(t+1,n+1);return c+(l-c)*a+(h-c)*o+(c-l-h+u)*a*o}function Is(i,e,t=4){let n=0,s=.5,r=1;for(let a=0;a<t;a++)n+=s*Rd(i*r,e*r),r*=2,s*=.5;return n}var zM=Ls+"sfx/",lm={study:["calm-morning","golden-whisper","chopin-nocturne"],living:["jazz-cafe-morning","chillhop-jazz-coffee-shop","sundowners","bossa-nova-summer"],pilot:["rue-de-printemps","bossa-nova-summer","calm-morning"],forge:["lo-fi-chillhop","are-you-still-in-bed","golden-whisper"],audit:["piano-nocturne-lofi","autumn-autumn.mp3","golden-whisper"],atelier:["evening-all-piano-music","clair-de-lune-music-box","snowmallow"],drift:["morning-garden","morning-spring-spring","winter-morning","warm-summer-evening","summer-night"],contract:["autumn-piano-music","chopin-nocturne","holy-night"],tea:["morning-garden","clair-de-lune-music-box","spring"],gym:["lo-fi-chillhop","chillhop-jazz-coffee-shop","sundowners"],pool:["bossa-nova-summer","sundowners","warm-summer-evening"],guest:["piano-nocturne-lofi","summer-night","clair-de-lune-music-box"]},BM=i=>i>=3&&i<=5?"spring":i>=6&&i<=8?"summer":i>=9&&i<=11?"autumn":"winter",HM=i=>i<5?"night":i<11?"morning":i<17?"afternoon":i<22?"evening":"night",fo=(window.OFFICE_PLAYLIST||[]).map(i=>{let e=i.f||i,[t,n]=e.split("-");return{f:e,slot:t,season:n,g:i.g||.6}}),lr=(i,e)=>i+Math.random()*(e-i),Pd=i=>i[Math.floor(Math.random()*i.length)],Ml=class{constructor(){this.ctx=null,this.buf={},this.started=!1,this.music={},this.cur=null,this.ch="",this.played={},this.curBy={}}async start(){if(this.started)return;this.started=!0;let e=window.AudioContext||window.webkitAudioContext;if(!e)return;let t=this.ctx=new e;this.master=t.createGain(),this.master.gain.value=.9,this.lp=t.createBiquadFilter(),this.lp.type="lowpass",this.lp.frequency.value=18e3,this.amb=t.createGain(),this.amb.connect(this.lp),this.lp.connect(this.master),this.master.connect(t.destination);let n=["wave1","wave2","wave3","wave4","gull1","gull2","gull3","gull4","wind","birds","crickets"];await Promise.all(n.map(s=>this.load(s))),this.loops={};for(let s of["wind","birds","crickets"]){if(!this.buf[s])continue;let r=t.createBufferSource(),a=t.createGain();r.buffer=this.buf[s],r.loop=!0,a.gain.value=0,r.connect(a),a.connect(this.amb),r.start(0,Math.random()*this.buf[s].duration),this.loops[s]=a}this.waveT=.2,this.gullT=lr(4,10),document.addEventListener("visibilitychange",()=>{document.hidden?t.suspend():t.resume()})}async load(e){try{let t=await fetch(zM+e+".mp3");this.buf[e]=await this.ctx.decodeAudioData(await t.arrayBuffer())}catch{}}one(e,t,n=0,s=1){let r=this.buf[e];if(!r)return;let a=this.ctx,o=a.createBufferSource(),c=a.createGain(),l=a.createStereoPanner?a.createStereoPanner():null;o.buffer=r,o.playbackRate.value=s,c.gain.value=t,l?(l.pan.value=n,o.connect(c),c.connect(l),l.connect(this.amb)):(o.connect(c),c.connect(this.amb)),o.start()}update(e,t,n,s,r){if(!this.ctx||!this.loops)return;let a=this.ctx.currentTime,o=!!r,c=Math.max(0,t.y),l=Math.hypot(t.x,t.z),h=Math.min(1,Math.max(.25,(l-60)/160+(c<40?.25:0))),u=Math.min(.55,.12+c/500)*(o?.35:1),d=s==="day"?1:s==="dusk"?.45:0,f=s==="night"?1:s==="dusk"?.25:0,g=(v,m)=>v&&v.gain.setTargetAtTime(m,a,.8);g(this.loops.wind,u),g(this.loops.birds,.35*d*(o?.4:1)*(c<120?1:.5)),g(this.loops.crickets,.3*f*(o?.5:1)),this.lp.frequency.setTargetAtTime(o?1400:18e3,a,.4),this.amb.gain.setTargetAtTime(o?.6:1,a,.4),this.waveT-=e,this.waveT<=0&&(this.waveT=lr(1.4,3.6),this.one(Pd(["wave1","wave2","wave3","wave4"]),.55*h,lr(-.8,.8),lr(.85,1.05))),this.gullT-=e,this.gullT<=0&&(this.gullT=lr(9,26),s!=="night"&&!o&&this.one(Pd(["gull1","gull2","gull3","gull4"]),.28,lr(-.9,.9),lr(.92,1.08))),this.musicFrame(n,r)}pool(e,t){let n=BM(+t.date.slice(5,7));if(lm[e]){let r=fo.filter(o=>lm[e].some(c=>o.f.includes(c))),a=r.filter(o=>o.season==="all"||o.season===n);return a.length>=2?a:r}let s=fo.filter(r=>r.slot===e&&(r.season==="all"||r.season===n));return s.length?s:fo.filter(r=>r.slot===e)}next(e,t){let n=this.pool(e,t);if(!n.length)return null;let s=this.played[e]||[],r=n.filter(o=>!s.includes(o.f)),a=Pd(r.length?r:n).f;return s.push(a),s.length>=n.length&&(s=[a]),this.played[e]=s,this.curBy[e]=a,a}player(e){if(!this.music[e]){let t=new Audio("audio/source/"+encodeURIComponent(e));t.preload="auto",t.volume=0,t.g=(fo.find(n=>n.f===e)||{}).g||.6,t.addEventListener("ended",()=>{t.currentTime=0,t.done=!0}),this.music[e]=t}return this.music[e]}musicFrame(e,t){if(!fo.length)return;let n=t?t.id:HM(e.h);(n!==this.ch||!this.cur)&&(this.ch=n,this.cur=this.curBy[n]||this.next(n,e));let s=this.cur&&this.player(this.cur);s&&(s.done||s.duration&&s.duration-s.currentTime<3)&&(s.done=!1,this.cur=this.next(this.ch,e));let r=document.hidden;for(let[a,o]of Object.entries(this.music)){let c=!r&&a===this.cur?.55*o.g:0;o.volume=Math.max(0,Math.min(1,o.volume+Math.sign(c-o.volume)*Math.min(Math.abs(c-o.volume),.01))),c>0&&o.paused&&o.play().catch(()=>{}),c===0&&o.volume===0&&!o.paused&&o.pause()}}};var wl=class extends Te{constructor(e,t={}){super(e),this.isWater=!0;let n=this,s=t.textureWidth!==void 0?t.textureWidth:512,r=t.textureHeight!==void 0?t.textureHeight:512,a=t.clipBias!==void 0?t.clipBias:0,o=t.alpha!==void 0?t.alpha:1,c=t.time!==void 0?t.time:0,l=t.waterNormals!==void 0?t.waterNormals:null,h=t.sunDirection!==void 0?t.sunDirection:new R(.70707,.70707,0),u=new Ae(t.sunColor!==void 0?t.sunColor:16777215),d=new Ae(t.waterColor!==void 0?t.waterColor:8355711),f=t.eye!==void 0?t.eye:new R(0,0,0),g=t.distortionScale!==void 0?t.distortionScale:20,v=t.side!==void 0?t.side:Bn,m=t.fog!==void 0?t.fog:!1,p=new Nn,x=new R,b=new R,y=new R,S=new Re,w=new R(0,0,-1),E=new bt,L=new R,_=new R,M=new bt,O=new Re,I=new en,V=new It(s,r),C={name:"MirrorShader",uniforms:sn.merge([Ee.fog,Ee.lights,{normalSampler:{value:null},mirrorSampler:{value:null},alpha:{value:1},time:{value:0},size:{value:1},distortionScale:{value:20},textureMatrix:{value:new Re},sunColor:{value:new Ae(8355711)},sunDirection:{value:new R(.70707,.70707,0)},eye:{value:new R},waterColor:{value:new Ae(5592405)}}]),vertexShader:`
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
				}`},U=new vt({name:C.name,uniforms:sn.clone(C.uniforms),vertexShader:C.vertexShader,fragmentShader:C.fragmentShader,lights:!0,side:v,fog:m});U.uniforms.mirrorSampler.value=V.texture,U.uniforms.textureMatrix.value=O,U.uniforms.alpha.value=o,U.uniforms.time.value=c,U.uniforms.normalSampler.value=l,U.uniforms.sunColor.value=u,U.uniforms.waterColor.value=d,U.uniforms.sunDirection.value=h,U.uniforms.distortionScale.value=g,U.uniforms.eye.value=f,n.material=U,n.onBeforeRender=function(H,Y,$){if(b.setFromMatrixPosition(n.matrixWorld),y.setFromMatrixPosition($.matrixWorld),S.extractRotation(n.matrixWorld),x.set(0,0,1),x.applyMatrix4(S),L.subVectors(b,y),L.dot(x)>0)return;L.reflect(x).negate(),L.add(b),S.extractRotation($.matrixWorld),w.set(0,0,-1),w.applyMatrix4(S),w.add(y),_.subVectors(b,w),_.reflect(x).negate(),_.add(b),I.position.copy(L),I.up.set(0,1,0),I.up.applyMatrix4(S),I.up.reflect(x),I.lookAt(_),I.far=$.far,I.updateMatrixWorld(),I.projectionMatrix.copy($.projectionMatrix),O.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),O.multiply(I.projectionMatrix),O.multiply(I.matrixWorldInverse),p.setFromNormalAndCoplanarPoint(x,b),p.applyMatrix4(I.matrixWorldInverse),E.set(p.normal.x,p.normal.y,p.normal.z,p.constant);let K=I.projectionMatrix;M.x=(Math.sign(E.x)+K.elements[8])/K.elements[0],M.y=(Math.sign(E.y)+K.elements[9])/K.elements[5],M.z=-1,M.w=(1+K.elements[10])/K.elements[14],E.multiplyScalar(2/E.dot(M)),K.elements[2]=E.x,K.elements[6]=E.y,K.elements[10]=E.z+1-a,K.elements[14]=E.w,f.setFromMatrixPosition($.matrixWorld);let J=H.getRenderTarget(),he=H.xr.enabled,fe=H.shadowMap.autoUpdate;n.visible=!1,H.xr.enabled=!1,H.shadowMap.autoUpdate=!1,H.setRenderTarget(V),H.state.buffers.depth.setMask(!0),H.autoClear===!1&&H.clear(),H.render(Y,I),n.visible=!0,H.xr.enabled=he,H.shadowMap.autoUpdate=fe,H.setRenderTarget(J);let Z=$.viewport;Z!==void 0&&H.state.viewport(Z)}}};var ze={sea:0,l1:6,l2:14,l3:21},Ai=[[-178,86],[-60,92],[60,84],[168,72],[180,10],[172,-104],[80,-124],[-60,-126],[-166,-114],[-186,-10]],hr=[[-150,62],[-75,70],[40,58],[150,54],[160,-20],[150,-100],[-140,-102],[-160,-20]],ts=[[-140,-14],[150,-16],[150,-102],[-140,-102]];function vn(i,e,t){let n=!1;for(let s=0,r=t.length-1;s<t.length;r=s++){let[a,o]=t[s],[c,l]=t[r];o>e!=l>e&&i<(c-a)*(e-o)/(l-o)+a&&(n=!n)}return n}function Id(i,e){return vn(i,e,ts)?ze.l3:vn(i,e,hr)?ze.l2:vn(i,e,Ai)?ze.l1:ze.sea}function Cd(i,e,t){let n=new Ji(i.map(([a,o])=>new de(a,-o))),s=new Yr(n,4);s.rotateX(-Math.PI/2);let r=new Te(s,t);return r.position.y=e,r.receiveShadow=!0,r}function Ld(i,e,t,n,{batter:s=.32,curve:r=.5,rows:a=6,rough:o=0}={}){let c=i.reduce((y,S)=>y+S[0],0)/i.length,l=i.reduce((y,S)=>y+S[1],0)/i.length,h=[],u=[],d=[],f=0,g=0,v=i.length,m=[];for(let y=0;y<v;y++){let S=i[y],w=i[(y+1)%v],E=w[0]-S[0],L=w[1]-S[1],_=Math.hypot(E,L),M=L/_,O=-E/_;(S[0]+E/2-c)*M+(S[1]+L/2-l)*O<0&&(M=-M,O=-O),m.push([M,O])}let p=i.map((y,S)=>{let w=m[(S-1+v)%v],E=m[S],L=w[0]+E[0],_=w[1]+E[1],M=Math.hypot(L,_)||1;L/=M,_/=M;let O=1/Math.max(.35,L*E[0]+_*E[1]);return[L*O,_*O]});for(let y=0;y<v;y++){let S=i[y],w=i[(y+1)%v],E=w[0]-S[0],L=w[1]-S[1],_=Math.hypot(E,L),M=Math.max(2,Math.ceil(_/3));for(let O=0;O<=a;O++)for(let I=0;I<=M;I++){let V=O/a,C=I/M,[U,H]=I===0?p[y]:I===M?p[(y+1)%v]:m[y],Y=e-(e-t)*V,$=e-Y,K=s*$*(1-r)+s*(e-t)*r*V*V,J=S[0]+E*C+U*K,he=S[1]+L*C+H*K,fe=Y;if(o){let Z=Is((g+_*C)*.15,Y*.2)-.5;J+=U*Z*o,he+=H*Z*o,fe+=(Rd(J*.3,he*.3)-.5)*o*.4*V}h.push(J,fe,he),u.push(g+_*C,Y)}for(let O=0;O<a;O++)for(let I=0;I<M;I++){let V=f+O*(M+1)+I;d.push(V,V+M+1,V+1,V+1,V+M+1,V+M+2)}f+=(a+1)*(M+1),g+=_}let x=new lt;x.setAttribute("position",new Ke(h,3)),x.setAttribute("uv",new Ke(u,2)),x.setIndex(d),x.computeVertexNormals();let b=new Te(x,n);return b.castShadow=!0,b.receiveShadow=!0,b.material=n.clone(),b.material.side=Tt,b}function GM(){let e=document.createElement("canvas");e.width=e.height=512;let t=e.getContext("2d"),n=t.createImageData(512,512);for(let r=0;r<512;r++)for(let a=0;a<512;a++){let o=a/512*6,c=r/512*6,l=Is(o,c,5);l=Math.max(0,(l-.38)*2.4);let h=(r*512+a)*4;n.data[h]=n.data[h+1]=n.data[h+2]=255,n.data[h+3]=Math.min(255,l*255)}t.putImageData(n,0,0);let s=new Dt(e);return s.wrapS=s.wrapT=Kt,s.colorSpace=tt,s}function hm(i,e){let t=new je;i.add(t);let n=new Es().load(Ls+"tex/waternormals.jpg",f=>{f.wrapS=f.wrapT=Kt}),s=new wl(new yt(6e3,6e3),{textureWidth:e.waterRes||1024,textureHeight:e.waterRes||1024,waterNormals:n,sunDirection:e.sunDir.clone(),sunColor:16777215,waterColor:862771,distortionScale:2.2,fog:!0});s.rotation.x=-Math.PI/2,s.position.y=-.4,t.add(s),t.add(Ld(Ai,ze.l1,-6,ne.rock,{batter:.9,curve:.3,rows:8,rough:4})),t.add(Cd(Ai,ze.l1,ne.grass)),t.add(Ld(hr,ze.l2,ze.l1,ne.stone,{batter:.28,curve:.6,rows:6})),t.add(Cd(hr,ze.l2,ne.grass)),t.add(Ld(ts,ze.l3,ze.l2,ne.stone,{batter:.26,curve:.6,rows:6})),t.add(Cd(ts,ze.l3,ne.gravel)),B(290,.9,.5,ne.granite,5,ze.l3+.45,-14.2,t);let r=[],a=(f,g,v,m,p,x,b=6,y=ne.paving)=>{let S=Math.hypot(m-f,p-g),w=new nn(b,.3,S);Td(w);let E=new Te(w,y);E.position.set((f+m)/2,(v+x)/2+.15,(g+p)/2),E.rotation.y=Math.atan2(m-f,p-g),E.rotation.x=-Math.atan2(x-v,S),E.receiveShadow=!0,t.add(E),r.push([f,g,m,p])};a(-150,112,.6,-150,86,ze.l1,6,ne.hinoki),a(-150,86,ze.l1,-95,82,ze.l1),a(-95,82,ze.l1,-70,72,ze.l2-.2),a(-70,72,ze.l2,-62,50,ze.l2),a(-62,50,ze.l2,-10,40,ze.l2),a(-10,40,ze.l2,30,40,ze.l2),B(48,.3,22,ne.paving,0,ze.l2+.15,22,t);let o=new Te(new nn(26,.2,9),ne.koi);o.position.set(0,ze.l2+.25,27),t.add(o);for(let f=0;f<14;f++)B(16,.5,.9,ne.granite,0,ze.l2+.25+f*.5,-1-f*.9,t);B(16,7,13,ne.stone,0,ze.l2+3.5-.5,-6.5,t).visible=!1;for(let[f,g,v,m]of[[-95,30,34,18],[-100,-40,24,30],[75,-40,34,22],[-120,10,18,22]]){let p=B(v,.12,m,ne.gravel,f,ze.l2+.06,g,t);p.castShadow=!1,B(v+.6,.3,.4,ne.granite,f,ze.l2+.15,g-m/2,t),B(v+.6,.3,.4,ne.granite,f,ze.l2+.15,g+m/2,t),B(.4,.3,m,ne.granite,f-v/2,ze.l2+.15,g,t),B(.4,.3,m,ne.granite,f+v/2,ze.l2+.15,g,t)}B(10,1,40,ne.hinoki,-150,.6,132,t);for(let f=0;f<9;f++)[-4.5,4.5].forEach(g=>B(.5,4,.5,ne.post,-150+g,-1,114+f*5,t));let c=new Te(new bn(14,14.5,1.2,48),ne.granite);c.position.set(-160,ze.l1+.6,66),c.receiveShadow=!0,t.add(c);let l=new Te(new Mt(9,.25,6,64),ne.warmGlow);l.rotation.x=Math.PI/2,l.position.set(-160,ze.l1+1.25,66),t.add(l);let h=GM(),u=[];[[1.2,0,.3]].forEach(([f,g,v],m)=>{let p=new Gc(700+m*40,3200,200,16),x=h.clone();x.repeat.set(10+m*3,10+m*3),x.needsUpdate=!0;let b=new Te(p,new tn({map:x,alphaMap:x,transparent:!0,opacity:v,depthWrite:!1,color:15921128,fog:!0}));b.rotation.x=-Math.PI/2,b.rotation.z=g,b.position.y=f,b.renderOrder=2,t.add(b),u.push(b)});let d=new je;return d.visible=!1,t.add(d),[[-900,-1200,160],[500,-1500,230],[1300,-700,140],[-1500,-300,120],[1600,400,90],[-700,1300,110],[200,-2200,300]].forEach(([f,g,v],m)=>{let p=new xn(v*1.4,v,40,12,!0),x=p.attributes.position;for(let y=0;y<x.count;y++){let S=x.getY(y),w=Is(x.getX(y)*.01+m,x.getZ(y)*.01,4);x.setX(y,x.getX(y)*(.75+w*.5)),x.setZ(y,x.getZ(y)*(.75+w*.5)),x.setY(y,S+w*v*.25)}p.computeVertexNormals();let b=new Te(p,ne.rock);b.position.set(f,v/2-10,g),d.add(b)}),{group:t,water:s,clouds:u,road:r}}async function Ds(i,e,t,{height:n=10,jitter:s=.25,shadow:r=!0,variant:a=null}={}){let o=await _l(e);if(!o||!t.length)return;let c=o.scene;if(a!==null){let g=[];c.traverse(p=>{if(p.isMesh){let x=p;for(;x.parent&&x.parent!==o.scene;)x=x.parent;g.includes(x)||g.push(x)}});let v=g[a%g.length];c=new je;let m=v.clone(!0);m.position.set(0,0,0),c.add(m)}c.updateMatrixWorld(!0);let l=new Tn().setFromObject(c),h=l.getSize(new R),u=n/h.y,d=l.getCenter(new R),f=new Re().makeTranslation(-d.x,-l.min.y,-d.z);c.traverse(g=>{if(!g.isMesh)return;let v=new En(g.geometry,g.material,t.length);v.castShadow=r,v.receiveShadow=!0;let m=new Re().multiplyMatrices(f,g.matrixWorld),p=new Re,x=new Ft,b=new R;t.forEach(([y,S,w,E=1,L=Math.random()*6.28],_)=>{let M=u*E*(1+(Math.random()-.5)*s);x.setFromAxisAngle(new R(0,1,0),L),b.setScalar(M),p.compose(new R(y,S,w),x,b).multiply(m),v.setMatrixAt(_,p)}),v.instanceMatrix.needsUpdate=!0,v.computeBoundingSphere(),g.material&&/leaves|twig|leaf/i.test(g.material.name)&&(g.material.side=Tt,g.material.transparent=!1,g.material.depthWrite=!0,g.material.alphaTest=.45),i.add(v)})}function sa(i,e,t,n=1,s=6){let r=[],a=0,o=n,c=()=>(o=o*16807%2147483647,(o-1)/2147483646);for(;r.length<i&&a++<i*60;){let l=e[0]+c()*(e[2]-e[0]),h=e[1]+c()*(e[3]-e[1]);t(l,h)||r.some(u=>Math.hypot(u[0]-l,u[2]-h)<s)||r.push([l,Id(l,h),h,.75+c()*.5,c()*6.28])}return r}var El=()=>window.TRADING_ROOM||null,Nd="#ff5a5f",Od="#2fc98a",VM="#0b1016",um="rgba(160,190,210,.14)",ra="#d9e4ec",ks="#7f93a3",Tl="#e2bf72",hn='"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif',aa=(i,e=2)=>i==null?"\u2014":Number(i).toLocaleString("en-US",{minimumFractionDigits:e,maximumFractionDigits:e}),po=i=>(i>0?"+":"")+aa(i),Ud=i=>i>0?Nd:i<0?Od:ks;function Al(i,e,t,n,s){i.fillStyle=VM,i.fillRect(0,0,e,t),i.fillStyle="#121a22",i.fillRect(0,0,e,44),i.fillStyle=Tl,i.font=`bold 22px ${hn}`,i.textBaseline="middle",i.fillText(n,16,23),s&&(i.fillStyle=ks,i.font=`15px ${hn}`,i.textAlign="right",i.fillText(s,e-14,23),i.textAlign="left")}function Rl(i,e,t){i.fillStyle="rgba(226,191,114,.12)",i.fillRect(0,t-26,e,26),i.fillStyle=Tl,i.font=`13px ${hn}`,i.textBaseline="middle",i.fillText("\u7814\u7A76\u6574\u7406\u30FB\u4E0D\u69CB\u6210\u8CB7\u8CE3\u5EFA\u8B70\u30FB\u8CC7\u6599\uFF1A\u8B49\u4EA4\u6240\u6536\u76E4\u884C\u60C5",12,t-13)}function WM(i,e,t){let n=El();if(Al(i,e,t,"\u52A0\u6B0A\u6307\u6578\u30FB\u65E5 K",n?n.date+" \u6536\u76E4":""),!n)return Pl(i,e,t);let s=n.taiex,r=n.taiexHist||[];i.font=`bold 40px ${hn}`,i.fillStyle=Ud(s.change),i.fillText(aa(s.close),16,80);let a=i.measureText(aa(s.close)).width;i.font=`22px ${hn}`,i.fillText(`${po(s.change)}\uFF08${po(s.pct)}%\uFF09`,16+a+14,82);let o=110,c=t-120,l=16,h=e-70,u=Math.min(...r.map(x=>x.l)),d=Math.max(...r.map(x=>x.h)),f=x=>c-(x-u)/(d-u)*(c-o);i.strokeStyle=um,i.lineWidth=1,i.fillStyle=ks,i.font=`13px ${hn}`;for(let x=0;x<=4;x++){let b=u+(d-u)*x/4,y=f(b);i.beginPath(),i.moveTo(l,y),i.lineTo(h,y),i.stroke(),i.fillText(aa(b,0),h+6,y)}let g=(h-l)/r.length;r.forEach((x,b)=>{let y=l+g*(b+.5),S=x.c>=x.o?Nd:Od;i.strokeStyle=i.fillStyle=S,i.beginPath(),i.moveTo(y,f(x.h)),i.lineTo(y,f(x.l)),i.stroke();let w=f(Math.max(x.o,x.c)),E=f(Math.min(x.o,x.c));i.fillRect(y-g*.35,w,g*.7,Math.max(1.5,E-w))}),[["ma5","#f4d35e"],["ma20","#b48cff"],["ma60","#5ec8f4"]].forEach(([x,b])=>{i.strokeStyle=b,i.lineWidth=2,i.beginPath();let y=!1;r.forEach((S,w)=>{if(S[x]==null)return;let E=l+g*(w+.5);y?i.lineTo(E,f(S[x])):i.moveTo(E,f(S[x])),y=!0}),i.stroke()});let v=Math.max(...r.map(x=>x.v)),m=t-34,p=c+12;r.forEach((x,b)=>{i.fillStyle=x.c>=x.o?"rgba(255,90,95,.55)":"rgba(47,201,138,.55)";let y=x.v/v*(m-p);i.fillRect(l+g*b+g*.15,m-y,g*.7,y)}),i.font=`13px ${hn}`,[["MA5","#f4d35e"],["MA20","#b48cff"],["MA60","#5ec8f4"]].forEach(([x,b],y)=>{i.fillStyle=b,i.fillText(x,h-170+y*60,o-8)}),Rl(i,e,t)}function XM(i,e,t){let n=El();if(Al(i,e,t,"\u985E\u80A1\u6F32\u8DCC\u71B1\u529B\u5716",n?n.date:""),!n)return Pl(i,e,t);let s=(n.sectors||[]).slice().sort((l,h)=>h.pct-l.pct),r=6,a=Math.ceil(s.length/r),o=(e-20)/r,c=(t-44-36)/a;s.forEach((l,h)=>{let u=10+h%r*o,d=50+Math.floor(h/r)*c,f=Math.min(1,Math.abs(l.pct)/6);i.fillStyle=l.pct>=0?`rgba(229,72,77,${.15+f*.75})`:`rgba(31,157,107,${.15+f*.75})`,i.fillRect(u+2,d+2,o-4,c-4),i.fillStyle="#fff",i.font=`bold 15px ${hn}`,i.fillText(l.name,u+8,d+c*.38),i.font=`14px ${hn}`,i.fillText(po(l.pct)+"%",u+8,d+c*.72)}),Rl(i,e,t)}function jM(i,e,t){let n=El();if(Al(i,e,t,"\u5E02\u5834\u5BEC\u5EA6\u30FB\u4E09\u5927\u6CD5\u4EBA",n?n.date:""),!n)return Pl(i,e,t);let s=n.breadth,r=s.up+s.down+s.flat,a=70;i.font=`17px ${hn}`,i.fillStyle=ra,i.fillText(`\u4E0A\u6F32 ${s.up}\u3000\u4E0B\u8DCC ${s.down}\u3000\u5E73\u76E4 ${s.flat}`,16,a),i.fillStyle=Nd,i.fillRect(16,a+18,(e-32)*s.up/r,22),i.fillStyle=ks,i.fillRect(16+(e-32)*s.up/r,a+18,(e-32)*s.flat/r,22),i.fillStyle=Od,i.fillRect(16+(e-32)*(s.up+s.flat)/r,a+18,(e-32)*s.down/r,22),i.fillStyle=ra,i.fillText(`\u6F32\u505C ${s.limitUp}\u3000\u8DCC\u505C ${s.limitDown}\u3000\u6210\u4EA4 ${aa(n.turnover.total/1e8,0)} \u5104`,16,a+66);let o=n.inst,c=[["\u5916\u8CC7",o.foreign],["\u6295\u4FE1",o.trust],["\u81EA\u71DF\u5546",o.dealer],["\u5408\u8A08",o.total]],l=Math.max(...c.map(h=>Math.abs(h[1])));c.forEach(([h,u],d)=>{let f=a+110+d*40,g=e/2+40,v=u/l*(e/2-80);i.fillStyle=ra,i.fillText(h,16,f+12),i.fillStyle=Ud(u),i.fillRect(Math.min(g,g+v),f,Math.abs(v),22),i.fillStyle=ra,i.fillText(po(u)+" \u5104",100,f+12)}),i.strokeStyle=um,i.beginPath(),i.moveTo(e/2+40,a+100),i.lineTo(e/2+40,a+270),i.stroke(),qM(i,n.summary||"",16,a+300,e-32,22,`15px ${hn}`,ks,5),Rl(i,e,t)}function Sl(i){return(e,t,n)=>{let s=El(),r={cards:"\u7814\u7A76\u5019\u9078\uFF08\u975E\u5EFA\u8B70\uFF09",risks:"\u98A8\u96AA\u540D\u55AE",gainers:"\u6210\u4EA4\u524D\u6BB5\u6F32\u5E45",news:"\u91CD\u5927\u8A0A\u606F"}[i];if(Al(e,t,n,r,s?s.date:""),!s)return Pl(e,t,n);let a=i==="gainers"?s.movers&&s.movers.gainers||[]:i==="news"?s.news||[]:s[i]||[];e.font=`16px ${hn}`,a.slice(0,Math.floor((n-90)/34)).forEach((o,c)=>{let l=66+c*34;if(e.fillStyle=c%2?"rgba(255,255,255,.03)":"transparent",e.fillRect(8,l-16,t-16,32),i==="news"){e.fillStyle=Tl,e.fillText(`${o.code} ${o.name}`,14,l),e.fillStyle=ra,e.fillText(String(o.title).slice(0,Math.floor((t-150)/16)),140,l);return}e.fillStyle=ks,e.fillText(o.code,14,l),e.fillStyle=ra,e.fillText(o.name,78,l),e.fillStyle=Ud(o.pct),e.textAlign="right",e.fillText(aa(o.close),t*.62,l),e.fillText(po(o.pct)+"%",t*.8,l),e.textAlign="left",e.fillStyle=ks,e.font=`13px ${hn}`,e.fillText((o.tags||[]).slice(0,2).join("\u30FB"),t*.82,l),e.font=`16px ${hn}`}),Rl(e,t,n)}}function Pl(i,e,t){i.fillStyle=ks,i.font=`18px ${hn}`,i.fillText("\u7B49\u5F85\u4ECA\u65E5\u6536\u76E4\u8CC7\u6599",16,t/2)}function qM(i,e,t,n,s,r,a,o,c=99){i.font=a,i.fillStyle=o;let l="",h=0;for(let u of e)if(i.measureText(l+u).width>s){if(i.fillText(l,t,n+h*r),l=u,++h>=c)return}else l+=u;i.fillText(l,t,n+h*r)}function YM(i){return(e,t,n)=>{e.fillStyle="#0d1117",e.fillRect(0,0,t,n),e.fillStyle="#161b22",e.fillRect(0,0,t,30),e.fillRect(0,30,120,n),["src"," world","  main.js","  people.js"," tools"," tests"].forEach((o,c)=>{e.fillStyle=c===2?"#e6edf3":"#7d8590",e.font="13px monospace",e.fillText(o,10,52+c*20)});let s=i*997,r=()=>(s=s*16807%2147483647)/2147483647,a=["#ff7b72","#79c0ff","#d2a8ff","#a5d6ff","#7ee787","#e6edf3","#ffa657"];for(let o=0;o<Math.floor((n-40)/18);o++){let c=160+Math.floor(r()*4)*18;e.fillStyle="#6e7681",e.font="12px monospace",e.fillText(String(o+1),128,48+o*18);let l=1+Math.floor(r()*5);for(let h=0;h<l;h++){let u=20+r()*110;if(e.fillStyle=a[Math.floor(r()*a.length)],e.fillRect(c,40+o*18,u,8),c+=u+8,c>t-20)break}}}}function KM(i){return(e,t,n)=>{e.fillStyle="#1e1e1e",e.fillRect(0,0,t,n),e.fillStyle="#2c2c2c",e.fillRect(0,0,t,32),e.fillRect(0,32,54,n),e.fillRect(t-150,32,150,n);let s=e.createLinearGradient(80,60,t-180,n-40);s.addColorStop(0,i%2?"#2b6b8a":"#7a3b5c"),s.addColorStop(1,"#f1d9a0"),e.fillStyle="#f6f0e4",e.fillRect(80,56,t-250,n-90),e.fillStyle=s,e.beginPath(),e.arc(80+(t-250)*.45,56+(n-90)*.5,(n-90)*.32,0,7),e.fill(),e.fillStyle="#1d1a24",e.font=`bold 28px ${hn}`,e.fillText(i%2?"\u842C\u9328\u884C":"\u6F02\u57DF",100,100),["#7b5bc4","#e2bf72","#2fc98a","#ff5a5f","#5ec8f4","#1d1a24"].forEach((r,a)=>{e.fillStyle=r,e.fillRect(t-138+a%3*42,50+Math.floor(a/3)*42,36,36)})}}function ZM(){return(i,e,t)=>{i.fillStyle="#f4f1ea",i.fillRect(0,0,e,t),i.fillStyle="#d8d2c4",i.fillRect(e/2-1,0,2,t);for(let n=0;n<Math.floor(t/22);n++){let s=10+n*22,r=n%7;r===2&&(i.fillStyle="rgba(229,72,77,.18)",i.fillRect(0,s-4,e/2,20)),(r===2||r===5)&&(i.fillStyle="rgba(47,201,138,.2)",i.fillRect(e/2,s-4,e/2,20)),i.fillStyle="#8a8496",i.fillRect(16,s+2,40+n*37%160,8),i.fillRect(e/2+16,s+2,40+n*53%170,8)}i.fillStyle="#d0505a",i.font=`bold 20px ${hn}`,i.fillText("\u9A57\u5716 \u2713 3\u3000\u2717 1",e-170,t-18)}}function JM(){return(i,e,t)=>{i.fillStyle="#ece6da",i.fillRect(0,0,e,t),i.fillStyle="#fffdf8",i.fillRect(e*.18,14,e*.64,t-28),i.fillStyle="#1d1a24",i.font=`bold 20px ${hn}`,i.fillText("\u9328\u5951\u30FB\u7B2C 7 \u689D",e*.22,46);for(let n=0;n<12;n++)i.fillStyle=n===4?"rgba(226,191,114,.6)":"#b9b2a4",i.fillRect(e*.22,66+n*18,e*(.4+n*13%17/80),7);i.strokeStyle="#c4302b",i.lineWidth=3,i.beginPath(),i.arc(e*.7,t-54,26,0,7),i.stroke(),i.fillStyle="#c4302b",i.font=`bold 16px ${hn}`,i.fillText("\u9328",e*.7-8,t-48)}}function QM(){return(i,e,t)=>{i.fillStyle="#10161d",i.fillRect(0,0,e,t);let n=["\u5F85\u8FA6","\u9032\u884C\u4E2D","\u5BE9\u67E5","\u5B8C\u6210"],s=(e-20)/4;n.forEach((r,a)=>{i.fillStyle="#1a232d",i.fillRect(10+a*s+4,10,s-8,t-20),i.fillStyle=Tl,i.font=`bold 18px ${hn}`,i.fillText(r,22+a*s,36);for(let o=0;o<4-a%2;o++)i.fillStyle=["#2b6b8a","#7b5bc4","#b8893e","#2f8f6a"][(a+o)%4],i.fillRect(18+a*s,52+o*58,s-24,48),i.fillStyle="rgba(255,255,255,.75)",i.fillRect(26+a*s,64+o*58,(s-50)*(.5+(a+o)%3/6),8)})}}var kt={taiex:WM,sectors:XM,breadth:jM,cards:Sl("cards"),risks:Sl("risks"),gainers:Sl("gainers"),news:Sl("news"),code:YM,design:KM,audit:ZM(),contract:JM(),kanban:QM()},Ns=[],Dd={};function $M(i,e,t=1024,n=640){if(Dd[i])return Dd[i];let s=document.createElement("canvas");s.width=t,s.height=n;let r=s.getContext("2d");r.textBaseline="middle",e(r,t,n);let a=new Dt(s);return a.colorSpace=tt,a.anisotropy=8,Dd[i]=a}var kd={};function ns(i,e,t,n){if(kd[i])return kd[i];let s=$M(i,e,t,n);return kd[i]=new Fe({map:s,emissiveMap:s,emissive:16777215,emissiveIntensity:.85,roughness:.25,metalness:0})}var ve={};function _n(){if(ve.ok)return;ve.ok=1;let i=(e,t=.8,n=0)=>new Fe({color:e,roughness:t,metalness:n});Object.assign(ve,{duvet:i(15854818,1),sheet:i(15130578,1),throwA:i(3029845,.95),throwB:i(7027502,.95),throwC:i(4016693,.95),boucle:i(14274753,1),velvet:i(2828858,.75),headboard:i(6969415,.9),rubber:i(1579291,.95),rubberGrey:i(2763824,.9),steel:i(10133670,.3,1),chrome:i(14212578,.12,1),matte:i(1908515,.5,.6),plate:i(1118740,.7,.3),plateRed:i(9051938,.6,.2),cushion:i(2500652,.7),travertine:i(13483942,.75),oakFloor:i(9071178,.6),towel:i(16052714,1),padBlue:i(3100527,.9),lacquer:i(1381139,.25,.1),mesh:i(657930,.6)})}var yn=(i,e,t,n,s=0)=>{let r=new je;return r.position.set(e,t,n),r.rotation.y=s,i.add(r),r};function Pt(i,e,t,n,s,r,a,o,{rx:c=0,rz:l=0,seg:h=20}={}){let u=new Te(new bn(i,e,t,h),n);return u.position.set(s,r,a),u.rotation.set(c,0,l),u.castShadow=!0,u.receiveShadow=!0,o.add(u),u}function Un(i,e,t,n,s,r,a,o,c=.5){let l=new nn(i,e,t,6,3,6),h=l.attributes.position,u=new R;for(let f=0;f<h.count;f++){u.fromBufferAttribute(h,f);let g=u.x/(i/2),v=u.y/(e/2),m=u.z/(t/2),p=1-c*.35*Math.max(0,Math.abs(g)*Math.abs(m))**2;u.x*=1-c*.06*v*v,u.z*=1-c*.06*v*v,u.y*=p*(1-c*.25*(g*g*m*m)),h.setXYZ(f,u.x,u.y,u.z)}l.computeVertexNormals();let d=new Te(l,n);return d.position.set(s,r,a),d.castShadow=d.receiveShadow=!0,o.add(d),d}function Cl(i,e,t,n,s=0,{w:r=2,l:a=2.15,throwMat:o=null}={}){_n();let c=yn(i,e,t,n,s),l=o||ve.throwA;B(r-.3,.16,a-.3,ve.lacquer,0,.08,0,c),B(r+.1,.18,a+.05,We.walnut,0,.25,0,c),B(r+1.6,1.25,.08,We.walnut,0,.62+.4,-a/2-.08,c);let h=Math.round((r+.3)/.22);for(let u=0;u<h;u++)Un(.2,.95,.12,ve.headboard,-((r+.3)/2)+.11+u*((r+.3)/h),1,-a/2-0,c,.6);Un(r,.26,a-.08,ve.sheet,0,.47,.02,c,.4),Un(r+.08,.1,a*.68,ve.duvet,0,.62,a*.15,c,.9),Un(r+.12,.05,.55,l,0,.69,a/2-.42,c,.9);for(let u of[-1,1])Un(r*.42,.18,.5,ve.duvet,u*r*.23,.72,-a/2+.36,c,1),Un(r*.36,.15,.4,l,u*r*.21,.8,-a/2+.6,c,1);B(r*.7,.08,.42,We.walnut,0,.42,a/2+.4,c),Un(r*.68,.1,.4,ve.boucle,0,.5,a/2+.4,c,.8);for(let u of[-1,1])B(.05,.4,.38,ne.bronze,u*r*.33,.2,a/2+.4,c);return c}function Ll(i,e,t,n,s=0){_n();let r=yn(i,e,t,n,s);B(.6,.42,.45,We.walnut,0,.36,0,r),B(.5,.012,.02,ne.bronze,0,.42,.23,r),B(.06,.15,.06,ne.bronze,0,.64,0,r),Pt(.06,.08,.06,ve.travertine,0,.6,0,r);let a=Pt(.17,.2,.22,ne.paper,0,.82,0,r,{seg:24});return Mn.glow.push(a),r}function dm(i,e,t,n,s=0,{w:r=2.4,h:a=2.6,d:o=.62}={}){_n();let c=yn(i,e,t,n,s),l=Math.max(2,Math.round(r/.6));B(r,a,o,We.walnut,0,a/2,0,c);for(let h=1;h<l;h++)B(.012,a-.1,.01,ve.lacquer,-r/2+h*r/l,a/2,o/2+.002,c);for(let h=0;h<l;h++)B(.025,.7,.03,ne.bronze,-r/2+(h+(h%2?.12:.88))*r/l,a*.52,o/2+.02,c);return B(r+.04,.06,o+.04,ve.lacquer,0,.03,0,c),c}function Il(i,e,t,n,s=0,{w:r=3.4,d:a=1.5}={}){_n();let o=yn(i,e,t,n,s);B(r,.09,a,ve.travertine,0,.4,0,o),B(r+.03,.02,a+.03,ne.bronze,0,.35,0,o);for(let c of[-1,1])B(.7,.34,a-.3,ve.travertine,c*(r/2-.55),.17,0,o);return B(r-1.8,.03,a-.4,We.walnut,0,.12,0,o),B(.5,.06,.36,We.green,-.7,.475,.1,o),B(.46,.05,.33,We.leather,-.7,.53,.1,o),B(.7,.025,.4,ne.bronze,.6,.457,-.1,o),o}function fm(i,e,t,n,s=0,{w:r=4}={}){_n();let a=yn(i,e,t,n,s);B(r+1.2,1.4,.5,ne.marble,0,.7,0,a),B(r,.42,.06,ve.mesh,0,.62,.23,a);let o=new Te(new yt(r-.2,.32),ns("fire",(l,h,u)=>{let d=l.createLinearGradient(0,u,0,0);d.addColorStop(0,"#fff2c0"),d.addColorStop(.3,"#ffb347"),d.addColorStop(.7,"#d2541f"),d.addColorStop(1,"rgba(40,10,0,0)"),l.fillStyle="#100604",l.fillRect(0,0,h,u);for(let f=0;f<70;f++){let g=f/70*h,v=u*(.45+.5*Math.abs(Math.sin(f*1.7)*Math.cos(f*.6)));l.fillStyle=d,l.beginPath(),l.moveTo(g-12,u),l.quadraticCurveTo(g,u-v*1.2,g+12,u),l.fill()}},1024,96));o.position.set(0,.6,.27),o.userData.screen=1,a.add(o);let c=0;return Ns.push(l=>{c+=l;let h=o.material.map;h&&(h.offset.x=Math.sin(c*2.3)*.01,o.scale.y=1+Math.sin(c*7.1)*.06+Math.sin(c*13)*.03)}),B(r+1.3,.06,.6,ne.bronze,0,1.43,.02,a),a}var ew=(i,e,t)=>{i.fillStyle="#05070a",i.fillRect(0,0,e,t),i.fillStyle="#e2bf72",i.font="bold 30px sans-serif",i.fillText("\u842C\u9328\u9AD4\u80FD\u5BA4",20,44),i.fillStyle="#7fd3c4",i.font="22px sans-serif",i.fillText(`\u5FC3\u7387 128 bpm\u3000\u914D\u901F 5'40"\u3000\u8DDD\u96E2 3.2 km`,20,90),i.strokeStyle="#ff5a5f",i.lineWidth=4,i.beginPath();for(let n=0;n<e-40;n+=4)i.lineTo(20+n,150+Math.sin(n*.08)*18+(n%60<6?-30:0));i.stroke()};function Dl(i,e,t,n,s=0,r="tm"){_n();let a=yn(i,e,t,n,s);B(.86,.2,2,ve.matte,0,.14,0,a),B(.56,.02,1.78,ve.rubber,0,.255,.04,a);for(let l of[-1,1]){B(.13,.05,1.9,ve.rubberGrey,l*.36,.26,.02,a);let h=B(.07,1.2,.1,ve.matte,l*.36,.78,-.82,a);h.rotation.x=.18,B(.04,.04,.55,ve.chrome,l*.36,1.08,-.55,a)}B(.8,.07,.1,ve.matte,0,1.36,-.93,a);let o=yn(a,0,1.38,-.9,0);o.rotation.x=-.5,B(.62,.38,.05,ve.matte,0,.2,0,o);let c=new Te(new yt(.54,.3),ns("gym-tm",ew,512,280));return c.position.set(0,.2,.027),c.userData.screen=1,o.add(c),a}function kl(i,e,t,n,s=0){_n();let r=yn(i,e,t,n,s);B(.5,.06,.08,ve.matte,0,.03,.45,r),B(.5,.06,.08,ve.matte,0,.03,-.45,r);let a=B(.08,.95,.08,ve.matte,0,.48,.18,r);a.rotation.x=-.25;let o=B(.08,1,.08,ve.matte,0,.52,-.25,r);return o.rotation.x=.3,Pt(.24,.24,.05,ve.chrome,0,.38,-.42,r,{rz:Math.PI/2,seg:28}),Pt(.26,.26,.03,ve.plateRed,0,.38,-.42,r,{rz:Math.PI/2,seg:28}),Un(.16,.06,.26,ve.cushion,0,1,.3,r,1),B(.45,.04,.04,ve.chrome,0,1.08,-.42,r),B(.04,.04,.24,ve.chrome,-.2,1.1,-.52,r),B(.04,.04,.24,ve.chrome,.2,1.1,-.52,r),B(.16,.1,.03,ve.matte,0,1.15,-.38,r),r}function Nl(i,e,t,n,s=0){_n();let r=yn(i,e,t,n,s);B(.12,.08,2.3,ve.chrome,0,.32,.25,r);for(let a of[1.35,-.75])B(.5,.05,.08,ve.matte,0,.03,a,r);B(.06,.3,.06,ve.matte,0,.17,1.35,r),Pt(.28,.28,.2,ve.matte,0,.42,-.9,r,{rz:Math.PI/2,seg:28}),Un(.3,.06,.32,ve.cushion,0,.4,.6,r,1);for(let a of[-1,1]){let o=B(.14,.02,.28,ve.rubber,a*.12,.42,-.45,r);o.rotation.x=-.9}return B(.4,.03,.03,ve.rubber,0,.52,-.55,r),r}function Ol(i,e,t,n,s=0){_n();let r=yn(i,e,t,n,s);B(2.6,.05,2.6,We.oak,0,.025,0,r);for(let l of[-1,1])B(.8,.052,2.6,ve.rubber,l*.9,.027,0,r);let a=2.3;for(let l of[-.62,.62])for(let h of[-.55,.55]){B(.075,a,.075,ve.matte,l,a/2,h,r);for(let u=0;u<18;u++)B(.02,.025,.08,ve.steel,l+(l>0?-.04:.04),.4+u*.1,h,r)}for(let l of[-.55,.55])B(1.32,.075,.075,ve.matte,0,a,l,r);for(let l of[-.62,.62])B(.075,.075,1.18,ve.matte,l,a,0,r),B(.075,.075,1.18,ve.matte,l,.05,0,r),B(.06,.05,.75,ve.steel,l,.62,0,r);B(1,.04,.04,ve.chrome,0,a-.2,-.55,r);let o=1.42,c=.55;Pt(.014,.014,2.2,ve.chrome,0,o,c,r,{rz:Math.PI/2});for(let l of[-1,1])Pt(.025,.025,.4,ve.chrome,l*.9,o,c,r,{rz:Math.PI/2}),Pt(.225,.225,.05,ve.plateRed,l*.77,o,c,r,{rz:Math.PI/2,seg:32}),Pt(.225,.225,.05,ve.plate,l*.83,o,c,r,{rz:Math.PI/2,seg:32}),Pt(.17,.17,.035,ve.plate,l*.875,o,c,r,{rz:Math.PI/2,seg:28});for(let l of[-1,1]){B(.08,.5,.08,ve.matte,l*1.1,.3,-1,r),B(.5,.05,.3,ve.matte,l*1.1,.05,-1,r);for(let h=0;h<4;h++)Pt(.12+h*.03,.12+h*.03,.04,h%2?ve.plateRed:ve.plate,l*1.1,.25+(3-h)*.03,-1+.06*(h-1.5),r,{rx:Math.PI/2,seg:28})}return r}function pm(i,e,t,n,s=0,{span:r=3.2}={}){_n();let a=yn(i,e,t,n,s);for(let o of[-1,1]){let c=o*r/2;B(.5,.06,.6,ve.matte,c,.03,0,a),B(.08,2.3,.08,ve.matte,c-.2,1.15,0,a),B(.08,2.3,.08,ve.matte,c+.2,1.15,0,a),B(.5,.08,.15,ve.matte,c,2.3,0,a);for(let l=0;l<14;l++)B(.32,.045,.12,l%5===0?ve.plateRed:ve.plate,c,.12+l*.05,0,a);B(.02,1.5,.02,ve.chrome,c,1.5,0,a),Pt(.07,.07,.04,ve.chrome,c,2.05,.18,a,{rx:Math.PI/2}),Pt(.07,.07,.04,ve.chrome,c,.35,.18,a,{rx:Math.PI/2}),B(.18,.03,.03,ve.rubber,c,1.9,.3,a),B(.02,1.6,.5,ve.lacquer,c+o*.27,1,0,a)}return B(r+.5,.1,.12,ve.matte,0,2.38,0,a),B(1.2,.04,.04,ve.chrome,0,2.2,.05,a),a}function Ul(i,e,t,n,s=0,{n:r=10}={}){_n();let a=yn(i,e,t,n,s),o=r*.32+.2;for(let h of[-1,1])B(.07,.9,.5,ve.matte,h*o/2,.45,0,a);let c=B(o,.04,.24,ve.matte,0,.82,-.1,a);c.rotation.x=.25;let l=B(o,.04,.24,ve.matte,0,.5,.12,a);l.rotation.x=.25;for(let h=0;h<r;h++){let u=-o/2+.26+h*.32,d=.06+h*.006;for(let[f,g]of[[.9,-.1],[.58,.12]]){Pt(.014,.014,.16,ve.chrome,u,f,g,a,{rz:Math.PI/2});for(let v of[-1,1])Pt(d,d,.06+h*.004,ve.plate,u+v*(.09+h*.002),f,g,a,{rz:Math.PI/2,seg:6})}}return a}function Fd(i,e,t,n,s=0,r=0){_n();let a=yn(i,e,t,n,s);B(.12,.06,1.2,ve.matte,0,.05,0,a),B(.5,.05,.08,ve.matte,0,.03,.55,a),B(.5,.05,.08,ve.matte,0,.03,-.55,a),B(.08,.36,.08,ve.matte,0,.22,.3,a),B(.08,.36,.08,ve.matte,0,.22,-.3,a),Un(.3,.08,.38,ve.cushion,0,.44,.38,a,.7);let o=Un(.3,.08,.8,ve.cushion,0,.44+Math.sin(r)*.4,-.2-(1-Math.cos(r))*.4,a,.7);return o.rotation.x=r,a}function mm(i,e,t,n,s=0){_n();let r=yn(i,e,t,n,s);for(let a=0;a<6;a++){let o=.12+a*.015,c=new Te(new Gn(o,16,12),ve.plate);c.position.set(a*.42,o,0),c.castShadow=!0,r.add(c);let l=new Te(new Mt(o*.6,.018,8,16,Math.PI),ve.plate);l.position.set(a*.42,o*1.8,0),r.add(l)}for(let[a,o,c]of[[3.2,0,.6],[3.9,0,.5],[3.55,.7,.45]])B(c,c,c*1.2,We.oak,a,c/2,o,r);for(let a=0;a<3;a++){let o=new Te(new Gn(.17,18,14),a===1?ve.plateRed:ve.rubberGrey);o.position.set(4.7+a*.4,.17,.1),o.castShadow=!0,r.add(o)}return r}function Fl(i,e,t,n,s,r){_n();let a=yn(i,e,t,n,s);B(.62,.012,1.8,new Fe({color:r,roughness:1}),0,.006,0,a);let o=Pt(.07,.07,.62,ve.rubberGrey,0,.07,-1.05,a,{rz:Math.PI/2});return a}function gm(i,e,t,n,s=0){_n();let r=yn(i,e,t,n,s);B(1.6,1.8,.45,We.walnut,0,.9,0,r);for(let a=0;a<3;a++){B(1.5,.03,.42,We.walnut,0,.35+a*.5,.01,r);for(let o=0;o<4;o++)Un(.3,.14,.34,ve.towel,-.55+o*.36,.44+a*.5,.02,r,.8)}return r}function bm(i,e,t,n,s=0){_n();let r=yn(i,e,t,n,s);B(.7,.06,2,We.oak,0,.3,0,r);for(let o of[-.3,.3])for(let c of[-.9,.9])B(.05,.3,.05,We.oak,o,.15,c,r);Un(.66,.08,1.3,ve.towel,0,.37,.32,r,.7);let a=Un(.66,.08,.7,ve.towel,0,.55,-.62,r,.7);return a.rotation.x=-.6,r}function xm(i,e,t,n){_n();for(let s=0;s<3;s++)Un(.42,.1,.3,ve.towel,e,t+.05+s*.1,n,i,.8)}function vm(i,e,t,n){_n();let s=yn(i,e,t,n,0);Pt(.03,.03,2.5,We.oak,0,1.25,0,s),Pt(.3,.35,.1,ne.granite,0,.05,0,s);let r=new Te(new xn(1.5,.45,8,1,!0),ve.duvet);return r.position.y=2.4,r.castShadow=!0,r.material.side=Tt,s.add(r),s}var oa=null;function tw(){if(oa)return oa;let i=256,e=document.createElement("canvas");e.width=e.height=i;let t=e.getContext("2d"),n=t.createImageData(i,i),s=(r,a)=>Math.sin(r*.19+Math.sin(a*.11)*2)*.5+Math.sin(a*.23+r*.07)*.35+Math.sin((r+a)*.31)*.15;for(let r=0;r<i;r++)for(let a=0;a<i;a++){let o=s(a+1,r)-s(a-1,r),c=s(a,r+1)-s(a,r-1),l=(r*i+a)*4;n.data[l]=128+o*60,n.data[l+1]=128+c*60,n.data[l+2]=255,n.data[l+3]=255}return t.putImageData(n,0,0),oa=new Dt(e),oa.wrapS=oa.wrapT=Kt,oa}function zd(i,e,t,n,s,r,{color:a=2793392,repeat:o=3,opacity:c=.82,round:l=!1}={}){let h=tw().clone();h.needsUpdate=!0,h.repeat.set(o*e/10,o*t/10);let u=new wt({color:a,roughness:.04,metalness:0,transmission:0,transparent:!0,opacity:c,envMapIntensity:1.6,clearcoat:1,clearcoatRoughness:.05,normalMap:h,normalScale:new de(.35,.35),emissive:336940,emissiveIntensity:.1}),d=l?new wi(e/2,40):new yt(e,t);d.rotateX(-Math.PI/2);let f=new Te(d,u);f.position.set(n,s,r),f.receiveShadow=!0,f.userData.keep=1,f.renderOrder=2,i.add(f);let g=0;return Ns.push(v=>{g+=v,h.offset.set(g*.012,g*.007)}),Mn.glow.push(f),f}function zl(i,e,t,n){_n();let s=window.TRADING_ROOM,r=yn(i,e,t,n,0);Pt(1.75,1.45,.86,ve.lacquer,0,.43,0,r,{seg:48}),Pt(1.82,1.82,.05,ne.bronze,0,.87,0,r,{seg:48});let a=Pt(1.68,1.68,.02,new Fe({color:731699,emissive:1746616,emissiveIntensity:.35,roughness:.2,metalness:.2}),0,.9,0,r,{seg:48});a.userData.screen=1;let o=new je;o.position.y=.95,o.userData.keep=1,r.add(o);let c=new Te(new bn(1.55,1.65,1.5,48,1,!0),new tn({color:4247776,transparent:!0,opacity:.05,side:Tt,depthWrite:!1,blending:Yi}));c.position.y=.75,o.add(c);let l=(s&&s.sectors?s.sectors:[]).slice(0,24),h=w=>new tn({color:w,transparent:!0,opacity:.78,depthWrite:!1,blending:Yi}),u=h(16734815),d=h(3131786),f=h(10466240);l.forEach((w,E)=>{let L=E/l.length*Math.PI*2,_=1.25,M=.06+Math.min(1.1,Math.abs(w.pct)*.22),O=new Te(new nn(.12,M,.12),w.pct>0?u:w.pct<0?d:f);O.position.set(Math.cos(L)*_,M/2,Math.sin(L)*_),o.add(O)});let g=new Te(new xn(.55,.35,9,1),new tn({color:6283503,wireframe:!0,transparent:!0,opacity:.6}));g.position.y=.45,g.rotation.x=Math.PI,o.add(g),(s&&s.cards||[]).slice(0,6).forEach((w,E)=>{let L=E/6*Math.PI*2+.3,_=new Te(new xn(.05,.22,6),h(14860146));_.position.set(Math.cos(L)*.7,.75,Math.sin(L)*.7),_.rotation.x=Math.PI,o.add(_);let M=new Te(new bn(.12,.08,.05,7),h(6283503));M.position.set(Math.cos(L)*.7,.58,Math.sin(L)*.7),o.add(M)});let m=new Te(new Mt(1.25,.008,6,96),h(14860146));m.rotation.x=Math.PI/2,m.position.y=.01,o.add(m);let p=document.createElement("canvas");p.width=512,p.height=160;let x=p.getContext("2d");x.fillStyle="rgba(0,0,0,0)",x.clearRect(0,0,512,160),x.font="bold 54px sans-serif",x.textAlign="center",x.fillStyle="#e2bf72",x.fillText("\u52A0\u6B0A "+(s?s.taiex.close.toLocaleString():"\u2014"),256,70),x.font="bold 40px sans-serif",x.fillStyle=s&&s.taiex.pct<0?"#2fc98a":"#ff5a5f",x.fillText(s?(s.taiex.pct>0?"\u25B2":"\u25BC")+Math.abs(s.taiex.pct).toFixed(2)+"%":"",256,125);let b=new Dt(p);b.colorSpace=tt;let y=new Te(new yt(1.3,.4),new tn({map:b,transparent:!0,depthWrite:!1,side:Tt}));y.position.y=1.25,o.add(y),o.traverse(w=>{w.raycast=()=>{}});let S=0;return Ns.push(w=>{S+=w,o.rotation.y+=w*.12,g.position.y=.45+Math.sin(S*1.3)*.03,c.material.opacity=.045+Math.sin(S*2)*.01}),r}var Yn=[],Hd=[],Mn={glow:[],lights:Hd};function Ri(i,e){let{x:t,z:n,y:s,w:r,d:a,h:o=4.4,plinth:c=.9,floor:l=ne.hinoki,walls:h="glass",roof:u="hip",overhang:d=2.4,roofH:f=null,wallMat:g=null,rotY:v=0,plaque:m=null,lanterns:p=!0}=e,x=new je;x.position.set(t,s,n),x.rotation.y=v,i.add(x);let b=c+.2;B(r+3.2,c,a+3.2,ne.granite,0,c/2,0,x),B(r+2.6,.18,a+2.6,ne.hinoki,0,c+.05,0,x),B(r,.2,a,l,0,c+.1,0,x);let y=Math.max(2,Math.round(r/3.6)),S=Math.max(2,Math.round(a/3.6)),w=[];for(let I=0;I<=y;I++)for(let V of[-1,1])w.push([-r/2+r*I/y,V*a/2]);for(let I=1;I<S;I++)for(let V of[-1,1])w.push([V*r/2,-a/2+a*I/S]);w.forEach(([I,V])=>B(.34,o,.34,ne.post,I,b+o/2,V,x)),B(r+.4,.45,.4,ne.post,0,b+o-.2,a/2,x),B(r+.4,.45,.4,ne.post,0,b+o-.2,-a/2,x),B(.4,.45,a+.4,ne.post,r/2,b+o-.2,0,x),B(.4,.45,a+.4,ne.post,-r/2,b+o-.2,0,x);let E=B(r,.15,a,ne.hinoki,0,b+o+.05,0,x);Hd.push({parent:x,at:new R(0,b+o-1,0),dist:Math.max(r,a)*1.4,on:Math.max(r,a)*18});let L=[],_=(I,V,C,U)=>{let H=h==="glass"?ne.glass:h==="shoji"?ne.shoji:g||ne.charred,Y=h==="glass"?.05:.18,$=V?B(I,o-.45,Y,H,C,b+(o-.45)/2,U,x):B(Y,o-.45,I,H,C,b+(o-.45)/2,U,x);return h==="glass"&&($.castShadow=!1,$.renderOrder=3,B(V?I:.08,.08,V?.08:I,ne.blackMetal,C,b+2.5,U,x)),h==="shoji"&&Mn.glow.push($),L.push({m:$,ox:V?0:Math.sign(C),oz:V?Math.sign(U):0,trim:h==="glass"?x.children[x.children.length-1]:null}),$};for(let I=0;I<y;I++){let V=-r/2+r*(I+.5)/y;_(r/y-.34,!0,V,a/2),_(r/y-.34,!0,V,-a/2)}for(let I=0;I<S;I++){let V=-a/2+a*(I+.5)/S;_(a/S-.34,!1,r/2,V),_(a/S-.34,!1,-r/2,V)}if(h==="solid"){let V=Math.floor(r/.32),C=Math.floor(a/.32),U=o-.7,H=new En(new nn(.06,U,.07),ne.post,(V+C)*2),Y=new Re,$=0;for(let K=0;K<V;K++)for(let J of[-1,1])Y.makeTranslation(-r/2+(K+.5)*.32,b+.25+U/2,J*(a/2+.13)),H.setMatrixAt($++,Y);for(let K=0;K<C;K++)for(let J of[-1,1])Y.makeTranslation(J*(r/2+.13),b+.25+U/2,-a/2+(K+.5)*.32),H.setMatrixAt($++,Y);H.count=$,H.castShadow=!0,x.add(H),L.push({m:H,ox:0,oz:0,slats:!0})}{let I=c+.75,V=r/2+1.25,C=a/2+1.25;for(let K of[-1,1])B(r+2.5,.08,.1,ne.darkwood,0,I,K*C,x);for(let K of[-1,1])B(.1,.08,a+2.5,ne.darkwood,K*V,I,0,x);let U=Math.round(r/1.8),H=new En(new nn(.1,.62,.1),ne.darkwood,(U+1)*2+Math.round(a/1.8)*2+2),Y=new Re,$=0;for(let K=0;K<=U;K++)for(let J of[-1,1]){let he=-V+2*V*K/U;J>0&&Math.abs(he)<1.6||(Y.makeTranslation(he,c+.45,J*C),H.setMatrixAt($++,Y))}for(let K=1;K<Math.round(a/1.8);K++)for(let J of[-1,1])Y.makeTranslation(J*V,c+.45,-C+2*C*K/Math.round(a/1.8)),H.setMatrixAt($++,Y);H.count=$,x.add(H)}if(p)for(let I of[-1,1]){let V=I*(r/2+.6),C=a/2+.9,U=b+o-.7;B(.03,.5,.03,ne.blackMetal,V,U+.55,C,x);let H=new Te(new bn(.26,.26,.6,14),ne.paper);H.position.set(V,U,C),x.add(H),Mn.glow.push(H),B(.4,.06,.4,ne.blackMetal,V,U+.33,C,x),B(.4,.06,.4,ne.blackMetal,V,U-.33,C,x)}if(m){let I=nw(m);I.position.set(e.plaqueX||0,b+o+.15,a/2+.32),x.add(I)}let M=null,O=b+o+.25;if(u==="hip")M=Ad({w:r,d:a,overhang:d,h:f,eaveY:O});else if(u==="thatch")M=Ad({w:r,d:a,overhang:1.6,h:f??Math.max(r,a)*.7,eaveY:O,mat:ne.thatch,sag:.05,lift:.2});else if(u==="flat")M=new je,B(r+d*2,.7,a+d*2,ne.charred,0,O+.35,0,M),B(r+d*2-.3,.1,a+d*2-.3,ne.gravel,0,O+.75,0,M);else if(u==="glass"){M=new je;let I=B(r+1.2,.08,a+1.2,ne.glass,0,O+.2,0,M);I.castShadow=!1;for(let V=0;V<=Math.round(r/1.2);V++)B(.12,.3,a+1.2,ne.cedar,-r/2-.6+(r+1.2)*V/Math.round(r/1.2),O+.05,0,M)}return M&&x.add(M),{group:x,roof:M,ceil:E,sides:L,floorY:s+b,w:r,d:a,x:t,z:n,h:o}}function nw(i){let e=document.createElement("canvas");e.width=128*Math.max(2,i.length),e.height=160;let t=e.getContext("2d");t.fillStyle="#2a1c14",t.fillRect(0,0,e.width,e.height),t.strokeStyle="#b48a4a",t.lineWidth=10,t.strokeRect(8,8,e.width-16,e.height-16),t.fillStyle="#e2bf72",t.font='bold 104px "Noto Serif TC","Songti TC","PMingLiU","Source Han Serif TC",serif',t.textAlign="center",t.textBaseline="middle",t.fillText(i,e.width/2,e.height/2+6);let n=new Dt(e);n.colorSpace=tt,n.anisotropy=8;let s=.55*Math.max(2,i.length),r=new je,a=new Te(new yt(s,.7),new Fe({map:n,roughness:.6,metalness:.15}));a.position.z=.06,r.add(a);let o=new Te(new nn(s+.1,.8,.1),ne.charred);return r.add(o),r}async function Os(i,e,t,{cols:n=3,margin:s=3,gapX:r=null,gapZ:a=null,cx:o=0,cz:c=0,screen:l="code",two:h=!0,w:u=1.8,props:d=[],chair:f="modern_arm_chair_01"}={}){let g=[],v=Math.ceil(t/n),m=e.floorY-e.group.position.y,p=r??(n===1?0:Math.min(4.2,(e.w-s*2)/(n-1))),x=a??(v===1?0:Math.min(4.6,(e.d-s*2)/(v-1)));for(let b=0;b<t;b++){let y=b%n,S=Math.floor(b/n),w=o+(y-(n-1)/2)*p,E=c+(S-(v-1)/2)*x;ca(i,w,m,E,0,{w:u});let L=kt[l],_=O=>l+b%3+O,M=typeof L=="function"&&L.length===1?L(b+1):L;h?(li(i,w-.36,m+.76,E-.2,.18,_("a"),M),li(i,w+.36,m+.76,E-.2,-.18,_("b"),typeof L=="function"&&L.length===1?L(b+7):M)):li(i,w,m+.76,E-.2,0,_("a"),M,{w:.8,h:.46}),zt(i,"desk_lamp_arm_01",{pos:[w-u/2+.18,m+.76,E-.22],height:.5,rotY:.6}),d.length&&zt(i,d[b%d.length],{pos:[w+u/2-.25,m+.76,E+.1],width:.28,rotY:b}),zt(i,f,{pos:[w,m,E+.9],height:.95,rotY:Math.PI}),g.push({x:e.x+w,y:e.floorY,z:e.z+E+.85,r:Math.PI})}return g}function mo(i,e,t,n,s=40,r=18){Hd.push({parent:i,at:new R(e,t,n),dist:r,on:s*8})}function Kn(i,e,t,n,s,r=0){let a=new je;a.position.set(e,t,n),a.rotation.y=r,i.add(a),B(s,.55,.6,We.walnut,0,.275,0,a),B(s-.1,.04,.5,ne.gravel,0,.56,0,a);let o=Math.max(2,Math.round(s/1.1));for(let c=0;c<o;c++)zt(a,c%2?"calathea_orbifolia_01":"anthurium_botany_01",{pos:[-s/2+(c+.5)*s/o,.56,0],height:.9,rotY:c*1.7});return a}function Us(i,e,t,n,s=0,r=3814192){let a=new je;a.position.set(e,t,n),a.rotation.y=s,i.add(a);let o=B(4.4,.03,3.6,new Fe({color:r,roughness:1}),0,.015,0,a);return o.castShadow=!1,zt(a,"sofa_02",{pos:[0,0,-1.1],width:2.6}),zt(a,"GreenChair_01",{pos:[-1.4,0,.9],height:.95,rotY:Math.PI*.8}),zt(a,"GreenChair_01",{pos:[1.4,0,.9],height:.95,rotY:-Math.PI*.8}),zt(a,"coffee_table_round_01",{pos:[0,0,0],height:.45}),zt(a,"ceramic_vase_02",{pos:[.15,.45,0],height:.32}),zt(a,"potted_plant_02",{pos:[1.9,0,-1.4],height:1.4}),a}function Pi(i,e,t,n,s,r,a,o=3.6,c=2){return li(i,e,t,n,s,r,a,{w:o,h:c,arm:0})}function la(i,e,t,n,s,r=0,a=4){let o=new je;o.position.set(e,t,n),o.rotation.y=r,i.add(o),B(s,.06,.6,We.walnut,0,1.05,0,o);for(let c of[-1,1])B(.06,1.02,.5,ne.blackMetal,c*(s/2-.1),.51,0,o);for(let c=0;c<a;c++)zt(o,"bar_chair_round_01",{pos:[-s/2+(c+.5)*s/a,0,.6],height:1,rotY:Math.PI});return o}async function ym(i){let e=new je;i.add(e);let t=ze.l3,n=ze.l2,s=Ri(e,{x:22,z:-60,y:t,w:78,d:28,h:7.5,plinth:1.4,overhang:4,roofH:13,floor:ne.marble,plaque:"\u842C\u9328\u884C",plaqueX:8});B(.4,7.2,26,ne.cedar,8,s.floorY+3.6,-60,e);let r=s.floorY,a=(A,W,ce,xe,we={})=>zt(e,A,{pos:[W,ce,xe],...we}),o=(A,W,ce,xe,we,le)=>{let Ge=B(A,.03,W,new Fe({color:le,roughness:1}),ce,xe+.02,we,e);Ge.castShadow=!1,Ge.receiveShadow=!0},c=(A,W,ce=1.1,xe=1.1)=>B(ce,xe,ce,ne.marble,A,r+xe/2,W,e);for(let A=0;A<8;A++)Nt(e,-15.1+A*2.95,r,-73.4,0,{w:2.9,h:6.6,n:13,fill:.95});B(23.6,.05,.05,ne.bronze,-3.3,r+5.2,-72.95,e);{let A=new je;A.position.set(-9.5,r,-72.4),A.rotation.x=-.13,e.add(A);for(let W of[-.25,.25])B(.05,5.4,.05,We.walnut,W,2.7,0,A);for(let W=0;W<16;W++)B(.5,.03,.04,We.walnut,0,.3+W*.32,0,A)}ca(e,-4,r,-66.1,Math.PI,{w:3.2,d:1.3,pedestal:!0}),a("chinese_armchair",-4,r,-67.5,{height:1.25}),li(e,-4.6,r+.76,-65.75,Math.PI+.12,"study-taiex",kt.taiex,{w:.9,h:.52,arm:.22}),Bl(e,-3.1,r+.76,-66.25,Math.PI-.25,"study-kanban",kt.kanban),a("desk_lamp_arm_01",-5.4,r+.76,-66.4,{height:.55,rotY:2.4}),a("seadogs_compass",-2.9,r+.76,-65.75,{height:.12}),a("pocket_watch",-3.5,r+.76,-65.6,{width:.08}),a("mantel_clock_01",-5.35,r+.76,-65.65,{height:.32,rotY:Math.PI}),a("binder_notebook",-2.9,r+.76,-66.6,{width:.32,rotY:.3}),a("chinese_chandelier",-4,r+5.6,-66,{height:1.5}),o(8,6,-4,r,-65.5,3810848),B(7,.12,4.4,We.walnut,-4,r+.84,-55,e);for(let A of[-1,1])B(7.1,.16,.3,We.walnut,-4,r+.98,-55+A*2.1,e),B(.3,.16,4.5,We.walnut,-4+A*3.4,r+.98,-55,e);for(let A of[-1,1])B(7.1,.02,.32,ne.bronze,-4,r+1.07,-55+A*2.1,e),B(.32,.02,4.5,ne.bronze,-4+A*3.4,r+1.07,-55,e);for(let A of[-1,1])for(let W of[-1,1])B(.16,.78,.16,We.walnut,-4+A*3.3,r+.39,-55+W*2,e);{let A=new yt(6.4,3.8,96,56);A.rotateX(-Math.PI/2);let W=A.attributes.position,ce=[];for(let we=0;we<W.count;we++){let le=W.getX(we),Ge=W.getZ(we),Xe=le/3.2,Ve=Ge/1.9,Ne=Math.hypot(Xe*1.05,Ve*1.25)+(Is(le*1.6,Ge*1.6,3)-.5)*.35,Ie=Ne<.82?.05+(Ne<.62?.08:0)+(Ne<.45&&Ve<.1?.07:0):0;W.setY(we,Ie);let F=new Ae(Ne>=.82?2055540:Ne>.76?13218954:Ne<.45&&Ve<.1?10131088:5204538);ce.push(F.r,F.g,F.b)}A.setAttribute("color",new Ke(ce,3)),A.computeVertexNormals();let xe=new Te(A,new Fe({vertexColors:!0,roughness:.8,emissive:930882,emissiveIntensity:0}));xe.position.set(-4,r+.93,-55),xe.material.polygonOffset=!0,xe.material.polygonOffsetFactor=-1,xe.receiveShadow=!0,e.add(xe),Mn.glow.push(xe);for(let[we,le]of[[-5.2,-55.6],[-3.4,-55.8],[-2.2,-54.6],[-5.8,-54.4]])B(.12,.14,.1,ne.bronze,we,r+1.1,le,e)}a("lantern_chandelier_01",-4,r+5.4,-55,{height:1.4}),a("vintage_binocular",-1.2,r+.96,-53.3,{width:.3,rotY:.6}),ci(e,-16.7,r+3.4,-62,Math.PI/2,"chart",3.6,2.3),a("chinese_console_table",-16.2,r,-56,{width:2.4,rotY:Math.PI/2}),a("dutch_ship_medium",-16.2,r+.92,-56,{width:1.4,rotY:Math.PI/2}),c(-15,-67.5),a("bronze_whale_statue",-15,r+1.1,-67.5,{width:1.1,rotY:Math.PI/2}),a("chinese_console_table",-16.2,r,-50.5,{width:2.2,rotY:Math.PI/2}),a("katana_stand_01",-16.2,r+.92,-50.5,{width:.9,rotY:Math.PI/2}),ci(e,7.75,r+3.6,-60,-Math.PI/2,"ink",5,3),a("vintage_grandfather_clock_01",7.2,r,-68.5,{height:2.4,rotY:-Math.PI/2}),c(6.6,-51.5,.9,1.1),a("marble_bust_01",6.6,r+1.1,-51.5,{height:.75,rotY:-Math.PI/2}),a("Rockingchair_01",-13.5,r,-49.5,{height:1.1,rotY:.6}),a("side_table_tall_01",-12.2,r,-48.8,{height:.7}),a("vintage_oil_lamp",-12.2,r+.7,-48.8,{height:.35}),a("pachira_aquatica_01",-15.5,r,-47.8,{height:2.2}),o(4,3,-13.5,r,-49.5,5913130),a("coffee_table_round_01",3,r,-49.5,{height:.6}),a("chess_set",3,r+.6,-49.5,{width:.48}),a("GreenChair_01",1.6,r,-49.5,{height:.95,rotY:Math.PI/2}),a("GreenChair_01",4.4,r,-49.5,{height:.95,rotY:-Math.PI/2}),a("calathea_orbifolia_01",5.6,r,-47.8,{height:1.1}),a("anthurium_botany_01",-9,r,-47.8,{height:1.2}),Us(e,-12.2,r,-60.5,Math.PI/2,3811876);for(let A of[-11,3])Kn(e,A,r,-46.9,5);a("vintage_cabinet_01",6.9,r,-58,{height:1.9,rotY:-Math.PI/2}),a("vintage_video_camera",2.6,r,-61.8,{height:1.4,rotY:-.6}),o(10,7,-4,r,-55,2892832),mo(e,-4,r+6,-62,60,26);let l=22;o(12,9.5,l,r,-64.5,4861990),o(9,6.6,l,r+.01,-64.5,7033922),a("sofa_03",l,r,-60.4,{width:3.6,rotY:Math.PI}),a("sofa_03",l-4.6,r,-64.6,{width:3.2,rotY:Math.PI/2}),a("sofa_03",l+4.6,r,-64.6,{width:3.2,rotY:-Math.PI/2});for(let A of[-1,1])a("mid_century_lounge_chair",l+A*2.4,r,-68.7,{height:1,rotY:-A*.35});Il(e,l,r,-64.6,0,{w:3.6,d:1.6}),a("ceramic_vase_02",l+1.1,r+.45,-64.8,{height:.5}),a("brass_candleholders",l-.7,r+.45,-64.3,{height:.3}),a("wooden_bowl_01",l+.4,r+.45,-64.2,{width:.42}),a("throw_pillows_01",l,r+.5,-60.2,{width:1.6,rotY:Math.PI});for(let[A,W]of[[l-4.6,-62],[l+4.6,-62],[l-4.6,-67.2],[l+4.6,-67.2]])a("side_table_01",A,r,W,{height:.55}),a("vintage_oil_lamp",A,r+.55,W,{height:.38});a("Chandelier_02",l,r+4.6,-64.5,{height:2.4}),B(15,6.8,.25,ne.cedar,l,r+3.4,-73.3,e),fm(e,l,r,-72.9,0,{w:5}),ci(e,l,r+4.1,-73.1,0,"ink",6.4,2.8);for(let A of[-1,1]){let W=l+A*5.9;Nt(e,W,r,-72.95,0,{w:2.6,h:4.2,n:6,fill:.5}),a("ceramic_vase_03",W-.5,r+.77,-72.9,{height:.4}),a("carved_wooden_elephant",W+.6,r+1.45,-72.9,{height:.3}),a("brass_vase_01",W,r+2.15,-72.9,{height:.35}),a("ceramic_pot",W+.5,r+2.83,-72.9,{height:.3})}for(let A of[-1,1])a("calathea_orbifolia_01",l+A*3.4,r,-72.4,{height:1.1});ci(e,8.25,r+3.4,-62,Math.PI/2,"gold",4.2,2.6),a("chinese_console_table",9,r,-62,{width:2.6,rotY:Math.PI/2}),a("brass_vase_01",9,r+.92,-61.4,{height:.45}),a("mantel_clock_01",9,r+.92,-62.6,{height:.32,rotY:Math.PI/2});for(let[A]of[[13],[26]]){for(let W of[-1,1])a("mid_century_lounge_chair",A+W*2,r,-48.4,{height:1,rotY:Math.PI});a("modern_coffee_table_02",A,r,-49.6,{width:1.3}),o(9,4.5,A,r,-50,3029567)}a("pachira_aquatica_01",9.5,r,-48,{height:2.3}),a("anthurium_botany_01",9.5,r,-71.5,{height:1.3}),a("pachira_aquatica_01",31,r,-48,{height:2.2});for(let A of[-66.6,-55.6])B(.55,1,4.6,We.walnut,33,r+.5,A,e),B(.6,.04,4.7,ne.bronze,33,r+1.02,A,e),a("ceramic_vase_01",33,r+1.04,A-1.4,{height:.42}),a("brass_candleholders",33,r+1.04,A+1.2,{height:.3}),a("book_encyclopedia_set_01",33,r+1.04,A,{width:.5,rotY:Math.PI/2});Us(e,39.5,r,-58.4,-Math.PI/2,3879984),c(39.5,-52,1.2,1),a("bronze_whale_statue",39.5,r+1,-52,{width:1.4,rotY:.4});let h=38.4;B(8,1.1,1.2,ne.marble,h,r+.55,-70.2,e),B(8.3,.08,1.4,ne.bronze,h,r+1.12,-70.2,e);for(let A=0;A<4;A++)a("bar_chair_round_01",h-2.7+A*1.8,r,-68.9,{height:1.05,rotY:Math.PI});for(let A of[h-3.3,h,h+3.3]){Nt(e,A,r,-73.5,0,{w:3.25,h:2.8,n:5,fill:0});for(let W=1;W<5;W++)a(W%2?"wine_bottles_01":"brass_goblets",A-.6+W%2*.4,r+.09+W*.54,-73.45,{width:W%2?.75:.45}),W%2&&a("wine_bottles_01",A+.7,r+.09+W*.54,-73.45,{width:.75})}a("brass_vase_01",h-3,r+1.16,-70.2,{height:.4}),a("tea_set_01",h+2.6,r+1.16,-70.2,{width:.6}),a("brass_goblets",h,r+1.16,-70.2,{width:.4}),a("wine_barrel_01",h+5.2,r,-72.4,{height:1.1});for(let A of[h-2.5,h,h+2.5])is(e,A,r+7.4,-70.2,4.6);let u=48;bo(e,u,r,-60,Math.PI/2,{w:7.8,d:1.8});for(let A=0;A<6;A++)for(let W of[-1,1])a("dining_chair_02",u+W*1.3,r,-63.1+A*1.24,{height:1.05,rotY:W>0?-Math.PI/2:Math.PI/2});a("dining_chair_02",u,r,-64.5,{height:1.05}),a("dining_chair_02",u,r,-55.5,{height:1.05,rotY:Math.PI});for(let A of[-62,-58])a("Chandelier_02",u,r+4.9,A,{height:1.9});for(let A of[-62.5,-60,-57.5])a("brass_candleholders",u,r+.78,A,{height:.32});for(let A of[-61.3,-58.7])a("wooden_bowl_01",u,r+.78,A,{width:.42});for(let A=0;A<6;A++)for(let W of[-1,1]){let ce=-63.1+A*1.24;B(.32,.01,.42,We.linen,u+W*.62,r+.785,ce,e),a("brass_goblets",u+W*.5,r+.79,ce+.2,{width:.12})}o(6,10.5,u,r,-60,2894382),a("modern_wooden_cabinet",u,r,-72.8,{width:3.4}),ci(e,u,r+3.4,-73.3,0,"gold",3.4,2);for(let A of[-1,1])a("ceramic_vase_03",u+A*1.2,r+.85,-72.7,{height:.5});c(58,-55),a("horse_statue_01",58,r+1.1,-55,{height:.9,rotY:-Math.PI/2}),c(58,-65),a("lambis_shell",58,r+1.1,-65,{width:.4}),c(58,-60,1,1.2),a("antique_ceramic_vase_01",58,r+1.2,-60,{height:.7}),a("ornate_mirror_01",60.6,r+1.4,-60,{height:1.9,rotY:-Math.PI/2}),a("chinese_cabinet",54,r,-72.8,{height:2.2}),a("chinese_cabinet",58,r,-72.8,{height:2.2});for(let[A,W]of[[58,-48],[44,-48]])a("calathea_orbifolia_01",A,r,W,{height:1.2});a("pachira_aquatica_01",60,r,-71.5,{height:2.3});for(let A of[-1,1])a("mid_century_lounge_chair",52+A*2,r,-48.4,{height:1,rotY:Math.PI});a("modern_coffee_table_02",52,r,-49.6,{width:1.3}),o(9,4.5,52,r,-50,3029567),mo(e,l,r+6,-63,70,30),mo(e,u,r+6,-60,50,22),mo(e,h,r+5,-70,30,14),Yn.push({id:"study",name:"\u66F8\u623F",sub:"\u884C\u4E3B\u967D\u53F0",dept:"direct",p:s,center:[-4,r,-60],view:[-4,r+26,-33],seats:[{x:-4,y:r,z:-67.4,r:0},{x:.1,y:r,z:-55,r:-Math.PI/2,act:"stand"},{x:-8.1,y:r,z:-55,r:Math.PI/2,act:"stand"}]}),Yn.push({id:"living",name:"\u5BA2\u5EF3\u30FB\u9910\u5EF3",sub:"\u4E3B\u5C4B",p:s,center:[34,r,-60],view:[34,r+28,-32],rest:[[22,-60.7,Math.PI],[20.8,-60.7,Math.PI],[23.2,-60.7,Math.PI],[17.7,-64,Math.PI/2],[26.3,-64,-Math.PI/2],[46.7,-61.9,Math.PI/2],[49.3,-61.9,-Math.PI/2],[46.7,-59.4,Math.PI/2],[49.3,-58.2,-Math.PI/2],[37.5,-68.2,Math.PI,"stand"],[39.3,-68.2,Math.PI,"stand"]].map(([A,W,ce,xe])=>({x:A,y:r,z:W,r:ce,act:xe||"sit",in:Math.abs(A-48)<2?"side":"front"}))});let d=[-118,-58],f=12,g=t+.4;B(f*2+4,.8,f*2+4,ne.granite,d[0],t+.4,d[1],e);let v=new Te(new bn(f,f,1.6,48,1,!0),ne.charred);v.position.set(d[0],g+1.2,d[1]),v.castShadow=!0,e.add(v);let m=new qr(f,3),p=new Te(m,ne.glass);p.position.set(d[0],g+2,d[1]),p.renderOrder=3,e.add(p);let x=new Bc(m),b=x.attributes.position,y=[];for(let A=0;A<b.count;A+=2){let W=new R().fromBufferAttribute(b,A),ce=new R().fromBufferAttribute(b,A+1);W.y>-.2&&ce.y>-.2&&y.push([W,ce])}let S=new En(new bn(.07,.07,1,5),ne.bronze,y.length),w=new Re,E=new R(0,1,0);y.forEach(([A,W],ce)=>{let xe=A.clone().add(W).multiplyScalar(.5),we=W.clone().sub(A),le=new Ft().setFromUnitVectors(E,we.clone().normalize());w.compose(xe.add(new R(d[0],g+2,d[1])),le,new R(1,we.length(),1)),S.setMatrixAt(ce,w)}),S.castShadow=!0,e.add(S);let L=new Nn(new R(0,1,0),-(g+2));p.material=ne.glass.clone(),p.material.clippingPlanes=[L];let _=B(f*2-.4,.2,f*2-.4,ne.marble,d[0],g+.5,d[1],e),M=g+.6,O=A=>Math.atan2(-Math.cos(A),-Math.sin(A));[["news",1.18,2.4,1.5],["sectors",1.34,2.9,1.8],["taiex",1.5,3.8,2.3],["breadth",1.66,2.9,1.8],["gainers",1.82,2.4,1.5]].forEach(([A,W,ce,xe])=>{let we=W*Math.PI,le=9.6,Ge=d[0]+Math.cos(we)*le,Xe=d[1]+Math.sin(we)*le;li(e,Ge,M,Xe,O(we),"wall-"+A,kt[A],{w:ce,h:xe,arm:1}).traverse(Ne=>{Ne.userData.open="trading"})}),B(13,.12,.6,We.bezel,d[0],M+.06,d[1]-9.4,e);let V=[],C=[["cards","taiex","risks"],["gainers","sectors","news"],["breadth","taiex","cards"],["risks","sectors","gainers"],["news","taiex","breadth"],["cards","sectors","risks"]];for(let A=0;A<6;A++){let W=Math.PI*(.95+A*.22),ce=O(W),xe=d[0]+Math.cos(W)*6.4,we=d[1]+Math.sin(W)*6.4;ca(e,xe,M,we,ce,{w:2.2,d:.85,top:ne.marble});let le=new je;le.position.set(xe,M+.76,we),le.rotation.y=ce,e.add(le),C[A].forEach((Ge,Xe)=>li(le,(Xe-1)*.66,0,-.2,(1-Xe)*.28,"desk-"+Ge,kt[Ge],{w:.6,h:.36,arm:.18})),zt(le,"office_notepads",{pos:[.75,0,.18],width:.25}),zt(e,"modern_arm_chair_01",{pos:[d[0]+Math.cos(W)*5.45,M,d[1]+Math.sin(W)*5.45],height:.95,rotY:ce+Math.PI}),V.push({x:d[0]+Math.cos(W)*5.5,y:M,z:d[1]+Math.sin(W)*5.5,r:ce+Math.PI})}zl(e,d[0],M,d[1]);{let A=window.TRADING_ROOM,W=document.createElement("canvas");W.width=4096,W.height=64;let ce=W.getContext("2d");ce.fillStyle="#05080b",ce.fillRect(0,0,4096,64),ce.font='bold 34px "Noto Sans TC",sans-serif',ce.textBaseline="middle";let xe=20,we=A?[{name:"\u52A0\u6B0A",close:A.taiex.close,pct:A.taiex.pct},{name:"\u6AC3\u8CB7",close:A.otc.close,pct:A.otc.pct},...A.movers&&A.movers.gainers||[],...A.cards||[],...A.risks||[]]:[];for(let Xe=0;Xe<3&&we.length;Xe++)for(let Ve of we){if(xe>4e3)break;ce.fillStyle="#e2bf72",ce.fillText(Ve.name,xe,32),xe+=ce.measureText(Ve.name).width+12,ce.fillStyle=Ve.pct>0?"#ff5a5f":Ve.pct<0?"#2fc98a":"#999";let Ne=`${Number(Ve.close).toLocaleString()} ${Ve.pct>0?"\u25B2":Ve.pct<0?"\u25BC":""}${Math.abs(Ve.pct).toFixed(2)}%`;ce.fillText(Ne,xe,32),xe+=ce.measureText(Ne).width+50}we.length||(ce.fillStyle="#e2bf72",ce.fillText("\u842C\u9328\u884C\u30FB\u6F02\u50F9\u5EF3\u3000\u7B49\u5F85\u4ECA\u65E5\u6536\u76E4\u8CC7\u6599",20,32));let le=new Dt(W);le.colorSpace=tt,le.wrapS=Kt,le.repeat.set(2,1);let Ge=new Te(new bn(f-.08,f-.08,.42,96,1,!0),new Fe({map:le,emissiveMap:le,emissive:16777215,emissiveIntensity:.9,side:cn}));Ge.position.set(d[0],g+1.75,d[1]),Ge.userData.screen=1,e.add(Ge),Ns.push(Xe=>{le.offset.x=(le.offset.x+Xe*.012)%1})}zt(e,"seadogs_compass",{pos:[d[0]+7.4,M,d[1]+6.6],height:1.2}),zt(e,"bronze_shark_statue",{pos:[d[0]-7.4,M,d[1]+6.6],width:1.6,rotY:.6});for(let A of[.08,.5,.92])zt(e,A===.5?"pachira_aquatica_01":"calathea_orbifolia_01",{pos:[d[0]+Math.cos(A*Math.PI)*10.2,M,d[1]+Math.sin(A*Math.PI)*10.2],height:A===.5?2.2:1.2});Nt(e,d[0]+3.5,M,d[1]+10,Math.PI,{w:3,h:1.8,n:4}),Nt(e,d[0]-3.5,M,d[1]+10,Math.PI,{w:3,h:1.8,n:4}),mo(e,d[0],g+7,d[1],40,20);let U={group:{position:new R(d[0],g,d[1])},x:d[0],z:d[1],w:f*2,d:f*2,floorY:M,roof:null};Yn.push({id:"drift",name:"\u6F02\u50F9\u5EF3",sub:"\u64CD\u76E4\u7814\u7A76\u5BA4",dept:"fin",p:U,center:[d[0],g,d[1]],view:[d[0]+2,g+13,d[1]+17],seats:V,skin:p,open:"trading"});let H=Ri(e,{x:-84,z:-62,y:t,w:26,d:16,h:5.2,roof:"glass",floor:ne.granite,plaque:"\u7E6A\u7C64\u9928"}),Y=H.floorY,$=await Os(H.group,H,6,{cols:3,gapX:7,gapZ:5,cz:-1.5,screen:"design",props:["ceramic_vase_01","stationery_supplies","postcard_set_01"]});Nt(e,-94.5,Y,-69.6,0,{w:2.9,h:2.6,n:5}),Nt(e,-91.6,Y,-69.6,0,{w:2.9,h:2.6,n:5});for(let A of[-79.6,-76.4])Nt(e,A,Y,-69.6,0,{w:3.1,h:2.6,n:4,fill:.35}),a("ceramic_vase_03",A-.7,Y+.7,-69.55,{height:.42}),a("brass_vase_01",A+.6,Y+1.33,-69.55,{height:.32}),a("ceramic_vase_01",A,Y+1.96,-69.55,{height:.36}),a("carved_wooden_elephant",A+.8,Y+.7,-69.55,{height:.25});a("drawer_cabinet",-86,Y,-69.4,{height:1.1}),a("ceramic_pot",-86,Y+1.1,-69.4,{height:.35}),Bd(e,-95.4,Y,-57,Math.PI/2),Bd(e,-72.6,Y,-57,-Math.PI/2),a("standing_chalkboard_01",-95.6,Y,-65.5,{height:2,rotY:Math.PI/2}),a("standing_chalkboard_01",-72.4,Y,-65.5,{height:2,rotY:-Math.PI/2}),go(e,-84,Y,-56.4,0,{w:3.6,d:1.3,h:.92}),a("postcard_set_01",-84,Y+.92,-56.3,{width:.6}),a("ceramic_vase_01",-82.8,Y+.92,-56.5,{height:.35}),a("Camera_01",-83.3,Y+.92,-56.1,{width:.18}),a("anthurium_botany_01",-96.2,Y,-69,{height:1.3}),a("pachira_aquatica_01",-71.8,Y,-69,{height:2.1}),o(16,8.5,-84,Y,-62.5,3095098);for(let A of[-91,-84,-77])is(e,A,Y+5.2,-62,2.2);Pi(e,-84,Y+1.3,-69.75,0,"atelier-wall",kt.design(9),4.2,2.3);for(let A of[-92,-76])Kn(e,A,Y,-54.6,4.4);Us(e,-92.4,Y,-57.6,Math.PI/2,3358778),li(e,-77.2,Y,-58.6,-.25,"atelier-review1",kt.design(12),{w:1.6,h:.95,arm:1}),li(e,-75.2,Y,-58.6,.25,"atelier-review2",kt.design(15),{w:1.6,h:.95,arm:1}),la(e,-76.2,Y,-56.2,3.2,Math.PI,3);for(let A=0;A<12;A++){let W=new Fe({color:new Ae().setHSL(A/12,.45,.5),roughness:.8});B(.32,.45,.02,W,-96.85,Y+1.3+Math.floor(A/6)*.55,-66+A%6*.4,e).rotation.y=Math.PI/2}a("standing_picture_frame_01",-88.6,Y+.92,-56.4,{height:.35}),Yn.push({id:"atelier",name:"\u7E6A\u7C64\u9928",sub:"\u7E6A\u7C64\u623F",dept:"design",p:H,center:[-84,Y,-62],view:[-84,Y+13,-38],seats:$});let K=Ri(e,{x:-48,z:-62,y:t,w:24,d:16,h:4.8,walls:"solid",wallMat:ne.charred,roofH:5.5,plaque:"\u58A8\u5DE5\u9928"});K.group.children.filter(A=>A.isMesh&&Math.abs(A.position.z-8)<.01&&A.material===ne.charred).forEach(A=>{A.material=ne.glass,A.castShadow=!1});let J=K.floorY,he=await Os(K.group,K,4,{cols:2,gapX:6,gapZ:4.6,cz:-1,screen:"code",props:["office_notepads","binder_notebook"]});for(let A=0;A<3;A++){let W=-58.6+A*.75;B(.7,2.2,1,We.bezel,W,J+1.1,-69.2,e);let ce=new Te(new yt(.6,2),ns("rack",(xe,we,le)=>{xe.fillStyle="#07090b",xe.fillRect(0,0,we,le);for(let Ge=0;Ge<28;Ge++){xe.fillStyle="#1a1f25",xe.fillRect(20,20+Ge*22,we-40,16);for(let Xe=0;Xe<4;Xe++)xe.fillStyle=["#2fc98a","#5ec8f4","#e2bf72","#2fc98a"][(Ge+Xe)%4],xe.fillRect(we-120+Xe*22,25+Ge*22,8,6)}},256,640));ce.position.set(W,J+1.1,-68.69),ce.userData.screen=1,e.add(ce)}go(e,-40,J,-68.6,0,{w:3.2}),a("circuit_board",-41,J+.9,-68.6,{width:.4,rotY:.3}),a("retro_multimeter",-39.8,J+.9,-68.5,{height:.18}),a("industrial_microscope",-38.9,J+.9,-68.7,{height:.45}),a("vintage_radio_transceiver",-41.3,J+.18,-68.6,{width:.6}),a("steel_frame_shelves_03",-36.8,J,-64,{height:2.4,rotY:-Math.PI/2}),a("steel_frame_shelves_03",-36.8,J,-60.4,{height:2.4,rotY:-Math.PI/2}),a("standing_chalkboard_01",-59,J,-58.5,{height:2,rotY:Math.PI/2}),a("sofa_02",-55.5,J,-55.6,{width:2.4,rotY:Math.PI}),a("coffee_table_round_01",-55.5,J,-57,{height:.45}),a("boombox",-57.4,J,-55.4,{width:.4}),a("small_wooden_table_01",-55.5,J,-59.4,{height:.6}),a("television_02",-55.5,J+.6,-59.4,{height:.55}),a("gaming_console",-55.3,J+.45,-56.8,{width:.3}),a("potted_plant_04",-37.2,J,-55.4,{height:1.1}),a("calathea_orbifolia_01",-59.2,J,-69,{height:1.1}),o(10,7.5,-48,J,-63,2369582);for(let A of[-51,-45])a("hanging_industrial_lamp",A,J+4.3,-63,{height:1});Pi(e,-47,J+1.4,-69.75,0,"forge-wall",kt.code(21),4.4,2.3),la(e,-42,J,-55.2,5.2,Math.PI,4);for(let A=0;A<2;A++){let W=-56.4+A*.75;B(.7,2.2,1,We.bezel,W,J+1.1,-69.2,e)}go(e,-37.6,J,-58.2,-Math.PI/2,{w:2,d:.8}),B(.5,.5,.5,We.bezel,-37.6,J+1.15,-58.6,e),B(.4,.02,.4,ne.bronze,-37.6,J+1.41,-58.6,e),a("chemistry_set",-37.6,J+.9,-57.6,{width:.5,rotY:-Math.PI/2}),Kn(e,-54.5,J,-69.4,3,0),a("potted_plant_04",-52,J,-55.2,{height:1.1}),a("Ottoman_01",-53.2,J,-57,{height:.42}),a("Ottoman_01",-57.8,J,-57,{height:.42}),Yn.push({id:"forge",name:"\u58A8\u5DE5\u9928",sub:"\u58A8\u5DE5\u623F",dept:"rnd",p:K,center:[-48,J,-62],view:[-48,J+13,-38],seats:he});let fe=Ri(e,{x:-84,z:-30,y:t,w:30,d:12,h:4.4,roofH:5,plaque:"\u5F15\u822A\u9928"}),Z=fe.floorY;bo(e,-84,Z,-30,0,{w:8,d:2.4});for(let A of[-87,-84,-81])a("modern_arm_chair_01",A,Z,-27.6,{height:.95,rotY:Math.PI}),a("modern_arm_chair_01",A,Z,-32.4,{height:.95});a("modern_arm_chair_01",-88.8,Z,-30,{height:.95,rotY:Math.PI/2}),a("modern_arm_chair_01",-79.2,Z,-30,{height:.95,rotY:-Math.PI/2});for(let[A,W,ce]of[[-87,-29.4,Math.PI],[-81,-29.4,Math.PI],[-87,-30.6,0],[-81,-30.6,0]])Bl(e,A,Z+.78,W,ce+Math.PI,"pilot-kanban",kt.kanban);a("clipboard",-84.6,Z+.78,-30.2,{width:.3}),a("office_notepads",-83.2,Z+.78,-29.8,{width:.3}),li(e,-98.5,Z,-30,Math.PI/2,"pilot-wall",kt.kanban,{w:3.6,h:2,arm:.9}),a("standing_chalkboard_01",-90,Z,-35.2,{height:2}),a("standing_chalkboard_01",-78,Z,-35.2,{height:2}),a("Sofa_01",-70.6,Z,-30,{width:2.8,rotY:-Math.PI/2}),a("modern_coffee_table_01",-72.4,Z,-30,{width:1.2,rotY:Math.PI/2}),a("potted_plant_01",-70.5,Z,-25.5,{height:1.6}),a("anthurium_botany_01",-97.6,Z,-25.4,{height:1.2});for(let A of[-87,-84,-81])is(e,A,Z+4.4,-30,1.9);for(let A of[-90,-78]){B(4.6,2.2,.06,ne.whiteMarble,A,Z+1.7,-35.75,e);for(let W=0;W<24;W++)B(.22,.22,.01,new Fe({color:[16044894,15893634,8701428,10216352][W%4],roughness:1}),A-1.9+W%6*.75+W%2*.1,Z+2.4-Math.floor(W/6)*.45,-35.7,e)}la(e,-84,Z,-25.2,4.6,Math.PI,0);for(let A of[-86,-84,-82])Bl(e,A,Z+1.08,-25.2,Math.PI,"pilot-kanban",kt.kanban);Nt(e,-70,Z,-35.6,0,{w:2.6,h:2.4,n:5}),Kn(e,-95,Z,-24.6,4),Yn.push({id:"pilot",name:"\u5F15\u822A\u9928",sub:"\u5F15\u822A\u5BA4",dept:"project",p:fe,center:[-84,Z,-30],view:[-84,Z+12,-8],seats:[[-87,-27.7],[-81,-27.7],[-87,-32.3],[-81,-32.3]].map(([A,W])=>({x:A,y:Z,z:W,r:W>-30?Math.PI:0}))});let ue=Ri(e,{x:-38,z:22,y:n,w:22,d:14,h:5,walls:"solid",wallMat:ne.plaster,roofH:6,plaque:"\u5951\u6AAF\u9928"});ue.group.children.filter(A=>A.isMesh&&Math.abs(A.position.z-7)<.01&&A.material===ne.plaster).forEach(A=>{A.material=ne.glass,A.castShadow=!1});let be=ue.floorY;{let A=Pt(1,.5,.06,ne.marble,-38,be+.75,26.4,e,{seg:40});Pt(.12,.35,.72,ne.bronze,-38,be+.36,26.4,e);for(let W of[0,Math.PI/2,Math.PI,-Math.PI/2])a("chinese_armchair",-38+Math.sin(W)*1.35,be,26.4+Math.cos(W)*1.35,{height:1.1,rotY:W+Math.PI});a("binder_notebook",-38.2,be+.78,26.3,{width:.32,rotY:.4}),a("wooden_candlestick",-37.6,be+.78,26.6,{height:.25}),a("magnifying_glass_01",-38.5,be+.78,26.7,{width:.16})}for(let A of[-32.5,-30])Nt(e,A,be,28.4,Math.PI,{w:2.4,h:2.2,n:4,frame:We.walnut,fill:.7});let ke=await Os(ue.group,ue,3,{cols:3,gapX:6,cz:-2,screen:"contract",two:!1,props:["binder_notebook","stationery_supplies","magnifying_glass_01"]});for(let A=0;A<7;A++)Nt(e,-46.7+A*2.9,be,15.4,0,{w:2.85,h:4.3,n:8,fill:.97});ca(e,-45,be,25.5,0,{w:2.2,d:1.1,top:We.walnut,pedestal:!0}),a("chinese_armchair",-45,be,26.7,{height:1.15,rotY:Math.PI}),a("vintage_oil_lamp",-45.8,be+.76,25.3,{height:.35}),a("book_encyclopedia_set_01",-44.3,be+.76,25.3,{width:.5}),a("potted_plant_02",-48,be,28,{height:1.4}),a("pachira_aquatica_01",-28,be,28,{height:2}),a("wall_clock",-27.2,be+3,22,{height:.5,rotY:-Math.PI/2}),o(14,5,-38,be,20.5,3812906);for(let A of[-44,-38,-32])is(e,A,be+5,20.5,2);Pi(e,-27.35,be+1.5,21,-Math.PI/2,"contract-wall",kt.contract,3.8,2.1),a("chinese_sofa",-30.5,be,23.6,{width:2.2,rotY:-Math.PI/2}),a("coffee_table_round_01",-32.2,be,23.6,{height:.45}),a("vintage_oil_lamp",-32.2,be+.45,23.6,{height:.3});{let A=new je;A.position.set(-41,be,16.1),A.rotation.x=.13,e.add(A);for(let W of[-.25,.25])B(.05,4.1,.05,We.walnut,W,2.05,0,A);for(let W=0;W<12;W++)B(.5,.03,.04,We.walnut,0,.3+W*.32,0,A)}ci(e,-48.8,be+2.6,22,Math.PI/2,"chart",3.2,2),a("seadogs_compass",-47.6,be,18,{height:1.1}),Yn.push({id:"contract",name:"\u5951\u6AAF\u9928",sub:"\u5951\u6AAF",dept:"intel",p:ue,center:[-38,be,22],view:[-38,be+12,44],seats:ke});let Se=Ri(e,{x:-48,z:52,y:n,w:18,d:14,h:5.5,walls:"solid",wallMat:ne.plaster,roofH:4.2,overhang:2,plaque:"\u9A57\u5716\u9928"});Se.group.children.filter(A=>A.isMesh&&Math.abs(A.position.z-7)<.01&&A.material===ne.plaster).forEach(A=>{A.material=ne.glass,A.castShadow=!1});let He=Ri(e,{x:-48,z:52,y:n+7.4,w:11,d:9,h:3.4,walls:"solid",wallMat:ne.plaster,plinth:.3,roofH:4.5,overhang:1.8,lanterns:!1}),Le=Se.floorY,Pe=await Os(Se.group,Se,7,{cols:4,gapX:3.9,gapZ:4.2,cz:-1.6,w:1.6,screen:"audit",two:!1,props:["magnifying_glass_01","vintage_microscope","clipboard"]});go(e,-48,Le,56.6,0,{w:3.4,d:1.2});{let A=new Te(new yt(3.1,1),ns("lightbox",(W,ce,xe)=>{W.fillStyle="#f7f3ea",W.fillRect(0,0,ce,xe),W.strokeStyle="rgba(208,80,90,.6)",W.lineWidth=3,W.strokeRect(ce*.1,xe*.2,ce*.25,xe*.5),W.strokeRect(ce*.55,xe*.15,ce*.3,xe*.6)},512,168));A.rotation.x=-Math.PI/2,A.position.set(-48,Le+.905,56.6),A.userData.screen=1,e.add(A)}a("steel_frame_shelves_03",-55.5,Le,45.6,{height:2.4}),a("steel_frame_shelves_03",-40.5,Le,45.6,{height:2.4}),Nt(e,-48,Le,45.4,0,{w:5.6,h:2.4,n:5}),ci(e,-56.8,Le+2.6,52,Math.PI/2,"chart",3,1.8),a("calathea_orbifolia_01",-56.2,Le,58.2,{height:1.1}),a("calathea_orbifolia_01",-39.8,Le,58.2,{height:1.1});for(let A of[-52,-44])is(e,A,Le+5.5,51,2.4);Pi(e,-39.35,Le+1.5,51,-Math.PI/2,"audit-wall",kt.audit,3.2,1.8),Kn(e,-53.5,Le,58.4,3),Kn(e,-42.5,Le,58.4,3),Nt(e,-56.6,Le,49,Math.PI/2,{w:2.8,h:2.2,n:4,fill:.6}),Yn.push({id:"audit",name:"\u9A57\u5716\u9928",sub:"\u9A57\u5716\u6AAF",dept:"quality",p:Se,extraRoof:He,center:[-48,Le,52],view:[-48,Le+13,74],seats:Pe});let Ye=B(30,.5,20,ne.koi,46,n+.05,6,e);Ye.receiveShadow=!0;let G=Ri(e,{x:46,z:6,y:n,w:7,d:7,h:3,walls:"shoji",roof:"thatch",plinth:.8,floor:ne.tatami,overhang:1.6}),N=G.floorY;a("chinese_tea_table",46,N,6,{width:1.3}),a("tea_set_01",46,N+.42,6,{width:.55});let k=[[44.8,6],[47.2,6],[46,4.8],[46,7.2]];for(let[A,W]of k)a("chinese_stool",A,N,W,{height:.46,rotY:Math.atan2(46-A,6-W)});ci(e,46,N+1.7,2.75,0,"ink",.9,1.5),a("ceramic_vase_03",46,N,3.1,{height:.55}),a("vintage_oil_lamp",43.2,N,8.8,{height:.4}),a("brass_pot_01",48.7,N,3.3,{height:.3}),a("wicker_basket_01",43.3,N,3.3,{height:.3}),B(2.4,.18,1.6,ne.hinoki,33,n+.6,6,e),Yn.push({id:"tea",name:"\u8336\u5BA4",sub:"\u9326\u9BC9\u6C60\u4E0A",p:G,center:[46,N,6],view:[46,N+9,20],rest:k.map(([A,W])=>({x:A,y:N,z:W,r:Math.atan2(46-A,6-W),act:"sit",in:"side"}))});let Q=Ri(e,{x:102,z:2,y:n,w:26,d:14,h:4.6,roof:"flat",floor:ne.darkwood,overhang:2.5,lanterns:!1,plaque:"\u9AD4\u80FD\u5BA4"}),z=Q.floorY,ee=new Fe({color:14673642,metalness:1,roughness:.04});B(24,2.6,.06,ee,102,z+1.6,-4.8,e),B(24.2,.08,.1,ne.bronze,102,z+2.95,-4.78,e);{let A=B(11,.03,13.4,ve.rubber,109.5,z+.015,2,e);A.castShadow=!1;let W=B(9.5,.025,2.8,ve.rubberGrey,97.5,z+.013,-2.6,e);W.castShadow=!1}for(let A=0;A<4;A++)Dl(e,90.8+A*1.5,z,-2.4,0,"tm"+A);for(let A=0;A<2;A++)kl(e,97.4+A*1.3,z,-2.8,0);for(let A=0;A<2;A++)Nl(e,100.6+A*1.2,z,-2.2,0);Ol(e,109.6,z,-1.6,0),pm(e,113.6,z,2.2,-Math.PI/2,{span:3.4}),Ul(e,108.2,z,7.9,Math.PI,{n:10}),Fd(e,107,z,4.6,Math.PI/2,0),Fd(e,110,z,4.6,Math.PI/2,.6);for(let A=0;A<4;A++)Fl(e,91.2+A*1.1,z,5.4,0,[3890027,7027530,4873019,5917291][A]);mm(e,96.6,z,3.6,0);{let A=Pt(.24,.24,1.15,We.leather,104.6,z+1.55,6.6,e,{seg:18});B(.02,1.6,.02,ne.blackMetal,104.6,z+2.9,6.6,e)}gm(e,89.5,z,1.6,Math.PI/2),li(e,89.3,z+1.2,6,Math.PI/2,"gym-class",(A,W,ce)=>{A.fillStyle="#0b0d10",A.fillRect(0,0,W,ce),A.fillStyle="#e2bf72",A.font="bold 54px sans-serif",A.fillText("\u6668\u9593\u8AB2\u8868",40,90),A.font="36px sans-serif",A.fillStyle="#d9e4ec",["06:30 \u6668\u8DD1 5 \u516C\u91CC","07:00 \u6838\u5FC3 20 \u5206\u9418","12:10 \u5348\u9593\u98DB\u8F2A","18:30 \u91CD\u8A13\uFF1A\u6DF1\u8E72 5\xD75","21:00 \u4F38\u5C55\u8207\u745C\u4F3D"].forEach((xe,we)=>A.fillText(xe,40,170+we*62))},{w:2.2,h:1.25,arm:0}),a("boombox",89.8,z,8.2,{width:.45}),a("potted_plant_01",114,z,7.8,{height:1.6}),a("calathea_orbifolia_01",89.8,z,-4,{height:1.1}),a("wall_clock",102,z+3.55,-4.7,{height:.5});for(let A of[94,102,110])a("modern_ceiling_lamp_01",A,z+4.4,2,{height:.5});Yn.push({id:"gym",name:"\u5065\u8EAB\u623F",sub:"\u61F8\u5D16\u73BB\u7483\u5C4B",p:Q,center:[102,z,2],view:[102,z+11,24],rest:[[90.8,-2.2,Math.PI,.26],[92.3,-2.2,Math.PI,.26],[93.8,-2.2,Math.PI,.26],[95.3,-2.2,Math.PI,.26],[109.6,-1,Math.PI,.05],[91.2,5.6,Math.PI,0],[92.3,5.6,Math.PI,0],[104.6,5.8,Math.PI,0],[112.6,2.2,Math.PI/2,0],[96.6,4.6,Math.PI,0]].map(([A,W,ce,xe])=>({x:A,y:z+xe,z:W,r:ce,act:xe>.2?"run":"stand",gym:1}))});let ie=new je;ie.position.set(108,n,40),e.add(ie),B(48,1.4,3.1,ne.whiteMarble,0,-.5,-6.45,ie),B(2,1.4,11,ne.whiteMarble,-23,-.5,.6,ie),B(2,1.4,11,ne.whiteMarble,23,-.5,.6,ie),B(48,1.25,1.9,ne.whiteMarble,0,-.575,7.05,ie),B(44,.2,11,ne.poolTile,0,-1.6,.6,ie);for(let A of[-1,1])B(44,1.6,.1,ne.poolTile,0,-.8,.6+A*5.45,ie),B(.1,1.6,11,ne.poolTile,A*21.95,-.8,.6,ie);for(let A=0;A<4;A++)B(3,.25,.4,ne.whiteMarble,-19.5,-.25-A*.3,-4.7+A*.4,ie);let P=zd(ie,44,11,0,.1,.6,{color:4175044,repeat:4});for(let A=0;A<8;A++){let W=B(.5,.06,.04,ne.warmGlow,-18+A*5.2,-.55,-4.84,ie);W.castShadow=!1,Mn.glow.push(W)}B(48,6,1,ne.whiteMarble,0,-3.5,8,ie);for(let A=0;A<8;A++)bm(e,89+A*2.6+(A>3?13:0),n+.2,33.4,0);for(let A of[93,117])vm(e,A,n+.2,31.2);a("stone_fire_pit",128,n+.2,31.6,{width:1.6});for(let A of[104,108,112])Pt(.35,.35,.5,We.oak,A,n+.45,33.6,e),xm(e,A,n+.7,33.6);a("lifebuoy",131.4,n+.2,34,{height:.75,rotY:-Math.PI/2}),Yn.push({id:"pool",name:"\u6CF3\u6C60\u9732\u53F0",sub:"\u7121\u908A\u969B\u6CF3\u6C60",p:{x:108,z:40,w:48,d:16,floorY:n+.2,group:ie,roof:null},center:[108,n,40],view:[108,n+12,66],rest:[[96,39,.02,"swim"],[110,41.5,.02,"swim"],[120,38.5,.02,"swim"],...[89,94.2,115,117.6].map(A=>[A+.12,33.5,.2,"sit"]),[128,30.2,.2,"stand"]].map(([A,W,ce,xe])=>({x:A,y:n+ce,z:W,r:xe==="swim"||xe==="sit"?Math.PI/2:Math.PI,act:xe,in:"front"}))});let T=Ri(e,{x:106,z:-64,y:t,w:32,d:16,h:4.2,walls:"shoji",floor:ne.tatami,roofH:6,plaque:"\u5BA2\u623F"}),q=T.floorY,pe=[ve.throwA,ve.throwB,ve.throwC];[95.33,106,116.67].forEach((A,W)=>{o(4.2,4.6,A,q,-69.6,[9075302,6122355,8022618][W]),Cl(e,A,q,-70.4,0,{w:2,l:2.15,throwMat:pe[W]});for(let ce of[-1,1])Ll(e,A+ce*1.75,q,-71.3,0);ci(e,A,q+2.55,-71.85,0,W===1?"gold":"ink",2.6,1),dm(e,A-4.95,q,-68.2,Math.PI/2,{w:2.6,h:2.6}),a("ArmChair_01",A+3.6,q,-66.2,{height:1,rotY:-Math.PI*.8}),a("side_table_tall_01",A+4.4,q,-67.2,{height:.65}),a("vintage_oil_lamp",A+4.4,q+.65,-67.2,{height:.32}),ca(e,A-3.4,q,-62.2,Math.PI,{w:1.4,d:.6,top:We.walnut}),a("dining_chair_02",A-3.4,q,-63,{height:1}),a("desk_lamp_arm_01",A-3.9,q+.76,-62.1,{height:.45,rotY:2.4}),a(["potted_plant_04","calathea_orbifolia_01","anthurium_botany_01"][W],A+4.6,q,-71.2,{height:1.1}),a("vintage_suitcase",A-1.4,q,-66.6,{width:.75,rotY:.3}),is(e,A,q+4.2,-66,1.6),Us(e,A+2.3,q,-62.6,Math.PI,[4866104,3688016,4603962][W])});for(let A of[100.67,111.33])B(.16,4.2,11.5,ne.cedar,A,q+2.1,-66.25,e);for(let A=0;A<3;A++)a("ArmChair_01",95.33+A*10.67,q,-58.2,{height:1,rotY:Math.PI});a("wicker_basket_01",120.5,q,-58,{height:.4}),a("chinese_sofa",121,q,-61,{width:2.2,rotY:-Math.PI/2});let me=new je;me.position.set(128,t,-34),e.add(me);let ge=new Te(new bn(6,6.4,1.2,28),ne.rock);ge.position.y=.3,ge.receiveShadow=!0,me.add(ge),zd(me,10.6,10.6,0,.92,0,{color:7317920,round:!0,repeat:3,opacity:.85});for(let A=0;A<10;A++){let W=A/10*Math.PI*2;zt(me,"rock_moss_set_01",{pos:[Math.cos(W)*5.9,.9,Math.sin(W)*5.9],height:.6,rotY:W})}return Yn.push({id:"guest",name:"\u5BA2\u623F\u30FB\u6E6F\u5C4B",sub:"\u53F3\u7FFC",p:T,center:[106,q,-64],view:[112,q+14,-34],rest:[[95.33,-69.5,0,"sleep",95.33],[106,-69.5,0,"sleep",106],[116.67,-69.5,0,"sleep",116.67],[98.93,-66.2,-Math.PI*.8,"sit"],[125.4,-35.2,.6,"soak"],[130,-32.8,3.4,"soak"]].map(([A,W,ce,xe,we])=>({x:A,y:W>-40?t+.92:q,z:W,r:ce,act:xe,in:"front",via:we?[we,-59]:null}))}),[-6,6].forEach(A=>B(1.6,7,1.6,ne.bronze,A,n+3.5,38,e)),B(14,1,1.4,ne.bronze,0,n+7.2,38,e),{root:e,halls:Yn}}async function _m(i,e){for(let[t,,n]of e){if(!vn(t,n,Ai))continue;let s=Id(t,n);await zt(i,"wooden_lantern_01",{pos:[t,s,n],height:1.6});let r=B(.32,.32,.32,ne.warmGlow,t,s+1.05,n,i);r.castShadow=!1,Mn.glow.push(r)}}var We={};function Sm(){Object.assign(We,{walnut:ne.darkwood.clone(),leather:new Fe({color:3810328,roughness:.55}),green:new Fe({color:2046508,roughness:.7}),bezel:new Fe({color:789776,roughness:.35,metalness:.6}),oak:ne.hinoki.clone(),linen:new Fe({color:15261904,roughness:1}),felt:new Fe({color:2371642,roughness:1})}),We.walnut.color.set(5913384),We.walnut.roughness=.45,We.oak.color.set(14268812)}var ss=(i,e,t,n,s)=>{let r=new je;return r.position.set(e,t,n),r.rotation.y=s,i.add(r),r};function ca(i,e,t,n,s=0,{w:r=1.8,d:a=.8,top:o=We.walnut,legs:c=ne.blackMetal,pedestal:l=!1}={}){let h=ss(i,e,t,n,s),u=.76;if(B(r,.05,a,o,0,u-.025,0,h),l){for(let d of[-1,1]){B(.5,u-.05,a-.06,o,d*(r/2-.27),(u-.05)/2,0,h);for(let f=0;f<3;f++)B(.36,.015,.02,ne.bronze,d*(r/2-.27),.16+f*.2,a/2-.02,h)}B(r-1.1,.4,.03,o,0,u-.25,-a/2+.04,h),B(r*.5,.006,a*.55,We.leather,0,u+.003,.02,h)}else{for(let d of[-1,1])B(.04,u-.05,.04,c,d*(r/2-.08),(u-.05)/2,a/2-.08,h),B(.04,u-.05,.04,c,d*(r/2-.08),(u-.05)/2,-a/2+.08,h),B(.04,.04,a-.16,c,d*(r/2-.08),.12,0,h);B(r-.2,.06,.03,c,0,u-.09,-a/2+.1,h)}return h}function li(i,e,t,n,s,r,a,{w:o=.62,h:c=.38,arm:l=.2}={}){let h=ss(i,e,t,n,s);B(.22,.015,.16,We.bezel,0,.008,0,h),B(.04,l+c/2,.03,We.bezel,0,(l+c/2)/2,-.03,h),B(o+.03,c+.03,.03,We.bezel,0,l+c/2,0,h);let u=new Te(new yt(o,c),ns(r,a));return u.position.set(0,l+c/2,.016),h.add(u),u.userData.screen=1,h}function Bl(i,e,t,n,s,r,a){let o=ss(i,e,t,n,s);B(.34,.016,.23,We.bezel,0,.008,0,o);let c=new je;c.position.set(0,.016,-.115),c.rotation.x=-.28,o.add(c),B(.34,.22,.01,We.bezel,0,.11,0,c);let l=new Te(new yt(.31,.19),ns(r,a,640,400));return l.position.set(0,.112,.006),c.add(l),o}var xo=[],Mm=[5971743,2046555,2902570,7031327,3811914,9071162,14208436,1842204,8007466,3231834,10124111,4864554],wm=7,Fs=()=>(wm=wm*16807%2147483647)/2147483647;function Nt(i,e,t,n,s,{w:r=3,h:a=3.2,d:o=.42,n:c=6,frame:l=We.walnut,fill:h=.9}={}){let u=ss(i,e,t,n,s);i.updateMatrixWorld(!0),u.updateMatrixWorld(!0),B(r,a,.03,l,0,a/2,-o/2+.015,u);for(let b of[-1,1])B(.04,a,o,l,b*(r/2-.02),a/2,0,u);let d=Math.max(1,Math.round(r/.9)),f=(r-.04)/d;for(let b=1;b<d;b++)B(.03,a,o,l,-r/2+.02+b*f,a/2,0,u);let g=(a-.1)/c;for(let b=0;b<=c;b++)B(r,.035,o,l,0,.05+b*g,0,u);let v=new Re,m=new Ft,p=new R,x=new R;for(let b=0;b<c;b++)for(let y=0;y<d;y++){if(Fs()>h)continue;let S=-r/2+.04+y*f+.02,w=S+f-.06,E=.07+b*g;for(;S<w;){let L=.025+Fs()*.035,_=Math.min(g-.06,.2+Fs()*.14),M=o-.06-Fs()*.06;if(S+L>w)break;let O=Fs()<.05?.25:0;x.set(S+L/2,E+_/2,.01),m.setFromAxisAngle(new R(0,0,1),O),p.set(L,_,M),v.compose(x,m,p).premultiply(u.matrixWorld),xo.push([v.clone(),Mm[Math.floor(Fs()*Mm.length)]]),S+=L+(Fs()<.08?.12:.002)}}return u}function Em(i){if(!xo.length)return;let e=new Fe({roughness:.75}),t=new En(new nn(1,1,1),e,xo.length),n=new Ae;xo.forEach(([s,r],a)=>{t.setMatrixAt(a,s),t.setColorAt(a,n.set(r).offsetHSL(0,0,(Fs()-.5)*.08))}),t.castShadow=!1,t.receiveShadow=!0,t.computeBoundingSphere(),t.name="books",i.add(t),xo.length=0}var Gd={};function iw(i){if(Gd[i])return Gd[i];let e=document.createElement("canvas");e.width=1024,e.height=640;let t=e.getContext("2d");if(i==="ink"){t.fillStyle="#efe6d2",t.fillRect(0,0,1024,640);for(let s=0;s<4;s++){t.fillStyle=`rgba(30,32,36,${.18+s*.17})`,t.beginPath(),t.moveTo(0,640);let r=250+s*70;for(let a=0;a<=1024;a+=16)r+=Math.sin(a*.013+s*2)*6+Math.sin(a*.051+s)*4-0,t.lineTo(a,r-Math.max(0,120-Math.abs(a-300-s*140)*.5)*(s<2?1:.4));t.lineTo(1024,640),t.fill(),t.fillStyle="rgba(239,230,210,.55)",t.fillRect(0,300+s*70,1024,22)}t.fillStyle="#c4302b",t.fillRect(900,60,46,46),t.fillStyle="#efe6d2",t.font="bold 30px serif",t.fillText("\u9328",908,94),t.fillStyle="#222",t.font='44px "Noto Serif TC",serif',["\u842C","\u9328","\u5B9A","\u9727"].forEach((s,r)=>t.fillText(s,960,170+r*52))}else if(i==="gold"){t.fillStyle="#16181c",t.fillRect(0,0,1024,640);for(let s=0;s<9;s++)t.strokeStyle=`rgba(226,191,114,${.25+s*.07})`,t.lineWidth=2+s,t.beginPath(),t.arc(520+s*12,760,260+s*46,Math.PI*1.1,Math.PI*1.85),t.stroke();t.fillStyle="#e2bf72",t.beginPath(),t.arc(760,200,60,0,7),t.fill()}else{t.fillStyle="#e9dfc6",t.fillRect(0,0,1024,640),t.strokeStyle="rgba(80,60,40,.35)";for(let s=0;s<1024;s+=64)t.beginPath(),t.moveTo(s,0),t.lineTo(s,640),t.stroke();for(let s=0;s<640;s+=64)t.beginPath(),t.moveTo(0,s),t.lineTo(1024,s),t.stroke();t.fillStyle="#b9a27a",t.beginPath(),t.ellipse(520,330,220,120,.2,0,7),t.fill(),t.strokeStyle="#6b4a2a",t.lineWidth=3,t.stroke(),t.strokeStyle="#7a2f2a",t.lineWidth=2;for(let s=0;s<16;s++)t.beginPath(),t.moveTo(160,480),t.lineTo(160+Math.cos(s/16*6.283)*110,480+Math.sin(s/16*6.283)*110),t.stroke()}let n=new Dt(e);return n.colorSpace=tt,n.anisotropy=8,Gd[i]=new Fe({map:n,roughness:.85})}function ci(i,e,t,n,s,r="ink",a=2.4,o=1.5){let c=ss(i,e,t,n,s);B(a+.16,o+.16,.05,ne.bronze,0,0,0,c);let l=new Te(new yt(a,o),iw(r));return l.position.z=.03,c.add(l),c}function bo(i,e,t,n,s,{w:r=4.2,d:a=1.3}={}){let o=ss(i,e,t,n,s);B(r,.06,a,ne.marble,0,.75,0,o),B(r-.1,.06,a-.1,We.walnut,0,.69,0,o);for(let c of[-1,1])B(.12,.66,a*.7,We.walnut,c*(r/2-.5),.33,0,o),B(.5,.05,a*.8,We.walnut,c*(r/2-.5),.025,0,o);return B(r-1.2,.08,.08,We.walnut,0,.25,0,o),o}function go(i,e,t,n,s,{w:r=2.2,d:a=.8,h:o=.9}={}){let c=ss(i,e,t,n,s);B(r,.07,a,We.oak,0,o-.035,0,c),B(r-.1,.03,a-.1,We.oak,0,.18,0,c);for(let l of[-1,1])for(let h of[-1,1])B(.06,o-.07,.06,ne.blackMetal,l*(r/2-.06),(o-.07)/2,h*(a/2-.06),c);return c}function Bd(i,e,t,n,s){let r=ss(i,e,t,n,s);for(let o of[-1,1])B(.05,.9,.05,We.oak,o*.55,.45,.25,r),B(.05,.9,.05,We.oak,o*.55,.45,-.25,r);let a=new je;return a.position.set(0,.95,0),a.rotation.x=.35,r.add(a),B(1.3,.04,.85,We.oak,0,0,0,a),B(.9,.005,.6,We.linen,0,.025,0,a),r}function is(i,e,t,n,s=1.2){let r=ss(i,e,t,n,0);B(.012,s,.012,ne.blackMetal,0,-s/2,0,r);let a=new Te(new xn(.22,.24,18,1,!0),ne.blackMetal);a.position.y=-s-.1,r.add(a);let o=new Te(new Gn(.07,10,8),ne.warmGlow);return o.position.y=-s-.17,r.add(o),Mn.glow.push(o),r}function Tm(i,e){i.updateMatrixWorld(!0);let t=new Set;e.forEach(a=>a&&a.traverse(o=>t.add(o)));let n=new Map,s=[];i.traverse(a=>{if(!a.isMesh||a.isInstancedMesh||a.isSkinnedMesh||t.has(a)||a.userData.screen)return;let o=a.material;if(Array.isArray(o)||!o.isMeshStandardMaterial||o.transparent||a.material.clippingPlanes)return;let c=a.geometry;if(c.morphAttributes&&Object.keys(c.morphAttributes).length)return;let l=Object.keys(c.attributes).sort().join(",");if(!c.attributes.normal)return;let h=o.uuid+"|"+l+"|"+a.castShadow+a.receiveShadow+"|"+!!c.index;n.has(h)||n.set(h,{m:o,cast:a.castShadow,recv:a.receiveShadow,list:[]}),n.get(h).list.push(a),s.push(a)});let r=0;for(let{m:a,cast:o,recv:c,list:l}of n.values()){if(l.length<2)continue;let h=l.map(f=>{let g=f.geometry.clone();return g.applyMatrix4(f.matrixWorld),g}),u=sw(h);if(!u)continue;let d=new Te(u,a);d.castShadow=o,d.receiveShadow=c,i.add(d),l.forEach(f=>f.parent&&f.parent.remove(f)),r+=l.length}return r}function sw(i){let e=Object.keys(i[0].attributes),t=!!i[0].index,n=new lt,s=0,r=0;i.forEach(a=>{s+=a.attributes.position.count,t&&(r+=a.index.count)});for(let a of e){let o=i[0].attributes[a].itemSize,c=new Float32Array(s*o),l=0;for(let h of i){let u=h.attributes[a];if(!u||u.itemSize!==o)return null;for(let d=0;d<u.count;d++)for(let f=0;f<o;f++)c[l++]=u.getComponent(d,f)}n.setAttribute(a,new xt(c,o))}if(t){let a=new Uint32Array(r),o=0,c=0;for(let l of i){for(let h=0;h<l.index.count;h++)a[o++]=l.index.getX(h)+c;c+=l.attributes.position.count}n.setIndex(new xt(a,1))}return n.computeBoundingSphere(),n.computeBoundingBox(),n}var dr={tex:2,aniso:8},rw={},j={cream:16051420,cream2:15260610,wall:16249059,black:2762545,ink:1907490,purple:10124246,lav:13219315,skin:16374987,gold:15254378,white:16513266,sage:10272677,sage2:8365452,wood:13212525,wood2:10252880,teal:4643264,grey:9144214,pink:15967940,brown:7228219,silver:13225174,red:14900586,sky:10274800},aw=[{id:"boss",name:"\u5927\u638C\u9328",post:"\u8001\u95C6",dept:"direct",lead:1,hair:"spiky",hc:j.ink,outfit:"jacket",top:j.black,hat:"captain",prop:"wheel"},{id:"secretary",name:"\u638C\u5C5C\u66F8\u8A18",post:"\u79D8\u66F8",dept:"direct",hair:"bun",hc:j.ink,outfit:"hoodie",top:j.cream,glasses:1,prop:"lantern"},{id:"awakener",name:"\u9EDE\u58A8\u5E2B",post:"\u5DE5\u4F5C\u5BA4\u7BA1\u7406",dept:"direct",lead:1,hair:"long",hc:j.lav,outfit:"robe",top:j.purple,prop:"orb"},{id:"manager",name:"\u5F15\u822A\u4EE4",post:"\u5C08\u6848\u7D93\u7406",dept:"project",lead:1,hair:"short",hc:j.ink,outfit:"jacket",top:j.purple,hat:"cap",prop:"flag"},{id:"product",name:"\u554F\u9727\u4EBA",post:"\u7522\u54C1\u7D93\u7406",dept:"project",hair:"bob",hc:j.ink,outfit:"hoodie",top:j.white,prop:"qsign"},{id:"proposal",name:"\u8AAA\u5951\u4F7F",post:"\u63D0\u6848\u9867\u554F",dept:"project",hair:"short",hc:j.brown,outfit:"jacket",top:j.cream,prop:"scroll"},{id:"support",name:"\u95DC\u53E3\u5B88",post:"\u5BA2\u670D",dept:"project",hair:"bob",hc:j.purple,outfit:"hoodie",top:j.cream,hat:"headset",prop:"mug"},{id:"architect",name:"\u7E6A\u754C\u5E2B",post:"\u67B6\u69CB\u5E2B",dept:"rnd",lead:1,hair:"spiky",hc:j.grey,outfit:"jacket",top:j.black,glasses:1,prop:"blueprint"},{id:"frontend",name:"\u5C55\u5716\u5320",post:"\u524D\u7AEF\u5DE5\u7A0B\u5E2B",dept:"rnd",hair:"spiky",hc:j.ink,outfit:"hoodie",top:j.lav,hat:"bandana",prop:"sail"},{id:"builder",name:"\u9444\u6A01\u5320",post:"\u5F8C\u7AEF\u5DE5\u7A0B\u5E2B",dept:"rnd",hair:"short",hc:j.ink,outfit:"hoodie",top:j.black,hat:"hardhat",prop:"wrench"},{id:"gatekeeper",name:"\u95DC\u5370\u53F8",post:"\u5B88\u9580\u54E1",dept:"quality",lead:1,hair:"long",hc:j.ink,outfit:"robe",top:j.black,hat:"tall",prop:"seal"},{id:"inventory",name:"\u9EDE\u5C5C\u5E2B",post:"\u76E4\u9EDE\u54E1",dept:"quality",hair:"bun",hc:j.brown,outfit:"hoodie",top:j.cream,prop:"clipboard"},{id:"verifier",name:"\u5C0D\u8DE1\u5E2B",post:"\u6838\u9A57\u54E1",dept:"quality",hair:"bob",hc:j.white,outfit:"jacket",top:j.purple,monocle:1,prop:"mirror"},{id:"tester",name:"\u8E29\u9727\u5320",post:"\u6E2C\u8A66\u54E1",dept:"quality",hair:"spiky",hc:j.brown,outfit:"hoodie",top:j.white,hat:"goggles",prop:"flask"},{id:"reviewer",name:"\u9A57\u58A8\u5E2B",post:"\u5BE9\u67E5\u54E1",dept:"quality",hair:"short",hc:j.ink,outfit:"jacket",top:j.black,glasses:1,prop:"magnifier"},{id:"legal",name:"\u523B\u5951\u4EBA",post:"\u5408\u7D04\u8207\u6CD5\u9075",dept:"quality",hair:"long",hc:j.brown,outfit:"robe",top:j.cream,glasses:1,prop:"scroll"},{id:"ux",name:"\u91CF\u6B65\u5E2B",post:"\u9AD4\u9A57\u8A2D\u8A08\u5E2B",dept:"design",lead:1,hair:"bob",hc:j.ink,outfit:"jacket",top:j.cream,hat:"beret",prop:"pencil"},{id:"artist",name:"\u5F69\u5716\u5E2B",post:"\u8996\u89BA\u8A2D\u8A08\u5E2B",dept:"design",hair:"spiky",hc:j.purple,outfit:"hoodie",top:j.white,hat:"bandana",prop:"brush"},{id:"copywriter",name:"\u984C\u7C64\u4EBA",post:"\u6587\u6848",dept:"design",hair:"long",hc:j.ink,outfit:"hoodie",top:j.lav,prop:"quill"},{id:"growth",name:"\u63D2\u65D7\u4EBA",post:"\u6210\u9577\u884C\u92B7",dept:"design",hair:"bun",hc:j.purple,outfit:"hoodie",top:j.cream,prop:"skylantern"},{id:"analyst",name:"\u6578\u6F02\u4EBA",post:"\u8CC7\u6599\u5206\u6790\u5E2B",dept:"intel",lead:1,hair:"short",hc:j.white,outfit:"jacket",top:j.black,glasses:1,prop:"chart"},{id:"researcher",name:"\u9060\u93E1\u5BA2",post:"\u7814\u7A76\u54E1",dept:"intel",hair:"spiky",hc:j.ink,outfit:"hoodie",top:j.purple,hat:"cap",prop:"telescope"},{id:"finance",name:"\u79E4\u5951\u5E2B",post:"\u8CA1\u52D9\u5206\u6790\u5E2B",dept:"intel",hair:"bob",hc:j.ink,outfit:"jacket",top:j.cream,glasses:1,prop:"scale"},{id:"composer",name:"\u807D\u9727\u5E2B",post:"\u97F3\u6A02\u5275\u4F5C\u5E2B",dept:"design",hair:"long",hc:j.purple,outfit:"hoodie",top:j.black,hat:"headphones",prop:"note"},{id:"fin-chief",name:"\u89C0\u6F02\u4EE4",post:"\u91D1\u878D\u8FA6\u516C\u5BA4\u4E3B\u4EFB",dept:"fin",lead:1,hair:"short",hc:j.grey,outfit:"jacket",top:j.black,glasses:1,prop:"chart"},{id:"fin-model",name:"\u79E4\u5CF6\u5320",post:"\u4F30\u503C\u5EFA\u6A21\u5E2B",dept:"fin",hair:"bob",hc:j.ink,outfit:"jacket",top:j.cream,glasses:1,prop:"scale"},{id:"fin-research",name:"\u9EDE\u5CF6\u5BA2",post:"\u80A1\u7968\u7814\u7A76\u54E1",dept:"fin",hair:"spiky",hc:j.lav,outfit:"hoodie",top:j.purple,prop:"telescope"}],Bt=Math.PI*2,Ci=(i,e)=>i+Math.random()*(e-i);function jd(i){let e=2166136261;for(let t=0;t<i.length;t++)e^=i.charCodeAt(t),e=Math.imul(e,16777619);return(e>>>0)/4294967295}var ha=new Map;function se(i,e={}){let t="c"+i+JSON.stringify(e);return ha.has(t)||ha.set(t,new Fe({color:i,roughness:e.r??.82,metalness:e.m??0,emissive:e.e??0,emissiveIntensity:e.ei??1,transparent:!!e.t,opacity:e.op??1})),ha.get(t)}function Li(i,e){let t="f"+i;return ha.has(t)||ha.set(t,new wt({color:i,roughness:1,sheen:1,sheenRoughness:.45,sheenColor:new Ae(e??16777215)})),ha.get(t)}var vS=new Fe({color:10328739,roughness:1}),yS=new Fe({color:16052984,roughness:1,emissive:10131112,emissiveIntensity:.25}),Vd=new Map;function Ot(i,e,t,n=.06){n=Math.min(n,i/2-.001,e/2-.001,t/2-.001);let s=[i,e,t,n].map(g=>g.toFixed(3)).join(",");if(Vd.has(s))return Vd.get(s);let r=n>=.1?6:4,a=new nn(1,1,1,r,r,r),o=a.attributes.position,c=a.attributes.normal,l=[i/2,e/2,t/2],h=l.map(g=>g-n),u=new R,d=new R,f=(g,v)=>{let m=Math.abs(g);return Math.sign(g)*(m<=.25?m/.25*h[v]:h[v]+(m-.25)/.25*n)};for(let g=0;g<o.count;g++)u.set(f(o.getX(g),0),f(o.getY(g),1),f(o.getZ(g),2)),d.set(As.clamp(u.x,-h[0],h[0]),As.clamp(u.y,-h[1],h[1]),As.clamp(u.z,-h[2],h[2])),u.sub(d),u.lengthSq()>1e-12&&(u.normalize(),c.setXYZ(g,u.x,u.y,u.z),u.multiplyScalar(n)),u.add(d),o.setXYZ(g,u.x,u.y,u.z);return Vd.set(s,a),a}function Fn(i,e=.08,t=7,n=0){let s=i.attributes.position;for(let r=0;r<s.count;r++){let a=s.getX(r),o=s.getY(r),c=s.getZ(r),l=1+e*(Math.sin(a*t+1.3+n)*Math.sin(o*t*1.1+.7+n*2)*Math.sin(c*t*.9+2.1+n*3)+.5*Math.sin(a*t*2.3+n)*Math.sin(c*t*2.1));s.setXYZ(r,a*l,o*l,c*l)}return i.computeVertexNormals(),i}function $e(i,e,t=0,n=0,s=0,r){let a=new Te(i,e);return a.position.set(t,n,s),a.castShadow=!0,a.receiveShadow=!0,r&&r.add(a),a}var nt=(i,e=20,t=14)=>new Gn(i,e,t),Ue=(i,e,t,n=20)=>new bn(i,e,t,n),vo=(i,e)=>new zc(i,e,6,14);function ow(i,e=.06,t=.03){let n=new Hc(i,{depth:e,bevelEnabled:!0,bevelThickness:t,bevelSize:t,bevelSegments:4,curveSegments:16});return n.center(),n}function cw(i=1,e=5){let t=new Ji;for(let n=0;n<=e*2;n++){let s=n%2?.45*i:i,r=n/(e*2)*Bt+Math.PI/2,a=Math.cos(r)*s,o=Math.sin(r)*s;n?t.lineTo(a,o):t.moveTo(a,o)}return t}function Am(i,e,t){let n=dr.tex,s=document.createElement("canvas");s.width=Math.round(i*n),s.height=Math.round(e*n);let r=s.getContext("2d");r.scale(n,n),r.lineCap="round",r.lineJoin="round",t(r,i,e);let a=new Dt(s);return a.colorSpace=tt,a.anisotropy=dr.aniso,a}var rs="#1d1a24",lw=1907236;function Wd(i,e,t,n,s){i.beginPath();for(let r=0;r<=10;r++){let a=r%2?n*.45:n,o=r/10*Bt-Math.PI/2;i.lineTo(e+Math.cos(o)*a,t+Math.sin(o)*a)}i.closePath(),i.fillStyle=s,i.fill()}function Rm(i,e,t,n,s,r,a,o){i.font=`900 ${s}px ${o||'"Noto Sans TC","WenQuanYi Zen Hei",sans-serif'}`,i.textAlign="center",i.textBaseline="middle",a&&(i.lineWidth=s*.16,i.strokeStyle=a,i.strokeText(e,t,n)),i.fillStyle=r,i.fillText(e,t,n)}var Pm={calm:{e:"normal",m:"smile"},focus:{e:"normal",m:"flat",br:"det"},fire:{e:"fire",m:"grin",br:"det"},joy:{e:"happy",m:"open",bl:1},think:{e:"half",m:"small"},side:{e:"side",m:"wavy"},teary:{e:"teary",m:"wavy",bl:1},star:{e:"star",m:"open",bl:1},doze:{e:"closed",m:"small"},sleep:{e:"closed",m:"small",bl:1},dot:{e:"dot",m:"flat"},dead:{e:"dead",m:"open",gl:1},panic:{e:"white",m:"scream",br:"sad"},shock:{e:"white",m:"scream"},angry:{e:"angry",m:"teeth",br:"angry",red:1},cross:{e:"cross",m:"wavy"},spiral:{e:"spiral",m:"wavy"},shy:{e:"happy",m:"cat",bl:2},smug:{e:"half",m:"smirk",br:"up"},cry:{e:"cry",m:"wail",br:"sad",gl:1},pray:{e:"star",m:"small",bl:1},tired:{e:"tired",m:"wavy"},yum:{e:"happy",m:"cat",bl:1},flat:{e:"normal",m:"flat"},smile:{e:"happy",m:"smile"},tsun:{e:"side",m:"frown",bl:2,br:"angry"},white:{e:"white",m:"open",gl:1},stone:{e:"dot",m:"flat"},love:{e:"heart",m:"open",bl:1},wink:{e:"wink",m:"tongue",bl:1},kira:{e:"kira",m:"w",bl:1},meh:{e:"line",m:"flat"},pout:{e:"side",m:"pout",bl:1},smug2:{e:"half",m:"w",br:"up"}};var qd=[["#3a2a5c","#8a6cc9"],["#173f4a","#3fc6b4"],["#4a2a12","#e0a23c"],["#4a1a2e","#e07aa0"],["#14284f","#5b9cf0"],["#23361a","#86c25a"]];function hw(i,e,t,n){i.beginPath(),i.moveTo(e,t+n*.9),i.bezierCurveTo(e-n*1.6,t-n*.1,e-n*.7,t-n*1.3,e,t-n*.45),i.bezierCurveTo(e+n*.7,t-n*1.3,e+n*1.6,t-n*.1,e,t+n*.9),i.closePath()}var ur=384,Hl=212;function uw(i,e,t,n,s=qd[0]){i.setTransform(dr.tex,0,0,dr.tex,0,0),i.clearRect(0,0,ur,Hl);let r=[ur*.335,ur*.665],a=Hl*.5,o=30,c=40;(e.bl||e.red)&&[ur*.2,ur*.8].forEach(d=>{if(i.fillStyle=e.red?"rgba(240,80,90,.45)":"rgba(255,130,160,.45)",i.beginPath(),i.ellipse(d,a+46,30,15,0,0,Bt),i.fill(),e.bl===2){i.strokeStyle="rgba(220,70,110,.8)",i.lineWidth=3;for(let f=0;f<3;f++)i.beginPath(),i.moveTo(d-14+f*10,a+52),i.lineTo(d-6+f*10,a+38),i.stroke()}});let l=e.e;t&&["normal","side","fire","half","tired","teary","kira"].includes(l)&&(l="closed"),i.lineWidth=7,i.strokeStyle=rs,i.fillStyle=rs,r.forEach((d,f)=>{let g=f?1:-1,v=l;switch(l==="wink"&&(v=f?"happy":"normal"),v){case"normal":case"side":case"fire":case"teary":case"half":case"tired":case"angry":case"kira":{let m=l==="side"?14:0,p=i.createLinearGradient(0,a-c,0,a+c);p.addColorStop(0,"#120f1a"),p.addColorStop(.62,l==="fire"?"#7a2f10":s[0]),p.addColorStop(1,l==="fire"?"#ff9a3c":s[1]),i.fillStyle=p,i.beginPath(),i.ellipse(d+m,a,o,c,0,0,Bt),i.fill(),i.fillStyle="rgba(10,8,16,.75)",i.beginPath(),i.ellipse(d+m,a-2,o*.42,c*.5,0,0,Bt),i.fill(),i.lineWidth=3,i.strokeStyle="rgba(10,8,16,.8)",i.beginPath(),i.ellipse(d+m,a,o,c,0,0,Bt),i.stroke(),i.lineWidth=7,i.strokeStyle=rs,i.fillStyle=l==="fire"?"#ffe9a0":"#fff",i.beginPath(),i.ellipse(d+m-10,a-15,11,13,0,0,Bt),i.fill(),i.beginPath(),i.arc(d+m+10,a+16,5,0,Bt),i.fill(),l==="kira"&&(Wd(i,d+m+9,a-20,9,"#fff"),Wd(i,d+m-12,a+18,6,"#fff"),i.fillStyle="rgba(255,255,255,.35)",i.beginPath(),i.ellipse(d+m,a+20,o*.7,10,0,0,Bt),i.fill()),l!=="half"&&l!=="tired"&&(i.fillStyle=rs,i.beginPath(),i.ellipse(d+m,a-c+4,o+5,9,0,Math.PI,Bt),i.fill(),i.beginPath(),i.moveTo(d+m+g*(o-2),a-c+4),i.quadraticCurveTo(d+m+g*(o+12),a-c-2,d+m+g*(o+16),a-c-12),i.lineTo(d+m+g*(o+6),a-c+10),i.fill()),l==="teary"&&(i.fillStyle="rgba(160,215,255,.85)",i.beginPath(),i.ellipse(d,a+c-6,o+2,10,0,0,Math.PI),i.fill(),i.fillStyle="#fff",i.beginPath(),i.arc(d-4,a-4,6,0,Bt),i.fill()),(l==="half"||l==="tired")&&(i.fillStyle="#f9dccb",i.fillRect(d-o-4,a-c-4,o*2+8,c*(l==="tired"?1.05:.9)),i.strokeStyle=rs,i.beginPath(),i.moveTo(d-o-2,a-c*(l==="tired"?-.05:.1)),i.lineTo(d+o+2,a-c*(l==="tired"?-.05:.1)),i.stroke()),l==="tired"&&(i.strokeStyle="rgba(110,80,140,.6)",i.lineWidth=4,i.beginPath(),i.arc(d,a+c+2,o*.8,.2*Math.PI,.8*Math.PI),i.stroke()),l==="angry"&&(i.fillStyle="#f9dccb",i.beginPath(),i.moveTo(d-o-4,a-c-4),i.lineTo(d+o+4,a-c-4),i.lineTo(d+g*-1*(o+4),a-c*.05),i.closePath(),i.fill());break}case"closed":i.beginPath(),i.arc(d,a-4,o*.8,.15*Math.PI,.85*Math.PI),i.stroke();break;case"happy":i.beginPath(),i.arc(d,a+10,o*.8,1.15*Math.PI,1.85*Math.PI),i.stroke();break;case"star":Wd(i,d,a,38,"#ffcf3a"),i.lineWidth=4,i.stroke(),i.fillStyle="#fff",i.beginPath(),i.arc(d-8,a-8,6,0,Bt),i.fill();break;case"dot":i.beginPath(),i.arc(d,a,7,0,Bt),i.fill();break;case"dead":i.beginPath(),i.moveTo(d-o,a-6),i.lineTo(d+o,a-6),i.stroke(),i.beginPath(),i.ellipse(d,a+4,o*.8,12,0,0,Math.PI),i.fillStyle="#fff",i.fill(),i.stroke(),i.fillStyle=rs,i.beginPath(),i.arc(d,a+6,5,0,Bt),i.fill();break;case"white":i.fillStyle="#fff",i.beginPath(),i.ellipse(d,a,o+2,c+2,0,0,Bt),i.fill(),i.stroke(),i.fillStyle=rs,i.beginPath(),i.arc(d,a,4,0,Bt),i.fill();break;case"cross":i.beginPath(),i.moveTo(d-g*22,a-22),i.lineTo(d+g*18,a),i.lineTo(d-g*22,a+22),i.stroke();break;case"spiral":{i.lineWidth=4,i.beginPath();for(let m=0;m<5*Math.PI;m+=.2){let p=m*2.6;i.lineTo(d+Math.cos(m+n*6*g)*p,a+Math.sin(m+n*6*g)*p)}i.stroke();break}case"heart":hw(i,d,a+2,30),i.fillStyle="#ff5a8a",i.fill(),i.lineWidth=4,i.stroke(),i.fillStyle="#fff",i.beginPath(),i.ellipse(d-11,a-9,6,8,-.5,0,Bt),i.fill(),i.lineWidth=7;break;case"line":i.lineWidth=8,i.beginPath(),i.moveTo(d-o,a+2),i.lineTo(d+o,a+2),i.stroke(),i.lineWidth=4,i.beginPath(),i.moveTo(d-o*.8,a-12),i.lineTo(d+o*.8,a-12),i.stroke(),i.lineWidth=7;break;case"cry":i.beginPath(),i.arc(d,a-4,o*.8,.15*Math.PI,.85*Math.PI),i.stroke(),i.fillStyle="rgba(120,190,255,.85)",i.fillRect(d-10,a+14,20,80);break}}),e.br&&(i.lineWidth=6,i.strokeStyle=rs,r.forEach((d,f)=>{let g=f?1:-1;i.beginPath(),(e.br==="det"||e.br==="angry")&&(i.moveTo(d-g*30,a-62),i.lineTo(d+g*26,a-(e.br==="angry"?44:52))),e.br==="sad"&&(i.moveTo(d-g*30,a-46),i.lineTo(d+g*26,a-62)),e.br==="up"&&i.arc(d,a-40,28,1.2*Math.PI,1.8*Math.PI),i.stroke()}));let h=ur/2,u=Hl*.82;switch(i.lineWidth=5,i.strokeStyle=rs,e.m){case"smile":i.beginPath(),i.arc(h,u-12,14,.2*Math.PI,.8*Math.PI),i.stroke();break;case"grin":i.beginPath(),i.moveTo(h-22,u-6),i.quadraticCurveTo(h,u+26,h+22,u-6),i.closePath(),i.fillStyle="#7a2a3a",i.fill(),i.stroke();break;case"open":i.beginPath(),i.ellipse(h,u,12,14,0,0,Bt),i.fillStyle="#7a2a3a",i.fill(),i.stroke(),i.fillStyle="#ff8fa3",i.beginPath(),i.ellipse(h,u+7,7,4,0,0,Bt),i.fill();break;case"flat":i.beginPath(),i.moveTo(h-12,u),i.lineTo(h+12,u),i.stroke();break;case"small":i.beginPath(),i.ellipse(h,u,5,6,0,0,Bt),i.fillStyle="#7a2a3a",i.fill();break;case"wavy":i.beginPath(),i.moveTo(h-18,u);for(let d=0;d<=6;d++)i.lineTo(h-18+d*6,u+(d%2?-5:5));i.stroke();break;case"scream":i.beginPath(),i.ellipse(h,u+2,16,22,0,0,Bt),i.fillStyle="#5a1a2a",i.fill(),i.stroke();break;case"frown":i.beginPath(),i.arc(h,u+14,14,1.2*Math.PI,1.8*Math.PI),i.stroke();break;case"cat":i.beginPath(),i.arc(h-9,u-2,9,0,Math.PI),i.arc(h+9,u-2,9,0,Math.PI),i.stroke();break;case"smirk":i.beginPath(),i.moveTo(h-14,u),i.quadraticCurveTo(h+6,u+6,h+18,u-10),i.stroke();break;case"teeth":i.fillStyle="#fff",i.beginPath(),i.rect(h-22,u-10,44,20),i.fill(),i.stroke(),i.beginPath(),i.moveTo(h-22,u),i.lineTo(h+22,u);for(let d=-11;d<=11;d+=11)i.moveTo(h+d,u-10),i.lineTo(h+d,u+10);i.lineWidth=3,i.stroke();break;case"pout":i.beginPath(),i.arc(h-4,u-4,6,-.5*Math.PI,.5*Math.PI),i.arc(h-4,u+8,6,-.5*Math.PI,.5*Math.PI),i.stroke();break;case"w":i.beginPath(),i.arc(h-9,u-4,9,.1*Math.PI,.9*Math.PI),i.moveTo(h+18,u-4),i.arc(h+9,u-4,9,.1*Math.PI,.9*Math.PI),i.stroke();break;case"tongue":i.beginPath(),i.arc(h,u-12,14,.2*Math.PI,.8*Math.PI),i.stroke(),i.fillStyle="#ff7f98",i.beginPath(),i.ellipse(h+6,u+2,7,9,.3,0,Math.PI),i.fill(),i.lineWidth=3,i.stroke();break;case"wail":i.beginPath(),i.moveTo(h-20,u+12),i.quadraticCurveTo(h,u-22,h+20,u+12),i.closePath(),i.fillStyle="#5a1a2a",i.fill(),i.stroke();break}if(e.gl){i.strokeStyle="rgba(90,70,140,.55)",i.lineWidth=4;for(let d=0;d<12;d++){let f=60+d*23;i.beginPath(),i.moveTo(f,0),i.lineTo(f,50+d%3*14),i.stroke()}}}var dw=new tn({color:1907236,side:cn});function fw(i,e){let t=[];i.traverse(n=>{n.isMesh&&!e.has(n.material)&&!n.material.transparent&&t.push(n)}),t.forEach(n=>{n.geometry.boundingSphere||n.geometry.computeBoundingSphere();let s=n.geometry.boundingSphere.radius;if(s<.07)return;let r=new Te(n.geometry,dw);r.scale.setScalar(1+Math.min(.14,.024/s)),r.castShadow=!1,r.receiveShadow=!1,r.userData.outline=!0,n.add(r)})}function pw(i,e){i.updateMatrixWorld(!0);let t=new Re().copy(i.matrixWorld).invert(),n=new Re,s=new Map,r=[],a=o=>{if(!(e.has(o)||!o.visible)){if(o.isMesh&&!Array.isArray(o.material)&&!o.userData.keep&&o.geometry.attributes.normal&&!o.isSprite){let c=!!o.geometry.attributes.uv,l=o.material.uuid+(o.castShadow?"c":"")+(o.receiveShadow?"r":"")+(c?"u":"");s.has(l)||s.set(l,{mat:o.material,cast:o.castShadow,recv:o.receiveShadow,uv:c,list:[],ro:0});let h=s.get(l);h.list.push(o),h.ro=Math.max(h.ro,o.renderOrder),r.push(o)}o.children.forEach(a)}};return i.children.forEach(a),s.forEach(o=>{if(o.list.length<2){r.splice(r.indexOf(o.list[0]),1);return}let c=0,l=0;o.list.forEach(y=>{let S=y.geometry;c+=S.attributes.position.count,l+=S.index?S.index.count:S.attributes.position.count});let h=new Float32Array(c*3),u=new Float32Array(c*3),d=o.uv?new Float32Array(c*2):null,f=new Uint32Array(l),g=0,v=0,m=new R,p=new at;o.list.forEach(y=>{let S=y.geometry,w=S.attributes.position,E=S.attributes.normal,L=S.attributes.uv;n.multiplyMatrices(t,y.matrixWorld),p.getNormalMatrix(n);for(let _=0;_<w.count;_++)m.fromBufferAttribute(w,_).applyMatrix4(n),h.set([m.x,m.y,m.z],(g+_)*3),m.fromBufferAttribute(E,_).applyMatrix3(p).normalize(),u.set([m.x,m.y,m.z],(g+_)*3),d&&d.set([L.getX(_),L.getY(_)],(g+_)*2);if(S.index)for(let _=0;_<S.index.count;_++)f[v+_]=S.index.getX(_)+g;else for(let _=0;_<w.count;_++)f[v+_]=_+g;v+=S.index?S.index.count:w.count,g+=w.count});let x=new lt;x.setAttribute("position",new xt(h,3)),x.setAttribute("normal",new xt(u,3)),d&&x.setAttribute("uv",new xt(d,2)),x.setIndex(new xt(f,1)),x.computeBoundingSphere();let b=new Te(x,o.mat);b.castShadow=o.cast,b.receiveShadow=o.recv,b.renderOrder=o.ro,b.userData.merged=!0,i.add(b)}),r.forEach(o=>o.parent&&o.parent.remove(o)),r.length}function Xd(i){let e=new je,t=(n,s,r,a,o)=>$e(n,s,r,a,o,e);switch(i){case"wheel":{let n=t(new Mt(.22,.035,10,24),se(j.wood2),0,0,0);for(let s=0;s<8;s++){let r=t(Ue(.018,.018,.56,8),se(j.wood),0,0,0);r.rotation.z=s/8*Math.PI}t(nt(.06),se(j.gold,{m:.5,r:.35}),0,0,.02);break}case"lantern":{t(Ue(.11,.11,.2,16),se(16773570,{e:16762976,ei:1.4}),0,0,0),t(Ue(.13,.11,.04,16),se(j.black),0,.12,0),t(Ue(.11,.13,.04,16),se(j.black),0,-.12,0),t(new Mt(.06,.012,8,16),se(j.black),0,.2,0);let n=new Ti(16760944,.6,2.2);e.add(n);break}case"orb":{t(nt(.13,24,16),new wt({color:j.lav,emissive:10124246,emissiveIntensity:.9,roughness:.1,transmission:.3,transparent:!0,opacity:.85}),0,0,0),t(nt(.05),se(16777215,{e:16777215,ei:1}),0,0,0),e.add(new Ti(12098815,.6,2));break}case"flag":{t(Ue(.015,.015,.6,8),se(j.black),0,.15,0);let n=t(Ot(.3,.2,.01,.005),se(j.purple),.15,.36,0);n.name="flagcloth";break}case"qsign":{t(Ue(.015,.015,.4,8),se(j.wood2),0,.05,0);let n=Am(128,128,s=>{s.fillStyle="#fff8e6",s.fillRect(0,0,128,128),Rm(s,"?",64,70,100,"#9a7bd6")});t(Ot(.28,.28,.03,.02),[se(j.cream),se(j.cream),se(j.cream),se(j.cream),new Fe({map:n}),se(j.cream)],0,.32,0);break}case"scroll":{let n=t(Ue(.05,.05,.36,12),se(j.cream),0,0,0);n.rotation.z=Math.PI/2,[-.2,.2].forEach(s=>{let r=t(Ue(.025,.025,.06,10),se(j.wood2),s,0,0);r.rotation.z=Math.PI/2}),t(new Mt(.052,.012,6,16),se(j.red),0,0,0).rotation.y=Math.PI/2;break}case"mug":case"bigmug":case"cup":{let n=i==="bigmug"?1.6:1;t(Ue(.07*n,.06*n,.14*n,16),se(i==="cup"?j.cream:j.purple),0,0,0),t(new Mt(.04*n,.012*n,6,12),se(i==="cup"?j.cream:j.purple),.075*n,0,0),t(Ue(.062*n,.062*n,.01,16),se(7029288),0,.065*n,0);break}case"blueprint":{let n=t(Ue(.05,.05,.4,12),se(7315168),0,0,0);n.rotation.z=Math.PI/2,t(Ot(.3,.01,.2,.005),se(5210064),0,-.04,.12);break}case"sail":{t(Ue(.012,.012,.5,8),se(j.wood2),0,.12,0);let n=new Ji;n.moveTo(0,0),n.lineTo(.28,0),n.quadraticCurveTo(.22,.2,0,.38),n.lineTo(0,0);let s=t(new Yr(n),new Fe({color:j.white,side:Tt,roughness:.9}),.01,-.02,0);s.name="flagcloth";break}case"wrench":{t(Ot(.06,.34,.03,.012),se(j.silver,{m:.6,r:.35}),0,0,0);let n=t(new Mt(.06,.025,8,14,Math.PI*1.5),se(j.silver,{m:.6,r:.35}),0,.2,0);n.rotation.z=-Math.PI*.25;break}case"seal":{t(Ue(.11,.12,.08,20),se(j.red,{r:.6}),0,-.08,0),t(Ue(.05,.07,.16,14),se(j.black,{r:.4}),0,.04,0),t(nt(.07),se(j.gold,{m:.5,r:.3}),0,.16,0);break}case"clipboard":{t(Ot(.24,.32,.02,.015),se(j.wood),0,0,0),t(Ot(.2,.25,.01,.005),se(j.white),0,-.02,.012),t(Ot(.1,.04,.03,.01),se(j.silver,{m:.5}),0,.15,.01);break}case"mirror":{t(Ue(.13,.13,.02,24),se(j.gold,{m:.6,r:.3}),0,.08,0).rotation.x=Math.PI/2,t(new wi(.11,24),new Fe({color:14216447,roughness:.15,metalness:.9}),0,.08,.012),t(Ue(.02,.02,.18,8),se(j.gold,{m:.6}),0,-.12,0);break}case"flask":{t(nt(.1),new wt({color:10479871,transparent:!0,opacity:.6,roughness:.1}),0,0,0),t(Ue(.035,.04,.12,12),new wt({color:10479871,transparent:!0,opacity:.6}),0,.12,0),t(Ue(.04,.04,.03,12),se(j.wood2),0,.19,0),t(nt(.075),se(4639208,{e:1740720,ei:.4}),0,-.02,0);break}case"magnifier":{t(new Mt(.09,.018,10,24),se(j.black),0,.08,0),t(new wi(.085,24),new wt({color:14676735,transparent:!0,opacity:.45,roughness:.05}),0,.08,0),t(Ue(.02,.022,.16,8),se(j.wood2),0,-.08,0);break}case"pencil":{let n=t(Ue(.02,.02,.32,6),se(j.gold),0,0,0);t(new xn(.02,.06,6),se(j.wood),0,-.19,0).rotation.x=Math.PI,t(Ue(.021,.021,.04,6),se(j.pink),0,.17,0);break}case"brush":{t(Ue(.018,.022,.34,8),se(j.black),0,0,0),t(new xn(.035,.1,10),se(j.purple),0,-.2,0).rotation.x=Math.PI;break}case"note":{let n=t(nt(.07,14,10),se(j.ink),-.05,-.08,0);n.scale.set(1.2,.85,.7),n.rotation.z=.4,t(Ue(.012,.012,.3,6),se(j.ink),.03,.06,0);let s=t(Ot(.1,.035,.02,.01),se(j.purple),.07,.19,0);s.rotation.z=-.5;break}case"quill":{t(Ue(.008,.01,.36,6),se(j.white),0,0,0);let n=t(nt(.06,12,8),se(j.lav),.02,.08,0);n.scale.set(.5,2.4,.15),n.rotation.z=-.25;break}case"skylantern":{t(Ue(.12,.08,.24,14),se(16773570,{e:16756816,ei:1.3}),0,0,0),e.add(new Ti(16756816,.5,2));break}case"chart":{[.12,.2,.15,.28].forEach((n,s)=>t(Ot(.06,n,.06,.015),se([j.teal,j.purple,j.gold,j.teal][s],{e:[j.teal,j.purple,j.gold,j.teal][s],ei:.35}),-.1+s*.07,n/2-.1,0));break}case"telescope":{let n=t(Ue(.035,.05,.42,14),se(j.gold,{m:.5,r:.35}),0,0,0);n.rotation.z=Math.PI/2,t(Ue(.052,.052,.04,14),se(j.black),-.2,0,0).rotation.z=Math.PI/2;break}case"scale":{t(Ue(.015,.015,.32,8),se(j.gold,{m:.6,r:.35}),0,0,0);let n=new je;n.name="beam",n.position.y=.16,e.add(n),$e(Ot(.36,.02,.02,.008),se(j.gold,{m:.6,r:.35}),0,0,0,n),[-.17,.17].forEach(s=>$e(Ue(.07,.05,.02,14),se(j.gold,{m:.6,r:.35}),s,-.08,0,n)),t(Ue(.08,.1,.03,16),se(j.black),0,-.16,0);break}case"phone":{t(Ot(.09,.16,.015,.012),se(j.black,{r:.3}),0,0,0);let n=t(new yt(.075,.135),se(10274800,{e:6269152,ei:.7}),0,0,-.009);n.rotation.y=Math.PI;break}case"tablet":{t(Ot(.3,.2,.015,.015),se(j.black,{r:.3}),0,0,0);let n=t(new yt(.27,.17),se(15967940,{e:15760040,ei:.6}),0,0,-.009);n.rotation.y=Math.PI;break}case"handheld":{t(Ot(.26,.12,.03,.03),se(j.purple,{r:.4}),0,0,0);let n=t(new yt(.11,.08),se(8380576,{e:4243568,ei:.7}),0,0,-.016);n.rotation.y=Math.PI,[-.09,.09].forEach(s=>t(nt(.022),se(j.white),s,0,-.02));break}case"boba":{t(Ue(.065,.05,.2,16),new wt({color:15257512,transparent:!0,opacity:.9,roughness:.3}),0,0,0);for(let n=0;n<6;n++)t(nt(.016,8,6),se(2824722,{r:.3}),Ci(-.03,.03),-.075,Ci(-.03,.03));t(Ue(.012,.012,.18,8),se(j.pink),.02,.15,0);break}case"bowl":{t(nt(.12,18,10),se(j.white),0,0,0).scale.set(1,.6,1),t(Ue(.11,.11,.01,18),se(15910251),0,.03,0),[-.02,.02].forEach(n=>{let s=t(Ue(.006,.006,.3,6),se(j.wood),n,.12,.02);s.rotation.z=.5});break}case"bag":{t(Ot(.16,.18,.1,.02),se(16181192),0,0,0);for(let n=0;n<4;n++)t(Fn(nt(.04,10,8),.2,12,n),se(13142588,{r:.7}),Ci(-.05,.05),.1,Ci(-.03,.03));t(nt(.03),se(j.sage2),.03,.12,0);break}case"pudding":{t(Ue(.06,.08,.1,18),se(16175738,{r:.4}),0,0,0),t(Ue(.06,.06,.02,18),se(8011030,{r:.3}),0,.06,0),t(Ue(.1,.1,.01,18),se(j.white),0,-.055,0);break}case"doc":{t(Ot(.24,.32,.01,.005),se(j.white),0,0,0);break}case"pen":{t(Ue(.012,.012,.24,6),se(j.purple),0,0,0).rotation.z=Math.PI/2;break}case"can":{t(Ue(.045,.045,.16,16),se(4182394,{r:.35,m:.4}),0,0,0),t(Ue(.046,.046,.05,16),se(j.ink),0,.02,0);break}case"cake":{t(Ot(.12,.06,.09,.02),se(14723414,{r:.7}),0,0,0);break}case"onigiri":{t(nt(.08,16,10),se(j.white,{r:.9}),0,0,0).scale.set(1,1,.6),t(Ot(.09,.06,.06,.01),se(j.ink),0,-.05,0);break}case"oden":{t(Ue(.07,.055,.1,16),se(j.white),0,0,0);let n=t(Ue(.005,.005,.24,6),se(j.wood),.01,.1,0);[.08,.13].forEach((s,r)=>t(nt(.03,10,8),se(r?13142588:15786160),.01,s,0));break}case"ticket":{t(Ot(.14,.1,.01,.01),se(j.cream),0,0,0);let n=Am(128,96,s=>{s.fillStyle="#fff6dc",s.fillRect(0,0,128,96),Rm(s,"087",64,52,54,"#e8384f")});t(new yt(.13,.09),new Fe({map:n}),0,0,.007);break}case"box":{t(Ot(.5,.32,.36,.03),se(13804650,{r:.9}),0,0,0),t(Fn(nt(.09,12,8),.1,9),se(j.sage),.12,.2,0),t(Ot(.12,.16,.02,.01),se(j.white),-.1,.2,.05);break}case"headphones":{let n=t(new Mt(.45,.035,8,28,Math.PI),se(j.purple),0,.02,0);[-.45,.45].forEach(s=>t(Fn(Ue(.12,.12,.1,18),.03,9),Li(j.lav,j.white),s,0,0).rotation.z=Math.PI/2);break}case"cat":{t(Fn(nt(.16,16,12),.04,9),Li(15984336,j.white),0,.14,0).scale.set(.9,.8,1.3);let s=t(nt(.12,16,12),Li(15984336,j.white),0,.28,.18);[-1,1].forEach(a=>{let o=t(new xn(.045,.08,8),se(15984336),a*.07,.39,.17);o.rotation.z=-a*.3,t(nt(.018),se(lw),a*.045,.3,.29)});let r=t(vo(.025,.2),se(15124896),0,.22,-.22);r.rotation.x=-.6,r.name="tail",t(Ue(.08,.06,.04,14),se(j.purple),.2,.02,.25);break}case"whiteboard":{t(Ot(1,.7,.05,.03),se(j.silver,{r:.4,m:.3}),0,1.2,0),t(new yt(.92,.62),new Fe({map:rw.board,roughness:.35}),0,1.2,.027),[-.4,.4].forEach(n=>t(Ue(.02,.02,.9,8),se(j.black),n,.45,0));break}case"chairbed":{[0,-.5,-1].forEach(n=>{t(Ot(.5,.08,.48,.04),se(j.black,{r:.6}),0,.34,n),t(Ue(.03,.03,.3,8),se(j.silver,{m:.5}),0,.17,n)}),t(Fn(nt(.16,12,10),.08,9),Li(j.purple,j.lav),0,.46,.1).scale.set(1.2,.6,.9);break}case"plant":{t(Ue(.1,.08,.12,14),se(j.cream2),0,0,0);for(let n=0;n<5;n++){let s=n/5*Bt;t(Fn(nt(.05,10,8),.1,12,n),se(n%2?j.sage:j.sage2),Math.cos(s)*.04,.09,Math.sin(s)*.04).scale.set(1,1.4,1)}break}default:break}return e}function mw(i,e){let t=(n,s,r,a,o)=>$e(n,s,r,a,o,e);switch(i){case"captain":t(Ue(.34,.3,.2,24),se(j.black),0,.45,-.02),t(Ue(.36,.36,.05,24),se(j.gold,{m:.4,r:.4}),0,.38,-.02),t(Ue(.3,.3,.03,24,1),se(j.ink,{r:.3}),0,.36,.14).scale.set(1,1,.6),t(ow(cw(.07),.02,.01),se(j.gold,{m:.5,r:.35}),0,.46,.33);break;case"cap":{t(nt(.4,22,12),se(j.purple),0,.2,-.02).scale.set(1,.55,1),t(Ue(.26,.26,.03,20),se(j.purple),0,.23,.3).scale.set(1,1,.55);break}case"headset":{let s=t(new Mt(.44,.03,8,28,Math.PI),se(j.black),0,.02,0);s.rotation.z=0,[-.44,.44].forEach(a=>t(Ue(.09,.09,.08,16),se(j.purple),a,0,0).rotation.z=Math.PI/2);let r=t(Ue(.012,.012,.3,6),se(j.black),.36,-.15,.2);r.rotation.x=1.1,t(nt(.035),se(j.black),.36,-.22,.33);break}case"hardhat":{let s=t(nt(.45,22,12,0,Bt,0,Math.PI/2),se(15906891,{r:.5}),0,.12,0);t(Ue(.52,.52,.03,24),se(15906891,{r:.5}),0,.12,.04),t(Ot(.06,.08,.5,.02),se(16240495),0,.5,0);break}case"tall":t(Ue(.26,.3,.55,24),se(j.ink,{r:.6}),0,.6,-.04),t(Ue(.31,.31,.06,24),se(j.purple),0,.38,-.04),t(Ue(.08,.08,.02,16),se(j.red),0,.62,.24).rotation.x=Math.PI/2;break;case"beret":{let s=t(Fn(nt(.36,20,12),.04,6),Li(j.purple,j.lav),-.06,.4,-.04);s.scale.set(1.15,.38,1.1),s.rotation.z=.3,t(Ue(.015,.015,.07,6),se(j.purple),-.06,.55,-.04);break}case"bandana":{let s=t(new Mt(.43,.06,10,30),se(j.purple),0,.2,0);s.rotation.x=Math.PI/2-.15;let r=t(nt(.07),se(j.purple),.05,.14,-.45);t(nt(.05),se(j.purple),-.05,.08,-.48);break}case"goggles":{let s=t(new Mt(.43,.035,8,28),se(j.black),0,.22,0);s.rotation.x=Math.PI/2-.25,[-.13,.13].forEach(r=>{let a=t(Ue(.09,.09,.06,16),se(j.silver,{m:.5,r:.3}),r,.32,.33);a.rotation.x=Math.PI/2-.6,t(Ue(.07,.07,.065,16),new wt({color:10479871,roughness:.1,transparent:!0,opacity:.8}),r,.32,.33).rotation.x=Math.PI/2-.6});break}}}var Im=new Set;function gw(i,e,t,n){let s=se(e,{r:.7}),r=.445,a=$e(new Gn(r,28,14,0,Bt,0,Math.PI*.36),s,0,0,0,t),o=$e(new Gn(r+.005,28,16,Math.PI,Math.PI,0,Math.PI*(i==="short"?.66:.75)),s,0,0,0,t),c=(v,m,p,x=1,b=1,y=1)=>{let S=new R().setFromSphericalCoords(r*.98,v,m),w=$e(Fn(nt(p,12,9),.12,10,n+v*10),s,S.x,S.y,S.z,t);return w.scale.set(x,b,y),w.lookAt(0,0,0),w};for(let v=0;v<6;v++){let m=-.75+v*.3;c(.62+v%2*.06,m,.13,1,1.25,.6)}if(i==="spiky"){for(let v=0;v<12;v++){let m=Ci(.1,1.2),p=Ci(-Math.PI,Math.PI);if(Math.abs(p)<.8&&m>.6)continue;let x=new R().setFromSphericalCoords(r,m,p),b=$e(new xn(.1,.28,8),s,x.x*1.05,x.y*1.05,x.z*1.05,t);b.lookAt(x.clone().multiplyScalar(3)),b.rotateX(Math.PI/2)}for(let v=0;v<8;v++)c(Ci(.2,1),Ci(-Math.PI,Math.PI),.14)}if((i==="bob"||i==="long")&&([-1,1].forEach(v=>{let m=$e(Fn(vo(.15,i==="long"?.55:.25),.06,9,n),s,v*.38,i==="long"?-.32:-.18,-.02,t);m.rotation.z=v*.12}),i==="long"&&$e(Fn(vo(.3,.5),.05,7,n),s,0,-.4,-.26,t).scale.set(1.25,1,.7)),i==="bun"&&($e(Fn(nt(.2,16,12),.06,9,n),s,0,.42,-.2,t),$e(new Mt(.12,.03,8,16),se(j.purple),0,.36,-.15,t).rotation.x=1),i==="short")for(let v=0;v<6;v++)c(Ci(.2,.9),Ci(-Math.PI,Math.PI),.12);let l=(v,m,p,x)=>{let b=new R().setFromSphericalCoords(r*1,v,m),y=new R(Math.cos(v)*Math.sin(m),-Math.sin(v),Math.cos(v)*Math.cos(m)).normalize(),S=$e(new xn(x,p,7),s,0,0,0,t),w=b.clone().normalize(),E=y.clone().negate(),L=new R().crossVectors(E,w).normalize();return S.quaternion.setFromRotationMatrix(new Re().makeBasis(L,E,new R().crossVectors(L,E))),S.position.copy(b).addScaledVector(y,p*.42).addScaledVector(w,.012),S.scale.z=.45,S};for(let v=0;v<5;v++)l(.66+v%2*.05,-.6+v*.3,.2+v%2*.05,.075);if([-1,1].forEach(v=>l(1.2,v*1.25,i==="spiky"?.2:.28,.055)),i==="long"||i==="bob")for(let v=0;v<7;v++)l(1.55,Math.PI+(v-3)*.32,i==="long"?.42:.24,.09);if(i==="spiky"||i==="short")for(let v=0;v<5;v++)l(1.75,Math.PI+(v-2)*.4,.16,.07);n%1>.45&&$e(new Mt(.09,.022,6,14,Math.PI*1.2),s,.02,r+.06,.05,t).rotation.set(0,Math.PI/2,.6);let h=new Ae(e).lerp(new Ae(16777215),.55),u=se(h.getHex(),{r:.35,e:h.getHex(),ei:.18}),d=.55,f=Math.PI*1.3,g=$e(new Mt(r*Math.sin(d)+.012,.017,6,40,f),u,0,r*Math.cos(d)+.005,0,t);return g.rotation.set(Math.PI/2,0,Math.PI/2-f/2),g.castShadow=!1,Im.add(u),[a,o]}var bw=["spiky","bob","long","bun","short"],Cm=[j.black,j.cream,j.purple,j.white,j.lav,j.sage2,j.sky,j.pink],Lm=[j.ink,j.brown,j.lav,j.grey,j.purple,j.white],Yd=Object.fromEntries(aw.map(i=>[i.id,i]));Yd.cloud={id:"cloud",hair:"long",hc:16183268,outfit:"robe",top:16512750,bow:1,iris:["#3d2a66","#a98ae6"]};function xw(i){if(Yd[i.id])return Yd[i.id];let e=t=>jd(i.id+t);return{id:i.id,hair:bw[Math.floor(e("\u9AEE")*5)],hc:Lm[Math.floor(e("\u8272")*Lm.length)],outfit:["jacket","hoodie","robe"][Math.floor(e("\u8863")*3)],top:Cm[Math.floor(e("\u4E0A")*Cm.length)],glasses:e("\u93E1")>.75?1:0}}var vw={walk:"calm",walkSlow:"think",run:"focus",idle:"calm",breathe:"smile",look:"side",stretch:"joy",drink:"yum",phone:"smile",talk:"joy",talk2:"smile",sit:"calm",sitTalk:"joy",desk:"focus",deskThink:"think",deskLook:"side"};function Dm(i){let e=xw(i),t={role:e,phase:jd(i.id)*10,t:Math.random()*10,nextBlink:1+Math.random()*3,blinkUntil:0,faceKey:""},n=new je;t.root=n;let s=new je,r=new je;s.position.set(-.12,.32,0),r.position.set(.12,.32,0),n.add(s,r),t.legL=s,t.legR=r,[s,r].forEach(g=>{$e(vo(.1,.14),se(j.ink),0,-.15,0,g),$e(nt(.11,14,10),se(j.cream,{r:.6}),0,-.29,.04,g).scale.set(1,.65,1.35),$e(Ue(.105,.11,.035,14),se(j.ink),0,-.335,.04,g).scale.set(1,1,1.35)});let a=new je;a.position.y=.32,n.add(a),t.torso=a;let o=se(new Ae(e.top).multiplyScalar(.84).getHex());if(e.outfit==="robe")e.bow?($e(Fn(Ue(.24,.42,.55,24),.05,9,t.phase),Li(e.top,16777215),0,.12,0,a),$e(Fn(new Mt(.38,.07,10,28),.15,12,t.phase),Li(16777215,16777215),0,-.14,0,a).rotation.x=Math.PI/2,[-1,1].forEach(g=>{$e(nt(.09,12,10),se(j.purple,{r:.5}),g*.09,.32,.25,a).scale.set(1.2,.8,.5)}),$e(nt(.04,10,8),se(j.white),0,.32,.29,a)):($e(Ue(.22,.36,.5,24),se(e.top),0,.14,0,a),$e(Ue(.05,.05,.5,8),se(j.gold,{r:.4,m:.4}),0,.16,.27,a).scale.set(1,1,.5)),$e(nt(.23,20,14),se(e.top),0,.36,0,a);else if($e(nt(.3,24,18),se(e.top),0,.2,0,a).scale.set(1,1.05,.88),e.outfit==="jacket")$e(nt(.2,20,14),se(j.white),0,.2,.12,a).scale.set(.8,1.15,.8),[-1,1].forEach(m=>{$e(Ot(.09,.26,.03,.012),o,m*.085,.25,.265,a).rotation.set(-.35,m*.25,m*.42)}),[[.1,.255],[0,.215]].forEach(([m,p])=>$e(nt(.022,8,6),se(j.gold,{m:.6,r:.3}),.05,m,p,a));else{let v=$e(Ot(.3,.12,.05,.03),o,0,.05,.255,a);v.rotation.x=.12,$e(Fn(nt(.2,16,12),.06,8,t.phase),se(e.top),0,.46,-.2,a).scale.set(1.25,.7,.8),[-1,1].forEach(p=>{$e(Ue(.008,.008,.18,5),se(j.white),p*.06,.3,.262,a),$e(nt(.018,6,5),se(j.ink),p*.06,.2,.27,a)});{let p=$e(new Mt(.245,.032,8,26),o,0,.02,0,a);p.rotation.x=Math.PI/2,p.scale.y=.88}}e.outfit==="robe"&&!e.bow&&($e(new Mt(.275,.03,8,26),se(j.gold,{r:.45,m:.3}),0,.2,0,a).rotation.x=Math.PI/2),$e(Fn(new Mt(.2,.085,12,28),.12,14,t.phase),e.bow?Li(16777215,16777215):Li(e.outfit==="robe"?j.lav:j.purple,j.lav),0,.44,0,a).rotation.x=Math.PI/2;let c=g=>{let v=new je;v.position.set(g*.29,.38,0),a.add(v),$e(vo(.08,.17),e.bow?Li(e.top,16777215):se(e.top),0,-.14,0,v),$e(new Mt(.075,.025,6,16),e.bow?se(j.purple):o,0,-.235,0,v).rotation.x=Math.PI/2,$e(nt(.075,14,10),se(j.skin,{r:.65}),0,-.29,0,v);let m=new je;return m.position.set(0,-.32,.02),v.add(m),[v,m]};[t.armL,t.handL]=c(-1),[t.armR,t.handR]=c(1);let l=new je;l.position.y=.86,a.add(l),t.head=l,$e(nt(.42,32,24),se(j.skin,{r:.6}),0,0,0,l),[-1,1].forEach(g=>$e(nt(.08,12,10),se(j.skin,{r:.6}),g*.41,-.03,0,l).scale.set(.6,1,1));let h=document.createElement("canvas");h.width=ur*dr.tex,h.height=Hl*dr.tex,t.faceCtx=h.getContext("2d"),t.faceTex=new Dt(h),t.faceTex.colorSpace=tt,t.faceTex.anisotropy=dr.aniso;let u=new Gn(.424,40,20,Math.PI/2-Math.PI*.38,Math.PI*.76,Math.PI*.3,Math.PI*.42);t.faceMat=new Fe({map:t.faceTex,transparent:!0,roughness:.45,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2});let d=$e(u,t.faceMat,0,0,0,l);if(d.castShadow=!1,d.renderOrder=2,gw(e.hair,e.hc,l,t.phase),e.bow&&[-1,1].forEach(g=>{let v=new je;v.position.set(g*.3,.3,-.05),v.rotation.z=-g*.5,l.add(v),[-1,1].forEach(m=>{$e(nt(.09,12,10),se(j.purple,{r:.5}),m*.08,0,0,v).scale.set(1.1,.75,.45)}),$e(nt(.045,10,8),se(j.white),0,0,.03,v),$e(nt(.02,8,6),se(j.gold),0,0,.065,v)}),e.hat&&e.hat!=="headphones"){let g=new je;l.add(g),mw(e.hat,g)}e.hat==="headphones"&&l.add(Xd("headphones")),e.glasses&&([-.15,.15].forEach(g=>$e(new Mt(.1,.014,8,24),se(j.ink,{r:.3}),g,0,.41,l)),$e(Ue(.01,.01,.08,6),se(j.ink),0,.02,.43,l).rotation.z=Math.PI/2),e.monocle&&$e(new Mt(.11,.016,8,24),se(j.gold,{m:.6,r:.3}),.15,0,.42,l),fw(n,new Set([t.faceMat,...Im])),t.cup=Xd("cup"),t.cup.visible=!1,t.handR.add(t.cup),t.cup.position.set(0,-.02,.06),t.phone=Xd("phone"),t.phone.visible=!1,t.handR.add(t.phone),t.phone.position.set(0,-.02,.08);let f=new Set([n,s,r,a,t.armL,t.armR,l,t.handL,t.handR,t.cup,t.phone]);return[n,s,r,a,t.armL,t.armR,l].forEach(g=>pw(g,f)),t.iris=e.iris||qd[Math.floor(jd(i.id+"\u773C")*qd.length)],n.traverse(g=>{g.isMesh&&(g.castShadow=!0,g.frustumCulled=!1)}),t}function km(i,e,t,n=1){i.t+=t*(e.startsWith("walk")||e==="run"?n:1);let s=i.t,r=Math.sin,a=i.root,o=i.torso,c=i.head,l=i.armL,h=i.armR,u=i.legL,d=i.legR,f=(b,y,S,w=.12)=>b.rotation.set(S,0,y*w);switch(a.position.set(0,0,0),o.rotation.set(0,0,0),o.scale.set(1,1,1),c.rotation.set(0,0,0),u.rotation.set(0,0,0),d.rotation.set(0,0,0),i.cup.visible=e==="drink",i.phone.visible=e==="phone",(e==="sit"||e==="sitTalk"||e.startsWith("desk"))&&(u.rotation.x=d.rotation.x=-1.45),e){case"walk":case"walkSlow":case"run":{let b=e==="run",y=e==="walkSlow",S=b?13:y?5:8.5,w=b?.95:y?.35:.6,E=s*S;u.rotation.x=-r(E)*w,d.rotation.x=r(E)*w,f(l,-1,r(E)*w*(b?1.3:1)),f(h,1,-r(E)*w*(b?1.3:1)),a.position.y=Math.abs(r(E))*(b?.12:.04),o.rotation.x=b?.28:y?.2:.06,c.rotation.x=y?.32:.04;break}case"desk":f(l,-1,-1.15+r(s*14)*.12,.05),f(h,1,-1.15+r(s*14+1.6)*.12,.05),c.rotation.x=.12+r(s*3)*.03,o.rotation.x=.08;break;case"deskThink":f(h,1,-2.2,-.35),f(l,-1,-1,.05),c.rotation.z=-.18,c.rotation.x=-.12,o.rotation.x=.1;break;case"deskLook":f(l,-1,-1.1,.05),f(h,1,-1.1,.05),c.rotation.y=r(s*.5)*.6;break;case"sit":f(l,-1,-.5,.15),f(h,1,-.5,.15),c.rotation.y=r(s*.4)*.3,o.scale.y=1+r(s*1.6)*.012;break;case"sitTalk":case"talk":case"talk2":f(h,1,-1.2+r(s*3)*.35,-.1+r(s*2)*.2),f(l,-1,e==="talk2"?-1+r(s*2.6)*.3:-.4,.15),c.rotation.x=r(s*4)*.06,c.rotation.z=r(s*1.3)*.08;break;case"stretch":{let b=(r(s*1.2)+1)/2;f(l,-1,-2.9*b-.2,-.2),f(h,1,-2.9*b-.2,-.2),o.rotation.x=-.15*b,a.position.y=b*.04;break}case"drink":f(h,1,-2.1+Math.max(0,r(s*1.4))*.35,-.3),f(l,-1,-.3,.1),c.rotation.x=-Math.max(0,r(s*1.4))*.2;break;case"phone":f(h,1,-2,-.18),f(l,-1,-.5,.1),o.rotation.x=-.1,c.rotation.x=.25;break;case"look":f(l,-1,-.15,.1),f(h,1,-.15,.1),c.rotation.y=r(s*.7)*.7;break;case"breathe":f(l,-1,-.1,.15),f(h,1,-.1,.15),o.scale.y=1+r(s*1.4)*.025,c.rotation.x=.04;break;default:f(l,-1,-.12,.12),f(h,1,-.12,.12),c.rotation.y=r(s*.4)*.35,a.position.y=Math.abs(r(s*1.6))*.008;break}let v=vw[e]||"calm",m=Pm[v]||Pm.calm;i.nextBlink-=t,i.nextBlink<=0&&(i.blinkUntil=s+.12,i.nextBlink=2+Math.random()*3);let p=s<i.blinkUntil,x=v+(p?"b":"");x!==i.faceKey&&(uw(i.faceCtx,m,p,s,i.iris),i.faceTex.needsUpdate=!0,i.faceKey=x)}var Kd=(i,e=Math.random())=>i[Math.floor(e*i.length)%i.length],Nm=[{k:"\u51CC\u6668",from:0,to:5},{k:"\u65E9\u6668",from:5,to:8},{k:"\u65E9\u4E0A",from:8,to:11},{k:"\u4E2D\u5348",from:11,to:13},{k:"\u4E0B\u5348",from:13,to:17},{k:"\u665A\u4E0A",from:17,to:24}];function Hm(i){return(Nm.find(e=>i>=e.from&&i<e.to)||Nm[0]).k}function Gm(i){return i>=3&&i<=5?"\u6625":i>=6&&i<=8?"\u590F":i>=9&&i<=11?"\u79CB":"\u51AC"}var Om={direct:["\u4ECA\u5929\u54EA\u4E00\u4EF6\u4E8B\u6700\u503C\u5F97\u8001\u95C6\u89AA\u81EA\u770B\uFF1F\u5148\u6392\u51FA\u524D\u4E09\u540D\u3002","\u628A\u5404\u90E8\u9580\u7684\u9032\u5EA6\u4E32\u8D77\u4F86\u770B\uFF0C\u5361\u5728\u54EA\u88E1\u5C31\u5148\u89E3\u54EA\u88E1\u3002","\u9019\u9031\u7684\u5C08\u6848\u76EE\u6A19\u8981\u4E0D\u8981\u518D\u52A0\u4E00\u689D\u9A57\u6536\u6A19\u6E96\uFF1F","\u5148\u56DE\u8986 Quan \u7B49\u7684\u90A3\u4EF6\u4E8B\uFF0C\u5176\u4ED6\u7684\u5F80\u5F8C\u6392\u3002"],project:["\u7518\u7279\u5716\u4E0A\u6709\u5169\u689D\u7DDA\u649E\u5728\u4E00\u8D77\uFF0C\u8981\u627E\u4E3B\u7BA1\u5354\u8ABF\u3002","\u9019\u500B\u9700\u6C42\u5BEB\u5F97\u592A\u5927\uFF0C\u6211\u628A\u5B83\u5207\u6210\u4E09\u5F35\u5361\u3002","\u4E0B\u5348\u7684\u7AD9\u6703\u8981\u5148\u554F\u6E05\u695A\u8AB0\u88AB\u5361\u4F4F\u3002","\u4EA4\u671F\u5F80\u524D\u63A8\u4E00\u5929\uFF0C\u98A8\u96AA\u6211\u5148\u5BEB\u9032\u770B\u677F\u3002"],rnd:["\u9019\u500B\u51FD\u5F0F\u592A\u9577\u4E86\uFF0C\u62C6\u6210\u4E09\u6BB5\u6BD4\u8F03\u597D\u6E2C\u3002","\u6E2C\u8A66\u5168\u7DA0\u4E86\uFF0C\u518D\u8DD1\u4E00\u6B21\u6548\u80FD\u91CF\u6E2C\u3002","\u525B\u525B\u90A3\u500B bug \u53EA\u5728\u624B\u6A5F\u91CD\u73FE\uFF0C\u5148\u770B\u6E32\u67D3\u9806\u5E8F\u3002","\u628A\u91CD\u8907\u7684\u7A0B\u5F0F\u62BD\u6210\u5171\u7528\u5143\u4EF6\uFF0C\u4E0B\u6B21\u5C31\u4E0D\u7528\u518D\u5BEB\u3002"],quality:["\u622A\u5716\u8DDF\u898F\u683C\u4E26\u6392\u6BD4\u4E00\u6B21\uFF0C\u53F3\u4E0B\u89D2\u5DEE\u4E86 4 \u50CF\u7D20\u3002","\u9019\u6BB5\u6587\u6848\u7684\u6578\u5B57\u9084\u6C92\u5C0D\u8B49\uFF0C\u5148\u6A19\u300C\u5F85\u6838\u5C0D\u300D\u3002","\u56DE\u6B78\u6E2C\u8A66\u518D\u52A0\u4E00\u689D\uFF1A\u6DF1\u591C\u6A21\u5F0F\u7684\u5B57\u8981\u770B\u5F97\u6E05\u695A\u3002","\u9000\u4EF6\u7406\u7531\u8981\u5BEB\u5177\u9AD4\uFF0C\u5C0D\u65B9\u624D\u77E5\u9053\u600E\u9EBC\u6539\u3002"],design:["\u9019\u500B\u8272\u7968\u5728\u591C\u88E1\u6703\u592A\u6697\uFF0C\u8981\u63D0\u9AD8\u660E\u5EA6\u3002","\u7248\u9762\u7559\u767D\u4E0D\u5920\uFF0C\u8CC7\u8A0A\u64E0\u5728\u4E00\u8D77\u4E86\u3002","\u5148\u756B\u4E09\u500B\u65B9\u5411\u7684\u8349\u5716\uFF0C\u518D\u6311\u4E00\u500B\u6DF1\u5165\u3002","\u5B57\u7D1A\u5C64\u6B21\u53EA\u8981\u4E09\u968E\u5C31\u5920\uFF0C\u591A\u4E86\u53CD\u800C\u4E82\u3002"],intel:["\u9019\u4EFD\u5408\u7D04\u7B2C 7 \u689D\u7684\u8CAC\u4EFB\u6B78\u5C6C\u5BEB\u5F97\u6A21\u7CCA\u3002","\u8CC7\u6599\u4F86\u6E90\u8981\u9644\u9023\u7D50\uFF0C\u7D50\u8AD6\u624D\u7AD9\u5F97\u4F4F\u3002","\u628A\u7AF6\u54C1\u7684\u5B9A\u50F9\u6574\u7406\u6210\u4E00\u5F35\u8868\u6BD4\u8F03\u6E05\u695A\u3002","\u9019\u500B\u6578\u5B57\u770B\u8D77\u4F86\u592A\u6F02\u4EAE\uFF0C\u5148\u627E\u7B2C\u4E8C\u500B\u4F86\u6E90\u6838\u5C0D\u3002"],fin:["\u5148\u770B\u91CF\u80FD\uFF1A\u4ECA\u5929\u6210\u4EA4\u503C\u6BD4\u6628\u5929{v}\u3002","\u52A0\u6B0A{p}\uFF0C\u98A8\u96AA\u8868\u8981\u91CD\u7B97\u4E00\u904D\u505C\u640D\u8DDD\u96E2\u3002","{s}\u4ECA\u5929\u6700\u5F37\uFF0C\u67E5\u4E00\u4E0B\u662F\u4E0D\u662F\u6709\u6D88\u606F\u9762\u3002","\u53EA\u505A\u7814\u7A76\u6574\u7406\uFF0C\u4E0D\u7D66\u8CB7\u8CE3\u5EFA\u8B70\uFF0C\u9019\u689D\u7DDA\u4E0D\u80FD\u78B0\u3002","\u5916\u8CC7\u52D5\u5411\u548C\u6307\u6578\u65B9\u5411\u4E0D\u4E00\u81F4\uFF0C\u8A18\u4E0B\u4F86\u660E\u5929\u8FFD\u3002"]},Um={coffee:["\u624B\u6C96\u4E00\u676F\uFF0C\u9806\u4FBF\u8B93\u8166\u888B\u653E\u7A7A\u4E09\u5206\u9418\u3002","\u53BB\u5012\u676F\u8336\uFF0C\u56DE\u4F86\u518D\u770B\u4E00\u6B21\u3002","\u5496\u5561\u56E0\u88DC\u7D66\u4E2D\u3002"],stretch:["\u5750\u592A\u4E45\u4E86\uFF0C\u8D77\u4F86\u4F38\u5C55\u4E00\u4E0B\u80A9\u9838\u3002","\u7AD9\u8D77\u4F86\u8D70\u5169\u6B65\uFF0C\u60F3\u6CD5\u6703\u6BD4\u8F03\u6E05\u695A\u3002"],read:["\u53BB\u66F8\u6AC3\u7FFB\u90A3\u672C\u53C3\u8003\u66F8\uFF0C\u525B\u597D\u7528\u5F97\u4E0A\u3002","\u627E\u4E00\u4E0B\u4E0A\u6B21\u7684\u7B46\u8A18\u653E\u5728\u54EA\u672C\u518A\u5B50\u88E1\u3002"],window:["\u770B\u4E00\u4E0B\u7A97\u5916\uFF0C\u4ECA\u5929\u5929\u6C23\u4E0D\u932F\u3002","\u76EF\u87A2\u5E55\u592A\u4E45\u4E86\uFF0C\u770B\u770B\u9060\u65B9\u8B93\u773C\u775B\u4F11\u606F\u3002"],chat:["\u9019\u4EF6\u4E8B\u7576\u9762\u8B1B\u6BD4\u8F03\u5FEB\u3002","\u53BB\u554F\u4E00\u4E0B\u4E3B\u7BA1\u7684\u610F\u898B\u3002"]},Fm={gym:["\u8DD1\u5B8C\u4E94\u516C\u91CC\uFF0C\u8166\u888B\u6E05\u9192\u591A\u4E86\u3002","\u4ECA\u5929\u7DF4\u817F\uFF0C\u660E\u5929\u5927\u6982\u6703\u9435\u817F\u3002","\u5728\u5065\u8EAB\u623F\u60F3\u5230\u4E00\u500B\u597D\u9EDE\u5B50\uFF0C\u5148\u8A18\u4E0B\u4F86\u3002"],pool:["\u6E38\u4E86\u5E7E\u8D9F\uFF0C\u6C34\u6EAB\u525B\u597D\u3002","\u5728\u6C60\u908A\u770B\u6D77\uFF0C\u4EC0\u9EBC\u90FD\u4E0D\u60F3\u3002"],tea:["\u5728\u8336\u6C34\u9593\u6CE1\u4E86\u4E00\u676F\u8336\uFF0C\u6162\u6162\u559D\u3002","\u8336\u6C34\u9593\u5F88\u5B89\u975C\uFF0C\u9069\u5408\u60F3\u4E8B\u60C5\u3002"],living:["\u5927\u5BB6\u4E00\u8D77\u5403\u98EF\uFF0C\u804A\u4E86\u4E0D\u5C11\u5DE5\u4F5C\u4EE5\u5916\u7684\u4E8B\u3002","\u5728\u5927\u5EF3\u5750\u4E00\u4E0B\uFF0C\u7B49\u7B49\u518D\u56DE\u53BB\u3002","\u9910\u5EF3\u4ECA\u5929\u7684\u83DC\u5F88\u5408\u80C3\u53E3\u3002"],guest:["\u5728\u4F11\u606F\u5BA4\u8EBA\u4E00\u4E0B\uFF0C\u7B49\u7B49\u518D\u56DE\u53BB\u3002","\u7761\u524D\u628A\u660E\u5929\u7684\u4E09\u4EF6\u4E8B\u5BEB\u5728\u7D19\u4E0A\u3002"],home:["\u4E0B\u73ED\u56DE\u5BB6\u4E86\u3002","\u4ECA\u5929\u5C31\u5230\u9019\u88E1\uFF0C\u660E\u5929\u7E7C\u7E8C\u3002"]},ua=[["\u75B2\u618A","\u{1F62A}"],["\u5E73\u975C","\u{1F642}"],["\u5C08\u6CE8","\u{1F9D0}"],["\u958B\u5FC3","\u{1F604}"],["\u7126\u616E","\u{1F623}"],["\u8208\u596E","\u{1F929}"]];function yw(i){let e=window.TRADING_ROOM;if(!e)return i.replace(/\{.\}/g,"\u6709\u8B8A\u5316");let t=e.taiex.pct,n=e.turnover&&e.turnover.value&&e.turnover.prev?e.turnover.value>e.turnover.prev?"\u653E\u5927":"\u7E2E\u5C0F":e.taiex.value>e.taiex.prevValue?"\u653E\u5927":"\u7E2E\u5C0F",s=(e.sectors||[]).slice().sort((r,a)=>a.pct-r.pct)[0];return i.replace("{p}",(t>0?"\u6F32 ":"\u8DCC ")+Math.abs(t).toFixed(2)+"%").replace("{v}",n).replace("{s}",s?s.name:"\u67D0\u500B\u985E\u80A1")}var Gl=class{constructor(e){this.p=e;let t=[...e.r.id].reduce((n,s)=>n*31+s.charCodeAt(0)>>>0,7);this.trait={social:.3+t%7/10,stamina:.4+(t>>3)%6/10,curious:.3+(t>>6)%7/10},this.need={energy:.6+Math.random()*.4,focus:.5+Math.random()*.5,social:Math.random(),hunger:Math.random()*.4},this.thought="",this.doing="\u4E0A\u73ED",this.t=4+Math.random()*20}get mood(){let e=this.need,t=e.energy*.4+e.focus*.3+(1-e.hunger)*.2+(1-Math.abs(e.social-.5))*.1;return e.energy<.25?ua[0]:e.hunger>.8?ua[4]:t>.78?this.p.r.dept==="fin"&&window.TRADING_ROOM&&Math.abs(window.TRADING_ROOM.taiex.pct)>2?ua[5]:ua[3]:t>.6?ua[2]:ua[1]}tick(e,t,n){let s=this.need,r=e/60;t==="work"?(s.focus-=r*.25/this.trait.stamina,s.energy-=r*.08,s.social+=r*.12*this.trait.social):(s.focus=Math.min(1,s.focus+r*.4),s.energy=Math.min(1,s.energy+r*(t==="guest"||t==="home"?.6:.1)),s.social=Math.max(0,s.social-r*.3)),s.hunger=Math.min(1,s.hunger+r*.06),t==="living"&&(s.hunger=Math.max(0,s.hunger-r*.8));for(let a in s)s[a]=Math.max(0,Math.min(1,s[a]));return this.t-=e,this.t<=0}decide(){let e=this.need,t=Math.random();return this.t=18+Math.random()*30,e.focus<.3?(e.focus=Math.min(1,e.focus+.5),t<.5?"coffee":t<.8?"stretch":"window"):e.social>.75?(e.social=.2,"chat"):t<.12*this.trait.curious?"read":t<.2?"stretch":"work"}workThought(){let e=Kd(Om[this.p.r.dept]||Om.direct);return this.p.r.dept==="fin"?yw(e):e}breakThought(e){return Kd(Um[e]||Um.stretch)}placeThought(e){return Kd(Fm[e]||Fm.living)}},Vm=i=>"wm-diary-"+i,yo=null,zm="";function da(i){if(zm===i&&yo)return yo;zm=i;try{yo=JSON.parse(localStorage.getItem(Vm(i))||"{}")}catch{yo={}}return yo}var Bm=null;function Wm(i,e,t){let n=da(i);(n[e]=n[e]||[]).push(t),n[e].length>60&&n[e].shift(),clearTimeout(Bm),Bm=setTimeout(()=>{try{localStorage.setItem(Vm(i),JSON.stringify(n))}catch{}},800)}var zs={direct:{n:"\u8001\u95C6\u8FA6\u516C\u5BA4",c:"#c7a0e8",hall:"study"},project:{n:"\u5C08\u6848\u90E8",c:"#7cc4f0",hall:"pilot"},rnd:{n:"\u5DE5\u7A0B\u90E8",c:"#e08a4a",hall:"forge"},quality:{n:"\u54C1\u7BA1\u90E8",c:"#d0505a",hall:"audit"},design:{n:"\u7E6A\u756B\u5BA4",c:"#3fb58a",hall:"atelier"},intel:{n:"\u7814\u7A76\u5BA4",c:"#b9bec6",hall:"contract"},fin:{n:"\u8CA1\u7D93\u7814\u7A76\u5BA4",c:"#36a3ad",hall:"drift"}},pa={},Mo={};function At(i,e,t,n){pa[i]=new R(e,t,n),Mo[i]=Mo[i]||new Set}function un(i,e){Mo[i].add(e),Mo[e].add(i)}function fa(...i){for(let e=1;e<i.length;e++)un(i[e-1],i[e])}function Ym(i){let e=ze.l3,t=ze.l2;[-122,-100,-84,-66,-48,-26,0,22,44,66,90,106,128].forEach(r=>At("p"+r,r,e,-20)),fa(...[-122,-100,-84,-66,-48,-26,0,22,44,66,90,106,128].map(r=>"p"+r)),At("b-66",-66,e,-46),un("b-66","p-66"),At("b-100",-100,e,-46),un("b-100","p-100"),fa("b-100","b-66"),At("stairTop",0,e,-15),At("stairBot",0,t,1),un("p0","stairTop"),un("stairTop","stairBot"),At("court",0,t,16),At("gate",0,t,40),At("w1",-20,t,34),At("w2",-48,t,64),At("e1",26,t,18),At("bridge",31,t,6),At("e2",70,t,20),At("gymDoor",102,t,12),At("poolDeck",104,t,30),fa("stairBot","court","gate"),fa("court","w1","w2"),fa("court","e1","e2","gymDoor"),un("e2","poolDeck"),un("gymDoor","poolDeck"),un("e1","bridge");let n=(r,a)=>{let o=r.p,c=(o.d||10)/2+2.2,l="door:"+r.id,h="in:"+r.id;At(l,o.x,o.floorY,o.z+c),At(h,o.x,o.floorY,o.z+c-3.5),un(l,a),un(l,h)},s=Object.fromEntries(i.map(r=>[r.id,r]));n(s.study,"p0"),n(s.living,"p44"),n(s.atelier,"b-100"),n(s.forge,"b-66"),n(s.pilot,"p-84"),n(s.guest,"p106"),n(s.contract,"w1"),n(s.audit,"w2"),pa["door:study"].set(-4,s.study.p.floorY,-44),pa["in:study"].set(-4,s.study.p.floorY,-50),pa["door:living"].set(34,s.living.p.floorY,-44),pa["in:living"].set(34,s.living.p.floorY,-50),At("door:drift",-118,s.drift.p.floorY,-44),At("in:drift",-118,s.drift.p.floorY,-52),fa("p-122","door:drift","in:drift"),At("door:tea",46,s.tea.p.floorY,6),un("bridge","door:tea"),At("in:tea",46,s.tea.p.floorY,6.01),un("door:tea","in:tea"),At("door:gym",102,s.gym.p.floorY,9),un("gymDoor","door:gym"),At("in:gym",102,s.gym.p.floorY,4),un("door:gym","in:gym"),At("door:pool",106,t+.2,32),un("poolDeck","door:pool"),At("in:pool",106,t+.2,31.5),un("door:pool","in:pool"),At("onsen",128,e+.9,-36),un("p128","onsen")}function Km(i){for(let e of i.nav)At("in:"+e.id,e.x,e.y,e.z);i.floors.forEach((e,t)=>{At("core:"+t,0,e,9),t&&un("core:"+t,"core:"+(t-1))});for(let e of i.nav)un("in:"+e.id,"core:"+e.fi);for(let e=0;e<i.nav.length;e++)for(let t=e+1;t<i.nav.length;t++)i.nav[e].fi===i.nav[t].fi&&un("in:"+i.nav[e].id,"in:"+i.nav[t].id)}function _w(i,e){if(i===e)return[e];let t={[i]:null},n=[i];for(;n.length;){let r=n.shift();if(r===e)break;for(let a of Mo[r]||[])a in t||(t[a]=r,n.push(a))}if(!(e in t))return[e];let s=[];for(let r=e;r;r=t[r])s.unshift(r);return s}function Mw(i){let e=2166136261;for(let t of i)e^=t.codePointAt(0),e=Math.imul(e,16777619);return(e>>>0)/4294967296}var Zd=Hm;function ww(i,e,t){let n=Mw(i+t+e);switch(e){case"\u65E9\u4E0A":case"\u4E0B\u5348":return n<.92?"work":n<.96?"tea":"living";case"\u4E2D\u5348":return n<.55?"living":n<.68?"tea":n<.78?"pool":"work";case"\u65E9\u6668":return n<.28?"gym":n<.42?"pool":n<.5?"tea":n<.7?"living":"work";case"\u665A\u4E0A":return n<.3?"work":n<.52?"living":n<.62?"tea":n<.74?"gym":n<.84?"pool":n<.9?"guest":"home";default:return n<.18?"work":n<.32?"guest":n<.38?"tea":"home"}}var Xm=new Set(["study","atelier","forge","pilot","contract","audit","drift"]),Ii={work:"\u5728\u5EA7\u4F4D\u4E0A\u505A\u4E8B",coffee:"\u53BB\u5012\u8336",stretch:"\u8D77\u4F86\u4F38\u5C55",read:"\u53BB\u7FFB\u66F8",window:"\u770B\u7A97\u5916",chat:"\u627E\u4EBA\u804A",walk:"\u8D70\u8DEF\u4E2D",run:"\u5728\u8DD1\u6B65\u6A5F\u4E0A\u8DD1\u6B65",swim:"\u5728\u6E38\u6CF3",soak:"\u5728\u6CE1\u6E6F",sleep:"\u5728\u7761\u89BA",idle:"\u4F11\u606F\u4E2D",sit:"\u5750\u8457\u4F11\u606F",talk:"\u804A\u5929\u4E2D"},_o={desk:["desk","deskThink","desk","deskLook"],sit:["sit","sitTalk","sit"],stand:["idle","breathe","look","idle"],gym:["stretch","breathe","stretch","idle"]},jm={coffee:"drink",stretch:"stretch",read:"look",window:"breathe",chat:"talk"},qm=1.25,Vl=class{constructor(e,t,n,s,r){this.scene=e,this.halls=Object.fromEntries(t.map(a=>[a.id,a])),this.roster=n,this.talk=s,this.layer=r,this.list=[],this.live={},this.usedRest={},this.ray=new es}async init(e){let t={};for(let n of this.roster){let s=zs[n.dept]||zs.direct,r=this.halls[s.hall],a=t[s.hall]=(t[s.hall]??-1)+1,o=r.seats[a%r.seats.length],c=Dm(n),l=c.root;l.scale.setScalar(.8);let h=new je;h.rotation.order="YXZ",h.add(l),h.userData.personId=n.id,this.scene.add(h);let u=document.createElement("div");u.className="pl",u.style.setProperty("--c",s.c),u.innerHTML=`<b>${n.name}</b><i></i>`,this.layer.appendChild(u);let d=document.createElement("div");d.className="pb",this.layer.appendChild(d);let f={r:n,d:s,o:h,body:l,doll:c,cur:"idle",ts:1,seat:o,home:s.hall,path:[],target:null,wait:0,label:u,bub:d,bubT:0,at:null,speed:1.3,log:[],pose:"stand",loopK:"stand",loopI:0,loopT:0};f.mixer={update:g=>km(c,f.cur,g,f.ts)},f.mind=new Gl(f),f.mixer.update(0),this.list.push(f)}this.replan(e,!0)}play(e,t,n=.35,s=1){e.cur=t,e.ts=s}loop(e,t,n=.6){e.loopK=t,e.loopI=Math.floor(Math.random()*3),e.loopT=4+Math.random()*8,this.play(e,_o[t][e.loopI%_o[t].length],n)}solids(){return this.scene.children.filter(e=>!e.userData.personId&&!e.isPoints&&e.visible)}surface(e,t,n,s=1.4){this.ray.set(new R(e,t+s,n),new R(0,-1,0)),this.ray.far=s+.4;let r=this.ray.intersectObjects(this.solids(),!0).find(a=>a.object.visible&&!(a.object.material&&a.object.material.transparent&&a.object.material.opacity<.5));return r?r.point.y-t:null}clear(e,t,n){for(let[s,r]of[[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]]){let a=this.surface(e+s,t,n+r,2.2);if(a===null||a>.12||a<-.3)return!1}return!0}taken(e,t){return this.list.some(n=>n!==t&&!n.away&&(n.target&&n.path.length===0?n.target:n.o.position).distanceTo(e)<.8)}open(e,t,n){let s=new R(t.x-e.x,0,t.z-e.z),r=s.length();if(r<.05)return!0;for(let a of[.35,.9])if(this.ray.set(new R(e.x,n+a,e.z),s.clone().normalize()),this.ray.far=r,this.ray.intersectObjects(this.solids(),!0).some(o=>o.object.visible&&!(o.object.material&&o.object.material.transparent)))return!1;return!0}spotFor(e,t){if(t==="work"){let o=e.seat;return{node:"in:"+e.home,pos:new R(o.x,o.y,o.z),r:o.r,act:o.act||(Xm.has(e.home)?"desk":"stand"),seat:o,in:o.in||"side"}}if(t==="home")return null;let n=this.halls[t];if(!n||!n.rest)return null;let s=this.usedRest[t]=this.usedRest[t]||new Set,r=n.rest.findIndex((o,c)=>!s.has(c));if(r<0)return null;s.add(r),e.restKey=[t,r];let a=n.rest[r];return{node:"in:"+t,pos:new R(a.x,a.y,a.z),r:a.r,act:a.act||"stand",via:a.via,seat:a,in:a.in||"front"}}note(e,t,n="do"){let s=new Date(Date.now()+288e5),r=`${String(s.getUTCHours()).padStart(2,"0")}:${String(s.getUTCMinutes()).padStart(2,"0")}`;e.log.push({t:r,text:t,kind:n}),e.log.length>40&&e.log.shift(),this.env&&Wm(this.env.date,e.r.id,{t:r,text:t,kind:n,mood:e.mind?e.mind.mood[0]:""})}think(e,t){e.mind.thought=t,this.note(e,t,"think"),this.say(e,t,!0)}placeName(e){if(e==="work")return null;let t=this.halls[e];return t?t.name:null}replan(e,t=!1){this.usedRest={},this.env=e,da(e.date);for(let n of this.list){let s=this.live[n.r.id],r=s&&s.status==="working"?"work":ww(n.r.id,e.period,e.date),a=this.spotFor(n,r);if(!a&&r!=="home"&&(a=this.spotFor(n,"work")),n.away=!a,n.o.visible=!!a,n.label.style.display=a?"":"none",!a){n.where!=="home"&&this.note(n,`${e.period}\uFF1A\u4E0B\u73ED\u56DE\u5BB6`),n.where="home",n.mind.doing="\u4E0B\u73ED\u56DE\u5BB6",this.unpose(n);continue}n.goal=a,n.where=r;{let o=r==="work"?this.halls[n.home]?this.halls[n.home].name:"\u81EA\u5DF1\u7684\u90E8\u9580":this.placeName(r);o&&this.note(n,`${e.period}\uFF1A${r==="work"?"\u56DE\u5230"+o+"\u7684\u5EA7\u4F4D\u505A\u4E8B":"\u5230"+o}`)}r!=="work"&&r!=="home"&&(n.mind.thought=n.mind.placeThought(r)),n.trip=null,t||!n.at?(this.unpose(n),n.o.position.copy(a.pos),n.o.rotation.y=a.r,n.at=a.node,n.path=[],n.target=null,n.arriveAs=a,this.arrive(n,!0)):this.walkTo(n,a)}}approach(e){let t=e.act;if(t!=="sit"&&t!=="desk"&&t!=="sleep")return null;let n=Math.sin(e.r),s=Math.cos(e.r),r=e.pos;if(t==="sleep")return null;if(e.in==="front")return new R(r.x+n*.75,r.y,r.z+s*.75);for(let a of[1,-1]){let o=new R(r.x+s*.75*a-n*.1,r.y,r.z-n*.75*a-s*.1);if(this.clear(o.x,o.y,o.z))return o}return new R(r.x-n*.9,r.y,r.z-s*.9)}walkTo(e,t,n=!1){let s=e.o.position.clone();this.unpose(e);let r=e.leaveFrom;e.leaveFrom=null;let a=n?[]:_w(e.at,t.node);e.path=[],r&&e.path.push(r),e.path.push(...a.map(c=>pa[c].clone())),t.via&&e.path.push(new R(t.via[0],t.pos.y,t.via[1]));let o=this.approach(t);o&&e.path.push(o),e.path.push(t.pos.clone()),e.seatIn=!!o,e.finalR=t.r,n||(e.at=t.node),e.arriveAs=t,s.distanceTo(e.path[0])<.05&&e.path.shift(),e.target=e.path.shift(),this.play(e,"walk",.3,e.speed/qm),e.mind.doing=Ii.walk}arrive(e,t=!1){let n=e.arriveAs||e.goal||{};e.arriveAs=null;let s=n.act||"stand";e.o.rotation.y=n.r??e.o.rotation.y;let r=e.o.position,a=r.y;if(e.baseY=a,e.lift=0,s==="sit"||s==="desk"){let o=n.seat||{};if(o.sh==null){let c=this.surface(r.x,a,r.z,.9);o.sh=c!==null&&c>.25&&c<.8?c:.45}e.lift=o.sh-.12,e.pose="sit",e.leaveFrom=this.approach(n),this.loop(e,s==="desk"&&e.where==="work"?"desk":"sit",t?0:.6)}else if(s==="sleep"){let o=this.surface(r.x-Math.sin(e.o.rotation.y)*.8,a,r.z-Math.cos(e.o.rotation.y)*.8,1.2);e.lift=(o!==null&&o>.2&&o<1?o:.6)+.1,e.pose="sleep",e.o.rotation.x=-Math.PI/2,this.play(e,"breathe",t?0:.5,.6)}else s==="swim"?(e.pose="swim",e.o.rotation.x=Math.PI/2-.15,e.swim={x0:r.x,dir:1},this.play(e,"walk",.5,.7)):s==="soak"?(e.pose="soak",e.lift=-.88,this.play(e,"sit",.5)):s==="run"?(e.pose="run",this.play(e,"run",.4,1)):(e.pose="stand",e.trip&&jm[e.trip.kind]?this.play(e,jm[e.trip.kind],.5):this.loop(e,n.gym?"gym":"stand",t?0:.6));e.liftT=t?1:0,e.mind.doing=e.trip?Ii[e.trip.kind]:e.where==="work"?Ii.work:Ii[s]||Ii.idle}unpose(e){e.baseY!=null&&(e.o.position.y=e.baseY,e.baseY=null),e.lift=0,e.o.rotation.x=0,e.pose="stand",e.swim=null}trip(e,t){let n=this.halls[e.home];if(!n||!n.p||!n.p.w)return!1;let s=n.p,r=e.seat,a=s.x,o=s.z,c=s.w/2-1.2,l=s.d/2-1,h=r.y,u=e.leaveFrom||new R(r.x,h,r.z),d=null;for(let f=0;f<24&&!d;f++){let g,v,m;if(n.id==="drift"){let x=Math.random()*Math.PI*2,b=7.6+Math.random()*1.2;g=a+Math.cos(x)*b,v=o+Math.sin(x)*b,m=Math.atan2(-Math.cos(x),-Math.sin(x))}else if(t==="window")g=a+(Math.random()-.5)*2*c,v=o+l-Math.random()*.8,m=0;else if(t==="read"||t==="coffee")g=a+(Math.random()-.5)*2*c,v=o-l+.6+Math.random()*1.2,m=Math.PI;else{let x=Math.random()*Math.PI*2,b=1.2+Math.random()*1.5;g=u.x+Math.cos(x)*b,v=u.z+Math.sin(x)*b,m=Math.random()*6}g=Math.max(a-c,Math.min(a+c,g)),v=Math.max(o-l,Math.min(o+l,v));let p=new R(g,h,v);!this.taken(p,e)&&this.clear(g,h,v)&&this.open(u,p,h)&&(d={pos:p,r:m})}return d?(e.trip={kind:t,t:t==="stretch"?7:8+Math.random()*8,back:{node:e.at,pos:new R(r.x,r.y,r.z),r:r.r,act:r.act||(Xm.has(e.home)?"desk":"stand"),seat:r,in:r.in||"side"},phase:"go"},this.think(e,e.mind.breakThought(t)),this.walkTo(e,{node:e.at,pos:d.pos,r:d.r,act:"stand"},!0),!0):!1}errand(){let e=this.list.filter(h=>!h.away&&!h.target&&!h.talking&&!h.trip&&(h.pose==="sit"||h.pose==="stand"));if(e.length<2)return;let t=this.wantChat&&e.includes(this.wantChat)?this.wantChat:e[Math.floor(Math.random()*e.length)];this.wantChat=null;let n=(this.talk.talks||[]).filter(h=>h.a===t.r.id||h.b===t.r.id),s=n.length?n[Math.floor(Math.random()*n.length)]:null,r=s?s.a===t.r.id?s.b:s.a:null,a=this.list.find(h=>h.r.id===r&&!h.away&&!h.target&&!h.trip&&!h.talking)||e.find(h=>h!==t&&h.home===t.home);if(!a)return;let o=a.o.position,c=a.baseY??o.y,l=null;for(let h of[1.2,-1.2,1.9,-1.9,.6,-.6,2.6,-2.6,Math.PI]){let u=a.o.rotation.y+h,d=new R(o.x+Math.sin(u)*1.1,c,o.z+Math.cos(u)*1.1);if(!this.taken(d,t)&&this.clear(d.x,c,d.z)){l={node:a.at,pos:d,r:u+Math.PI,act:"stand"};break}}l&&(t.back=t.goal,t.visit={b:a,t:s},this.walkTo(t,l),t.mind.doing="\u53BB\u627E "+a.r.name)}converse(e,t,n){let s=n?n.lines.map(c=>({who:c[0]?n.a===e.r.id?t:e:n.a===e.r.id?e:t,text:c[1]})):[{who:e,text:"\u9019\u4EFD\u6211\u770B\u4E00\u4E0B\uFF0C\u7B49\u7B49\u56DE\u4F60\u3002"},{who:t,text:"\u597D\uFF0C\u6211\u5148\u8655\u7406\u624B\u4E0A\u9019\u4EF6\u3002"}];e.talking=t.talking=!0,this.note(e,`\u627E ${t.r.name} \u804A${n&&n.topic?"\u300C"+n.topic+"\u300D":"\u5DE5\u4F5C"}`),this.note(t,`${e.r.name} \u4F86\u627E\u6211\u804A${n&&n.topic?"\u300C"+n.topic+"\u300D":"\u5DE5\u4F5C"}`);let r=(c,l)=>{c.o.rotation.y=Math.atan2(l.o.position.x-c.o.position.x,l.o.position.z-c.o.position.z)};r(e,t),t.pose!=="sit"&&r(t,e),e.mind.doing=t.mind.doing=Ii.talk;let a=0,o=()=>{if(a>=s.length){e.talking=t.talking=!1,this.play(e,"idle"),t.pose==="sit"?this.loop(t,t.where==="work"&&t.seat&&!t.trip?"desk":"sit"):this.play(t,"idle"),e.back&&this.walkTo(e,e.back),e.back=null,t.mind.doing=t.where==="work"?Ii.work:Ii.idle;return}let c=s[a++];this.say(c.who,c.text);let l=c.who===e?t:e;this.play(c.who,c.who.pose==="sit"?"sitTalk":Math.random()<.5?"talk":"talk2",.4),this.play(l,l.pose==="sit"?"sit":"idle",.4),setTimeout(o,Math.min(5200,1800+c.text.length*70))};o()}say(e,t,n=!1){e.bub.textContent=t,e.bub.classList.toggle("think",n),e.bubT=Math.min(6,2.4+t.length*.08),e.bub.classList.add("on")}live1(e,t){let n=e.mind;if(e.pose==="swim"&&e.swim){let s=e.swim.dir*t*.55;e.o.position.x+=s;let a=(e.swim.dir>0?Math.PI/2:-Math.PI/2)-e.o.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a)),e.o.rotation.y+=a*Math.min(1,t*2),Math.abs(e.o.position.x-e.swim.x0)>3&&(e.swim.dir*=-1)}if(e.trip){if(e.target)return;if(e.trip.t-=t,e.trip.t<=0){let s=e.trip.back;e.trip=null,this.walkTo(e,s,!0),e.at=s.node}return}if(n.tick(t,e.where,e.pose==="sit"))if(e.where==="work"){let s=n.decide();s==="work"?(this.think(e,n.workThought()),n.doing=Ii.work):s==="chat"?this.wantChat=e:this.trip(e,s)||(this.think(e,n.workThought()),n.doing=Ii.work)}else n.t=25+Math.random()*40,Math.random()<.6&&this.think(e,n.placeThought(e.where))}update(e,t,n,s,r){let a=new R;this.time=(this.time||0)+e;for(let o of this.list){if(o.away)continue;let c=o.o.position.distanceTo(t.position)>(r?90:170);if(o.o.visible=!c,c||o.mixer.update(e),o.baseY!=null&&o.liftT<1?(o.liftT=Math.min(1,o.liftT+e*1.8),o.o.position.y=o.baseY+o.lift*o.liftT):o.baseY!=null&&(o.o.position.y=o.baseY+o.lift),!o.target&&!o.talking&&!o.trip&&_o[o.loopK]&&(o.pose==="sit"||o.pose==="stand")&&(o.loopT-=e,o.loopT<=0&&(o.loopI++,o.loopT=5+Math.random()*9,this.play(o,_o[o.loopK][o.loopI%_o[o.loopK].length],.8))),!o.target&&!o.talking&&this.live1(o,e),o.target){let v=o.o.position,m=a.subVectors(o.target,v);m.y=0;let p=m.length(),x=!o.path.length,b=x&&o.seatIn,y=b?.6:o.path.length>6?o.speed*1.25:o.speed;if(p<.08)if(v.x=o.target.x,v.z=o.target.z,v.y=o.target.y,o.path.length)o.target=o.path.shift(),!o.path.length&&o.seatIn&&this.play(o,"walkSlow",.3,.8);else if(o.target=null,this.play(o,"idle"),o.visit){let{b:S,t:w}=o.visit;o.visit=null,this.converse(o,S,w)}else o.o.rotation.y=o.finalR??o.o.rotation.y,this.arrive(o);else{let S=Math.min(p,y*e);v.addScaledVector(m.normalize(),S),v.y+=(o.target.y-v.y)*Math.min(1,e*6),b||this.play(o,"walk",.3,y/qm);let E=(b?o.finalR:Math.atan2(m.x,m.z))-o.o.rotation.y;E=Math.atan2(Math.sin(E),Math.cos(E)),o.o.rotation.y+=E*Math.min(1,e*7)}}a.copy(o.o.position),a.y+=o.pose==="sleep"||o.pose==="swim"?.9:o.pose==="sit"||o.pose==="soak"?1.2:1.55;let l=a.distanceTo(t.position);a.project(t);let u=r&&r.center&&Math.abs(o.o.position.y-(r.center[1]-1))<3&&a.z<1&&Math.abs(a.x)<1.1&&Math.abs(a.y)<1.1&&l<60,d=(a.x+1)/2*n,f=(1-a.y)/2*s;u?(o.label.style.display="",o.label.style.transform=`translate(${d}px,${f}px) translate(-50%,-100%) scale(${Math.max(.6,Math.min(1,40/l))})`):o.label.style.display="none",o.bubT>0&&(o.bubT-=e,(o.bubT<=0||!u)&&o.bub.classList.remove("on"),o.bub.style.transform=`translate(${d}px,${f-26}px) translate(-50%,-100%)`);let g=this.live[o.r.id]?.status||(o.target?"walking":"working");o.label.dataset.s=g}}pick(e){let t=e.intersectObjects(this.list.filter(s=>s.o.visible).map(s=>s.o),!0);if(!t.length)return null;let n=t[0].object;for(;n&&!n.userData.personId;)n=n.parent;return n?this.list.find(s=>s.o===n):null}};var fr={W:48,D:28,FH:5.6,Y0:.5,cols:[[-24,-8],[-8,12],[12,24]]},Di=i=>fr.Y0+i*fr.FH,Zm=new wt({color:11125968,roughness:.04,metalness:.1,transparent:!0,opacity:.13,envMapIntensity:1.2,depthWrite:!1,side:Tt}),US=new Fe({color:2895925,roughness:.45,metalness:.8}),Jd=[[{id:"study",name:"\u8001\u95C6\u8FA6\u516C\u5BA4",sub:"\u4E00\u6A13",dept:"direct"},{id:"living",name:"\u63A5\u5F85\u5927\u5EF3",sub:"\u4E00\u6A13"},{id:"tea",name:"\u8336\u6C34\u9593",sub:"\u4E00\u6A13"}],[{id:"pilot",name:"\u5C08\u6848\u90E8",sub:"\u4E8C\u6A13",dept:"project"},{id:"atelier",name:"\u7E6A\u756B\u5BA4",sub:"\u4E8C\u6A13",dept:"design"},{id:"contract",name:"\u7814\u7A76\u5BA4",sub:"\u4E8C\u6A13",dept:"intel"}],[{id:"forge",name:"\u5DE5\u7A0B\u90E8",sub:"\u4E09\u6A13",dept:"rnd"},{id:"audit",name:"\u54C1\u7BA1\u90E8",sub:"\u4E09\u6A13",dept:"quality"},{id:"meet",name:"\u6703\u8B70\u5BA4",sub:"\u4E09\u6A13"}],[{id:"guest",name:"\u54E1\u5DE5\u4F11\u606F\u5BA4",sub:"\u56DB\u6A13"},{id:"drift",name:"\u8CA1\u7D93\u7814\u7A76\u5BA4",sub:"\u56DB\u6A13",dept:"fin",open:"trading"},{id:"gym",name:"\u5065\u8EAB\u623F",sub:"\u56DB\u6A13"}]];async function Jm(i){let e=new je;i.add(e);let t=[],{W:n,D:s,FH:r}=fr,a=Jd.length,o=(N,k,Q,z,ee={})=>zt(e,N,{pos:[k,Q,z],...ee}),c=(N,k,Q,z,ee,ie)=>{let P=B(k,.03,Q,new Fe({color:ie,roughness:1}),z,.02,ee,N);P.castShadow=!1,P.receiveShadow=!0},l=(N,k,Q,z,ee=48,ie=22)=>Mn.lights.push({parent:N,at:new R(k,Q,z),dist:ie,on:ee*8}),h=new Te(new wi(700,64).rotateX(-Math.PI/2),new Fe({color:6273460,roughness:.25,metalness:.05,envMapIntensity:1.3}));h.position.y=-.9,h.receiveShadow=!0,i.add(h);let u=ne.cedar,d=ne.hinoki,f=new Fe({color:15985368,roughness:.92}),g=new Fe({color:5595246,roughness:.75});B(n+10,.4,s+10,d,0,-.05,2,e);for(let N=-n/2-4;N<=n/2+4;N+=6)for(let k of[-s/2-3,s/2+7])B(.6,1.4,.6,ne.granite,N,-.75,k,e);B(8,.3,14,d,0,-.35,s/2+14,e);for(let N=0;N<4;N++)B(8,.2,.9,d,0,-.1-N*.2,s/2+7.4+N*.9,e);let v=(N,k,Q,z,ee,ie=e)=>{let P=Math.hypot(Q-N,z-k),T=Math.max(1,Math.round(P/1.6)),q=Math.atan2(Q-N,z-k),pe=B(.14,.12,P,u,(N+Q)/2,ee+1,(k+z)/2,ie);pe.rotation.y=q;let me=B(.08,.08,P,u,(N+Q)/2,ee+.5,(k+z)/2,ie);me.rotation.y=q;for(let ge=0;ge<=T;ge++)B(.16,1.1,.16,u,N+(Q-N)*ge/T,ee+.55,k+(z-k)*ge/T,ie)},m=n/2+5,p=-s/2-3,x=s/2+7;v(-m,p,m,p,.15),v(-m,p,-m,x,.15),v(m,p,m,x,.15),v(-m,x,-4,x,.15),v(4,x,m,x,.15);let b=new Fe({color:7315290,roughness:.7}),y=new Fe({color:15906502,roughness:.6});for(let N=0;N<46;N++){let k=Math.random()*Math.PI*2,Q=36+Math.random()*30,z=Math.cos(k)*Q*1.2,ee=Math.sin(k)*Q*.9+4,ie=new Te(new wi(.6+Math.random()*.6,14,.3,Math.PI*1.85).rotateX(-Math.PI/2),b);if(ie.position.set(z,-.86,ee),ie.rotation.y=Math.random()*6,e.add(ie),N%4===0){let P=new Te(new Gn(.28,10,6,0,Math.PI*2,0,Math.PI/2),y);P.position.set(z+.3,-.84,ee),e.add(P)}}for(let[N,k]of[[-m+1,x-1],[m-1,x-1],[-m+1,p+1],[m-1,p+1]])o("pachira_aquatica_01",N,.15,k,{height:3.2});for(let N of[-3.4,3.4])o("street_lamp_02",N,.15,s/2+6.4,{height:3.2});let S=[];for(let N=0;N<=a;N++)S[N]=fr.cols.map(([k,Q])=>B(Q-k,.5,s,N===a?ne.darkwood:d,(k+Q)/2,Di(N)-.25,0,e));let w=(N,k,Q,z=e)=>{let ee=[[0,s/2,n+2*k,0],[0,-s/2,n+2*k,Math.PI],[n/2,0,s+2*k,-Math.PI/2],[-n/2,0,s+2*k,Math.PI/2]];for(let[ie,P,T,q]of ee){let pe=new je;pe.position.set(ie,N,P),pe.rotation.y=q,z.add(pe);let me=B(T,.22,k*1.2,g,0,-Q/2,k*.55,pe);me.rotation.x=Math.atan2(Q,k),me.castShadow=!0,B(T,.18,.18,u,0,-Q-.05,k*1.08,pe)}for(let[ie,P]of[[-1,-1],[1,-1],[-1,1],[1,1]]){let T=new Te(new xn(.28,1.6,6),g);T.position.set(ie*(n/2+k*1.05),N-Q+.5,P*(s/2+k*1.05)),T.rotation.set(P*.7,0,-ie*.7),z.add(T)}};for(let N=1;N<a;N++)w(Di(N)+.1,1.5,.55);{let N=Di(a),k=new je;k.position.y=N,e.add(k);let Q=s/2+3,z=7,ee=n+6;for(let ie of[-1,1]){let P=B(ee,.35,Math.hypot(Q,z),g,0,z/2,ie*Q/2,k);P.rotation.x=ie*Math.atan2(z,Q),P.castShadow=!0}B(ee+1,.6,.7,ne.darkwood,0,z+.1,0,k);for(let ie of[-1,1]){let P=new Te(new lt().setFromPoints([new R(0,0,-Q),new R(0,0,Q),new R(0,z,0)]),f);P.geometry.computeVertexNormals(),P.material=f,P.position.x=ie*(ee/2-.2),k.add(P);let T=new Te(new xn(.4,2.4,6),g);T.position.set(ie*(ee/2+.6),z+.8,0),T.rotation.z=-ie*.9,k.add(T)}w(N+.2,3,1.4)}let E=r-.5,L=[],_=new Fe({color:16050902,roughness:.9,emissive:16767392,emissiveIntensity:.12}),M=new Fe({color:15164476,emissive:16751184,emissiveIntensity:.9,roughness:.6});for(let N=0;N<a;N++){let k=Di(N),Q=k+E/2;B(n,E,.3,f,0,Q,-s/2,e);for(let z=0;z<=8;z++)B(.5,E+.4,.5,u,-n/2+n*z/8,Q,-s/2+.05,e);B(n+.3,.35,.45,u,0,k+E,-s/2+.05,e);for(let z of[-1,1]){B(.3,E,s,f,z*n/2,Q,0,e);for(let ee of[-s/4,s/4]){let ie=B(.32,2.2,5,_,z*n/2,k+2.4,ee,e);ie.castShadow=!1,B(.4,.14,5.3,u,z*n/2,k+3.55,ee,e),B(.4,.14,5.3,u,z*n/2,k+1.25,ee,e)}for(let ee of[-s/2,0,s/2])B(.5,E+.4,.5,u,z*n/2,Q,ee,e)}fr.cols.forEach(([z,ee],ie)=>{let P=new je;e.add(P);let T=ee-z,q=(z+ee)/2;v(z+.4,s/2+.1,ee-.4,s/2+.1,k,P),L[N*3+ie]={m:P,ox:0,oz:1},B(T,.35,.45,u,q,k+E,s/2,e);for(let pe of[z,ee])B(.55,E,.55,u,pe,Q,s/2,e);for(let pe of[z+1.2,ee-1.2]){let me=new Te(new bn(.3,.3,.6,12),M);me.position.set(pe,k+E-.75,s/2+.3),me.userData.keep=1,e.add(me),B(.03,.4,.03,ne.post,pe,k+E-.25,s/2+.3,e)}})}let O=(N,k,Q,z)=>{let ee=document.createElement("canvas");ee.width=512,ee.height=160;let ie=ee.getContext("2d");ie.fillStyle="#e9cf9c",ie.fillRect(0,0,512,160),ie.strokeStyle="#8a5a34",ie.lineWidth=14,ie.strokeRect(7,7,498,146),ie.fillStyle="#3a2416",ie.font='bold 74px "Noto Sans TC","Noto Serif TC",sans-serif',ie.textAlign="center",ie.textBaseline="middle",ie.fillText(N,256,84);let P=new Dt(ee);P.colorSpace=tt,P.anisotropy=8;let T=new Te(new yt(3.6,1.12),new Fe({map:P,roughness:.7}));T.position.set(k,Q,z),T.userData.keep=1,e.add(T)};Jd.forEach((N,k)=>N.forEach((Q,z)=>{let[ee,ie]=fr.cols[z];O(Q.name,(ee+ie)/2,Di(k)+E-.75,s/2+.45)})),O("\u842C\u9328\u884C",0,1.6,s/2+14.5);let I=B(3.4,a*r,3.4,Zm,0,Di(0)+a*r/2,s/2-1.9,e);I.castShadow=!1;for(let N of[-1,1])for(let k of[-1,1])B(.2,a*r,.2,u,N*1.7,Di(0)+a*r/2,s/2-1.9+k*1.7,e);let V=B(2.4,2.6,2.4,ne.bronze,0,Di(1)+1.3,s/2-1.9,e);V.userData.keep=1;let C=[];Jd.forEach((N,k)=>N.forEach((Q,z)=>{let[ee,ie]=fr.cols[z],P=ie-ee,T=(ee+ie)/2,q=Di(k),pe=new je;pe.position.set(T,q,0),e.add(pe);let me={group:pe,x:T,z:0,w:P,d:s,floorY:q,roof:null,ceil:S[k+1][z],sides:[L[k*3+z]]};C.push({h:Q,g:pe,p:me,cx:T,y:q,w:P,fi:k,ci:z})}));let U=N=>C.find(k=>k.h.id===N),H=4.4,Y=(N,k,Q,z,ee=4.2,ie=2.3)=>Pi(N.g,k,1.3,-s/2+.2,0,Q,z,ee,ie),$=(N,k,Q=-2)=>k.forEach(z=>is(N.g,z,5,Q,2.2));{let N=U("study"),k=N.g,Q=N.p;N.seats=await Os(k,Q,3,{cols:3,gapX:4.6,cz:-4,screen:"code",two:!0,w:2,props:["ceramic_vase_01","binder_notebook"]}),Nt(k,-4.2,0,-s/2+.4,0,{w:3,h:3.6,n:6}),Nt(k,0,0,-s/2+.4,0,{w:3,h:3.6,n:6}),Nt(k,4.2,0,-s/2+.4,0,{w:3,h:3.6,n:6}),ci(k,0,4.2,-s/2+.25,0,"ink",5,1.4),Us(k,-4,0,6.5,0,3879984),Kn(k,6.2,0,11,3.6,Math.PI/2),o("marble_bust_01",N.cx+6.6,N.y,-9,{height:1.2}),c(k,12,8,0,-4,2892832),$(N,[-4.6,0,4.6],-4),l(k,0,4.5,-2)}{let N=U("living"),k=N.g,Q=N.cx,z=N.y;c(k,16,11,0,-3,4861990),c(k,11,7,0,-3,7033922),o("sofa_03",Q,z,-.2,{width:3.8,rotY:Math.PI}),o("sofa_03",Q,z,-7,{width:3.8,rotY:0}),o("sofa_03",Q-5.6,z,-3.6,{width:3.2,rotY:Math.PI/2}),o("sofa_03",Q+5.6,z,-3.6,{width:3.2,rotY:-Math.PI/2}),Il(k,0,0,-3.6,0,{w:3.4,d:1.5}),o("Chandelier_02",Q,z+4.8,-3.6,{height:2.2}),B(6,1.1,1.2,ne.marble,0,.55,-s/2+3,k),B(6.2,.08,1.4,ne.bronze,0,1.13,-s/2+3,k),o("classic_laptop",Q-1,z+1.2,-s/2+3,{width:.35}),o("tea_set_01",Q+1.6,z+1.2,-s/2+3,{width:.5}),Pi(k,0,1.4,-s/2+.2,0,"lobby-wall",kt.taiex,7,3.2);for(let ee of[-1,1])o("pachira_aquatica_01",Q+ee*8.4,z,-11,{height:2.4}),Kn(k,ee*8.6,0,3,4,Math.PI/2),o("marble_bust_01",Q+ee*8.5,z,9,{height:1.1});$(N,[-5,5],-2),l(k,0,4.5,-3,60,26)}{let N=U("tea"),k=N.g,Q=N.y,z=N.cx;la(k,0,0,-3,7,0,4),o("wine_barrel_01",z+4.8,Q,-12.6,{height:1.1}),o("tea_set_01",z-2.2,Q+1.1,-3,{width:.5}),o("brass_goblets",z+1.2,Q+1.1,-3,{width:.4});for(let ee of[-3.6,0,3.6])Nt(k,ee,0,-s/2+.4,0,{w:3.2,h:3,n:5,fill:0});for(let ee=1;ee<5;ee++)for(let ie of[-3.6,0,3.6])o(ee%2?"wine_bottles_01":"brass_goblets",z+ie-.4,Q+.1+ee*.52,-s/2+.45,{width:ee%2?.7:.4});o("round_wooden_table_01",z,Q,6,{width:1.5});for(let ee of[-1,1])o("dining_chair_02",z+ee*1.3,Q,6,{height:1,rotY:-ee*Math.PI/2});o("pachira_aquatica_01",z-4.6,Q,11,{height:2.2}),$(N,[-2.4,0,2.4],-3),l(k,0,4.5,-2,36,16)}let K=async(N,k,Q,z)=>{let ee=U(N),ie=ee.g;return ee.seats=await Os(ie,ee.p,k,{cz:-3,...Q}),z(ee,ie),c(ie,Math.min(ee.w-2,14),12,0,-3,3095098),l(ie,0,4.5,-3),ee};await K("atelier",6,{cols:3,gapX:6,gapZ:5.2,screen:"design",props:["ceramic_vase_01","stationery_supplies","postcard_set_01"]},(N,k)=>{Y(N,0,"atelier-wall",kt.design(9),5,2.4),Nt(k,-7.4,0,-s/2+.4,0,{w:3,h:3,n:5}),Nt(k,7.4,0,-s/2+.4,0,{w:3,h:3,n:5}),o("standing_chalkboard_01",N.cx-9,N.y,-9,{height:2,rotY:Math.PI/2}),o("standing_chalkboard_01",N.cx+9,N.y,-9,{height:2,rotY:-Math.PI/2}),Kn(k,-5,0,12,4.4),Kn(k,5,0,12,4.4),$(N,[-6,0,6])}),await K("audit",7,{cols:4,gapX:4.4,gapZ:5.2,screen:"audit",two:!1,w:1.7,props:["magnifying_glass_01","vintage_microscope","clipboard"]},(N,k)=>{Y(N,-4.6,"audit-wall",kt.audit,4.2,2.3),Y(N,4.6,"audit-wall2",kt.audit,4.2,2.3),Nt(k,-9,0,-s/2+.4,0,{w:2.2,h:3,n:5}),Nt(k,9,0,-s/2+.4,0,{w:2.2,h:3,n:5}),Kn(k,0,0,12,5),$(N,[-6,0,6])}),await K("contract",3,{cols:3,gapX:3.4,screen:"contract",two:!1,w:1.6,props:["binder_notebook","stationery_supplies","magnifying_glass_01"]},(N,k)=>{Y(N,0,"contract-wall",kt.contract,4.6,2.3),Nt(k,-4.4,0,-s/2+.4,0,{w:2.2,h:3,n:5}),Nt(k,4.4,0,-s/2+.4,0,{w:2.2,h:3,n:5}),o("chinese_cabinet",N.cx,N.y,8,{height:2.2,rotY:Math.PI}),$(N,[-3.4,0,3.4])}),await K("forge",4,{cols:2,gapX:5.4,gapZ:5,screen:"code",props:["office_notepads","binder_notebook"]},(N,k)=>{Y(N,0,"forge-wall",kt.code,5,2.4);for(let Q of[-6.4,6.4]){B(1.2,2.4,1,ne.blackMetal,Q,1.2,-s/2+1,k);for(let z=0;z<8;z++)B(1,.1,.02,ne.screenGlow,Q,.5+z*.28,-s/2+1.52,k)}Us(k,0,0,8,0,3879984),$(N,[-5.4,0,5.4])}),await K("pilot",4,{cols:2,gapX:5.4,gapZ:5,screen:"kanban",props:["clipboard","office_notepads"]},(N,k)=>{Y(N,0,"pilot-wall",kt.kanban,5.4,2.6),o("standing_chalkboard_01",N.cx-6.4,N.y,-9,{height:2}),o("standing_chalkboard_01",N.cx+6.4,N.y,-9,{height:2}),la(k,0,0,7.5,4.6,Math.PI,3),$(N,[-5.4,0,5.4])});{let N=U("drift"),k=N.g;N.seats=await Os(k,N.p,6,{cols:3,gapX:5.4,gapZ:5,cz:-1,screen:"taiex",two:!1,w:2});for(let Q=0;Q<3;Q++){let z=["taiex","sectors","breadth"][Q];Pi(k,(Q-1)*5.8,1.1,-s/2+.2,0,"drift-wall-"+z,kt[z],5.2,3)}zl(k,0,0,-9.4),o("seadogs_compass",N.cx+8.6,N.y,10,{height:1.2}),o("bronze_shark_statue",N.cx-8.6,N.y,10,{width:1.5,rotY:.6}),Kn(k,0,0,12.4,6),c(k,15,12,0,-3,1845808),$(N,[-5.4,0,5.4],-2),l(k,0,4.6,-3,55,24)}{let N=U("meet"),k=N.g,Q=N.y,z=N.cx;bo(k,0,0,-3,0,{w:6.4,d:2});for(let ee=0;ee<4;ee++)for(let ie of[-1,1])o("modern_arm_chair_01",z-2.4+ee*1.6,Q,-3+ie*1.7,{height:.95,rotY:ie>0?Math.PI:0});Pi(k,0,1.2,-s/2+.2,0,"meet-wall",kt.kanban,5,2.6),$(N,[-2,2],-3),l(k,0,4.5,-3,36,16)}let J=[];{let N=U("guest"),k=N.g,Q=N.y,z=N.cx;[-5,0,5].forEach((ee,ie)=>{Cl(k,ee,0,-s/2+2,0,{w:2,l:2.15,throwMat:[ve.throwA,ve.throwB,ve.throwC][ie]}),Ll(k,ee+1.75,0,-s/2+1.1,0),J.push({x:z+ee,z:-s/2+2.9})});for(let ee of[-2.5,2.5])B(.16,4.8,9,Zm,ee,2.4,-s/2+4.6,k);o("vintage_suitcase",z-6,Q,0,{width:.75,rotY:.3}),Us(k,0,0,6,0,3688016),$(N,[-5,0,5],-9),l(k,0,4.5,-8,30,16)}let he=[];{let N=U("gym"),k=N.g,Q=N.y,z=N.cx;for(let ee=0;ee<3;ee++)Dl(k,-3.6+ee*2.2,0,-9,0,"tm"+ee),he.push({x:z-3.6+ee*2.2,z:-9.1});for(let ee=0;ee<2;ee++)kl(k,-3+ee*2,0,-3.6,0);for(let ee=0;ee<2;ee++)Nl(k,1.6+ee*1.3,0,-3.4,0);Ol(k,3.6,0,3,0),Ul(k,-3.6,0,11,Math.PI,{n:8});for(let ee=0;ee<4;ee++)Fl(k,-3.4+ee*1.1,0,5,0,[3890027,7027530,4873019,5917291][ee]);Pi(k,0,1.3,-s/2+.2,0,"gym-class",(ee,ie,P)=>{ee.fillStyle="#0b0d10",ee.fillRect(0,0,ie,P),ee.fillStyle="#e2bf72",ee.font="bold 54px sans-serif",ee.fillText("\u6668\u9593\u8AB2\u8868",40,90),ee.font="36px sans-serif",ee.fillStyle="#d9e4ec",["06:30 \u6668\u8DD1 5 \u516C\u91CC","07:00 \u6838\u5FC3 20 \u5206\u9418","12:10 \u5348\u9593\u98DB\u8F2A","18:30 \u91CD\u8A13\uFF1A\u6DF1\u8E72 5\xD75"].forEach((T,q)=>ee.fillText(T,40,170+q*62))},4.4,2.4),l(k,0,4.5,0,36,16)}let fe=9,Z=(N,k={})=>({id:N.h.id,name:N.h.name,sub:N.h.sub,dept:N.h.dept,p:N.p,center:[N.cx,N.y+1,0],view:[N.cx+(N.cx>0?4:-4),N.y+9,24],seats:N.seats,open:N.h.open,...k}),ue=[],be=U("living");[[be.cx,-.2,Math.PI],[be.cx,-7,0],[be.cx-5.6,-3.6,Math.PI/2],[be.cx+5.6,-3.6,-Math.PI/2]].forEach(([N,k,Q],z)=>{let ee=[Math.sin(Q),Math.cos(Q)],ie=[Math.cos(Q),-Math.sin(Q)];for(let P of z<2?[-1.2,0,1.2]:[-.9,.9])ue.push({x:N+ee[0]*.3+ie[0]*P,y:be.y,z:k+ee[1]*.3+ie[1]*P,r:Q,act:"sit",in:"front"})});let ke=U("tea"),Se=[0,1,2,3].map(N=>({x:ke.cx-2.7+N*1.8,y:ke.y,z:-3+.6-.3,r:Math.PI,act:"sit",in:"front"})),He=U("guest"),Le=J.map(N=>({x:N.x,y:He.y,z:N.z,r:0,act:"sleep",via:[N.x,fe]})),Pe=U("gym"),Ye=[...he.map(N=>({x:N.x,y:Pe.y+.26,z:N.z,r:Math.PI,act:"run",gym:1})),{x:Pe.cx-3.4,y:Pe.y,z:5.9,r:Math.PI,act:"stand",gym:1},{x:Pe.cx-2.3,y:Pe.y,z:5.9,r:Math.PI,act:"stand",gym:1}],G=["study","pilot","forge","audit","atelier","contract","drift","living","tea","gym","guest","meet"];for(let N of G){let k=U(N),Q=N==="living"?{rest:ue}:N==="tea"?{rest:Se}:N==="guest"?{rest:Le}:N==="gym"?{rest:Ye}:{};t.push(Z(k,Q))}return t.nav=C.map(N=>({id:N.h.id,x:N.cx,y:N.y,z:fe,fi:N.fi})),t.floors=Array.from({length:a},(N,k)=>Di(k)),{root:e,halls:t}}var Qm={working:"\u5DE5\u4F5C\u4E2D",waiting:"\u7B49\u5F85",done:"\u5B8C\u6210",error:"\u932F\u8AA4"},$m=[["energy","\u7CBE\u529B"],["focus","\u5C08\u6CE8"],["social","\u793E\u4EA4"],["hunger","\u98E2\u9913"]],Sw="(max-width: 699px)",zn=i=>String(i??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function pr(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!=null&&(n.innerHTML=t),n}function jt(i,e){let t=String(e??"");i.textContent!==t&&(i.textContent=t)}function Bs(i,e){i._html!==e&&(i._html=e,i.innerHTML=e)}var eg=i=>i.live&&(i.live.status==="waiting"||i.live.status==="error"),tg=i=>!!i.where;function ng(i,e){let t=e.avatar||(I=>`estate/p/${I}.jpg`),n=new Map(e.roster.map(I=>[I.id,I])),s={query:"",selected:null,sheetOpen:!1,diaryKey:""};i.classList.add("wm-ui"),i.innerHTML="";let r=pr("header","wm-top wm-card");r.innerHTML=`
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
    </div>`;let a={input:r.querySelector("input"),results:r.querySelector(".wm-results"),period:r.querySelector(".wm-period"),season:r.querySelector(".wm-season"),clock:r.querySelector(".wm-clock")},o=pr("section","wm-kpis"),c=[["present","\u5728\u5834\u4EBA\u6578","\u{1F465}"],["working","\u5DE5\u4F5C\u4E2D","\u{1F4BC}"],["resting","\u4F11\u606F\u4E2D","\u2615"],["attention","\u9700\u8981\u8655\u7406","\u26A0\uFE0F"]],l={};for(let[I,V,C]of c){let U=pr("div",`wm-kpi wm-card wm-kpi-${I}`);U.innerHTML=`<span class="wm-kpi-icon" aria-hidden="true">${C}</span><div><div class="wm-kpi-label">${V}</div><div class="wm-kpi-val">0</div></div>`,l[I]=U.querySelector(".wm-kpi-val"),o.append(U)}let h=pr("section","wm-bottom");h.innerHTML=`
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
    </div>`;let u=h.querySelector(".wm-sheet-handle"),d=h.querySelector(".wm-sheet-sum"),f=h.querySelector(".wm-dept-grid"),g=h.querySelector(".wm-attn-list"),v={};for(let[I,V]of Object.entries(e.depts)){let C=pr("button","wm-dept");C.type="button",C.dataset.dept=I,C.style.setProperty("--dc",V.c),C.innerHTML=`<span class="wm-dot"></span><span class="wm-dept-name">${zn(V.n)}</span><span class="wm-dept-nums"><b class="wm-dept-here">0</b>\uFF0F<span class="wm-dept-total">0</span></span><span class="wm-dept-work">\u5DE5\u4F5C\u4E2D 0</span>`,v[I]={here:C.querySelector(".wm-dept-here"),total:C.querySelector(".wm-dept-total"),work:C.querySelector(".wm-dept-work")},f.append(C)}let m=pr("aside","wm-drawer wm-card");m.setAttribute("aria-hidden","true"),m.innerHTML=`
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
    <button class="wm-seat" type="button">\u770B\u4ED6\u7684\u5EA7\u4F4D</button>`;let p={bar:m.querySelector(".wm-dbar"),avatar:m.querySelector(".wm-avatar"),name:m.querySelector(".wm-dname"),post:m.querySelector(".wm-dpost"),dept:m.querySelector(".wm-ddept"),doing:m.querySelector(".wm-doing"),where:m.querySelector(".wm-where"),mood:m.querySelector(".wm-mood"),status:m.querySelector(".wm-status"),needs:m.querySelector(".wm-needs"),thought:m.querySelector(".wm-thought"),diary:m.querySelector(".wm-diary")},x={};for(let[I,V]of $m){let C=pr("div",`wm-need wm-need-${I}`);C.innerHTML=`<span>${V}</span><div class="wm-track"><i></i></div><b>0</b>`,x[I]={fill:C.querySelector("i"),num:C.querySelector("b")},p.needs.append(C)}i.append(r,o,h,m);function b(I){let V=n.get(I),C=t(I),U=zn((V?.name||"?").slice(0,1)),H=C?`<img src="${zn(C)}" alt="" loading="lazy" onerror="this.remove()">`:"";return`<span class="wm-initial">${U}</span>${H}`}function y(I){s.selected=I,s.diaryKey="",m.classList.toggle("is-open",!!I),m.setAttribute("aria-hidden",I?"false":"true"),i.classList.toggle("wm-has-drawer",!!I),I&&(Bs(p.avatar,b(I)),S(!1)),L()}function S(I){s.sheetOpen=I,h.classList.toggle("is-open",I),u.setAttribute("aria-expanded",String(I))}a.input.addEventListener("input",()=>{s.query=a.input.value.trim().toLowerCase(),E()}),a.input.addEventListener("keydown",I=>{if(I.key==="Escape")a.input.value="",s.query="",E();else if(I.key==="Enter"){let V=a.results.querySelector("[data-id]");V&&V.click()}}),a.input.addEventListener("focus",E),a.results.addEventListener("mousedown",I=>I.preventDefault()),a.results.addEventListener("click",I=>{let V=I.target.closest("[data-id]");V&&(y(V.dataset.id),a.input.blur(),a.results.hidden=!0)}),a.input.addEventListener("blur",()=>setTimeout(()=>a.results.hidden=!0,120)),f.addEventListener("click",I=>{let V=I.target.closest("[data-dept]");V&&e.onDept&&(e.onDept(V.dataset.dept),S(!1))}),g.addEventListener("click",I=>{let V=I.target.closest("[data-id]");V&&y(V.dataset.id)}),u.addEventListener("click",()=>S(!s.sheetOpen)),m.querySelector(".wm-close").addEventListener("click",()=>y(null)),m.querySelector(".wm-seat").addEventListener("click",()=>{s.selected&&e.onSelect&&e.onSelect(s.selected)});let w=I=>{I.key==="Escape"&&s.selected&&document.activeElement!==a.input&&y(null)};document.addEventListener("keydown",w);function E(){let I=s.query;if(!I){a.results.hidden=!0,Bs(a.results,"");return}let V=e.roster.filter(U=>`${U.name} ${U.post}`.toLowerCase().includes(I)).slice(0,8),C=V.length?V.map(U=>{let H=e.depts[U.dept];return`<button type="button" class="wm-result" data-id="${zn(U.id)}" role="option">
              <span class="wm-avatar">${b(U.id)}</span>
              <span class="wm-result-text"><b>${zn(U.name)}</b><small>${zn(U.post)}</small></span>
              <span class="wm-dot" style="--dc:${zn(H?.c||"#bbb")}"></span>
            </button>`}).join(""):'<div class="wm-empty">\u627E\u4E0D\u5230\u7B26\u5408\u7684\u4EBA</div>';Bs(a.results,C),a.results.hidden=document.activeElement!==a.input}function L(){var he;let I=e.people()||[],V=new Map(I.map(fe=>[fe.id,fe])),C=e.clock?e.clock():{};jt(a.period,C.period||""),jt(a.season,C.season||""),jt(a.clock,C.text||""),a.period.hidden=!C.period,a.season.hidden=!C.season;let U=I.filter(tg),H=U.filter(fe=>fe.live?.status==="working").length,Y=I.filter(eg),$=Math.max(0,U.length-H-U.filter(eg).length);jt(l.present,`${U.length}\uFF0F${e.roster.length}`),jt(l.working,H),jt(l.resting,$),jt(l.attention,Y.length),o.querySelector(".wm-kpi-attention").classList.toggle("is-alert",Y.length>0);let K={};for(let fe of e.roster){let Z=K[he=fe.dept]||(K[he]={total:0,here:0,work:0});Z.total++;let ue=V.get(fe.id);ue&&tg(ue)&&Z.here++,ue&&ue.live?.status==="working"&&Z.work++}for(let[fe,Z]of Object.entries(v)){let ue=K[fe]||{total:0,here:0,work:0};jt(Z.here,ue.here),jt(Z.total,ue.total),jt(Z.work,`\u5DE5\u4F5C\u4E2D ${ue.work}`)}let J=Y.slice().sort((fe,Z)=>(fe.live.status==="error"?0:1)-(Z.live.status==="error"?0:1));Bs(g,J.length?J.slice(0,5).map(fe=>{let Z=n.get(fe.id),ue=fe.live.status;return`<li data-id="${zn(fe.id)}" class="wm-attn-item is-${ue}">
                <span class="wm-badge is-${ue}">${Qm[ue]}</span>
                <span class="wm-attn-text"><b>${zn(Z?.name||fe.id)}</b><small>${zn(fe.live.message||"")}</small></span>
              </li>`}).join("")+(J.length>5?`<li class="wm-more">\u9084\u6709 ${J.length-5} \u7B46</li>`:""):'<li class="wm-empty">\u76EE\u524D\u6C92\u6709\u8981\u8655\u7406\u7684\u4E8B \u2728</li>'),jt(d,`\u90E8\u9580 \u25B4 \u3000\u5728\u5834 ${U.length} \xB7 \u5DE5\u4F5C\u4E2D ${H}`),u.classList.toggle("is-alert",Y.length>0),s.selected&&_(V.get(s.selected)),s.query&&E()}function _(I){let V=n.get(s.selected)||{},C=e.depts[V.dept]||{n:"",c:"#bbb"};if(m.style.setProperty("--dc",C.c),jt(p.name,V.name||s.selected),jt(p.post,V.post||""),jt(p.dept.lastElementChild,C.n),!I){jt(p.doing,"\u4E0D\u5728\u5834"),jt(p.where,""),jt(p.mood,"\u2014"),Bs(p.status,""),jt(p.thought,""),Bs(p.diary,"");return}jt(p.doing,I.doing||"\u2014"),jt(p.where,I.where?`\u{1F4CD} ${I.where}`:"\u4E0D\u5728\u5834");let[U,H]=I.mood||[];jt(p.mood,`${H||""} ${U||"\u2014"}`.trim());let Y=I.live?.status;Bs(p.status,Y?`<span class="wm-badge is-${Y}">${Qm[Y]||zn(Y)}</span>${I.live.message?`<small>${zn(I.live.message)}</small>`:""}`:"\u2014");for(let[J]of $m){let he=Math.max(0,Math.min(1,Number(I.needs?.[J])||0)),fe=Math.round(he*100),Z=`${fe}%`;x[J].fill.style.width!==Z&&(x[J].fill.style.width=Z),x[J].fill.classList.toggle("is-low",J==="hunger"?he>.75:he<.25),jt(x[J].num,fe)}jt(p.thought,I.thought?`\u{1F4AD} ${I.thought}`:"\uFF08\u653E\u7A7A\u4E2D\uFF09");let $=I.diary||[],K=`${s.selected}:${$.length}:${$.at(-1)?.t??""}`;K!==s.diaryKey&&(s.diaryKey=K,Bs(p.diary,$.length?$.slice().reverse().map(J=>`<li class="wm-entry is-${zn(J.kind||"note")}"><time>${zn(J.t)}</time><p>${zn(J.text)}</p></li>`).join(""):'<li class="wm-empty">\u4ECA\u5929\u9084\u6C92\u5BEB\u65E5\u8A18</li>'))}let M=window.matchMedia(Sw),O=()=>S(!1);return M.addEventListener?.("change",O),L(),{update:L,select:y,destroy(){document.removeEventListener("keydown",w),M.removeEventListener?.("change",O),i.innerHTML="",i.classList.remove("wm-ui","wm-has-drawer")}}}var ig=[{k:"midnight",from:0,to:5,sky:"sky_midnight",sun:[.3,.6,-.5],sunC:9414364,sunI:.3,exp:1,bgI:.55,fog:1185830,fogD:.0011,hemi:.07,night:1},{k:"sunrise",from:5,to:7,sky:"sky_sunrise",sun:[.85,.16,.25],sunC:16756858,sunI:2.4,exp:.95,bgI:1,fog:14137510,fogD:9e-4,hemi:.18,night:.45},{k:"morning",from:7,to:11,sky:"sky_morning",sun:[.6,.55,.45],sunC:16773336,sunI:3,exp:1,bgI:1,fog:13293794,fogD:9e-4,hemi:.32,night:0},{k:"noon",from:11,to:13,sky:"sky_noon",sun:[.15,.95,.25],sunC:16775920,sunI:3.4,exp:.92,bgI:1,fog:13819366,fogD:8e-4,hemi:.38,night:0},{k:"afternoon",from:13,to:17,sky:"sky_afternoon",sun:[-.55,.5,.45],sunC:16769720,sunI:3.1,exp:.98,bgI:1,fog:13685970,fogD:9e-4,hemi:.3,night:0},{k:"dusk",from:17,to:19,sky:"sky_dusk",sun:[-.8,.14,.3],sunC:16751196,sunI:2.6,exp:.95,bgI:1,fog:12096895,fogD:7e-4,hemi:.16,night:.6},{k:"night",from:19,to:24,sky:"sky_night",sun:[-.4,.5,-.4],sunC:11122918,sunI:.45,exp:1,bgI:.7,fog:1581103,fogD:.001,hemi:.09,night:1}],So=i=>ig.find(e=>i>=e.from&&i<e.to)||ig[0],sg=i=>{let e=So(i).k;return e==="midnight"||e==="night"?"night":e==="sunrise"||e==="dusk"?"dusk":"day"},Qd={\u6625:{sunMul:16773362,sunK:.95,fogMul:16181486,leaf:13231016,leafB:15775944,grass:12573082,fall:"petal"},\u590F:{sunMul:16777215,sunK:1.12,fogMul:16777215,leaf:10470012,leafB:9285738,grass:10929278,fall:"firefly"},\u79CB:{sunMul:16770756,sunK:1,fogMul:15917772,leaf:14716990,leafB:12737068,grass:13153914,fall:"leaf"},\u51AC:{sunMul:14674175,sunK:.82,fogMul:15134198,leaf:9413522,leafB:14673642,grass:14278624,fall:"snow"}},wo=null;function Ew(i,e){wo=[];let t=new Set;i.traverse(n=>{(n.material?Array.isArray(n.material)?n.material:[n.material]:[]).forEach(r=>{t.has(r)||!r.color||/leaves|shrub|niwaki_leaf|niwaki_foliage/i.test(r.name)&&(t.add(r),wo.push({m:r,base:r.color.clone(),alt:/shrub|foliage/i.test(r.name)}))})}),e.grass&&wo.push({m:e.grass,base:e.grass.color.clone(),grass:!0})}function rg(i,e,t){wo||Ew(i,e);let n=Qd[t],s=new Ae;wo.forEach(r=>{s.set(r.grass?n.grass:r.alt?n.leaf:n.leafB),r.m.color.copy(r.base).multiply(s).multiplyScalar(r.grass?1.15:1.35)})}var Wl=class{constructor(e){this.n=900;let t=new lt;this.pos=new Float32Array(this.n*3),this.vel=new Float32Array(this.n*3),this.ph=new Float32Array(this.n);for(let n=0;n<this.n;n++)this.ph[n]=Math.random()*100,this.reset(n,!0);t.setAttribute("position",new xt(this.pos,3)),this.mat=new sr({size:.35,transparent:!0,depthWrite:!1,sizeAttenuation:!0,map:this.sprite()}),this.pts=new jr(t,this.mat),this.pts.frustumCulled=!1,this.pts.raycast=()=>{},this.pts.userData.screen=1,e.add(this.pts),this.center=new R,this.kind=null}sprite(){let e=document.createElement("canvas");e.width=e.height=64;let t=e.getContext("2d"),n=t.createRadialGradient(32,32,0,32,32,32);return n.addColorStop(0,"rgba(255,255,255,1)"),n.addColorStop(.45,"rgba(255,255,255,.8)"),n.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=n,t.fillRect(0,0,64,64),new Dt(e)}reset(e,t){this.pos[e*3]=(Math.random()-.5)*60*2,this.pos[e*3+1]=t?Math.random()*30:30,this.pos[e*3+2]=(Math.random()-.5)*60*2}set(e,t){this.kind=e,this.night=t;let n=e==="firefly"?t>.5:e!==null;this.pts.visible=n;let s={petal:[16762070,.32,.9],leaf:[14251822,.38,.95],snow:[16777215,.26,.85],firefly:[14221178,.3,1]}[e]||[16777215,.3,.8];this.mat.color.set(s[0]),this.mat.size=s[1],this.mat.opacity=s[2],this.mat.blending=e==="firefly"?Yi:bs,this.pts.geometry.setDrawRange(0,e==="firefly"?260:e==="snow"?this.n:520)}update(e,t,n){if(!this.pts.visible)return;this.pts.position.set(t.x,Math.max(0,t.y-6),t.z);let s=this.kind,r=this.pos;for(let a=0;a<this.n;a++){let o=a*3,c=this.ph[a];if(s==="firefly"){r[o]+=Math.sin(n*.7+c)*e*.8,r[o+1]=1.5+c%6+Math.sin(n*.9+c*2)*.8,r[o+2]+=Math.cos(n*.6+c)*e*.8;continue}let l=s==="snow"?1.1:s==="leaf"?1.6:.9,h=s==="snow"?.4:1.4;r[o]+=(Math.sin(n*.8+c)*h+.6)*e,r[o+1]-=l*e*(.7+c%1*.6),r[o+2]+=Math.cos(n*.6+c*1.3)*h*e,(r[o+1]<-2||Math.abs(r[o])>70||Math.abs(r[o+2])>70)&&this.reset(a,!1)}this.pts.geometry.attributes.position.needsUpdate=!0,s==="firefly"&&(this.mat.opacity=.7+Math.sin(n*3)*.3)}};function ag(i,e,t){let n=new qr(i,3),s=n.attributes.position;for(let r=0;r<s.count;r++){let a=s.getX(r),o=s.getY(r),c=s.getZ(r),l=.75+Is(a*.9+t,c*.9+o*.7+t*3,4)*.55;s.setXYZ(r,a*l,o*e*l*(o<0?.55:1),c*l)}return n.computeVertexNormals(),n}var ma=null;function Tw(){if(ma)return ma;let i=document.createElement("canvas");i.width=i.height=256;let e=i.getContext("2d"),t=7,n=()=>(t=t*16807%2147483647)/2147483647;for(let s=0;s<9;s++){let r=40+n()*176,a=50+n()*160;for(let o=0;o<46;o++){let c=n()*Math.PI*2,l=28+n()*34,h=22+n()*22,u=95+n()*25;e.strokeStyle=`hsl(${u},${18+n()*16}%,${h}%)`,e.lineWidth=1.4+n()*1.4,e.lineCap="round",e.beginPath(),e.moveTo(r,a),e.quadraticCurveTo(r+Math.cos(c)*l*.5,a+Math.sin(c)*l*.5-4,r+Math.cos(c)*l,a+Math.sin(c)*l),e.stroke()}}return ma=new Dt(i),ma.colorSpace=tt,ma.anisotropy=4,ma}function og(i,e,t,n,s,r,a){let o=a*7919+13,c=()=>(o=o*16807%2147483647)/2147483647,l=[];for(let h=0;h<r;h++){let u=c()*Math.PI*2,d=Math.acos(1-1.6*c()),f=Math.sin(d)*Math.cos(u),g=Math.cos(d),v=Math.sin(d)*Math.sin(u),m=(.55+c()*.45)*Math.min(n,1.3),p=new yt(m,m*.8),x=new Re().lookAt(new R(0,0,0),new R(f,g*.6,v),new R(0,1,0));p.applyMatrix4(new Re().makeRotationZ(c()*Math.PI*2)),p.applyMatrix4(new Re().makeRotationX((c()-.5)*.9)),p.applyMatrix4(x),p.translate(i+f*n*.85,e+g*s*.9,t+v*n*.85);let b=p.attributes.normal;for(let y=0;y<b.count;y++)b.setXYZ(y,f,g+.35,v);l.push(p)}return co(l)}function $d(i){let e=(()=>{let f=i*9301+49297;return()=>(f=f*16807%2147483647)/2147483647})(),t=[],n=[],s=[],r=(e()-.5)*.7,a=5+e()*2.5,o=[];for(let f=0;f<=6;f++){let g=f/6;o.push(new R(Math.sin(g*2.4+i)*.9+r*g*3,g*a,Math.cos(g*1.7+i)*.5))}let c=new Va(o);t.push(new Ka(c,16,.32,7,!1));let l=4+Math.floor(e()*3);for(let f=0;f<l;f++){let g=.35+f/l*.65,v=c.getPoint(g),m=e()*Math.PI*2,p=1.6+e()*2.2*(1-g*.5),x=v.clone().add(new R(Math.cos(m)*p,.4+e()*.6,Math.sin(m)*p));t.push(new Ka(new Wa(v,x),2,.14,5,!1));let b=1.3+e()*.9*(1.1-g*.4),y=ag(b*.82,.4,i*7+f);y.translate(x.x,x.y+.25,x.z),n.push(y),s.push(og(x.x,x.y+.3,x.z,b,b*.42,Math.round(55*b),i*31+f))}let h=1.4+e()*.5,u=c.getPoint(1),d=ag(h*.82,.5,i*11);return d.translate(u.x,u.y+.3,u.z),n.push(d),s.push(og(u.x,u.y+.35,u.z,h,h*.5,Math.round(60*h),i*53)),{trunk:co(t),foliage:co(n),leaves:co(s)}}function Xl(i,e,t=7){let n=new Fe({color:1845785,roughness:1,name:"niwaki_foliage"}),s=new Fe({map:Tw(),alphaTest:.4,side:Tt,roughness:.85,color:10135698,name:"niwaki_leaf"}),r=rn("rock_face",{size:.8,color:9074018}),a=[$d(1),$d(2),$d(3)];a.forEach((o,c)=>{let l=e.filter((m,p)=>p%a.length===c);if(!l.length)return;let h=new En(o.trunk,r,l.length),u=new En(o.foliage,n,l.length),d=new En(o.leaves,s,l.length),f=new Re,g=new Ft,v=new R;l.forEach(([m,p,x,b=1,y=0],S)=>{g.setFromAxisAngle(new R(0,1,0),y),v.setScalar(b*t/7),f.compose(new R(m,p,x),g,v),h.setMatrixAt(S,f),u.setMatrixAt(S,f),d.setMatrixAt(S,f)}),[h,u,d].forEach(m=>{m.castShadow=!0,m.receiveShadow=!0,m.computeBoundingSphere(),i.add(m)})})}var Gs=new URLSearchParams(location.search),cg=/^\d{1,2}$/.test(Gs.get("h")||"")?+Gs.get("h"):null,pf=Gs.has("shot"),pE=(()=>{try{return localStorage.getItem("wm-quality")}catch{return null}})(),Ni=["low","mid","high"].includes(Gs.get("q"))?Gs.get("q"):"high",gi={low:{pr:1,floor:.8,shadow:1024,soft:!1,bloom:!1,smaa:!1,gtao:!1,lights:2,trees:.6},mid:{pr:1.5,floor:1,shadow:2048,soft:!1,bloom:!0,smaa:!0,gtao:!1,lights:4,trees:1},high:{pr:2,floor:1.5,shadow:4096,soft:!0,bloom:!0,smaa:!0,gtao:!0,lights:6,trees:1}}[Ni],ga=!Gs.has("island"),ls=(window.__ROSTER__||[]).slice();ls.some(i=>i.id==="cloud")||ls.push({id:"cloud",name:"\u5C0F\u96F2",post:"\u898B\u7FD2\u756B\u5E2B",dept:"design",sup:"ux",skills:["\u67D4\u5149\u63D2\u756B","Q \u7248\u89D2\u8272"],tools:[]});ls.splice(0,ls.length,...Ef(ls));var mg=Tf(window.__TALK__||{talks:[]},ls),gt=i=>document.querySelector(i),os=i=>{let e=gt("#load b");e&&(e.textContent=i)},Zt=new Ua({antialias:!1,powerPreference:"high-performance"}),Zl=Math.min(devicePixelRatio,gi.pr),lg=Math.min(Zl,gi.floor),fi=Zl;Zt.setPixelRatio(fi);Zt.setSize(innerWidth,innerHeight);Zt.toneMapping=Qa;Zt.toneMappingExposure=.9;Zt.shadowMap.enabled=!0;Zt.shadowMap.type=gi.soft?Ru:Jc;Zt.shadowMap.autoUpdate=!1;Zt.localClippingEnabled=!0;gt("#app").appendChild(Zt.domElement);sm(Zt.capabilities.getMaxAnisotropy());var ft=new Rc,dn=new en(38,innerWidth/innerHeight,.3,9e3);dn.position.set(...ga?innerWidth/innerHeight<1?[-104,56,160]:[-60,32,92]:[-125,115,185]);var Ht=new al(dn,Zt.domElement);Ht.target.set(...ga?[0,9,0]:[-5,14,-25]);Ht.enableDamping=!0;Ht.dampingFactor=.07;Ht.maxPolarAngle=Math.PI*.47;Ht.minDistance=1.5;Ht.maxDistance=900;Ht.screenSpacePanning=!1;var Aw={spring:"\u6625",summer:"\u590F",autumn:"\u79CB",fall:"\u79CB",winter:"\u51AC",\u6625:"\u6625",\u590F:"\u590F",\u79CB:"\u79CB",\u51AC:"\u51AC"}[Gs.get("season")||""]||null;function gg(){let i=new Date(Date.now()+288e5);return{h:cg??i.getUTCHours(),m:cg===null?i.getUTCMinutes():0,date:i.toISOString().slice(0,10),season:Aw||Gm(i.getUTCMonth()+1)}}var St={...gg()};St.period=Zd(St.h);var Rw=sg,Jn=new Jr(16777215,3);Jn.castShadow=!0;Jn.shadow.mapSize.set(gi.shadow,gi.shadow);Object.assign(Jn.shadow.camera,{left:-200,right:200,top:160,bottom:-160,near:10,far:900});Jn.shadow.bias=-4e-4;Jn.shadow.normalBias=.04;ft.add(Jn,Jn.target);var bg=new Yc(12572415,3813926,.3);ft.add(bg);var Hs={sunDir:new R(.5,.6,.4).normalize(),waterRes:Ni==="high"?1024:512},Pw=new Vr(Zt),jl={};function Cw(i){let e=Ls+"hdri/"+i+".hdr",t=jl[i]?null:yl?Ed(e).then(n=>{let s=new to().parse(n),r=new Mi(s.data,s.width,s.height,In,s.type);return r.colorSpace=Wt,r.minFilter=r.magFilter=Lt,r.generateMipmaps=!1,r.flipY=!0,r.needsUpdate=!0,r}):new to().loadAsync(e);return jl[i]||(jl[i]=t.then(n=>(n.mapping=Ia,{bg:n,env:Pw.fromEquirectangular(n).texture}))),jl[i]}var pi;async function To(){let i=So(St.h),e=Qd[St.season],t=await Cw(i.sky);ft.background=t.bg,ft.environment=t.env,ft.backgroundIntensity=i.bgI,ft.fog=new Ac(new Ae(i.fog).multiply(new Ae(e.fogMul)),i.fogD*(St.season==="\u51AC"?1.5:St.season==="\u6625"?1.2:1)),Hs.sunDir.set(...i.sun).normalize(),St.season==="\u51AC"&&(Hs.sunDir.y*=.75,Hs.sunDir.normalize()),St.season==="\u590F"&&(Hs.sunDir.y*=1.15,Hs.sunDir.normalize()),Jn.color.set(i.sunC).multiply(new Ae(e.sunMul)),Jn.intensity=i.sunI*e.sunK,bg.intensity=i.hemi,Zt.toneMappingExposure=i.exp,vg&&rg(ft,ne,St.season),Ao&&Ao.set(e.fall,i.night),pi&&pi.water.material.uniforms.sunDirection.value.copy(Hs.sunDir),pi&&pi.clouds.forEach(n=>n.material.color.set(i.night>.9?7042960:i.night>.3?15979197:16052972)),Mn.glow.forEach(n=>{n.material.emissive&&(n.userData.own||(n.userData.screen=n.material===ne.screenGlow,n.material=n.material.clone(),n.userData.own=1),n.material.emissiveIntensity=n.userData.screen?1.2:.03+i.night*2.6)}),lf=i.night,Yl=0,ne.glass.emissive.set(16756838),ne.glass.emissiveIntensity=i.night*.55,gt("#clock").innerHTML=xg()}var xg=()=>`<b>${String(St.h).padStart(2,"0")}:${String(St.m).padStart(2,"0")}</b>\u53F0\u7063\u6642\u9593\u30FB${St.season}\u30FB${St.period}`,vg=!1,Ao=null,lf=0,Yl=0,Lw=Array.from({length:gi.lights},()=>{let i=new Ti(16763274,0,20,2);return ft.add(i),i});function Iw(i){if(Yl-=i,Yl>0||(Yl=.5,!Mn.lights.length))return;Mn.lights[0].world||Mn.lights.forEach(n=>{n.parent.updateMatrixWorld(!0),n.world=n.at.clone().applyMatrix4(n.parent.matrixWorld)});let e=Ht.target,t=lf>0?Mn.lights.slice().sort((n,s)=>n.world.distanceToSquared(e)-s.world.distanceToSquared(e)):[];Lw.forEach((n,s)=>{let r=t[s];r?(n.position.copy(r.world),n.distance=r.dist,n.intensity=r.on*lf):n.intensity=0})}function Dw(){let i=Ht.target;Jn.target.position.copy(i),Jn.position.copy(i).addScaledVector(Hs.sunDir,400);let e=Math.min(200,Math.max(40,dn.position.distanceTo(i)*.9));Object.assign(Jn.shadow.camera,{left:-e,right:e,top:e,bottom:-e}),Jn.shadow.camera.updateProjectionMatrix()}var Vs=new ll(Zt,new It(innerWidth*fi,innerHeight*fi,{type:Ut,samples:Ni==="high"?4:Ni==="mid"?2:0}));Vs.addPass(new hl(ft,dn));var cs=null;gi.gtao&&(cs=new ta(ft,dn,innerWidth,innerHeight),cs.output=ta.OUTPUT.Default,cs.blendIntensity=.85,Vs.addPass(cs));var Jl=new na(new de(innerWidth/2,innerHeight/2),.35,.6,.9);Jl.enabled=gi.bloom;Vs.addPass(Jl);Vs.addPass(new fl);var yg=new ml(innerWidth*Zt.getPixelRatio(),innerHeight*Zt.getPixelRatio());yg.enabled=gi.smaa;Vs.addPass(yg);var fn,Rn=[],Oi=null,Ql=null;async function kw(){if(os("\u6E96\u5099\u6750\u8CEA"),rm(),Sm(),await To(),ga){os("\u84CB\u5927\u6A13");let e=await Jm(ft);Rn=e.halls,Rn.nav=e.halls.nav,Rn.floors=e.halls.floors,await To()}else{os("\u84CB\u5CF6"),pi=hm(ft,Hs),await To(),os("\u84CB\u5EFA\u7BC9"),Rn=(await ym(ft)).halls;let t=Rn.map(h=>h.p).filter(h=>h&&h.w).map(h=>[h.x-h.w/2-5,h.z-h.d/2-5,h.x+h.w/2+5,h.z+h.d/2+5]);t.push([-112,21,-78,39],[-112,-55,-88,-25],[58,-51,92,-29],[-129,-1,-111,21]),t.push([-12,-16,12,44],[-26,10,26,40],[30,-6,62,18],[82,26,134,50],[116,-46,140,-24]);let n=(h,u)=>pi.road.some(([d,f,g,v])=>{let m=Math.hypot(g-d,v-f),p=Math.max(0,Math.min(1,((h-d)*(g-d)+(u-f)*(v-f))/(m*m)));return Math.hypot(h-(d+p*(g-d)),u-(f+p*(v-f)))<7}),s=(h,u)=>t.some(([d,f,g,v])=>h>d&&h<g&&u>f&&u<v)||n(h,u)||!vn(h,u,Ai)||vn(h,u,ts)&&u>-24&&u<-14||Math.abs(u+20)<4&&vn(h,u,ts),r=(h,u,d)=>vn(h,u,d)&&(!vn(h+9,u,d)||!vn(h-9,u,d)||!vn(h,u+9,d)||!vn(h,u-9,d));os("\u7A2E\u6A39");let a=sa(Math.round((Ni==="high"?110:80)*gi.trees),[-190,-130,185,95],(h,u)=>s(h,u)||vn(h,u,hr)&&!r(h,u,hr)&&Math.random()<.55,7,7),o=sa(34,[-190,-130,185,95],(h,u)=>s(h,u)||vn(h,u,ts),13,12),c=sa(Math.round(420*gi.trees),[-190,-130,185,95],s,23,2.6),l=[];Ai.forEach(([h,u],d)=>{let[f,g]=Ai[(d+1)%Ai.length];for(let v=0;v<1;v+=.12)l.push([h+(f-h)*v,-1,u+(g-u)*v,1+Math.random(),Math.random()*6])}),await Promise.all([Ds(ft,"island_tree_01",o.slice(0,10),{height:11}),Ds(ft,"island_tree_02",o.slice(10,Ni==="high"?26:18),{height:9}),Ds(ft,"shrub_02",c.filter((h,u)=>u%3===0),{height:1.4,shadow:!1}),Ds(ft,"shrub_04",c.filter((h,u)=>u%3===1),{height:1,shadow:!1}),Ds(ft,"rock_moss_set_01",c.filter((h,u)=>u%3===2).slice(0,30),{height:1.2}),Ds(ft,"boulder_01",l,{height:9}),Ds(ft,"boulder_01",[[-100,ze.l2,28,.25],[-90,ze.l2,33,.18],[-104,ze.l2,-44,.22],[72,ze.l2,-38,.25],[80,ze.l2,-44,.16],[-122,ze.l2,12,.2]],{height:9})]),Xl(ft,a,8),Xl(ft,sa(60,[-150,-100,150,60],(h,u)=>s(h,u)||!(vn(h,u,hr)&&!vn(h,u,ts)),41,6),5.5),Xl(ft,sa(45,[-140,-102,150,-14],(h,u)=>s(h,u)||!vn(h,u,ts),59,5),5),os("\u9EDE\u71C8\u7C60"),await _m(ft,[[-150,ze.l1,100],[-130,ze.l1,98],[-110,ze.l1,95],[-88,ze.l1+3,84],[-74,ze.l2,66],[-50,ze.l2,46],[-26,ze.l2,44],[8,ze.l2,44],[-8,ze.l2,44],[24,ze.l2,44],[-8,ze.l3,-17],[8,ze.l3,-17],[40,ze.l2,18],[60,ze.l2,18]]);for(let[h,u]of[[-60,-18],[-30,-18],[30,-18],[60,-18],[90,-18],[120,-18]])zt(ft,"street_lamp_02",{pos:[h,ze.l3,u],height:4.2})}os("\u64FA\u5BB6\u5177"),await om(ft),Em(ft);let i=[...Mn.glow];if(ft.traverse(e=>{e.userData.keep&&i.push(e)}),Rn.forEach(e=>{let t=e.p||{};i.push(t.roof,t.ceil,e.skin,e.extraRoof&&e.extraRoof.group,e.extraRoof&&e.extraRoof.roof,e.extraRoof&&e.extraRoof.ceil),(t.sides||[]).forEach(n=>i.push(n.m,n.trim)),(e.extraRoof&&e.extraRoof.sides||[]).forEach(n=>i.push(n.m,n.trim))}),Tm(ft,i.filter(Boolean)),cm(ft),!Gs.has("rawwater")&&pi){let e=new Set;uo.forEach(c=>c.ims.forEach(l=>e.add(l))),ft.traverse(c=>{(c.name==="books"||c.userData.screen)&&e.add(c)});let t=pi.water,n=t.onBeforeRender,s=Ni==="high"?1:Ni==="mid"?2:4,r=0,a=new R,o=new Ft;t.onBeforeRender=function(...c){let l=c[2];if(l&&a.distanceToSquared(l.position)<1e-6&&Math.abs(o.dot(l.quaternion))>.999999&&r++%s)return;l&&(a.copy(l.position),o.copy(l.quaternion));let u=[];e.forEach(f=>{u.push(f.visible),f.visible=!1}),n.apply(this,c);let d=0;e.forEach(f=>{f.visible=u[d++]})}}if(Ao=new Wl(ft),vg=!0,await To(),os("\u53EB\u5927\u5BB6\u4F86\u4E0A\u73ED"),ga?Km(Rn):Ym(Rn),fn=new Vl(ft,Rn,ls,mg,gt("#labels")),await fn.init(St),Nw(),ga){document.body.classList.add("office");let e=Object.fromEntries(Object.entries(zs).map(([s,r])=>[s,{n:r.n,c:r.c}])),t=s=>{let r=Rn.find(a=>a.id===(s.where==="work"?s.home:s.where));return r?r.name:""},n={roster:ls,depts:e,people:()=>fn.list.map(s=>{let r=fn.live[s.r.id]||{},a=["working","waiting","done","error"].includes(r.status)?r.status:s.where==="work"?"working":"done";return{id:s.r.id,where:s.away?"":t(s)||"\u5927\u6A13",doing:s.mind.doing,mood:s.mind.mood,needs:s.mind.need,thought:s.mind.thought,diary:(da(St.date)[s.r.id]||s.log).slice(-40),live:{status:a,message:r.message||""}}}),clock:()=>({text:`${String(St.h).padStart(2,"0")}:${String(St.m).padStart(2,"0")}`,period:St.period,season:St.season}),onSelect:s=>{let r=fn.list.find(a=>a.r.id===s);if(r&&!r.away){mi=r;let a=r.o.position.clone();Ro(a.clone().add(new R(4,3.2,5)),a.clone().setY(a.y+1),1.2)}},onDept:s=>{let r=zs[s]&&zs[s].hall;r&&ba(r)}};Ql=ng(gt("#ui"),n),setInterval(()=>Ql.update(),1e3)}location.hash.length>1&&ba(location.hash.slice(1)),window.__gap=(e,t,n,s)=>{let a=new es(new R(e,t,n),new R(0,-1,0),0,6).intersectObjects(ft.children,!0).find(o=>o.object.name!==s&&o.object.visible&&!(o.object.material&&o.object.material.transparent));return a?a.distance-.03:9},gt("#load").classList.add("done"),window.__world={placed:uo,scene:ft,camera:dn,controls:Ht,people:fn,halls:Rn,go:ba,renderer:Zt,step:(e=1,t=.1)=>{for(let n=0;n<e;n++)uf.getDelta(),df=t,xf();df=0}}}var Zn=null,mi=null;function Ro(i,e,t=1.6){Zn={t:0,dur:t,p0:dn.position.clone(),t0:Ht.target.clone(),p1:new R(...i),t1:new R(...e)}}var hg=ga?{get pos(){return innerWidth/innerHeight<1?[-104,56,160]:[-60,32,92]},get target(){return innerWidth/innerHeight<1?[0,9,0]:[0,9,0]}}:{pos:[-125,115,185],target:[-5,12,-25]};function ug(i){Rn.forEach(e=>{let t=!i||e.p!==i.p;e.p&&e.p.roof&&(e.p.roof.visible=t),e.p&&e.p.ceil&&(e.p.ceil.visible=t),e.extraRoof&&(e.extraRoof.group.visible=t),e.skin&&(e.skin.visible=t),e.p&&e.p.sides&&e.p.sides.forEach(n=>{let s=!0;if(!t&&n.slats)s=!1;else if(!t&&e.view){let r=e.view[0]-e.p.x,a=e.view[2]-e.p.z;s=!(n.ox*r+n.oz*a>0)}n.m.visible=s,n.trim&&(n.trim.visible=s)})})}function ba(i,e=!1){mi=null,gf();let t=Rn.find(n=>n.id===i);if(!t){Oi=null,ug(null),Ro(hg.pos,hg.target,e?.01:1.6),gt("#crumb").textContent="",document.body.classList.remove("focus","drift"),history.replaceState(null,"",location.pathname+location.search),hf();return}Oi=t,ug(t),Ro(t.view,t.center,e?.01:1.6),document.body.classList.toggle("drift",t.id==="drift"),gt("#crumb").textContent=`${t.name}\u30FB${t.sub}`,document.body.classList.add("focus"),history.replaceState(null,"","#"+i),hf()}function _g(){let i=gt("#trading");if(!i)return;let e=i.querySelector("iframe");e.src||(e.src="trading-room.html"),i.classList.add("on")}{let i=gt("#trading");i&&(i.querySelector(".x").onclick=()=>i.classList.remove("on"));let e=gt("#openTR");e&&(e.onclick=_g)}function Nw(){gt("#dock").innerHTML='<button data-id="">\u5168\u5CF6</button>'+Rn.map(i=>`<button data-id="${i.id}" style="${i.dept?`--c:${zs[i.dept].c}`:""}">${i.name}</button>`).join(""),gt("#dock").querySelectorAll("button").forEach(i=>i.onclick=()=>ba(i.dataset.id)),hf()}function hf(){gt("#dock").querySelectorAll("button").forEach(i=>i.classList.toggle("cur",(Oi?Oi.id:"")===i.dataset.id))}var ef=new es,dg=new de,Kl=null;Zt.domElement.addEventListener("pointerdown",i=>{Kl=[i.clientX,i.clientY]});Zt.domElement.addEventListener("pointerup",i=>{if(!Kl||Math.hypot(i.clientX-Kl[0],i.clientY-Kl[1])>6)return;dg.set(i.clientX/innerWidth*2-1,-(i.clientY/innerHeight)*2+1),ef.setFromCamera(dg,dn);let e=fn&&fn.pick(ef);if(e){mi=e,Ql?Ql.select(e.r.id):mf(e);return}let t=ef.intersectObjects(ft.children,!0).find(r=>r.object.visible);if(!t)return;if(t.object.userData.open==="trading"&&Oi&&Oi.id==="drift"){_g();return}let n=t.point,s=Rn.filter(r=>r.p&&r.p.w).find(r=>Math.abs(n.x-r.p.x)<r.p.w/2+4&&Math.abs(n.z-r.p.z)<r.p.d/2+4);if(s&&s!==Oi)ba(s.id);else if(Oi&&!mi){let r=n.clone().setY(Ht.target.y).sub(Ht.target),a=Ht.target.clone().add(r);Ro(dn.position.clone().add(r).toArray(),a.toArray(),.9)}});addEventListener("keydown",i=>{i.key==="Escape"&&(gt("#card").classList.contains("on")?gf():ba(null))});var ki={};addEventListener("keydown",i=>ki[i.key.toLowerCase()]=!0);addEventListener("keyup",i=>ki[i.key.toLowerCase()]=!1);function mf(i){let e=i.r,t=i.d,n=ls.find(p=>p.id===e.sup),s=[];Object.values(mg.meetings||{}).forEach(p=>(p.items||[]).forEach(([x,b])=>{x===e.id&&s.push(b)}));let r=p=>String(p).replace(/[&<>"]/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[x]),a=fn.live[e.id]||{},o=Rn.find(p=>p.id===(i.where==="work"?i.home:i.where)),c=i.away?"\u5DF2\u7D93\u4E0B\u73ED\u56DE\u5BB6":`${o?o.name:"\u5CF6\u4E0A"}${i.target?"\uFF08\u8D70\u52D5\u4E2D\uFF09":i.talking?"\uFF08\u804A\u5929\u4E2D\uFF09":""}`,l=i.mind,[h,u]=l.mood,d=l.need,g=(da(St.date)[e.id]||i.log).slice(-40).reverse().map(p=>`<li class="${p.kind==="think"?"th":""}"><time>${p.t}</time>${p.kind==="think"?"\u60F3\uFF1A":""}${r(p.text)}${p.mood?`<small>\u5FC3\u60C5\uFF1A${r(p.mood)}</small>`:""}</li>`).join(""),v=[];(a.journal||[]).slice().reverse().forEach(p=>{let x;if(x=p.match(/^## (\d{4}-\d{2}-\d{2})/))v.push(`<li class="day">${x[1]}</li>`);else if(x=p.match(/^- (\d{2}:\d{2})｜(.*)$/)){let[b,y,S]=x[2].split("\uFF5C");v.push(`<li><time>${x[1]}</time>${r(b)}${y?`<small>\u5FC3\u60C5\uFF1A${r(y)}${S?"\u3000\u4E0B\u4E00\u6B65\uFF1A"+r(S):""}</small>`:""}</li>`)}else(x=p.match(/^### (.*)$/))&&v.push(`<li>\u6C7A\u7B56\uFF5C${r(x[1])}</li>`)});let m=gt("#card").classList.contains("on")&&mi===i?gt("#card").scrollTop:0;gt("#card").style.setProperty("--c",t.c),gt("#cardBody").innerHTML=`<div class="hd"><img src="estate/p/${e.id}.jpg" alt=""><div><h3>${r(e.name)}</h3><div class="post">${t.n}\u30FB${r(e.post)}${e.lead?"\u30FB\u4E3B\u7BA1":""}</div><div class="post">${n?"\u5411 "+r(n.name)+" \u56DE\u5831":""}</div></div></div>
    <div class="where">\u73FE\u5728\u5728\uFF1A${c}\u30FB${r(i.away?"\u4E0B\u73ED":l.doing)}\u3000${u} ${h}</div>
    ${l.thought?`<div class="think">${r(l.thought)}</div>`:""}
    <div class="need"><b>\u9AD4\u529B</b><span style="--v:${Math.round(d.energy*100)}%"></span><b>\u5C08\u6CE8</b><span style="--v:${Math.round(d.focus*100)}%"></span><b>\u60F3\u804A\u5929</b><span style="--v:${Math.round(d.social*100)}%"></span><b>\u9913</b><span style="--v:${Math.round(d.hunger*100)}%"></span></div>
    <div class="msg">${r(a.message||s[0]||"\u5728\u5EA7\u4F4D\u4E0A\u5FD9\u3002")}</div>
    ${(e.skills||[]).length?`<span class="lbl">\u5C08\u696D</span><div class="chips">${e.skills.map(p=>`<span>${r(p)}</span>`).join("")}</div>`:""}
    ${(e.tools||[]).length?`<span class="lbl">\u6280\u80FD\u8207\u5DE5\u5177</span><div class="chips">${e.tools.map(p=>`<span class="t">${r(p)}</span>`).join("")}</div>`:""}
    <span class="lbl">\u4ECA\u65E5\u65E5\u8A18\uFF08\u81EA\u5DF1\u5BEB\u7684\uFF0C\u5B58\u5728\u9019\u53F0\u88DD\u7F6E\uFF09</span>${g?`<ol>${g}</ol>`:'<div class="where">\u9084\u6C92\u6709\u7D00\u9304</div>'}
    <span class="lbl">\u5DE5\u4F5C\u65E5\u8A18</span>${v.length?`<ol>${v.slice(0,30).join("")}</ol>`:`<div class="where">${location.protocol.startsWith("http")&&!yl?"\u9019\u500B\u6708\u9084\u6C92\u6709\u65E5\u8A18":"\u7528 npm run serve \u958B\u555F\u6642\uFF0C\u9019\u88E1\u6703\u986F\u793A memory/journals \u7684\u5DE5\u4F5C\u65E5\u8A18\u8207\u6C7A\u7B56"}</div>`}
    <div class="tip">\u93E1\u982D\u6703\u8DDF\u8457\u4ED6\u8D70\uFF1B\u6309 Esc \u6216\u300C\u5168\u5CF6\u300D\u96E2\u958B\u3002</div>`,gt("#card").classList.add("on"),gt("#card").scrollTop=m}function gf(){gt("#card").classList.remove("on"),mi=null}var ql="all",tf=0;function bf(){if(!fn||!gt("#roster").classList.contains("on"))return;let i=n=>String(n).replace(/[&<>"]/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[s]),e=gt("#roster .flt");e.children.length||(e.innerHTML=[["all","\u5168\u90E8"],...Object.entries(zs).map(([n,s])=>[n,s.n])].map(([n,s])=>`<button data-k="${n}">${s}</button>`).join(""),e.onclick=n=>{let s=n.target.closest("button");s&&(ql=s.dataset.k,bf())}),e.querySelectorAll("button").forEach(n=>n.classList.toggle("cur",n.dataset.k===ql));let t=fn.list.filter(n=>ql==="all"||n.r.dept===ql).sort((n,s)=>n.away-s.away||n.r.dept.localeCompare(s.r.dept));gt("#roster .list").innerHTML=t.map(n=>{let s=Rn.find(a=>a.id===(n.where==="work"?n.home:n.where)),r=n.mind;return`<div class="r${n.away?" away":""}" data-id="${n.r.id}" style="--c:${n.d.c}"><i></i><b>${i(n.r.name)}</b><em>${n.away?"\u4E0B\u73ED\u4E86":(s?s.name:"")+"\u30FB"+i(r.doing)} ${r.mood[1]}</em>${r.thought&&!n.away?`<small>\u{1F4AD} ${i(r.thought)}</small>`:""}</div>`}).join("")}gt("#roster").addEventListener("click",i=>{let e=i.target.closest(".r");if(!e)return;let t=fn.list.find(n=>n.r.id===e.dataset.id);if(t){if(!t.away){mi=t;let n=t.o.position.clone();Ro(n.clone().add(new R(5,5,7)),n.clone().setY(n.y+1),1.2)}mf(t)}});gt("#rosterBtn").onclick=()=>{gt("#roster").classList.toggle("on"),bf()};gt("#card .x").onclick=gf;async function Mg(){if(!(!/^https?:/.test(location.protocol)||!fn))try{let i=await fetch("/data.json",{cache:"no-store"});if(!i.ok)return;((await i.json()).roles||[]).forEach(t=>{t&&t.id&&(fn.live[t.id]={status:t.state&&t.state.status,message:t.state&&t.state.message,journal:Array.isArray(t.journal)?t.journal:[]})})}catch{}}var wg=new Ml;if(!pf){let i=()=>{wg.start(),removeEventListener("pointerdown",i),removeEventListener("keydown",i)};addEventListener("pointerdown",i),addEventListener("keydown",i)}var uf=new Qr,Ow=0,nf=8,sf=0,df=0;function xf(){let i=df||Math.min(uf.getDelta(),.1);if(Zn){Zn.t+=i/Zn.dur;let r=Zn.t>=1?1:1-Math.pow(1-Zn.t,3);dn.position.lerpVectors(Zn.p0,Zn.p1,r),Ht.target.lerpVectors(Zn.t0,Zn.t1,r),Zn.t>=1&&(Zn=null)}else if(mi){let r=mi.o.position.clone();r.y+=1.2;let a=r.clone().sub(Ht.target);Ht.target.add(a.multiplyScalar(Math.min(1,i*3))),dn.position.add(a)}let e=new R,t=new R().subVectors(Ht.target,dn.position).setY(0).normalize(),n=new R().crossVectors(t,new R(0,1,0));if((ki.w||ki.arrowup)&&e.add(t),(ki.s||ki.arrowdown)&&e.sub(t),(ki.d||ki.arrowright)&&e.add(n),(ki.a||ki.arrowleft)&&e.sub(n),e.lengthSq()&&(e.normalize().multiplyScalar(i*Math.max(8,dn.position.distanceTo(Ht.target)*.8)),dn.position.add(e),Ht.target.add(e),Zn=null),Ht.update(),pi&&(pi.water.material.uniforms.time.value+=i*.4,pi.clouds.forEach((r,a)=>{r.material.map.offset.x+=i*.0012*(a+1)})),Dw(),Iw(i),cf-=i,(!dn.position.equals(fg)||!Ht.target.equals(pg)||cf<=0)&&(Zt.shadowMap.needsUpdate=!0,cf=1/12,fg.copy(dn.position),pg.copy(Ht.target)),fn&&(fn.update(i,dn,innerWidth,innerHeight,Oi),nf-=i,nf<=0&&(fn.errand(),nf=14+Math.random()*16),tf-=i,tf<=0&&(tf=2,bf(),mi&&gt("#card").classList.contains("on")&&Math.random()<.3&&mf(mi))),sf-=i,sf<=0){sf=60;let r=gg(),a=Zd(r.h),o=a!==St.period||So(r.h)!==So(St.h)||r.season!==St.season,c=a!==St.period;St={...r,period:a},o?(To(),c&&fn&&fn.replan(St)):gt("#clock").innerHTML=xg()}wg.update(i,dn.position,St,Rw(St.h),Oi),Ns.forEach(r=>r(i)),Ao&&Ao.update(i,Ht.target,uf.elapsedTime+(Ow+=i)),Vs.render(),pf||(Uw(i),requestAnimationFrame(xf))}var rf=0,af=0,of=0,as=0,Eo=0;function Uw(i){if(!fn||document.hidden||(rf+=i,af++,of+=i,of<2))return;let e=af/rf;rf=af=of=0,e<28?(as++,Eo=0):e>52?(Eo++,as=0):as=Eo=0,as>=1&&cs&&cs.enabled?(cs.enabled=!1,as=0):as>=2&&Jl.enabled?(Jl.enabled=!1,as=0):as>=2&&fi>lg?(fi=Math.max(lg,fi-.25),ff(),as=0):Eo>=3&&fi<Zl&&(fi=Math.min(Zl,fi+.25),ff(),Eo=0)}function ff(){Zt.setPixelRatio(fi),Zt.setSize(innerWidth,innerHeight),Vs.setPixelRatio(fi),Vs.setSize(innerWidth,innerHeight),cs&&cs.setSize(innerWidth,innerHeight)}var fg=new R,pg=new R,cf=0;{let i=gt("#quality");if(i){let e={low:"\u4F4E",mid:"\u4E2D",high:"\u9AD8"};i.textContent="\u756B\u8CEA\uFF1A"+e[Ni],i.onclick=()=>{let t={low:"mid",mid:"high",high:"low"}[Ni];try{localStorage.setItem("wm-quality",t)}catch{}let n=new URL(location.href);n.searchParams.set("q",t),location.href=n.toString()}}}addEventListener("resize",()=>{dn.aspect=innerWidth/innerHeight,dn.updateProjectionMatrix(),ff()});kw().catch(i=>{console.error(i),os("\u8F09\u5165\u5931\u6557\uFF1A"+i.message)});Mg();setInterval(Mg,15e3);pf||requestAnimationFrame(xf);})();
/*! Bundled license information:

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2023 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
