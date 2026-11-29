import { redirect } from "next/navigation"

export default async function GuarantorRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const staffId = params.staff_id || params.staff_uid
  if (staffId && typeof staffId === "string") {
    redirect(`/guarantor-form?staff_id=${encodeURIComponent(staffId)}`)
  }
  redirect("/guarantor-form")
}
