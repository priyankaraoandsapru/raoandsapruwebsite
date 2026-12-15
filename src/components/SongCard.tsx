import Image from "next/image";
import Link from "next/link";
import s from "./Division.module.css";

// One song: its YouTube frame, title and a line under it. Opens its own page (href) or else the video on YouTube;
// without either, a placeholder frame and no link.
export function SongCard({ title, sub, id, url, href }: { title: string; sub?: string; id?: string; url?: string; href?: string }) {
  const body = (
    <>
      <span className={s.thumb}>
        {id ? (
          <Image src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} alt="" fill sizes="320px" />
        ) : (
          <span className={`pending ${s.noVideo}`}>Video to be added</span>
        )}
      </span>
      <span className={s.songTitle}>{title}</span>
      {(sub || id) && (
        <span className={s.songFrom}>
          {sub}
          {id && !href && (
            <>
              {" "}
              ↗<span className="sr-only"> (opens YouTube in a new tab)</span>
            </>
          )}
        </span>
      )}
    </>
  );
  if (href)
    return (
      <Link href={href} className={s.song}>
        {body}
      </Link>
    );
  return id ? (
    <a href={url ?? `https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer" className={s.song}>
      {body}
    </a>
  ) : (
    <div className={s.song}>{body}</div>
  );
}
