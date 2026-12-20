import { useEffect, useState } from "react"
import chef from "../assets/chef-claude-icon.png"
import TryDemoButton from "./TryDemoButton.jsx"
import "./LandingPage.css"

const signupPath = "/signup"

const features = [
  {
    icon: "basket",
    title: "Ingredient-based recipes",
    description: "Discover recipe ideas built around the ingredients already in your kitchen.",
  },
  {
    icon: "sparkles",
    title: "AI-powered intelligence",
    description: "Get thoughtful suggestions from the Groq AI integration, tailored to your list.",
  },
  {
    icon: "steps",
    title: "Step-by-step guidance",
    description: "Follow clear, structured instructions that make cooking feel more approachable.",
  },
  {
    icon: "leaf",
    title: "Less food waste",
    description: "Put what you have to good use and find new possibilities in everyday ingredients.",
  },
]

const steps = [
  {
    number: "01",
    icon: "basket",
    title: "Add your ingredients",
    description: "Enter at least four ingredients currently available in your kitchen.",
    detail: "Tomatoes · eggs · spinach",
  },
  {
    number: "02",
    icon: "sparkles",
    title: "Let AI do the thinking",
    description: "Our AI considers your ingredients and finds a recipe that brings them together.",
    detail: "Finding a delicious match",
  },
  {
    number: "03",
    icon: "book",
    title: "Discover your recipe",
    description: "Get a recipe shaped around your available ingredients and cooking inspiration.",
    detail: "A recipe made for your kitchen",
  },
  {
    number: "04",
    icon: "pan",
    title: "Start cooking",
    description: "Follow practical, step-by-step instructions and bring your dish to life.",
    detail: "Prep · cook · enjoy",
  },
]

function Icon({ name, className = "" }) {
  const sharedProps = {
    "aria-hidden": true,
    className: `landing-icon ${className}`,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: 1.7,
    viewBox: "0 0 24 24",
  }

  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    basket: <><path d="m3 10 2 10h14l2-10H3Z" /><path d="m8 10 4-7 4 7" /><path d="M8 14v2M12 14v2M16 14v2" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5v-12Z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h7M8 10h7" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    leaf: <><path d="M20 4c-8 0-14 3-14 10a6 6 0 0 0 6 6c7 0 10-6 8-16Z" /><path d="M4 21c3-5 7-8 12-11" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    pan: <><path d="M4 12a8 8 0 0 1 16 0H4Z" /><path d="M2 12h20M7 16h10M10 20h4" /><path d="M12 4V2" /></>,
    sparkles: <><path d="m12 3 1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6L12 3Z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" /></>,
  }

  return <svg {...sharedProps}>{paths[name] || paths.sparkles}</svg>
}

function Brand({ light = false }) {
  return (
    <a className={`landing-brand${light ? " landing-brand--light" : ""}`} href="#home" aria-label="AI Chef-Master home">
      <span className="landing-brand-mark"><img src={chef} alt="" /></span>
      <span className="landing-brand-name">AI Chef<span className="landing-brand-dash">-</span>Master</span>
    </a>
  )
}

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.dataset.visible = "true"
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 },
    )

    document.querySelectorAll(".landing-reveal").forEach((element) => {
      element.dataset.visible = "false"
      observer.observe(element)
    })

    return () => observer.disconnect()
  }, [])

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <Brand />
          <button
            type="button"
            className="landing-menu-toggle"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="landing-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon name="menu" />
          </button>
          <nav id="landing-navigation" className={`landing-navigation${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
            <a href="#home" onClick={closeMenu}>Home</a>
            <a href="#how-it-works" onClick={closeMenu}>How It Works</a>
            <a href="#features" onClick={closeMenu}>Features</a>
            <a href="#about" onClick={closeMenu}>About</a>
            <a className="landing-nav-signin" href="/login" onClick={closeMenu}>Sign in</a>
            <TryDemoButton
              buttonClassName="landing-nav-cta"
              wrapperClassName="landing-demo-nav"
              label="Try demo"
            />
          </nav>
        </div>
      </header>

      <main>
        <section className="landing-hero landing-shell" id="home">
          <div className="landing-hero-copy">
            <p className="landing-eyebrow"><span /> Your personal AI cooking assistant</p>
            <h1>Your ingredients.<br />Your kitchen.<br /><em>Endless possibilities.</em></h1>
            <p className="landing-hero-description">
              Turn the ingredients already sitting in your kitchen into something extraordinary.
              Let AI Chef-Master discover delicious recipes and guide you through every step.
            </p>
            <div className="landing-hero-actions">
              <a className="landing-button landing-button--primary" href={signupPath}>
                Create an account <Icon name="arrow" />
              </a>
              <a className="landing-text-link" href="#how-it-works">
                Discover how it works <Icon name="chevron" />
              </a>
            </div>
            <p className="landing-supporting-note"><Icon name="basket" /> Have at least 4 ingredients? Let’s create something delicious.</p>
          </div>
          <div className="landing-hero-visual">
            <div className="landing-hero-image-wrap">
              <img
                className="landing-hero-image"
                src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=85"
                alt="Fresh, colorful ingredients arranged for a home-cooked meal"
                fetchPriority="high"
              />
              <div className="landing-photo-caption"><span>Good food starts at home</span><span>01 / 04</span></div>
            </div>
            <div className="landing-hero-note">
              <span className="landing-note-icon"><Icon name="sparkles" /></span>
              <span><strong>Made for your kitchen</strong><small>Inspired by what you already have</small></span>
            </div>
            <span className="landing-hero-stamp" aria-hidden="true">Cook<br />with care</span>
          </div>
        </section>

        <section className="landing-values" aria-label="What makes AI Chef-Master useful">
          <div className="landing-values-inner landing-shell">
            <div><Icon name="basket" /><span>Cook with what you have</span></div>
            <span className="landing-value-divider" aria-hidden="true" />
            <div><Icon name="sparkles" /><span>AI-powered recipe ideas</span></div>
            <span className="landing-value-divider" aria-hidden="true" />
            <div><Icon name="book" /><span>Simple step-by-step guidance</span></div>
          </div>
        </section>

        <section className="landing-process landing-section landing-shell" id="how-it-works">
          <div className="landing-section-heading landing-reveal">
            <p className="landing-eyebrow"><span /> A little inspiration goes a long way</p>
            <h2>From ingredients<br className="landing-desktop-break" /> to <em>inspiration.</em></h2>
            <p>Creating something delicious has never been this simple.</p>
          </div>
          <div className="landing-steps">
            {steps.map((step, index) => (
              <article className="landing-step landing-reveal" key={step.number} style={{ "--reveal-delay": `${index * 80}ms` }}>
                <div className="landing-step-top"><span>{step.number}</span><Icon name={step.icon} /></div>
                <div className="landing-step-illustration" aria-hidden="true">
                  {index === 0 && <><span className="landing-ingredient-dot dot-tomato" /><span className="landing-ingredient-dot dot-leaf" /><span className="landing-ingredient-dot dot-lemon" /><Icon name="basket" /></>}
                  {index === 1 && <><span className="landing-orbit orbit-one" /><span className="landing-orbit orbit-two" /><Icon name="sparkles" /></>}
                  {index === 2 && <><span className="landing-recipe-lines" /><Icon name="book" /></>}
                  {index === 3 && <><span className="landing-steam" /><Icon name="pan" /></>}
                </div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
                <span className="landing-step-detail">{step.detail}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-features landing-section" id="features">
          <div className="landing-shell">
            <div className="landing-feature-heading landing-reveal">
              <div>
                <p className="landing-eyebrow"><span /> Thoughtful cooking, made easier</p>
                <h2>Everything you need<br />to cook <em>smarter.</em></h2>
              </div>
              <p>Less second-guessing, more good things on the table. Your everyday ingredients are a great place to start.</p>
            </div>
            <div className="landing-feature-grid">
              {features.map((feature, index) => (
                <article className="landing-feature-card landing-reveal" key={feature.title} style={{ "--reveal-delay": `${index * 70}ms` }}>
                  <span className="landing-feature-icon"><Icon name={feature.icon} /></span>
                  <span className="landing-feature-index">0{index + 1}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-showcase landing-section landing-shell">
          <div className="landing-showcase-image landing-reveal">
            <img
              src="https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=1200&q=85"
              alt="A freshly prepared, colorful meal ready to serve"
              loading="lazy"
            />
            <span className="landing-image-label">A taste of what’s possible</span>
          </div>
          <div className="landing-showcase-copy landing-reveal">
            <p className="landing-eyebrow"><span /> A little preview</p>
            <h2>Something delicious<br />starts <em>here.</em></h2>
            <p className="landing-showcase-intro">Your everyday ingredients could become your next favourite meal.</p>
            <article className="landing-recipe-card">
              <div className="landing-recipe-card-top"><span>ILLUSTRATIVE RECIPE</span><Icon name="sparkles" /></div>
              <h3>Garden tomato &amp; greens skillet</h3>
              <p>A cozy, colorful idea for making simple produce the star of your table.</p>
              <div className="landing-ingredient-tags"><span>Tomatoes</span><span>Spinach</span><span>Eggs</span><span>Herbs</span></div>
              <ol>
                <li><span>01</span> Warm a little oil in a skillet.</li>
                <li><span>02</span> Soften tomatoes with your favourite herbs.</li>
                <li><span>03</span> Fold in greens and finish with eggs.</li>
              </ol>
              <p className="landing-recipe-disclaimer">A static example — your recipe is generated from your own ingredients.</p>
            </article>
          </div>
        </section>

        <section className="landing-cta" id="about">
          <div className="landing-cta-pattern" aria-hidden="true" />
          <div className="landing-cta-inner landing-shell landing-reveal">
            <div>
              <p className="landing-eyebrow landing-eyebrow--light"><span /> Find your next favourite</p>
              <h2>Your kitchen has more<br />possibilities than <em>you think.</em></h2>
              <p>Stop wondering what to cook. Bring your ingredients, discover new possibilities, and let AI Chef-Master inspire your next meal.</p>
              <a className="landing-button landing-button--light" href={signupPath}>Get started <Icon name="arrow" /></a>
            </div>
            <div className="landing-cta-art" aria-hidden="true">
              <img src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=85" alt="" loading="lazy" />
              <span><Icon name="leaf" /> Made with what you have</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-inner landing-shell">
          <div className="landing-footer-brand">
            <Brand light />
            <p>Making everyday cooking easier, smarter, and more creative with AI.</p>
          </div>
          <nav className="landing-footer-nav" aria-label="Footer navigation">
            <a href="#home">Home</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#features">Features</a>
            <a href="/login">Sign in</a>
          </nav>
          <div className="landing-footer-meta">
            {/* <span><Icon name="sparkles" /> Powered by AI</span> */}
            <small>© 2026 AI Chef-Master. All rights reserved.</small>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
