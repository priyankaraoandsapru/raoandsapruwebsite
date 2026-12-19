import { Link } from "react-router";
import { Icon } from "../Icon.jsx";

// The jobs people open the admin for most, one click away.
const QUICK = [
  { to: "/content/songs?new", label: "Add a new song", icon: "Music" },
  { to: "/content/films?new", label: "Add a new film", icon: "Films" },
  { to: "/content/homeHighlights", label: "Update song views (heatmap)", icon: "Visitors" },
  { to: "/content/newRelease", label: "Change the new release video", icon: "Play" },
  { to: "/content/artistsTexts", label: "Change the star cast & introduced artists", icon: "Artists" },
  { to: "/content/companyInfo", label: "Change phone, email or address", icon: "Phone" },
];

// First page after login: what would you like to change? Every part of the website, by name.
export function Home({ meta, name }) {
  return (
    <section>
      <h1>Hello{name ? `, ${name}` : ""}. What would you like to change?</h1>
      <ol className="steps">
        <li>
          <b>1</b> Choose a part of the website
        </li>
        <li>
          <b>2</b> Make your change and press Save
        </li>
        <li>
          <b>3</b> Press Publish to show it to everyone
        </li>
      </ol>

      <h2>Quick jobs</h2>
      <div className="quick">
        {QUICK.map((q) => (
          <Link key={q.to} to={q.to} className="card">
            <Icon name={q.icon} /> {q.label}
          </Link>
        ))}
      </div>

      <h2>All parts of the website</h2>
      {!meta ? (
        <p className="muted">Loading…</p>
      ) : (
        <div className="parts">
          {meta.sections.map((sec) => (
            <div key={sec.title} className="card">
              <h3>
                <Icon name={sec.title} /> {sec.title}
              </h3>
              <ul>
                {sec.items.map((it) => (
                  <li key={it.id}>
                    <Link to={`/content/${it.id}`}>{it.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
