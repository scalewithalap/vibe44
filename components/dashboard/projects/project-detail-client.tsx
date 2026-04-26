"use client";

import { type Project } from "@/lib/db/schema";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  ChevronLeft,
  Folder,
  Calendar,
  Clock,
  SquareCheckBig,
} from "lucide-react";
import { m } from "motion/react";

interface ProjectDetailClientProps {
  project: Project;
}

const getStatusColor = (status: Project["status"]) => {
  switch (status) {
    case "active":
      return "bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-500/20";
    case "in_progress":
      return "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 border-blue-500/20";
    case "completed":
      return "bg-purple-500/10 text-purple-500 hover:bg-purple-500/20 border-purple-500/20";
    case "archived":
      return "bg-gray-500/10 text-gray-400 hover:bg-gray-500/20 border-gray-500/20";
    default:
      return "bg-white/10 text-white hover:bg-white/20";
  }
};

export function ProjectDetailClient({ project }: ProjectDetailClientProps) {
  const t = useTranslations("Dashboard.Projects");

  const formatDate = (date: Date | null) => {
    if (!date) return t("time.unknown");
    return new Date(date).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex-1 space-y-4 px-2 pt-3 pb-4 md:space-y-6 md:px-4 md:pt-4 md:pb-6">
      {/* Header section with back button */}
      <div className="flex flex-col gap-4 mb-6">
        <div>
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="mb-4 -ml-3 text-muted-foreground"
          >
            <Link href="/dashboard/projects">
              <ChevronLeft className="mr-1 h-4 w-4" />
              {t("details.back")}
            </Link>
          </Button>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Folder className="h-6 w-6 text-primary" />
            </div>
            <div className="flex items-center gap-4 justify-center">
              <h1 className="text-3xl font-bold tracking-tight font-heading">
                {project.title}
              </h1>
            </div>
          </div>
        </div>
      </div>

      {/* Bento Grid Layout for Details */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Main Details Card */}
        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-2"
        >
          <Card className="h-full rounded-3xl border border-white/10 bg-white/50 dark:bg-white/5 shadow-xl shadow-primary/5">
            <CardHeader>
              <CardTitle className="text-lg font-heading">
                {t("details.description")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {project.description || t("empty")}
              </p>
            </CardContent>
          </Card>
        </m.div>

        {/* Metadata Card */}
        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="h-full gap-2 rounded-3xl border border-white/10 bg-white/50 dark:bg-white/5 shadow-xl shadow-primary/5">
            <CardHeader>
              <CardTitle className="text-lg font-heading">
                {t("details.meta")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {project.status && (
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span className="font-medium text-foreground flex items-center gap-2">
                    <SquareCheckBig className="h-4 w-4" />
                    {t("details.status")}
                  </span>
                  <Badge
                    variant="outline"
                    className={`text-[10px] uppercase font-semibold tracking-wider ${getStatusColor(
                      project.status,
                    )}`}
                  >
                    {t(`status.${project.status}`)}
                  </Badge>
                </div>
              )}

              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span className="font-medium text-foreground flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {t("details.created")}
                </span>
                <span>{formatDate(project.createdAt)}</span>
              </div>

              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span className="font-medium text-foreground flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {t("details.lastUpdated")}
                </span>
                <span>{formatDate(project.updatedAt)}</span>
              </div>
            </CardContent>
          </Card>
        </m.div>
      </div>
    </div>
  );
}
