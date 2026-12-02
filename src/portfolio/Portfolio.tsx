import { useState, type ReactNode } from 'react'
import { changeSession } from '../components/session'
import { AreaModel } from './AreaModel'
import { InquiryWalkthrough } from './InquiryWalkthrough'
import { examplePath, inquiryDemoPath, publishedExamples, resolvePortfolioPage } from './catalog'
import type { PortfolioExample } from './catalog'
import './portfolio.css'

function Cover({ example }: { example: PortfolioExample }) {
  if (example.cover.kind === 'image') return <img className="portfolio-cover portfolio-cover--image" src={example.cover.src} alt={example.cover.alt} />

  return <div className="portfolio-cover portfolio-cover--inquiry">
    <div className="portfolio-cover-paper">
      <span className="portfolio-cover-subject">Grade 5 · Decimal Multiplication</span>
      <div className="portfolio-cover-figure">
        <div className="portfolio-cover-math" aria-hidden="true"><span>0.3 × 0.4</span><strong>0.12</strong><small>12 Hundredths</small></div>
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

function SignOut({ onSuccess }: { onSuccess: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  return <div className="portfolio-account">
    <button type="button" className="portfolio-button portfolio-button--secondary" disabled={busy} onClick={async () => {
      setBusy(true)
      setError(false)
      try {
        const response = await changeSession('DELETE', {})
        if (!response.ok) throw new Error('Sign-out failed.')
        onSuccess()
      } catch {
        setError(true)
      } finally {
        setBusy(false)
      }
    }}>{busy ? 'Signing Out…' : 'Sign Out'}</button>
    {error && <span role="alert">Could not sign out. Please try again.</span>}
  </div>
}

function PortfolioFrame({ page, children, onSignOut }: { page: 'home' | 'index' | 'example' | 'missing'; children: ReactNode; onSignOut?: () => void }) {
  return <>
    <a className="portfolio-skip" href="#portfolio-main">Skip to Content</a>
    <header className="portfolio-header">
      <div className="portfolio-wrap portfolio-header-inner">
        <a className="portfolio-brand" href="/">
          <span className="portfolio-brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
          Instructional Practice<span className="portfolio-brand-divider" aria-hidden="true">/</span><span className="portfolio-brand-work">Portfolio</span>
        </a>
        <nav aria-label="Portfolio Navigation">
          <a href="/" aria-current={page === 'home' ? 'page' : undefined}>Home</a>
          <a href="/work/" aria-current={page === 'index' ? 'page' : undefined}>All Work</a>
          {onSignOut ? <SignOut onSuccess={onSignOut} /> : null}
        </nav>
      </div>
    </header>
    <main id="portfolio-main" tabIndex={-1}>{children}</main>
    <footer className="portfolio-footer">
      <div className="portfolio-wrap"><span>Instructional Practice Portfolio</span><a href="/work/">Browse All Work</a></div>
    </footer>
  </>
}

function ExampleDetail({ example }: { example: PortfolioExample }) {
  return <>
    <div className="portfolio-band">
      <header className="portfolio-wrap portfolio-hero portfolio-hero--example">
        <div>
          <a className="portfolio-back" href="/work/">← All Work</a>
          <p className="portfolio-label">{example.name} · {example.status}</p>
          <h1>{example.title}</h1>
          <p className="portfolio-lead">{example.summary}</p>
          <div className="portfolio-actions">
            <a className="portfolio-button portfolio-button--primary" href="#walkthrough">{example.artifact.kind === 'inquiry-walkthrough' ? 'Walk Through the Example' : 'View the Illustration'}</a>
            {example.liveDemo ? <a className="portfolio-button portfolio-button--secondary" href={example.liveDemo}>Open the Live Workspace <span aria-hidden="true">↗</span></a> : null}
          </div>
        </div>
        <Cover example={example} />
      </header>
    </div>
    <div className="portfolio-wrap portfolio-detail">
      <section className="portfolio-context" aria-labelledby="portfolio-question">
        <div><h2 id="portfolio-question">The Instructional Question</h2><p>{example.instructionalQuestion}</p></div>
        <dl><dt>Audience</dt><dd>{example.audience.join(', ')}</dd><dt>Contribution</dt><dd>{example.contribution}</dd></dl>
      </section>
      <section id="walkthrough" className="portfolio-walkthrough" aria-labelledby="walkthrough-title">
        {example.artifact.kind === 'inquiry-walkthrough' ? <>
          <h2 id="walkthrough-title">Walk Through the Example</h2>
          <p className="portfolio-section-intro">Explore three decisions using fictional data and built-in guidance.</p>
          <InquiryWalkthrough />
        </> : <>
          <h2 id="walkthrough-title">Illustration</h2>
          <figure className="portfolio-artifact"><img src={example.artifact.src} alt={example.artifact.alt} /><figcaption>{example.artifact.caption}</figcaption></figure>
        </>}
      </section>
      {example.discussionPrompts?.length ? <section className="portfolio-discussion" aria-labelledby="portfolio-discussion-title">
        <h2 id="portfolio-discussion-title">Discuss With Your Team</h2>
        <ul>{example.discussionPrompts.map(({ role, question }) => <li key={role}><h3>{role}</h3><p>{question}</p></li>)}</ul>
      </section> : null}
      <section className="portfolio-sources" aria-labelledby="portfolio-sources-title">
        <h2 id="portfolio-sources-title">Sources and Limits</h2>
        <p>{example.limits}</p>
        <ul>{example.sources.map(source => <li key={source.href}><a href={source.href}>{source.title}</a></li>)}</ul>
      </section>
    </div>
  </>
}

export function Portfolio({ pathname, examples = publishedExamples, onSignOut }: { pathname: string; examples?: readonly PortfolioExample[]; onSignOut?: () => void }) {
  const route = resolvePortfolioPage(pathname, examples)

  if (route.page === 'example') return <PortfolioFrame page="example" onSignOut={onSignOut}><ExampleDetail example={route.example} /></PortfolioFrame>
  if (route.page === 'missing') return <PortfolioFrame page="missing" onSignOut={onSignOut}><div className="portfolio-wrap portfolio-index"><h1>Example Unavailable</h1><a href="/work/">Browse All Work</a></div></PortfolioFrame>
  if (route.page === 'index') return <PortfolioFrame page="index" onSignOut={onSignOut}>
    <div className="portfolio-band"><header className="portfolio-wrap portfolio-index"><h1>All Work</h1><p className="portfolio-lead">Browse examples by the instructional questions they explore.</p></header></div>
    <div className="portfolio-wrap"><Gallery examples={examples} title="Published Examples" /></div>
  </PortfolioFrame>

  const featured = examples[0]
  return <PortfolioFrame page="home" onSignOut={onSignOut}>
    <div className="portfolio-band">
      <div className="portfolio-wrap portfolio-hero">
        <div className="portfolio-hero-copy">
          <h1>Projects</h1>
          <p className="portfolio-lead">Examples for exploring decisions about teaching, coaching, and professional learning.</p>
          <div className="portfolio-actions">
            <a className="portfolio-button portfolio-button--primary" href="/work/">Browse All Work <span aria-hidden="true">→</span></a>
            {examples.some(example => example.liveDemo === inquiryDemoPath) ? <a className="portfolio-button portfolio-button--secondary" href={inquiryDemoPath}>Open Inquiry Workspace <span aria-hidden="true">↗</span></a> : null}
          </div>
        </div>
        {featured ? <figure className="portfolio-feature">
          <Cover example={featured} />
          <figcaption><strong>{featured.name}</strong><a href={examplePath(featured.slug)}>Explore the Example <span aria-hidden="true">→</span></a></figcaption>
        </figure> : null}
      </div>
    </div>
    <div className="portfolio-wrap"><Gallery examples={examples} title="Selected Examples" showCovers={false} /></div>
  </PortfolioFrame>
}
