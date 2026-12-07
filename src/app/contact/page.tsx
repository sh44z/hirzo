import Link from "next/link";
import PublicTabs from "@/components/PublicTabs";
import ContactForm, { type ContactService } from "./ContactForm";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string | string[] }>;
}) {
  const { service: requestedService } = await searchParams;
  const initialService: ContactService =
    requestedService === "hiring_training"
      ? "hiring_training"
      : "full_recruitment";

  return (
    <>
      <main className="contact-page">
        <div className="contact-page-inner">
          <Link className="back-link" href="/">
            ← Back to Hirzo
          </Link>
          <ContactForm initialService={initialService} />
        </div>
      </main>
      <PublicTabs activeTab="contact" />
    </>
  );
}
