"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container page-top section" style={{ minHeight: "70vh" }} role="alert">
      <p className="eyebrow">Error</p>
      <h1 className="h2">Something went wrong.</h1>
      <p className="lead">Please try again. If it keeps happening, contact us directly.</p>
      <button type="button" className="btn btn--gold" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
