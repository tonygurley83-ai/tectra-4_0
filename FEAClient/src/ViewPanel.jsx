// FEAClient/src/ViewPanel.jsx
import React, { useState, useRef, useEffect } from "react";
import "./ViewPanel.css";

const VIEW_MODES = [
  { id: "3d", label: "3D", description: "Auto-rotating 3D wireframe" },
  { id: "navigable", label: "Navigable", description: "Scroll to zoom · Drag to pan" },
  { id: "interactive", label: "Interactive", description: "Hover over nodes to inspect" }
];

const EXPORT_FORMATS = [
  { id: "json", label: "Canvas — JSON" },
  { id: "csv-nodes", label: "Canvas — CSV Nodes" },
  { id: "csv-elements", label: "Canvas — CSV Elements" },
  { id: "svg", label: "Canvas — SVG" },
  { id: "project-json", label: "Project — JSON bundle" },
  { id: "layers-json", label: "Layers — JSON" }
];

function downloadText(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function exportCanvas(format, canvas, project, layers) {
  if (!canvas) return;
  const name = (canvas.name ?? "canvas").replace(/\s+/g, "_");
  const mesh = canvas.renderedStage?.mesh ?? {};
  const nodes = mesh.nodes ?? [];
  const elements = mesh.elements ?? [];
  const polys = canvas.currentStage?.polys ?? [];

  // ── Project-level export ────────────────────────────────────────────────────
  if (format === "project-json") {
    const projectName = (project?.name ?? "project").replace(/\s+/g, "_");
    const bundle = {
      exportedAt: new Date().toISOString(),
      project: {
        id: project?.id ?? null,
        name: project?.name ?? null,
        canvasIds: project?.canvasIds ?? []
      },
      canvas: {
        id: canvas.id,
        name: canvas.name,
        version: canvas.version,
        currentStage: canvas.currentStage,
        renderedStage: canvas.renderedStage,
        layers: canvas.layers ?? [],
        savedLayers: canvas.savedLayers ?? []
      }
    };
    downloadText(projectName + "_export.json", JSON.stringify(bundle, null, 2), "application/json");
    return;
  }

  // ── Layer-level export ──────────────────────────────────────────────────────
  if (format === "layers-json") {
    const activeLayers = layers ?? canvas.layers ?? [];
    const savedLayers = canvas.savedLayers ?? [];
    const layerExport = activeLayers.map((layer) => {
      const saved = savedLayers.find((sl) => sl.id === layer.id) ?? null;
      return {
        id: layer.id,
        name: layer.name,
        visible: layer.visible ?? true,
        locked: layer.locked ?? false,
        geometry: saved
          ? {
              polys: saved.polys ?? [],
              holes: saved.holes ?? [],
              annotations: saved.annotations ?? []
            }
          : null
      };
    });
    downloadText(name + "_layers.json", JSON.stringify({ canvasName: canvas.name, exportedAt: new Date().toISOString(), layers: layerExport }, null, 2), "application/json");
    return;
  }

  if (format === "json") {
    downloadText(name + ".json", JSON.stringify({ name: canvas.name, version: canvas.version, currentStage: canvas.currentStage, renderedStage: canvas.renderedStage }, null, 2), "application/json");
    return;
  }
  if (format === "csv-nodes") {
    const rows = ["id,x,y,polygonId"];
    nodes.forEach((n) => rows.push(n.id + "," + n.x + "," + n.y + "," + (n.polygonId ?? "")));
    downloadText(name + "_nodes.csv", rows.join("\n"), "text/csv");
    return;
  }
  if (format === "csv-elements") {
    const rows = ["id,type,polygonId,x1,y1,x2,y2,x3,y3"];
    elements.forEach((el) => {
      const pts = el.points ?? [];
      rows.push([el.id, el.type ?? "triangle", el.polygonId ?? "", pts[0] ?? "", pts[1] ?? "", pts[2] ?? "", pts[3] ?? "", pts[4] ?? "", pts[5] ?? ""].join(","));
    });
    downloadText(name + "_elements.csv", rows.join("\n"), "text/csv");
    return;
  }
  if (format === "svg") {
    const allPts = [];
    polys.forEach((p) => { const pts = p.points ?? []; for (let i = 0; i < pts.length; i += 2) allPts.push([pts[i], pts[i + 1]]); });
    let minX = 0, minY = 0, maxX = 800, maxY = 600;
    if (allPts.length) {
      const xs = allPts.map((p) => p[0]); const ys = allPts.map((p) => p[1]);
      minX = Math.min(...xs); minY = Math.min(...ys); maxX = Math.max(...xs); maxY = Math.max(...ys);
    }
    const pad = 20; const vw = maxX - minX + pad * 2; const vh = maxY - minY + pad * 2;
    const meshPaths = elements.map((el) => {
      const pts = el.points ?? []; if (pts.length < 6) return "";
      return '<path d="M' + (pts[0]-minX+pad) + ',' + (pts[1]-minY+pad) + ' L' + (pts[2]-minX+pad) + ',' + (pts[3]-minY+pad) + ' L' + (pts[4]-minX+pad) + ',' + (pts[5]-minY+pad) + ' Z" fill="rgba(5,150,105,0.10)" stroke="#059669" stroke-width="0.8"/>';
    });
    const polyPaths = polys.map((poly) => {
      const pts = poly.points ?? []; if (pts.length < 4) return "";
      let d = "M" + (pts[0]-minX+pad) + "," + (pts[1]-minY+pad);
      for (let i = 2; i < pts.length; i += 2) d += " L" + (pts[i]-minX+pad) + "," + (pts[i+1]-minY+pad);
      return '<path d="' + d + ' Z" fill="rgba(37,99,235,0.15)" stroke="#2563EB" stroke-width="2"/>';
    });
    const svg = '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="' + vw + '" height="' + vh + '" viewBox="0 0 ' + vw + ' ' + vh + '">\n  <rect width="' + vw + '" height="' + vh + '" fill="#F8FAFC"/>\n  ' + meshPaths.join("\n  ") + "\n  " + polyPaths.join("\n  ") + "\n</svg>";
    downloadText(name + ".svg", svg, "image/svg+xml");
  }
}

// ── helpers shared by all three canvas views ──────────────────────────────────
function collectPoints(polys) {
  const pts = [];
  polys.forEach((p) => { const ps = p.points ?? []; for (let i = 0; i < ps.length; i += 2) pts.push([ps[i], ps[i+1]]); });
  return pts;
}
function centreAndScale(allPts, elW, elH) {
  if (!allPts.length) return { cx: 0, cy: 0, scale: 1 };
  const xs = allPts.map((p) => p[0]); const ys = allPts.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + 1;
  return { cx, cy, scale: Math.min(elW, elH) / span * 0.65 };
}
function noGeomMsg(ctx, w, h) {
  ctx.fillStyle = "#94A3B8"; ctx.font = "13px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("No geometry to display", w / 2, h / 2);
}

// ── 3D rotating wireframe ──────────────────────────────────────────────────────
function ThreeDView({ canvas }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const angleRef = useRef(0);

  useEffect(() => {
    const el = canvasRef.current; if (!el) return;
    const ctx = el.getContext("2d");
    const elements = canvas?.renderedStage?.mesh?.elements ?? [];
    const polys = canvas?.currentStage?.polys ?? [];
    const allPts = collectPoints(polys);
    elements.forEach((e2) => { const ps = e2.points ?? []; for (let i = 0; i < ps.length; i += 2) allPts.push([ps[i], ps[i+1]]); });

    if (!allPts.length) {
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.fillStyle = "#0F172A"; ctx.fillRect(0, 0, el.width, el.height);
      noGeomMsg(ctx, el.width, el.height); return;
    }

    const { cx, cy, scale } = centreAndScale(allPts, el.width, el.height);

    function project(x, y, a) {
      const nx = (x - cx) * scale; const ny = (y - cy) * scale; const depth = 50;
      return { x: el.width / 2 + nx * Math.cos(a) - depth * Math.sin(a) * 0.3, y: el.height / 2 + ny - depth * Math.sin(a * 0.5) * 0.3 };
    }

    function draw() {
      const a = angleRef.current;
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.fillStyle = "#0F172A"; ctx.fillRect(0, 0, el.width, el.height);
      if (elements.length > 0) {
        elements.forEach((tri) => {
          const pts = tri.points ?? []; if (pts.length < 6) return;
          const p0 = project(pts[0], pts[1], a); const p1 = project(pts[2], pts[3], a); const p2 = project(pts[4], pts[5], a);
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.closePath();
          ctx.fillStyle = "rgba(5,150,105,0.18)"; ctx.fill();
          ctx.strokeStyle = "#34D399"; ctx.lineWidth = 0.8; ctx.stroke();
        });
      } else {
        polys.forEach((poly) => {
          const pts = poly.points ?? []; if (pts.length < 4) return;
          ctx.beginPath();
          for (let i = 0; i < pts.length; i += 2) { const p = project(pts[i], pts[i+1], a); if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); }
          ctx.closePath(); ctx.strokeStyle = "#60A5FA"; ctx.lineWidth = 1.5; ctx.stroke();
        });
      }
      angleRef.current += 0.008;
      animRef.current = requestAnimationFrame(draw);
    }
    draw();
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [canvas]);

  return <canvas ref={canvasRef} width={220} height={180} style={{ width: "100%", height: 180, borderRadius: 6, display: "block" }} />;
}

// ── Navigable: pan + zoom ──────────────────────────────────────────────────────
function NavigableView({ canvas }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ offsetX: 0, offsetY: 0, scale: 1, dragging: false, lastX: 0, lastY: 0 });

  useEffect(() => {
    const el = canvasRef.current; if (!el) return;
    const ctx = el.getContext("2d");
    const elements = canvas?.renderedStage?.mesh?.elements ?? [];
    const polys = canvas?.currentStage?.polys ?? [];
    const allPts = collectPoints(polys);

    function draw() {
      const { offsetX, offsetY, scale } = stateRef.current;
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.fillStyle = "#F8FAFC"; ctx.fillRect(0, 0, el.width, el.height);
      if (!allPts.length) { noGeomMsg(ctx, el.width, el.height); return; }
      const { cx, cy } = centreAndScale(allPts, el.width, el.height);
      ctx.save(); ctx.translate(el.width / 2 + offsetX, el.height / 2 + offsetY); ctx.scale(scale, scale);
      if (elements.length > 0) {
        elements.forEach((tri) => {
          const pts = tri.points ?? []; if (pts.length < 6) return;
          ctx.beginPath(); ctx.moveTo(pts[0]-cx, pts[1]-cy); ctx.lineTo(pts[2]-cx, pts[3]-cy); ctx.lineTo(pts[4]-cx, pts[5]-cy); ctx.closePath();
          ctx.fillStyle = "rgba(5,150,105,0.12)"; ctx.fill(); ctx.strokeStyle = "#059669"; ctx.lineWidth = 0.8 / scale; ctx.stroke();
        });
      }
      polys.forEach((poly) => {
        const pts = poly.points ?? []; if (pts.length < 4) return;
        ctx.beginPath();
        for (let i = 0; i < pts.length; i += 2) { if (i === 0) ctx.moveTo(pts[i]-cx, pts[i+1]-cy); else ctx.lineTo(pts[i]-cx, pts[i+1]-cy); }
        ctx.closePath(); ctx.strokeStyle = "#2563EB"; ctx.lineWidth = 1.5 / scale; ctx.stroke();
      });
      ctx.restore();
    }
    draw();

    function onWheel(e) { e.preventDefault(); stateRef.current.scale = Math.max(0.1, Math.min(20, stateRef.current.scale * (e.deltaY < 0 ? 1.1 : 0.9))); draw(); }
    function onMouseDown(e) { stateRef.current.dragging = true; stateRef.current.lastX = e.clientX; stateRef.current.lastY = e.clientY; }
    function onMouseMove(e) { if (!stateRef.current.dragging) return; stateRef.current.offsetX += e.clientX - stateRef.current.lastX; stateRef.current.offsetY += e.clientY - stateRef.current.lastY; stateRef.current.lastX = e.clientX; stateRef.current.lastY = e.clientY; draw(); }
    function onMouseUp() { stateRef.current.dragging = false; }

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => { el.removeEventListener("wheel", onWheel); el.removeEventListener("mousedown", onMouseDown); window.removeEventListener("mousemove", onMouseMove); window.removeEventListener("mouseup", onMouseUp); };
  }, [canvas]);

  return <canvas ref={canvasRef} width={220} height={180} style={{ width: "100%", height: 180, borderRadius: 6, display: "block", cursor: "grab" }} />;
}

// ── Interactive: hover nodes ───────────────────────────────────────────────────
function InteractiveView({ canvas }) {
  const [hoveredNode, setHoveredNode] = useState(null);
  const canvasRef = useRef(null);
  const nodesRef = useRef([]);

  useEffect(() => {
    const el = canvasRef.current; if (!el) return;
    const ctx = el.getContext("2d");
    const elements = canvas?.renderedStage?.mesh?.elements ?? [];
    const polys = canvas?.currentStage?.polys ?? [];
    const nodes = canvas?.renderedStage?.mesh?.nodes ?? [];
    const allPts = collectPoints(polys);
    const { cx, cy, scale } = centreAndScale(allPts, el.width, el.height);
    const ox = el.width / 2; const oy = el.height / 2;

    function toScreen(x, y) { return { x: ox + (x - cx) * scale, y: oy + (y - cy) * scale }; }
    nodesRef.current = nodes.map((n) => ({ ...n, ...toScreen(n.x, n.y) }));

    function draw(hovered) {
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.fillStyle = "#F8FAFC"; ctx.fillRect(0, 0, el.width, el.height);
      if (!allPts.length) { noGeomMsg(ctx, el.width, el.height); return; }
      elements.forEach((tri) => {
        const pts = tri.points ?? []; if (pts.length < 6) return;
        const p0 = toScreen(pts[0], pts[1]); const p1 = toScreen(pts[2], pts[3]); const p2 = toScreen(pts[4], pts[5]);
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.closePath();
        ctx.fillStyle = "rgba(5,150,105,0.10)"; ctx.fill(); ctx.strokeStyle = "#059669"; ctx.lineWidth = 0.8; ctx.stroke();
      });
      nodesRef.current.forEach((n) => {
        const isHov = hovered && hovered.id === n.id;
        ctx.beginPath(); ctx.arc(n.x, n.y, isHov ? 5 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = isHov ? "#F59E0B" : "#047857"; ctx.fill();
      });
    }
    draw(null);

    function onMouseMove(e) {
      const rect = el.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (el.width / rect.width);
      const my = (e.clientY - rect.top) * (el.height / rect.height);
      let closest = null; let minDist = 12;
      nodesRef.current.forEach((n) => { const d = Math.hypot(n.x - mx, n.y - my); if (d < minDist) { minDist = d; closest = n; } });
      setHoveredNode(closest);
      draw(closest);
    }
    el.addEventListener("mousemove", onMouseMove);
    return () => el.removeEventListener("mousemove", onMouseMove);
  }, [canvas]);

  return (
    <div>
      <canvas ref={canvasRef} width={220} height={180} style={{ width: "100%", height: 180, borderRadius: 6, display: "block" }} />
      {hoveredNode && (
        <div className="vp-node-hover">
          <strong>Node</strong> {hoveredNode.id}<br />
          x: {hoveredNode.x?.toFixed(1)}, y: {hoveredNode.y?.toFixed(1)}
        </div>
      )}
    </div>
  );
}

// ── Main panel ─────────────────────────────────────────────────────────────────
export default function ViewPanel({ canvas, selectedNode, project, layers }) {
  const [viewMode, setViewMode] = useState("3d");
  const [exportFormat, setExportFormat] = useState("json");

  const mesh = canvas?.renderedStage?.mesh ?? {};
  const nodeCount = (mesh.nodes ?? []).length;
  const elementCount = (mesh.elements ?? []).length;
  const polyCount = (canvas?.currentStage?.polys ?? []).length;
  const annotationCount = (canvas?.currentStage?.annotations ?? []).length;

  return (
    <div className="vp">
      {/* View mode tabs */}
      <div className="vp-tabs">
        <div className="vp-tabs-row">
          {VIEW_MODES.map((mode) => (
            <button
              key={mode.id}
              className={"vp-tab" + (viewMode === mode.id ? " vp-tab--active" : "")}
              onClick={() => setViewMode(mode.id)}
              title={mode.description}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* View canvas */}
      <div className="vp-canvas-area">
        {viewMode === "3d" && <ThreeDView canvas={canvas} />}
        {viewMode === "navigable" && <NavigableView canvas={canvas} />}
        {viewMode === "interactive" && <InteractiveView canvas={canvas} />}
        <div className="vp-canvas-hint">
          {VIEW_MODES.find((m) => m.id === viewMode)?.description}
        </div>
      </div>

      {/* Stats */}
      <div className="vp-section">
        <div className="vp-label">MESH STATS</div>
        {[["Polygons", polyCount], ["Nodes", nodeCount], ["Elements", elementCount], ["Annotations", annotationCount]].map(([label, count]) => (
          <div key={label} className="vp-stat-row">
            <span>{label}</span>
            <span className={"vp-stat-val" + (count > 0 ? " vp-stat-val--active" : "")}>{count}</span>
          </div>
        ))}
      </div>

      {/* Selected object */}
      <div className="vp-section">
        <div className="vp-label">SELECTION</div>
        {!selectedNode ? (
          <div className="vp-empty">Nothing selected</div>
        ) : (
          <div className="vp-sel-detail">
            <div><strong>ID:</strong> <span className="vp-sel-id">{selectedNode.id}</span></div>
            {selectedNode.x !== undefined && <div><strong>X:</strong> {Number(selectedNode.x).toFixed(2)}</div>}
            {selectedNode.y !== undefined && <div><strong>Y:</strong> {Number(selectedNode.y).toFixed(2)}</div>}
            {selectedNode.text !== undefined && (
              <div className="vp-sel-note">
                <strong>Note:</strong>
                <div className="vp-sel-note-text">
                  {selectedNode.text
                    ? selectedNode.text
                    : <span className="vp-sel-note-empty">empty</span>}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Export */}
      <div className="vp-section-last">
        <div className="vp-label">EXPORT</div>
        <select
          className="vp-export-select"
          value={exportFormat}
          onChange={(e) => setExportFormat(e.target.value)}
        >
          {EXPORT_FORMATS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
        </select>
        <button
          className="vp-export-btn"
          onClick={() => exportCanvas(exportFormat, canvas, project, layers)}
          disabled={!canvas}
        >
          Download
        </button>
      </div>
    </div>
  );
}
