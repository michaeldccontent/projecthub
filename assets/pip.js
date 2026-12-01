// Pip, the Neuro-Box companion, visiting the website. Poke, stretch or hold him.
(function(){
var cv=document.getElementById('pip');if(!cv)return;var x=cv.getContext('2d'),TAU=Math.PI*2,RED='#E3141B';
var S=400,dpr=Math.min(3,window.devicePixelRatio||1);function size(){var r=cv.getBoundingClientRect();cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.width*dpr);}size();window.addEventListener('resize',size);
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var P={x:200,y:215,a2:0,v2:0,a3:0,v3:0,mood:'',moodT:0,blink:0,nb:2,grab:null,fx:[],look:[200,180],lookT:-9,pokes:[]},now=0,last=performance.now();
var ac=null;function tone(f,d,v,f2){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();var t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.05);}catch(e){}}
function pos(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)*S/r.width,(e.clientY-r.top)*S/r.height];}
function mood(m,d){P.mood=m;P.moodT=now+d;}
function fx(t){P.fx.push({t:t,x:P.x+(Math.random()-.5)*60,y:P.y-70,t0:now,dx:(Math.random()-.5)*50});}
window.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();P.look=[(e.clientX-r.left)*S/r.width,(e.clientY-r.top)*S/r.height];P.lookT=now;if(P.grab){P.grab.x=P.look[0];P.grab.y=P.look[1];if(Math.hypot(P.grab.x-P.grab.x0,P.grab.y-P.grab.y0)>8)P.grab.moved=true;}},{passive:true});
cv.addEventListener('pointerdown',function(e){var p=pos(e);if(Math.hypot(p[0]-P.x,p[1]-P.y)>110)return;e.preventDefault();cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);P.grab={x:p[0],y:p[1],x0:p[0],y0:p[1],t0:now,moved:false,pet:0};P.v2+=.6;tone(620,.05,.04,700);});
function up(){var g=P.grab;P.grab=null;if(!g)return;if(!g.moved){if(now-g.t0>.55){mood('love',1.5);return;}P.v2+=3.4*(Math.random()<.5?1:-1);P.v3+=2;mood('happy',1.6);fx('star');tone(523,.08,.06,784);setTimeout(function(){tone(784,.08,.05,1046);},70);
P.pokes=P.pokes.filter(function(t){return now-t<2;});P.pokes.push(now);if(P.pokes.length>=4){P.pokes=[];mood('happy',2.5);for(var i=0;i<5;i++)fx('heart');}return;}
var L=Math.hypot(g.x-g.x0,g.y-g.y0);P.v2+=Math.min(5,L/25);P.v3+=1.5;mood('happy',1.2);tone(900,.15,.05,300);}
window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
function frame(t){var dt=Math.min(.05,(t-last)/1000);last=t;now+=dt;
P.v2+=(-55*P.a2-4.5*P.v2)*dt;P.a2+=P.v2*dt;P.v3+=(-85*P.a3-5.5*P.v3)*dt;P.a3+=P.v3*dt;P.a2=Math.max(-.42,Math.min(.42,P.a2));P.a3=Math.max(-.28,Math.min(.28,P.a3));
if(now>P.nb){P.blink=now;P.nb=now+2.5+Math.random()*4;}
if(P.grab&&!P.grab.moved&&now-P.grab.t0>.55&&now-P.grab.pet>.35){P.grab.pet=now;fx('heart');mood('love',1.4);tone(150,.2,.04,120);}
x.setTransform(cv.width/S,0,0,cv.height/S,0,0);x.clearRect(0,0,S,S);
var R=92,cx=P.x,cy=P.y+(reduce?0:Math.sin(now*2)*5),br=1+(reduce?0:.03*Math.sin(now*1.8)),G=null;
if(P.grab&&P.grab.moved){var gx=P.grab.x-P.grab.x0,gy=P.grab.y-P.grab.y0,L=Math.min(150,Math.hypot(gx,gy));if(L>2)G={a:Math.atan2(gy,gx),L:L};}
// glow on the floor
var fl=x.createRadialGradient(cx,330,4,cx,330,120);fl.addColorStop(0,'rgba(227,20,27,.35)');fl.addColorStop(1,'rgba(227,20,27,0)');x.fillStyle=fl;x.beginPath();x.ellipse(cx,330,120,18,0,0,TAU);x.fill();
var N=48,Pts=[];for(var i=0;i<N;i++){var a=i/N*TAU,r=R*br*(1+P.a2*Math.cos(2*a)+P.a3*Math.cos(3*a+1));if(G){var c=Math.cos(a-G.a);r+=c>0?Math.pow(c,3)*G.L*.9:-G.L*.05;}Pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]);}
function path(){x.beginPath();var m=[(Pts[N-1][0]+Pts[0][0])/2,(Pts[N-1][1]+Pts[0][1])/2];x.moveTo(m[0],m[1]);for(var i=0;i<N;i++){var a=Pts[i],b=Pts[(i+1)%N];x.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}x.closePath();}
path();x.save();x.shadowColor=RED;x.shadowBlur=40;x.fillStyle=RED;x.fill();x.restore();
var g2=x.createRadialGradient(cx-R*.3,cy-R*.4,R*.1,cx,cy,R*1.3);g2.addColorStop(0,'rgba(255,255,255,.28)');g2.addColorStop(.6,'rgba(255,255,255,0)');g2.addColorStop(1,'rgba(0,0,0,.25)');path();x.fillStyle=g2;x.fill();
x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(cx-R*.38,cy-R*.48,R*.22,R*.12,-.5,0,TAU);x.fill();
var lx=P.look[0],ly=P.look[1];if(now-P.lookT>3){lx=cx+Math.sin(now*.5)*120;ly=cy-30;}if(P.grab){lx=P.grab.x;ly=P.grab.y;}
var fdx=Math.max(-1,Math.min(1,(lx-cx)/220)),fdy=Math.max(-1,Math.min(1,(ly-cy)/220)),ox=fdx*R*.13,oy=fdy*R*.1;if(G){ox+=Math.cos(G.a)*Math.min(14,G.L*.1);oy+=Math.sin(G.a)*Math.min(12,G.L*.08);}
var md=(P.grab&&P.grab.moved)?'surprised':now<P.moodT?P.mood:'',E=[[cx-R*.32+ox,cy-R*.12+oy],[cx+R*.32+ox,cy-R*.12+oy]],mx=cx+ox*.8,my=cy+R*.24+oy;x.lineCap='round';
if(md=='happy'||md=='love'){x.strokeStyle='#fff';x.lineWidth=R*.09;E.forEach(function(e){x.beginPath();x.arc(e[0],e[1]+R*.07,R*.14,Math.PI*1.15,Math.PI*1.85);x.stroke();});x.fillStyle='rgba(40,0,0,.85)';x.beginPath();x.arc(mx,my-R*.04,R*.2,0,Math.PI);x.closePath();x.fill();x.fillStyle='rgba(255,170,190,.55)';E.forEach(function(e,k){x.beginPath();x.arc(e[0]+(k?R*.1:-R*.1),e[1]+R*.26,R*.1,0,TAU);x.fill();});}
else{var sur=md=='surprised',bl=now-P.blink<.13&&!sur,sr=sur?R*.23:R*.19;E.forEach(function(e){if(bl){x.strokeStyle='#fff';x.lineWidth=R*.07;x.beginPath();x.moveTo(e[0]-sr*.8,e[1]);x.lineTo(e[0]+sr*.8,e[1]);x.stroke();return;}
x.fillStyle='#fff';x.beginPath();x.arc(e[0],e[1],sr,0,TAU);x.fill();x.fillStyle='#0a0a0a';x.beginPath();x.arc(e[0]+fdx*R*.07,e[1]+fdy*R*.06,sur?R*.07:R*.105,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(e[0]+fdx*R*.07-R*.035,e[1]+fdy*R*.06-R*.04,R*.035,0,TAU);x.fill();});
x.strokeStyle='rgba(40,0,0,.8)';x.lineWidth=R*.07;x.beginPath();if(sur)x.arc(mx,my+R*.06,R*.09,0,TAU);else x.arc(mx,my-R*.1,R*.14,Math.PI*.2,Math.PI*.8);x.stroke();}
P.fx=P.fx.filter(function(f){return now-f.t0<2;});P.fx.forEach(function(f){var k=(now-f.t0)/2,X=f.x+f.dx*k,Y=f.y-k*90;x.globalAlpha=Math.max(0,1-k);if(f.t=='heart'){var s=10+k*5;x.fillStyle='#ff6b8a';x.beginPath();x.moveTo(X,Y+s*.9);x.bezierCurveTo(X-s*1.6,Y-s*.2,X-s*.6,Y-s*1.3,X,Y-s*.4);x.bezierCurveTo(X+s*.6,Y-s*1.3,X+s*1.6,Y-s*.2,X,Y+s*.9);x.fill();}
else{x.fillStyle=k<.5?'#fff':RED;x.beginPath();for(var j=0;j<8;j++){var aa=j/8*TAU,rr=j%2?4:12;x.lineTo(X+Math.cos(aa)*rr,Y+Math.sin(aa)*rr);}x.closePath();x.fill();}x.globalAlpha=1;});
requestAnimationFrame(frame);}
requestAnimationFrame(frame);
})();
