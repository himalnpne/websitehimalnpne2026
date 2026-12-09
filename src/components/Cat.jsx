import './Cat.css';
import React,{useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {Mascot} from 'page-mascot';
import {Link,useLocation} from 'react-router-dom';
import {AnimatePresence,motion,useReducedMotion} from 'motion/react';
import {ArrowRight,Heart,MessageCircle,Minus,X} from 'lucide-react';

/* ------------------------------------------------------------------ *
 * Miso the cat
 *
 * Design intent: present, never pushy.
 *  - At rest it is just the cat. Controls appear on hover / keyboard focus.
 *  - It settles (fades back) while the visitor scrolls, and returns when they stop.
 *  - It greets once per session, never on form/support pages, never while typing,
 *    never on touch devices, and never if the visitor muted hints.
 *  - It respects both the OS "reduce motion" setting and the site's own motion toggle.
 *
 * The page-mascot API is untouched: it tracks the cursor and handles its own click reaction.
 * ------------------------------------------------------------------ */

const KEYS={hidden:'himal-cat-hidden',greeted:'himal-cat-greeted',muted:'himal-cat-muted'};
const store={
 get:(area,key)=>{try{return window[area].getItem(key)}catch{return null}},
 set:(area,key,value)=>{try{window[area].setItem(key,value)}catch{}}
};

const petLines=[
 'Purr… that was a nice hello.',
 'You found my favorite little corner.',
 'I follow the pointer. The work follows the idea.',
 'Another pat? I could get used to this.',
 'There is more to explore below.'
];
const milestones={
 5:'Five pats. I’d say we’re friends now.',
 12:'Okay, that’s the spot. Right there.',
 25:'You’re officially my favorite visitor.',
 50:'Fifty pats. I’m not complaining.'
};

const hello={label:'Say hello',to:'/contact'};
const work={label:'See the work',to:'/work'};
const blog={label:'Read the blog',to:'/blog'};
/* quiet:true = Miso never opens a greeting on these pages (forms, support, legal). */
const routes=[
 {match:/^\/$/,hint:'Psst. Have a look around. I’m keeping an eye on things.',note:'Curious about the things we can build?',primary:{label:'Explore projects',to:'/work'},secondary:hello},
 {match:/^\/work$/,hint:'Every preview here is a real project.',note:'There are real projects behind these previews.',primary:{label:'Explore the blog',to:'/blog'},secondary:hello},
 {match:/^\/work\/[^/]+/,hint:'Take your time with this one.',note:'Like what you see? Let’s talk about yours.',primary:hello,secondary:{label:'More projects',to:'/work'}},
 {match:/^\/blog$/,hint:'Plenty to read here.',note:'Find a new rabbit hole on the blog.',primary:{label:'See the projects',to:'/work'},secondary:hello},
 {match:/^\/blog\/[^/]+/,hint:'Settle in. I’ll stay quiet.',note:'Enjoying this one? There’s more where it came from.',primary:{label:'More posts',to:'/blog'},secondary:hello},
 {match:/^\/about$/,hint:'That’s the short version.',note:'That’s the short version. The work tells the rest.',primary:work,secondary:hello},
 {match:/^\/faq$/,hint:'Looking for something specific?',note:'Still have a question? You can say hello.',primary:{label:'Get in touch',to:'/contact'},secondary:work},
 {match:/^\/contact$/,quiet:true,note:'A thoughtful message is always welcome.',primary:work,secondary:blog},
 {match:/^\/donate$/,quiet:true,note:'Support is never expected. Thanks for stopping by.',primary:work,secondary:blog},
 {match:/^\/privacy$/,quiet:true,note:'Questions about any of this? You can reach out any time.',primary:{label:'Get in touch',to:'/contact'},secondary:{label:'Back home',to:'/'}}
];
const lost={quiet:true,note:'This page wandered off. Let’s head back.',primary:{label:'Go home',to:'/'},secondary:work};
const findContext=pathname=>{
 const path=pathname.length>1?pathname.replace(/\/+$/,''):pathname;
 return routes.find(r=>r.match.test(path))??lost;
};

const isTyping=()=>{
 const el=document.activeElement;
 return Boolean(el&&el.matches&&el.matches('input,textarea,select,[contenteditable=""],[contenteditable="true"]'));
};

/** "Calm" = OS reduce-motion OR the site's own motion toggle (html.motion-off, set in App.jsx). */
function useCalm(){
 const system=useReducedMotion();
 const [siteOff,setSiteOff]=useState(()=>document.documentElement.classList.contains('motion-off'));
 useEffect(()=>{
  const root=document.documentElement;
  const sync=()=>setSiteOff(root.classList.contains('motion-off'));
  sync();
  const observer=new MutationObserver(sync);
  observer.observe(root,{attributes:true,attributeFilter:['class']});
  return()=>observer.disconnect();
 },[]);
 return Boolean(system)||siteOff;
}

let introPlayed=false; // the entrance plays once; restoring a hidden Miso skips the delay

export default function Cat(){
 const {pathname}=useLocation();
 const calm=useCalm();
 const dockRef=useRef(null);
 const heartId=useRef(0);
 const interacted=useRef(false);
 const [hidden,setHidden]=useState(()=>store.get('sessionStorage',KEYS.hidden)==='1');
 const [muted,setMuted]=useState(()=>store.get('localStorage',KEYS.muted)==='1');
 const [expanded,setExpanded]=useState(false);
 const [greeting,setGreeting]=useState(false);
 const [paused,setPaused]=useState(false);
 const [scrolling,setScrolling]=useState(false);
 const [pets,setPets]=useState(0);
 const [hearts,setHearts]=useState([]);
 const context=useMemo(()=>findContext(pathname),[pathname]);
 const entranceDelay=introPlayed?0:.9;

 const close=useCallback(()=>{setExpanded(false);setGreeting(false);setPaused(false)},[]);

 useEffect(()=>{introPlayed=true},[]);
 useEffect(()=>{close()},[pathname,close]);
 useEffect(()=>{store.set('sessionStorage',KEYS.hidden,hidden?'1':'0')},[hidden]);
 useEffect(()=>{store.set('localStorage',KEYS.muted,muted?'1':'0')},[muted]);

 /* One quiet greeting per session — only where it can't get in the way. */
 useEffect(()=>{
  if(hidden||muted||calm||context.quiet)return;
  if(store.get('sessionStorage',KEYS.greeted)==='1')return;
  if(window.matchMedia('(hover:none)').matches)return;
  const timer=window.setTimeout(()=>{
   if(document.hidden||isTyping()||interacted.current)return;
   setGreeting(true);
   store.set('sessionStorage',KEYS.greeted,'1');
  },10500);
  return()=>window.clearTimeout(timer);
 },[hidden,muted,calm,context.quiet]);

 /* The greeting leaves on its own, but waits while the visitor is reading it. */
 useEffect(()=>{
  if(!greeting||expanded||paused)return;
  const timer=window.setTimeout(()=>setGreeting(false),6000);
  return()=>window.clearTimeout(timer);
 },[greeting,expanded,paused]);

 /* Escape or a click elsewhere dismisses the note. */
 useEffect(()=>{
  if(!expanded&&!greeting)return;
  const onKey=e=>{if(e.key==='Escape')close()};
  const onDown=e=>{if(dockRef.current&&!dockRef.current.contains(e.target))close()};
  document.addEventListener('keydown',onKey);
  document.addEventListener('pointerdown',onDown);
  return()=>{document.removeEventListener('keydown',onKey);document.removeEventListener('pointerdown',onDown)};
 },[expanded,greeting,close]);

 /* Settle while the page is scrolling so Miso never competes with the content. */
 useEffect(()=>{
  if(calm){setScrolling(false);return}
  let timer=0,active=false;
  const onScroll=()=>{
   if(!active){active=true;setScrolling(true)}
   window.clearTimeout(timer);
   timer=window.setTimeout(()=>{active=false;setScrolling(false)},700);
  };
  window.addEventListener('scroll',onScroll,{passive:true});
  return()=>{window.removeEventListener('scroll',onScroll);window.clearTimeout(timer)};
 },[calm]);

 const pet=()=>{
  interacted.current=true;
  setPets(p=>p+1);
  setExpanded(true);
  setGreeting(false);
  if(!calm){
   const id=++heartId.current;
   setHearts(list=>[...list.slice(-2),{id,dx:Math.round(Math.random()*34-17)}]);
  }
 };
 const toggle=()=>{interacted.current=true;setExpanded(v=>!v);setGreeting(false)};
 const hide=()=>{setHidden(true);close()};

 if(hidden)return <button type="button" className="miso-restore" onClick={()=>setHidden(false)} aria-label="Show Miso the cat" title="Bring Miso back"><span aria-hidden="true">◕ᴥ◕</span></button>;

 const showNote=expanded||greeting;
 const settled=scrolling&&!calm&&!showNote;
 const line=expanded?(pets?(milestones[pets]??petLines[(pets-1)%petLines.length]):context.note):(context.hint??context.note);

 return <aside ref={dockRef} className="miso-dock" aria-label="Miso, the site cat">
  <AnimatePresence mode="wait">
   {showNote&&<motion.div
    key={expanded?'chat':'hint'}
    id="miso-note"
    className={`miso-note ${expanded?'':'miso-note--hint'}`}
    initial={calm?false:{opacity:0,y:10,scale:.97}}
    animate={{opacity:1,y:0,scale:1}}
    exit={calm?undefined:{opacity:0,y:6,scale:.98}}
    transition={{duration:calm?0:.24,ease:[.2,.8,.25,1]}}
    onMouseEnter={()=>setPaused(true)}
    onMouseLeave={()=>setPaused(false)}
    onFocusCapture={()=>setPaused(true)}
    onBlurCapture={()=>setPaused(false)}>
    <header className="miso-note-head">
     <span className="miso-name"><span className="miso-dot" aria-hidden="true"/>Miso<span className="miso-role">Site guide</span></span>
     <button type="button" className="miso-icon-btn" onClick={close} aria-label="Close message"><X size={15}/></button>
    </header>
    <p className="miso-line" aria-live="polite">{line}</p>
    {expanded&&<>
     <nav className="miso-actions" aria-label="Suggested pages">
      <Link className="miso-action miso-action--primary" to={context.primary.to} onClick={close}>{context.primary.label}<ArrowRight size={13} aria-hidden="true"/></Link>
      <Link className="miso-action" to={context.secondary.to} onClick={close}>{context.secondary.label}</Link>
     </nav>
     <footer className="miso-note-foot">
      <span className="miso-pats">{pets>0&&<>{pets} {pets===1?'pat':'pats'}<Heart size={11} fill="currentColor" aria-hidden="true"/></>}</span>
      <span className="miso-foot-actions">
       <button type="button" className="miso-text-btn" onClick={()=>setMuted(m=>!m)}>{muted?'Unmute hints':'Mute hints'}</button>
       <button type="button" className="miso-text-btn miso-hide-touch" onClick={hide}>Hide Miso</button>
      </span>
     </footer>
    </>}
   </motion.div>}
  </AnimatePresence>

  <motion.div
   className="miso-entrance"
   initial={calm?false:{opacity:0,y:18}}
   animate={{opacity:1,y:0}}
   transition={{type:'spring',stiffness:130,damping:20,delay:calm?0:entranceDelay}}>
   <div className="miso-stage" data-settled={settled?'true':undefined}>
    <div className="miso-controls">
     <button type="button" className="miso-icon-btn" onClick={toggle} aria-expanded={expanded} aria-controls="miso-note" aria-label={expanded?'Close Miso message':'Chat with Miso'} title={expanded?'Close':'Chat with Miso'}><MessageCircle size={16}/></button>
     <button type="button" className="miso-icon-btn" onClick={hide} aria-label="Hide Miso for this visit" title="Hide Miso"><Minus size={16}/></button>
    </div>
    <motion.div
     className="miso-plate"
     onClick={pet}
     whileHover={calm?undefined:{y:-3}}
     whileTap={calm?undefined:{scale:.95}}
     transition={{type:'spring',stiffness:240,damping:20}}>
     <div className="miso-cat">
      <Mascot directions={`${import.meta.env.BASE_URL}mascots/cat-directions.webp`} reactions={`${import.meta.env.BASE_URL}mascots/cat-reactions.webp`} size={112} label="Pet Miso the cat"/>
     </div>
     <span className="miso-hearts" aria-hidden="true">
      {hearts.map(h=><motion.span
       key={h.id}
       className="miso-heart"
       initial={{opacity:0,x:0,y:8,scale:.6}}
       animate={{opacity:[0,1,0],x:[0,h.dx*.5,h.dx],y:[8,-24,-50],scale:[.6,1.1,.9]}}
       transition={{duration:1.1,ease:'easeOut'}}
       onAnimationComplete={()=>setHearts(list=>list.filter(x=>x.id!==h.id))}><Heart size={18} fill="currentColor"/></motion.span>)}
     </span>
    </motion.div>
   </div>
  </motion.div>
 </aside>;
}