"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Film,
  Grid2X2,
  Image as ImageIcon,
  LayoutGrid,
  Maximize2,
  Play,
  ShieldAlert,
  Sparkles,
  StretchHorizontal,
  X,
} from "lucide-react"

export interface PublicGalleryItem {
  _id?: string
  id?: string
  title: string
  description?: string
  media_url: string
  media_type: "image" | "video"
  category?: string
  created_at?: string
}

interface GalleryShowcaseProps {
  items: PublicGalleryItem[]
  mode?: "feed" | "full"
}

type GridEffect = "bento" | "masonry" | "cinema"

export function GalleryShowcase({ items, mode = "full" }: GalleryShowcaseProps) {
  const [filterType, setFilterType] = React.useState<"all" | "image" | "video">("all")
  const [categoryFilter, setCategoryFilter] = React.useState<string>("all")
  const [gridEffect, setGridEffect] = React.useState<GridEffect>("bento")
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null)
  const [downloading, setDownloading] = React.useState(false)
  const [contextNotice, setContextNotice] = React.useState<{ x: number; y: number } | null>(null)

  const safeItems = items || []

  const categories = React.useMemo(() => {
    const set = new Set<string>()
    safeItems.forEach((item) => {
      if (item.category && item.category.trim()) set.add(item.category.trim())
    })
    return Array.from(set)
  }, [safeItems])

  const filteredItems = React.useMemo(() => {
    const base = mode === "feed" ? safeItems.slice(0, 8) : safeItems
    return base.filter((item) => {
      const matchesType = filterType === "all" || item.media_type === filterType
      const matchesCat =
        categoryFilter === "all" || (item.category || "General") === categoryFilter
      return matchesType && matchesCat
    })
  }, [safeItems, mode, filterType, categoryFilter])

  const activeItem = activeIndex !== null ? filteredItems[activeIndex] || null : null

  // Keyboard navigation in lightbox
  React.useEffect(() => {
    if (activeIndex === null || filteredItems.length === 0) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null)
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        )
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        )
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [activeIndex, filteredItems.length])

  // Strictly hide gallery UI if there are no items at all
  if (safeItems.length === 0) {
    return null
  }

  // Block browser right-click context menu on every single image
  const handleProtectedContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setContextNotice({ x: e.clientX, y: e.clientY })
    window.setTimeout(() => {
      setContextNotice(null)
    }, 2000)
  }

  const handleDownload = async (item: PublicGalleryItem) => {
    try {
      setDownloading(true)
      const ext = item.media_type === "video" ? "mp4" : "jpg"
      const safeName =
        (item.title || "tr3g-media")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") || "tr3g-media"

      const res = await fetch(item.media_url)
      if (!res.ok) throw new Error("Direct download fallback")
      const blob = await res.blob()
      const blobUrl = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = blobUrl
      a.download = `${safeName}.${ext}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(blobUrl)
    } catch {
      // Cross-origin fallback
      const a = document.createElement("a")
      a.href = item.media_url
      a.download = item.title || "tr3g-media"
      a.target = "_blank"
      a.rel = "noopener noreferrer"
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    } finally {
      setDownloading(false)
    }
  }

  // Bento asymmetric span rules for visually striking rhythm
  const getBentoSpan = (index: number) => {
    if (gridEffect !== "bento") return ""
    const pattern = index % 6
    if (pattern === 0) return "md:col-span-2 md:row-span-2 min-h-[340px]"
    if (pattern === 3) return "md:col-span-2 min-h-[240px]"
    return "min-h-[220px]"
  }

  return (
    <div className="relative">
      {/* Custom Right-Click Protection Notice */}
      {contextNotice && (
        <div
          style={{
            left: Math.min(contextNotice.x + 12, typeof window !== "undefined" ? window.innerWidth - 260 : contextNotice.x),
            top: Math.min(contextNotice.y + 12, typeof window !== "undefined" ? window.innerHeight - 60 : contextNotice.y),
          }}
          className="fixed z-[150] flex items-center gap-2 rounded-lg border border-[var(--brass)]/50 bg-zinc-950/95 px-3 py-2 font-mono text-[11px] text-[var(--brass)] shadow-2xl backdrop-blur-md pointer-events-none animate-in fade-in zoom-in-95 duration-100"
        >
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          <span>Right-click protected by TR3-G Media</span>
        </div>
      )}

      {/* Controls Bar */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {(["all", "image", "video"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilterType(type)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 border transition-all ${
                filterType === type
                  ? "border-[var(--brass)] bg-[var(--brass)] text-black font-bold shadow-[0_0_18px_rgba(212,175,55,0.28)]"
                  : "rule bg-[var(--surface)] text-[var(--muted-custom)] hover:border-[var(--brass)] hover:text-[var(--ink)]"
              }`}
            >
              {type === "image" && <ImageIcon className="h-3.5 w-3.5" />}
              {type === "video" && <Film className="h-3.5 w-3.5" />}
              {type === "all" && <Sparkles className="h-3.5 w-3.5" />}
              <span className="capitalize">
                {type === "all" ? `All (${mode === "feed" ? Math.min(items.length, 8) : items.length})` : type === "image" ? "Pictures" : "Videos"}
              </span>
            </button>
          ))}

          {mode === "full" && categories.length > 1 && (
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-full border rule bg-[var(--surface)] px-3.5 py-1.5 font-mono text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Grid Effect Switcher */}
        <div className="flex items-center gap-1.5 rounded-full border rule bg-[var(--surface)] p-1 font-mono text-[11px] self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setGridEffect("bento")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-all ${
              gridEffect === "bento"
                ? "bg-[var(--brass)] text-black font-bold"
                : "text-[var(--muted-custom)] hover:text-[var(--ink)]"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Bento Pulse</span>
          </button>
          <button
            type="button"
            onClick={() => setGridEffect("masonry")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-all ${
              gridEffect === "masonry"
                ? "bg-[var(--brass)] text-black font-bold"
                : "text-[var(--muted-custom)] hover:text-[var(--ink)]"
            }`}
          >
            <Grid2X2 className="h-3.5 w-3.5" />
            <span>Masonry</span>
          </button>
          <button
            type="button"
            onClick={() => setGridEffect("cinema")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-all ${
              gridEffect === "cinema"
                ? "bg-[var(--brass)] text-black font-bold"
                : "text-[var(--muted-custom)] hover:text-[var(--ink)]"
            }`}
          >
            <StretchHorizontal className="h-3.5 w-3.5" />
            <span>Cinema</span>
          </button>
        </div>
      </div>

      {/* Gallery Grid with Kinetic Visual Effects */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border rule bg-[var(--surface)] p-12 text-center font-mono text-xs text-[var(--muted-custom)]">
          No media items match the selected filter.
        </div>
      ) : gridEffect === "masonry" ? (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {filteredItems.map((item, idx) => (
            <div
              key={item.id || item._id || idx}
              onClick={() => setActiveIndex(idx)}
              onContextMenu={handleProtectedContextMenu}
              className="group relative break-inside-avoid cursor-pointer overflow-hidden rounded-2xl border rule bg-[var(--surface)] shadow-md transition-all duration-500 hover:-translate-y-1.5 hover:border-[var(--brass)]/70 hover:shadow-[0_20px_50px_-15px_rgba(212,175,55,0.28)] select-none"
            >
              <div className="relative overflow-hidden bg-black/40">
                {item.media_type === "video" ? (
                  <video
                    src={item.media_url}
                    muted
                    playsInline
                    preload="metadata"
                    onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                    onMouseLeave={(e) => {
                      e.currentTarget.pause()
                      e.currentTarget.currentTime = 0
                    }}
                    onContextMenu={handleProtectedContextMenu}
                    className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <img
                    src={item.media_url}
                    alt={item.title}
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                    onContextMenu={handleProtectedContextMenu}
                    className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-110 pointer-events-none select-none"
                  />
                )}
                {/* Protective invisible overlay blocking direct save-as on image */}
                <div
                  onContextMenu={handleProtectedContextMenu}
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100"
                />

                {/* Sheen Effect */}
                <div className="pointer-events-none absolute -inset-full top-0 block h-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent opacity-0 group-hover:animate-[shimmer_1.1s_ease] group-hover:opacity-100" />

                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/70 border border-white/15 px-2.5 py-0.5 font-mono text-[10px] uppercase text-white backdrop-blur-md">
                    {item.media_type === "video" ? <Play className="h-2.5 w-2.5 text-[var(--brass)]" /> : <ImageIcon className="h-2.5 w-2.5 text-[var(--brass)]" />}
                    {item.media_type === "video" ? "Video" : "Photo"}
                  </span>
                  {item.category && (
                    <span className="rounded-full bg-[var(--brass)]/20 border border-[var(--brass)]/35 px-2 py-0.5 font-mono text-[10px] text-[var(--brass)] backdrop-blur-md">
                      {item.category}
                    </span>
                  )}
                </div>

                <div className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white border border-white/15 opacity-0 scale-75 transition-all duration-300 group-hover:opacity-100 group-hover:scale-100 backdrop-blur-md">
                  <Maximize2 className="h-3.5 w-3.5" />
                </div>

                <div className="absolute bottom-0 inset-x-0 p-4 translate-y-1 transition-transform duration-300 group-hover:translate-y-0">
                  <h3 className="font-display text-base font-bold text-white line-clamp-1">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-1 text-xs text-zinc-300 line-clamp-2 opacity-90">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          className={
            gridEffect === "cinema"
              ? "grid grid-cols-1 md:grid-cols-2 gap-6"
              : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[230px] gap-5"
          }
        >
          {filteredItems.map((item, idx) => (
            <div
              key={item.id || item._id || idx}
              onClick={() => setActiveIndex(idx)}
              onContextMenu={handleProtectedContextMenu}
              className={`group relative cursor-pointer overflow-hidden rounded-2xl border rule bg-[var(--surface)] shadow-md transition-all duration-500 hover:-translate-y-1.5 hover:border-[var(--brass)]/80 hover:shadow-[0_24px_60px_-16px_rgba(212,175,55,0.3)] select-none ${
                gridEffect === "cinema" ? "aspect-video" : getBentoSpan(idx)
              }`}
            >
              {item.media_type === "video" ? (
                <video
                  src={item.media_url}
                  muted
                  playsInline
                  preload="metadata"
                  onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                  onMouseLeave={(e) => {
                    e.currentTarget.pause()
                    e.currentTarget.currentTime = 0
                  }}
                  onContextMenu={handleProtectedContextMenu}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
              ) : (
                <img
                  src={item.media_url}
                  alt={item.title}
                  draggable={false}
                  onDragStart={(e) => e.preventDefault()}
                  onContextMenu={handleProtectedContextMenu}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 pointer-events-none select-none"
                />
              )}

              {/* Gradient & Radial Glow Overlay */}
              <div
                onContextMenu={handleProtectedContextMenu}
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent opacity-75 transition-opacity duration-500 group-hover:opacity-95"
              />
              <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.22),transparent_60%)]" />

              {/* Top Badges */}
              <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 z-10">
                <span className="inline-flex items-center gap-1 rounded-full bg-black/75 border border-white/15 px-2.5 py-0.5 font-mono text-[10px] uppercase text-white backdrop-blur-md">
                  {item.media_type === "video" ? (
                    <Play className="h-2.5 w-2.5 text-[var(--brass)] fill-[var(--brass)]" />
                  ) : (
                    <ImageIcon className="h-2.5 w-2.5 text-[var(--brass)]" />
                  )}
                  {item.media_type === "video" ? "Video" : "Photo"}
                </span>
                {item.category && (
                  <span className="rounded-full bg-[var(--brass)]/20 border border-[var(--brass)]/40 px-2.5 py-0.5 font-mono text-[10px] text-[var(--brass)] backdrop-blur-md">
                    {item.category}
                  </span>
                )}
              </div>

              {/* Center Video Play Orb */}
              {item.media_type === "video" && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-black/60 border border-[var(--brass)]/60 text-[var(--brass)] backdrop-blur-md transition-transform duration-300 group-hover:scale-110 group-hover:bg-[var(--brass)] group-hover:text-black">
                    <Play className="h-6 w-6 fill-current ml-0.5" />
                  </div>
                </div>
              )}

              {/* Expand Trigger */}
              <div className="absolute top-3.5 right-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 border border-white/15 text-white backdrop-blur-md opacity-0 scale-75 transition-all duration-300 group-hover:opacity-100 group-hover:scale-100">
                <Maximize2 className="h-4 w-4" />
              </div>

              {/* Glass Caption Overlay */}
              <div className="absolute bottom-0 inset-x-0 z-10 p-4 translate-y-1 transition-all duration-300 group-hover:translate-y-0">
                <h3 className="font-display text-base sm:text-lg font-bold text-white line-clamp-1">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="mt-1 text-xs text-zinc-300 line-clamp-2">
                    {item.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Feed CTA */}
      {mode === "feed" && (
        <div className="mt-10 flex justify-center">
          <Link
            href="/gallery"
            className="btn-brass inline-flex items-center gap-2 rounded-sm px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider"
          >
            <span>Explore Full Gallery ({items.length})</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* Lightbox Modal with Enlarged View + Download Button + Right-Click Protection */}
      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/92 p-4 sm:p-8 backdrop-blur-md animate-in fade-in duration-150"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-zinc-950 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 bg-zinc-900/80">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[var(--brass)]/20 border border-[var(--brass)]/35 px-2.5 py-0.5 font-mono text-[10px] uppercase text-[var(--brass)]">
                    {activeItem.media_type === "video" ? "Video" : "Picture"}
                  </span>
                  {activeItem.category && (
                    <span className="font-mono text-[11px] text-zinc-400">
                      {activeItem.category}
                    </span>
                  )}
                  <span className="font-mono text-[11px] text-zinc-500">
                    {activeIndex + 1} / {filteredItems.length}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-white truncate">
                  {activeItem.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={downloading}
                  onClick={() => handleDownload(activeItem)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brass)] px-4 py-2 font-mono text-xs font-bold text-black hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{downloading ? "Downloading..." : "Download"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  className="rounded-lg border border-white/15 bg-white/5 p-2 text-zinc-300 hover:bg-white/15 hover:text-white transition-colors"
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Modal Media Stage */}
            <div
              className="relative flex flex-1 items-center justify-center bg-black p-4 min-h-[340px] max-h-[68vh] overflow-hidden select-none"
              onContextMenu={handleProtectedContextMenu}
            >
              {activeItem.media_type === "video" ? (
                <video
                  key={activeItem.media_url}
                  src={activeItem.media_url}
                  controls
                  autoPlay
                  controlsList="nodownload"
                  onContextMenu={handleProtectedContextMenu}
                  className="max-h-[64vh] w-auto max-w-full rounded-lg"
                />
              ) : (
                <img
                  src={activeItem.media_url}
                  alt={activeItem.title}
                  draggable={false}
                  onDragStart={(e) => e.preventDefault()}
                  onContextMenu={handleProtectedContextMenu}
                  className="max-h-[64vh] w-auto max-w-full rounded-lg object-contain select-none"
                />
              )}

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + filteredItems.length) % filteredItems.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 border border-white/15 text-white hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors"
                    aria-label="Previous media"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((activeIndex + 1) % filteredItems.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 border border-white/15 text-white hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors"
                    aria-label="Next media"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Modal Footer Description */}
            {activeItem.description && (
              <div className="border-t border-white/10 bg-zinc-900/70 px-5 py-3 text-xs text-zinc-300 leading-relaxed">
                {activeItem.description}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
