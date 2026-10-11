import Link from 'next/link';

export type PageSection = { eyebrow?: string; title: string; text: string; items?: string[] };
export default function InnerPage({ eyebrow, title, intro, sections, cta = true }: { eyebrow: string; title: string; intro: string; sections: PageSection[]; cta?: boolean }) {
  return <main className="grow-inner">
    <div className="grow-inner-hero"><span className="grow-eyebrow">{eyebrow}</span><h1>{title}</h1><p>{intro}</p><div className="grow-inner-actions"><Link className="grow-btn grow-btn-primary" href="/contact">Talk to our team <span aria-hidden="true">↗</span></Link><Link className="grow-btn grow-btn-light" href="/pricing">Explore pricing</Link></div></div>
    <div className="grow-inner-sections">{sections.map((s, i) => <section className="grow-info-card" key={s.title}><div className="grow-step">{String(i + 1).padStart(2, '0')}</div><div>{s.eyebrow && <span className="grow-eyebrow">{s.eyebrow}</span>}<h2>{s.title}</h2><p>{s.text}</p>{s.items && <ul>{s.items.map(x => <li key={x}>{x}</li>)}</ul>}</div></section>)}</div>
    {cta && <section className="grow-bottom-cta"><h2>Make every customer interaction count.</h2><p>Bring reviews, customer conversations and local growth workflows into one clearer process.</p><Link className="grow-btn grow-btn-primary" href="/contact">Get in touch <span aria-hidden="true">↗</span></Link></section>}
  </main>
}
