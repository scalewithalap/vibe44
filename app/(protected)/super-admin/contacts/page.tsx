/**
 * =============================================================================
 * CONTACTS
 * =============================================================================
 *
 * Page component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { getContactSubmissions } from "@/app/actions/contact";
import { ContactsTable } from "./contacts-table";
import { AdminPageShell } from "@/components/super-admin/page-shell";
import { getTranslations } from "next-intl/server";

/**
 * Dynamic.
 */
export const dynamic = "force-dynamic";

export default async function ContactsPage() {
  const t = await getTranslations("SuperAdmin.contacts");
  const result = await getContactSubmissions();
  const submissions =
    result.success && result.data ? result.data.submissions : [];
  const totalCount = result.success && result.data ? result.data.totalCount : 0;

  return (
    <AdminPageShell
      title={t("title")}
      description={t("description", { count: totalCount })}
    >
      <ContactsTable entries={submissions} />
    </AdminPageShell>
  );
}
