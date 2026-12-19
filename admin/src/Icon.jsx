// One line icon per part of the website, so the menu reads at a glance. An unknown name gets the folder.
const PATHS = {
  Home: "M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6",
  Enquiries: "M3 5h18v14H3zM3 6l9 7 9-7",
  Visitors: "M4 20V10M10 20V4M16 20v-7M21 20H3",
  "Home Page": "M3 4h18v16H3zM3 9h18M9 9v11",
  Films: "M3 5h18v14H3zM7 5v14M17 5v14M3 12h4M17 12h4",
  Music: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  "Classic Songs": "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z",
  Artists: "M12 3l2.7 5.6 6.3.9-4.5 4.3 1 6.2-5.5-3-5.5 3 1-6.2L3 9.5l6.3-.9z",
  "About & General": "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 11v5M12 7.6v.1",
  Admins: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6 8-6s8 2 8 6",
  Play: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM10 8.5v7l5.5-3.5z",
  Phone: "M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z",
};
const FOLDER = "M3 6h6l2 2h10v11H3z";

export const Icon = ({ name }) => (
  <svg className="ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={PATHS[name] ?? FOLDER} />
  </svg>
);
