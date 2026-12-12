const sharp = require("sharp");
const fs = require("node:fs");
const out = name => require("node:path").join(__dirname, lettering ? "letters-"+name : name);
const lettering = process.argv.includes("--letters");
const paper = "#FAF9F6";
const palette = [
 ["#FFE390","#FF9961","#FF7266"],
 ["#FFB6DD","#DE95FF","#AD9CFF"],
 ["#84B4FF","#6FD4FF","#65F0DE"],
 ["#82EAD2","#B5ED93","#F2F680"]
];
// Hand-drawn centre lines on four 100-unit grids. Time offsets in seconds.
const glyphs = [
 ...(lettering ? [
 [25,25,[
  ["M23 12 H77",9.5,0],
  ["M8 40 H93",9.5,.1],
  ["M51 13 C51 54 39 76 11 90",10,.16],
  ["M59 41 V74 Q59 88 73 88 H91",9.5,.3]
 ]],
 [131,25,[
  ["M8 91 V12 H33 L18 43 C41 53 36 73 21 73",9,0],
  ["M63 86 L51 91 V12 H88 V49 H53",9.4,.09],
  ["M67 30 H87",8,.25],
  ["M91 63 L78 74",8.8,.37],
  ["M65 51 Q70 78 94 90",9.5,.31]
 ]],
 ] : [
 [25,25,[
  ["M88 65 C72 81 60 89 45 89 C23 89 7 72 7 50 C7 28 22 11 45 11 C64 11 77 23 103 50 C129 77 142 89 161 89 C184 89 199 72 199 50 C199 28 183 11 161 11 C146 11 134 19 118 35",10,0,"url(#loop)"]
 ]],
 ]),
 [25,131,[
  ["M7 34 L22 49 L7 64",9.3,.03,paper],
  ["M37 24 H91",9.2,0],
  ["M37 48 H88",9.2,.1],
  ["M56 9 L47 68",9.6,.18],
  ["M80 9 L71 68",9.6,.26],
  ["M16 77 Q23 88 43 88 H60",9.5,.4],
  ["M78 88 H93",9.5,.61,"#FFA375"]
 ]],
 [131,131,[
  ["M22 22 V41",9,0],
  ["M50 8 V62",9.5,.05],
  ["M50 18 H79",9.5,.13],
  ["M8 41 H92",9.5,.2],
  ["M27 57 L12 71",9,.3],
  ["M87 58 Q60 90 18 90",10,.4]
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
function svg(size=512,time=null) {
 const motion=time==='css';
 const rules=[];
 const defs=(lettering?'':'<linearGradient id="loop" gradientUnits="userSpaceOnUse" x1="12" y1="15" x2="197" y2="89"><stop stop-color="#FFE390"/><stop offset=".31" stop-color="#FF9462"/><stop offset=".51" stop-color="#FF94A5"/><stop offset=".73" stop-color="#EA9EFA"/><stop offset="1" stop-color="#AD9CFF"/></linearGradient>')+palette.map(([a,b,c],i)=>`<linearGradient id="tone${i}" gradientUnits="userSpaceOnUse" x1="20" y1="0" x2="72" y2="102"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('\n');
 const group=(i,ghost=false)=>{
  const [x,y,lines]=glyphs[i];
  const paths=lines.map(([d,w,start,col],j)=>{
   const path=`<path d="${d}" stroke-width="${w}"${col?' stroke="'+col+'"':''}`;
   if(ghost||time===null)return path+'/>';
   const id='p'+i+'s'+j;
   const dist=length(d), gap=Math.ceil(dist+w+2);
   const begin=.48+(lettering ? i*.265 : [0,.66,.92][i])+start;
   const end=begin+.19+dist*(dist>300?.00155:.0024);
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
  return `<g transform="translate(${x+5} ${y}) skewX(-6)" stroke="url(#tone${lettering||i===0?i:i+1})">${paths.join('\n')}</g>`;
 };
 const ghost=time===null?'':`<g opacity=".32">${glyphs.map((_,i)=>group(i,true)).join('')}</g>`;
 const body=ghost+glyphs.map((_,i)=>group(i)).join('\n');
 const css=motion?`<style>@media (prefers-reduced-motion:reduce){path{animation:none!important}}\n${rules.join('\n')}</style>`:'';
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 256 256" role="img" aria-label="无限进步">
<title>无限进步</title>
<defs>${defs}</defs>${css}
<rect width="256" height="256" rx="75.0345" fill="#292B27"/>
<g transform="translate(128 128) scale(.84) translate(-128 -128)" fill="none" stroke-linejoin="round" stroke-linecap="round">
${body}
</g></svg>`;
}
async function main(){
 fs.writeFileSync(out('mark.svg'),svg());
 await sharp(Buffer.from(svg(1024))).png().toFile(out('mark.png'));
 fs.writeFileSync(out('motion.svg'),svg(512,'css'));
 const size=360,frames=[],delays=[];
 const times=[0];
 for(let t=40;t<=2360;t+=40)times.push(t);
 for(const start of [2500,3330])for(let t=0;t<=420;t+=60)times.push(start+t);
 for(const [k,t] of times.entries()){
  const buf=await sharp(Buffer.from(svg(size*2,t/1000))).resize(size).ensureAlpha().raw().toBuffer();
  frames.push(buf);
  delays.push((times[k+1]??5200)-t);
 }
 const raw={width:size,height:size*frames.length,pageHeight:size,channels:4};
 const strip=Buffer.concat(frames);
 await sharp(strip,{raw}).webp({loop:0,delay:delays,lossless:true,effort:2}).toFile(out('motion.webp'));
 await sharp(strip,{raw}).gif({loop:0,delay:delays,dither:0,effort:5}).toFile(out('motion.gif'));
 console.log(frames.length,delays.reduce((a,b)=>a+b));
}
main().catch(e=>{console.error(e);process.exitCode=1});
