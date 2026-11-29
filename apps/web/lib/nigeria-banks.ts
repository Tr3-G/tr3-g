import banksData from "@/data/nigeria-banks.json"

export interface BankInfo {
  name: string
  code: string
  slug?: string
}

export const NIGERIAN_BANKS: BankInfo[] = banksData

export function getBankByCode(code: string | undefined | null): BankInfo | undefined {
  if (!code) return undefined
  const cleanCode = code.trim()
  return NIGERIAN_BANKS.find((b) => b.code === cleanCode)
}

export function getBankByName(name: string | undefined | null): BankInfo | undefined {
  if (!name) return undefined
  const cleanName = name.trim().toLowerCase()
  return NIGERIAN_BANKS.find((b) => b.name.toLowerCase() === cleanName)
}
