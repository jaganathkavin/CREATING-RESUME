import { siteContent } from "@/data/site-content";
import { ConversionSuite } from "@/components/conversion-suite";
import { FeatureLab } from "@/components/feature-lab";
import { ResumeBuilder } from "@/components/resume-builder";
import { SaasWorkspace } from "@/components/saas-workspace";

type FeatureSectionProps = {
  id?: string;
  eyebrow: string;
  title: string;
  description: string;
  items: string[];
  dark?: boolean;
};

function FeatureSection({
  id,
  eyebrow,
  title,
  description,
  items,
  dark = false
}: FeatureSectionProps) {
  return (
    <section className={dark ? "section section-dark" : "section"} id={id}>
      <div className="container">
        <div className={dark ? "section-head section-head-light" : "section-head"}>
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2>{title}</h2>
          </div>
          <p>{description}</p>
        </div>
        <div className="feature-grid">
          {items.map((item) => (
            <article className={dark ? "feature-card dark-feature-card" : "feature-card"} key={item}>
              <span className="feature-number">AI</span>
              <p>{item}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Storefront() {
  return (
    <>
      <header className="site-header">
        <div className="container nav-wrap">
          <a className="brand" href="#top" aria-label="ResumeAI Pro home">
            <span className="brand-badge">RA</span>
            <span>
              <strong>{siteContent.brandName}</strong>
              <small>{siteContent.tagline}</small>
            </span>
          </a>

          <nav className="nav-links" aria-label="Primary navigation">
            <a href="#builder">Builder</a>
            <a href="#conversions">Conversions</a>
            <a href="#workspace">Workspace</a>
            <a href="#working-features">Tools</a>
            <a href="#ai-builder">AI Builder</a>
            <a href="#ats">ATS</a>
            <a href="#career">Career</a>
            <a href="#all-features">All Features</a>
            <a href="#saas">SaaS</a>
          </nav>

          <div className="nav-actions">
            <a className="button button-soft" href="#stack">
              Tech Stack
            </a>
            <a className="button button-primary" href="#builder">
              Create Resume
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">Ultimate advanced AI resume builder</p>
              <h1>{siteContent.heroTitle}</h1>
              <p className="hero-text">{siteContent.heroText}</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#builder">
                  Create Resume Now
                </a>
                <a className="button button-outline" href="#vision">
                  See Startup Vision
                </a>
              </div>
              <ul className="hero-highlights">
                {siteContent.heroHighlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <aside className="hero-card product-preview" aria-label="AI resume preview">
              <div className="resume-window">
                <div className="window-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="score-ring">96</div>
                <p className="card-label">Live ATS score</p>
                <h2>From rough notes to polished resume bullets.</h2>
                <div className="prompt-card">
                  <span>User typed</span>
                  <p>worked on plc project</p>
                </div>
                <div className="prompt-card prompt-card-strong">
                  <span>AI rewrote</span>
                  <p>
                    Designed and implemented a PLC-based industrial automation system,
                    improving operational efficiency by 25%.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </section>

        <section className="trust-strip">
          <div className="container trust-grid">
            {siteContent.statCards.map((card) => (
              <article key={card.label}>
                <strong>{card.value}</strong>
                <span>{card.label}</span>
              </article>
            ))}
          </div>
        </section>

        <ResumeBuilder />

        <ConversionSuite />

        <SaasWorkspace />

        <FeatureLab />

        <section className="section container" id="platform">
          <div className="section-head">
            <div>
              <p className="eyebrow">Platform pillars</p>
              <h2>One product, three powerful career outcomes.</h2>
            </div>
            <p>
              The website is organized like a serious SaaS product: build the resume,
              optimize it for recruiters, then help the user move toward interviews and jobs.
            </p>
          </div>
          <div className="pillar-grid">
            {siteContent.pillars.map((pillar) => (
              <article className="pillar-card" key={pillar.title}>
                <span>{pillar.title}</span>
                <p>{pillar.text}</p>
              </article>
            ))}
          </div>
        </section>

        <FeatureSection
          id="auth"
          eyebrow="Authentication and users"
          title="Accounts that support individuals, teams, recruiters, and universities."
          description="The user system covers basic login flows first, then grows into cloud sync, version history, sharing, and account types for a real SaaS business."
          items={siteContent.authFeatures}
        />

        <FeatureSection
          id="ai-builder"
          eyebrow="Smart AI resume creation"
          title="The AI builder turns raw student details into professional resume content."
          description="Users can type rough achievements, answer guided questions, upload files, or import projects, and the AI rewrites everything into job-ready language."
          items={siteContent.aiCreationFeatures}
          dark
        />

        <FeatureSection
          id="templates"
          eyebrow="Dynamic templates"
          title="Templates for freshers, engineers, designers, researchers, and global jobs."
          description="The template system should feel flexible like Canva, but still keep serious ATS-friendly resume structure when needed."
          items={siteContent.templateFeatures}
        />

        <FeatureSection
          id="ats"
          eyebrow="ATS optimization engine"
          title="Score, compare, and improve resumes for real job descriptions."
          description="The ATS engine gives a score, detects missing keywords, compares against job posts, and recommends stronger wording for each industry."
          items={siteContent.atsFeatures}
        />

        <section className="section section-alt" id="career">
          <div className="container split-grid">
            <div className="panel-card">
              <p className="eyebrow">Career intelligence</p>
              <h2>Skill recommendations, career paths, and job matching.</h2>
              <ul className="clean-list">
                {siteContent.careerFeatures.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="panel-card accent-card">
              <p className="eyebrow">Interview preparation</p>
              <h2>Practice with an AI interviewer before the real interview.</h2>
              <ul className="clean-list clean-list-light">
                {siteContent.interviewFeatures.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="section container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Writing, languages, and LinkedIn</p>
              <h2>Beyond resumes: improve every career profile touchpoint.</h2>
            </div>
            <p>
              The same AI layer can generate cover letters, LinkedIn profiles, polished
              writing, multilingual resumes, and stronger professional positioning.
            </p>
          </div>
          <div className="dual-grid">
            <div className="feature-column">
              <h3>Writing assistant</h3>
              <ul className="clean-list">
                {siteContent.writingFeatures.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="feature-column">
              <h3>Imports and integrations</h3>
              <ul className="clean-list">
                {siteContent.integrationFeatures.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <FeatureSection
          id="analytics"
          eyebrow="Analytics and collaboration"
          title="Track recruiter behavior and collaborate like a modern document product."
          description="A professional SaaS needs dashboards, feedback loops, resume heatmaps, comments, and learning systems that improve recommendations over time."
          items={siteContent.analyticsFeatures}
          dark
        />

        <section className="section section-alt" id="saas">
          <div className="container roadmap-grid">
            <div className="roadmap-card">
              <p className="eyebrow">Exports and futuristic features</p>
              <h2>Every format, every device, and a few ambitious moonshots.</h2>
              <div className="mini-grid">
                {siteContent.exportFeatures.map((item) => (
                  <article className="mini-card" key={item}>
                    <p>{item}</p>
                  </article>
                ))}
              </div>
            </div>
            <div className="roadmap-card highlight-card">
              <p className="eyebrow">Complete SaaS foundation</p>
              <h2>Admin, payments, security, and mobile readiness.</h2>
              <ol className="step-list">
                {siteContent.adminFeatures.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="section container" id="all-features">
          <div className="section-head">
            <div>
              <p className="eyebrow">Complete feature checklist</p>
              <h2>All 40 advanced resume builder features are included.</h2>
            </div>
            <p>
              This checklist mirrors your full startup-level feature list so the website
              clearly presents every major product capability from authentication to
              blockchain verification and enterprise SaaS dashboards.
            </p>
          </div>
          <div className="checklist-grid">
            {siteContent.completeFeatureList.map((item, index) => (
              <article className="check-card" key={item}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <p>{item}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section container" id="stack">
          <div className="section-head">
            <div>
              <p className="eyebrow">Technologies needed</p>
              <h2>A practical stack for building the real product.</h2>
            </div>
            <p>
              This stack keeps the first launch realistic while leaving room for real-time
              collaboration, payments, AI workflows, cloud hosting, and enterprise portals.
            </p>
          </div>
          <div className="stack-table">
            {siteContent.technologyStack.map((row) => (
              <article key={row.area}>
                <span>{row.area}</span>
                <strong>{row.technology}</strong>
              </article>
            ))}
          </div>
        </section>

        <section className="section section-dark" id="roadmap">
          <div className="container roadmap-grid">
            <div>
              <p className="eyebrow">Recommended launch roadmap</p>
              <h2>Ship the core product first, then scale into the full career platform.</h2>
            </div>
            <ol className="timeline-list">
              {siteContent.roadmap.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section container" id="vision">
          <div className="vision-banner">
            <p className="eyebrow">Startup-level final vision</p>
            <h2>Your website can become a complete AI career operating system.</h2>
            <div className="vision-tags">
              {siteContent.finalVision.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <h2>{siteContent.brandName}</h2>
            <p>
              A polished landing page concept for an AI resume builder that can grow into
              a full resume SaaS, interview preparation platform, and AI career assistant.
            </p>
          </div>
          <div>
            <h3>Core modules</h3>
            <ul>
              <li>AI resume builder</li>
              <li>ATS optimization</li>
              <li>Interview preparation</li>
              <li>Career guidance</li>
            </ul>
          </div>
          <div>
            <h3>Business layers</h3>
            <ul>
              <li>Subscriptions and credits</li>
              <li>Recruiter accounts</li>
              <li>University dashboards</li>
              <li>Enterprise API system</li>
            </ul>
          </div>
        </div>
      </footer>
    </>
  );
}
