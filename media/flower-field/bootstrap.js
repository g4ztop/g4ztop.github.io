const canvas=document.querySelector('#flower-field'),button=document.querySelector('#motion')||document.createElement('button');
const preference=matchMedia('(prefers-reduced-motion: reduce)');let active=null,loading=false;
const arrivalPromise=document.querySelector('#arrival')
 ?import('./arrival.js').then(({createArrival})=>createArrival())
 :Promise.resolve({reveal(){}});
async function revealArrival(){(await arrivalPromise).reveal();}
async function load(play){
 if(loading)return;loading=true;button.disabled=true;
 try{
  const context=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
  if(!context)throw Error('WebGL 2 is unavailable');
  const {startField}=await (document.body.classList.contains('portfolio-home')
   ?import('./renderer.min.js'):import('./engine.js'));
  active=await startField({canvas,button,context,playOnStart:play,onFatal:fallback});
  void revealArrival();
 }catch(error){fallback(error);}
 finally{loading=false;button.disabled=false;}
}
function fallback(error){
 active?.dispose();active=null;canvas.classList.remove('ready');canvas.dataset.state='fallback';
 button.hidden=false;button.textContent='Retry motion';button.setAttribute('aria-pressed','false');delete button.dataset.paused;
 const status=document.querySelector('#qa-status');if(status)status.textContent='Fallback: '+error.message;
 void revealArrival();
 console.warn('Flower animation unavailable:',error.message);
}
button.addEventListener('click',()=>{if(!active)void load(true);});
if((preference.matches||navigator.connection?.saveData)&&!document.querySelector('#study-time')){
 canvas.dataset.state='still';
 button.hidden=false;
 button.textContent='Play motion';button.dataset.paused='true';button.setAttribute('aria-pressed','false');
 void revealArrival();
}else{
 button.hidden=true;
 void load(!preference.matches);
}
