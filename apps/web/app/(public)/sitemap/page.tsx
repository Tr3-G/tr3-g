"use client"

import * as React from "react"
import Link from "next/link"
import {
  Compass,
  Search,
  ExternalLink,
  Layers,
  Building2,
  Users,
  Briefcase,
  Clock,
  FileText,
  FileCheck,
  Shield,
  Code,
  Network,
  Phone,
  ArrowRight,
  Globe,
} from "lucide-react"

interface SitemapSection {
  category: string
  icon: React.ElementType
  description: string
  links: {
    title: string
    path: string
    description: string
    badge?: string
    external?: boolean
  }[]
}

const SITEMAP_DATA: SitemapSection[] = [
  {
    category: "Ecosystem & Digital Architecture",
    icon: Layers,
    description: "Core institutional capabilities, technical frameworks, and sovereign digital solutions.",
    links: [
      {
        title: "Home Interface",
        path: "/",
        description: "Primary landing interface, sovereign capabilities, client highlights, and mission overview.",
        badge: "Core",
      },
      {
        title: "Core Services",
        path: "/services",
        description: "Enterprise software development, sovereign cybersecurity, cloud modernization, and systems automation.",
      },
      {
        title: "Digital Solutions",
        path: "/solutions",
        description: "Deployed mission-critical platforms, civil registries, defense-grade encryption, and intelligence ecosystems.",
      },
      {
        title: "Technology Stack",
        path: "/stack",
        description: "Detailed architectural breakdown of languages, frameworks, distributed databases, and security stacks.",
      },
      {
        title: "Identity & Story",
        path: "/about",
        description: "The founding vision, engineering philosophy, and governance principles of TR3-G Innovations.",
      },
    ],
  },
  {
    category: "Organization & Partnerships",
    icon: Building2,
    description: "Our leadership, engineering cohort, global strategic alliances, and open talent pipelines.",
    links: [
      {
        title: "Engineering & Leadership Team",
        path: "/team",
        description: "Profiles of principal architects, operations directors, and specialized engineering cohorts.",
      },
      {
        title: "Strategic Alliances",
        path: "/partners",
        description: "Technology partners, academic collaborations, enterprise clients, and sovereign integrations.",
      },
      {
        title: "Career Portals & Open Roles",
        path: "/careers",
        description: "Current vacancies for system architects, full-stack engineers, and cybersecurity analysts.",
        badge: "Hiring",
      },
      {
        title: "Contact Channels & Operations Hub",
        path: "/contact",
        description: "Official contact directory, Abuja headquarters physical address, email channels, and SLA inquiries.",
      },
    ],
  },
  {
    category: "Workforce & Operations Portals",
    icon: Users,
    description: "Secure operational utilities, shift tracking, personnel enrollment, and legal guarantor attestations.",
    links: [
      {
        title: "Staff Attendance & Check-In",
        path: "/attendance",
        description: "Real-time workstation attendance clock-in/out terminal for staff and field personnel.",
        badge: "Terminal",
      },
      {
        title: "Attendance Logs & Activity",
        path: "/attendance/logs",
        description: "Public directory of daily workforce check-ins, operational presence, and shift timelines.",
      },
      {
        title: "Staff Operational Reports",
        path: "/reports/submit",
        description: "Daily shift handover submissions, mission logs, operational incident reports, and file attachments.",
        badge: "Internal",
      },
      {
        title: "Personnel BioData Intake",
        path: "/bio-data/create-new",
        description: "Official personnel enrollment document, KYC verification, educational background, and banking details.",
        badge: "Intake",
      },
      {
        title: "Personnel BioData Self-Service Update",
        path: "/bio-data/edit",
        description: "Secure staff self-service update portal to complete missing biodata fields with read-only locks on confirmed data.",
        badge: "Portal",
      },
      {
        title: "Guarantor Attestation Portal",
        path: "/guarantor-form",
        description: "Dedicated portal for personal and professional guarantors to endorse staff members and submit legal attestations.",
        badge: "Verification",
      },
    ],
  },
  {
    category: "SEO, Protocols & Machine Feeds",
    icon: Globe,
    description: "Search engine indexing endpoints, crawler directives, and machine-readable feeds.",
    links: [
      {
        title: "XML Sitemap Feed",
        path: "/sitemap.xml",
        description: "Standard XML sitemap index conforming to search engine protocols (Google, Bing, Yandex).",
        badge: "XML",
        external: true,
      },
      {
        title: "Robots Protocol File",
        path: "/robots.txt",
        description: "Robots exclusion standards file specifying crawl guidelines and index boundaries.",
        badge: "TXT",
        external: true,
      },
    ],
  },
]

export default function SitemapPage() {
  const [searchQuery, setSearchQuery] = React.useState("")

  const filteredSections = React.useMemo(() => {
    if (!searchQuery.trim()) return SITEMAP_DATA
    const q = searchQuery.toLowerCase().trim()

    return SITEMAP_DATA.map((section) => ({
      ...section,
      links: section.links.filter(
        (link) =>
          link.title.toLowerCase().includes(q) ||
          link.path.toLowerCase().includes(q) ||
          link.description.toLowerCase().includes(q)
      ),
    })).filter((section) => section.links.length > 0)
  }, [searchQuery])

  const totalLinks = React.useMemo(() => {
    return filteredSections.reduce((acc, curr) => acc + curr.links.length, 0)
  }, [filteredSections])

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      {/* Header */}
      <div className="border-b rule pb-8 mb-10">
        <div className="flex items-center gap-3 mb-2">
          <Compass className="h-5 w-5 brass-text" />
          <p className="font-mono text-xs uppercase tracking-widest teal-text font-semibold">
            INDEX DIRECTORY
          </p>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink)]">
          TR3-G Website Sitemap
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-custom)] max-w-2xl leading-relaxed">
          Complete structural directory of all public sections, client solutions, workforce terminals, and machine-readable protocol feeds across the TR3-G Innovations digital ecosystem.
        </p>

        {/* Real-time search filter */}
        <div className="mt-8 max-w-md relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-custom)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search directory pages, routes, or portals..."
            className="w-full rounded-lg border rule bg-[var(--surface)] pl-10 pr-4 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--muted-custom)] outline-none focus:border-[var(--brass)] transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[var(--muted-custom)] hover:text-[var(--ink)]"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Directory Sections */}
      <div className="space-y-12">
        {filteredSections.map((section) => {
          const Icon = section.icon
          return (
            <section key={section.category} className="space-y-5">
              <div className="flex items-start gap-3 border-b rule pb-3">
                <div className="p-2 rounded-lg bg-[var(--surface-2)] border rule shrink-0">
                  <Icon className="h-4 w-4 brass-text" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                    {section.category}
                  </h2>
                  <p className="text-xs text-[var(--muted-custom)]">
                    {section.description}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {section.links.map((link) => (
                  <Link
                    key={link.path}
                    href={link.path}
                    target={link.external ? "_blank" : undefined}
                    className="group rounded-xl border rule bg-[var(--surface)] p-5 hover:border-[var(--brass)]/50 hover:bg-[var(--surface-2)] transition flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <h3 className="font-heading text-sm font-semibold text-[var(--ink)] group-hover:text-[var(--brass)] transition">
                          {link.title}
                        </h3>
                        {link.badge && (
                          <span className="rounded-full bg-[var(--brass)]/15 border border-[var(--brass)]/30 px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--brass)]">
                            {link.badge}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[var(--muted-custom)] line-clamp-2 leading-relaxed">
                        {link.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t rule font-mono text-[11px] text-[var(--muted-custom)] group-hover:text-[var(--ink)] transition">
                      <span className="truncate">{link.path}</span>
                      {link.external ? (
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 ml-2 opacity-60 group-hover:opacity-100" />
                      ) : (
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 ml-2 group-hover:translate-x-1 transition-transform" />
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )
        })}

        {filteredSections.length === 0 && (
          <div className="rounded-xl border rule bg-[var(--surface)] p-12 text-center space-y-3">
            <p className="font-mono text-sm text-[var(--muted-custom)]">
              No matching pages found for "{searchQuery}"
            </p>
            <button
              onClick={() => setSearchQuery("")}
              className="btn-brass px-4 py-2 rounded text-xs font-semibold"
            >
              Reset Search Filter
            </button>
          </div>
        )}
      </div>

      {/* Directory Summary Footer Note */}
      <div className="mt-16 rounded-xl border border-[var(--brass)]/25 bg-[var(--surface)] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--brass)] block">
            Automated Crawler Endpoints
          </span>
          <p className="text-xs text-[var(--muted-custom)] mt-1">
            Need raw schema or automated indexing? Access our standard XML and robots protocols directly.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/sitemap.xml"
            target="_blank"
            className="btn-outline px-3.5 py-1.5 rounded font-mono text-xs flex items-center gap-1.5"
          >
            <Code className="h-3.5 w-3.5" />
            <span>sitemap.xml</span>
          </Link>
          <Link
            href="/robots.txt"
            target="_blank"
            className="btn-outline px-3.5 py-1.5 rounded font-mono text-xs flex items-center gap-1.5"
          >
            <Shield className="h-3.5 w-3.5" />
            <span>robots.txt</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
