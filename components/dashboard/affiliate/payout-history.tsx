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

// Mock data for payouts
const PAYOUTS = [
  {
    id: "1",
    amount: "50.00",
    status: "Completed",
    date: "2024-02-01",
  },
  {
    id: "2",
    amount: "120.00",
    status: "Processing",
    date: "2024-02-15",
  },
];

export function PayoutHistory() {
  const t = useTranslations("Dashboard.Affiliate");
  return (
    <Card className="flex flex-col h-full border-white/20 bg-white/60 dark:bg-black/60 backdrop-blur-3xl shadow-lg">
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
              <TableHead>{t("table.date")}</TableHead>
              <TableHead>{t("table.amount")}</TableHead>
              <TableHead className="text-right">{t("table.status")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PAYOUTS.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="h-24 text-center text-muted-foreground"
                >
                  {t("payoutEmpty")}
                </TableCell>
              </TableRow>
            ) : (
              PAYOUTS.map((payout) => (
                <TableRow
                  key={payout.id}
                  className="hover:bg-muted/50 border-border/50"
                >
                  <TableCell>{payout.date}</TableCell>
                  <TableCell>{payout.amount}</TableCell>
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
