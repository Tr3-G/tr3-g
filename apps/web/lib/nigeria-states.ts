import nigeriaData from "@/data/nigeria-states-lgas.json"

export type NigeriaState = keyof typeof nigeriaData

export const NIGERIA_STATES_LGAS: Record<string, string[]> = nigeriaData

export const NIGERIA_STATES: string[] = Object.keys(nigeriaData).sort((a, b) =>
  a.localeCompare(b)
)

export function getLgasForState(stateName: string | undefined | null): string[] {
  if (!stateName) return []
  const trimmed = stateName.trim()
  if (!trimmed) return []

  // Direct match
  if (NIGERIA_STATES_LGAS[trimmed]) {
    return NIGERIA_STATES_LGAS[trimmed]
  }

  // Case-insensitive match or match without " State" suffix
  const normalized = trimmed.toLowerCase().replace(/\s+state$/, "")
  const foundKey = Object.keys(NIGERIA_STATES_LGAS).find((key) => {
    const keyNorm = key.toLowerCase().replace(/\s+state$/, "")
    return (
      keyNorm === normalized ||
      (normalized.includes("abuja") && key.includes("Federal Capital")) ||
      (normalized.includes("fct") && key.includes("Federal Capital"))
    )
  })

  return foundKey ? NIGERIA_STATES_LGAS[foundKey] || [] : []
}
