import { Gallery, type GalleryItem } from '../components/Gallery';
import { QuoteBar } from '../components/QuoteBar';
import { Icon, PageIntro, Picture } from '../components/UI';
import { camperCopy, camperLanguage } from '../data/camperCopy';
import { approvedFloorPlan, photos } from '../data/images';

const galleryPhotos = [photos.hero, photos.exterior, photos.exterior2, photos.exterior3,
  photos.interior, photos.kitchen, photos.seating];
const galleryPreview = [1, 2, 4, 5, 6];
const factIcons = ['car', 'users', 'bed', 'pot'];
const equipmentIcons = ['pot', 'bed', 'heat', 'check', 'check', 'car'];

export function Campers() {
  const language = camperLanguage();
  const copy = camperCopy[language];
  const items: GalleryItem[] = galleryPhotos.map((photo, index) => ({
    photo, label: copy.photoLabels[index], category: index < 4 ? 'exterior' : 'interior',
  }));

  return <div className="camper-product" lang={language}>
    <PageIntro title={copy.title} description={copy.intro}/>
    <nav className="product-nav" aria-label={copy.navigation}>
      <a href="#overview">{copy.overview}</a>
      <a href="#equipment">{copy.equipment}</a>
      <a href="#specifications">{copy.specifications}</a>
      {approvedFloorPlan && <a href="#floor-plan">{copy.floorPlan}</a>}
    </nav>
    <div className="camper-layout">
      <div className="camper-main">
        <section id="overview">
          <Gallery items={items} preview={galleryPreview} language={language}/>
          <dl className="camper-highlights">{copy.facts.map(([value, label], index) =>
            <div key={label}><Icon name={factIcons[index]} size={19}/><div><dt>{label}</dt><dd>{value}</dd></div></div>)}</dl>
          <p className="fine-print photo-note">{copy.photoNote}</p>
          <p className="camper-sleeping">{copy.sleeping}</p>
        </section>

        <section id="equipment" className="product-section">
          <h2>{copy.equipment}</h2>
          <div className="camper-equipment">{copy.gear.map(([name, description], index) =>
            <div key={name}><Icon name={equipmentIcons[index]} size={19}/><div><h3>{name}</h3><p>{description}</p></div></div>)}</div>
        </section>

        <section id="specifications" className="product-section">
          <h2>{copy.specifications}</h2>
          <table className="vehicle-specs" aria-label={copy.specifications}>
            <tbody>{copy.specs.map(([key, value]) => <tr key={key}><th scope="row">{key}</th><td>{value}</td></tr>)}</tbody>
          </table>
          <p className="fine-print">{copy.specNote} <a className="source-link" href="https://www.jscamper.com/our-campers-2">{copy.specSource}</a></p>
        </section>

        {approvedFloorPlan && <section id="floor-plan" className="product-section floor-plan">
          <h2>{copy.floorPlan}</h2><Picture photo={approvedFloorPlan}/>
        </section>}
      </div>

      <aside className="camper-quote" aria-label={copy.quote}>
        <h2>{copy.quote}</h2>
        <QuoteBar compact language={language} label={copy.quote}/>
        <div className="camper-contacts">
          <a href="/contact">{copy.contact}</a>
          <a href="tel:+3548490012"><Icon name="phone" size={15}/>+354 849 0012</a>
        </div>
      </aside>
    </div>
  </div>;
}
