import Link from "next/link";
import { notFound } from "next/navigation";
import Board from "@/components/Board";
import Footage from "@/components/Footage";
import Cover from "@/components/Cover";
import FactsToggle from "@/components/FactsToggle";
import Register from "@/components/Register";
import Share from "@/components/Share";
import Stamp from "@/components/Stamp";
import Thread from "@/components/Thread";
import { Claims, Refs } from "@/components/Claims";
import { VerdictProvider, FirstHunch, FinalVerdict } from "@/components/Verdict";
import { getCase, relatedCases } from "@/lib/cases";
import { currentAdmin } from "@/lib/auth";
import { CATEGORIES, UNSURE } from "@/lib/labels";
export const dynamic = "force-dynamic";

const load = async (slug) => (await getCase(slug)) || ((await currentAdmin()) ? getCase(slug, true) : null);

export async function generateMetadata({ params }) {
  const c = await load((await params).slug);
  if (!c) return { title: "File not found" };
  return {
    title: c.title, description: c.summary, alternates: { canonical: `/file/${c.slug}` },
    robots: c.published ? undefined : { index: false },
    openGraph: { type: "article", title: c.title, description: c.question, url: `/file/${c.slug}` },
  };
}

function Photo({ img }) {
  return (
    <figure className="photo" style={img.width < 700 ? { maxWidth: `${Math.max(300, Math.round(img.width * 1.25))}px` } : undefined}>
      <img src={`/media/${img.file}`} width={img.width} height={img.height} alt={img.alt} loading="lazy" />
      <figcaption>{img.caption}<small>Photo: <a href={img.page} rel="noopener">{img.author}</a>, {img.licenseUrl ? <a href={img.licenseUrl} rel="license noopener">{img.license}</a> : img.license}</small></figcaption>
    </figure>
  );
}

export default async function File({ params }) {
  const c = await load((await params).slug);
  if (!c) notFound();
  const cat = CATEGORIES[c.category], judged = c.status === "court" || c.care; // no reader votes on a real person’s guilt
  const order = Object.fromEntries(c.sources.map((s, i) => [s.id, i + 1]));
  const all = c.sections.flatMap((s) => s.claims);
  const facts = all.filter((x) => x.type === "fact").length;
  const photos = c.images.filter((i) => i.file);
  const related = await relatedCases(c);
  const options = [...c.theories.map(({ id, name }) => ({ id, name })), { id: UNSURE, name: "Not enough evidence" }];
  const ld = {
    "@context": "https://schema.org", "@type": "Article", headline: c.title, description: c.summary,
    datePublished: c.publishedAt, dateModified: c.updatedAt, citation: c.sources.map((s) => s.url),
    publisher: { "@type": "Organization", name: "Ansuljhi" },
  };
  let n = 1;
  return (
    <VerdictProvider slug={c.slug} options={options}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Cover slug={c.slug} number={c.number} title={c.title} titleHi={c.titleHi} place={c.place.includes(c.country) ? c.place : `${c.place}, ${c.country}`} yearLabel={c.yearLabel} />
      <article className="case" style={{ "--cloth": cat.cloth }}>
        {!c.published && <p className="draft">Draft. Only you can see this. <Link href={`/admin/file/${c.slug}`}>Review and publish</Link></p>}
        <header className="case-head">
          {photos[0] && <div className="print" aria-hidden="true"><img src={`/media/${photos[0].file}`} width={photos[0].width} height={photos[0].height} alt="" /></div>}
          <div className="case-title">
            <h1>{c.title}</h1>
            <p className="question">{c.question}</p>
          </div>
        </header>
        <div className="sheet">
          <div className="case-body">
            <div className="facts-row">
              <dl>
                <div><dt>File</dt><dd>No. {c.number}</dd></div>
                <div><dt>Subject</dt><dd>{cat.name}</dd></div>
                <div><dt>Place</dt><dd>{c.place}{c.place.includes(c.country) ? "" : `, ${c.country}`}{c.map && <Link className="on-map" href={`/map?file=${c.slug}`}>See it on the map</Link>}</dd></div>
                <div><dt>When</dt><dd>{c.yearLabel}</dd></div>
              </dl>
              <div className="status-box"><Stamp status={c.status} big /><p>{c.statusNote}</p></div>
            </div>
            <p className="summary">{c.summary}</p>
            {c.care && <aside className="hunch"><h2>Before you read</h2><p>This file is about real people whose relatives are still living. If it brings up something hard for you, talk to someone you trust. In India you can call Tele-MANAS free, day or night, on <a href="tel:14416">14416</a>. Elsewhere, <a href="https://findahelpline.com" rel="noopener">find a helpline in your country</a>.</p></aside>}
            {!judged && <FirstHunch />}
            {c.footage?.length > 0 && <section className="reel"><h2>Watch the footage</h2>{c.footage.map((f) => <Footage key={f.youtube || f.commons} item={f} still={photos[0]?.file} />)}</section>}
            <FactsToggle total={all.length} facts={facts} />
            {c.sections.map((s, i) => {
              const start = n; n += s.claims.length;
              return (
                <section key={i}>
                  <h2>{s.heading}</h2>
                  <Claims claims={s.claims} start={start} order={order} />
                  {photos[i] && <Photo img={photos[i]} />}
                </section>
              );
            })}
            {photos.slice(c.sections.length).map((p) => <Photo key={p.commons} img={p} />)}

            {c.timeline.length > 0 && <section><h2>Timeline</h2>
              <Thread><ol className="timeline">{c.timeline.map((t, i) => <li key={i}><b>{t.date}</b><p>{t.text} <Refs ids={t.sources} order={order} /></p></li>)}</ol></Thread>
            </section>}

            {c.board && <section><h2>The evidence board</h2>
              <Board board={c.board} photos={Object.fromEntries(photos.map((p) => [p.commons, `/media/${p.file}`]))} sources={Object.fromEntries(c.sources.map((s, i) => [s.id, { n: i + 1, title: s.title, url: s.url }]))} />
            </section>}

            <section><h2>{c.status === "court" ? "What each side said" : "The explanations"}</h2>
              <div className="theories">{c.theories.map((t) => (
                <details key={t.id} name="theory">
                  <summary><b>{t.name}</b><span>{t.summary}</span></summary>
                  <div className="scales">
                    <div><h3>For</h3><ul>{t.for.map((x) => <li key={x}>{x}</li>)}</ul></div>
                    <div><h3>Against</h3><ul>{t.against.map((x) => <li key={x}>{x}</li>)}</ul></div>
                  </div>
                </details>
              ))}</div>
            </section>

            {!judged && <FinalVerdict />}

            {c.unanswered.length > 0 && <section><h2>Still unanswered</h2><ul className="unanswered">{c.unanswered.map((u) => <li key={u}>{u}</li>)}</ul></section>}

            <section><h2>Sources</h2>
              <ol className="sources">{c.sources.map((s) => <li key={s.id} id={`src-${s.id}`}><a href={s.url} rel="noopener nofollow" target="_blank">{s.title}</a><span>{s.publisher}{s.year && `, ${s.year}`}</span></li>)}</ol>
            </section>
            <p className="end"><Share title={c.title} text={c.question} /><Link href={`/report?file=${c.slug}`}>Report a mistake in this file</Link></p>
          </div>
          {related.length > 0 && <section className="wrap"><h2 className="title">Read next</h2><Register cases={related} /></section>}
        </div>
      </article>
    </VerdictProvider>
  );
}
