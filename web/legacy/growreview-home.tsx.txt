"use client";

import Link from "next/link";
import { useState } from "react";

const features = [
  { icon: "✦", title: "AI review replies", text: "Respond to customer feedback in your brand voice, with less manual work." },
  { icon: "↗", title: "Google Business Profile", text: "Keep your local presence active with a clearer view of reviews and updates." },
  { icon: "◎", title: "Lead management", text: "Bring enquiries into one simple workspace and follow up consistently." },
  { icon: "▤", title: "Google Posts", text: "Plan useful updates and offers to keep customers in the loop." },
];

const plans = [
  { name: "Starter", price: "₹1,999", note: "For getting organised", features: ["Review management", "AI reply assistance", "Business overview"] },
  { name: "Grow", price: "₹4,999", note: "For growing teams", features: ["Everything in Starter", "Lead management", "Google post planning"], popular: true },
  { name: "Maximizer", price: "₹9,999", note: "For multi-location growth", features: ["Everything in Grow", "Team workflows", "Advanced reporting"] },
];

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <main className="gr-home">
      <header className="gr-nav-wrap">
        <nav className="gr-nav" aria-label="Main navigation">
          <Link href="/" className="gr-brand" aria-label="GrowReview home">
            <span className="gr-brand-mark"><i /><i /><i /><i /></span>
            <span>Grow<span className="gr-brand-light">Review</span></span>
          </Link>
          <button className="gr-menu-toggle" aria-expanded={menuOpen} aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? "✕" : "☰"}</button>
          <div className={`gr-nav-links ${menuOpen ? "is-open" : ""}`}>
            <Link href="/features" onClick={() => setMenuOpen(false)}>Features</Link>
            <Link href="/how-it-works" onClick={() => setMenuOpen(false)}>How it works</Link>
            <Link href="/pricing" onClick={() => setMenuOpen(false)}>Pricing</Link>
            <Link href="/faq" onClick={() => setMenuOpen(false)}>FAQ</Link>
            <Link className="gr-nav-login" href="/login">Log in</Link>
            <Link className="gr-button gr-button-small" href="/contact">Get started <span>↗</span></Link>
          </div>
        </nav>
      </header>

      <section className="gr-hero">
        <div className="gr-hero-glow gr-glow-blue" /><div className="gr-hero-glow gr-glow-red" />
        <div className="gr-hero-inner">
          <div className="gr-hero-copy">
            <div className="gr-eyebrow"><span className="gr-live-dot" /> YOUR LOCAL GROWTH WORKSPACE</div>
            <h1>Great reviews.<br /><span className="gr-gradient-text">Stronger growth.</span></h1>
            <p className="gr-hero-desc">Manage reviews, respond with AI, organise leads and keep your Google Business Profile moving — all from one clear workspace.</p>
            <div className="gr-hero-actions"><Link className="gr-button" href="/contact">Start growing <span>↗</span></Link><Link className="gr-button-quiet" href="/how-it-works"><span className="gr-play">▶</span> See how it works</Link></div>
            <div className="gr-proof"><div className="gr-avatar-stack"><span>R</span><span>M</span><span>A</span><span>+</span></div><div><div className="gr-stars" aria-label="Five stars">★★★★★</div><small>Made for local business teams</small></div><div className="gr-proof-divider" /><div className="gr-google-g" aria-label="Google">G</div><small>Google-focused workflow</small></div>
          </div>
          <div className="gr-hero-visual" aria-label="GrowReview dashboard preview">
            <div className="gr-orbit gr-orbit-one" /><div className="gr-orbit gr-orbit-two" />
            <div className="gr-float-tag gr-tag-google"><span className="gr-google-g">G</span><span><b>Google reviews</b><small>All in one place</small></span><span className="gr-tag-check">✓</span></div>
            <div className="gr-dashboard-card">
              <div className="gr-dash-top"><div className="gr-dash-brand"><span className="gr-mini-mark">✦</span><b>Overview</b></div><span className="gr-dash-period">Last 30 days⌄</span></div>
              <div className="gr-dash-welcome"><div><small>GOOD MORNING 👋</small><h3>Your business at a glance</h3></div><div className="gr-dash-spark">✧</div></div>
              <div className="gr-stat-grid">
                <div className="gr-stat"><span className="gr-stat-icon gr-blue-bg">★</span><small>Reviews managed</small><strong>1,284</strong><em>↗ 18.6%</em><div className="gr-sparkline gr-line-blue"><i/><i/><i/><i/><i/><i/><i/><i/></div></div>
                <div className="gr-stat"><span className="gr-stat-icon gr-green-bg">✓</span><small>Reply rate</small><strong>96.8%</strong><em>↗ 12.4%</em><div className="gr-sparkline gr-line-green"><i/><i/><i/><i/><i/><i/><i/><i/></div></div>
                <div className="gr-stat"><span className="gr-stat-icon gr-yellow-bg">↗</span><small>New enquiries</small><strong>248</strong><em>↗ 9.2%</em><div className="gr-sparkline gr-line-yellow"><i/><i/><i/><i/><i/><i/><i/><i/></div></div>
                <div className="gr-stat"><span className="gr-stat-icon gr-red-bg">✦</span><small>AI replies drafted</small><strong>372</strong><em className="gr-neutral">Ready to review</em><div className="gr-sparkline gr-line-red"><i/><i/><i/><i/><i/><i/><i/><i/></div></div>
              </div>
              <div className="gr-dash-bottom"><div><b>Recent reviews</b><small>Latest customer feedback</small></div><Link className="gr-view-all" href="/dashboard">View all ↗</Link></div>
              <div className="gr-review-row"><div className="gr-review-avatar">S</div><div className="gr-review-content"><b>Sarah M. <span className="gr-stars">★★★★★</span></b><small>“Really helpful team and a great experience!”</small></div><span className="gr-ai-pill">✦ AI reply</span></div>
              <div className="gr-review-row"><div className="gr-review-avatar gr-avatar-lilac">K</div><div className="gr-review-content"><b>Karan P. <span className="gr-stars">★★★★★</span></b><small>“Quick service. Would definitely recommend.”</small></div><span className="gr-replied-pill">✓ Replied</span></div>
            </div>
            <div className="gr-float-card gr-float-ai"><span className="gr-ai-icon">✦</span><span><b>AI reply ready</b><small>On-brand and thoughtful</small></span><span className="gr-check-circle">✓</span></div>
            <div className="gr-float-card gr-float-growth"><span className="gr-growth-icon">↗</span><span><small>Business momentum</small><b>Moving in the right direction</b></span><div className="gr-mini-bars"><i/><i/><i/><i/><i/><i/></div></div>
          </div>
        </div>
        <div className="gr-hero-bottom"><span>LESS MANUAL WORK</span><i /><span>MORE CONSISTENT FOLLOW-UP</span><i /><span>ONE CLEAR VIEW OF GROWTH</span></div>
      </section>

      <section className="gr-trust-strip"><p>THE TOOLS YOUR LOCAL BUSINESS NEEDS, WORKING TOGETHER</p><div className="gr-trust-items"><span><b className="gr-google-g">G</b> Google Business Profile</span><span><b className="gr-trust-icon gr-t-blue">✦</b> AI review replies</span><span><b className="gr-trust-icon gr-t-green">↗</b> Lead tracking</span><span><b className="gr-trust-icon gr-t-yellow">▤</b> Business updates</span></div></section>

      <section className="gr-section gr-features" id="features"><div className="gr-section-heading"><div className="gr-eyebrow">LESS CHAOS. MORE CLARITY.</div><h2>Your everyday growth tools,<br /><span className="gr-gradient-text">finally in one place.</span></h2><p>Spend less time switching between tasks and more time looking after your customers.</p></div><div className="gr-feature-grid">{features.map((f, i) => <article className={`gr-feature-card gr-feature-${i + 1}`} key={f.title}><div className="gr-feature-icon">{f.icon}</div><h3>{f.title}</h3><p>{f.text}</p><Link href="/features">Explore feature <span>↗</span></Link><div className="gr-feature-art" aria-hidden="true">{i === 0 ? <div className="gr-art-review"><div className="gr-art-stars">★★★★★</div><b>Thanks for your feedback!</b><span>AI-assisted response</span><i>✦</i></div> : i === 1 ? <div className="gr-art-profile"><span className="gr-google-g">G</span><div><b>Your business</b><small>Profile overview</small></div><span className="gr-art-check">✓</span></div> : i === 2 ? <div className="gr-art-leads"><span>New enquiry</span><b>Priya Sharma</b><small>Interested in your service</small><div><i/> Follow-up scheduled</div></div> : <div className="gr-art-post"><div className="gr-post-pic">✦</div><div><b>Share what's new</b><small>Offer · Update · News</small></div><span>＋</span></div>}</div></article>)}</div></section>

      <section className="gr-work-section" id="how-it-works"><div className="gr-work-inner"><div className="gr-work-visual"><div className="gr-work-blob"/><div className="gr-work-window"><div className="gr-window-bar"><span/><span/><span/><small>growreview / workspace</small></div><div className="gr-work-window-body"><aside><i>✦</i><span>Overview</span><span>Reviews</span><span>Leads</span><span>Posts</span></aside><div className="gr-work-main"><small>YOUR WORKSPACE</small><h3>Good work, made simpler.</h3><div className="gr-work-progress"><span><b>Review reply workflow</b><small>Review → AI draft → Approve</small></span><strong>3 steps</strong><div><i/></div></div><div className="gr-work-mini-grid"><span>Reviews <b>✓ Organised</b></span><span>Leads <b>✓ Followed up</b></span><span>Updates <b>✓ Planned</b></span></div></div></div></div><div className="gr-work-float"><span>✦</span><div><b>One simple workflow</b><small>From feedback to follow-up</small></div></div></div><div className="gr-work-copy"><div className="gr-eyebrow">EASY TO GET STARTED</div><h2>From scattered tasks<br />to <span className="gr-gradient-text">a clearer routine.</span></h2><p>GrowReview helps bring the moving parts of local business growth into one easy-to-follow flow.</p><ol className="gr-steps"><li><span>01</span><div><b>Connect your workflow</b><p>Set up your business workspace and choose what you want to manage.</p></div></li><li><span>02</span><div><b>Review, reply and organise</b><p>Use AI assistance and simple tools to stay on top of customer feedback and enquiries.</p></div></li><li><span>03</span><div><b>Keep showing up consistently</b><p>Build a repeatable routine for reviews, updates and follow-ups.</p></div></li></ol><Link className="gr-button" href="/dashboard">Explore your workspace <span>↗</span></Link></div></div></section>

      <section className="gr-section gr-pricing" id="pricing"><div className="gr-section-heading"><div className="gr-eyebrow">SIMPLE, TRANSPARENT PLANS</div><h2>Pick your pace.<br /><span className="gr-gradient-text">Make room to grow.</span></h2><p>Choose a starting point that fits your team. You can refine your workflow as your business grows.</p></div><div className="gr-price-grid">{plans.map((p) => <article key={p.name} className={`gr-price-card ${p.popular ? "gr-price-popular" : ""}`}>{p.popular && <div className="gr-popular-label">✦ MOST POPULAR</div>}<div className="gr-plan-name">{p.name}</div><p>{p.note}</p><div className="gr-price">{p.price}<span>/month</span></div><Link className={p.popular ? "gr-button" : "gr-price-link"} href="/contact">Choose {p.name} <span>↗</span></Link><div className="gr-price-divider"/><small className="gr-includes">INCLUDES</small>{p.features.map(f => <div className="gr-price-feature" key={f}><span>✓</span>{f}</div>)}</article>)}</div><p className="gr-price-note">Plan details can be finalised before launch. Google ranking and business outcomes are not guaranteed.</p></section>

      <section className="gr-cta-section" id="get-started"><div className="gr-cta-glow"/><div className="gr-cta-content"><div className="gr-eyebrow"><span className="gr-live-dot"/> READY FOR A CLEARER WORKFLOW?</div><h2>Make every customer<br />touchpoint <span className="gr-gradient-text">count.</span></h2><p>Bring reviews, replies and enquiries into a calmer, more consistent routine.</p><div className="gr-hero-actions"><Link className="gr-button" href="/contact">Talk to our team <span>↗</span></Link><Link className="gr-button-quiet" href="/features">Explore features <span>→</span></Link></div></div><div className="gr-cta-art"><div className="gr-cta-ring gr-ring-1"/><div className="gr-cta-ring gr-ring-2"/><div className="gr-cta-core"><span className="gr-brand-mark"><i/><i/><i/><i/></span></div><span className="gr-cta-chip gr-chip-1">✦ Reviews</span><span className="gr-cta-chip gr-chip-2">↗ Leads</span><span className="gr-cta-chip gr-chip-3">✓ Replies</span></div></section>

      <section className="gr-faq-section" id="faq"><div><div className="gr-eyebrow">A FEW QUICK ANSWERS</div><h2>Good to know.</h2><p>Need more details? Our team can help you understand which workflow fits your business.</p></div><div className="gr-faq-list"><details><summary>What is GrowReview? <span>＋</span></summary><p>GrowReview is a workspace concept for managing customer reviews, AI-assisted replies, business updates and enquiries in one place.</p></details><details><summary>Does AI reply to reviews automatically? <span>＋</span></summary><p>AI can help prepare suggested replies. Publishing permissions and any fully automated actions depend on the final integration and settings.</p></details><details><summary>Will GrowReview guarantee higher Google rankings? <span>＋</span></summary><p>No tool can guarantee a particular Google ranking. GrowReview is designed to help you manage your local presence more consistently.</p></details></div></section>

      <footer className="gr-footer"><div className="gr-footer-top"><Link href="/" className="gr-brand"><span className="gr-brand-mark"><i/><i/><i/><i/></span><span>Grow<span className="gr-brand-light">Review</span></span></Link><p>A clearer way to manage local business growth.</p><div className="gr-footer-links"><Link href="/features">Features</Link><Link href="/how-it-works">How it works</Link><Link href="/pricing">Pricing</Link><Link href="/contact">Contact</Link></div></div><div className="gr-footer-bottom"><span>© {new Date().getFullYear()} GrowReview. All rights reserved.</span><span>Built for better everyday business workflows.</span></div></footer>
    </main>
  );
}
