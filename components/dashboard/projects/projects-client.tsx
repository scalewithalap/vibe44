/**
 * =============================================================================
 * PROJECTS CLIENT
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";
import {
  Plus,
  Search,
  Folder,
  MoreHorizontal,
  Trash2,
  Pencil,
  CornerDownLeft,
  AlertCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import {
  createProject,
  deleteProject,
  updateProject,
} from "@/app/actions/projects";
import { type Project } from "@/lib/db/schema";
import { useTranslations } from "next-intl";

interface ProjectsClientProps {
  initialProjects: Project[];
  projectLimit: number;
  currentCount: number;
}

type ProjectStatus = NonNullable<Project["status"]>;

function isProjectStatus(value: string): value is ProjectStatus {
  return ["active", "in_progress", "completed", "archived"].includes(value);
}

/**
 * Projects Client component.
 */
export function ProjectsClient({
  initialProjects,
  projectLimit,
  currentCount: initialCount,
}: ProjectsClientProps) {
  const t = useTranslations("Dashboard.Projects");
  const tCommon = useTranslations("Common");
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [currentCount, setCurrentCount] = useState(initialCount);

  // Edit state
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStatus, setEditStatus] = useState<Project["status"]>("active");
  const [updating, setUpdating] = useState(false);

  // Delete state
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const isLimitReached = projectLimit !== -1 && currentCount >= projectLimit;

  const handleCreate = async () => {
    if (isLimitReached) {
      toast.error(t("toasts.projectLimitReached"));
      return;
    }

    if (!newTitle.trim()) {
      toast.error(t("toasts.titleRequired"));
      return;
    }
    setCreating(true);
    try {
      const res = await createProject({
        title: newTitle,
        description: newDescription,
        status: "active",
      });

      if (res.success && res.project) {
        toast.success(t("toasts.created"));
        setProjects([res.project, ...projects]);
        setCurrentCount((prev) => prev + 1);
        setNewTitle("");
        setNewDescription("");
        setIsCreateOpen(false);
      } else {
        toast.error(res.error || t("toasts.createFailed"));
      }
    } catch {
      toast.error(tCommon("error"));
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!projectToDelete) return;

    setIsDeleting(true);
    try {
      const res = await deleteProject({ id: projectToDelete });
      if (res.success) {
        toast.success(t("toasts.deleted"));
        setProjects(projects.filter((p) => p.id !== projectToDelete));
        setCurrentCount((prev) => prev - 1);
        setProjectToDelete(null);
      } else {
        toast.error(res.error || t("toasts.deleteFailed"));
      }
    } catch {
      toast.error(t("toasts.deleteFailed"));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setEditTitle(project.title);
    setEditDescription(project.description || "");
    setEditStatus(project.status || "active");
  };

  const handleUpdate = async () => {
    if (!editingProject) return;

    if (!editTitle.trim()) {
      toast.error(t("toasts.titleRequired"));
      return;
    }
    setUpdating(true);
    try {
      const res = await updateProject({
        id: editingProject.id,
        title: editTitle,
        description: editDescription || undefined,
        status:
          editStatus === null
            ? undefined
            : (editStatus as
                | "active"
                | "in_progress"
                | "completed"
                | "archived"),
      });

      if (res.success && res.project) {
        toast.success(t("toasts.updated"));
        setProjects(
          projects.map((p) => (p.id === res.project!.id ? res.project! : p)),
        );
        setEditingProject(null);
      } else {
        toast.error(res.error || t("toasts.updateFailed"));
      }
    } catch {
      toast.error(tCommon("error"));
    } finally {
      setUpdating(false);
    }
  };

  const filteredProjects = projects.filter((p) =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const formatDate = (date: Date | null) => {
    if (!date) return t("time.unknown");
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    if (minutes < 1) return tCommon("Time.justNow");
    if (minutes < 60) return t("time.minutesAgo", { count: minutes });
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return t("time.hoursAgo", { count: hours });
    const days = Math.floor(hours / 24);
    return t("time.daysAgo", { count: days });
  };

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

  return (
    <div className="flex-1 space-y-4 px-2 pt-3 pb-4 md:space-y-6 md:px-4 md:pt-4 md:pb-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-2 md:mb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight font-heading">
            {t("title")}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            {t("description")}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {isLimitReached && (
            <Button
              variant="outline"
              size="sm"
              asChild
              className="flex gap-1.5 py-1.5 px-3 border-amber-500/20 bg-amber-500/5 text-amber-500 hover:bg-amber-500/10 hover:text-amber-600 hover:border-amber-500/30 font-semibold animate-in fade-in slide-in-from-right-2 duration-500 cursor-pointer"
            >
              <Link href="/pricing">
                <AlertCircle className="size-3.5" />
                {t("limitReached")}
              </Link>
            </Button>
          )}
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="ml-2" disabled={isLimitReached}>
                <Plus className="h-4 w-4" /> {t("newProject")}
              </Button>
            </DialogTrigger>
            <DialogContent
              className="bg-white/50"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleCreate();
                }
              }}
            >
              <DialogHeader>
                <DialogTitle>{t("createTitle")}</DialogTitle>
                <DialogDescription>{t("createDesc")}</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-4">
                  <FloatingLabelInput
                    id="title"
                    label={t("placeholders.name")}
                    placeholder={t("placeholders.name")}
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="bg-white/5 border-white/10 focus-visible:bg-white/10 h-12"
                  />
                  <FloatingLabelInput
                    id="description"
                    label={t("placeholders.desc")}
                    placeholder={t("placeholders.desc")}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    className="bg-white/5 border-white/10 focus-visible:bg-white/10 h-12"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleCreate} disabled={creating}>
                  {creating ? (
                    <>
                      {t("buttons.creating")}
                      <span className="ml-0.5 animate-spin">⏳</span>
                    </>
                  ) : (
                    <>
                      {t("buttons.create")}
                      <CornerDownLeft strokeWidth={3} />
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex items-center mb-6 space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder={t("placeholders.search")}
            className="pl-8 bg-white/50 border-white/10 focus-visible:bg-white/10 transition-colors"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          {searchQuery ? t("emptySearch") : t("empty")}
        </div>
      ) : (
        <div className="grid gap-3 md:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <Card
              key={project.id}
              className="relative overflow-hidden rounded-2xl border-border bg-background/50 backdrop-blur-2xl shadow-xl shadow-primary/5 hover:bg-muted/50 transition-all duration-500 cursor-pointer group"
            >
              {/* Iridescent Shine Overlay */}
              <div className="absolute inset-0 bg-linear-to-br from-primary/5 via-transparent to-transparent opacity-20 pointer-events-none group-hover:opacity-30 transition-opacity" />

              <div className="relative z-10">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-4">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div className="p-2 bg-primary/10 rounded-md shrink-0">
                      <Folder className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <Link
                        href={`/dashboard/projects/${project.id}`}
                        className="hover:underline min-w-0 flex-1"
                      >
                        <CardTitle
                          className="text-base font-heading truncate"
                          title={project.title}
                        >
                          {project.title}
                        </CardTitle>
                      </Link>
                      {project.status && (
                        <Badge
                          variant="outline"
                          className={`text-[10px] uppercase font-semibold tracking-wider shrink-0 ${getStatusColor(project.status)}`}
                        >
                          {t(`status.${project.status}`)}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">{tCommon("openMenu")}</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link
                          href={`/dashboard/projects/${project.id}`}
                          className="cursor-pointer"
                        >
                          <Folder className="mr-0.5 h-4 w-4" />{" "}
                          {t("details.title")}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleEdit(project)}
                        className="cursor-pointer"
                      >
                        <Pencil className="mr-0.5 h-4 w-4" /> {tCommon("edit")}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        className="cursor-pointer"
                        onClick={() => setProjectToDelete(project.id)}
                      >
                        <Trash2 className="mr-0.5 h-4 w-4" />{" "}
                        {tCommon("delete")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent>
                  {project.description && (
                    <p className="text-md text-muted-foreground line-clamp-2 mt-1 mb-4 min-h-10">
                      {project.description}
                    </p>
                  )}
                  <div className="flex flex-wrap justify-end items-center gap-x-2 text-xs text-muted-foreground">
                    <span>
                      {t("created", { date: formatDate(project.createdAt) })}
                    </span>
                    {project.updatedAt &&
                      project.createdAt &&
                      new Date(project.updatedAt).getTime() !==
                        new Date(project.createdAt).getTime() && (
                        <>
                          <span>•</span>
                          <span>
                            {t("updated", {
                              date: formatDate(project.updatedAt),
                            })}
                          </span>
                        </>
                      )}
                  </div>
                </CardContent>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!projectToDelete}
        onOpenChange={(open) => !open && setProjectToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{tCommon("confirmDelete")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteConfirmation")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>
              {tCommon("cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeleting ? (
                <>
                  {tCommon("deleting")}
                  <span className="ml-0.5 animate-spin">⏳</span>
                </>
              ) : (
                tCommon("delete")
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={!!editingProject}
        onOpenChange={(open) => !open && setEditingProject(null)}
      >
        <DialogContent
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleUpdate();
            }
          }}
        >
          <DialogHeader>
            <DialogTitle>{t("editTitle")}</DialogTitle>
            <DialogDescription>{t("editDesc")}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-4">
              <FloatingLabelInput
                id="edit-title"
                label={t("placeholders.name")}
                placeholder={t("placeholders.name")}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="bg-white/5 border-white/10 focus-visible:bg-white/10 h-12"
              />
              <FloatingLabelInput
                id="edit-description"
                label={t("placeholders.desc")}
                placeholder={t("placeholders.desc")}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="bg-white/5 border-white/10 focus-visible:bg-white/10 h-12"
              />
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground">
                  {t("placeholders.status")}
                </label>
                <Select
                  value={editStatus || "active"}
                  onValueChange={(value) => {
                    if (isProjectStatus(value)) setEditStatus(value);
                  }}
                >
                  <SelectTrigger className="bg-white/5 border-white/10 h-12">
                    <SelectValue placeholder={t("placeholders.status")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">{t("status.active")}</SelectItem>
                    <SelectItem value="in_progress">
                      {t("status.in_progress")}
                    </SelectItem>
                    <SelectItem value="completed">
                      {t("status.completed")}
                    </SelectItem>
                    <SelectItem value="archived">
                      {t("status.archived")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingProject(null)}>
              {tCommon("cancel")}
            </Button>
            <Button onClick={handleUpdate} disabled={updating}>
              {updating ? (
                <>
                  {tCommon("saving")}
                  <span className="ml-0.5 animate-spin">⏳</span>
                </>
              ) : (
                <>
                  {tCommon("saveChanges")}
                  <CornerDownLeft strokeWidth={3} />
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
