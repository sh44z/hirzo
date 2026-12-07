import { redirect } from "next/navigation";

export default async function SharedJobPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = await params;
  redirect(`/?job=${encodeURIComponent(jobId)}#opportunities`);
}
