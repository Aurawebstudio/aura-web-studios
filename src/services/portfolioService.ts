import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { PORTFOLIO_PROJECTS } from '../data/studioData';
import { ADMIN_EMAIL, OperationType, db, handleFirestoreError } from '../lib/firebase';
import type {
  PortfolioCategory,
  PortfolioProject,
  PortfolioProjectInput,
  PortfolioProjectType,
  ProjectStatus,
  ProjectType,
} from '../types';

const PROJECTS_COLLECTION = 'projects';

// Constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const MAX_TITLE_LENGTH = 120;
export const MAX_DESCRIPTION_LENGTH = 600;
export const MAX_URL_LENGTH = 500;
export const MAX_DURATION_LENGTH = 20;
export const MAX_FORMAT_LABEL_LENGTH = 40;
export const MAX_CATEGORIES = 6;
export const MAX_TECH_STACK = 12;
export const MAX_TECH_ITEM_LENGTH = 60;
export const MAX_SORT_ORDER = 100000;

export const DOC_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
export const MEDIA_URL_REGEX = /^(|\/[^/\s][^\s]*|https:\/\/[^\s]+)$/;
export const WEBSITE_URL_REGEX = /^(|https:\/\/[^\s]+)$/;
export const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

export const ALL_PROJECT_TYPES: ProjectType[] = [
  'AI UGC Videos',
  'Product Advertisements',
  'Websites',
  'AI Solutions',
  'Mobile Applications',
  'Creative Experiments',
];

export const ALL_CATEGORIES: PortfolioCategory[] = [
  'AI UGC',
  'Product Advertisements',
  'Beauty & Skincare',
  'Jewellery & Luxury',
  'Food & Lifestyle',
  'Websites',
  'AI Solutions',
  'Mobile Applications',
  'Creative Experiments',
];

export const AURORA_ACCENTS = [
  '#12DDF5',
  '#2878FF',
  '#762BEE',
  '#B52BDF',
  '#F02A9B',
] as const;

/**
 * UI convenience guard — real access control is strictly enforced by firestore.rules.
 */
export function isAuthorizedAdmin(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified === true &&
      user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
}

export function inferProjectType(project: PortfolioProject): ProjectType {
  if (project.projectType) return project.projectType;
  if (project.categories?.includes('AI UGC') && project.category !== 'Jewellery & Luxury') {
    return 'AI UGC Videos';
  }
  if (project.type === 'website') return 'Websites';
  if (project.type === 'ai-solution') return 'AI Solutions';
  return 'Product Advertisements';
}

function mapProjectTypeToLegacyType(
  projectType: ProjectType,
  hasVideo: boolean
): PortfolioProjectType {
  if (hasVideo || projectType === 'AI UGC Videos' || projectType === 'Product Advertisements') {
    return 'video';
  }
  if (projectType === 'AI Solutions') return 'ai-solution';
  return 'website';
}

export function getNormalizedStaticProjects(): PortfolioProject[] {
  return PORTFOLIO_PROJECTS.map((item, idx) => ({
    ...item,
    projectType: inferProjectType(item),
    categories:
      item.categories && item.categories.length > 0 ? item.categories : [item.category],
    videoUrl: item.videoUrl || item.mediaUrl || '',
    websiteUrl: item.websiteUrl || item.projectUrl || '',
    thumbnailUrl: item.posterUrl || item.thumbnailUrl || '',
    posterUrl: item.posterUrl || item.thumbnailUrl || '',
    status: 'published',
    sortOrder: idx * 10,
  }));
}

export function slugifyProjectId(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  const suffix = Math.random().toString(36).slice(2, 7);
  const candidate = base ? `${base}-${suffix}` : `project-${Date.now()}`;
  return candidate.slice(0, 120);
}

export function validateProjectInput(input: PortfolioProjectInput): string | null {
  const title = input.title.trim();
  const description = input.description.trim();
  const videoUrl = input.videoUrl.trim();
  const websiteUrl = input.websiteUrl.trim();
  const thumbnailUrl = input.thumbnailUrl.trim();

  if (!title || title.length > MAX_TITLE_LENGTH) {
    return `Title is required and must be 1–${MAX_TITLE_LENGTH} characters.`;
  }
  if (!ALL_PROJECT_TYPES.includes(input.projectType)) {
    return 'Please select a valid project type.';
  }
  if (!ALL_CATEGORIES.includes(input.category)) {
    return 'Please select a valid primary category.';
  }
  if (!description || description.length > MAX_DESCRIPTION_LENGTH) {
    return `Description is required and must be 1–${MAX_DESCRIPTION_LENGTH} characters.`;
  }
  if (videoUrl.length > MAX_URL_LENGTH || !MEDIA_URL_REGEX.test(videoUrl)) {
    return 'Video URL must be empty, a root-relative path (/videos/...), or an https:// URL.';
  }
  if (websiteUrl.length > MAX_URL_LENGTH || !WEBSITE_URL_REGEX.test(websiteUrl)) {
    return 'Website URL must be empty or start with https://.';
  }
  if (thumbnailUrl.length > MAX_URL_LENGTH || !MEDIA_URL_REGEX.test(thumbnailUrl)) {
    return 'Thumbnail URL must be empty, a root-relative path (/videos/posters/...), or an https:// URL.';
  }
  if (input.duration.trim().length > MAX_DURATION_LENGTH) {
    return `Duration must be ${MAX_DURATION_LENGTH} characters or fewer.`;
  }
  if (input.formatLabel.trim().length > MAX_FORMAT_LABEL_LENGTH) {
    return `Format label must be ${MAX_FORMAT_LABEL_LENGTH} characters or fewer.`;
  }
  if (input.accent.trim() && !HEX_COLOR_REGEX.test(input.accent.trim())) {
    return 'Accent must be a valid 6-digit hex color (e.g. #12DDF5).';
  }
  if (input.techStack.length > MAX_TECH_STACK) {
    return `Technology stack is limited to ${MAX_TECH_STACK} items.`;
  }
  if (input.categories.length > MAX_CATEGORIES) {
    return `Please select up to ${MAX_CATEGORIES} filter categories.`;
  }
  if (
    typeof input.sortOrder !== 'number' ||
    Number.isNaN(input.sortOrder) ||
    input.sortOrder < 0 ||
    input.sortOrder > MAX_SORT_ORDER
  ) {
    return `Sort order must be a number between 0 and ${MAX_SORT_ORDER}.`;
  }
  return null;
}

function sanitizePayload(input: PortfolioProjectInput) {
  const title = input.title.trim().slice(0, MAX_TITLE_LENGTH);
  const description = input.description.trim().slice(0, MAX_DESCRIPTION_LENGTH);
  const videoUrl = input.videoUrl.trim().slice(0, MAX_URL_LENGTH);
  const websiteUrl = input.websiteUrl.trim().slice(0, MAX_URL_LENGTH);
  const thumbnailUrl = input.thumbnailUrl.trim().slice(0, MAX_URL_LENGTH);
  const duration = input.duration.trim().slice(0, MAX_DURATION_LENGTH);
  const formatLabel = input.formatLabel.trim().slice(0, MAX_FORMAT_LABEL_LENGTH);
  const accent = HEX_COLOR_REGEX.test(input.accent.trim())
    ? input.accent.trim()
    : '#12DDF5';

  const uniqueCategories = Array.from(
    new Set<PortfolioCategory>([input.category, ...input.categories])
  )
    .filter((c) => ALL_CATEGORIES.includes(c))
    .slice(0, MAX_CATEGORIES);

  const techStack = Array.from(
    new Set(
      input.techStack
        .map((t) => t.trim().slice(0, MAX_TECH_ITEM_LENGTH))
        .filter(Boolean)
    )
  ).slice(0, MAX_TECH_STACK);

  return {
    title,
    projectType: input.projectType,
    category: input.category,
    categories: uniqueCategories,
    description,
    videoUrl,
    websiteUrl,
    thumbnailUrl,
    techStack,
    duration,
    formatLabel,
    accent,
    featured: Boolean(input.featured),
    status: input.status === 'draft' ? 'draft' : 'published',
    sortOrder: Math.max(0, Math.min(MAX_SORT_ORDER, Math.round(input.sortOrder))),
  } as const;
}

function mapDocToProject(id: string, data: Record<string, unknown>): PortfolioProject {
  const projectType = (ALL_PROJECT_TYPES.includes(data.projectType as ProjectType)
    ? data.projectType
    : 'Product Advertisements') as ProjectType;
  const category = (ALL_CATEGORIES.includes(data.category as PortfolioCategory)
    ? data.category
    : 'Product Advertisements') as PortfolioCategory;
  const rawCats = Array.isArray(data.categories)
    ? data.categories.filter((c): c is PortfolioCategory =>
        ALL_CATEGORIES.includes(c as PortfolioCategory)
      )
    : [];
  const videoUrl = typeof data.videoUrl === 'string' ? data.videoUrl : '';
  const websiteUrl = typeof data.websiteUrl === 'string' ? data.websiteUrl : '';
  const thumbnailUrl = typeof data.thumbnailUrl === 'string' ? data.thumbnailUrl : '';
  const techStack = Array.isArray(data.techStack)
    ? data.techStack.filter((t): t is string => typeof t === 'string')
    : [];

  return {
    id,
    title: typeof data.title === 'string' ? data.title : 'Untitled Project',
    projectType,
    category,
    categories: rawCats.length > 0 ? rawCats : [category],
    type: mapProjectTypeToLegacyType(projectType, Boolean(videoUrl)),
    formatLabel:
      typeof data.formatLabel === 'string' && data.formatLabel
        ? data.formatLabel
        : projectType,
    accent:
      typeof data.accent === 'string' && HEX_COLOR_REGEX.test(data.accent)
        ? data.accent
        : '#12DDF5',
    duration: typeof data.duration === 'string' ? data.duration : '',
    thumbnailUrl,
    posterUrl: thumbnailUrl,
    thumbnailAlt: typeof data.title === 'string' ? `${data.title} preview` : 'Project preview',
    mediaUrl: videoUrl,
    videoUrl,
    websiteUrl,
    projectUrl: websiteUrl,
    description: typeof data.description === 'string' ? data.description : '',
    techStack,
    featured: Boolean(data.featured),
    status: data.status === 'draft' ? 'draft' : 'published',
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
    authorId: typeof data.authorId === 'string' ? data.authorId : undefined,
  };
}

/**
 * Public read — queries ONLY status == 'published' (enforced server-side by firestore.rules).
 * Sorts client-side by sortOrder to avoid requiring a composite index on first deploy.
 * Gracefully falls back to the 12 verified static reels if Firestore is empty or unavailable.
 */
export async function fetchPublishedProjects(): Promise<{
  projects: PortfolioProject[];
  source: 'firestore' | 'fallback';
}> {
  try {
    const q = query(
      collection(db, PROJECTS_COLLECTION),
      where('status', '==', 'published'),
      limit(100)
    );
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return { projects: getNormalizedStaticProjects(), source: 'fallback' };
    }

    const items = snapshot.docs
      .map((snap) => mapDocToProject(snap.id, snap.data() as Record<string, unknown>))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    return { projects: items, source: 'firestore' };
  } catch (error) {
    console.warn('Using static showreel fallback (Firestore unavailable):', error);
    return { projects: getNormalizedStaticProjects(), source: 'fallback' };
  }
}

/**
 * Admin-only read — returns both published and draft projects ordered by sortOrder.
 */
export async function fetchAllProjectsForAdmin(): Promise<PortfolioProject[]> {
  try {
    const q = query(collection(db, PROJECTS_COLLECTION), limit(100));
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((snap) => mapDocToProject(snap.id, snap.data() as Record<string, unknown>))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PROJECTS_COLLECTION);
  }
}

export async function createProject(
  input: PortfolioProjectInput,
  authorId: string
): Promise<string> {
  const validationError = validateProjectInput(input);
  if (validationError) {
    throw new Error(validationError);
  }
  const cleanId =
    input.id && DOC_ID_REGEX.test(input.id) ? input.id : slugifyProjectId(input.title);
  const payload = sanitizePayload(input);
  const path = `${PROJECTS_COLLECTION}/${cleanId}`;

  try {
    await setDoc(doc(db, PROJECTS_COLLECTION, cleanId), {
      ...payload,
      authorId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return cleanId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProject(
  projectId: string,
  input: PortfolioProjectInput
): Promise<void> {
  const validationError = validateProjectInput(input);
  if (validationError) {
    throw new Error(validationError);
  }
  if (!DOC_ID_REGEX.test(projectId)) {
    throw new Error('Invalid project ID.');
  }
  const payload = sanitizePayload(input);
  const path = `${PROJECTS_COLLECTION}/${projectId}`;

  try {
    await updateDoc(doc(db, PROJECTS_COLLECTION, projectId), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleProjectStatus(
  projectId: string,
  status: ProjectStatus
): Promise<void> {
  const path = `${PROJECTS_COLLECTION}/${projectId}`;
  try {
    await updateDoc(doc(db, PROJECTS_COLLECTION, projectId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleProjectFeatured(
  projectId: string,
  featured: boolean
): Promise<void> {
  const path = `${PROJECTS_COLLECTION}/${projectId}`;
  try {
    await updateDoc(doc(db, PROJECTS_COLLECTION, projectId), {
      featured,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function swapProjectOrder(
  first: PortfolioProject,
  second: PortfolioProject
): Promise<void> {
  const firstOrder = first.sortOrder ?? 0;
  const secondOrder = second.sortOrder ?? 0;
  const nextFirstOrder = firstOrder === secondOrder ? secondOrder + 10 : secondOrder;
  const nextSecondOrder = firstOrder === secondOrder ? firstOrder : firstOrder;

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, PROJECTS_COLLECTION, first.id), {
      sortOrder: Math.max(0, Math.min(MAX_SORT_ORDER, nextFirstOrder)),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, PROJECTS_COLLECTION, second.id), {
      sortOrder: Math.max(0, Math.min(MAX_SORT_ORDER, nextSecondOrder)),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PROJECTS_COLLECTION);
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  const path = `${PROJECTS_COLLECTION}/${projectId}`;
  try {
    await deleteDoc(doc(db, PROJECTS_COLLECTION, projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Explicit admin-only one-time import of the 12 existing verified portfolio videos
 * (8 local /videos/*.mp4 + 4 GitHub raw HTTPS URLs + 12 real poster JPEGs).
 */
export async function seedInitialShowreel(authorId: string): Promise<number> {
  const staticItems = getNormalizedStaticProjects();
  try {
    const batch = writeBatch(db);
    for (const item of staticItems) {
      const payload = sanitizePayload({
        title: item.title,
        projectType: item.projectType || inferProjectType(item),
        category: item.category,
        categories: item.categories || [item.category],
        description: item.description,
        videoUrl: item.videoUrl || item.mediaUrl || '',
        websiteUrl: item.websiteUrl || item.projectUrl || '',
        thumbnailUrl: item.posterUrl || item.thumbnailUrl || '',
        techStack: item.techStack || [],
        duration: item.duration || '',
        formatLabel: item.formatLabel || '',
        accent: item.accent || '#12DDF5',
        featured: Boolean(item.featured),
        status: 'published',
        sortOrder: item.sortOrder ?? 0,
      });
      batch.set(doc(db, PROJECTS_COLLECTION, item.id), {
        ...payload,
        authorId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return staticItems.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PROJECTS_COLLECTION);
  }
}
