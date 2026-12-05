"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { projectApi } from "@/lib/api/project";
import { ArrowLeft, FolderPlus, ImageIcon, Tag, Type } from "lucide-react";

const TASK_TYPES = [
  {
    value: "text-classification",
    label: "Text Classification",
    desc: "Categorize documents, tickets, or intents",
    icon: Tag,
  },
  {
    value: "text-annotation",
    label: "Text Annotation",
    desc: "Span extraction, NER, and entity linking",
    icon: Type,
  },
  {
    value: "image-annotation",
    label: "Image Annotation",
    desc: "Bounding boxes, polygons, and visual QA",
    icon: ImageIcon,
  },
];

export default function NewProjectPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [taskType, setTaskType] = useState("text-classification");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter a project name.");
      return;
    }

    setLoading(true);

    try {
      await projectApi.create({
        name: name.trim(),
        description: description.trim(),
        taskType,
      });

      router.push("/projects");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create project.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => router.push("/projects")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Projects</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-500/25 bg-violet-500/12 text-violet-300">
              <FolderPlus className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                Create a Project
              </h1>
              <p className="text-xs text-zinc-400">
                Configure a new annotation workspace and dataset pipeline.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-white/[0.08] bg-[#0b0b13] p-5 sm:p-6 space-y-5 shadow-xl"
        >
          <div>
            <label
              htmlFor="name"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Project name *
            </label>
            <input
              id="name"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Customer Feedback Classification"
              className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:border-violet-500/60 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Description
            </label>
            <textarea
              id="description"
              rows={3}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the project's taxonomy and quality goals."
              className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:border-violet-500/60 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="taskType"
              className="mb-2 block text-xs font-medium text-zinc-300"
            >
              Annotation type *
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {TASK_TYPES.map(({ value, label, desc, icon: Icon }) => {
                const selected = taskType === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTaskType(value)}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      selected
                        ? "border-violet-500/55 bg-violet-500/[0.1]"
                        : "border-white/[0.07] bg-[#07070d] hover:border-white/[0.14]"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 mb-2 ${
                        selected ? "text-violet-300" : "text-zinc-400"
                      }`}
                    />
                    <p className="text-xs font-semibold text-white">{label}</p>
                    <p className="mt-1 text-[11px] text-zinc-500 leading-snug">
                      {desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-300"
            >
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2.5 border-t border-white/[0.06] pt-4">
            <button
              type="button"
              onClick={() => router.push("/projects")}
              className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.08]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-500/20 hover:from-violet-500 hover:via-fuchsia-500 hover:to-indigo-500 disabled:opacity-50"
            >
              {loading ? "Creating project..." : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
