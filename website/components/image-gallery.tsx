'use client';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

export type GalleryItem = { id: string; src: string; width: number; height: number; alt: string; caption: string };

const copy = {
  en: { title: 'Image gallery', close: 'Close gallery', previous: 'Previous image', next: 'Next image', image: 'Image', help: 'Use the arrow buttons, the thumbnails or the arrow keys to change images.' },
  fr: { title: 'Galerie d’images', close: 'Fermer la galerie', previous: 'Image précédente', next: 'Image suivante', image: 'Image', help: 'Utilisez les flèches, les miniatures ou les flèches du clavier pour changer d’image.' },
};

/* Full-screen dark gallery (Figma "modal desktop - image gallery"): title and close at the top,
   previous / next arrows either side of the image, caption below it, thumbnails along the bottom. */
export function ImageGallery({ items, index, onIndexChange, onClose, language }: { items: GalleryItem[]; index: number | null; onIndexChange: (index: number) => void; onClose: () => void; language: 'en' | 'fr' }) {
  const text = copy[language];
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => { if (index !== null) thumbRefs.current[index]?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' }); }, [index]);
  const item = index === null ? null : items[index];
  const go = (step: number) => { if (index === null) return; const next = index + step; if (next >= 0 && next < items.length) onIndexChange(next); };
  return <Dialog open={index !== null} onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent customLayout className="image-gallery-dialog" showCloseButton={false} onKeyDown={event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); go(event.key === 'ArrowRight' ? 1 : -1); } }}>
      <div className="image-gallery-heading"><DialogTitle>{text.title}</DialogTitle><DialogClose className="image-gallery-close" aria-label={text.close}><span className="image-gallery-icon is-close" aria-hidden="true" /></DialogClose></div>
      <DialogDescription className="sr-only">{text.help}</DialogDescription>
      {item && index !== null && <div className="image-gallery-body">
        <div className="image-gallery-stage">
          <button type="button" className="image-gallery-arrow" aria-label={text.previous} disabled={index === 0} onClick={() => go(-1)}><span className="image-gallery-icon is-back" aria-hidden="true" /></button>
          <figure className="image-gallery-selected" aria-live="polite">
            <div className="image-gallery-image"><Image unoptimized key={item.id} src={item.src} width={item.width} height={item.height} alt={item.alt} /></div>
            <figcaption>{item.caption}</figcaption>
          </figure>
          <button type="button" className="image-gallery-arrow" aria-label={text.next} disabled={index === items.length - 1} onClick={() => go(1)}><span className="image-gallery-icon is-forward" aria-hidden="true" /></button>
        </div>
        <div className="image-gallery-thumbnails" aria-label={text.title}>{items.map((thumb, thumbIndex) => <button type="button" ref={element => { thumbRefs.current[thumbIndex] = element; }} key={thumb.id} className="image-gallery-thumbnail" aria-label={`${text.image} ${thumbIndex + 1}: ${thumb.caption}`} aria-pressed={thumbIndex === index} onClick={() => onIndexChange(thumbIndex)}><Image unoptimized src={thumb.src} width={thumb.width} height={thumb.height} alt="" loading="lazy" /></button>)}</div>
      </div>}
    </DialogContent>
  </Dialog>;
}
