export interface ContentItem {
  _id: string;
  type: 'feature' | 'testimonial' | 'faq';
  data: any;
  order: number;
  isActive: boolean;
}

export interface ContentState {
  features: ContentItem[];
  testimonials: ContentItem[];
  faqs: ContentItem[];
  loading: boolean;
  error: string | null;
}
