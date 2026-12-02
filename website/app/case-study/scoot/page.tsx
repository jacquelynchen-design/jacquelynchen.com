'use client';
import { CaseProjectDetails } from '@/components/case-project-details';
import { useCaseSectionStack } from '@/components/case-section-stack';
import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import Image from 'next/image';
import { CaseStudyCta } from '@/components/case-study-cta';
import { ImageGallery } from '@/components/image-gallery';
import { usePortfolio } from '@/components/portfolio-shell';
import en from '@/lib/scoot-en.json';
import fr from '@/lib/scoot-fr.json';
import { scootFigures, scootGallery, sectionIds, type ScootFigureId } from '@/lib/scoot-visuals';

// "**bold**" marks the phrases that are bold in Figma; a single line break stays a line break.
const rich = (body: string): ReactNode[] => body.split('\n\n').map(paragraph => <p key={paragraph}>{paragraph.split(/\*\*([^*]+)\*\*/).map((part, index) => index % 2 ? <strong key={index}>{part}</strong> : <Fragment key={index}>{part}</Fragment>)}</p>);
const px = (value: number) => `${(value / 854) * 100}cqi`;

export default function ScootCaseStudy(){
 useCaseSectionStack();
 const {language}=usePortfolio();
 const text=language==='fr'?fr:en;
 const [active,setActive]=useState<string>('overview');
 const [selected,setSelected]=useState<number|null>(null);
 const navRef=useRef<HTMLElement>(null);
 useEffect(()=>{
  let frame=0;
  const update=()=>{frame=0;let next:string=sectionIds[0];for(const id of sectionIds){const section=document.getElementById(id);if(section&&section.getBoundingClientRect().top<=(navRef.current?.getBoundingClientRect().bottom??124)+1)next=id;}setActive(next);};
  const onScroll=()=>{if(!frame)frame=window.requestAnimationFrame(update);};
  update();window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);
  return()=>{window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);window.cancelAnimationFrame(frame);};
 },[]);
 useEffect(()=>{
  const nav=navRef.current;const current=nav?.querySelector<HTMLElement>(`[href="#${active}"]`);
  if(nav&&current)nav.scrollTo({left:current.offsetLeft-(nav.clientWidth-current.offsetWidth)/2,behavior:'instant'});
 },[active]);
 const sectionLabel=(index:number)=>`${String(index+1).padStart(2,'0')} - ${text.sections[index]}`;
 const separator=language==='fr'?' : ':': ';
 // Image preview pattern (Figma 650:1667): beige panel, devices on a stage, Body S caption inside the panel.
 const figure=(id:ScootFigureId)=>{
  const {height,gap,devices}=scootFigures[id];const copy=text.figures[id];
  return <figure className="scoot-figure"><div className="scoot-figure-stage" style={{aspectRatio:`854 / ${height}`,gap:px(gap)}} role="img" aria-label={copy.alt}>
   {devices.map(device=><span key={device.src} className={`scoot-device is-${device.kind}`} style={{width:px(device.box[0]),height:px(device.box[1]),'--object-position':device.position??'top'} as CSSProperties}><Image unoptimized src={device.src} width={device.width} height={device.height} alt="" loading="lazy" /></span>)}
  </div><figcaption>{copy.caption}</figcaption></figure>;
 };
 const galleryItems=scootGallery.map((item,index)=>({...item,alt:text.gallery[index].alt,caption:text.gallery[index].caption}));
 return <main id="main" className="case-main case-stack scoot-case" lang={language}>
 <nav ref={navRef} className="case-nav" aria-label={language==='fr'?'Sections de l’étude de cas':'Case-study sections'}>{sectionIds.map((id,index)=><a key={id} href={`#${id}`} aria-current={active===id?'location':undefined} onClick={()=>setActive(id)}>{sectionLabel(index)}</a>)}</nav>
 <section id="overview" className="case-section case-overview" tabIndex={-1} aria-labelledby="scoot-title">
  <p className="case-section-label">{sectionLabel(0)}</p>
  <div className="case-content">
   <h1 id="scoot-title">Scoot Career Portal</h1>
   <div className="case-block"><p className="case-lead">{text.lead}</p>{rich(text.intro)}
    <CaseProjectDetails language={language}>{text.details.map(group=><p key={group[0][0]}>{group.map(([name,value])=>`${name}${separator}${value}`).join('\n')}</p>)}</CaseProjectDetails>
    {figure('old-home')}{figure('homepage')}
   </div>
  </div>
 </section>
 <section id="research" className="case-section scoot-research" tabIndex={-1} aria-labelledby="research-title">
  <p className="case-section-label">{sectionLabel(1)}</p><div className="case-content"><div className="case-block"><h2 id="research-title">{text.researchTitle}</h2>{rich(text.researchIntro)}
   <div className="scoot-personas">{text.personas.map(persona=><article className="scoot-persona" key={persona.id} aria-labelledby={`persona-${persona.id}`}>
    <h3 id={`persona-${persona.id}`}>{persona.title}</h3>
    <div className="scoot-persona-image"><Image unoptimized src={`/assets/scoot/${persona.id}.png`} width={408} height={360} alt={persona.alt} loading="lazy" /></div>
    <p className="scoot-persona-question">{persona.question}</p><p className="scoot-persona-need">{persona.need}</p>
   </article>)}</div></div>
   <div className="case-block"><h3>{text.finderTitle}</h3>{rich(text.finder)}{figure('career-finder-old')}</div>
  </div>
 </section>
 <section id="design" className="case-section" tabIndex={-1} aria-labelledby="design-title">
  <p className="case-section-label">{sectionLabel(2)}</p><div className="case-content">
   <h2 id="design-title">{text.designTitle}</h2>
   <div className="case-block">{rich(text.designIntro)}<h3>{text.keywordTitle}</h3>{rich(text.keyword)}{figure('keyword-home')}{figure('job-board')}{figure('job-description')}</div>
   <div className="case-block"><h3>{text.skillsTitle}</h3>{rich(text.skills)}{figure('skills-analysis')}</div>
   <div className="case-block"><h3>{text.fiveTitle}</h3>{rich(text.five)}{figure('skills-five')}{figure('skills-matches')}</div>
  </div>
 </section>
 <section id="testing" className="case-section" tabIndex={-1} aria-labelledby="testing-title">
  <p className="case-section-label">{sectionLabel(3)}</p><div className="case-content"><h2 id="testing-title">{text.testingTitle}</h2>
   <div className="case-block">{rich(text.testing)}{figure('sector')}{rich(text.callout)}{figure('skills-callout')}</div>
  </div>
 </section>
 <section id="takeaways" className="case-section case-takeaways" tabIndex={-1} aria-labelledby="takeaways-title">
  <p className="case-section-label">{sectionLabel(4)}</p><div className="case-content"><h2 id="takeaways-title">{text.resultsTitle}</h2>
   <div className="case-block">{text.results.map(([title,body])=><Fragment key={title}><h3>{title}</h3>{rich(body)}</Fragment>)}</div>
   <div className="case-block"><h2>{text.galleryTitle}</h2>{rich(text.galleryIntro)}
    <div className="scoot-gallery">{galleryItems.map((item,index)=><button type="button" key={item.id} className="scoot-gallery-thumb" style={{aspectRatio:`225 / ${item.thumb}`}} aria-label={`${text.open}: ${item.caption}`} onClick={()=>setSelected(index)}><Image unoptimized src={item.src} width={item.width} height={item.height} alt="" loading="lazy" /></button>)}</div>
    <CaseStudyCta prefix={language==='fr'?'Curieux ? ':'Curious? '} href={text.liveCta} label={text.liveCta} newTabLabel={language==='fr'?'nouvel onglet':'opens in a new tab'} />
   </div>
  </div>
 </section>
 <ImageGallery language={language} items={galleryItems} index={selected} onIndexChange={setSelected} onClose={()=>setSelected(null)} />
 </main>;
}
