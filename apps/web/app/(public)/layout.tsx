import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { getGalleryItems } from "@/lib/db"

export const dynamic = "force-dynamic"

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  let hasGallery = false
  try {
    const galleryItems = await getGalleryItems(false)
    hasGallery = galleryItems.length > 0
  } catch {
    hasGallery = false
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--ink)]">
      <SiteHeader hasGallery={hasGallery} />
      <main className="flex-1">{children}</main>
      <SiteFooter hasGallery={hasGallery} />
    </div>
  )
}
