import Link from "next/link";

export default function NotFound() {
  return (
    <main className="share-shell">
      <section className="empty-results">
        <p className="eyebrow">Not found</p>
        <h1>This audit report is unavailable.</h1>
        <p>The report may have been created on a local server without production storage configured.</p>
        <Link className="button primary" href="/">
          Run a fresh audit
        </Link>
      </section>
    </main>
  );
}
