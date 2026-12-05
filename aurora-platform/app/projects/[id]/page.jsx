"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { projectApi } from "@/lib/api/project";
import { datasetApi } from "@/lib/api/dataset";
import { ArrowLeft, Database, FileSpreadsheet, UploadCloud } from "lucide-react";

export default function ProjectDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id;

  const [project, setProject] = useState(null);
  const [datasets, setDatasets] = useState([]);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProjectData() {
      try {
        const projects = await projectApi.getMyProjects();
        const currentProject = projects.find((item) => item._id === projectId);

        if (!currentProject) {
          throw new Error("Project not found or you don't have access to it.");
        }

        const projectDatasets = await datasetApi.getByProject(projectId);

        if (!cancelled) {
          setProject(currentProject);
          setDatasets(projectDatasets);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load project.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (projectId) loadProjectData();

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  function handleFileChange(event) {
    setFile(event.target.files?.[0] ?? null);
    setError("");
    setSuccess("");
  }

  async function handleUpload(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!file) {
      setError("Please select a CSV or JSON file.");
      return;
    }

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (extension !== "csv" && extension !== "json") {
      setError("Only CSV and JSON files are supported.");
      return;
    }

    if (file.size === 0) {
      setError("The selected file is empty.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must not exceed 5 MB.");
      return;
    }

    setUploading(true);

    try {
      const uploadedDataset = await datasetApi.upload(projectId, file);
      setDatasets((current) => [uploadedDataset, ...current]);
      setFile(null);
      setSuccess("Dataset uploaded successfully.");

      const input = document.getElementById("dataset-file");
      if (input) input.value = "";
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload dataset.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => router.push("/projects")}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-violet-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Projects</span>
        </button>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-28 rounded-2xl border border-white/[0.06] bg-[#0b0b13]" />
            <div className="h-52 rounded-2xl border border-white/[0.06] bg-[#0b0b13]" />
          </div>
        ) : (
          <>
            {error && (
              <div
                role="alert"
                className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-4 text-xs text-rose-300"
              >
                {error}
              </div>
            )}

            {project && (
              <>
                <section className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h1 className="text-xl font-bold tracking-tight text-white">
                        {project.name}
                      </h1>
                      <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                        {project.description || "No description provided."}
                      </p>
                    </div>

                    <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase text-emerald-300">
                      {project.status}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-white/[0.06] pt-4 text-xs text-zinc-400">
                    <span>
                      Annotation type:{" "}
                      <strong className="capitalize text-zinc-200">
                        {project.taskType.replaceAll("-", " ")}
                      </strong>
                    </span>
                    <span className="text-zinc-700">·</span>
                    <span className="font-mono text-[11px] text-zinc-500">
                      Created {new Date(project.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </section>

                <section className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-5 sm:p-6">
                  <div className="flex items-center gap-2">
                    <UploadCloud className="h-4 w-4 text-violet-400" />
                    <h2 className="text-sm font-semibold text-white">
                      Upload Dataset
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    Upload a CSV or JSON file containing records for this
                    project. Maximum file size: 5 MB.
                  </p>

                  <form onSubmit={handleUpload} className="mt-4 space-y-4">
                    <div>
                      <label
                        htmlFor="dataset-file"
                        className="mb-1.5 block text-xs font-medium text-zinc-300"
                      >
                        Choose file
                      </label>
                      <input
                        id="dataset-file"
                        type="file"
                        accept=".csv,.json"
                        onChange={handleFileChange}
                        disabled={uploading}
                        className="block w-full rounded-xl border border-dashed border-white/[0.12] bg-[#07070d] p-3 text-xs text-zinc-300 file:mr-4 file:rounded-lg file:border-0 file:bg-violet-500/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-violet-200 hover:file:bg-violet-500/30"
                      />
                    </div>

                    {file && (
                      <p className="font-mono text-xs text-zinc-400">
                        Selected: {file.name} ({(file.size / 1024).toFixed(1)}{" "}
                        KB)
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={uploading || !file}
                      className="rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-500/20 hover:from-violet-500 hover:via-fuchsia-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {uploading ? "Uploading..." : "Upload Dataset"}
                    </button>
                  </form>

                  {success && (
                    <p
                      role="status"
                      className="mt-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-300"
                    >
                      {success}
                    </p>
                  )}
                </section>

                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Database className="h-4 w-4 text-emerald-400" />
                      <h2 className="text-sm font-semibold text-white">
                        Uploaded Datasets
                      </h2>
                    </div>
                    <span className="rounded-full border border-white/[0.08] bg-[#0b0b13] px-2.5 py-0.5 font-mono text-[11px] text-zinc-400 tabular-nums">
                      {datasets.length} dataset
                      {datasets.length === 1 ? "" : "s"}
                    </span>
                  </div>

                  {datasets.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#0b0b13] p-8 text-center text-xs text-zinc-400">
                      No datasets uploaded yet.
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {datasets.map((dataset) => (
                        <article
                          key={dataset._id}
                          className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-4 transition-colors hover:border-violet-500/25"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-2.5 min-w-0">
                              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#07070d] text-violet-300">
                                <FileSpreadsheet className="h-4 w-4" />
                              </div>
                              <div className="min-w-0">
                                <h3 className="truncate text-xs font-semibold text-white">
                                  {dataset.originalFileName || dataset.name}
                                </h3>
                                <p className="mt-0.5 font-mono text-[11px] text-zinc-400 tabular-nums">
                                  {dataset.recordCount} records
                                </p>
                              </div>
                            </div>

                            <span className="shrink-0 rounded-full border border-white/[0.08] bg-[#07070d] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-zinc-300">
                              {dataset.fileType}
                            </span>
                          </div>

                          <p className="mt-3 border-t border-white/[0.05] pt-2.5 font-mono text-[10px] text-zinc-500">
                            Uploaded{" "}
                            {new Date(dataset.createdAt).toLocaleString()}
                          </p>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
