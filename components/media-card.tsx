import Image from "next/image";
import type { MediaRecord } from "../lib/tools/get-media.ts";

type MediaCardProps = {
  record: MediaRecord;
};

export default function MediaCard({ record }: MediaCardProps) {
  return (
    <article aria-label={record.title} className="chat-result-card chat-media-card">
      <h3>{record.title}</h3>
      <div className="chat-media-grid">
        {record.items.map((item) => (
          <figure className="chat-media-figure" key={item.url}>
            <div className="chat-media-frame">
              {item.type === "video" ? (
                <video
                  aria-label={item.alt}
                  controls
                  playsInline
                  poster={item.posterUrl}
                  preload="metadata"
                >
                  <source src={item.url} />
                  Your browser does not support video playback.
                </video>
              ) : (
                <Image
                  alt={item.alt}
                  fill
                  sizes="(max-width: 700px) 90vw, 360px"
                  src={item.url}
                />
              )}
            </div>
            <figcaption className="chat-media-caption">{item.alt}</figcaption>
          </figure>
        ))}
      </div>
    </article>
  );
}
