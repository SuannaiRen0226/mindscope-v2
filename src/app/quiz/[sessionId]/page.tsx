import QuizClient from "@/components/QuizClient";

export default async function QuizPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  return <QuizClient sessionId={sessionId} />;
}
