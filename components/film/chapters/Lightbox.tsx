'use client';
import { useEffect, useRef, useState } from 'react';

/** One shared image inspector for every screenshot, photograph and certificate. */
export default function Lightbox() {
  const ref = useRef<HTMLDialogElement>(null);
  const [img, setImg] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    const open = (e: Event) => setImg((e as CustomEvent).detail);
    window.addEventListener('pf:inspect', open);
    return () => window.removeEventListener('pf:inspect', open);
  }, []);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (img && !d.open) d.showModal();
    if (!img && d.open) d.close();
  }, [img]);

  return (
    <dialog ref={ref} className="pf-lightbox" onClose={() => setImg(null)} onClick={(e) => e.target === ref.current && setImg(null)} aria-label="Image inspector">
      {img && (
        <>
          <button type="button" className="lb-close" onClick={() => setImg(null)} aria-label="Close image">Close ✕</button>
          <img src={img.src} alt={img.alt} />
          <p>{img.alt}</p>
        </>
      )}
    </dialog>
  );
}
