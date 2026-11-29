"use client"

import * as React from "react"
import Link from "next/link"
import {
  Globe,
  FileCode,
  Shield,
  ShieldAlert,
  ExternalLink,
  Copy,
  Check,
  RefreshCw,
  Search,
  CheckCircle2,
  Compass,
  Layers,
} from "lucide-react"

interface RouteEntry {
  path: string
  priority: number
  changeFrequency: string
  section: string
}

const PUBLIC_ROUTES: RouteEntry[] = [
  { path: "/", priority: 1.0, changeFrequency: "daily", section: "Core Ecosystem" },
  { path: "/services", priority: 0.9, changeFrequency: "weekly", section: "Core Ecosystem" },
  { path: "/solutions", priority: 0.9, changeFrequency: "weekly", section: "Core Ecosystem" },
  { path: "/stack", priority: 0.8, changeFrequency: "monthly", section: "Architecture" },
  { path: "/about", priority: 0.8, changeFrequency: "monthly", section: "Corporate Profile" },
  { path: "/team", priority: 0.8, changeFrequency: "monthly", section: "Leadership" },
  { path: "/careers", priority: 0.85, changeFrequency: "daily", section: "Talent Acquisition" },
  { path: "/partners", priority: 0.7, changeFrequency: "monthly", section: "Strategic Alliances" },
  { path: "/contact", priority: 0.8, changeFrequency: "monthly", section: "Operations Hub" },
  { path: "/sitemap", priority: 0.6, changeFrequency: "weekly", section: "SEO Directory" },
  { path: "/attendance", priority: 0.7, changeFrequency: "hourly", section: "Workforce Portal" },
  { path: "/attendance/logs", priority: 0.6, changeFrequency: "hourly", section: "Workforce Portal" },
  { path: "/reports/submit", priority: 0.6, changeFrequency: "daily", section: "Shift Handover" },
  { path: "/bio-data/create-new", priority: 0.7, changeFrequency: "weekly", section: "Personnel Onboarding" },
  { path: "/guarantor-form", priority: 0.7, changeFrequency: "weekly", section: "Verification Portal" },
]

export default function AdminSitemapPage() {
  const [copiedUrl, setCopiedUrl] = React.useState<string | null>(null)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [origin, setOrigin] = React.useState("https://www.tr3-g.com.ng")

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin)
    }
  }, [])

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text)
    setCopiedUrl(key)
    setTimeout(() => setCopiedUrl(null), 2000)
  }

  const filteredRoutes = PUBLIC_ROUTES.filter((r) =>
    r.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.section.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-8 max-w-6xl pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--brass)]/30 bg-[var(--brass)]/10 text-[var(--brass)]">
              <Globe className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--brass)]">
                  Search Engine Protocols
                </span>
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] text-emerald-400 border border-emerald-500/20">
                  Active & Generating
                </span>
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
                Sitemap & Robots.txt Protocol Center
              </h1>
              <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
                Monitor indexable endpoint routing, crawler exclusion barriers, and search engine discovery feeds.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--brass)]/40 bg-[var(--brass)]/10 px-3 py-1.5 font-mono text-xs font-semibold text-[var(--brass)] hover:bg-[var(--brass)]/20 transition-colors"
            >
              <FileCode className="h-3.5 w-3.5" />
              <span>Open sitemap.xml</span>
              <ExternalLink className="h-3 w-3" />
            </a>

            <a
              href="/robots.txt"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border rule bg-[var(--surface-2)] px-3 py-1.5 font-mono text-xs text-[var(--ink)] hover:border-[var(--brass)] transition-colors"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Open robots.txt</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Protocol Endpoints Summary Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        {/* Sitemap XML */}
        <div className="rounded-xl border rule bg-[var(--surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCode className="h-4 w-4 text-[var(--brass)]" />
              <h3 className="font-mono text-xs font-bold uppercase text-[var(--ink)]">XML Feed</h3>
            </div>
            <button
              onClick={() => copyToClipboard(`${origin}/sitemap.xml`, "sitemap_xml")}
              className="p-1 rounded hover:bg-[var(--surface-2)] text-[var(--muted-custom)] hover:text-[var(--ink)]"
              title="Copy URL"
            >
              {copiedUrl === "sitemap_xml" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
          <p className="font-mono text-xs font-semibold text-[var(--ink)] truncate">
            {origin}/sitemap.xml
          </p>
          <p className="font-mono text-[11px] text-[var(--muted-custom)]">
            Standard XML protocol format for Google Search Console, Bing, and web crawlers.
          </p>
        </div>

        {/* Robots.txt */}
        <div className="rounded-xl border rule bg-[var(--surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[var(--brass)]" />
              <h3 className="font-mono text-xs font-bold uppercase text-[var(--ink)]">Robots Protocol</h3>
            </div>
            <button
              onClick={() => copyToClipboard(`${origin}/robots.txt`, "robots_txt")}
              className="p-1 rounded hover:bg-[var(--surface-2)] text-[var(--muted-custom)] hover:text-[var(--ink)]"
              title="Copy URL"
            >
              {copiedUrl === "robots_txt" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
          <p className="font-mono text-xs font-semibold text-[var(--ink)] truncate">
            {origin}/robots.txt
          </p>
          <p className="font-mono text-[11px] text-[var(--muted-custom)]">
            Crawler directives instructing bot access boundaries, rate limits, and security exclusions.
          </p>
        </div>

        {/* Visual Directory */}
        <div className="rounded-xl border rule bg-[var(--surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-[var(--brass)]" />
              <h3 className="font-mono text-xs font-bold uppercase text-[var(--ink)]">Visual Sitemap</h3>
            </div>
            <Link
              href="/sitemap"
              target="_blank"
              className="p-1 rounded hover:bg-[var(--surface-2)] text-[var(--muted-custom)] hover:text-[var(--ink)]"
              title="View Directory"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="font-mono text-xs font-semibold text-[var(--ink)] truncate">
            {origin}/sitemap
          </p>
          <p className="font-mono text-[11px] text-[var(--muted-custom)]">
            Categorized directory interface designed for human navigation, users, and audit reviews.
          </p>
        </div>
      </div>

      {/* Crawler Directives & Disallow Rules */}
      <div className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-4">
        <div className="flex items-center justify-between border-b rule pb-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-400" />
            <h2 className="font-display text-base font-semibold text-[var(--ink)]">
              Robots.txt Security Perimeter Directives
            </h2>
          </div>
          <span className="font-mono text-[10px] text-[var(--muted-custom)] uppercase">
            User-Agent: *
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border rule bg-[var(--surface-2)] p-4 space-y-2">
            <span className="font-mono text-xs font-semibold text-emerald-400 uppercase tracking-wide">
              Allowed Endpoints (Allow: /)
            </span>
            <p className="font-mono text-xs text-[var(--muted-custom)] leading-relaxed">
              All public corporate portal routes, services, solutions, public forms, and documentation are fully crawlable by indexers.
            </p>
          </div>

          <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4 space-y-2">
            <span className="font-mono text-xs font-semibold text-red-400 uppercase tracking-wide">
              Protected Perimeter (Disallow:)
            </span>
            <ul className="font-mono text-xs text-red-300 space-y-1">
              <li>• /admin/ (Administrative Control Plane)</li>
              <li>• /api/admin/ (Internal privileged REST endpoints)</li>
              <li>• /api/attendance/action (Workstation biometric action handlers)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Indexed Routes Table */}
      <div className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b rule pb-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[var(--ink)]">
              Indexable Endpoints ({filteredRoutes.length} Total)
            </h2>
            <p className="font-mono text-xs text-[var(--muted-custom)]">
              Active URLs served dynamically through Next.js sitemap engine.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--muted-custom)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter routes..."
              className="w-full rounded-md border rule bg-[var(--surface-2)] pl-9 pr-3 py-1.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b rule bg-[var(--surface-2)] font-mono text-xs text-[var(--muted-custom)] uppercase">
              <tr>
                <th className="px-4 py-3">Route Path</th>
                <th className="px-4 py-3">Section Category</th>
                <th className="px-4 py-3">Priority Score</th>
                <th className="px-4 py-3">Change Cadence</th>
                <th className="px-4 py-3 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y rule font-mono text-xs">
              {filteredRoutes.map((route) => (
                <tr key={route.path} className="hover:bg-[var(--surface-2)]/50 transition-colors">
                  <td className="px-4 py-3 font-semibold text-[var(--ink)]">
                    <span className="text-[var(--brass)]">{route.path}</span>
                  </td>
                  <td className="px-4 py-3 text-[var(--muted-custom)]">
                    {route.section}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-emerald-500/15 text-emerald-400 px-2 py-0.5 border border-emerald-500/30">
                      {route.priority.toFixed(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--muted-custom)] capitalize">
                    {route.changeFrequency}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <a
                      href={route.path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded border rule px-2 py-1 text-[var(--muted-custom)] hover:text-[var(--brass)] hover:border-[var(--brass)] transition-colors"
                    >
                      <span>Visit</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
