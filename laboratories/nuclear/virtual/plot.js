import {f} from './analysis.js'
const colors=['#155fee','#02a289','#fa852a','#9860e0','#da496e']
export function plot(el,g,pick){
 let width=Math.max(245,el.clientWidth),h=Math.max(148,el.clientHeight-(el.id==='signalPlot'?37:40)),l=56,r=width-19,t=13,b=h-42,s=''
 let series=g.series.map(a=>({...a,points:a.points.filter(([x,y])=>Number.isFinite(x)&&Number.isFinite(y))})),pts=series.flatMap(a=>a.points)
 if(!pts.length){el.innerHTML='<div class="empty">Acquire matching gates to draw this plot.</div>';return}
 let pad=series[0].type==='bar'&&pts.length>1?(pts[1][0]-pts[0][0])/2:0
 let [xmin,xmax]=g.xrange||[Math.min(...pts.map(q=>q[0]))-pad,Math.max(...pts.map(q=>q[0]))+pad]
 if(xmin===xmax){xmin-=.1;xmax+=.1}
 let [ymin,ymax]=g.range||[Math.min(0,...pts.map(a=>a[1]-(a[2]||0))),Math.max(...pts.map(a=>a[1]+(a[2]||0)))]
 if(!g.range)ymax=Math.max(0,ymax)*1.12
 if(ymax===ymin)ymax++
 const X=x=>l+(r-l)*(x-xmin)/(xmax-xmin),Y=y=>b-(b-t)*(y-ymin)/(ymax-ymin)
 const line=(x,y,u,v,c='#dfe7ef',a='')=>s+='<path d="M'+x+' '+y+' L'+u+' '+v+'" stroke="'+c+'" '+a+'/>'
 function text(x,y,label,extra=''){s+='<text x="'+x+'" y="'+y+'" '+extra+'>'+label+'</text>'}
 const tick=(v,range,digits)=>Math.abs(v)<Math.abs(range)*1e-12?'0':Math.abs(v)>=1e5||range<.01?v.toExponential(2):f(v,Math.max(digits,1-Math.floor(Math.log10(range))))
 let n=g.range?6:4,m=g.range?10:width<500?4:6
 for(let j=0;j<=n;j++){let v=ymin+(ymax-ymin)*j/n;line(l,Y(v),r,Y(v));text(l-7,Y(v)+4,tick(v,ymax-ymin,Math.abs(ymax-ymin)<2?3:1),'text-anchor="end"')}
 for(let j=0;j<=m;j++){let v=xmin+(xmax-xmin)*j/m;if(g.range)line(X(v),t,X(v),b);if(!g.range||width>500||j%2===0)text(X(v),b+17,tick(v,xmax-xmin,2))}
 text((l+r)/2,h-3,g.x);text(0,0,g.y,'transform="translate(11 '+(t+b)/2+') rotate(-90)"')
 s+='<defs><clipPath id="plot'+el.id+'"><rect x="'+(l-4)+'" y="'+(t-3)+'" width="'+(r-l+8)+'" height="'+(b-t+7)+'"/></clipPath></defs><g clip-path="url(#plot'+el.id+')">'
 series.forEach(({points,type},i)=>{
 let c=colors[i]
 if(type==='bar')for(let [x,y] of points)s+='<rect x="'+(X(x-pad)+1)+'" y="'+Y(y)+'" width="'+Math.max(1,X(x+pad)-X(x-pad)-2)+'" height="'+(Y(0)-Y(y))+'" rx="3" fill="#468af9" fill-opacity=".77"/>'
 else if(type!=='dot'&&points.length)s+='<path d="M'+points.map(([x,y])=>X(x)+','+Y(y)).join(' L')+'" fill="none" stroke="'+c+'" stroke-width="2.4" stroke-linejoin="round" '+(type==='dash'?'stroke-dasharray="6 4"':'')+'/>'
 for(let [x,y,u] of points){
 if(u){line(X(x),Y(y-u),X(x),Y(y+u),c);for(let v of [y-u,y+u])line(X(x)-3,Y(v),X(x)+3,Y(v),c)}
 if(type==='dot'||points.length<35&&type==='line')s+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="3.7" fill="'+c+'" stroke="white"/>'
 }
 })
 for(let x of g.cursors||[])line(X(x),t,X(x),b,'#a7661c','data-cursor="true" stroke-dasharray="4 3"')
 el.innerHTML='<div class="legend">'+series.map((q,j)=>'<span style="--c:'+colors[j]+'">'+q.label+'</span>').join('')+'</div><svg role="img" aria-label="'+g.title+'" width="100%" height="'+h+'" viewBox="0 0 '+width+' '+h+'">'+s+'</g></svg><output hidden></output>'
 let svg=el.querySelector('svg'),o=el.querySelector('output')
 function pos(e){return Math.min(1,Math.max(0,(e.clientX-svg.getBoundingClientRect().left-l)/(r-l)))*(xmax-xmin)+xmin}
 svg.onpointermove=e=>{
 let x=pos(e);o.hidden=false;o.style.left=Math.min(width-139,X(x))+'px'
 o.innerText=series.filter(a=>a.points.length).map(a=>{let q=a.points.reduce((u,v)=>Math.abs(v[0]-x)<Math.abs(u[0]-x)?v:u);return a.label+'  '+f(q[0],3)+' / '+f(q[1],3)}).join('\n')
 };svg.onpointerleave=()=>o.hidden=true
 if(pick){svg.style.cursor='crosshair';svg.onclick=e=>pick(pos(e))}
}
