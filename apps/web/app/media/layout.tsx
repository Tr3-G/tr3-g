"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Images,
  ImagePlus,
  BookOpen,
  FilePlus2,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react"
import { MediaAuthProvider, useMediaAuth } from "@/hooks/use-media-auth"
import { useTheme } from "next-themes"

function MediaShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const {
    user,
    loading,
    logout,
    canBlogCreate,
    canBlogRead,
    canBlogUpdate,
    canBlogDelete,
    canGalleryCreate,
    canGalleryRead,
    canGalleryUpdate,
    canGalleryDelete,
  } = useMediaAuth()
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)
  const { resolvedTheme, setTheme } = useTheme()

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[var(--bg)] font-mono text-xs text-[var(--muted-custom)]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--brass)] border-t-transparent" />
          <span>Authenticating TR3-G Media Portal session...</span>
        </div>
      </div>
    )
  }

  if (!user) return null

  const navGroups = [
    {
      heading: "Overview",
      items: [
        { href: "/media", label: "Media Dashboard", icon: LayoutDashboard, exact: true, show: true },
      ],
    },
    {
      heading: "Gallery",
      items: [
        { href: "/media/gallery/new", label: "Add Gallery", icon: ImagePlus, exact: true, show: canGalleryCreate },
        { href: "/media/gallery", label: "View Gallery", icon: Images, exact: false, show: canGalleryRead },
      ],
    },
    {
      heading: "Blog",
      items: [
        { href: "/media/blogs/new", label: "Add Blog", icon: FilePlus2, exact: true, show: canBlogCreate },
        { href: "/media/blogs", label: "All Blogs", icon: BookOpen, exact: false, show: canBlogRead },
      ],
    },
  ]

  const isNavItemActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href
    if (href === "/media/gallery" && pathname === "/media/gallery/new") return false
    if (href === "/media/blogs" && pathname === "/media/blogs/new") return false
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  const renderNavLinks = (onClick?: () => void) => (
    <div className="space-y-5">
      {navGroups.map((group) => {
        const visible = group.items.filter((i) => i.show)
        if (visible.length === 0) return null
        return (
          <div key={group.heading} className="space-y-1">
            <p className="px-3 font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--muted-custom)]">
              {group.heading}
            </p>
            {visible.map((item) => {
              const Icon = item.icon
              const active = isNavItemActive(item.href, item.exact)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClick}
                  className={`flex items-center gap-3 rounded-md px-3 py-2.5 font-mono text-xs transition-colors ${
                    active
                      ? "bg-[var(--brass)]/20 font-semibold text-[var(--brass)] border border-[var(--brass)]/40"
                      : "text-[var(--muted-custom)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>
        )
      })}
    </div>
  )

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg)] text-[var(--ink)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col h-full border-r rule bg-[var(--surface)] lg:flex">
        <div className="flex h-16 shrink-0 items-center justify-between border-b rule px-5">
          <Link href="/media" className="flex items-center gap-2.5">
            <img src="/img/tr3-g.webp" alt="TR3-G Innovations" className="h-7 w-auto" />
            <span className="rounded bg-[var(--brass)]/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-[var(--brass)] border border-[var(--brass)]/30">
              MEDIA STUDIO
            </span>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto p-4">{renderNavLinks()}</nav>

        <div className="border-t rule p-4 shrink-0">
          <div className="rounded-md bg-[var(--surface-2)] p-3 space-y-2">
            <div>
              <p className="font-mono text-xs font-bold text-[var(--ink)] truncate">{user.name}</p>
              <p className="font-mono text-[10px] text-[var(--muted-custom)] truncate">{user.email}</p>
            </div>
            <div className="space-y-1 pt-1 border-t rule font-mono text-[9px]">
              <div className="flex items-center justify-between">
                <span className="text-[var(--muted-custom)]">BLOG</span>
                <div className="flex gap-1">
                  <span className={`px-1 rounded ${canBlogCreate ? "bg-emerald-500/20 text-emerald-400" : "bg-zinc-800 text-zinc-500"}`}>C</span>
                  <span className={`px-1 rounded ${canBlogRead ? "bg-blue-500/20 text-blue-400" : "bg-zinc-800 text-zinc-500"}`}>R</span>
                  <span className={`px-1 rounded ${canBlogUpdate ? "bg-amber-500/20 text-amber-400" : "bg-zinc-800 text-zinc-500"}`}>U</span>
                  <span className={`px-1 rounded ${canBlogDelete ? "bg-red-500/20 text-red-400" : "bg-zinc-800 text-zinc-500"}`}>D</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--muted-custom)]">GALLERY</span>
                <div className="flex gap-1">
                  <span className={`px-1 rounded ${canGalleryCreate ? "bg-emerald-500/20 text-emerald-400" : "bg-zinc-800 text-zinc-500"}`}>C</span>
                  <span className={`px-1 rounded ${canGalleryRead ? "bg-blue-500/20 text-blue-400" : "bg-zinc-800 text-zinc-500"}`}>R</span>
                  <span className={`px-1 rounded ${canGalleryUpdate ? "bg-amber-500/20 text-amber-400" : "bg-zinc-800 text-zinc-500"}`}>U</span>
                  <span className={`px-1 rounded ${canGalleryDelete ? "bg-red-500/20 text-red-400" : "bg-zinc-800 text-zinc-500"}`}>D</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col h-full overflow-hidden">
        <header className="shrink-0 z-30 flex h-16 items-center justify-between border-b rule bg-[var(--bg)]/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="rounded p-1.5 text-[var(--muted-custom)] hover:bg-[var(--surface)] lg:hidden"
              aria-label="Toggle media menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div className="font-display font-bold text-[var(--ink)] sm:text-lg">
              TR3-G Innovations Media Desk
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="rounded border rule p-2 text-[var(--ink)] hover:bg-[var(--surface)] transition-colors"
              title="Toggle theme"
            >
              {mounted ? (
                resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />
              ) : (
                <span className="h-4 w-4" />
              )}
            </button>

            <Link
              href="/blog"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 rounded border rule px-3 py-1.5 font-mono text-xs text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Public Blog</span>
            </Link>

            <button
              onClick={logout}
              className="flex items-center gap-1.5 rounded border rule px-3 py-1.5 font-mono text-xs text-red-400 hover:border-red-500 hover:bg-red-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-b rule bg-[var(--surface)] p-4 lg:hidden">
            {renderNavLinks(() => setMobileOpen(false))}
          </div>
        )}

        <main className="flex-1 overflow-y-auto p-5 sm:p-8">{children}</main>
      </div>
    </div>
  )
}

export default function MediaLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  if (pathname === "/media/login") {
    return <MediaAuthProvider>{children}</MediaAuthProvider>
  }
  return (
    <MediaAuthProvider>
      <MediaShell>{children}</MediaShell>
    </MediaAuthProvider>
  )
}
