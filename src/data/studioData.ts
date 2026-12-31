import type { PortfolioProject, ServiceItem, WhyAuraPillar } from '../types';

export const SERVICES: ServiceItem[] = [
  {
    id: 'ai-web',
    index: '01',
    title: 'AI-Powered Websites',
    subtitle: 'Adaptive spatial web architecture',
    description:
      'High-performance, responsive websites designed to transform your digital presence and turn visitors into customers.',
    capabilities: ['Spatial 3D Web', 'Generative Content Systems', 'Enterprise Web Platforms'],
    outcome: 'Built for sub-second speed and lasting conversion lift',
  },
  {
    id: 'mobile-app',
    index: '02',
    title: 'Mobile Applications',
    subtitle: 'Tactile native & cross-platform craft',
    description:
      'Beautiful, intuitive mobile experiences engineered to connect businesses with people wherever they go.',
    capabilities: ['iOS & Android Native', 'On-Device Intelligence', 'Haptic Luxury UX'],
    outcome: 'Engineered for responsive 120Hz touch fluidity',
  },
  {
    id: 'ai-ugc',
    index: '03',
    title: 'AI UGC Video Ads',
    subtitle: 'Studio-lit generative campaigns',
    description:
      'Next-generation AI-powered video advertisements designed to capture attention and bring brand stories to life.',
    capabilities: ['Digital Presenters', 'Multi-Language Localization', 'Multivariate Ad Variants'],
    outcome: 'Faster creative testing across global ad channels',
  },
  {
    id: 'ai-automation',
    index: '04',
    title: 'AI Automation',
    subtitle: 'Operational orchestration pipelines',
    description:
      'Intelligent workflows that eliminate repetitive processes, streamline operations, and help businesses work smarter.',
    capabilities: ['Workflow Pipelines', 'CRM & ERP Integrations', 'Live Event Orchestration'],
    outcome: 'Reclaims hours of manual team execution weekly',
  },
  {
    id: 'ai-agents',
    index: '05',
    title: 'AI Agents',
    subtitle: 'Autonomous reasoning systems',
    description:
      'Intelligent AI agents that understand tasks, connect tools, and help businesses execute complex workflows.',
    capabilities: ['Multi-Agent Systems', 'Private Knowledge Retrieval', 'Safety Guardrails'],
    outcome: 'Reliable round-the-clock operational capacity',
  },
  {
    id: 'digital-experiences',
    index: '06',
    title: 'Digital Experiences',
    subtitle: 'Interactive brand worlds & launches',
    description:
      'Creative digital solutions combining design, technology, and interaction to create memorable experiences.',
    capabilities: ['Three.js & Shaders', 'Interactive Showrooms', 'Art Direction & Motion'],
    outcome: 'Signature launches designed to command recall',
  },
];

/**
 * Safely encodes filenames containing spaces, parentheses, or special characters
 * into a root-relative `/videos/...` URL served from `public/videos/`.
 */
export function buildVideoUrl(filename: string): string {
  const encoded = encodeURIComponent(filename).replace(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return `/videos/${encoded}`;
}

/**
 * Aura Web Studios — The Aura Showreel video portfolio.
 * Upload the matching MP4 files into `public/videos/` with exact filenames.
 */
export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'necklace',
    title: 'Necklace Showcase',
    category: 'Jewellery & Luxury',
    categories: ['Jewellery & Luxury', 'Product Advertisements'],
    type: 'video',
    formatLabel: 'Luxury Film',
    accent: '#B52BDF',
    filename: 'necklace.mp4',
    duration: '0:15',
    thumbnailUrl: '/videos/posters/necklace.jpg',
    thumbnailAlt: 'Floral pearl jewellery editorial showcase frame',
    posterUrl: '/videos/posters/necklace.jpg',
    mediaUrl: buildVideoUrl('necklace.mp4'),
    description:
      'Vertical jewellery showcase reel styled for luxury presentation and soft editorial lighting.',
    techStack: ['HTML5 Video', 'Luxury Showcase'],
    featured: true,
  },
  {
    id: 'vitamin-c-serum',
    title: 'Vitamin C Serum',
    category: 'Beauty & Skincare',
    categories: ['Beauty & Skincare', 'AI UGC'],
    type: 'video',
    formatLabel: 'Skincare Film',
    accent: '#12DDF5',
    filename: 'vitamin c serum (2)_gwr_video_mvp.mp4',
    duration: '0:10',
    thumbnailUrl: '/videos/posters/vitamin-c-serum.jpg',
    thumbnailAlt: 'Vitamin C serum dropper bottle showcase frame',
    posterUrl: '/videos/posters/vitamin-c-serum.jpg',
    mediaUrl: buildVideoUrl('vitamin c serum (2)_gwr_video_mvp.mp4'),
    description:
      'Widescreen beauty and skincare product film prepared for crisp fullscreen playback.',
    techStack: ['HTML5 Video', 'AI UGC'],
    featured: true,
  },
  {
    id: 'sunscreen',
    title: 'Sunscreen Campaign',
    category: 'Beauty & Skincare',
    categories: ['Beauty & Skincare', 'AI UGC'],
    type: 'video',
    formatLabel: 'Skincare Reel',
    accent: '#12DDF5',
    filename: 'sunscreen.mp4',
    duration: '0:15',
    thumbnailUrl: '/videos/posters/sunscreen.jpg',
    thumbnailAlt: 'Sunscreen tube product showcase frame',
    posterUrl: '/videos/posters/sunscreen.jpg',
    mediaUrl: buildVideoUrl('sunscreen.mp4'),
    description:
      'Vertical skincare product reel with sunlit studio composition and clean framing.',
    techStack: ['HTML5 Video', 'AI UGC'],
    featured: true,
  },
  {
    id: 'headphone',
    title: 'Headphone Commercial',
    category: 'Product Advertisements',
    categories: ['Product Advertisements', 'AI UGC'],
    type: 'video',
    formatLabel: 'Product Film',
    accent: '#2878FF',
    filename: 'headphone.mp4',
    duration: '0:14',
    thumbnailUrl: '/videos/posters/headphone.jpg',
    thumbnailAlt: 'Over-ear headphones studio product frame',
    posterUrl: '/videos/posters/headphone.jpg',
    mediaUrl: buildVideoUrl('headphone.mp4'),
    description:
      'Vertical audio hardware product advertisement featuring sculpted studio lighting.',
    techStack: ['HTML5 Video', 'Product Ad'],
    featured: true,
  },
  {
    id: 'portable-blender',
    title: 'Portable Blender',
    category: 'Product Advertisements',
    categories: ['Product Advertisements', 'Food & Lifestyle', 'AI UGC'],
    type: 'video',
    formatLabel: 'AI UGC Reel',
    accent: '#F02A9B',
    filename: 'portable blender.mp4',
    duration: '0:21',
    thumbnailUrl: '/videos/posters/portable-blender.jpg',
    thumbnailAlt: 'Presenter holding a portable fruit blender',
    posterUrl: '/videos/posters/portable-blender.jpg',
    mediaUrl: buildVideoUrl('portable blender.mp4'),
    description:
      'Presenter-led lifestyle product advertisement prepared for social and vertical video feeds.',
    techStack: ['HTML5 Video', 'AI UGC'],
    featured: false,
  },
  {
    id: 'terralove',
    title: 'Terralove',
    category: 'Beauty & Skincare',
    categories: ['Beauty & Skincare', 'Food & Lifestyle'],
    type: 'video',
    formatLabel: 'Brand Film',
    accent: '#F02A9B',
    filename: 'terralove.mp4',
    duration: '0:15',
    thumbnailUrl: '/videos/posters/terralove.jpg',
    thumbnailAlt: 'Terralove jar framed with citrus slices',
    posterUrl: '/videos/posters/terralove.jpg',
    mediaUrl: buildVideoUrl('terralove.mp4'),
    description:
      'Vertical brand visual film highlighting product packaging and natural warmth.',
    techStack: ['HTML5 Video', 'Brand Film'],
    featured: false,
  },
  {
    id: 'oil-sample',
    title: 'Botanical Oil Sample',
    category: 'Beauty & Skincare',
    categories: ['Beauty & Skincare', 'Product Advertisements'],
    type: 'video',
    formatLabel: 'Product Showcase',
    accent: '#2878FF',
    filename: 'oil.sample_.mp4',
    duration: '0:15',
    thumbnailUrl: '/videos/posters/oil-sample.jpg',
    thumbnailAlt: 'Close-up oil droplet splashing into a glass bowl',
    posterUrl: '/videos/posters/oil-sample.jpg',
    mediaUrl: buildVideoUrl('oil.sample_.mp4'),
    description:
      'Macro product showcase reel capturing fluid droplet motion and soft bokeh lighting.',
    techStack: ['HTML5 Video', 'Product Showcase'],
    featured: false,
  },
  {
    id: 'apex-and-beans',
    title: 'Apex and Beans',
    category: 'Food & Lifestyle',
    categories: ['Food & Lifestyle', 'Product Advertisements'],
    type: 'video',
    formatLabel: 'Brand Spot',
    accent: '#762BEE',
    filename: 'Apex and Beans.mp4',
    duration: '0:14',
    thumbnailUrl: '/videos/posters/apex-and-beans.jpg',
    thumbnailAlt: 'Apex and Beans illuminated storefront entrance',
    posterUrl: '/videos/posters/apex-and-beans.jpg',
    mediaUrl: buildVideoUrl('Apex and Beans.mp4'),
    description:
      'Vertical hospitality and coffee brand reel framed for evening atmosphere and motion.',
    techStack: ['HTML5 Video', 'Brand Film'],
    featured: false,
  },
  {
    id: 'facewash',
    title: 'Facewash Campaign',
    category: 'Beauty & Skincare',
    categories: ['Beauty & Skincare', 'Product Advertisements'],
    type: 'video',
    formatLabel: 'Skincare Reel',
    accent: '#12DDF5',
    filename: 'facewash.mp4',
    duration: '0:15',
    thumbnailUrl: '/videos/posters/facewash.jpg',
    thumbnailAlt: 'Green mango leaf face wash tube framed with wet leaves',
    posterUrl: '/videos/posters/facewash.jpg',
    mediaUrl:
      'https://raw.githubusercontent.com/Aurawebstudio/aura-web-studios/main/public/videos/facewash.mp4',
    description:
      'Vertical botanical skincare product reel framed with fresh foliage and water droplets.',
    techStack: ['HTML5 Video', 'Product Showcase'],
    featured: true,
  },
  {
    id: 'myrae-necklace',
    title: 'Myrae Necklace',
    category: 'Jewellery & Luxury',
    categories: ['Jewellery & Luxury', 'Product Advertisements'],
    type: 'video',
    formatLabel: 'Jewellery Reel',
    accent: '#F02A9B',
    filename: 'Myrae(necklace).mp4',
    duration: '0:15',
    thumbnailUrl: '/videos/posters/myrae-necklace.jpg',
    thumbnailAlt: 'Layered emerald and crystal necklace displayed on a black bust',
    posterUrl: '/videos/posters/myrae-necklace.jpg',
    mediaUrl:
      'https://raw.githubusercontent.com/Aurawebstudio/aura-web-studios/main/public/videos/Myrae%28necklace%29.mp4',
    description:
      'Vertical jewellery showcase reel highlighting layered stone detail against dark velvet.',
    techStack: ['HTML5 Video', 'Jewellery Showcase'],
    featured: true,
  },
  {
    id: 'perfume',
    title: 'Perfume Film',
    category: 'Jewellery & Luxury',
    categories: ['Jewellery & Luxury', 'Product Advertisements'],
    type: 'video',
    formatLabel: 'Fragrance Spot',
    accent: '#762BEE',
    filename: 'perfume.mp4',
    duration: '0:15',
    thumbnailUrl: '/videos/posters/perfume.jpg',
    thumbnailAlt: 'Sculpted rose glass perfume bottle with sunlit petals',
    posterUrl: '/videos/posters/perfume.jpg',
    mediaUrl:
      'https://raw.githubusercontent.com/Aurawebstudio/aura-web-studios/main/public/videos/perfume.mp4',
    description:
      'Vertical fragrance product reel showcasing sculpted glass reflection and soft natural light.',
    techStack: ['HTML5 Video', 'Product Ad'],
    featured: false,
  },
  {
    id: 'paneerito',
    title: 'Paneerito',
    category: 'Food & Lifestyle',
    categories: ['Food & Lifestyle', 'AI UGC'],
    type: 'video',
    formatLabel: 'Food Campaign',
    accent: '#B52BDF',
    filename: 'paneerito.mp4',
    duration: '0:15',
    thumbnailUrl: '/videos/posters/paneerito.jpg',
    thumbnailAlt: 'Overhead spread of baked pasta, nachos, dips, and garlic bread',
    posterUrl: '/videos/posters/paneerito.jpg',
    mediaUrl:
      'https://raw.githubusercontent.com/Aurawebstudio/aura-web-studios/main/public/videos/paneerito.mp4',
    description:
      'Vertical food campaign reel featuring overhead table styling and warm dining presentation.',
    techStack: ['HTML5 Video', 'Food Showcase'],
    featured: false,
  },
];

export const WHY_AURA_PILLARS: WhyAuraPillar[] = [
  {
    id: 'innovation',
    number: '01',
    title: 'Innovation',
    tagline: 'First-principles engineering',
    description:
      'We build custom systems from clean foundations instead of repackaging templates. Every interaction, shader, and workflow is shaped around your specific commercial goals.',
    detailPoints: [
      'Bespoke interactive 3D architecture',
      'Custom AI workflow integration',
      'Modular, maintainable TypeScript codebases',
    ],
  },
  {
    id: 'creativity',
    number: '02',
    title: 'Creative Excellence',
    tagline: 'Architectural art direction',
    description:
      'Grounded in lighting craft, typographic restraint, and spatial depth, our work turns software products into memorable luxury brand environments.',
    detailPoints: [
      'Custom lighting and signature visual systems',
      'Editorial typography and disciplined pacing',
      'Choreographed motion with physical weight',
    ],
  },
  {
    id: 'intelligent-technology',
    number: '03',
    title: 'Intelligent Technology',
    tagline: 'Practical applied AI',
    description:
      'We deploy artificial intelligence where it delivers measurable leverage—from automated campaign production and customer agents to real-time internal operations.',
    detailPoints: [
      'Human-in-the-loop safety guardrails',
      'Seamless CRM and API orchestration',
      'Fast, localized AI video ad pipelines',
    ],
  },
  {
    id: 'digital-excellence',
    number: '04',
    title: 'Premium Digital Experiences',
    tagline: 'Performance without compromise',
    description:
      'Visual ambition means nothing if an experience stutters. We optimize geometry budgets, lazy-load 3D pipelines, and design graceful fallbacks across every screen.',
    detailPoints: [
      'Isolated, hardware-accelerated WebGL rendering',
      'Automatic fallbacks for non-WebGL devices',
      'Accessible contrast and reduced-motion support',
    ],
  },
  {
    id: 'future-focused',
    number: '05',
    title: 'Future-Focused Solutions',
    tagline: 'Architected for what comes next',
    description:
      'Digital standards evolve rapidly. We design decoupled frontends and model-agnostic AI layers so your platform adapts cleanly as new capabilities emerge.',
    detailPoints: [
      'Model-agnostic AI orchestration layers',
      'Clean component systems ready to scale',
      'Built for spatial web and modern mobile hardware',
    ],
  },
];
