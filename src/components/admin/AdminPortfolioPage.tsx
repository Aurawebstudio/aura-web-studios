import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { User } from 'firebase/auth';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Database,
  Edit3,
  Eye,
  EyeOff,
  Film,
  Globe,
  Lock,
  LogOut,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { ADMIN_EMAIL, auth, googleProvider } from '../../lib/firebase';
import {
  createProject,
  deleteProject,
  fetchAllProjectsForAdmin,
  isAuthorizedAdmin,
  seedInitialShowreel,
  swapProjectOrder,
  toggleProjectFeatured,
  toggleProjectStatus,
  updateProject,
} from '../../services/portfolioService';
import type { PortfolioProject, PortfolioProjectInput } from '../../types';
import { AuraLogoMark } from '../ui/AuraLogoMark';
import { ProjectFormModal } from './ProjectFormModal';

interface AdminPortfolioPageProps {
  onBackToSite: () => void;
}

type AdminFilter = 'all' | 'published' | 'draft' | 'featured';

export const AdminPortfolioPage: React.FC<AdminPortfolioPageProps> = ({
  onBackToSite,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [filter, setFilter] = useState<AdminFilter>('all');
  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<PortfolioProject | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const showToast = useCallback((text: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3600);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const authorized = isAuthorizedAdmin(user);

  const loadProjects = useCallback(async () => {
    if (!authorized) return;
    setLoading(true);
    setLoadError(null);
    try {
      const items = await fetchAllProjectsForAdmin();
      setProjects(items);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Unable to load portfolio projects.'
      );
    } finally {
      setLoading(false);
    }
  }, [authorized]);

  useEffect(() => {
    if (authReady && authorized) {
      void loadProjects();
    }
  }, [authReady, authorized, loadProjects]);

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      setAuthError(
        msg.includes('popup-closed-by-user')
          ? 'Sign-in popup was closed before completing.'
          : msg
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setProjects([]);
  };

  const handleSeedInitial = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      const count = await seedInitialShowreel(user.uid);
      await loadProjects();
      showToast(`Imported all ${count} existing showcase videos into Firestore.`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to import existing videos.',
        'err'
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleFormSubmit = async (input: PortfolioProjectInput) => {
    if (!user) return;
    setSaving(true);
    try {
      if (editingProject) {
        await updateProject(editingProject.id, input);
        showToast(`Updated "${input.title}".`);
      } else {
        await createProject(input, user.uid);
        showToast(`Created "${input.title}".`);
      }
      setFormOpen(false);
      setEditingProject(null);
      await loadProjects();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item: PortfolioProject) => {
    const nextStatus = item.status === 'published' ? 'draft' : 'published';
    try {
      await toggleProjectStatus(item.id, nextStatus);
      setProjects((prev) =>
        prev.map((p) => (p.id === item.id ? { ...p, status: nextStatus } : p))
      );
      showToast(
        nextStatus === 'published'
          ? `Published "${item.title}".`
          : `Moved "${item.title}" to drafts.`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed.', 'err');
    }
  };

  const handleToggleFeatured = async (item: PortfolioProject) => {
    const nextFeatured = !item.featured;
    try {
      await toggleProjectFeatured(item.id, nextFeatured);
      setProjects((prev) =>
        prev.map((p) => (p.id === item.id ? { ...p, featured: nextFeatured } : p))
      );
      showToast(
        nextFeatured
          ? `Marked "${item.title}" as featured.`
          : `Removed featured status from "${item.title}".`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Featured update failed.', 'err');
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;
    const first = projects[index];
    const second = projects[targetIndex];
    try {
      await swapProjectOrder(first, second);
      await loadProjects();
      showToast(`Reordered "${first.title}".`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Reorder failed.', 'err');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProject(deleteTarget.id);
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      showToast(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'err');
    } finally {
      setDeleting(false);
    }
  };

  const counts = useMemo(
    () => ({
      all: projects.length,
      published: projects.filter((p) => p.status !== 'draft').length,
      draft: projects.filter((p) => p.status === 'draft').length,
      featured: projects.filter((p) => p.featured).length,
    }),
    [projects]
  );

  const visibleProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((item) => {
      if (filter === 'published' && item.status === 'draft') return false;
      if (filter === 'draft' && item.status !== 'draft') return false;
      if (filter === 'featured' && !item.featured) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.projectType || '').toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [projects, filter, search]);

  const canReorder = filter === 'all' && search.trim() === '';
  const nextSortOrder =
    projects.length > 0
      ? Math.max(...projects.map((p) => p.sortOrder ?? 0)) + 10
      : 0;

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080810] text-white">
        <p className="font-mono text-xs tracking-[0.16em] text-[#12DDF5] uppercase">
          Checking session...
        </p>
      </div>
    );
  }

  // Unauthenticated Sign-In Gate
  if (!user) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#080810] px-4 py-12 text-white">
        <div
          aria-hidden="true"
          className="bg-radial-aurora pointer-events-none absolute inset-0 opacity-45"
        />
        <div className="aurora-hairline relative z-10 w-full max-w-md rounded-2xl bg-[#11111F] p-8 text-center shadow-[0_32px_80px_-24px_rgba(0,0,0,0.9)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#12DDF5]/35 bg-[#080810]">
            <Lock className="h-5 w-5 text-[#12DDF5]" />
          </div>
          <p className="mt-5 font-mono text-[11px] tracking-[0.16em] text-[#12DDF5] uppercase">
            Aura Web Studios
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">
            Admin Portfolio Console
          </h1>
          <p className="mt-3 text-sm text-[#B8B8C8]">
            Sign in with the authorized Google account to manage published projects,
            drafts, ordering, and featured reels.
          </p>

          {authError && (
            <p className="mt-4 rounded-lg border border-[#F02A9B]/40 bg-[#F02A9B]/10 px-3 py-2 text-xs text-white">
              {authError}
            </p>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleSignIn}
            className="mt-6 w-full rounded-lg bg-gradient-to-r from-[#12DDF5] via-[#2878FF] to-[#762BEE] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-white uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}
          </button>

          <button
            type="button"
            onClick={onBackToSite}
            className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.1em] text-[#B8B8C8] uppercase transition-colors hover:text-[#12DDF5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Website</span>
          </button>
        </div>
      </div>
    );
  }

  // Non-Admin Access Denied Gate
  if (!authorized) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#080810] px-4 py-12 text-white">
        <div className="aurora-hairline w-full max-w-md rounded-2xl bg-[#11111F] p-8 text-center">
          <p className="font-mono text-[11px] tracking-[0.16em] text-[#F02A9B] uppercase">
            Access Restricted
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">
            Admin Account Required
          </h1>
          <p className="mt-3 text-sm text-[#B8B8C8]">
            You are signed in as{' '}
            <span className="font-mono text-xs text-white">{user.email}</span>. Only{' '}
            <span className="font-mono text-xs text-[#12DDF5]">{ADMIN_EMAIL}</span> is
            authorized to manage portfolio entries.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#080810] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] text-white uppercase hover:border-[#F02A9B]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-2 rounded-lg border border-[#12DDF5]/40 bg-[#080810] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] text-[#12DDF5] uppercase hover:border-[#12DDF5]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Site</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Authorized Admin Dashboard
  return (
    <div className="min-h-screen bg-[#080810] text-white">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080810]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <AuraLogoMark size={28} />
            <div>
              <p className="font-display text-sm font-bold tracking-[0.06em] text-white">
                Aura Portfolio Admin
              </p>
              <p className="font-mono text-[10px] text-[#B8B8C8]">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#11111F] px-3.5 py-2 font-mono text-[10px] tracking-[0.12em] text-white uppercase hover:border-[#12DDF5]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>View Site</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#11111F] px-3.5 py-2 font-mono text-[10px] tracking-[0.12em] text-[#B8B8C8] uppercase hover:border-[#F02A9B] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Heading + Primary Actions */}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.16em] text-[#12DDF5] uppercase">
              Portfolio Manager
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-white">
              THE AURA <span className="text-aurora-gradient">SHOWREEL.</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {projects.length === 0 && !loading && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedInitial}
                className="inline-flex items-center gap-2 rounded-lg border border-[#B52BDF]/60 bg-[#11111F] px-4 py-2.5 text-xs font-semibold tracking-[0.12em] text-white uppercase hover:border-[#B52BDF] disabled:opacity-50"
              >
                <Database className="h-3.5 w-3.5 text-[#B52BDF]" />
                <span>{seeding ? 'Importing...' : 'Import 12 Existing Videos'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setEditingProject(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#12DDF5] via-[#2878FF] to-[#762BEE] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] text-white uppercase transition-opacity hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              <span>Add Project</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Total Projects', value: counts.all, color: '#FFFFFF' },
            { label: 'Published', value: counts.published, color: '#12DDF5' },
            { label: 'Drafts', value: counts.draft, color: '#B8B8C8' },
            { label: 'Featured', value: counts.featured, color: '#F02A9B' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="aurora-hairline rounded-xl bg-[#11111F] px-5 py-4"
            >
              <p className="font-mono text-[10px] tracking-[0.14em] text-[#B8B8C8] uppercase">
                {stat.label}
              </p>
              <p
                className="mt-1 font-display text-2xl font-bold tabular-nums"
                style={{ color: stat.color }}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {(['all', 'published', 'draft', 'featured'] as AdminFilter[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-lg px-3.5 py-1.5 font-mono text-[11px] tracking-[0.1em] uppercase transition-colors ${
                  filter === f
                    ? 'bg-gradient-to-r from-[#12DDF5] via-[#762BEE] to-[#F02A9B] text-white'
                    : 'border border-white/12 bg-[#11111F] text-[#B8B8C8] hover:text-white'
                }`}
              >
                {f} ({counts[f]})
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B8B8C8]/60" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="w-full rounded-lg border border-white/15 bg-[#11111F] py-2 pl-9 pr-3 text-sm text-white placeholder:text-[#B8B8C8]/45 focus:border-[#12DDF5] focus:outline-none"
            />
          </div>
        </div>

        {loadError && (
          <div className="mt-6 rounded-xl border border-[#F02A9B]/45 bg-[#F02A9B]/10 p-4 text-sm text-white">
            {loadError}
          </div>
        )}

        {/* Project List */}
        <div className="mt-6 space-y-3">
          {loading ? (
            <div className="aurora-hairline rounded-2xl bg-[#11111F] p-12 text-center">
              <p className="font-mono text-xs tracking-[0.14em] text-[#12DDF5] uppercase">
                Loading Firestore projects...
              </p>
            </div>
          ) : visibleProjects.length === 0 ? (
            <div className="aurora-hairline rounded-2xl bg-[#11111F] p-12 text-center">
              <p className="font-display text-xl font-semibold text-white">
                {projects.length === 0
                  ? 'No projects in Firestore yet.'
                  : 'No matching projects found.'}
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#B8B8C8]">
                {projects.length === 0
                  ? 'Click "Import 12 Existing Videos" above to migrate your verified showcase into Firestore, or create a new project.'
                  : 'Try clearing your search or switching filter tabs.'}
              </p>
            </div>
          ) : (
            visibleProjects.map((item, idx) => (
              <div
                key={item.id}
                className="aurora-hairline flex flex-col gap-4 rounded-2xl bg-[#11111F] p-4 transition-colors hover:border-[#762BEE]/55 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-4">
                  {/* Thumbnail */}
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#080810]">
                    {item.thumbnailUrl ? (
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        {item.videoUrl ? (
                          <Film className="h-5 w-5 text-[#12DDF5]" />
                        ) : (
                          <Globe className="h-5 w-5 text-[#B52BDF]" />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.1em] uppercase">
                      <span style={{ color: item.accent || '#12DDF5' }}>
                        {item.category}
                      </span>
                      <span className="text-white/25">·</span>
                      <span className="text-[#B8B8C8]">{item.projectType}</span>
                      <span
                        className={`rounded px-2 py-0.5 ${
                          item.status === 'draft'
                            ? 'border border-white/15 bg-[#080810] text-[#B8B8C8]'
                            : 'border border-[#12DDF5]/40 bg-[#12DDF5]/10 text-[#12DDF5]'
                        }`}
                      >
                        {item.status || 'published'}
                      </span>
                      {item.featured && (
                        <span className="rounded border border-[#F02A9B]/45 bg-[#F02A9B]/15 px-2 py-0.5 text-[#F02A9B]">
                          Featured
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1 truncate font-display text-lg font-semibold text-white">
                      {item.title}
                    </h2>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#B8B8C8]">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {canReorder && (
                    <>
                      <button
                        type="button"
                        aria-label={`Move ${item.title} up`}
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#080810] text-[#B8B8C8] hover:border-[#12DDF5] hover:text-white disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${item.title} down`}
                        disabled={idx === visibleProjects.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#080810] text-[#B8B8C8] hover:border-[#12DDF5] hover:text-white disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    aria-label={
                      item.featured
                        ? `Unfeature ${item.title}`
                        : `Feature ${item.title}`
                    }
                    onClick={() => handleToggleFeatured(item)}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                      item.featured
                        ? 'border-[#F02A9B]/60 bg-[#F02A9B]/15 text-[#F02A9B]'
                        : 'border-white/12 bg-[#080810] text-[#B8B8C8] hover:text-white'
                    }`}
                  >
                    <Star className={`h-3.5 w-3.5 ${item.featured ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    type="button"
                    aria-label={
                      item.status === 'draft'
                        ? `Publish ${item.title}`
                        : `Move ${item.title} to draft`
                    }
                    onClick={() => handleToggleStatus(item)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#080810] text-[#B8B8C8] hover:border-[#12DDF5] hover:text-[#12DDF5]"
                  >
                    {item.status === 'draft' ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    aria-label={`Edit ${item.title}`}
                    onClick={() => {
                      setEditingProject(item);
                      setFormOpen(true);
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#080810] text-white hover:border-[#12DDF5] hover:text-[#12DDF5]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    aria-label={`Delete ${item.title}`}
                    onClick={() => setDeleteTarget(item)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#080810] text-[#B8B8C8] hover:border-[#F02A9B] hover:text-[#F02A9B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {formOpen && (
          <ProjectFormModal
            project={editingProject}
            defaultSortOrder={nextSortOrder}
            saving={saving}
            onClose={() => {
              if (!saving) {
                setFormOpen(false);
                setEditingProject(null);
              }
            }}
            onSubmit={handleFormSubmit}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !deleting && setDeleteTarget(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="aurora-hairline w-full max-w-md rounded-2xl bg-[#11111F] p-6"
            >
              <p className="font-mono text-[10px] tracking-[0.16em] text-[#F02A9B] uppercase">
                Confirm Delete
              </p>
              <h3 className="mt-2 font-display text-xl font-bold text-white">
                Delete &ldquo;{deleteTarget.title}&rdquo;?
              </h3>
              <p className="mt-2 text-sm text-[#B8B8C8]">
                This permanently removes the entry from Firestore and immediately hides
                it from THE AURA SHOWREEL. Local MP4 files in public/videos/ are not
                deleted.
              </p>
              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-lg border border-white/15 bg-[#080810] px-4 py-2 text-xs font-semibold tracking-[0.1em] text-[#B8B8C8] uppercase hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="rounded-lg bg-[#F02A9B] px-5 py-2 text-xs font-semibold tracking-[0.1em] text-white uppercase hover:opacity-90 disabled:opacity-50"
                >
                  {deleting ? 'Deleting...' : 'Delete Permanently'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className={`fixed bottom-6 right-6 z-50 rounded-xl border px-4 py-3 text-sm text-white shadow-2xl backdrop-blur-md ${
              toast.kind === 'err'
                ? 'border-[#F02A9B]/60 bg-[#1a0d19]/95'
                : 'border-[#12DDF5]/50 bg-[#0D1420]/95'
            }`}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
