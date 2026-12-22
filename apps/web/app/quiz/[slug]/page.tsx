import PublicQuizForm from "./public-quiz-form"

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <PublicQuizForm slug={slug} />
}
