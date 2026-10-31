import React, { useEffect, useRef, useState } from "react";
import BounceCards from "react-bits/BounceCards";
import imageCatalog from "virtual:image-catalog";

const images = imageCatalog.map((work) => ({
  src: work.image,
  alt: work.title,
  href: work.url,
  width: work.width,
  height: work.height,
}));

export default function PhotoWorks() {
  const stage = useRef(null);
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    if (!stage.current) return;
    const resize = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    resize.observe(stage.current);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    });
    observer.observe(stage.current);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => {
      resize.disconnect();
      observer.disconnect();
      media.removeEventListener("change", update);
    };
  }, []);

  if (!images.length) return null;
  const cardSize = Math.min(280, width * 0.34);
  const pushDistance = Math.min(140, width * 0.08);

  return (
    <div className="photo-bounce-stage" ref={stage}>
      {visible && !reduced && width > 0 && (
        <BounceCards
          images={images}
          containerWidth={width}
          containerHeight={460}
          cardSize={cardSize}
          spread={Math.max(0, (width - cardSize * 1.2 - pushDistance * 2) / Math.max(1, images.length - 1))}
          pushDistance={pushDistance}
          borderWidth={0}
          radius={12}
          animationDelay={0}
        />
      )}
    </div>
  );
}
