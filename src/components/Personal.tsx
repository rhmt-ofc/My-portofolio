import { useState } from 'react';
import { ARCHIVE_SHOWCASE, type ShowcaseCard } from '../data/anime';
import { Chapter, Modal } from './Primitives';
import VideoPlayer from './VideoPlayer';
import ArchiveRing3D from './ArchiveRing3D';
import TextGridReveal from './TextGridReveal';

export default function Personal() {
  const [active, setActive] = useState<ShowcaseCard | null>(null);
  return (
    <section className="personal section-pad" id="universe" aria-labelledby="universe-title">
      <div className="wrap">
        <Chapter number="05">THE PERSONAL UNIVERSE</Chapter>
        <div className="section-heading">
          <h2 id="universe-title">
            My Waifu.
            <br />
            <em>A little more me.</em>
          </h2>
          <TextGridReveal>
            Selain teknologi, aku juga suka anime, terutama Classroom of the Elite. Elaina jadi
            favorit utama, bareng Arisu Sakayanagi dan Hiyori Shiina.
          </TextGridReveal>
        </div>
        <ArchiveRing3D items={ARCHIVE_SHOWCASE} onSelect={setActive} />
        <VideoPlayer />
        <figure className="royal-scene">
          <div className="royal-art">
            <img
              src="/images/anime-v22/duo.webp"
              alt="Ayanokouji dan Arisu Sakayanagi, komposisi gambar utuh"
              width="736"
              height="981"
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption>
            <span className="eyebrow">CLASSROOM OF THE ELITE</span>
            <h3>
              Kings <em>&</em> Queen.
            </h3>
            <p>
              Ayanokouji × Arisu Sakayanagi.
              <br />
              Dua cara berpikir, satu permainan yang belum selesai.
            </p>
          </figcaption>
          <span className="royal-frame" aria-hidden="true" />
        </figure>
        {active && (
          <Modal label={active.name} onClose={() => setActive(null)} className="anime-modal">
            <img
              src={active.image}
              alt={active.name}
              width={active.width}
              height={active.height}
              loading="lazy"
              decoding="async"
            />
            <div>
              <p className="eyebrow">{active.origin}</p>
              <h2>{active.name}</h2>
              <p>{active.note}</p>
            </div>
          </Modal>
        )}
      </div>
    </section>
  );
}
