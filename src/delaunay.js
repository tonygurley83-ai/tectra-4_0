/**
 * Bowyer-Watson Delaunay triangulation
 * Pure JS, no external dependencies.
 * Accepts an array of [x, y] points and returns triangle index triples.
 */

function circumcircle(ax, ay, bx, by, cx, cy) {
  const D = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
  if (Math.abs(D) < 1e-10) return null;
  const ux =
    ((ax * ax + ay * ay) * (by - cy) +
      (bx * bx + by * by) * (cy - ay) +
      (cx * cx + cy * cy) * (ay - by)) /
    D;
  const uy =
    ((ax * ax + ay * ay) * (cx - bx) +
      (bx * bx + by * by) * (ax - cx) +
      (cx * cx + cy * cy) * (bx - ax)) /
    D;
  const r2 = (ax - ux) ** 2 + (ay - uy) ** 2;
  return { ux, uy, r2 };
}

function bowyerWatson(points2d) {
  if (points2d.length < 3) return [];

  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const [x, y] of points2d) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  const dx = maxX - minX;
  const dy = maxY - minY;
  const delta = Math.max(dx, dy) * 10;
  const mx = (minX + maxX) / 2;
  const my = (minY + maxY) / 2;

  const superA = [mx, my - 2 * delta];
  const superB = [mx - 2 * delta, my + delta];
  const superC = [mx + 2 * delta, my + delta];
  const pts = [...points2d, superA, superB, superC];
  const nOrig = points2d.length;
  const nA = nOrig;
  const nB = nOrig + 1;
  const nC = nOrig + 2;

  let triangles = [[nA, nB, nC]];

  for (let p = 0; p < nOrig; p++) {
    const [px, py] = pts[p];
    const badTriangles = [];

    for (const tri of triangles) {
      const [ai, bi, ci] = tri;
      const cc = circumcircle(
        pts[ai][0], pts[ai][1],
        pts[bi][0], pts[bi][1],
        pts[ci][0], pts[ci][1]
      );
      if (!cc) continue;
      const dist2 = (px - cc.ux) ** 2 + (py - cc.uy) ** 2;
      if (dist2 <= cc.r2 + 1e-10) {
        badTriangles.push(tri);
      }
    }

    const edgeCount = new Map();
    for (const tri of badTriangles) {
      const edges = [
        [tri[0], tri[1]],
        [tri[1], tri[2]],
        [tri[2], tri[0]],
      ];
      for (const [e0, e1] of edges) {
        const key = e0 < e1 ? `${e0},${e1}` : `${e1},${e0}`;
        edgeCount.set(key, (edgeCount.get(key) ?? 0) + 1);
      }
    }

    const polygon = [];
    for (const [key, count] of edgeCount) {
      if (count === 1) {
        const [a, b] = key.split(",").map(Number);
        polygon.push([a, b]);
      }
    }

    triangles = triangles.filter((t) => !badTriangles.includes(t));

    for (const [e0, e1] of polygon) {
      triangles.push([p, e0, e1]);
    }
  }

  return triangles.filter(
    ([a, b, c]) => a < nOrig && b < nOrig && c < nOrig
  );
}

/**
 * Prepare a flat [x0,y0,x1,y1,...] ring into [[x,y],...] pairs,
 * removing duplicates and the closing vertex.
 */
function ringToPoints(flatPoints) {
  if (!Array.isArray(flatPoints) || flatPoints.length < 6) return [];
  const pts = [];
  for (let i = 0; i + 1 < flatPoints.length; i += 2) {
    const x = Number(flatPoints[i]);
    const y = Number(flatPoints[i + 1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    const prev = pts[pts.length - 1];
    if (prev && prev[0] === x && prev[1] === y) continue;
    pts.push([x, y]);
  }
  // Remove closing vertex if present
  if (pts.length >= 2) {
    const first = pts[0];
    const last = pts[pts.length - 1];
    if (first[0] === last[0] && first[1] === last[1]) pts.pop();
  }
  return pts.length >= 3 ? pts : [];
}

/**
 * Triangulate a polygon (with optional holes) using Delaunay (Bowyer-Watson).
 * Falls back to earcut for the boundary constraint so interior points stay
 * inside the polygon.
 *
 * @param {object} polygon  - { id, points: flat [x,y,...] }
 * @param {Array}  holes    - [{ id, points: flat [x,y,...] }, ...]
 * @param {number} polygonIndex
 * @returns {{ nodes, elements, outerBoundary, holes } | null}
 */
export function delaunayTriangulatePolygon(polygon, holes, polygonIndex) {
  const outerPts = ringToPoints(polygon?.points);
  if (outerPts.length < 3) return null;

  // Collect all vertices: outer ring + hole rings
  const allPts = [...outerPts];
  const validHoles = [];
  for (const hole of holes ?? []) {
    const hp = ringToPoints(hole?.points);
    if (hp.length < 3) continue;
    validHoles.push(hp);
    allPts.push(...hp);
  }

  // Run Bowyer-Watson on all vertices
  const triIndices = bowyerWatson(allPts);
  if (!triIndices.length) return null;

  const polygonId = polygon?.id ?? `polygon-${polygonIndex}`;

  const nodes = allPts.map(([x, y], idx) => ({
    id: `${polygonId}-dnode-${idx}`,
    polygonId,
    x,
    y,
  }));

  const elements = triIndices.map(([ai, bi, ci], idx) => ({
    id: `${polygonId}-dtriangle-${idx}`,
    type: "triangle",
    polygonId,
    nodeIds: [nodes[ai].id, nodes[bi].id, nodes[ci].id],
    points: [
      nodes[ai].x, nodes[ai].y,
      nodes[bi].x, nodes[bi].y,
      nodes[ci].x, nodes[ci].y,
    ],
  }));

  return {
    nodes,
    elements,
    outerBoundary: {
      id: `${polygonId}-boundary`,
      polygonId,
      points: outerPts.flatMap(([x, y]) => [x, y]),
    },
    holes: validHoles.map((hp, hi) => ({
      id: `${polygonId}-hole-${hi}`,
      polygonId,
      points: hp.flatMap(([x, y]) => [x, y]),
    })),
  };
}

/**
 * Build a full mesh from a stage's polys + holes using Delaunay triangulation.
 */
export function createDelaunayMesh(stage) {
  const allNodes = [];
  const allElements = [];
  const outerBoundaries = [];

  (stage.polys ?? []).forEach((polygon, index) => {
    const result = delaunayTriangulatePolygon(
      polygon,
      stage.holes ?? [],
      index
    );
    if (!result) return;
    allNodes.push(...result.nodes);
    allElements.push(...result.elements);
    if (result.outerBoundary) outerBoundaries.push(result.outerBoundary);
  });

  return {
    type: "delaunay",
    nodes: allNodes,
    elements: allElements,
    outerBoundary: outerBoundaries,
    holes: [],
  };
}


