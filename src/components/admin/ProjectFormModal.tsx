import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Camera,
  Check,
  Copy,
  Download,
  Plus,
  RefreshCw,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  ALL_PROJECT_TYPES,
  AURORA_ACCENTS,
  MAX_CATEGORIES,
  MAX_DESCRIPTION_LENGTH,
  MAX_TECH_STACK,
  MAX_TITLE_LENGTH,
  validateProjectInput,
} from '../../services/portfolioService';
import type {
  PortfolioCategory,
  PortfolioProject,
  PortfolioProjectInput,
  ProjectStatus,
  ProjectType,
} from '../../types';

interface ProjectFormModalProps {
  project: PortfolioProject | null;
  defaultSortOrder: number;
  saving: boolean;
  onClose: () => void;
  onSubmit: (input: PortfolioProjectInput) => Promise<void>;
}

const MAX_THUMBNAIL_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;

interface SelectedThumbnailFile {
  file: File;
  previewUrl: string;
  suggestedFilename: string;
  localPath: string;
}

const getFileExtension = (filename: string): string => {
  const lastDot = filename.lastIndexOf('.');
  return lastDot === -1 ? '' : filename.slice(lastDot).toLowerCase();
};

const getNormalizedImageExtension = (file: File): string | null => {
  const ext = getFileExtension(file.name);
  if ((ALLOWED_IMAGE_EXTENSIONS as readonly string[]).includes(ext)) {
    return ext;
  }
  if (file.type === 'image/png') return '.png';
  if (file.type === 'image/webp') return '.webp';
  if (file.type === 'image/jpeg') return '.jpg';
  return null;
};

const buildSanitizedPosterFilename = (projectTitle: string, file: File): string => {
  const ext = getNormalizedImageExtension(file) || '.jpg';
  const rawBase =
    projectTitle.trim() || file.name.slice(0, Math.max(0, file.name.lastIndexOf('.')));
  const slug = rawBase
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${slug || 'thumbnail'}${ext}`;
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const DEFAULT_FORM: Omit<PortfolioProjectInput, 'sortOrder'> = {
  title: '',
  projectType: 'AI UGC Videos',
  category: 'AI UGC',
  categories: ['AI UGC'],
  description: '',
  videoUrl: '',
  websiteUrl: '',
  thumbnailUrl: '',
  techStack: [],
  duration: '',
  formatLabel: '',
  accent: '#12DDF5',
  featured: false,
  status: 'draft',
};

export const ProjectFormModal: React.FC<ProjectFormModalProps> = ({
  project,
  defaultSortOrder,
  saving,
  onClose,
  onSubmit,
}) => {
  const [form, setForm] = useState<PortfolioProjectInput>(() =>
    project
      ? {
          id: project.id,
          title: project.title,
          projectType: project.projectType || 'Product Advertisements',
          category: project.category,
          categories:
            project.categories && project.categories.length > 0
              ? project.categories
              : [project.category],
          description: project.description,
          videoUrl: project.videoUrl || project.mediaUrl || '',
          websiteUrl: project.websiteUrl || project.projectUrl || '',
          thumbnailUrl: project.posterUrl || project.thumbnailUrl || '',
          techStack: project.techStack || [],
          duration: project.duration || '',
          formatLabel: project.formatLabel || '',
          accent: project.accent || '#12DDF5',
          featured: Boolean(project.featured),
          status: project.status === 'draft' ? 'draft' : 'published',
          sortOrder: project.sortOrder ?? defaultSortOrder,
        }
      : { ...DEFAULT_FORM, sortOrder: defaultSortOrder }
  );

  const [techDraft, setTechDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  const initialThumbnailUrl = project ? project.posterUrl || project.thumbnailUrl || '' : '';

  // Local thumbnail image selection state (preview-only; never written as binary/base64/blob to Firestore)
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedThumbnail, setSelectedThumbnail] = useState<SelectedThumbnailFile | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copiedDestination, setCopiedDestination] = useState(false);
  const [urlPreviewFailed, setUrlPreviewFailed] = useState(false);

  // Browser-based poster frame capture state (no cloud uploads or Firestore blobs)
  const [captureTime, setCaptureTime] = useState(2);
  const [capturing, setCapturing] = useState(false);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [captureNote, setCaptureNote] = useState<string | null>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, saving]);

  useEffect(() => {
    const previewUrl = selectedThumbnail?.previewUrl;
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [selectedThumbnail?.previewUrl]);

  useEffect(() => {
    setUrlPreviewFailed(false);
  }, [form.thumbnailUrl]);

  const handleTriggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleThumbnailFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input value so re-selecting the exact same file still fires onChange.
    e.target.value = '';
    if (!file) return;

    setUploadError(null);
    setError(null);
    setCopiedDestination(false);

    const ext = getFileExtension(file.name);
    const hasValidExtension = (ALLOWED_IMAGE_EXTENSIONS as readonly string[]).includes(ext);
    const hasValidMime = !file.type || ALLOWED_IMAGE_TYPES.has(file.type);

    if (!hasValidExtension || !hasValidMime) {
      setUploadError(
        'Unsupported file type. Please choose a JPG, JPEG, PNG, or WEBP image.'
      );
      return;
    }

    if (file.size <= 0) {
      setUploadError('The selected file appears to be empty. Please choose a valid image.');
      return;
    }

    if (file.size > MAX_THUMBNAIL_BYTES) {
      setUploadError(
        `Image is ${formatFileSize(file.size)}. Maximum allowed size is 5 MB.`
      );
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    const suggestedFilename = buildSanitizedPosterFilename(form.title, file);
    const localPath = `/videos/posters/${suggestedFilename}`;

    setSelectedThumbnail({
      file,
      previewUrl,
      suggestedFilename,
      localPath,
    });
  };

  const handleRemoveSelectedThumbnail = () => {
    setSelectedThumbnail(null);
    setUploadError(null);
    setCopiedDestination(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleApplyLocalPath = () => {
    if (!selectedThumbnail) return;
    setForm((prev) => ({ ...prev, thumbnailUrl: selectedThumbnail.localPath }));
    setError(null);
  };

  const handleCopyDestinationPath = async () => {
    if (!selectedThumbnail) return;
    const repoPath = `public/videos/posters/${selectedThumbnail.suggestedFilename}`;
    try {
      await navigator.clipboard.writeText(repoPath);
      setCopiedDestination(true);
      window.setTimeout(() => setCopiedDestination(false), 2400);
    } catch {
      setUploadError(
        `Clipboard access was blocked. Manually copy destination path: ${repoPath}`
      );
    }
  };

  const toggleCategory = (cat: PortfolioCategory) => {
    setForm((prev) => {
      const exists = prev.categories.includes(cat);
      if (exists) {
        if (prev.categories.length <= 1) return prev;
        const next = prev.categories.filter((c) => c !== cat);
        const nextPrimary = next.includes(prev.category) ? prev.category : next[0];
        return { ...prev, category: nextPrimary, categories: next };
      }
      if (prev.categories.length >= MAX_CATEGORIES) return prev;
      return { ...prev, categories: [...prev.categories, cat] };
    });
  };

  const addTechTag = () => {
    const cleaned = techDraft.trim();
    if (!cleaned) return;
    if (form.techStack.length >= MAX_TECH_STACK) return;
    if (!form.techStack.includes(cleaned)) {
      setForm((prev) => ({ ...prev, techStack: [...prev.techStack, cleaned] }));
    }
    setTechDraft('');
  };

  const removeTechTag = (tag: string) => {
    setForm((prev) => ({
      ...prev,
      techStack: prev.techStack.filter((t) => t !== tag),
    }));
  };

  const handleCaptureFrame = async () => {
    const url = form.videoUrl.trim();
    if (!url) {
      setCaptureNote('Enter a video URL first to capture a poster frame.');
      return;
    }

    setCapturing(true);
    setCaptureNote(null);
    setCapturedPreview(null);

    try {
      const video = document.createElement('video');
      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.src = url;

      await new Promise<void>((resolve, reject) => {
        const timeout = window.setTimeout(
          () => reject(new Error('Timed out loading video metadata.')),
          12000
        );
        video.onloadedmetadata = () => {
          window.clearTimeout(timeout);
          resolve();
        };
        video.onerror = () => {
          window.clearTimeout(timeout);
          reject(new Error('Unable to read video frames (check URL or CORS headers).'));
        };
      });

      const targetSec = Math.min(
        Math.max(0, captureTime),
        Math.max(0, (video.duration || 1) - 0.1)
      );

      await new Promise<void>((resolve, reject) => {
        const timeout = window.setTimeout(
          () => reject(new Error('Timed out seeking video frame.')),
          12000
        );
        video.onseeked = () => {
          window.clearTimeout(timeout);
          resolve();
        };
        video.onerror = () => {
          window.clearTimeout(timeout);
          reject(new Error('Failed to seek to the requested frame.'));
        };
        video.currentTime = targetSec;
      });

      const maxDim = 960;
      const vw = video.videoWidth || 720;
      const vh = video.videoHeight || 1280;
      const scale = Math.min(1, maxDim / Math.max(vw, vh));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(vw * scale);
      canvas.height = Math.round(vh * scale);

      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context unavailable in this browser.');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
      setCapturedPreview(dataUrl);
      const mins = Math.floor((video.duration || 0) / 60);
      const secs = Math.round((video.duration || 0) % 60);
      if (!form.duration && video.duration > 0) {
        setForm((prev) => ({
          ...prev,
          duration: `${mins}:${String(secs).padStart(2, '0')}`,
        }));
      }
      setCaptureNote(
        'Frame captured locally. Download the JPEG, place it in public/videos/posters/ (or your CDN), and paste its URL above.'
      );
    } catch (err) {
      setCaptureNote(
        err instanceof Error
          ? err.message
          : 'Could not capture frame due to browser CORS restrictions.'
      );
    } finally {
      setCapturing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (selectedThumbnail) {
      const trimmedUrl = form.thumbnailUrl.trim();
      const usingSelectedLocalPath = trimmedUrl === selectedThumbnail.localPath;
      const usingNewHttpsUrl =
        trimmedUrl.startsWith('https://') && trimmedUrl !== initialThumbnailUrl.trim();

      if (!usingSelectedLocalPath && !usingNewHttpsUrl) {
        setError(
          'A local thumbnail image is currently selected for preview only and has not been assigned a permanent path yet. Click "Use Local Path" (and place the downloaded file in public/videos/posters/), enter a new public https:// image URL, or click "Remove" to keep the previous thumbnail.'
        );
        return;
      }
    }

    const validationError = validateProjectInput(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      await onSubmit(form);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save project.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => !saving && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-3 backdrop-blur-md sm:p-6"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-form-title"
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="aurora-hairline flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-[#11111F]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0D0D18] px-6 py-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#12DDF5] uppercase">
              {project ? 'Edit Project' : 'New Project'}
            </p>
            <h2
              id="project-form-title"
              className="mt-0.5 font-display text-xl font-bold text-white"
            >
              {project ? project.title : 'Add Portfolio Entry'}
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close project form"
            disabled={saving}
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#080810] text-white transition-colors hover:border-[#F02A9B] hover:text-[#F02A9B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6">
          {error && (
            <div className="mb-5 rounded-xl border border-[#F02A9B]/45 bg-[#F02A9B]/10 px-4 py-3 text-sm text-white">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Title */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] text-[#B8B8C8] uppercase">
                Project Title *
              </label>
              <input
                type="text"
                required
                maxLength={MAX_TITLE_LENGTH}
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Luxury Watch Campaign"
                className="w-full rounded-lg border border-white/15 bg-[#080810] px-3.5 py-2.5 text-sm text-white placeholder:text-[#B8B8C8]/40 focus:border-[#12DDF5] focus:outline-none"
              />
            </div>

            {/* Project Type */}
            <div>
              <label className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] text-[#B8B8C8] uppercase">
                Project Type *
              </label>
              <select
                value={form.projectType}
                onChange={(e) =>
                  setForm((p) => ({ ...p, projectType: e.target.value as ProjectType }))
                }
                className="w-full rounded-lg border border-white/15 bg-[#080810] px-3.5 py-2.5 text-sm text-white focus:border-[#12DDF5] focus:outline-none"
              >
                {ALL_PROJECT_TYPES.map((type) => (
                  <option key={type} value={type} className="bg-[#080810]">
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Primary Category */}
            <div>
              <label className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] text-[#B8B8C8] uppercase">
                Primary Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => {
                  const nextCat = e.target.value as PortfolioCategory;
                  setForm((p) => ({
                    ...p,
                    category: nextCat,
                    categories: p.categories.includes(nextCat)
                      ? p.categories
                      : [nextCat, ...p.categories].slice(0, MAX_CATEGORIES),
                  }));
                }}
                className="w-full rounded-lg border border-white/15 bg-[#080810] px-3.5 py-2.5 text-sm text-white focus:border-[#12DDF5] focus:outline-none"
              >
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-[#080810]">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Multi-category Filter Tags */}
            <div className="sm:col-span-2">
              <label className="mb-2 block font-mono text-[11px] tracking-[0.12em] text-[#B8B8C8] uppercase">
                Filter Categories ({form.categories.length}/{MAX_CATEGORIES})
              </label>
              <div className="flex flex-wrap gap-2">
                {ALL_CATEGORIES.map((cat) => {
                  const active = form.categories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className={`rounded-lg border px-3 py-1.5 font-display text-xs transition-colors ${
                        active
                          ? 'border-[#12DDF5]/70 bg-[#12DDF5]/15 text-white'
                          : 'border-white/12 bg-[#080810] text-[#B8B8C8] hover:border-white/30 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Short Description */}
            <div className="sm:col-span-2">
              <div className="mb-1.5 flex items-center justify-between">
                <label className="font-mono text-[11px] tracking-[0.12em] text-[#B8B8C8] uppercase">
                  Short Description *
                </label>
                <span className="font-mono text-[10px] tabular-nums text-[#B8B8C8]/60">
                  {form.description.length}/{MAX_DESCRIPTION_LENGTH}
                </span>
              </div>
              <textarea
                required
                rows={3}
                maxLength={MAX_DESCRIPTION_LENGTH}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Concise factual summary of the project..."
                className="w-full resize-none rounded-lg border border-white/15 bg-[#080810] px-3.5 py-2.5 text-sm text-white placeholder:text-[#B8B8C8]/40 focus:border-[#12DDF5] focus:outline-none"
              />
            </div>

            {/* Video URL */}
            <div>
              <label className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] text-[#B8B8C8] uppercase">
                Video URL (Optional)
              </label>
              <input
                type="text"
                value={form.videoUrl}
                onChange={(e) => setForm((p) => ({ ...p, videoUrl: e.target.value }))}
                placeholder="/videos/example.mp4 or https://..."
                className="w-full rounded-lg border border-white/15 bg-[#080810] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-[#B8B8C8]/40 focus:border-[#12DDF5] focus:outline-none"
              />
            </div>

            {/* Website URL */}
            <div>
              <label className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] text-[#B8B8C8] uppercase">
                Website / Live URL (Optional)
              </label>
              <input
                type="text"
                value={form.websiteUrl}
                onChange={(e) => setForm((p) => ({ ...p, websiteUrl: e.target.value }))}
                placeholder="https://example.com"
                className="w-full rounded-lg border border-white/15 bg-[#080810] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-[#B8B8C8]/40 focus:border-[#12DDF5] focus:outline-none"
              />
            </div>

            {/* Thumbnail / Poster Image Upload & URL */}
            <div className="sm:col-span-2">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span
                  id="project-thumbnail-heading"
                  className="font-mono text-[11px] tracking-[0.12em] text-[#B8B8C8] uppercase"
                >
                  Thumbnail / Poster Image
                </span>
                <span className="font-mono text-[10px] text-[#B8B8C8]/65">
                  JPG, JPEG, PNG or WEBP · Max 5 MB
                </span>
              </div>

              {/* Hidden accessible file input */}
              <input
                ref={fileInputRef}
                id="project-thumbnail-file"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleThumbnailFileChange}
                className="sr-only"
                aria-label="Select thumbnail image file from computer"
                aria-describedby={
                  uploadError
                    ? 'thumbnail-upload-help thumbnail-upload-error'
                    : 'thumbnail-upload-help'
                }
              />

              {/* Direct Thumbnail Upload Control Bar */}
              <div className="rounded-xl border border-white/12 bg-[#0D0D18] p-3.5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <button
                      type="button"
                      onClick={handleTriggerFilePicker}
                      disabled={saving}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#12DDF5]/60 bg-[#12DDF5]/12 px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:border-[#12DDF5] hover:bg-[#12DDF5]/20 focus-visible:ring-2 focus-visible:ring-[#12DDF5] focus-visible:outline-none disabled:opacity-50 sm:w-auto"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#12DDF5]" />
                      <span>{selectedThumbnail ? 'Replace Thumbnail' : 'Upload Thumbnail'}</span>
                    </button>
                  </div>
                  <p
                    id="thumbnail-upload-help"
                    className="text-xs leading-relaxed text-[#B8B8C8]/80 sm:text-right"
                  >
                    Previews instantly in your browser. Files are never stored as base64 in
                    Firestore.
                  </p>
                </div>

                {/* Validation / Upload Error */}
                {uploadError && (
                  <div
                    id="thumbnail-upload-error"
                    role="alert"
                    aria-live="polite"
                    className="mt-3 flex items-start gap-2 rounded-lg border border-[#F02A9B]/45 bg-[#F02A9B]/10 px-3 py-2 text-xs text-white"
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F02A9B]" />
                    <span>{uploadError}</span>
                  </div>
                )}

                {/* Instant Local File Preview Card */}
                {selectedThumbnail && (
                  <div className="mt-3.5 rounded-xl border border-[#12DDF5]/35 bg-[#080810] p-3.5">
                    <div className="flex flex-col gap-4 sm:flex-row">
                      <img
                        src={selectedThumbnail.previewUrl}
                        alt={`Selected thumbnail preview for ${selectedThumbnail.file.name}`}
                        className="h-36 w-full shrink-0 rounded-lg border border-white/15 bg-[#0D0D18] object-contain sm:h-32 sm:w-28"
                      />

                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate font-mono text-xs font-medium text-white">
                                {selectedThumbnail.file.name}
                              </p>
                              <p className="mt-0.5 font-mono text-[10px] text-[#B8B8C8]/75">
                                {(selectedThumbnail.file.type || 'image').replace('image/', '').toUpperCase()}{' '}
                                · {formatFileSize(selectedThumbnail.file.size)}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={handleTriggerFilePicker}
                                disabled={saving}
                                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#11111F] px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] text-[#B8B8C8] uppercase transition-colors hover:border-[#12DDF5]/60 hover:text-white focus-visible:ring-2 focus-visible:ring-[#12DDF5] focus-visible:outline-none"
                              >
                                <RefreshCw className="h-3 w-3" />
                                <span>Replace</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleRemoveSelectedThumbnail}
                                disabled={saving}
                                aria-label="Remove selected thumbnail image"
                                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#11111F] px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] text-[#B8B8C8] uppercase transition-colors hover:border-[#F02A9B]/60 hover:text-[#F02A9B] focus-visible:ring-2 focus-visible:ring-[#F02A9B] focus-visible:outline-none"
                              >
                                <Trash2 className="h-3 w-3" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>

                          {/* Honest Hosting Status Banner */}
                          <div
                            role="status"
                            aria-live="polite"
                            className="mt-2.5 rounded-lg border border-amber-400/35 bg-amber-400/10 px-3 py-2 text-[11px] leading-relaxed text-amber-100"
                          >
                            <span className="font-semibold text-amber-300">
                              Local preview only — not publicly hosted yet.
                            </span>{' '}
                            To make this image visible to visitors without paid storage, download
                            the renamed file below, add it to{' '}
                            <code className="rounded bg-black/35 px-1 py-0.5 font-mono text-[10px] text-amber-200">
                              public/videos/posters/{selectedThumbnail.suggestedFilename}
                            </code>{' '}
                            (via GitHub push/redeploy), then click{' '}
                            <strong className="text-white">Use Local Path</strong>. Or upload it to
                            a public HTTPS image host and paste that URL below.
                          </div>
                        </div>

                        {/* Local Project Asset Workflow Actions */}
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={selectedThumbnail.previewUrl}
                            download={selectedThumbnail.suggestedFilename}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#12DDF5]/45 bg-[#11111F] px-3 py-1.5 font-mono text-[10px] tracking-[0.08em] text-[#12DDF5] uppercase transition-colors hover:border-[#12DDF5] hover:bg-[#12DDF5]/10 focus-visible:ring-2 focus-visible:ring-[#12DDF5] focus-visible:outline-none"
                          >
                            <Download className="h-3 w-3" />
                            <span>Download File</span>
                          </a>

                          <button
                            type="button"
                            onClick={handleApplyLocalPath}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[10px] tracking-[0.08em] uppercase transition-colors focus-visible:ring-2 focus-visible:ring-[#12DDF5] focus-visible:outline-none ${
                              form.thumbnailUrl.trim() === selectedThumbnail.localPath
                                ? 'border-emerald-400/60 bg-emerald-400/15 text-emerald-200'
                                : 'border-[#762BEE]/60 bg-[#762BEE]/15 text-white hover:border-[#12DDF5]'
                            }`}
                          >
                            <Check className="h-3 w-3" />
                            <span>
                              {form.thumbnailUrl.trim() === selectedThumbnail.localPath
                                ? 'Local Path Set'
                                : 'Use Local Path'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={handleCopyDestinationPath}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#11111F] px-3 py-1.5 font-mono text-[10px] tracking-[0.08em] text-[#B8B8C8] uppercase transition-colors hover:border-white/35 hover:text-white focus-visible:ring-2 focus-visible:ring-[#12DDF5] focus-visible:outline-none"
                          >
                            {copiedDestination ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-300" />
                                <span className="text-emerald-200">Path Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Copy Repo Path</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Alternative Hosted Thumbnail / Poster Image URL Input */}
              <div className="mt-3">
                <label
                  htmlFor="project-thumbnail-url"
                  className="mb-1.5 block font-mono text-[10px] tracking-[0.1em] text-[#B8B8C8]/80 uppercase"
                >
                  Or Paste Hosted Thumbnail URL / Local Asset Path
                </label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <div className="flex-1">
                    <input
                      id="project-thumbnail-url"
                      type="text"
                      value={form.thumbnailUrl}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, thumbnailUrl: e.target.value }))
                      }
                      placeholder="/videos/posters/example.jpg or https://..."
                      className="w-full rounded-lg border border-white/15 bg-[#080810] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-[#B8B8C8]/40 focus:border-[#12DDF5] focus:outline-none"
                    />
                    {form.thumbnailUrl.trim() && urlPreviewFailed && (
                      <p className="mt-1.5 text-[11px] text-amber-200/90">
                        {form.thumbnailUrl.trim().startsWith('/videos/posters/')
                          ? `Not found yet at ${form.thumbnailUrl.trim()}. This is expected until the file is added to public/videos/posters/ and redeployed.`
                          : 'Could not preview this URL yet. Double-check the link and public access.'}
                      </p>
                    )}
                  </div>
                  {form.thumbnailUrl.trim() && !urlPreviewFailed && (
                    <img
                      src={form.thumbnailUrl.trim()}
                      alt="Current saved thumbnail URL preview"
                      onError={() => setUrlPreviewFailed(true)}
                      className="h-20 w-16 shrink-0 rounded-lg border border-white/15 bg-[#080810] object-cover"
                    />
                  )}
                </div>
              </div>

              {/* Browser-based Poster Frame Capture Helper */}
              <div className="mt-3 rounded-xl border border-white/10 bg-[#0D0D18] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Camera className="h-4 w-4 text-[#B52BDF]" />
                    <span className="font-mono text-[10px] tracking-[0.12em] text-[#B8B8C8] uppercase">
                      Poster Frame Capture (Browser)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="font-mono text-[10px] text-[#B8B8C8]">
                      Sec:
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={600}
                      step={0.5}
                      value={captureTime}
                      onChange={(e) => setCaptureTime(Number(e.target.value) || 0)}
                      className="w-16 rounded border border-white/15 bg-[#080810] px-2 py-1 font-mono text-xs text-white"
                    />
                    <button
                      type="button"
                      disabled={capturing || !form.videoUrl.trim()}
                      onClick={handleCaptureFrame}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#B52BDF]/45 bg-[#080810] px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] text-white uppercase transition-colors hover:border-[#B52BDF] disabled:opacity-40"
                    >
                      <Camera className="h-3 w-3" />
                      <span>{capturing ? 'Capturing...' : 'Capture'}</span>
                    </button>
                  </div>
                </div>

                {captureNote && (
                  <p className="mt-2 text-xs text-[#B8B8C8]">{captureNote}</p>
                )}

                {capturedPreview && (
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <img
                      src={capturedPreview}
                      alt="Captured poster frame"
                      className="h-24 w-auto rounded-lg border border-[#12DDF5]/40 object-contain"
                    />
                    <a
                      href={capturedPreview}
                      download={`${(form.title || 'poster')
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')}.jpg`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#12DDF5]/45 bg-[#080810] px-3 py-2 font-mono text-[10px] tracking-[0.1em] text-[#12DDF5] uppercase transition-colors hover:border-[#12DDF5]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download JPEG</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Duration & Format Label */}
            <div>
              <label className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] text-[#B8B8C8] uppercase">
                Duration (Optional)
              </label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
                placeholder="e.g. 0:15"
                className="w-full rounded-lg border border-white/15 bg-[#080810] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-[#B8B8C8]/40 focus:border-[#12DDF5] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] text-[#B8B8C8] uppercase">
                Format Badge (Optional)
              </label>
              <input
                type="text"
                value={form.formatLabel}
                onChange={(e) => setForm((p) => ({ ...p, formatLabel: e.target.value }))}
                placeholder="e.g. Luxury Film"
                className="w-full rounded-lg border border-white/15 bg-[#080810] px-3.5 py-2.5 text-sm text-white placeholder:text-[#B8B8C8]/40 focus:border-[#12DDF5] focus:outline-none"
              />
            </div>

            {/* Technology Stack */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] text-[#B8B8C8] uppercase">
                Technology Stack (Optional, {form.techStack.length}/{MAX_TECH_STACK})
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={techDraft}
                  onChange={(e) => setTechDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTechTag();
                    }
                  }}
                  placeholder="Add tech tag and press Enter (e.g. React, Three.js)"
                  className="flex-1 rounded-lg border border-white/15 bg-[#080810] px-3.5 py-2 text-sm text-white placeholder:text-[#B8B8C8]/40 focus:border-[#12DDF5] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addTechTag}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#080810] px-3.5 py-2 font-mono text-[11px] text-white uppercase hover:border-[#12DDF5]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
              {form.techStack.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {form.techStack.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-[#080810] px-2.5 py-1 font-mono text-[11px] text-[#B8B8C8]"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${tag}`}
                        onClick={() => removeTechTag(tag)}
                        className="text-white/50 hover:text-[#F02A9B]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Accent Color */}
            <div>
              <label className="mb-2 block font-mono text-[11px] tracking-[0.12em] text-[#B8B8C8] uppercase">
                Accent Color
              </label>
              <div className="flex items-center gap-2.5">
                {AURORA_ACCENTS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Select accent ${hex}`}
                    onClick={() => setForm((p) => ({ ...p, accent: hex }))}
                    style={{ backgroundColor: hex }}
                    className={`h-7 w-7 rounded-full transition-transform ${
                      form.accent.toLowerCase() === hex.toLowerCase()
                        ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#11111F]'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Status & Featured */}
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <label className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] text-[#B8B8C8] uppercase">
                  Visibility
                </label>
                <div className="flex rounded-lg border border-white/15 bg-[#080810] p-1">
                  {(['draft', 'published'] as ProjectStatus[]).map((statusOption) => (
                    <button
                      key={statusOption}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, status: statusOption }))}
                      className={`rounded-md px-3 py-1 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors ${
                        form.status === statusOption
                          ? statusOption === 'published'
                            ? 'bg-[#12DDF5]/20 text-[#12DDF5]'
                            : 'bg-white/15 text-white'
                          : 'text-[#B8B8C8] hover:text-white'
                      }`}
                    >
                      {statusOption}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-5">
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, featured: !p.featured }))}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors ${
                    form.featured
                      ? 'border-[#F02A9B]/60 bg-[#F02A9B]/15 text-white'
                      : 'border-white/15 bg-[#080810] text-[#B8B8C8] hover:text-white'
                  }`}
                >
                  <Star
                    className={`h-3.5 w-3.5 ${
                      form.featured ? 'fill-[#F02A9B] text-[#F02A9B]' : ''
                    }`}
                  />
                  <span>{form.featured ? 'Featured' : 'Feature'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-7 flex items-center justify-end gap-3 border-t border-white/10 pt-5">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-lg border border-white/15 bg-[#080810] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] text-[#B8B8C8] uppercase transition-colors hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#12DDF5] via-[#2878FF] to-[#762BEE] px-6 py-2.5 text-xs font-semibold tracking-[0.12em] text-white uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : project ? 'Save Changes' : 'Create Project'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};
