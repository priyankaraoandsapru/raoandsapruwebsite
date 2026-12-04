import Image from "next/image";
import s from "./Frame.module.css";

type Img = { src: string; alt: string; width: number; height: number };

// Cinematic media frame: approved image when present, otherwise a labelled placeholder.
export function Frame({
  image,
  label,
  ratio = "16 / 9",
  sizes = "100vw",
  preload = false,
}: {
  image?: Img;
  label: string;
  ratio?: string;
  sizes?: string;
  preload?: boolean;
}) {
  return (
    <div className={s.frame} style={{ aspectRatio: ratio }}>
      {image ? (
        <Image src={image.src} alt={image.alt} fill sizes={sizes} className={s.img} preload={preload} />
      ) : (
        <div className={s.placeholder} role="img" aria-label={`Placeholder: ${label}`}>
          <span className="pending">{label}</span>
        </div>
      )}
    </div>
  );
}
