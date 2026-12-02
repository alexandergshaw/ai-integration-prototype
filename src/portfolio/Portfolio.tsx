import type { ReactNode } from 'react'
import { AreaModel } from './AreaModel'
import { InquiryWalkthrough } from './InquiryWalkthrough'
import { examplePath, inquiryDemoPath, publishedExamples, resolvePortfolioPage } from './catalog'
import type { PortfolioExample } from './catalog'
import './portfolio.css'

function Cover({ example }: { example: PortfolioExample }) {
  if (example.cover.kind === 'image') return <img className="portfolio-cover portfolio-cover--image" src={example.cover.src} alt={example.cover.alt} />

  return <div className="portfolio-cover portfolio-cover--inquiry">
    <div className="portfolio-cover-paper">
      <span className="portfolio-cover-subject">Grade 5 · Decimal multiplication</span>
      <div className="portfolio-cover-figure">
        <div className="portfolio-cover-math" aria-hidden="true"><span>0.3 × 0.4</span><strong>0.12</strong><small>12 hundredths</small></div>
        <AreaModel />
      </div>
    </div>
  </div>
}

function WorkCard({ example, showCover }: { example: PortfolioExample; showCover: boolean }) {
  return <article className={showCover ? 'portfolio-work-card' : 'portfolio-work-card portfolio-work-card--text'}>
    {showCover ? <Cover example={example} /> : null}
    <div className="portfolio-card-copy">
      <p className="portfolio-label">{example.name}</p>
      <h3><a href={examplePath(example.slug)}>{example.title}</a></h3>
      <p>{example.summary}</p>
      <p className="portfolio-card-audience">{example.audience.join(' · ')}</p>
    </div>
  </article>
}

function Gallery({ examples, title, showCovers = true }: { examples: readonly PortfolioExample[]; title: string; showCovers?: boolean }) {
  return <section className="portfolio-gallery" aria-labelledby="portfolio-gallery-title">
    <h2 id="portfolio-gallery-title">{title}</h2>
    <div className="portfolio-gallery-grid">{examples.map(example => <WorkCard key={example.slug} example={example} showCover={showCovers} />)}</div>
  </section>
}

function PortfolioFrame({ page, children }: { page: 'home' | 'index' | 'example' | 'missing'; children: ReactNode }) {
  return <>
    <a className="portfolio-skip" href="#portfolio-main">Skip to content</a>
    <header className="portfolio-header">
      <div className="portfolio-wrap portfolio-header-inner">
        <a className="portfolio-brand" href="/">
          <span className="portfolio-brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
          Instructional practice<span className="portfolio-brand-divider" aria-hidden="true">/</span><span className="portfolio-brand-work">Portfolio</span>
        </a>
        <nav aria-label="Portfolio navigation">
          <a href="/" aria-current={page === 'home' ? 'page' : undefined}>Home</a>
          <a href="/work/" aria-current={page === 'index' ? 'page' : undefined}>All work</a>
        </nav>
      </div>
    </header>
    <main id="portfolio-main" tabIndex={-1}>{children}</main>
    <footer className="portfolio-footer">
      <div className="portfolio-wrap"><span>Instructional practice portfolio</span><a href="/work/">Browse all work</a></div>
    </footer>
  </>
}

function ExampleDetail({ example }: { example: PortfolioExample }) {
  return <>
    <div className="portfolio-band">
      <header className="portfolio-wrap portfolio-hero portfolio-hero--example">
        <div>
          <a className="portfolio-back" href="/work/">← All work</a>
          <p className="portfolio-label">{example.name} · {example.status}</p>
          <h1>{example.title}</h1>
          <p className="portfolio-lead">{example.summary}</p>
          <div className="portfolio-actions">
            <a className="portfolio-button portfolio-button--primary" href="#walkthrough">{example.artifact.kind === 'inquiry-walkthrough' ? 'Walk through the example' : 'View the illustration'}</a>
            {example.liveDemo ? <a className="portfolio-button portfolio-button--secondary" href={example.liveDemo}>Open the live workspace <span aria-hidden="true">↗</span></a> : null}
          </div>
        </div>
        <Cover example={example} />
      </header>
    </div>
    <div className="portfolio-wrap portfolio-detail">
      <section className="portfolio-context" aria-labelledby="portfolio-question">
        <div><h2 id="portfolio-question">The instructional question</h2><p>{example.instructionalQuestion}</p></div>
        <dl><dt>Audience</dt><dd>{example.audience.join(', ')}</dd><dt>Contribution</dt><dd>{example.contribution}</dd></dl>
      </section>
      <section id="walkthrough" className="portfolio-walkthrough" aria-labelledby="walkthrough-title">
        {example.artifact.kind === 'inquiry-walkthrough' ? <>
          <h2 id="walkthrough-title">Walk through the example</h2>
          <p className="portfolio-section-intro">Explore three decisions using fictional data and built-in guidance.</p>
          <InquiryWalkthrough />
        </> : <>
          <h2 id="walkthrough-title">Illustration</h2>
          <figure className="portfolio-artifact"><img src={example.artifact.src} alt={example.artifact.alt} /><figcaption>{example.artifact.caption}</figcaption></figure>
        </>}
      </section>
      {example.discussionPrompts?.length ? <section className="portfolio-discussion" aria-labelledby="portfolio-discussion-title">
        <h2 id="portfolio-discussion-title">Discuss with your team</h2>
        <ul>{example.discussionPrompts.map(({ role, question }) => <li key={role}><h3>{role}</h3><p>{question}</p></li>)}</ul>
      </section> : null}
      <section className="portfolio-sources" aria-labelledby="portfolio-sources-title">
        <h2 id="portfolio-sources-title">Sources and limits</h2>
        <p>{example.limits}</p>
        <ul>{example.sources.map(source => <li key={source.href}><a href={source.href}>{source.title}</a></li>)}</ul>
      </section>
    </div>
  </>
}

export function Portfolio({ pathname, examples = publishedExamples }: { pathname: string; examples?: readonly PortfolioExample[] }) {
  const route = resolvePortfolioPage(pathname, examples)

  if (route.page === 'example') return <PortfolioFrame page="example"><ExampleDetail example={route.example} /></PortfolioFrame>
  if (route.page === 'missing') return <PortfolioFrame page="missing"><div className="portfolio-wrap portfolio-index"><h1>Example unavailable</h1><a href="/work/">Browse all work</a></div></PortfolioFrame>
  if (route.page === 'index') return <PortfolioFrame page="index">
    <div className="portfolio-band"><header className="portfolio-wrap portfolio-index"><h1>All work</h1><p className="portfolio-lead">Browse examples by the instructional questions they explore.</p></header></div>
    <div className="portfolio-wrap"><Gallery examples={examples} title="Published examples" /></div>
  </PortfolioFrame>

  const featured = examples[0]
  return <PortfolioFrame page="home">
    <div className="portfolio-band">
      <div className="portfolio-wrap portfolio-hero">
        <div className="portfolio-hero-copy">
          <h1>Selected work for instructional practice</h1>
          <p className="portfolio-lead">Examples for exploring decisions about teaching, coaching, and professional learning.</p>
          <div className="portfolio-actions">
            <a className="portfolio-button portfolio-button--primary" href="/work/">Browse all work <span aria-hidden="true">→</span></a>
            {examples.some(example => example.liveDemo === inquiryDemoPath) ? <a className="portfolio-button portfolio-button--secondary" href={inquiryDemoPath}>Open Inquiry workspace <span aria-hidden="true">↗</span></a> : null}
          </div>
        </div>
        {featured ? <figure className="portfolio-feature">
          <Cover example={featured} />
          <figcaption><strong>{featured.name}</strong><a href={examplePath(featured.slug)}>Explore the example <span aria-hidden="true">→</span></a></figcaption>
        </figure> : null}
      </div>
    </div>
    <div className="portfolio-wrap"><Gallery examples={examples} title="Selected examples" showCovers={false} /></div>
  </PortfolioFrame>
}
