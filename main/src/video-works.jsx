import React, { useState } from "react";
import DepthCarousel from "react-bits/DepthCarousel";
import videoCatalog from "virtual:video-catalog";

const items = videoCatalog.map((work) => ({
  image: work.poster,
  alt: work.title,
  href: work.url,
  width: work.width,
  height: work.height,
}));

export default function VideoWorks() {
  const [active, setActive] = useState(0);
  const work = videoCatalog[active];
  if (!work) return null;

  return (
    <div className="home-video-layout">
      <aside className="video-work-copy" aria-live="polite" aria-atomic="true">
        <p className="video-work-eyebrow">VIDEO WORKS / {work.year}</p>
        <h3 className="video-work-title">{work.title}</h3>
        <p className="video-work-about"><span>{work.duration}</span><span>ABOUT THE FILM</span></p>
        <p className="video-work-description">{work.description}</p>
        <dl className="video-work-metadata">
          <div><dt>类别</dt><dd>{work.kind}</dd></div>
          <div><dt>软件</dt><dd>{work.software}</dd></div>
        </dl>
      </aside>
      <div className="home-video-carousel">
        <DepthCarousel
          items={items}
          cardWidth={700}
          cardHeight={315}
          radius={40}
          showControls={false}
          onChange={(index) => setActive(index)}
        />
      </div>
    </div>
  );
}
