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
  | 'Food & Lifestyle'
  | 'Websites'
  | 'AI Solutions'
  | 'Mobile Applications'
  | 'Creative Experiments';

export type PortfolioFilter = 'All' | PortfolioCategory;

export type ProjectType =
  | 'AI UGC Videos'
  | 'Product Advertisements'
  | 'Websites'
  | 'AI Solutions'
  | 'Mobile Applications'
  | 'Creative Experiments';

export type ProjectStatus = 'published' | 'draft';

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
  /** High-level format classification */
  projectType?: ProjectType;
  /** Primary display category shown on cards and modal metadata */
  category: PortfolioCategory;
  /** Optional list of categories this project appears under when filtering */
  categories?: PortfolioCategory[];
  type: PortfolioProjectType;
  /** Short format label such as "Skincare Reel" or "Luxury Film" */
  formatLabel?: string;
  /** Subtle neon aurora accent hex used for category label & hover tint */
  accent?: string;
  /** Exact MP4 filename inside public/videos/ for local video projects */
  filename?: string;
  /** Verified video runtime label (e.g. "0:15") */
  duration?: string;
  thumbnailUrl: string;
  thumbnailAlt?: string;
  /** Video URL (MP4 or hosted stream) for video projects, or full preview image URL */
  mediaUrl?: string;
  /** Normalized alias for dynamic Firestore records */
  videoUrl?: string;
  /** Custom poster image URL shown before playback for video projects */
  posterUrl?: string;
  description: string;
  /** Optional list of key capabilities/features (primarily for AI solutions) */
  features?: string[];
  /** Optional additional screenshots (primarily for website / AI solution modals) */
  gallery?: PortfolioGalleryItem[];
  techStack: string[];
  featured: boolean;
  /** Visibility status for Firestore-backed projects */
  status?: ProjectStatus;
  /** Deterministic admin-controlled display ordering */
  sortOrder?: number;
  /** Optional external live site or demo URL */
  projectUrl?: string;
  /** Normalized alias for dynamic Firestore records */
  websiteUrl?: string;
  /** UID of the admin who created the document */
  authorId?: string;
  year?: string;
}

export interface PortfolioProjectInput {
  id?: string;
  title: string;
  projectType: ProjectType;
  category: PortfolioCategory;
  categories: PortfolioCategory[];
  description: string;
  videoUrl: string;
  websiteUrl: string;
  thumbnailUrl: string;
  techStack: string[];
  duration: string;
  formatLabel: string;
  accent: string;
  featured: boolean;
  status: ProjectStatus;
  sortOrder: number;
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
