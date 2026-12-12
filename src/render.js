import * as T from '../vendor/three.module.js'
import {vec,stations,land,clamp} from './land.js'
import * as S from './shaders.js'
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.09,1400)
export const renderer=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:"high-performance",preserveDrawingBuffer:true})
document.querySelector('#game').append(renderer.domElement)
renderer.info.autoReset=false
const sun=vec(.63,.31,-.86).normalize()
const floatColor=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')
function target(w=8,h=8,depth=false,hdr=false){
 const rt=new T.WebGLRenderTarget(w,h,{type:hdr&&floatColor?T.HalfFloatType:T.UnsignedByteType,depthBuffer:depth})
 if(depth)rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
 return rt
}
const shadowSize=Math.min(4096,renderer.capabilities.maxTextureSize)
const shade=target(shadowSize,shadowSize,true),reflect=target(640,360,true),beauty=target(8,8,true,true),blur1=target(),blur2=target(),blur3=target(),blur4=target()
const values={plate:1,time:0,sun,hero:vec(),focus:0,beam:vec(),lamp:vec(),pulse:0,origin:vec(),mirror:0,ending:0,
 shadeMap:shade.depthTexture,shadowProj:new T.Matrix4(),reflectMap:reflect.texture,reflectProj:new T.Matrix4(),
 sites:stations.map(s=>new T.Vector4(s.x,s.y,s.z,0)),flash:0,solar:new T.Vector2(),ray:0,px:new T.Vector2(),
 beauty:beauty.texture,depthTex:beauty.depthTexture,bloom:blur2.texture,wide:blur4.texture}
export const U=Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}]))
export const mat=new T.ShaderMaterial({uniforms:U,vertexShader:S.vertex,fragmentShader:S.fragment,side:T.DoubleSide})
export const pigment=(geom,color,mode=0)=>{
 const [r,g,b]=paint(color), count=geom.attributes.position.count, data=new Float32Array(count*4)
 for(let i=0;i<count;i++)data.set([r,g,b,mode],i*4)
 geom.setAttribute('pigment',new T.BufferAttribute(data,4));return geom
}
export function paint(c){return Array.isArray(c)?c:[(c>>16)/255,((c>>8)&255)/255,(c&255)/255]}
async function chip(source){
 const img=new Image()
 img.src=source||'assets/symbol-black.svg'
 await img.decode()
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const ctx=canvas.getContext('2d')
 ctx.drawImage(img,40,178,944,668)
 ctx.globalCompositeOperation='source-in';ctx.fillStyle='#fff';ctx.fillRect(0,0,1024,1024)
 document.querySelectorAll('.emblem').forEach(e=>e.src=canvas.toDataURL())
 ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#000';ctx.fillRect(0,0,1024,1024)
 return new T.CanvasTexture(canvas)
}
let sky,water
const textures=['scan0','scan1','soil','rock','rockN','soilN','noise','wall','wallN','fir','sky','sea']
const loader=new T.TextureLoader()
async function texture(id,source){
 const tex=await loader.loadAsync(source||'assets/'+id+'.jpg')
 tex.wrapS=T.RepeatWrapping;tex.wrapT=id==='sky'?T.ClampToEdgeWrapping:T.RepeatWrapping
 tex.anisotropy=id==='soil'||id==='rock'?4:2
 const key=id==='sky'||id==='noise'?id+'Tex':id
 if(U[key]){
  const preview=U[key].value
  U[key].value=tex
  preview.dispose()
 }else U[key]={value:tex}
}
export async function refineTextures(){
 const next=textures.slice()
 async function download(){
  while(next.length){
   const id=next.shift()
   try{await texture(id)}
   catch{console.warn('Keeping the initial texture for '+id)}
  }
 }
 await Promise.all([download(),download(),download()])
}
export async function setup(images){
 const [logo]=await Promise.all([chip(images?.symbol), ...textures.map(id=>texture(id,images?.[id]))])
 U.logo={value:logo}
 const map=new Uint8Array(768**2)
 for(let i=0;i<map.length;i++)map[i]=255*clamp(.51+.061*land((i%768+.5)/768*400-200,(Math.floor(i/768)+.5)/768*400-200))
 const t=new T.DataTexture(map,768,768,T.RedFormat);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true
 U.bathymetry={value:t}
 sky=new T.Mesh(new T.SphereGeometry(1150,48,32),new T.ShaderMaterial({uniforms:U,depthWrite:false,side:T.BackSide,vertexShader:`
 varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,fragmentShader:S.atmosphere+`
 varying vec3 ray;void main(){gl_FragColor=vec4(skyColor(normalize(ray)),1.);}`}))
 sky.frustumCulled=false;sky.renderOrder=-999;scene.add(sky)
 const grid=new T.PlaneGeometry(1,1,270,270).rotateX(-Math.PI/2)
 const pt=grid.attributes.position
 const warp=x=>x*405+x*x*x*3700
 for(let i=0;i<pt.count;i++)pt.setXYZ(i,warp(pt.getX(i)),0,warp(pt.getZ(i)))
 water=new T.Mesh(grid,new T.ShaderMaterial({uniforms:U,vertexShader:S.waterVert,fragmentShader:S.waterFrag}))
 water.frustumCulled=false;scene.add(water)
}
const ortho=new T.OrthographicCamera(-83,83,83,-83,1,470)
const mirrorCam=new T.PerspectiveCamera()
const depthMat=new T.ShaderMaterial({uniforms:U,vertexShader:S.vertex,fragmentShader:`varying vec4 col;varying vec2 tex;uniform sampler2D fir;
void main(){if(col.w==13.&&texture2D(fir,tex).r<.32)discard;gl_FragColor=vec4(1.);}`,side:T.DoubleSide,colorWrite:false})
const blurMat=new T.ShaderMaterial({vertexShader:S.fullVert,fragmentShader:S.blurFrag,uniforms:{dir:{value:new T.Vector2()},threshold:{value:0},source:{value:null}}})
const grade=new T.ShaderMaterial({vertexShader:S.fullVert,fragmentShader:S.gradeFrag,uniforms:U})
const quad=new T.Mesh(new T.PlaneGeometry(2,2),grade);quad.frustumCulled=false
function blur(src,dest,x,y,threshold=0){
 quad.material=blurMat;blurMat.uniforms.dir.value.set(x/dest.width,y/dest.height);blurMat.uniforms.source.value=src.texture;blurMat.uniforms.threshold.value=threshold
 renderer.setRenderTarget(dest);renderer.render(quad,camera)
}
export function resize(factor=1){
 let w=innerWidth,h=innerHeight
 camera.aspect=w/h;camera.updateProjectionMatrix()
 let ratio=Math.min(devicePixelRatio*1.5,Math.sqrt(2400000/(w*h)))*factor
 w=Math.round(w*ratio);h=Math.round(h*ratio)
 renderer.setSize(w,h,false)
 U.px.value.set(1/w,1/h);beauty.setSize(w,h)
 for(let [rt,f] of [[blur1,4],[blur2,4],[blur3,12],[blur4,12],[reflect,2.6]])rt.setSize(Math.ceil(w/f),Math.ceil(h/f))
}
let last=vec(999,999,999),frame=0
export function draw(){
 renderer.info.reset()
 camera.updateMatrixWorld()
 let sunPt=sun.clone().multiplyScalar(900).add(camera.position).project(camera)
 U.solar.value.set(sunPt.x*.5+.5,sunPt.y*.5+.5)
 U.ray.value=sunPt.z<1?clamp(2-Math.max(Math.abs(sunPt.x),Math.abs(sunPt.y))):0
 water.visible=false
 if(last.distanceTo(camera.position)>15||frame%4===0){
  if(last.distanceTo(camera.position)>15)last.copy(camera.position)
  sky.visible=false
  ortho.position.copy(last).addScaledVector(sun,230);ortho.lookAt(last);ortho.updateMatrixWorld()
  U.shadowProj.value.multiplyMatrices(ortho.projectionMatrix,ortho.matrixWorldInverse)
  scene.overrideMaterial=depthMat;renderer.setRenderTarget(shade);renderer.render(scene,ortho);scene.overrideMaterial=null
  sky.visible=true
 }
 if(frame%2===0){
  mirrorCam.copy(camera);mirrorCam.position.y*=-1
  let dir=camera.getWorldDirection(vec());dir.y*=-1
  mirrorCam.lookAt(dir.add(mirrorCam.position));mirrorCam.updateMatrixWorld()
  U.reflectProj.value.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse)
  U.mirror.value=1;renderer.setRenderTarget(reflect);renderer.render(scene,mirrorCam);U.mirror.value=0
 }
 frame++
 water.visible=true;renderer.setRenderTarget(beauty);renderer.render(scene,camera)
 blur(beauty,blur1,1,0,.72);blur(blur1,blur2,0,1)
 blur(blur2,blur3,1.6,0);blur(blur3,blur4,0,1.6)
 quad.material=grade;renderer.setRenderTarget(null);renderer.render(quad,camera)
}
