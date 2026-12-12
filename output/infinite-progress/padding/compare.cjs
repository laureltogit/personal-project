const {createCanvas,loadImage}=require('@napi-rs/canvas');
const sharp=require('sharp');
const fs=require('node:fs');
process.chdir(__dirname);
const labels=['A-13','B-16','C-19','D-22'];
async function makeSheet(){
 const canvas=createCanvas(760,328), g=canvas.getContext('2d');
 g.fillStyle='#FAF9F6';g.fillRect(0,0,760,328);
 g.textAlign='center';g.textBaseline='middle';
 for (const [i,id] of labels.entries()){
  const [letter,margin]=id.split('-'),x=104+184*i;
  const svg=id+'-mark.svg';
  g.font='bold 19px "Segoe UI"';g.fillStyle='#292B27';
  g.fillText(letter,x-24,27);
  g.font='16px "Segoe UI"';g.fillStyle='#656761';g.fillText(margin+'%',x+16,27);
  for(const [n,size] of [154,40,34].entries()){
   const icon=await loadImage(await sharp(svg,{density:288}).resize(size).png().toBuffer());
   const cx=x+[0,-34,34][n];
   g.drawImage(icon,cx-size/2,[128,257,257][n]-size/2);
   if(n){g.font='13px "Segoe UI"';g.fillStyle='#686B62';g.fillText(size+' px',cx,299)}
  }
  const meta=await sharp(id+'-motion.gif',{animated:true}).metadata();
  console.log(id,meta.width,meta.pageHeight,meta.pages,meta.delay.reduce((a,b)=>a+b,0),meta.loop);
 }
 fs.writeFileSync('compare.png',canvas.toBuffer('image/png'));
 // Keep the small-size references still while the larger logos animate in sync.
 const layers=await Promise.all(labels.map(id=>sharp(id+'-motion.webp',{animated:true})
   .resize(154).flatten({background:'#FAF9F6'}).removeAlpha().raw().toBuffer()));
 const {delay,pages}=await sharp(labels[0]+'-motion.webp',{animated:true}).metadata();
 const base=await sharp('compare.png').removeAlpha().raw().toBuffer();
 const strip=Buffer.alloc(base.length*pages);
 for(let n=0;n<pages;n++){
  base.copy(strip,n*base.length);
  for(let i=0;i<4;i++)for(let y=0;y<154;y++){
   const offset=(154*n+y)*154*3;
   layers[i].copy(strip,n*base.length+((y+51)*760+27+i*184)*3,offset,offset+154*3);
  }
 }
 await sharp(strip,{raw:{width:760,height:328*pages,pageHeight:328,channels:3}})
    .gif({loop:0,delay,dither:0,effort:5}).toFile('compare-motion.gif');
}
makeSheet().catch(e=>{console.error(e);process.exitCode=1});
