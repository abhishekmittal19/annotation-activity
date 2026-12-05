"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { projectApi } from "@/lib/api/project";
import { ArrowUpRight, FolderKanban, Plus } from "lucide-react";

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProjects() {
      try {
        const result = await projectApi.getMyProjects();
        if (!cancelled) setProjects(result);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load projects.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProjects();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-500/25 bg-violet-500/12 text-violet-300">
                <FolderKanban className="h-4 w-4" />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                Projects
              </h1>
              {!loading && (
                <span className="rounded-full border border-white/[0.08] bg-[#0b0b13] px-2.5 py-0.5 font-mono text-[11px] text-zinc-400 tabular-nums">
                  {projects.length}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Manage your annotation workspaces, taxonomies, and datasets.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/projects/new")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-500/20 transition-all hover:from-violet-500 hover:via-fuchsia-500 hover:to-indigo-500"
          >
            <Plus className="h-4 w-4" />
            <span>Create Project</span>
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-4 text-xs text-rose-300"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 animate-pulse">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-44 rounded-2xl border border-white/[0.06] bg-[#0b0b13]"
              />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0b0b13] p-12 text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-violet-500/25 bg-violet-500/12 text-violet-300">
              <FolderKanban className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold text-white">
              No projects yet
            </h2>
            <p className="mt-1.5 text-xs text-zinc-400">
              Create your first project to organize datasets and annotation
              workflows.
            </p>
            <button
              type="button"
              onClick={() => router.push("/projects/new")}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-500/20 hover:from-violet-500 hover:via-fuchsia-500 hover:to-indigo-500"
            >
              <Plus className="h-4 w-4" />
              <span>Create your first project</span>
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <article
                key={project._id}
                onClick={() => router.push(`/projects/${project._id}`)}
                role="link"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    router.push(`/projects/${project._id}`);
                  }
                }}
                className="group cursor-pointer rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 transition-all hover:border-violet-500/40 hover:bg-[#100f1b] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-sm font-semibold text-white group-hover:text-violet-300 transition-colors">
                    {project.name}
                  </h2>
                  <span className="shrink-0 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                    {project.status}
                  </span>
                </div>

                <p className="mt-2.5 line-clamp-2 text-xs text-zinc-400 leading-relaxed">
                  {project.description || "No description provided."}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3.5 text-xs">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                      Annotation type
                    </p>
                    <p className="mt-0.5 font-medium capitalize text-zinc-200">
                      {project.taskType.replaceAll("-", " ")}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] font-medium text-zinc-400 group-hover:text-violet-300 transition-colors">
                    <span className="font-mono tabular-nums">
                      {new Date(project.createdAt).toLocaleDateString()}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
