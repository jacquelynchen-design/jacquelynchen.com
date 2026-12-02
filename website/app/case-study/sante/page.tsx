'use client';
import { CaseProjectDetails } from '@/components/case-project-details';
import { CaseResults } from '@/components/case-results';
import { useCaseSectionStack } from '@/components/case-section-stack';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { CaseStudyCta } from '@/components/case-study-cta';
import { usePortfolio } from '@/components/portfolio-shell';
import { ImageGallery } from '@/components/image-gallery';
import en from '@/lib/sante-en.json';
import fr from '@/lib/sante-fr.json';
import { santeVisuals, galleryIds, sectionIds } from '@/lib/sante-visuals';
export default function SanteCaseStudy(){
 useCaseSectionStack();
 const {language}=usePortfolio();
 const text=language==='fr'?fr:en;
 const [active,setActive]=useState<string>('overview');
 const [selection,setSelection]=useState<{ids:string[];index:number}|null>(null);
 const navRef=useRef<HTMLElement>(null);
 useEffect(()=>{
  let frame=0;
  const update=()=>{frame=0;let next:string=sectionIds[0];for(const id of sectionIds){const section=document.getElementById(id);if(section&&section.getBoundingClientRect().top<=(navRef.current?.getBoundingClientRect().bottom??124)+1)next=id;}setActive(next);};
  const onScroll=()=>{if(!frame)frame=window.requestAnimationFrame(update);};
  update();window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);
  return()=>{window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);window.cancelAnimationFrame(frame);};
 },[]);
 useEffect(()=>{
  const nav=navRef.current;const selected=nav?.querySelector<HTMLElement>(`[href="#${active}"]`);
  if(nav&&selected)nav.scrollTo({left:selected.offsetLeft-(nav.clientWidth-selected.offsetWidth)/2,behavior:'instant'});
 },[active]);
 const label=(id:string)=>text.visuals[id as keyof typeof text.visuals]??id;
 const caption=(id:string)=>text.captions[id as keyof typeof text.captions]??label(id);
 const visual=(id:string)=>{
  const item=santeVisuals.find(item=>item.id===id);
  return item?.src?<Image unoptimized src={item.src} width={item.width} height={item.height} alt={label(id)} loading={id==='homepage'?'eager':'lazy'} />:<span>{label(id)}</span>;
 };
 const galleryItems=(selection?.ids??[]).map(id=>({id,caption:caption(id),...(()=>{const v=santeVisuals.find(item=>item.id===id)!;return {src:v.src!,width:v.width,height:v.height,alt:label(id)};})()}));
 const open=(id:string,ids:string[])=>setSelection({ids,index:ids.indexOf(id)});
 const paragraphs=(body:string)=>body.split('\n\n').map(p=><p key={p}>{p}</p>);
 const sectionLabel=(index:number)=>`${String(index+1).padStart(2,'0')} - ${text.sections[index]}`;
 return <><main id="main" className="case-main case-stack sante-case" lang={language}>
 <nav ref={navRef} className="case-nav" aria-label={language==='fr'?'Sections de l’étude de cas':'Case-study sections'}>{sectionIds.map((id,index)=><a key={id} href={`#${id}`} aria-current={active===id?'location':undefined} onClick={()=>setActive(id)}>{sectionLabel(index)}</a>)}</nav>
 <section id="overview" className="case-section case-overview" tabIndex={-1} aria-labelledby="sante-title"><p className="case-section-label">{sectionLabel(0)}</p><div className="case-content"><h1 id="sante-title">Service Trajet Santé</h1><p className="case-lead">{text.quote}</p><p>{text.intro}</p><CaseProjectDetails language={language}>{text.credit.split('\n').filter(Boolean).map(line=><p key={line}>{line}</p>)}</CaseProjectDetails><p className="case-note">{text.nda}</p><figure className="case-figure"><button className="case-visual has-image" aria-label={`${text.open}: ${label("homepage")}`} onClick={()=>open("homepage",galleryIds)}>{visual("homepage")}</button></figure></div></section>
 <section id="problem" className="case-section" tabIndex={-1} aria-labelledby="problem-title"><p className="case-section-label">{sectionLabel(1)}</p><div className="case-content"><h2 id="problem-title">{text.problemTitle}</h2>{paragraphs(text.problem)}</div></section>
 <section id="process" className="case-section" tabIndex={-1} aria-labelledby="process-title"><p className="case-section-label">{sectionLabel(2)}</p><div className="case-content case-process">{text.process.map((item,index)=><div className="case-block" key={item.title}><h2 id={index===0?'process-title':undefined}>{item.title}</h2>{paragraphs(item.body)}{item.visuals.map(id=><figure key={id} className="case-figure"><button className="case-visual has-image" aria-label={`${text.open}: ${label(id)}`} onClick={()=>open(id,galleryIds)}>{visual(id)}</button><figcaption>{caption(id)}</figcaption></figure>)}</div>)}</div></section>
 <section id="delivery" className="case-section" tabIndex={-1} aria-labelledby="delivery-title"><p className="case-section-label">{sectionLabel(3)}</p><div className="case-content case-process"><div className="case-block"><h2 id="delivery-title">{text.deliveryTitle}</h2>{paragraphs(text.delivery)}<p>{text.future}</p></div>{text.bookingSteps.map(({id,title})=><div className="case-block" key={id}><h2>{title}</h2><figure className="case-figure"><button className="case-visual has-image" aria-label={`${text.open}: ${label(id)}`} onClick={()=>open(id,galleryIds)}>{visual(id)}</button><figcaption>{caption(id)}</figcaption></figure></div>)}<div className="case-block"><h2>{text.galleryTitle}</h2><p>{text.galleryIntro}</p><div className="case-gallery" aria-label={text.gallery}>{galleryIds.map(id=><button className="gallery-preview" key={id} aria-label={`${text.open}: ${label(id)}`} onClick={()=>open(id,galleryIds)}>{visual(id)}</button>)}</div></div></div></section>
 <section id="takeaways" className="case-section case-takeaways" tabIndex={-1} aria-labelledby="takeaways-title"><p className="case-section-label">{sectionLabel(4)}</p><div className="case-content"><CaseResults project="sante" language={language} titleId="takeaways-title" /><CaseStudyCta href="https://servicetrajetsanteassurancemaladie.fr/" label={text.liveCta} newTabLabel={language==='fr'?'nouvel onglet':'opens in a new tab'} /></div></section>
 <ImageGallery language={language} items={galleryItems} index={selection?selection.index:null} onIndexChange={index=>setSelection(selection&&{...selection,index})} onClose={()=>setSelection(null)} />
 </main>
 </>;
}
