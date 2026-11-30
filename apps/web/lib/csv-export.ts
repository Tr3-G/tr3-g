/**
 * Utility to export table data as a downloadable CSV file.
 * Handles proper CSV escaping, RFC 4180 quotation, UTF-8 BOM for Microsoft Excel compatibility,
 * and reliable client-side browser download triggers.
 */

export function exportToCSV(
  filename: string,
  headers: string[],
  rows: (string | number | boolean | null | undefined)[][]
) {
  if (typeof window === "undefined") return

  const escapeCell = (val: string | number | boolean | null | undefined): string => {
    if (val === null || val === undefined) return '""'
    const str = String(val).replace(/"/g, '""')
    return `"${str}"`
  }

  const csvRows = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(",")),
  ]

  // Prepend UTF-8 BOM (\uFEFF) so Excel correctly recognizes UTF-8 formatting and special characters
  const csvContent = "\uFEFF" + csvRows.join("\r\n")
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)

  const cleanFilename = filename.endsWith(".csv") ? filename : `${filename}.csv`
  const link = document.createElement("a")
  link.setAttribute("href", url)
  link.setAttribute("download", cleanFilename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
