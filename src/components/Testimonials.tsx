import { testimonials } from '../data/testimonials';
import { Icon } from './UI';

export function Testimonials() {
  if (!testimonials.length) return null;

  return <section className="home-testimonials content-section" aria-labelledby="testimonials-heading">
    <h2 id="testimonials-heading">What our travellers say</h2>
    <div className="testimonial-grid">
      {testimonials.map(({ name, country, excerpt, continuation }) =>
        <figure className="testimonial" key={name + country}>
          <blockquote><p>{excerpt}</p></blockquote>
          <details>
            <summary>
              <span className="testimonial-open-label">Read full review</span>
              <span className="testimonial-close-label">Show less</span>
              <span className="visually-hidden"> by {name}</span>
              <Icon name="down" size={14}/>
            </summary>
            <blockquote><p>{continuation}</p></blockquote>
          </details>
          <figcaption><strong>{name}</strong> · {country}</figcaption>
        </figure>
      )}
    </div>
  </section>;
}
