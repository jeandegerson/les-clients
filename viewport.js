/* Visible-viewport shell: the browser can restore a previously magnified page
   even when pinch zoom is disabled. Fit the game to what is actually visible. */
(function(root){
 'use strict';
 function measure(v,windowWidth,windowHeight,scrollX=0,scrollY=0){
  const finite=(n,f)=>Number.isFinite(n)?n:f;
  const positive=(n,f)=>Number.isFinite(n)&&n>0?n:f;
  const scale=positive(v?.scale,1);
  // Keep the logical dimensions in normal-scale CSS units. The inverse
  // transform compensates retained browser magnification, not camera zoom.
  const width=Math.max(1,Math.round(positive(v?.width,windowWidth/scale)*scale));
  const height=Math.max(1,Math.round(positive(v?.height,windowHeight/scale)*scale));
  return {width,height,scale,left:Math.max(0,finite(v?.pageLeft,scrollX+finite(v?.offsetLeft,0))),top:Math.max(0,finite(v?.pageTop,scrollY+finite(v?.offsetTop,0)))}
 }
 function point(x,y,rect,width,height){
  return {x:(x-rect.left)*width/Math.max(rect.width,1),y:(y-rect.top)*height/Math.max(rect.height,1)}
 }
 if(typeof module==='object'&&module.exports)module.exports={measure,point};
 if(!root?.document)return;
 const stage=root.document.getElementById('stage');
 if(!stage)return;
 let current=null,queued=false;
 function refresh(){
  queued=false;
  const next=measure(root.visualViewport,root.innerWidth,root.innerHeight,root.scrollX||0,root.scrollY||0);
  if(current&&Object.keys(next).every(key=>next[key]===current[key]))return;
  const geometryChanged=!current||next.width!==current.width||next.height!==current.height||next.scale!==current.scale;
  current=next;
  Object.assign(stage.style,{width:next.width+'px',height:next.height+'px',left:next.left+'px',top:next.top+'px',transform:next.scale===1?'none':'scale('+(1/next.scale)+')'});
  stage.style.setProperty('--title-size',Math.max(18,Math.min(52,next.width*.085,next.height*.15))+'px');
  stage.classList.toggle('compact',next.height<355);
  stage.classList.toggle('tiny',next.height<220||next.width<300);
  if(geometryChanged)root.dispatchEvent(new Event('cafeviewportresize'))
 }
 function schedule(){
  if(queued)return;
  queued=true;root.requestAnimationFrame(refresh)
 }
 root.CafeViewport={get dimensions(){return current},point(x,y,canvas){
  const r=canvas.getBoundingClientRect();
  return point(x,y,r,canvas.clientWidth,canvas.clientHeight)
 },refresh};
 for(const e of ['resize','orientationchange','pageshow','scroll'])root.addEventListener(e,schedule,{passive:true});
 for(const e of ['resize','scroll'])root.visualViewport?.addEventListener(e,schedule,{passive:true});
 root.document.addEventListener('visibilitychange',()=>{if(!root.document.hidden)schedule()});
 // Safari may permit some native gestures despite the viewport meta tag.
 // Keep these blocked on the menu as well as during gameplay.
 for(const e of ['gesturestart','gesturechange','gestureend','dblclick','selectstart','contextmenu'])root.document.addEventListener(e,event=>event.preventDefault(),{passive:false});
 root.document.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 refresh()
})(typeof window==='object'?window:null);
