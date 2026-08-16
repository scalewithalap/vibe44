/**
 * =============================================================================
 * PAYOUT HISTORY
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTranslations } from "next-intl";

import { type affiliatePayouts } from "@/lib/db/schema";

interface PayoutHistoryProps {
  payouts: (typeof affiliatePayouts.$inferSelect)[];
}

/**
 * Payout History component.
 */
export function PayoutHistory({ payouts }: PayoutHistoryProps) {
  const t = useTranslations("Dashboard.Affiliate");
    const tCommon = useTranslations("Common");
  return (
    <Card className="flex flex-col h-full border-border bg-background/50 backdrop-blur-2xl shadow-lg overflow-hidden">
      <div className="p-6 border-b border-border/50">
        <h3 className="font-heading text-lg font-semibold">
          {t("payoutHistory")}
        </h3>
        <p className="text-sm text-muted-foreground">{t("payoutDesc")}</p>
      </div>
      <div className="flex-1 p-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/50">
              <TableHead>{tCommon("Labels.date")}</TableHead>
              <TableHead>{tCommon("Labels.amount")}</TableHead>
              <TableHead className="text-right">{tCommon("Labels.status")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payouts.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="h-24 text-center text-muted-foreground"
                >
                  {t("payoutEmpty")}
                </TableCell>
              </TableRow>
            ) : (
              payouts.map((payout) => (
                <TableRow
                  key={payout.id}
                  className="hover:bg-muted/50 border-border/50"
                >
                  <TableCell>
                    {payout.requestedAt
                      ? new Date(payout.requestedAt).toLocaleDateString()
                      : "—"}
                  </TableCell>
                  <TableCell>${(payout.amount / 100).toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    <span className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ring-green-600/20 bg-green-50 text-green-700 dark:bg-green-900/10 dark:text-green-400">
                      {payout.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
