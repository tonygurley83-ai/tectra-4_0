// src/MasterManager.jsx

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

import eventBus from "./EventBus";
import StageTooler from "./StageTooler";
import NullProject from "./NullProject";
import NullCanvas from "./NullCanvas";
import HistoryManager from "./HistoryManager";
import ClipboardManager from "./ClipboardManager";
import LoginPage from "./LoginPage";
import FEAMain from "../FEAClient/src/FEAMain";
import UnifiedToolbar from "../FEAClient/src/UnifiedToolbar";
import LayersPanel from "../FEAClient/src/LayersPanel";
import ViewPanel from "../FEAClient/src/ViewPanel";
import renderCanvas from "../FEAClient/src/CanvasRenderEngine";

const AUTOSAVE_DELAY_MS = 5000;
const AUTOSAVE_MAX_INTERVAL_MS = 30000;
const AUTOSAVE_STORAGE_KEY = "fea-autosave-enabled";

const DEFAULT_CURRENT_STAGE = {
  polys: [],
  holes: [],
  annotations: [],
  renderType: "triangle"
};

const DEFAULT_RENDERED_STAGE = {
  mesh: {
    type: "triangle",
    nodes: [],
    elements: [],
    outerBoundary: [],
    holes: []
  }
};

function cloneValue(value) {
  if (typeof structuredClone === "function") {
    return structuredClone(value);
  }

  return JSON.parse(JSON.stringify(value));
}

function normalizeCurrentStage(currentStage) {
  return {
    ...DEFAULT_CURRENT_STAGE,
    ...(currentStage ?? {}),
    polys: Array.isArray(currentStage?.polys)
      ? currentStage.polys
      : [],
    holes: Array.isArray(currentStage?.holes)
      ? currentStage.holes
      : [],
    annotations: Array.isArray(currentStage?.annotations)
      ? currentStage.annotations
      : [],
    renderType:
      typeof currentStage?.renderType === "string"
        ? currentStage.renderType
        : "triangle"
  };
}

function normalizeRenderedStage(renderedStage) {
  const mesh = renderedStage?.mesh ?? {};

  return {
    ...DEFAULT_RENDERED_STAGE,
    ...(renderedStage ?? {}),
    mesh: {
      ...DEFAULT_RENDERED_STAGE.mesh,
      ...mesh,
      type: typeof mesh.type === "string" ? mesh.type : "triangle",
      nodes: Array.isArray(mesh.nodes) ? mesh.nodes : [],
      elements: Array.isArray(mesh.elements) ? mesh.elements : [],
      outerBoundary: Array.isArray(mesh.outerBoundary)
        ? mesh.outerBoundary
        : [],
      holes: Array.isArray(mesh.holes) ? mesh.holes : []
    }
  };
}

function parseCanvasData(canvasRecord) {
  const raw =
    canvasRecord?.canvas_data ??
    canvasRecord?.canvasData ??
    {};

  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch (error) {
      console.error("Failed to parse canvas data", error);
      return {};
    }
  }

  return raw && typeof raw === "object" && !Array.isArray(raw)
    ? raw
    : {};
}

function hydrateCanvas(project, canvasRecord) {
  const canvasData = parseCanvasData(canvasRecord);
  const renderedCanvas = renderCanvas(project, canvasRecord);

  return {
    ...renderedCanvas,
    id:
      canvasRecord?.id ??
      renderedCanvas?.id ??
      project?.activeCanvasId ??
      null,
    name:
      canvasRecord?.name ??
      renderedCanvas?.name ??
      "Untitled Canvas",
    version: canvasData?.version ?? renderedCanvas?.version ?? 2,
    grid: {
      ...NullCanvas.grid,
      ...(renderedCanvas?.grid ?? {}),
      ...(canvasData?.grid ?? {})
    },
    nodes: Array.isArray(canvasData?.nodes)
      ? canvasData.nodes
      : renderedCanvas?.nodes ?? [],
    elements: Array.isArray(canvasData?.elements)
      ? canvasData.elements
      : renderedCanvas?.elements ?? [],
    layers: Array.isArray(canvasData?.layers)
      ? canvasData.layers
      : renderedCanvas?.layers ?? NullCanvas.layers ?? [],
    stages: Array.isArray(canvasData?.stages)
      ? canvasData.stages
      : renderedCanvas?.stages ?? [],
    currentStage: normalizeCurrentStage(
      canvasData?.currentStage ?? renderedCanvas?.currentStage
    ),
    renderedStage: normalizeRenderedStage(
      canvasData?.renderedStage ?? renderedCanvas?.renderedStage
    ),
    savedLayers: Array.isArray(canvasData?.savedLayers)
      ? canvasData.savedLayers
      : Array.isArray(renderedCanvas?.savedLayers)
      ? renderedCanvas.savedLayers
      : []
  };
}

function buildCanvasData(canvas) {
  return {
    version: canvas?.version ?? 2,
    grid: {
      ...NullCanvas.grid,
      ...(canvas?.grid ?? {})
    },
    nodes: Array.isArray(canvas?.nodes) ? canvas.nodes : [],
    elements: Array.isArray(canvas?.elements) ? canvas.elements : [],
    layers: Array.isArray(canvas?.layers) ? canvas.layers : [],
    stages: Array.isArray(canvas?.stages) ? canvas.stages : [],
    currentStage: normalizeCurrentStage(canvas?.currentStage),
    renderedStage: normalizeRenderedStage(canvas?.renderedStage),
    savedLayers: Array.isArray(canvas?.savedLayers)
      ? canvas.savedLayers
      : []
  };
}

function translatePoints(points, dx, dy) {
  if (!Array.isArray(points)) {
    return [];
  }

  const translated = [];

  for (let index = 0; index < points.length; index += 2) {
    translated.push(
      (points[index] ?? 0) + dx,
      (points[index + 1] ?? 0) + dy
    );
  }

  return translated;
}

function getInitialAutosaveEnabled() {
  try {
    const storedValue = localStorage.getItem(
      AUTOSAVE_STORAGE_KEY
    );

    return storedValue === null
      ? true
      : storedValue === "true";
  } catch (error) {
    console.warn(
      "Unable to read autosave preference",
      error
    );

    return true;
  }
}

function MasterManager() {
  const [project, setProject] = useState(NullProject);
  const [activeCanvasId, setActiveCanvasId] = useState(
    NullProject?.activeCanvasId ??
    NullProject?.active_canvas_id ??
    null
  );
  const [canvas, setCanvas] = useState(NullCanvas);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [lastSaved, setLastSaved] = useState(null);
  const [lastSaveSource, setLastSaveSource] = useState(null);
  const [autosaveEnabled, setAutosaveEnabled] = useState(
    getInitialAutosaveEnabled
  );
  const [isCanvasDirty, setIsCanvasDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [tool, setTool] = useState("select");
  const [activeEditorStage, setActiveEditorStage] = useState("geometry");
  const [gridVisible, setGridVisible] = useState(true);
  const [snapEnabled, setSnapEnabled] = useState(true);

  const projectRef = useRef(project);
  const activeCanvasIdRef = useRef(activeCanvasId);
  const canvasRef = useRef(canvas);
  const loadRequestRef = useRef(0);
  const dirtyRef = useRef(isCanvasDirty);
  const savingRef = useRef(isSaving);
  const revisionRef = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(
        AUTOSAVE_STORAGE_KEY,
        String(autosaveEnabled)
      );
    } catch (error) {
      console.warn(
        "Unable to save autosave preference",
        error
      );
    }

    eventBus.publish({
      type: "AUTOSAVE_TOGGLED",
      enabled: autosaveEnabled
    });
  }, [autosaveEnabled]);

  useEffect(() => {
    projectRef.current = project;
  }, [project]);

  useEffect(() => {
    activeCanvasIdRef.current = activeCanvasId;
  }, [activeCanvasId]);

  useEffect(() => {
    canvasRef.current = canvas;
  }, [canvas]);

  useEffect(() => {
    dirtyRef.current = isCanvasDirty;
  }, [isCanvasDirty]);

  useEffect(() => {
    savingRef.current = isSaving;
  }, [isSaving]);

  function getAuthHeaders() {
    const token = localStorage.getItem("jwt");
    const headers = { "Content-Type": "application/json" };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return headers;
  }

  async function persistCanvas(canvasToSave) {
    const canvasId =
      canvasToSave?.id ?? activeCanvasIdRef.current;

    if (!canvasId) {
      throw new Error("Cannot save canvas: no canvas ID");
    }

    const response = await fetch(`/auth/canvases/${canvasId}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        canvasData: buildCanvasData(canvasToSave)
      })
    });

    if (response.status === 401) {
      setAuthenticated(false);
      throw new Error("Authentication expired");
    }

    if (!response.ok) {
      const responseText = await response.text();
      throw new Error(
        `Canvas save failed: HTTP ${response.status} ${responseText}`
      );
    }

    const contentType = response.headers.get("content-type") ?? "";

    return contentType.includes("application/json")
      ? response.json()
      : null;
  }

  const selectedNode = useMemo(
    () =>
      canvas?.nodes?.find((node) => node.id === selectedNodeId) ?? null,
    [canvas?.nodes, selectedNodeId]
  );

  const selectedPolygon = useMemo(
    () =>
      canvas?.currentStage?.polys?.find(
        (polygon) => polygon.id === selectedNodeId
      ) ?? null,
    [canvas?.currentStage?.polys, selectedNodeId]
  );

  const selectedHole = useMemo(
    () =>
      canvas?.currentStage?.holes?.find(
        (hole) => hole.id === selectedNodeId
      ) ?? null,
    [canvas?.currentStage?.holes, selectedNodeId]
  );

  const selectedAnnotation = useMemo(
    () =>
      canvas?.currentStage?.annotations?.find(
        (ann) => ann.id === selectedNodeId
      ) ?? null,
    [canvas?.currentStage?.annotations, selectedNodeId]
  );

  const selectedObject = selectedNode ?? selectedPolygon ?? selectedHole ?? selectedAnnotation;

  useEffect(() => {
    const unsubscribe = eventBus.subscribe(
      "PROJECT_CHANGED",
      (message) => {
        if (!message?.project) {
          return;
        }

        const nextProject = message.project;
        const nextCanvasId =
          nextProject?.activeCanvasId ??
          nextProject?.active_canvas_id ??
          null;

        projectRef.current = nextProject;
        setProject(nextProject);
        setActiveCanvasId(nextCanvasId);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = eventBus.subscribe(
      "CANVAS_SELECTED",
      (message) => {
        const nextCanvasId =
          message?.canvasId ??
          message?.canvas_id ??
          message?.canvas?.id ??
          null;

        if (!nextCanvasId || nextCanvasId === activeCanvasIdRef.current) {
          return;
        }

        activeCanvasIdRef.current = nextCanvasId;
        setActiveCanvasId(nextCanvasId);
        setSelectedNodeId(null);

        setProject((currentProject) => {
          const nextProject = {
            ...currentProject,
            activeCanvasId: nextCanvasId,
            active_canvas_id: nextCanvasId
          };

          projectRef.current = nextProject;
          return nextProject;
        });

        eventBus.publish({
          type: "CANVAS_SWITCH_STARTED",
          canvasId: nextCanvasId
        });
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    async function checkAuth() {
      try {
        const token = localStorage.getItem("jwt");

        if (!token) {
          setAuthenticated(false);
          return;
        }

        const response = await fetch("/auth/user", {
          headers: getAuthHeaders()
        });

        setAuthenticated(response.ok);
      } catch (error) {
        console.error("Auth Check Failed", error);
        setAuthenticated(false);
      } finally {
        setAuthLoading(false);
      }
    }

    checkAuth();
  }, []);

  useEffect(() => {
    const requestId = loadRequestRef.current + 1;
    loadRequestRef.current = requestId;

    const controller = new AbortController();

    async function loadCanvas() {
      if (!activeCanvasId) {
        const emptyCanvas = cloneValue(NullCanvas);

        canvasRef.current = emptyCanvas;
        revisionRef.current = 0;
        dirtyRef.current = false;
        setCanvas(emptyCanvas);
        setIsCanvasDirty(false);
        setSelectedNodeId(null);
        return;
      }

      try {
        const response = await fetch(
          `/auth/canvases/${activeCanvasId}`,
          {
            headers: getAuthHeaders(),
            signal: controller.signal
          }
        );

        if (response.status === 401) {
          setAuthenticated(false);
          return;
        }

        if (!response.ok) {
          const responseText = await response.text();
          throw new Error(`HTTP ${response.status} ${responseText}`);
        }

        const canvasRecord = await response.json();

        if (
          controller.signal.aborted ||
          requestId !== loadRequestRef.current ||
          activeCanvasIdRef.current !== activeCanvasId
        ) {
          return;
        }

        const projectForCanvas = {
          ...projectRef.current,
          activeCanvasId,
          active_canvas_id: activeCanvasId
        };

        const hydratedCanvas = hydrateCanvas(
          projectForCanvas,
          canvasRecord
        );

        HistoryManager.clear?.();
        canvasRef.current = hydratedCanvas;
        revisionRef.current = 0;
        dirtyRef.current = false;
        setCanvas(hydratedCanvas);
        setGridVisible(hydratedCanvas?.grid?.visible !== false);
        setSnapEnabled(hydratedCanvas?.grid?.snap !== false);
        setIsCanvasDirty(false);
        setSelectedNodeId(null);
        setActiveEditorStage("geometry");

        eventBus.publish({
          type: "CANVAS_LOADED",
          canvasId: activeCanvasId,
          canvas: hydratedCanvas
        });
      } catch (error) {
        if (error?.name === "AbortError") {
          return;
        }

        console.error("Canvas Load Failed", error);
        eventBus.publish({
          type: "CANVAS_LOAD_FAILED",
          canvasId: activeCanvasId,
          error
        });
      }
    }

    loadCanvas();

    return () => {
      controller.abort();
    };
  }, [activeCanvasId]);

  const handleCanvasChange = useCallback((updatedCanvas, options = {}) => {
    if (!updatedCanvas || typeof updatedCanvas !== "object") {
      return;
    }

    if (!options.skipHistory && canvasRef.current) {
      HistoryManager.save(cloneValue(canvasRef.current));
    }

    revisionRef.current += 1;
    canvasRef.current = updatedCanvas;
    dirtyRef.current = true;
    setCanvas(updatedCanvas);
    setIsCanvasDirty(true);

    eventBus.publish({
      type: "CANVAS_CHANGED",
      canvas: updatedCanvas
    });
  }, []);

  const undoCanvas = useCallback(() => {
    if (!HistoryManager.canUndo()) {
      return;
    }

    const previous = HistoryManager.undo(canvasRef.current);

    revisionRef.current += 1;
    canvasRef.current = previous;
    dirtyRef.current = true;
    setCanvas(previous);
    setIsCanvasDirty(true);
    setSelectedNodeId(null);
    eventBus.publish({ type: "CANVAS_UNDONE", canvas: previous });
  }, []);

  const redoCanvas = useCallback(() => {
    if (!HistoryManager.canRedo()) {
      return;
    }

    const next = HistoryManager.redo(canvasRef.current);

    revisionRef.current += 1;
    canvasRef.current = next;
    dirtyRef.current = true;
    setCanvas(next);
    setIsCanvasDirty(true);
    setSelectedNodeId(null);
    eventBus.publish({ type: "CANVAS_REDONE", canvas: next });
  }, []);

  const saveCanvas = useCallback(async (options = {}) => {
    const canvasToSave = canvasRef.current;
    const force = options.force === true;
    const source = options.source ?? "unknown";

    if (!canvasToSave?.id || savingRef.current) {
      return null;
    }

    if (!force && !dirtyRef.current) {
      return null;
    }

    const savingRevision = revisionRef.current;
    let shouldRequestFollowUp = false;

    savingRef.current = true;
    setIsSaving(true);

    eventBus.publish({
      type: "CANVAS_SAVE_STARTED",
      canvasId: canvasToSave.id,
      source,
      revision: savingRevision
    });

    try {
      const result = await persistCanvas(canvasToSave);

      /*
       * The user may have switched canvases while this
       * request was running. Do not apply an old canvas's
       * save result to the newly active canvas.
       */
      const activeCanvasId = canvasRef.current?.id;

      if (activeCanvasId !== canvasToSave.id) {
        eventBus.publish({
          type: "CANVAS_SAVE_COMPLETED_IN_BACKGROUND",
          canvasId: canvasToSave.id,
          source,
          revision: savingRevision,
          result
        });

        return result;
      }

      const returnedVersion =
        result?.version_number ?? result?.versionNumber;

      if (returnedVersion !== undefined) {
        setCanvas((currentCanvas) => {
          if (!currentCanvas) {
            return currentCanvas;
          }

          const updatedCanvas = {
            ...currentCanvas,
            currentVersion: returnedVersion
          };

          canvasRef.current = updatedCanvas;
          return updatedCanvas;
        });
      }

      const hasNewerChanges =
        revisionRef.current !== savingRevision;

      dirtyRef.current = hasNewerChanges;
      setIsCanvasDirty(hasNewerChanges);
      shouldRequestFollowUp = hasNewerChanges && autosaveEnabled;

      const savedAt = new Date();
      setLastSaved(savedAt);
      setLastSaveSource(source);

      eventBus.publish({
        type: "CANVAS_SAVE_SUCCEEDED",
        canvasId: canvasToSave.id,
        savedAt,
        source,
        revision: savingRevision,
        hasNewerChanges,
        result
      });

      return result;
    } catch (error) {
      console.error("Canvas Save Failed", error);

      if (canvasRef.current?.id === canvasToSave.id) {
        dirtyRef.current = true;
        setIsCanvasDirty(true);
      }

      eventBus.publish({
        type: "CANVAS_SAVE_FAILED",
        canvasId: canvasToSave.id,
        source,
        revision: savingRevision,
        error
      });

      return null;
    } finally {
      savingRef.current = false;
      setIsSaving(false);

      if (
        shouldRequestFollowUp &&
        canvasRef.current?.id === canvasToSave.id
      ) {
        queueMicrotask(() => {
          eventBus.publish({
            type: "CANVAS_SAVE_REQUEST",
            source: "autosave-follow-up",
            force: false
          });
        });
      }
    }
  }, [autosaveEnabled]);

  useEffect(() => {
    const unsubscribe = eventBus.subscribe(
      "CANVAS_SAVE_REQUEST",
      (message) => {
        saveCanvas({
          force: message?.force === true,
          source: message?.source ?? "event-bus"
        });
      }
    );

    return unsubscribe;
  }, [saveCanvas]);

  const requestCanvasSave = useCallback((source = "MasterManager", force = false) => {
    eventBus.publish({
      type: "CANVAS_SAVE_REQUEST",
      source,
      force
    });
  }, []);

  // Debounced autosave after editing pauses.
  useEffect(() => {
    if (!autosaveEnabled || !canvas?.id || !isCanvasDirty || isSaving) {
      return undefined;
    }

    const timer = setTimeout(() => {
      eventBus.publish({
        type: "CANVAS_SAVE_REQUEST",
        source: "autosave-debounce",
        force: false
      });
    }, AUTOSAVE_DELAY_MS);

    return () => clearTimeout(timer);
  }, [autosaveEnabled, canvas, isCanvasDirty, isSaving]);

  // Fallback autosave during continuous editing.
  useEffect(() => {
    if (!autosaveEnabled || !canvas?.id) {
      return undefined;
    }

    const timer = setInterval(() => {
      if (!dirtyRef.current || savingRef.current) {
        return;
      }

      eventBus.publish({
        type: "CANVAS_SAVE_REQUEST",
        source: "autosave-interval",
        force: false
      });
    }, AUTOSAVE_MAX_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [autosaveEnabled, canvas?.id]);

  const copySelected = useCallback(() => {
    if (selectedObject) {
      ClipboardManager.copy(selectedObject);
    }
  }, [selectedObject]);

  const pasteSelected = useCallback(() => {
    const pastedObject = ClipboardManager.paste();
    const currentCanvas = canvasRef.current;

    if (!pastedObject || !currentCanvas) {
      return;
    }

    const clonedObject = {
      ...cloneValue(pastedObject),
      id: `${pastedObject.id}_${Date.now()}`
    };

    if (Array.isArray(clonedObject.points)) {
      clonedObject.points = translatePoints(clonedObject.points, 20, 20);
    }

    if (Number.isFinite(clonedObject.x)) {
      clonedObject.x += 20;
    }

    if (Number.isFinite(clonedObject.y)) {
      clonedObject.y += 20;
    }

    const selectedIsPolygon = currentCanvas.currentStage?.polys?.some(
      (polygon) => polygon.id === selectedNodeId
    );
    const selectedIsHole = currentCanvas.currentStage?.holes?.some(
      (hole) => hole.id === selectedNodeId
    );

    if (selectedIsPolygon) {
      handleCanvasChange({
        ...currentCanvas,
        currentStage: {
          ...normalizeCurrentStage(currentCanvas.currentStage),
          polys: [
            ...(currentCanvas.currentStage?.polys ?? []),
            clonedObject
          ]
        }
      });
    } else if (selectedIsHole) {
      handleCanvasChange({
        ...currentCanvas,
        currentStage: {
          ...normalizeCurrentStage(currentCanvas.currentStage),
          holes: [
            ...(currentCanvas.currentStage?.holes ?? []),
            clonedObject
          ]
        }
      });
    } else {
      handleCanvasChange({
        ...currentCanvas,
        nodes: [...(currentCanvas.nodes ?? []), clonedObject]
      });
    }

    setSelectedNodeId(clonedObject.id);
  }, [handleCanvasChange, selectedNodeId]);

  const finishStageShape = useCallback(() => {
    eventBus.publish({ type: "STAGE_FINISH_SHAPE" });
  }, []);

  const cancelStageDraft = useCallback(() => {
    eventBus.publish({ type: "STAGE_CANCEL_DRAFT" });
  }, []);

  const renderStageMesh = useCallback(() => {
    eventBus.publish({ type: "STAGE_RENDER_MESH" });
  }, []);

  const renderDelaunayMesh = useCallback(() => {
    eventBus.publish({ type: "STAGE_RENDER_DELAUNAY" });
  }, []);

  const clearRenderedMesh = useCallback(() => {
    eventBus.publish({ type: "STAGE_CLEAR_RENDER" });
  }, []);

  const clearCurrentStage = useCallback(() => {
    eventBus.publish({ type: "STAGE_CLEAR" });
  }, []);

  const toggleGridVisible = useCallback(() => {
    const currentCanvas = canvasRef.current;

    if (!currentCanvas) {
      return;
    }

    const nextVisible = !gridVisible;
    setGridVisible(nextVisible);

    handleCanvasChange({
      ...currentCanvas,
      grid: {
        ...(currentCanvas.grid ?? {}),
        visible: nextVisible
      }
    });
  }, [gridVisible, handleCanvasChange]);

  const toggleSnapEnabled = useCallback(() => {
    const currentCanvas = canvasRef.current;

    if (!currentCanvas) {
      return;
    }

    const nextEnabled = !snapEnabled;
    setSnapEnabled(nextEnabled);

    handleCanvasChange({
      ...currentCanvas,
      grid: {
        ...(currentCanvas.grid ?? {}),
        snap: nextEnabled
      }
    });
  }, [snapEnabled, handleCanvasChange]);

  const shareProject = useCallback(() => {
    eventBus.publish({
      type: "PROJECT_SHARE_REQUEST",
      project: projectRef.current
    });
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      const target = event.target;
      const isTextInput =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;

      if (isTextInput) {
        return;
      }

      const modifier = event.ctrlKey || event.metaKey;

      if (!modifier) {
        return;
      }

      const key = event.key.toLowerCase();

      if (key === "z" && !event.shiftKey) {
        event.preventDefault();
        undoCanvas();
      } else if ((key === "z" && event.shiftKey) || key === "y") {
        event.preventDefault();
        redoCanvas();
      } else if (key === "s") {
        event.preventDefault();
        requestCanvasSave("keyboard", true);
      } else if (key === "c") {
        event.preventDefault();
        copySelected();
      } else if (key === "v") {
        event.preventDefault();
        pasteSelected();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    copySelected,
    pasteSelected,
    redoCanvas,
    requestCanvasSave,
    undoCanvas
  ]);

  if (authLoading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh"
        }}
      >
        Loading...
      </div>
    );
  }

  if (!authenticated) {
    return <LoginPage />;
  }

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        overflow: "hidden"
      }}
    >
      <div
        style={{
          width: 260,
          minWidth: 260,
          display: "flex",
          flexDirection: "column",
          borderRight: "1px solid #D1D5DB",
          background: "#FFFFFF"
        }}
      >
        <FEAMain />
        <LayersPanel
          layers={canvas?.layers ?? []}
          savedLayers={canvas?.savedLayers ?? []}
        />
      </div>

      <div
        style={{
          flex: 1,
          minWidth: 0,
          minHeight: 0,
          display: "flex",
          flexDirection: "column"
        }}
      >
        {canvas && (
          <UnifiedToolbar
            canvas={canvas}
            tool={tool}
            setTool={setTool}
            activeStage={activeEditorStage}
            onStageChange={setActiveEditorStage}
            gridVisible={gridVisible}
            snapEnabled={snapEnabled}
            onToggleGrid={toggleGridVisible}
            onToggleSnap={toggleSnapEnabled}
            autosaveEnabled={autosaveEnabled}
            onToggleAutosave={() =>
              setAutosaveEnabled((value) => !value)
            }
            onFinishShape={finishStageShape}
            onCancelDraft={cancelStageDraft}
            onRenderMesh={renderStageMesh}
            onRenderDelaunay={renderDelaunayMesh}
            onClearRender={clearRenderedMesh}
            onClearStage={clearCurrentStage}
            onUndo={undoCanvas}
            onRedo={redoCanvas}
            onCopy={copySelected}
            onPaste={pasteSelected}
            onSave={() => requestCanvasSave("toolbar", false)}
            onShare={shareProject}
            isSaving={isSaving}
            isDirty={isCanvasDirty}
            showLegacyTools={false}
          />
        )}

        {lastSaved && (
          <div
            style={{
              padding: "8px 16px",
              background: "#F0FDF4",
              color: "#166534",
              borderBottom: "1px solid #D1FAE5",
              fontSize: 14
            }}
          >
            Last saved: {lastSaved.toLocaleTimeString()}
            {lastSaveSource?.startsWith("autosave")
              ? " (autosaved)"
              : ""}
          </div>
        )}

        <div
          style={{
            flex: 1,
            minHeight: 0,
            overflow: "hidden",
            background: "#F8FAFC"
          }}
        >
          {canvas && (
            <StageTooler
              canvas={canvas}
              onCanvasChange={handleCanvasChange}
              selectedNodeId={selectedNodeId}
              onNodeSelected={setSelectedNodeId}
              tool={tool}
              activeStage={activeEditorStage}
              gridVisible={gridVisible}
              snapEnabled={snapEnabled}
            />
          )}
        </div>
      </div>

      <ViewPanel
        canvas={canvas}
        selectedNode={selectedObject}
        project={project}
        layers={canvas?.layers ?? []}
      />
    </div>
  );
}

export default MasterManager;
