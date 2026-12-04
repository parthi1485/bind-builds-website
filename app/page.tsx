import './assurance.css';
import Link from 'next/link';
import { pageMetadata, organizationSchema, localBusinessSchema, founderPersonSchema } from '@/lib/seo';
import StructuredData from '@/components/StructuredData';
export const metadata=pageMetadata('Architect-Led Home Construction in Chennai','Bind Builds is a Ramapuram studio for architect-led house construction in Chennai. Explore our residential projects, compare packages and estimate your building budget.','/');
import { Nav, Footer } from '@/components/Site';
import { HomeHero, HomeBudget } from '@/components/HomeExperience';
import { BuildAssurance, BrandEcosystem } from '@/components/BuildAssurance';
import { site, emailDraftUrl } from '@/lib/site';
export default function Home(){return <><Nav/><main id="main-content" className="premiumHome"><HomeHero/><StructuredData data={[organizationSchema,localBusinessSchema,founderPersonSchema,{'@context':'https://schema.org','@type':'WebSite',name:'Bind Builds',alternateName:'Bind Builds Chennai',url:site.url,'@id':site.url+'/#website',publisher:{'@id':site.url+'/#organization'},inLanguage:'en-IN'}]}/>

<section className="productSection designStatement" id="our-studio" aria-labelledby="studio-position-title">
  <div className="studioPositionLayout">
    <div className="studioPositionCopy">
      <h2 id="studio-position-title">Architecture <span>for everyone.</span></h2>
      <p>Our architects plan for the way you live, from morning light at the breakfast table to a downstairs bedroom for your parents. Whichever package you choose, our site team builds from those drawings.</p>
      <Link href="/house-construction-chennai" className="positionLink">House construction in Chennai</Link>
    </div>
    <svg className="processBlueprint" aria-hidden="true" focusable="false" viewBox="0 0 560 500" fill="none">
      <g stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M85 400V165L282 78L472 161V400L282 476Z" fill="currentColor" fillOpacity=".05"/>
        <path d="M85 165L282 247L472 161M282 247V476"/>
        <path d="M119 198V385L252 435V262ZM312 262V434L437 386V199Z"/>
        <path d="M119 247L252 297M119 291L252 343M119 340L252 386M312 307L437 258M312 354L437 304M312 399L437 352"/>
        <path d="M156 211V400M199 229V418M347 248V419M397 220V402M70 153L282 59L491 146M64 419L282 497L493 420"/>
      </g>
      <g stroke="currentColor" strokeWidth=".75" opacity=".36">
        <path d="M23 450H545M23 190H545M282 18V497"/>
        <circle cx="282" cy="247" r="202"/>
      </g>
    </svg>
  </div>
</section>

<section className="productSection homeScopeContrast" id="pricing" aria-labelledby="scope-contrast-title">
  <div className="scopePricingLayout">
    <div className="scopePricingIntro">
      <h2 id="scope-contrast-title">No hidden costs.</h2>
      <p>“Included” means the cost is already in your package price. Your written proposal sets out material allowances, taxes and exclusions before you sign.</p>
      <Link href="/packages" className="positionLink">Compare package inclusions</Link>
    </div>
    <dl className="scopeLedger">
      <div>
        <dt>Included in every package</dt>
        <dd>Floor plans, electrical and plumbing layouts, and construction drawings.</dd>
      </div>
      <div>
        <dt>Priced separately</dt>
        <dd>Building approval fees, compound walls and underground sumps.</dd>
      </div>
      <div>
        <dt>If you change the scope</dt>
        <dd>You see the cost and the impact on your schedule in writing. We start the extra work after you approve it. <Link href="/process#change-order">How changes are approved</Link></dd>
      </div>
    </dl>
  </div>
</section>
 <section className="productSection specificationSection" id="specifications"><div className="productSectionHeader reveal"><span className="productEyebrow">Your specification. Your budget.</span><h2>Make room for<br/><span>the right numbers.</span></h2><p>Move the area. Compare the packages.<br/>See what a different specification means for your budget.</p></div><HomeBudget/></section>
 <BuildAssurance/>
 <section className="productSection studioStatement"><div className="studioYears reveal"><span>2019</span><i aria-hidden="true"/><span>2026</span><p>Studio Bind Architects → Bind Builds</p></div><div className="reveal"><span className="productEyebrow">The practice behind the build</span><h2>Architectural thinking.<br/><span>From day one.</span></h2><p>Led by Ar. Parthiban Moorthy, Bind Builds brings the design and site experience of Studio Bind Architects into a coordinated construction service.</p><div className="studioLinks"><Link className="productTextLink" href="/about">Meet the practice →</Link><a className="productTextLink" href={site.studio} target="_blank" rel="noopener noreferrer">Explore the design studio ↗</a></div></div></section>
 <section className="productSection confidenceSection" id="confidence-before-commit"><div className="productSectionHeader reveal"><span className="productEyebrow">Confidence before you commit</span><h2>Proof before<br/><span>promise.</span></h2><p>Know the role, scope and stage behind every example.</p></div><div className="confidenceGrid">
  <article className="confidenceCard reveal"><span className="confidenceNo">01</span><div><h3>One practice. Two chapters.</h3><p>Studio Bind began in 2019. Bind Builds followed in 2026. Design work and construction handovers remain distinct.</p><Link href="/about" className="productTextLink">Understand the practice →</Link></div></article>
  <article className="confidenceCard reveal"><span className="confidenceNo">02</span><div><h3>Evidence, with context.</h3><p>Drawings and site progress carry their actual stage. In-progress work is not a handover.</p><Link href="/project-evidence" className="productTextLink">Review project evidence →</Link></div></article>
  <article className="confidenceCard reveal"><span className="confidenceNo">03</span><div><h3>Scope before construction.</h3><p>Area basis, specifications, exclusions and payment milestones belong in the written proposal.</p><Link href="/packages" className="productTextLink">Compare the written scope →</Link></div></article>
  <article className="confidenceCard reveal"><span className="confidenceNo">04</span><div><h3>Site visits, when they are relevant.</h3><p>Site visits depend on client permission, timing and safety.</p><Link href="/faq" className="productTextLink">Read the confidence FAQs →</Link></div></article>
 </div><div className="confidenceActions reveal"><Link href="/start-a-project" className="productTextLink">Discuss your project →</Link></div></section>
 <section className="productSection productFaq"><div className="productSectionHeader reveal"><span className="productEyebrow">Building in Chennai</span><h2>Good questions.<br/><span>Clear answers.</span></h2></div><div className="faqPreview">{[
 ['What is included in the square-foot rate?','Each package has a specification and exclusion schedule. Review materials, allowances, area measurement, supervision, taxes and external works together before comparing totals.'],
 ['Should I have a floor plan before we talk?','You can begin with your location, plot dimensions, the spaces you need and an approximate budget. We discuss the right next step and the paid design engagement before developing your project.'],
 ['Will the calculator give me a final quote?','It gives you a planning estimate using our published base rates and any allowances you enter. Your site, design, area and agreed scope determine the project-specific proposal.'],
 ['Is Studio Bind’s design experience the same as Bind Builds’ construction track record?','No. Studio Bind Architects began in 2019; Bind Builds launched as the construction chapter in 2026. We separate design, interiors, site coordination, ongoing construction and completed construction so you can assess the role relevant to your home.'],
 ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}<Link href="/faq" className="productTextLink">Explore the Chennai construction FAQs →</Link></div></section>
 <section className="productSection homeGuidesSection"><div className="productSectionHeader"><span className="productEyebrow">Planning construction in Chennai</span><h2>A clearer start.<br/><span>A useful next step.</span></h2><p>Useful guides for the decisions people usually make before a construction proposal.</p></div><div className="homeGuideLinks homeGuideEditorial"><Link href="/construction-company-chennai"><span className="productEyebrow">Compare before you commit</span><h3>Construction company<br/>in Chennai.</h3><p>See what to compare across scope, design, engineering, site supervision, exclusions and project evidence.</p><strong>Compare the right things →</strong></Link><Link href="/construction-cost-chennai"><span className="productEyebrow">2026 / Cost guide</span><h3>Construction cost<br/>in Chennai.</h3><p>See package rates, sample budgets, cost drivers and what to compare between quotations.</p><strong>Understand the numbers →</strong></Link><Link href="/building-plan-approval-chennai"><span className="productEyebrow">Your site / Your permissions</span><h3>Before the build.<br/>Know the approval route.</h3><p>Try a plot-area worksheet, understand authority roles and prepare the records for your first conversation.</p><strong>Explore approvals + plot planning →</strong></Link><Link href="/turnkey-house-construction-chennai"><span className="productEyebrow">One coordinated team</span><h3>Turnkey house<br/>construction in Chennai.</h3><p>Understand how design, engineering, scope and site execution connect through one engagement.</p><strong>Explore the turnkey model →</strong></Link><Link href="/service-areas-chennai"><span className="productEyebrow">Where we work</span><h3>Priority construction<br/>areas + corridors.</h3><p>West Chennai, Anna Nagar, OMR, ECR and selected Coimbatore projects—qualified by the actual site and scope.</p><strong>Explore service areas →</strong></Link><Link href="/demolition-rebuild-house-chennai"><span className="productEyebrow">Existing house / New home</span><h3>Demolition + rebuild<br/>in Chennai.</h3><p>Plan the existing structure, demolition scope, approvals and new construction as one coordinated project.</p><strong>Plan a rebuild →</strong></Link></div>
 <div className="localAuthorityBand">
  <div className="localAuthorityIntro"><span className="productEyebrow">Priority service areas</span><h3>Closer to the site.<br/><span>Clearer from the start.</span></h3><p>Our Chennai base is in Ramapuram, with priority construction enquiries across West Chennai, Anna Nagar / Padi / Koyambedu and the OMR–ECR corridors. Selected Coimbatore projects are considered when the delivery model fits.</p><Link className="productTextLink" href="/service-areas-chennai">See all priority areas →</Link></div>
  <div className="localAuthorityLinks">
   <Link href="/house-construction-west-chennai#locality-guides"><strong>West Chennai</strong><span>Valasaravakkam · Ramapuram · Virugambakkam · Porur · Vadapalani · Saligramam · Gerugambakkam · Mangadu · Kundrathur · Kolapakkam · Maduravoyal · Vanagaram · Kattupakkam · Poonamallee</span><b aria-hidden="true">↗</b></Link>
   <Link href="/house-construction-anna-nagar-chennai"><strong>Anna Nagar + North-West</strong><span>Anna Nagar · Padi · Koyambedu</span><b aria-hidden="true">↗</b></Link>
   <Link href="/house-construction-omr-ecr-chennai"><strong>OMR + ECR</strong><span>Architect-led residential construction across Chennai’s south-east corridors</span><b aria-hidden="true">↗</b></Link>
   <Link href="/house-construction-coimbatore"><strong>Coimbatore</strong><span>Selected residential construction projects with a project-specific supervision model</span><b aria-hidden="true">↗</b></Link>
  </div>
 </div></section>
 <section className="productSection finalInvitation"><span className="productEyebrow">Your home starts here</span><h2>Let’s think it through.<br/><span>Together.</span></h2><p>Bring your ideas. We’ll help you find the next step.</p><div className="productHeroActions"><Link href="/start-a-project" className="cta primary">Plan my home ↗</Link><a href={emailDraftUrl()} className="productTextLink" target="_blank" rel="noopener noreferrer">Email the studio ↗</a></div><small>Chennai · Selected Coimbatore projects · English or Tamil</small></section>
 <BrandEcosystem/>
 </main><Footer/></>;}
