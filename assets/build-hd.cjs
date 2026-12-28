// Build high-DPI storefront assets from the imported catalog. Originals stay untouched.
// ONNX Model Zoo super-resolution-10 (ESPCN) predicts luminance on overlapping 224px tiles.
const sharp=require('sharp'),ort=require('onnxruntime-node'),fs=require('node:fs')
const dir='public/old/'
async function render(name,model){
 const src=name==='studio.jpg'?'assets/studio-hd.png':dir+name
 const {data,info:{width:w,height:h}}=await sharp(src).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true})
 const output=dir+'hd-'+name
 if(name==='studio.jpg')return sharp(src).jpeg({quality:94,chromaSubsampling:'4:4:4'}).toFile(output)
 const width=w*3,height=h*3
 const rgb=await sharp(src).resize(width,height,{kernel:'cubic'}).removeAlpha().toColourspace('srgb').raw().toBuffer()
 const y=new Float32Array(w*h)
 for(let i=0;i<y.length;i++)y[i]=(data[3*i]*.299+data[3*i+1]*.587+data[3*i+2]*.114)/255
 const tile=new Float32Array(224*224)
 for(let top=0;top<h;top+=200)for(let left=0;left<w;left+=200){
  for(let row=0;row<224;row++){
   const base=Math.max(0,Math.min(h-1,top+row-12))*w
   for(let col=0;col<224;col++)tile[row*224+col]=y[base+Math.max(0,Math.min(w-1,left+col-12))]
  }
  const result=await model.run({input:new ort.Tensor('float32',tile,[1,1,224,224])})
  const lum=result.output.data
  for(let row=0;row<Math.min(600,height-3*top);row++)for(let col=0;col<Math.min(600,width-3*left);col++){
   const k=((3*top+row)*width+3*left+col)*3
   const diff=lum[(row+36)*672+col+36]*255-(rgb[k]*.299+rgb[k+1]*.587+rgb[k+2]*.114)
   for(let c=k;c<k+3;c++)rgb[c]=Math.max(0,Math.min(255,Math.round(rgb[c]+diff)))
  }
 }
 const size=w===200?600:Math.min(2200,Math.max(1620,w*2))
 await sharp(rgb,{raw:{width,height,channels:3}}).resize(size,size,{fit:'inside',withoutEnlargement:true}).jpeg({quality:93,chromaSubsampling:'4:4:4',mozjpeg:true}).toFile(output)
}
;(async()=>{
 const model=await ort.InferenceSession.create(process.argv[2],{intraOpNumThreads:4,logSeverityLevel:3})
 for(const name of fs.readdirSync(dir).filter(n=>n.endsWith('.jpg')&&!/^(hd|cover)-/.test(n))){
 if(!fs.existsSync(dir+'hd-'+name))await render(name,model)
 }
})()
