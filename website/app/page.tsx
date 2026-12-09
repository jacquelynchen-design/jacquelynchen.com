'use client';
import Image from 'next/image';
import { IntroCards } from '@/components/intro-cards';
import { SplashTitle } from '@/components/splash-title';
import { ThumbLoop, type ThumbLoopSpec } from '@/components/thumb-loop';
import { copy } from '@/lib/portfolio-copy';
import { usePortfolio, icon } from '@/components/portfolio-shell';
import './home.css';

type Localised = readonly [en: string, fr: string];
const projects: { slug: string; title: string; image: [number, number]; chips: readonly Localised[]; quote: Localised; summary: Localised }[] = [
 {
  slug: 'dr-presence', title: 'Dr Presence', image: [896, 864],
  chips: [['Health', 'Santé'], ['Mobile', 'Mobile']],
  quote: ['Could we do follow up visits remotely and reliably?', 'Et si les consultations de suivi pouvaient se faire à distance, en toute fiabilité ?'],
  summary: ['Facilitating remote reviews and data transmission between doctor and patient', 'Faciliter le suivi à distance et la transmission des données entre médecin et patient'],
 },
 {
  slug: 'maps', title: 'eMaps', image: [900, 648],
  chips: [['Mobility', 'Mobilité'], ['SaaS', 'SaaS']],
  quote: ['My car broke down and I want to go home', 'Ma voiture est en panne et je veux rentrer chez moi'],
  summary: ['Aiding assistance operators help stranded travellers find a solution under time pressure.', 'Aider les chargés d’assistance à trouver une solution pour les voyageurs immobilisés, sous la pression du temps.'],
 },
 {
  slug: 'pm8000', title: 'PM8000', image: [1145, 834],
  chips: [['Construction', 'Construction'], ['Data vis', 'Dataviz']],
  quote: ['I need to report on structural damage', 'Je dois signaler des dommages sur une structure'],
  summary: ['Using a rebar detector device and iOS app, inspectors turn complex scan data into evidence they can review and use.', 'Avec un détecteur d’armatures et son application iOS, les inspecteurs transforment des données de scan complexes en preuves exploitables.'],
 },
 {
  slug: 'scoot', title: 'Scoot Career Portal', image: [1256, 640],
  chips: [['Job portal', 'Site carrière'], ['Responsive design', 'Responsive design']],
  quote: ['I want to work at Scoot Airways', 'J’aimerais travailler chez Scoot Airways'],
  summary: ['Organising and categorising jobs, allowing job seekers different ways to discover or identify a suitable opportunity.', 'Organiser et classer les offres pour donner aux candidats plusieurs façons de trouver le poste qui leur correspond.'],
 },
];

const L='/assets/home/loops/';
const loops: Record<string, ThumbLoopSpec> = {
 'dr-presence': { src:L+'dr-presence.mp4', size:[896,864], from:[476,0,420,864], to:[238,0,420,864], radius:44 },
 maps: { src:L+'emaps.mp4', size:[900,648], from:[13,14,872,620], to:[13,14,872,620], radius:20, fadeImage:false, intro:.01, outro:.01 },
 pm8000: { src:L+'pm8000.mp4', size:[1145,834], from:[3,3,848,608], to:[148,113,848,608], radius:37, crossfade:true },
};

export default function Home(){
 const {language}=usePortfolio(); const text=copy[language]; const fr=language==='fr'?1:0;
 return (
 <main id="main" className="home">
  <section className="hero" id="top" aria-labelledby="hero-title"><SplashTitle /></section>
  <section className="home-intro" id="about" aria-label={text.about}>
   <p className="intro">{text.intro}</p>
   <div className="home-work" id="work" aria-label={text.work} role="list">
    {projects.map(project=>{
     const href=`/case-study/${project.slug}`;
     return <article className={`home-project home-project-${project.slug}`} key={project.slug} role="listitem">
      <a className="home-thumb" href={href} tabIndex={-1} aria-hidden="true"><span className="home-thumb-media" style={{'--ar':project.image[0]/project.image[1]} as React.CSSProperties}><Image unoptimized src={`/assets/home/${project.slug}.webp`} width={project.image[0]} height={project.image[1]} alt="" loading="lazy" />{loops[project.slug] && <ThumbLoop spec={loops[project.slug]} />}</span></a>
      <div className="home-story">
       <ul className="home-chips">{project.chips.map(chip=><li className="home-chip" key={chip[0]}>{chip[fr]}</li>)}</ul>
       <h2 className="home-quote">{fr?`« ${project.quote[1]} »`:`“${project.quote[0]}”`}</h2>
       <p className="home-summary">{project.summary[fr]}</p>
       <a className="action home-action" href={href}>{fr?'Découvrir':'Explore'} {project.title} {icon('imgProperty1ArrowOutward')}</a>
      </div>
     </article>;
    })}
   </div>
   <IntroCards items={text.capabilities} />
  </section>
 </main>
 );
}
