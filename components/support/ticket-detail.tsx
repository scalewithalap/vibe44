/**
 * =============================================================================
 * TICKET DETAIL
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, MoreVertical } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { TicketReplyForm } from "./ticket-reply-form";
import Link from "next/link";
import { useTranslations, useFormatter } from "next-intl";

interface TicketDetailProps {
  ticket: {
    id: string;
    subject: string;
    description: string | null;
    status: string | null;
    priority: string | null;
    category: string | null;
    createdAt: Date | null | string;
    user?: {
      email: string;
      fullName: string | null;
    };
  };
  replies: Array<{
    id: string;
    content: string;
    createdAt: Date | null | string;
    user: {
      email: string;
      fullName: string | null;
    } | null;
  }>;
  isAdmin: boolean;
}

/**
 * @component TicketDetail
 * @description Comprehensive view of a support ticket including metadata and reply history. Distinguishes between customer and support agent replies.
 *
 * Design:
 * - Both the ticket detail and replies are wrapped in glassmorphic cards to distinctively separate content from the dashboard background.
 *
 * @prop {object} ticket - Ticket data
 * @prop {Array} replies - List of replies
 * @prop {boolean} isAdmin - Whether current user is admin
 */
export function TicketDetail({ ticket, replies }: TicketDetailProps) {
  const t = useTranslations("Support.tickets");
    const tCommon = useTranslations("Common");
  const format = useFormatter();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/tickets">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h2 className="text-2xl font-bold font-heading">{ticket.subject}</h2>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className="font-mono">
              {ticket.id.slice(0, 8)}
            </Badge>
            <span className="text-muted-foreground text-sm">•</span>
            <span className="text-muted-foreground text-sm">
              {ticket.createdAt
                ? t("detail.opened", {
                    date: format.dateTime(new Date(ticket.createdAt), {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    }),
                  })
                : t("statusLabel.unknown")}
            </span>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Badge variant={ticket.status === "Open" ? "default" : "secondary"}>
            {ticket.status
              ? t(`statusLabel.${ticket.status.toLowerCase()}`)
              : t("statusLabel.open")}
          </Badge>
          <Badge
            variant="outline"
            className={
              ticket.priority === "High"
                ? "border-red-500/50 text-red-500"
                : ticket.priority === "Medium"
                  ? "border-amber-500/50 text-amber-500"
                  : "border-blue-500/50 text-blue-500"
            }
          >
            {ticket.priority
              ? t(`priorityLabel.${ticket.priority.toLowerCase()}`)
              : t("priorityLabel.normal")}
          </Badge>
          <Button variant="ghost" size="icon">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          {/* Original Ticket */}
          <Card className="border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>
                      {ticket.user?.fullName?.[0] ||
                        ticket.user?.email?.[0] ||
                        "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">
                      {ticket.user?.fullName || tCommon("Labels.user")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {ticket.user?.email}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">
                  {ticket.createdAt
                    ? format.dateTime(new Date(ticket.createdAt), {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "numeric",
                      })
                    : ""}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {ticket.description}
              </p>
            </CardContent>
          </Card>

          {/* Replies */}
          {replies.map((reply) => {
            // Assuming if it's not the ticket owner, it's support/admin.
              const tCommon = useTranslations("Common");
            const isSupport = reply.user?.email !== ticket.user?.email;

            return (
              <Card
                key={reply.id}
                className={
                  isSupport
                    ? "border-indigo-500/20 bg-indigo-500/5"
                    : "border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm"
                }
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar
                        className={
                          isSupport ? "border-2 border-indigo-500" : ""
                        }
                      >
                        <AvatarFallback
                          className={
                            isSupport ? "bg-indigo-600 text-white" : ""
                          }
                        >
                          {reply.user?.fullName?.[0] ||
                            reply.user?.email?.[0] ||
                            "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">
                          {reply.user?.fullName || tCommon("Labels.user")}
                        </p>
                        <p
                          className={
                            isSupport
                              ? "text-xs text-indigo-400"
                              : "text-xs text-muted-foreground"
                          }
                        >
                          {isSupport
                            ? t("detail.supportAgent")
                            : t("detail.customer")}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {reply.createdAt
                        ? format.dateTime(new Date(reply.createdAt), {
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "numeric",
                          })
                        : ""}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {reply.content}
                  </p>
                </CardContent>
              </Card>
            );
          })}

          <TicketReplyForm ticketId={ticket.id} />
        </div>

        <div className="space-y-6">
          <Card className="border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">{t("detail.title")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {t("detail.assignee")}
                </span>
                <div className="flex items-center gap-2">
                  <Avatar className="h-5 w-5">
                    <AvatarFallback className="text-[10px]">
                      {t("detail.unassignedInitials")}
                    </AvatarFallback>
                  </Avatar>
                  <span>{t("detail.unassigned")}</span>
                </div>
              </div>
              <Separator className="bg-white/10" />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("priority")}</span>
                <span
                  className={
                    ticket.priority === "High"
                      ? "text-red-500 font-medium"
                      : "text-foreground font-medium"
                  }
                >
                  {ticket.priority
                    ? t(`priorityLabel.${ticket.priority.toLowerCase()}`)
                    : t("priorityLabel.normal")}
                </span>
              </div>
              <Separator className="bg-white/10" />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {t("categoryLabels.select")}
                </span>
                <span>
                  {ticket.category
                    ? t(`categoryLabels.${ticket.category}`)
                    : t("categoryLabels.general")}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
