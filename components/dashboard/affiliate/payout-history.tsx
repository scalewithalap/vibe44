import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface PayoutHistoryProps {
  payouts: Array<{
    id: string;
    amount: number;
    status: string | null;
    requestedAt: Date | null;
    completedAt: Date | null;
  }>;
}

export function PayoutHistory({ payouts }: PayoutHistoryProps) {
  return (
    <Card className="border-white/20 bg-white/60 dark:bg-black/60 backdrop-blur-3xl shadow-lg shadow-slate-500/10 hover:shadow-slate-500/20 transition-all duration-300">
      <CardHeader>
        <CardTitle>Payout History</CardTitle>
        <CardDescription>Your commission payment history</CardDescription>
      </CardHeader>
      <CardContent>
        {payouts.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No payouts yet. Start referring to earn commissions!
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payouts.map((payout) => (
                <TableRow key={payout.id}>
                  <TableCell>
                    {payout.requestedAt
                      ? new Date(payout.requestedAt).toLocaleDateString()
                      : "-"}
                  </TableCell>
                  <TableCell className="font-medium">
                    ${(payout.amount / 100).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        payout.status === "completed"
                          ? "default"
                          : payout.status === "pending"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {payout.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
