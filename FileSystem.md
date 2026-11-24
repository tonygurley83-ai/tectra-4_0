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
│   ├── objects/
│   │   ├── NodeObject.js
│   │   ├── LineObject.js
│   │   ├── PolygonObject.js
│   │   ├── MeshObject.js
│   │   ├── TextObject.js
│   │   ├── NoteObject.js
│   │   └── ImageObject.js
│   │
│   ├── history/
│   │   └── HistoryManager.js
│   │
│   └── serialization/
│       ├── serializeCanvas.js
│       └── hydrateCanvas.js
│
├── components/
│   ├── CanvasManager.jsx
│   ├── UnifiedToolbar.jsx
│   ├── LayerPanel.jsx
│   ├── PropertiesPanel.jsx
│   └── HierarchyTree.jsx
│
├── grid/
│   ├── NodeMesh.jsx
│   ├── TruncatedOctaGrid.jsx
│   ├── nodeGenerator.jsx
│   ├── snapManager.jsx
│   └── truncatedOctaGeometry.jsx
│
├── store/
│   ├── LayerStore.jsx
│   └── MaterialStore.jsx
│
└── FEAMain.jsx

