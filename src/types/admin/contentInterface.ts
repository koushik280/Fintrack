export interface ContentItem {
   _id: string;
  type: 'feature' | 'testimonial' | 'faq';
  data: any;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminContentState {
  items: ContentItem[];
  loading: boolean;
  error: string | null;
}
