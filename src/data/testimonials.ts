export type Testimonial = {
  name: string;
  country: string;
  excerpt: string;
  continuation: string;
};

// Store the opening excerpt and the rest of each review verbatim.
export const testimonials: Testimonial[] = [];
