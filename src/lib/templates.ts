export type PageBlock = {
  id: string;
  type: 'announcement' | 'hero' | 'trust' | 'features' | 'bundles' | 'order_form' | 'reviews' | 'faq';
  label: string;
  visible: boolean;
};

export const DEFAULT_PAGE_BLOCKS: PageBlock[] = [
  { id: 'b1', type: 'announcement', label: 'Announcement Bar', visible: true },
  { id: 'b2', type: 'hero', label: 'Hero', visible: true },
  { id: 'b3', type: 'trust', label: 'Trust Badges', visible: true },
  { id: 'b4', type: 'features', label: 'Features', visible: true },
  { id: 'b5', type: 'bundles', label: 'Bundles', visible: true },
  { id: 'b6', type: 'reviews', label: 'Reviews', visible: true },
  { id: 'b7', type: 'faq', label: 'FAQ', visible: true },
  { id: 'b8', type: 'order_form', label: 'Order Form', visible: true },
];

export type NicheTemplate = {
  id: string;
  nameAr: string;
  descAr: string;
  primaryColor: string;
  secondaryColor: string;
  bgColor: string;
  cardBg: string;
  textColor: string;
  borderRadius: string;
  tagline: string;
};

export const NICHE_TEMPLATES: NicheTemplate[] = [
  { id: 'fashion', nameAr: 'أزياء وملابس', descAr: 'قالب عصري للأزياء والملابس', primaryColor: '#111827', secondaryColor: '#f43f5e', bgColor: '#ffffff', cardBg: '#f9fafb', textColor: '#111827', borderRadius: '1rem', tagline: 'أناقة تليق بك' },
  { id: 'electronics', nameAr: 'إلكترونيات وتقنية', descAr: 'قالب للإلكترونيات والأجهزة', primaryColor: '#2563eb', secondaryColor: '#0ea5e9', bgColor: '#f8fafc', cardBg: '#ffffff', textColor: '#0f172a', borderRadius: '0.75rem', tagline: 'تقنية الغد اليوم' },
  { id: 'beauty', nameAr: 'تجميل وعناية', descAr: 'قالب ناعم لمستحضرات التجميل', primaryColor: '#ec4899', secondaryColor: '#f9a8d4', bgColor: '#fdf2f8', cardBg: '#ffffff', textColor: '#831843', borderRadius: '1.25rem', tagline: 'جمالك يبدأ هنا' },
  { id: 'home', nameAr: 'منزل ومطبخ', descAr: 'قالب منزلي', primaryColor: '#16a34a', secondaryColor: '#86efac', bgColor: '#f0fdf4', cardBg: '#ffffff', textColor: '#14532d', borderRadius: '0.5rem', tagline: 'منزل أحلامك' },
  { id: 'luxury', nameAr: 'عطور وهدايا فاخرة', descAr: 'قالب فاخر', primaryColor: '#78350f', secondaryColor: '#d4af37', bgColor: '#faf8f3', cardBg: '#ffffff', textColor: '#3b2415', borderRadius: '0.25rem', tagline: 'فخامة بلا حدود' },
];
