"use client";

import { useState, useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import { annotationsApi } from "@/lib/api/annotations";
import {
  setInitialAnnotations,
  setSelectedObjectId,
  setActiveClassLabel,
  setToolMode,
  setZoomLevel,
  addAnnotation,
  updateAnnotation,
  deleteAnnotation,
  undo,
  redo,
} from "@/store/annotationSlice";
import { tasksApi } from "@/lib/api/tasks";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { WorkflowTimeline } from "@/components/shared/WorkflowTimeline";
import {
  MousePointer,
  Square,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Undo2,
  Redo2,
  Save,
  Send,
  Trash2,
  AlertCircle,
  Clock,
  CheckCircle,
  Layers,
  Tag,
  AlertTriangle,
  Sparkles,
} from "lucide-react";

const CLASS_COLORS = {
  Car: "#a78bfa",
  Pedestrian: "#fb7185",
  Cyclist: "#34d399",
  "Traffic Sign": "#fbbf24",
};

export function AnnotationWorkspace({ taskId }) {
  const dispatch = useAppDispatch();
  const {
    annotations,
    selectedObjectId,
    activeClassLabel,
    toolMode,
    zoomLevel,
  } = useAppSelector((state) => state.annotation);

  const [activeTask, setActiveTask] = useState(null);
  const [activeTaskId, setActiveTaskId] = useState(taskId || null);

  const [tasks, setTasks] = useState([]);
  const [isLoadingTask, setIsLoadingTask] = useState(false);
  const [timeSpent, setTimeSpent] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);

  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState(null);
  const [currentBox, setCurrentBox] = useState(null);

  useEffect(() => {
    if (!activeTaskId) return;

    const loadTask = async () => {
      setIsLoadingTask(true);
      try {
        const task = await tasksApi.getTaskById(activeTaskId);
        setActiveTask(task);
      } catch (error) {
        console.error("Failed to load task:", error);
        setActiveTask(null);
        setNotification("Failed to load task");
      } finally {
        setIsLoadingTask(false);
      }
    };

    loadTask();
  }, [activeTaskId]);

  useEffect(() => {
    const loadTasks = async () => {
      setIsLoadingTask(true);
      try {
        const response = await tasksApi.getTasks({
          page: 1,
          pageSize: 20,
        });
        const items = response.items || [];
        setTasks(items);
        if (items.length > 0) {
          setActiveTaskId((prev) => prev || items[0].id || items[0]._id);
        }
      } catch (error) {
        console.error("Failed to load tasks:", error);
        setTasks([]);
        setNotification("Failed to load tasks from server");
      } finally {
        setIsLoadingTask(false);
      }
    };

    loadTasks();
  }, []);

  useEffect(() => {
    if (!activeTaskId) return;

    const loadAnnotations = async () => {
      try {
        dispatch(setInitialAnnotations([]));
        const records = await annotationsApi.getByTask(activeTaskId);

        const mappedAnnotations = records.map((record) => ({
          id: record._id,
          label: record.label,
          color: CLASS_COLORS[record.label] || "#a78bfa",
          geometry: {
            x: record.data?.x ?? 0,
            y: record.data?.y ?? 0,
            width: record.data?.width ?? 0,
            height: record.data?.height ?? 0,
          },
          confidence: record.confidence ?? 1,
          attributes: {
            occlusion: "NONE",
            truncated: false,
            difficult: false,
          },
        }));

        dispatch(setInitialAnnotations(mappedAnnotations));
      } catch (error) {
        console.error("Failed to load annotations:", error);
        dispatch(setInitialAnnotations([]));
      }
    };

    loadAnnotations();
  }, [activeTaskId, dispatch]);

  useEffect(() => {
    if (!activeTask) return;
    const timer = window.setTimeout(() => {
      setTimeSpent(activeTask.timeSpentSeconds || 0);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [activeTask]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const selectedObject = annotations.find((a) => a.id === selectedObjectId);

  const handleMouseDown = (e) => {
    if (toolMode !== "RECTANGLE") return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / (zoomLevel / 100);
    const y = (e.clientY - rect.top) / (zoomLevel / 100);
    setIsDrawing(true);
    setStartPos({ x, y });
    setCurrentBox({ x, y, w: 0, h: 0 });
  };

  const handleMouseMove = (e) => {
    if (!isDrawing || !startPos || toolMode !== "RECTANGLE") return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const currentX = (e.clientX - rect.left) / (zoomLevel / 100);
    const currentY = (e.clientY - rect.top) / (zoomLevel / 100);

    const x = Math.min(startPos.x, currentX);
    const y = Math.min(startPos.y, currentY);
    const w = Math.abs(currentX - startPos.x);
    const h = Math.abs(currentY - startPos.y);

    setCurrentBox({ x, y, w, h });
  };

  const handleMouseUp = () => {
    if (isDrawing && currentBox && currentBox.w > 10 && currentBox.h > 10) {
      const newAnnotation = {
        id: `box-${Date.now()}`,
        label: activeClassLabel,
        color: CLASS_COLORS[activeClassLabel] || "#a78bfa",
        geometry: {
          x: Math.round(currentBox.x),
          y: Math.round(currentBox.y),
          width: Math.round(currentBox.w),
          height: Math.round(currentBox.h),
        },
        confidence: 0.96,
        attributes: {
          occlusion: "NONE",
          truncated: false,
          difficult: false,
        },
      };
      dispatch(addAnnotation(newAnnotation));
    }
    setIsDrawing(false);
    setStartPos(null);
    setCurrentBox(null);
  };

  const handleSaveProgress = async ({ throwOnError = false } = {}) => {
    setIsSaving(true);

    const targetTaskId = activeTaskId || activeTask?.id || activeTask?._id;

    try {
      if (!targetTaskId) {
        throw new Error("No active task selected");
      }

      const savedAnnotations = [];

      for (const annotation of annotations) {
        const data = {
          x: annotation.geometry.x,
          y: annotation.geometry.y,
          width: annotation.geometry.width,
          height: annotation.geometry.height,
        };

        const isNewAnnotation = annotation.id.startsWith("box-");

        let savedAnnotation;

        if (isNewAnnotation) {
          savedAnnotation = await annotationsApi.create(targetTaskId, {
            type: "bounding_box",
            label: annotation.label,
            data,
            confidence: annotation.confidence,
          });

          if (!savedAnnotation?._id) {
            throw new Error("Server did not return the saved annotation ID");
          }

          const updatedAnnotation = {
            ...annotation,
            id: savedAnnotation._id,
          };

          dispatch(updateAnnotation(updatedAnnotation));

          savedAnnotations.push(updatedAnnotation);
        } else {
          await annotationsApi.update(annotation.id, {
            label: annotation.label,
            type: "bounding_box",
            data,
            confidence: annotation.confidence,
          });

          savedAnnotations.push(annotation);
        }
      }

      setNotification("Annotations saved successfully");

      return savedAnnotations;
    } catch (error) {
      console.error("Failed to save annotations:", error);

      setNotification("Failed to save annotations");

      if (throwOnError) {
        throw error;
      }

      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmitAnnotation = async () => {
    if (!activeTask) return;

    if (annotations.length === 0) {
      alert("Cannot submit an empty annotation task. Draw at least 1 object.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Stop submission if annotation saving fails.
      const saved = await handleSaveProgress({ throwOnError: true });

      if (!saved) {
        throw new Error("Annotation saving failed");
      }

      await tasksApi.submitTask(
        activeTask.id || activeTask._id,
        annotations,
        timeSpent,
      );

      setActiveTask({
        ...activeTask,
        status: "SUBMITTED",
      });

      setNotification("Annotation submitted successfully for QA review!");
      setTimeout(() => setNotification(null), 4000);
    } catch (error) {
      console.error("Failed to submit annotation:", error);
      setNotification(
        "Submission failed. Please save your annotations and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAnnotation = async (id) => {
    try {
      if (!id.startsWith("box-")) {
        await annotationsApi.delete(id);
      }

      dispatch(deleteAnnotation(id));
      setNotification("Annotation deleted");
      setTimeout(() => setNotification(null), 2000);
    } catch (error) {
      console.error("Failed to delete annotation:", error);
      setNotification("Failed to delete annotation");
    }
  };

  if (isLoadingTask && !activeTask) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-20 rounded-2xl border border-white/[0.06] bg-[#0b0b13]" />
        <div className="h-[520px] rounded-2xl border border-white/[0.06] bg-[#0b0b13]" />
      </div>
    );
  }

  if (!activeTask) {
    return (
      <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0b0b13] p-12 text-center space-y-2">
        <Sparkles className="mx-auto h-6 w-6 text-violet-400" />
        <h2 className="text-sm font-semibold text-white">
          No annotation task selected
        </h2>
        <p className="text-xs text-zinc-400">
          Create or select a task from the Tasks view to begin annotating.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-6rem)] xl:h-[calc(100vh-6rem)] gap-3">
      <div className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="rounded-md border border-violet-500/25 bg-violet-500/12 px-2 py-0.5 font-mono text-xs font-semibold text-violet-300">
              {activeTask.id}
            </span>
            <h1 className="text-sm font-semibold text-white truncate">
              {activeTask.title}
            </h1>
            <StatusBadge status={activeTask.status} size="sm" />
            <span className="rounded-full border border-white/[0.08] bg-[#07070d] px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-300">
              v{activeTask.revisionVersion ?? 1}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-zinc-400">
            Dataset:{" "}
            <span className="text-zinc-200 font-medium">
              {activeTask.datasetName || "Default"}
            </span>
            <span className="mx-2 text-zinc-700">·</span>
            Assignee:{" "}
            <span className="text-zinc-200 font-medium">
              {activeTask.assigneeName || "Unassigned"}
            </span>
          </p>
        </div>

        <div className="w-full lg:w-auto overflow-x-auto min-w-0">
          <WorkflowTimeline currentStatus={activeTask.status} />
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-3 min-h-0">
        <div className="col-span-1 md:col-span-4 xl:col-span-2 rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-3 flex flex-col justify-between overflow-y-auto max-h-60 md:max-h-none space-y-3">
          <div>
            <h2 className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              <Layers className="h-3.5 w-3.5 text-violet-400" />
              Task Queue
            </h2>

            <div className="space-y-1.5">
              {tasks.map((task) => {
                const isActive = activeTask.id === task.id;
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => setActiveTaskId(task.id || task._id)}
                    className={`w-full rounded-xl border p-2.5 text-left text-xs transition-all ${
                      isActive
                        ? "border-violet-500/45 bg-violet-500/[0.1] shadow-sm shadow-violet-500/10"
                        : "border-white/[0.06] bg-[#07070d] hover:border-white/[0.12] hover:bg-white/[0.03]"
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-1">
                      <span className="font-mono text-[11px] font-semibold text-violet-300 truncate">
                        {task.id}
                      </span>
                      <StatusBadge
                        status={task.status}
                        size="sm"
                        showIcon={false}
                      />
                    </div>
                    <p className="line-clamp-1 font-medium text-zinc-200">
                      {task.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {activeTask.status === "REWORK_REQUIRED" &&
            activeTask.revisions?.[0]?.reviewerFeedback && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>Rework Required</span>
                </div>
                <p className="text-[11px] text-amber-200/90 leading-relaxed">
                  {activeTask.revisions[0].reviewerFeedback.feedback}
                </p>
              </div>
            )}
        </div>

        <div className="col-span-1 md:col-span-8 xl:col-span-7 rounded-2xl border border-white/[0.07] bg-[#07070d] flex flex-col overflow-hidden min-h-[380px] sm:min-h-[460px]">
          <div className="border-b border-white/[0.06] bg-[#0b0b13] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1 rounded-lg border border-white/[0.07] bg-[#07070d] p-0.5">
              <button
                type="button"
                onClick={() => dispatch(setToolMode("SELECT"))}
                className={`rounded-md p-1.5 transition-colors ${
                  toolMode === "SELECT"
                    ? "bg-violet-500/20 text-violet-200"
                    : "text-zinc-400 hover:text-white"
                }`}
                title="Select Object"
              >
                <MousePointer className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => dispatch(setToolMode("RECTANGLE"))}
                className={`rounded-md p-1.5 transition-colors ${
                  toolMode === "RECTANGLE"
                    ? "bg-violet-500/20 text-violet-200"
                    : "text-zinc-400 hover:text-white"
                }`}
                title="Draw Bounding Box (R)"
              >
                <Square className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-zinc-500 mr-0.5">Class:</span>
              {["Car", "Pedestrian", "Cyclist", "Traffic Sign"].map((cls) => {
                const active = activeClassLabel === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => dispatch(setActiveClassLabel(cls))}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all ${
                      active
                        ? "border-violet-400/50 bg-violet-500/15 text-white"
                        : "border-white/[0.07] bg-[#07070d] text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: CLASS_COLORS[cls] }}
                    />
                    {cls}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => dispatch(undo())}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                title="Undo (Ctrl+Z)"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => dispatch(redo())}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                title="Redo (Ctrl+Y)"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
              <div className="mx-1 h-4 w-px bg-white/[0.08]" />
              <button
                type="button"
                onClick={() => dispatch(setZoomLevel(zoomLevel - 15))}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="w-10 text-center font-mono text-[11px] text-zinc-300 tabular-nums">
                {zoomLevel}%
              </span>
              <button
                type="button"
                onClick={() => dispatch(setZoomLevel(zoomLevel + 15))}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => dispatch(setZoomLevel(100))}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                title="Fit Screen"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 relative overflow-auto flex items-center justify-center p-5 bg-aurora-dots">
            <div
              ref={canvasRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              style={{
                transform: `scale(${zoomLevel / 100})`,
                transformOrigin: "top left",
              }}
              className="relative select-none cursor-crosshair rounded-lg border border-white/[0.1] shadow-2xl overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  activeTask.imageUrl ||
                  "https://images.unsplash.com/photo-1508974239320-0a029497e820?w=1200&q=80"
                }
                alt="Annotation Target Viewport"
                className="max-w-none w-[800px] h-[450px] object-cover pointer-events-none"
              />

              {annotations.map((obj) => {
                const isSelected = selectedObjectId === obj.id;
                return (
                  <div
                    key={obj.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      dispatch(setSelectedObjectId(obj.id));
                    }}
                    style={{
                      left: `${obj.geometry.x}px`,
                      top: `${obj.geometry.y}px`,
                      width: `${obj.geometry.width}px`,
                      height: `${obj.geometry.height}px`,
                      borderColor: obj.color,
                    }}
                    className={`absolute border-2 transition-all ${
                      isSelected
                        ? "ring-2 ring-white ring-offset-2 ring-offset-[#07070d] bg-violet-500/15"
                        : "bg-transparent hover:bg-white/[0.04]"
                    }`}
                  >
                    <span
                      style={{ backgroundColor: obj.color }}
                      className="absolute -top-5 left-0 rounded-t px-1.5 py-0.5 text-[10px] font-bold text-zinc-950 shadow whitespace-nowrap"
                    >
                      {obj.label} ({(obj.confidence * 100).toFixed(0)}%)
                    </span>
                  </div>
                );
              })}

              {isDrawing && currentBox && (
                <div
                  style={{
                    left: `${currentBox.x}px`,
                    top: `${currentBox.y}px`,
                    width: `${currentBox.w}px`,
                    height: `${currentBox.h}px`,
                  }}
                  className="pointer-events-none absolute border-2 border-dashed border-violet-400 bg-violet-400/20"
                />
              )}
            </div>
          </div>
        </div>

        <div className="col-span-1 md:col-span-12 xl:col-span-3 rounded-2xl border border-white/[0.07] bg-[#0b0b13] p-3.5 flex flex-col justify-between overflow-y-auto max-h-80 xl:max-h-none space-y-4">
          <div className="space-y-4">
            <div>
              <h3 className="mb-2.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <span>Objects ({annotations.length})</span>
                <Tag className="h-3.5 w-3.5 text-violet-400" />
              </h3>

              <div className="space-y-1.5">
                {annotations.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-white/[0.08] p-3 text-center text-[11px] text-zinc-500">
                    Draw a bounding box on the canvas to add objects.
                  </p>
                ) : (
                  annotations.map((obj) => (
                    <div
                      key={obj.id}
                      onClick={() => dispatch(setSelectedObjectId(obj.id))}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-xs transition-all ${
                        selectedObjectId === obj.id
                          ? "border-violet-500/45 bg-violet-500/[0.1] text-white"
                          : "border-white/[0.06] bg-[#07070d] text-zinc-400 hover:border-white/[0.12]"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: obj.color }}
                        />
                        <span className="font-medium text-zinc-200">
                          {obj.label}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteAnnotation(obj.id);
                        }}
                        className="rounded p-1 text-zinc-500 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                        title="Delete Object"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {selectedObject ? (
              <div className="rounded-xl border border-white/[0.07] bg-[#07070d] p-3.5 space-y-3">
                <h4 className="text-xs font-semibold text-violet-300">
                  Selected Object Properties
                </h4>
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Class Label</span>
                    <span className="font-semibold text-zinc-100">
                      {selectedObject.label}
                    </span>
                  </div>
                  <div>
                    <label className="mb-1 block text-zinc-400">
                      Occlusion
                    </label>
                    <select
                      defaultValue={
                        selectedObject.attributes?.occlusion || "NONE"
                      }
                      className="w-full rounded-lg border border-white/[0.08] bg-[#0b0b13] px-2.5 py-1.5 text-zinc-200 focus:border-violet-500/60 focus:outline-none"
                    >
                      <option value="NONE">None</option>
                      <option value="PARTIAL">Partial</option>
                      <option value="HEAVY">Heavy</option>
                    </select>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-white/[0.08] p-4 text-center text-[11px] text-zinc-500">
                Select an object on the canvas to inspect properties
              </div>
            )}

            <div className="rounded-xl border border-white/[0.07] bg-[#07070d] p-3.5 space-y-2 text-xs">
              <h4 className="flex items-center gap-1.5 font-semibold text-zinc-200">
                <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                Validation Rules
              </h4>
              <div className="space-y-1 text-[11px] text-emerald-400/90">
                <p>✓ All objects labeled ({annotations.length})</p>
                <p>✓ Bounding boxes within frame bounds</p>
                <p>✓ Min object dimension &gt; 10px</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#07070d] px-3.5 py-2.5 text-xs">
            <span className="flex items-center gap-1.5 text-zinc-400">
              <Clock className="h-3.5 w-3.5 text-violet-400" />
              Session Time
            </span>
            <span className="font-mono font-semibold text-violet-300 tabular-nums">
              {formatTimer(timeSpent)}
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#0b0b13] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          {notification && (
            <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {notification}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSaveProgress}
            disabled={isSaving || isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5 text-violet-400" />
            <span>
              {isSaving ? "Saving Draft..." : "Save Progress (Ctrl+S)"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleSubmitAnnotation}
            disabled={isSubmitting || isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-500/20 transition-all hover:from-violet-500 hover:via-fuchsia-500 hover:to-indigo-500 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>
              {isSubmitting
                ? "Submitting..."
                : "Submit Annotation (Ctrl+Enter)"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
