'use client';
import { usePackagePlanner } from './PackagePlannerState';
import Link from 'next/link';
import { useEffect, useState } from 'react';

// 2026 pricing campaign expires at midnight on 1 January 2027 (IST).
const PRICING_DEADLINE = Date.parse('2027-01-01T00:00:00+05:30');
import { packages } from '@/lib/site';
import { trackEvent } from '@/lib/analytics';
import type { PackageCategory } from '@/components/PackageComparison';

type PackageKey = 'essential' | 'elevate' | 'signature';
const personas: Record<PackageKey,{title:string;who:string}> = {
 essential:{title:'Considered essentials',who:'Practical finishes for a family home.'},
 elevate:{title:'Balanced specification',who:'Greater allowances and more coordinated support.'},
 signature:{title:'Personalised finishes',who:'Premium materials and detailing.'}
};
export default function PackageQuickGuide({categories}:{categories:PackageCategory[]}){
 const { area, setArea, setTier, selected, valid, amount, estimateUrl } = usePackagePlanner();
 const [pricingStatus, setPricingStatus] = useState<'active' | 'expired' | null>(null);
 useEffect(() => {
  const refresh = () => setPricingStatus(Date.now() < PRICING_DEADLINE ? 'active' : 'expired');
  refresh();
  const interval = window.setInterval(refresh, 1000 * 60);
  return () => window.clearInterval(interval);
 }, []);
 const spec=(n:string,t:PackageKey,index=0)=>categories.find(c=>c.no===n)?.[t][index]||'Refer to the complete specification below';
 return <section className="packageDecisionSection" aria-labelledby="package-decision-title">
  <div className="packageDecisionHeader"><span className="eyebrow">Choose with confidence / 01—03</span><h2 id="package-decision-title">Three clear starting points.<br/><span>One considered approach.</span></h2><p>Choose a specification, compare the key differences, then explore the full details below.</p></div>
  {pricingStatus && <aside aria-label="Construction package pricing update" style={{background:'#142D50',color:'#fff',borderRadius:16,padding:'clamp(20px, 3vw, 36px)',margin:'0 0 24px',display:'flex',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',gap:20}}>
   <div style={{flex:'1 1 280px'}}>
    <span style={{color:'#FFD36A',fontSize:12,fontWeight:700,letterSpacing:'.08em',display:'block',marginBottom:10}}>{pricingStatus === 'active' ? '2026 PRICING · VALID UNTIL 31 DECEMBER' : '2027 PRICING UPDATE'}</span>
    <h3 style={{fontSize:'clamp(24px, 3vw, 36px)',lineHeight:1.15,margin:'0 0 10px',color:'#fff'}}>{pricingStatus === 'active' ? "Build at today's prices." : '2026 pricing has ended.'}</h3>
    <p style={{fontSize:15,lineHeight:1.55,margin:0,color:'#fff'}}>{pricingStatus === 'active' ? 'Current construction package rates are valid until 31 December 2026 only.' : 'The displayed 2026 rates are no longer current. Contact our team for updated package pricing.'}</p>
    {pricingStatus === 'active' && <p style={{fontSize:15,lineHeight:1.55,fontWeight:600,margin:'8px 0 0',color:'#FFD36A'}}>All package prices will increase from 1 January 2027.</p>}
   </div>
   <Link href="/start-a-project" style={{display:'inline-flex',alignItems:'center',background:'#fff',color:'#142D50',borderRadius:8,padding:'14px 20px',fontWeight:700,fontSize:14,textDecoration:'none'}}>{pricingStatus === 'active' ? 'Discuss your project ↗' : 'Get updated pricing ↗'}</Link>
  </aside>}
  <div className="packageDecisionGrid">{packages.map((p,index)=><button type="button" className={'packageDecisionCard'+(selected.key===p.key?' isSelected':'')} key={p.key} aria-pressed={selected.key===p.key} onClick={()=>{setTier(index);trackEvent('package_preference_preview',{package_name:p.name});}}>
   <span className="packageDecisionCardTop"><span>{p.name}</span><span aria-hidden="true">{selected.key===p.key?'✓':'↗'}</span></span>
   <strong className="packageDecisionRate">₹{p.rate.toLocaleString('en-IN')} <small>/ sq.ft*</small></strong>
   {pricingStatus && <span style={{fontSize:11,fontWeight:600,lineHeight:1.4}}>{pricingStatus === 'active' ? '2026 pricing · Until 31 Dec' : 'Previous 2026 rate · Request updated pricing'}</span>}
   <span className="packageDecisionPersona">{personas[p.key].title}</span>
   <span className="packageDecisionWho">{personas[p.key].who}</span>
   <span className="packageDecisionSpec">Flooring: {spec('05',p.key)}</span>
  </button>)}</div>
  <div className="packageDecisionResult"><div><label htmlFor="package-decision-area">Total built-up area (all floors) · sq.ft</label><input id="package-decision-area" type="number" min="1" max="100000" step="1" inputMode="numeric" value={area} onChange={e=>setArea(e.target.value)} aria-invalid={!valid}/>{!valid&&<small role="alert">Enter a whole number from 1 to 100,000 sq.ft.</small>}</div><div className="packageDecisionEstimate"><span>Indicative {selected.name} base construction</span><output aria-live="polite">{valid?'₹'+(amount*selected.rate/100000).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})+' lakh':'Enter your area'}</output><p>Same area, different specifications. Taxes, approvals, separately priced works and site conditions are extra as applicable.</p></div>{valid&&<Link className="cta primary" href={estimateUrl}>Build my detailed estimate ↗</Link>}</div>
  <p className="packageDecisionFootnote">*Published base starting rates. Package inclusions, material brands, quantities, taxes and exclusions are confirmed in a project-specific proposal. All structural design must follow applicable professional and engineering requirements.</p>
 </section>;
}
