// FEAClient/src/UnifiedToolbar.jsx

import React from "react";
import "./UnifiedToolbar.css";

const Icon = ({ d, size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {Array.isArray(d)
      ? d.map((path, index) => (
          <path key={index} d={path} />
        ))
      : <path d={d} />}
  </svg>
);

const icons = {
  geometryStage: (
    <Icon d={["M4 5h16v14H4z", "M8 9h8", "M8 13h5"]} />
  ),
  meshStage: (
    <Icon d={["M4 19L12 4l8 15H4z", "M4 19l8-7 8 7", "M8 12h8"]} />
  ),
  note: (
    <Icon d={["M5 4h14v16H5z", "M8 8h8", "M8 12h8", "M8 16h5"]} />
  ),
  select: (
    <Icon d={["M4 3l7.5 17 2.4-7.6L21.5 9.9 4 3z"]} />
  ),
  poly: (
    <Icon
      d={[
        "M5 18L4 8l7-5 8 4 1 9-7 5-8-3z",
        "M4 8h.01",
        "M11 3h.01",
        "M19 7h.01",
        "M20 16h.01",
        "M13 21h.01",
        "M5 18h.01"
      ]}
    />
  ),
  hole: (
    <Icon
      d={[
        "M5 18L4 8l7-5 8 4 1 9-7 5-8-3z",
        "M9 14l1-5 4-1 2 4-3 3-4-1z"
      ]}
    />
  ),
  node: (
    <Icon d={["M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0"]} />
  ),
  pencil: (
    <Icon d={["M17 3l4 4L8 20l-5 1 1-5L17 3z"]} />
  ),
  line: (
    <Icon
      d={[
        "M5 19L19 5",
        "M5 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
        "M19 5m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0"
      ]}
    />
  ),
  connector: (
    <Icon
      d={[
        "M7 7m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
        "M17 17m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
        "M9.3 8.6l5.4 6.8"
      ]}
    />
  ),
  octagon: (
    <Icon d={["M12 3l6.5 2.7L21 12l-2.5 6.3L12 21l-6.5-2.7L3 12l2.5-6.3L12 3z"]} />
  ),
  rect: (
    <Icon d={["M4 4h16v12H4z", "M4 20h16"]} />
  ),
  square: (
    <Icon d={["M5 5h14v14H5z"]} />
  ),
  circle: (
    <Icon d={["M12 12m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0"]} />
  ),
  ellipse: (
    <Icon d={["M12 12m-9 0a9 4.5 0 1 0 18 0a9 4.5 0 1 0-18 0"]} />
  ),
  grid: (
    <Icon
      d={[
        "M3 3h18v18H3z",
        "M3 9h18",
        "M3 15h18",
        "M9 3v18",
        "M15 3v18"
      ]}
    />
  ),
  snap: (
    <Icon
      d={[
        "M12 3v3",
        "M12 18v3",
        "M3 12h3",
        "M18 12h3",
        "M12 8m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0",
        "M12 12v6"
      ]}
    />
  ),
  autosave: (
    <Icon
      d={[
        "M5 3h11l5 5v13H5z",
        "M8 3v5h7V3",
        "M8 14h8v7H8z",
        "M18.5 2.5v3",
        "M17 4h3"
      ]}
    />
  ),
  finish: (
    <Icon d={["M5 12l4 4L19 6"]} />
  ),
  cancel: (
    <Icon d={["M6 6l12 12", "M18 6L6 18"]} />
  ),
  render: (
    <Icon d={["M4 19L12 4l8 15H4z", "M7 14h10", "M9.5 9h5"]} />
  ),
  delaunay: (
    <Icon
      d={[
        "M12 3L3 19h18L12 3z",
        "M3 19l9-8 9 8",
        "M7 13l5-4 5 4"
      ]}
    />
  ),
  clearRender: (
    <Icon d={["M4 19L12 4l8 15H4z", "M8 12l8 4", "M16 12l-8 4"]} />
  ),
  clearStage: (
    <Icon d={["M4 7h16", "M9 7V4h6v3", "M7 7l1 14h8l1-14"]} />
  ),
  undo: (
    <Icon d={["M9 14L4 9l5-5", "M4 9h10a6 6 0 0 1 0 12h-3"]} />
  ),
  redo: (
    <Icon d={["M15 14l5-5-5-5", "M20 9H10a6 6 0 0 0 0 12h3"]} />
  ),
  copy: (
    <Icon d={["M9 9h11v11H9z", "M5 15H4V4h11v1"]} />
  ),
  paste: (
    <Icon d={["M9 4h6v3H9z", "M15 5h3v16H6V5h3", "M9 12h6", "M9 16h6"]} />
  ),
  save: (
    <Icon d={["M5 3h11l5 5v13H5z", "M8 3v5h7V3", "M8 14h8v7H8z"]} />
  ),
  share: (
    <Icon
      d={[
        "M18 8a3 3 0 1 0-2.8-4",
        "M6 15a3 3 0 1 0 2.8 4",
        "M8.5 8.5h7v7h-7z",
        "M15.5 8.5L18 6",
        "M8.5 15.5L6 18"
      ]}
    />
  )
};

const tools = [
  { id: "select", label: "Select (V)" },
  { id: "poly", label: "Polygon (P)" },
  { id: "hole", label: "Hole (H)" },
  { id: "rect", label: "Rectangle (R)" },
  { id: "circle", label: "Circle (C)" },
  { id: "note", label: "Annotation Note (A)" },
  { id: "node", label: "Point (N)", legacy: true },
  { id: "pencil", label: "Pencil", legacy: true },
  { id: "line", label: "Line (L)", legacy: true },
  { id: "connector", label: "Connector", legacy: true },
  { id: "octagon", label: "Seepage Cell (O)", legacy: true },
  { id: "square", label: "Square (Q)", legacy: true },
  { id: "ellipse", label: "Ellipse (E)", legacy: true }
];

function ToolbarButton({
  icon,
  label,
  onClick,
  active = false,
  disabled = false
}) {
  return (
    <button
      type="button"
      className={`utb-btn${active ? " utb-btn--active" : ""}`}
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      aria-pressed={active}
    >
      {icon}
    </button>
  );
}

function Divider() {
  return <div className="utb-divider" aria-hidden="true" />;
}

export default function UnifiedToolbar({
  canvas,
  tool,
  setTool,
  activeStage = "geometry",
  onStageChange,
  gridVisible,
  snapEnabled,
  onToggleGrid,
  onToggleSnap,
  autosaveEnabled,
  onToggleAutosave,
  onFinishShape,
  onCancelDraft,
  onRenderMesh,
  onRenderDelaunay,
  onClearRender,
  onClearStage,
  onUndo,
  onRedo,
  onCopy,
  onPaste,
  onSave,
  onShare,
  isSaving,
  isDirty,
  showLegacyTools = true
}) {
  const visibleTools = showLegacyTools
    ? tools
    : tools.filter((item) => !item.legacy);

  const polygonCount = canvas?.currentStage?.polys?.length ?? 0;
  const holeCount = canvas?.currentStage?.holes?.length ?? 0;
  const meshElementCount = canvas?.renderedStage?.mesh?.elements?.length ?? 0;
  const drawingShape = tool === "poly" || tool === "hole";
  const drawingPrimitive = tool === "rect" || tool === "circle";

  return (
    <div className="utb" role="toolbar" aria-label="Canvas editor toolbar">
      <span className="utb-title" title={canvas?.name}>
        {canvas?.name ?? "Untitled Canvas"}
        {isSaving ? " — saving…" : isDirty ? " — unsaved changes" : ""}
      </span>

      <Divider />

      <ToolbarButton
        icon={icons.geometryStage}
        label="Geometry Stage"
        active={activeStage === "geometry"}
        onClick={() => onStageChange?.("geometry")}
        disabled={!onStageChange}
      />

      <ToolbarButton
        icon={icons.meshStage}
        label="Mesh Stage"
        active={activeStage === "mesh"}
        onClick={() => onStageChange?.("mesh")}
        disabled={!onStageChange}
      />

      <Divider />

      {visibleTools.map(({ id, label }) => (
        <ToolbarButton
          key={id}
          icon={icons[id]}
          label={label}
          active={tool === id}
          onClick={() => setTool?.(id)}
        />
      ))}

      {drawingShape && (
        <ToolbarButton
          icon={icons.finish}
          label={tool === "poly" ? "Finish Polygon (Enter)" : "Finish Hole (Enter)"}
          onClick={onFinishShape}
          disabled={!onFinishShape}
        />
      )}

      {(drawingShape || drawingPrimitive) && (
        <ToolbarButton
          icon={icons.cancel}
          label="Cancel Draft (Escape)"
          onClick={onCancelDraft}
          disabled={!onCancelDraft}
        />
      )}

      <Divider />

      <ToolbarButton
        icon={icons.render}
        label="Render Triangle Mesh (earcut)"
        onClick={onRenderMesh}
        disabled={!onRenderMesh || polygonCount === 0}
      />

      <ToolbarButton
        icon={icons.delaunay}
        label="Render Delaunay Triangulation v5.0"
        onClick={onRenderDelaunay}
        disabled={!onRenderDelaunay || polygonCount === 0}
      />

      <ToolbarButton
        icon={icons.clearRender}
        label="Clear Rendered Mesh"
        onClick={onClearRender}
        disabled={!onClearRender || meshElementCount === 0}
      />

      <ToolbarButton
        icon={icons.clearStage}
        label="Clear Current Stage"
        onClick={onClearStage}
        disabled={!onClearStage || (polygonCount === 0 && holeCount === 0)}
      />

      <Divider />

      <ToolbarButton
        icon={icons.grid}
        label="Toggle Grid (G)"
        active={gridVisible}
        onClick={onToggleGrid}
      />

      <ToolbarButton
        icon={icons.snap}
        label="Toggle Snap (S)"
        active={snapEnabled}
        onClick={onToggleSnap}
      />

      <ToolbarButton
        icon={icons.autosave}
        label={autosaveEnabled ? "Turn Autosave Off" : "Turn Autosave On"}
        active={autosaveEnabled}
        onClick={onToggleAutosave}
        disabled={!onToggleAutosave}
      />

      <Divider />

      <ToolbarButton
        icon={icons.undo}
        label="Undo (Ctrl+Z)"
        onClick={onUndo}
        disabled={!onUndo}
      />

      <ToolbarButton
        icon={icons.redo}
        label="Redo (Ctrl+Shift+Z)"
        onClick={onRedo}
        disabled={!onRedo}
      />

      <ToolbarButton
        icon={icons.copy}
        label="Copy (Ctrl+C)"
        onClick={onCopy}
        disabled={!onCopy}
      />

      <ToolbarButton
        icon={icons.paste}
        label="Paste (Ctrl+V)"
        onClick={onPaste}
        disabled={!onPaste}
      />

      <Divider />

      <ToolbarButton
        icon={icons.save}
        label="Save (Ctrl+S)"
        onClick={onSave}
        disabled={isSaving || !isDirty}
      />

      {onShare && (
        <ToolbarButton
          icon={icons.share}
          label="Share Project"
          onClick={onShare}
        />
      )}
    </div>
  );
}
