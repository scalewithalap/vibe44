/**
 * =============================================================================
 * CONTACT SUBMISSION DETAIL PAGE
 * =============================================================================
 *
 * This page displays the full details of a specific contact form submission.
 * It uses the same architectural pattern as the support ticket detail view.
 *
 * @module app/(protected)/super-admin/contacts/[id]/page
 * =============================================================================
 */

import { getContactSubmissionById } from "@/app/actions/contact";
import { notFound } from "next/navigation";
import { ContactDetailView } from "@/app/(protected)/super-admin/contacts/contact-detail-view";

interface ContactPageProps {
  params: Promise<{ id: string }>;
}

export default async function ContactSubmissionPage({
  params,
}: ContactPageProps) {
  const { id } = await params;

  const result = await getContactSubmissionById(id);

  if (!result.success || !result.data) {
    notFound();
  }

  const submission = result.data;

  return (
    <div className="px-4 pt-3 md:px-6 md:pt-6">
      <ContactDetailView contact={submission} />
    </div>
  );
}
