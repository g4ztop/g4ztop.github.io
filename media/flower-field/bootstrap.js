const canvas=document.querySelector('#flower-field'),button=document.querySelector('#motion')||document.createElement('button'),loader=document.querySelector('#field-loading');
const hideLoader=()=>{if(loader)loader.hidden=true;};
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
  const {startField}=await import('./engine.js');
  active=await startField({canvas,button,context,playOnStart:play,onFatal:fallback});
  hideLoader();
  void revealArrival();
 }catch(error){fallback(error);}
 finally{loading=false;button.disabled=false;}
}
function fallback(error){
 active?.dispose();active=null;canvas.classList.remove('ready');canvas.dataset.state='fallback';
 button.hidden=false;button.textContent='Retry motion';button.setAttribute('aria-pressed','false');delete button.dataset.paused;
 const status=document.querySelector('#qa-status');if(status)status.textContent='Fallback: '+error.message;
 hideLoader();
 void revealArrival();
 console.warn('Showing the flower still:',error.message);
}
button.addEventListener('click',()=>{if(!active)void load(true);});
if((preference.matches||navigator.connection?.saveData)&&!document.querySelector('#study-time')){
 canvas.dataset.state='still';
 button.hidden=false;
 button.textContent='Play motion';button.dataset.paused='true';button.setAttribute('aria-pressed','false');
 hideLoader();
 void revealArrival();
}else{
 button.hidden=true;
 void load(!preference.matches);
}
