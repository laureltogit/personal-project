const sharp = require("sharp");
const fs = require("node:fs");
const path = require("node:path");
const margins=[13,16,19,22];
const out = name => path.join(__dirname, name);
const tag = i => String.fromCharCode(65+i)+'-'+margins[i];
const paper = "#FAF9F6";
const palette = [
 ["#FFE390","#FF9961","#FF7266"],
 ["#FFB6DD","#DE95FF","#AD9CFF"],
 ["#84B4FF","#6FD4FF","#65F0DE"],
 ["#82EAD2","#B5ED93","#F2F680"]
];
// Hand-drawn centre lines on four 100-unit grids. Time offsets in seconds.
const glyphs = [
 [25,26,[
  ["M18 14 H84",14,0],
  ["M8 43 H92",14,.12],
  ["M48 15 C48 57 37 78 9 90",15,.2],
  ["M56 46 V78 Q56 89 67 89 H79 Q91 89 91 76",14,.36]
 ]],
 [131,26,[
  ["M8 91 V17 Q8 10 15 10 H27 Q34 10 31 19 L24 40 Q23 43 26 46 C38 61 33 72 23 72",11.8,0],
  ["M49 50 H87 V18 Q87 10 79 10 H49 V91 L63 85",12.5,.1],
  ["M50 30 H85",10.2,.23],
  ["M92 64 L78 74",10.7,.37],
  ["M65 51 Q70 78 92 90",12.5,.31]
 ]],
 [25,130,[
  ["M10 12 L20 21",13,.06],
  ["M37 22 H89",12.3,0],
  ["M33 47 H93",12.5,.13],
  ["M50 8 V42 Q50 61 38 70",12.5,.2],
  ["M76 8 V70",13,.28],
  ["M7 43 L21 57 L7 71",12,.33,paper],
  ["M19 79 Q26 89 44 89 H58",13,.42],
  ["M76 89 H91",12,.62,"#FFA375"]
 ]],
 [131,130,[
  ["M25 19 V42",13.5,0],
  ["M51 8 V42",13.5,.08],
  ["M51 20 H85",12.5,.16],
  ["M8 43 H92",13,.22],
  ["M51 44 V65",13,.32],
  ["M28 59 L12 72",12,.35],
  ["M85 60 Q60 91 16 91",14,.46]
 ]]
];
function length(d){
 const a=d.match(/[A-Z]|-?[\d.]+/g);
 let x=0,y=0,total=0; const num=()=>+a.shift();
 while(a.length){
  const op=a.shift();
  const p=[[x,y]];
  if(op==='H')p.push([num(),y]);
  else if(op==='V')p.push([x,num()]);
  else for(let i=0;i<({M:1,L:1,Q:2,C:3}[op]);i++)p.push([num(),num()]);
  if(op==='M'){[x,y]=p[1];continue}
  for(let k=1;k<=40;k++){
   const t=k/40, q=p.map(v=>v.slice());
   while(q.length>1){
    for(let j=0;j<q.length-1;j++)for(let m=0;m<2;m++)q[j][m]+=(q[j+1][m]-q[j][m])*t;
    q.pop();
   }
   total+=Math.hypot(x-q[0][0],y-q[0][1]);[x,y]=q[0];
  }
 }
 return total;
}
const period=5.2;
const pct=t=>(100*t/period).toFixed(3)+'%';
const clamp=x=>Math.max(0,Math.min(1,x));
function svg(index,size=512,time=null) {
 // Original centre lines span 191 x 185 units. Allow a little more weight at small sizes.
 const scale= (256*(1-2*margins[index]/100)-4.6)/(191+12.5*.34);
 const weight= .34+(.368/scale);
 const motion=time==='css';
 const rules=[];
 const defs=palette.map(([a,b,c],i)=>`<linearGradient id="tone${i}" gradientUnits="userSpaceOnUse" x1="20" y1="0" x2="72" y2="102"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('\n');
 const group=(i,ghost=false)=>{
  const [x,y,lines]=glyphs[i];
  const paths=lines.map(([d,w,start,col],j)=>{
   const path=`<path d="${d}" stroke-width="${(w*weight).toFixed(2)}"${col?' stroke="'+col+'"':''}`;
   if(ghost||time===null)return path+'/>';
   const id='p'+i+'s'+j;
   const dist=length(d), gap=Math.ceil(dist+w+2);
   const begin=.48+i*.265+start;
   const end=begin+.19+dist*.0024;
   const accent=col==='#FFA375';
   if(motion){
    const blink=accent?'48%,56%,64%,72%{opacity:1}51%,53%,67%,69%{opacity:0}':'';
    rules.push(`@keyframes ${id}{0%{opacity:1;stroke-dashoffset:0}8%{opacity:0;stroke-dashoffset:0}8.1%{opacity:0;stroke-dashoffset:${gap}}${pct(begin)}{opacity:1;stroke-dashoffset:${gap}}${pct(end)}{opacity:1;stroke-dashoffset:0}${blink}100%{opacity:1;stroke-dashoffset:0}}`);
    return path+` stroke-dasharray="${gap} ${gap*2}" style="animation:${id} ${period}s linear infinite"/>`;
   }
   let opacity=clamp(1-time/(period*.08));
   let offset=0;
   if(time>=begin){opacity=1;offset=gap*clamp((end-time)/(end-begin))}
   if(accent)for(const t of [.48,.64]){
    const phase=time/period-t;
    if(phase>0&&phase<.08)opacity=clamp(Math.abs(phase-.04)/.03-1/3);
   }
   return path+` opacity="${opacity}" stroke-dasharray="${gap} ${gap*2}" stroke-dashoffset="${offset}"/>`;
  });
  return `<g transform="translate(${x} ${y})" stroke="url(#tone${i})">${paths.join('\n')}</g>`;
 };
 const ghost=time===null?'':`<g opacity=".21">${glyphs.map((_,i)=>group(i,true)).join('')}</g>`;
 const body=ghost+glyphs.map((_,i)=>group(i)).join('\n');
 const css=motion?`<style>@media (prefers-reduced-motion:reduce){path{animation:none!important}}\n${rules.join('\n')}</style>`:'';
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 256 256" role="img" aria-label="无限进步">
<title>无限进步</title>
<defs>${defs}</defs>${css}
<rect width="256" height="256" rx="75.0345" fill="#292B27"/>
<g transform="translate(128 128) scale(${scale.toFixed(5)}) translate(-127.6 -128.8)" fill="none" stroke-linejoin="round" stroke-linecap="round">
${body}
</g></svg>`;
}
async function render(index){
 const out=name=>path.join(__dirname,tag(index)+'-'+name);
 fs.writeFileSync(out('mark.svg'),svg(index));
 await sharp(Buffer.from(svg(index,1024))).png().toFile(out('mark.png'));
 fs.writeFileSync(out('motion.svg'),svg(index,512,'css'));
 const size=360,frames=[],delays=[];
 const times=[0];
 for(let t=40;t<=2360;t+=40)times.push(t);
 for(const start of [2500,3330])for(let t=0;t<=420;t+=60)times.push(start+t);
 for(const [k,t] of times.entries()){
  const buf=await sharp(Buffer.from(svg(index,size*2,t/1000))).resize(size).ensureAlpha().raw().toBuffer();
  frames.push(buf);
  delays.push((times[k+1]??5200)-t);
 }
 const raw={width:size,height:size*frames.length,pageHeight:size,channels:4};
 const strip=Buffer.concat(frames);
 await sharp(strip,{raw}).webp({loop:0,delay:delays,lossless:true,effort:2}).toFile(out('motion.webp'));
 await sharp(strip,{raw}).gif({loop:0,delay:delays,dither:0,effort:5}).toFile(out('motion.gif'));
 console.log(frames.length,delays.reduce((a,b)=>a+b));
}
async function main(){
 for(let i=0;i<margins.length;i++)await render(i);
}
main().catch(e=>{console.error(e);process.exitCode=1});
