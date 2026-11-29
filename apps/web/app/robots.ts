import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://www.tr3-g.com.ng").replace(/\/$/, "")

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",
          "/admin",
          "/api/admin/",
          "/api/attendance/action",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
