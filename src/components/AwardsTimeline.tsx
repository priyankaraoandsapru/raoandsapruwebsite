import { getData } from "@/data/getData";
import { SnakeTimeline } from "./SnakeTimeline";

const Trophy = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#b39f79" strokeWidth="1.4" aria-hidden="true">
    <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
    <path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
  </svg>
);

export async function AwardsTimeline() {
  const { awards } = await getData();
  return (
    <SnakeTimeline
      label="Awards, in date order"
      items={awards.map((a) => ({
        year: a.year,
        title: a.award,
        badge: a.body,
        icon: <Trophy />,
        text: (
          <>
            for <em>{a.work}</em>
          </>
        ),
      }))}
    />
  );
}
