import { Reveal } from "./Reveal";

// Page and section headings whose words are edited in the admin: a line left empty there isn't shown.
export function PageHead({ sub, title, text }: { sub?: string; title?: string; text?: string }) {
  return (
    <>
      {sub && <p className="eyebrow">{sub}</p>}
      {title && <h1 className="display">{title}</h1>}
      {text && <p className="lead">{text}</p>}
    </>
  );
}

export function SectionHead({ id, sub, title }: { id: string; sub?: string; title?: string }) {
  return (
    <Reveal>
      {sub && <p className="eyebrow">{sub}</p>}
      {title && (
        <h2 id={id} className="h2">
          {title}
        </h2>
      )}
    </Reveal>
  );
}
