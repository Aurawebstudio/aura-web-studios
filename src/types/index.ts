export type ServiceId =
  | 'ai-web'
  | 'mobile-app'
  | 'ai-ugc'
  | 'ai-automation'
  | 'ai-agents'
  | 'digital-experiences';

export type PortfolioCategory =
  | 'AI UGC'
  | 'Product Advertisements'
  | 'Beauty & Skincare'
  | 'Jewellery & Luxury'
  | 'Food & Lifestyle';

export type PortfolioFilter = 'All' | PortfolioCategory;

export type PortfolioProjectType = 'video' | 'website' | 'ai-solution';

export interface PortfolioGalleryItem {
  url: string;
  alt: string;
}

export interface ServiceItem {
  id: ServiceId;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  capabilities: string[];
  outcome: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  /** Primary display category shown on cards and modal metadata */
  category: PortfolioCategory;
  /** Optional list of categories this project appears under when filtering */
  categories?: PortfolioCategory[];
  type: PortfolioProjectType;
  /** Short format label such as "Skincare Reel" or "Luxury Film" */
  formatLabel?: string;
  /** Subtle neon aurora accent hex used for category label & hover tint */
  accent?: string;
  /** Exact MP4 filename inside public/videos/ for video projects */
  filename?: string;
  /** Verified video runtime label (e.g. "0:15") */
  duration?: string;
  thumbnailUrl: string;
  thumbnailAlt?: string;
  /** Video URL (MP4 or hosted stream) for video projects, or full preview image URL */
  mediaUrl?: string;
  /** Custom poster image URL shown before playback for video projects */
  posterUrl?: string;
  description: string;
  /** Optional list of key capabilities/features (primarily for AI solutions) */
  features?: string[];
  /** Optional additional screenshots (primarily for website / AI solution modals) */
  gallery?: PortfolioGalleryItem[];
  techStack: string[];
  featured: boolean;
  /** Optional external live site or demo URL */
  projectUrl?: string;
  year?: string;
}

export interface WhyAuraPillar {
  id: string;
  number: string;
  title: string;
  tagline: string;
  description: string;
  detailPoints: string[];
}

export interface PointerState {
  x: number;
  y: number;
  dragX: number;
  dragY: number;
}
