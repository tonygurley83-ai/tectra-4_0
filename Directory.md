Source Code Directory:
src/
│
├── Canvas/
│   ├── Canvas.js
│   ├── Stage.js
│   ├── Layer.js
│   │
│   ├── stages/
│   │   ├── GeometryStage.js
│   │   ├── MeshStage.js
│   │   ├── RenderStage.js
│   │   └── AnnotationStage.js
│   │
│   ├── layers/
│   │   ├── GeometryLayer.js
│   │   ├── MeshLayer.js
│   │   ├── ResultsLayer.js
│   │   └── AnnotationLayer.js
│   │
│   ├── renderers/
│   │   ├── GeometryRenderer.js
│   │   ├── MeshRenderer.js
│   │   ├── StressRenderer.js
│   │   ├── DisplacementRenderer.js
│   │   ├── SelectionRenderer.js
│   │   └── BoundaryRenderer.js
│   │
│   ├── history/
│   │   └── HistoryManager.js
│   │
│   └── serialization/
│       ├── serializeCanvas.js
│       └── hydrateCanvas.js
│
├── geometry/
│   ├── PolygonObject.js
│   ├── LineObject.js
│   ├── NodeObject.js
│   ├── ArcObject.js
│   │
│   ├── RegionObject.js
│   ├── OpeningObject.js
│   └── BoundaryObject.js
│
├── mesh/
│   ├── MeshObject.js
│   ├── ElementObject.js
│   ├── MeshNodeObject.js
│   │
│   ├── generators/
│   │   ├── TriangleMesher.js
│   │   ├── QuadMesher.js
│   │   └── PolygonMesher.js
│   │
│   ├── topology/
│   │   ├── HoleProcessor.js
│   │   ├── BoundaryExtractor.js
│   │   └── ConnectivityBuilder.js
│   │
│   └── quality/
│       ├── AspectRatioMetric.js
│       ├── JacobianMetric.js
│       └── MeshQualityAnalyzer.js
│
├── results/
│   ├── StressField.js
│   ├── DisplacementField.js
│   ├── StrainField.js
│   └── ContourGenerator.js
│
├── annotations/
│   ├── NoteObject.js
│   ├── TextObject.js
│   ├── DimensionObject.js
│   ├── ReviewObject.js
│   └── ImageObject.js
│
├── components/
│   ├── CanvasManager.jsx
│   ├── UnifiedToolbar.jsx
│   ├── LayerPanel.jsx
│   ├── PropertiesPanel.jsx
│   └── HierarchyTree.jsx
│
├── grid/
│   ├── TruncatedOctaGrid.jsx
│   ├── NodeMesh.jsx
│   ├── nodeGenerator.jsx
│   ├── snapManager.jsx
│   └── truncatedOctaGeometry.jsx
│
├── store/
│   ├── LayerStore.jsx
│   ├── MaterialStore.jsx
│   └── MeshStore.jsx
│
└── FEAMain.jsx


Runtime Directory:
Canvas
│
├── Geometry Stage
│   │
│   ├── Structural Layer
│   │    ├── RegionObject
│   │    ├── PolygonObject
│   │    └── OpeningObject
│   │
│   ├── Openings Layer
│   ├── Reference Layer
│   └── Image Layer
│
├── Mesh Stage
│   │
│   ├── Mesh Layer
│   │    └── MeshObject
│   │         ├── Nodes
│   │         ├── Elements
│   │         ├── Outer Boundary
│   │         └── Hole Boundaries
│   │
│   ├── Mesh Quality Layer
│   ├── Material Layer
│   └── Boundary Condition Layer
│
├── Render Stage
│   │
│   ├── Stress Layer
│   ├── Displacement Layer
│   ├── Strain Layer
│   └── Contour Layer
│
└── Annotation Stage
    │
    ├── Notes
    ├── Dimensions
    ├── Reviews
    └── Screenshots

