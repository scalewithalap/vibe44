import { AdminPageShell } from "@/components/super-admin/common/page-shell";
import { getTranslations } from "next-intl/server";
import { getNewsletterSubscribers } from "@/app/actions/newsletter";
import { NewsletterTable } from "@/components/super-admin/newsletter/newsletter-table";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

export async function generateMetadata() {
  const t = await getTranslations("SuperAdmin.newsletter");
  return {
    title: `${t("title")} | Super Admin`,
    description: t("description", { count: 0 }),
  };
}

async function NewsletterContent() {
  const t = await getTranslations("SuperAdmin.newsletter");
  const result = await getNewsletterSubscribers();

  if (!result.success) {
    return (
      <AdminPageShell
        title={t("title")}
        description={t("description", { count: 0 })}
      >
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error Loading Subscribers</AlertTitle>
          <AlertDescription>
            {result.error ||
              "An unknown error occurred while fetching subscribers."}
          </AlertDescription>
        </Alert>
      </AdminPageShell>
    );
  }

  const { subscribers, totalCount } = result.data || {
    subscribers: [],
    totalCount: 0,
  };

  return (
    <AdminPageShell
      title={t("title")}
      description={t("description", { count: totalCount })}
    >
      <NewsletterTable subscribers={subscribers} />
    </AdminPageShell>
  );
}

export default function NewsletterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-slate-300 dark:text-slate-600" />
        </div>
      }
    >
      <NewsletterContent />
    </Suspense>
  );
}
