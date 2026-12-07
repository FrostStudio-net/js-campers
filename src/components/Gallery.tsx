import { useEffect, useRef, useState } from 'react';
import { camperCopy, type CamperLanguage } from '../data/camperCopy';
import type { Photo } from '../data/images';
import { Icon, Picture } from './UI';

type Category = 'exterior' | 'interior';
type Filter = 'all' | Category;
export type GalleryItem = { photo: Photo; category: Category; label: string };

const filters: Filter[] = ['all', 'exterior', 'interior'];

export function Gallery({ items, preview, language }: {
  items: GalleryItem[];
  preview: number[];
  language: CamperLanguage;
}) {
  const copy = camperCopy[language];
  const [filter, setFilter] = useState<Filter>('all');
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const viewAll = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const visible = items.filter(item => filter === 'all' || item.category === filter);
  const current = visible[active];

  useEffect(() => {
    // Preserve existing links to the former exterior and interior sections.
    const hash = window.location.hash.slice(1);
    if (hash === 'exterior' || hash === 'interior') {
      setFilter(hash);
      opener.current = viewAll.current;
      dialog.current?.showModal();
    }
  }, []);

  function selectFilter(next: Filter) {
    if (next === filter) return;
    setFilter(next);
    setActive(0);
  }

  function move(delta: number) {
    setActive(index => (index + delta + visible.length) % visible.length);
  }

  function open(index: number, button: HTMLButtonElement) {
    opener.current = button;
    setFilter('all');
    setActive(index);
    dialog.current?.showModal();
  }

  return <div className="product-gallery">
    <div className="gallery-preview">
      {preview.map((index, position) => {
        const { label, photo } = items[index];
        return <button type="button" key={photo.src} aria-label={label} aria-haspopup="dialog"
          onClick={event => open(index, event.currentTarget)}>
          <Picture photo={{ ...photo, alt: '' }} eager={position === 0}/>
        </button>;
      })}
      <button ref={viewAll} type="button" className="button gallery-view-all" aria-haspopup="dialog"
        onClick={event => open(0, event.currentTarget)}><Icon name="expand" size={16}/>{copy.viewPhotos}</button>
    </div>
    <dialog ref={dialog} className="product-lightbox" aria-label={copy.gallery}
      onClose={() => opener.current?.focus()}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}>
      <div className="lightbox-frame">
        <div className="lightbox-top">
          <div className="gallery-filters" role="group" aria-label={copy.filters}>
            {filters.map(value => <button type="button" key={value} aria-pressed={filter === value}
              onClick={() => selectFilter(value)}>{copy[value]}</button>)}
          </div>
          <button type="button" className="icon-button" onClick={() => dialog.current?.close()}
            aria-label={copy.closeGallery}><Icon name="close"/></button>
        </div>
        <Picture photo={{ ...current.photo, alt: current.label }}/>
        <div className="gallery-controls">
          <span aria-live="polite">{current.label} · {copy.photoCount(active + 1, visible.length)}</span>
          <div className="arrows">
            <button type="button" onClick={() => move(-1)} aria-label={copy.previousPhoto}><Icon name="left" size={18}/></button>
            <button type="button" onClick={() => move(1)} aria-label={copy.nextPhoto}><Icon name="right" size={18}/></button>
          </div>
        </div>
      </div>
    </dialog>
  </div>;
}
