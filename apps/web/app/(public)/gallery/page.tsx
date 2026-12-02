import { redirect } from "next/navigation"
import { Sparkles } from "lucide-react"
import { getGalleryItems } from "@/lib/db"
import { GalleryShowcase } from "@/components/gallery-showcase"

export const dynamic = "force-dynamic"

export default async function PublicGalleryPage() {
  const items = await getGalleryItems(false)

  // If no public gallery items exist, do not expose gallery page on the frontend
  if (!items || items.length === 0) {
    redirect("/")
  }

  return (
    <div className="min-h-screen">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b rule py-16 sm:py-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_65%)]" />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--brass)]/35 bg-[var(--brass)]/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--brass)] mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            <span>TR3-G Visual Showcase</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--ink)]">
            Media & Institutional Gallery
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base text-[var(--muted-custom)] leading-relaxed">
            Explore our engineering milestones, platform launches, operations events, and visual media archive. Switch grid layouts below or click any visual to inspect in full detail.
          </p>
        </div>
      </section>

      {/* Gallery Showcase */}
      <section className="mx-auto max-w-7xl px-6 lg:px-8 py-14">
        <GalleryShowcase items={items} mode="full" />
      </section>
    </div>
  )
}
