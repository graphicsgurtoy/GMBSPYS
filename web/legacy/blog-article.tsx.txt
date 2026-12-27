import Link from 'next/link';
import { notFound } from 'next/navigation';
import { articles } from '../page';
import '../../..//components/inner-pages.css';
export function generateStaticParams(){return articles.map(a=>({slug:a.slug}));}
export default async function BlogArticle({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const article=articles.find(a=>a.slug===slug);if(!article)notFound();return <main className="grow-inner"><header className="grow-inner-hero"><span className="grow-eyebrow">{article.category} · {article.read}</span><h1>{article.title}</h1><p>{article.excerpt}</p></header><article className="grow-info-card" style={{maxWidth:850,margin:'0 auto',display:'block'}}>{article.body.map((p,i)=><p key={i} style={{lineHeight:1.9,color:'#5f6368',marginBottom:18}}>{p}</p>)}<Link className="grow-btn grow-btn-light" href="/blog">← All articles</Link></article></main>}
