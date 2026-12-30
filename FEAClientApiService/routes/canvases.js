const router =
  require("express").Router();

const CanvasService =
  require("../services/CanvasService");

const requireAuth =
  require("../middleware/requireAuth");

function getAuthUserId(req) {
  return (
    req.user?.userId ||
    req.user?.id
  );
}

/*
 * Existing Canvas Routes
 */

// GET /auth/canvases/personal
router.get(
  "/personal",
  requireAuth,
  async (req, res, next) => {
    try {
      const userId =
        getAuthUserId(req);

      const canvases =
        await CanvasService.getPersonalCanvases(
          userId
        );

      res.json(
        canvases || []
      );
    }
    catch (err) {
      next(err);
    }
  }
);

// GET /auth/canvases/shared
router.get(
  "/shared",
  requireAuth,
  async (req, res, next) => {
    try {
      const userId =
        getAuthUserId(req);

      const canvases =
        await CanvasService.getSharedCanvases(
          userId
        );

      res.json(
        canvases || []
      );
    }
    catch (err) {
      next(err);
    }
  }
);

// GET /auth/canvases/project/:projectId
router.get(
  "/project/:projectId",
  requireAuth,
  async (req, res, next) => {
    try {

      const userId =
        getAuthUserId(req);

      const canvases =
        await CanvasService.getProjectCanvases(
          userId,
          req.params.projectId
        );

      if (canvases === null) {
        return res.status(403).json({
          error: "Access denied"
        });
      }

      res.json(
        canvases || []
      );

    }
    catch (err) {
      next(err);
    }
  }
);

/*
 * Layer Routes
 *
 * These MUST be before
 * "/:canvas_id"
 */

/*
 * GET Layers
 */

router.get(
  "/:canvas_id/layers",
  requireAuth,
  async (req, res, next) => {
    try {

      const userId =
        getAuthUserId(req);

      const layers =
        await CanvasService.getLayers(
          userId,
          req.params.canvas_id
        );

      if (layers === null) {
        return res.status(403).json({
          error: "Access denied"
        });
      }

      res.json(
        layers || []
      );

    }
    catch (err) {
      next(err);
    }
  }
);

/*
 * Save Current Stage
 */

router.post(
  "/:canvas_id/save-current-stage",
  requireAuth,
  async (req, res, next) => {
    try {

      const userId =
        getAuthUserId(req);

      const {
        name,
        polys,
        holes
      } = req.body || {};

      const result =
        await CanvasService.saveCurrentStage(
          req.params.canvas_id,
          userId,
          name,
          polys || [],
          holes || []
        );

      if (result === null) {
        return res.status(403).json({
          error: "Access denied"
        });
      }

      res.status(201).json(
        result
      );

    }
    catch (err) {
      next(err);
    }
  }
);

/*
 * Save Rendered Layer
 */

router.post(
  "/:canvas_id/save-rendered-layer",
  requireAuth,
  async (req, res, next) => {
    try {

      const userId =
        getAuthUserId(req);

      const {
        name,
        mesh
      } = req.body || {};

      const result =
        await CanvasService.saveRenderedLayer(
          req.params.canvas_id,
          userId,
          name,
          mesh
        );

      if (result === null) {
        return res.status(403).json({
          error: "Access denied"
        });
      }

      res.status(201).json(
        result
      );

    }
    catch (err) {
      next(err);
    }
  }
);

/*
 * Create Layer
 */

router.post(
  "/:canvas_id/layers",
  requireAuth,
  async (req, res, next) => {
    try {

      const userId =
        getAuthUserId(req);

      const {
        name,
        layerKind,
        layerData
      } = req.body || {};

      const result =
        await CanvasService.createLayer(
          req.params.canvas_id,
          userId,
          name,
          layerKind,
          layerData
        );

      if (result === null) {
        return res.status(403).json({
          error: "Access denied"
        });
      }

      res.status(201).json(
        result
      );

    }
    catch (err) {
      next(err);
    }
  }
);

/*
 * Update Layer
 */

router.put(
  "/layers/:layer_id",
  requireAuth,
  async (req, res, next) => {
    try {

      const userId =
        getAuthUserId(req);

      const result =
        await CanvasService.updateLayer(
          userId,
          req.params.layer_id,
          req.body.layerData
        );

      if (result === null) {
        return res.status(403).json({
          error: "Access denied"
        });
      }

      res.json(
        result
      );

    }
    catch (err) {
      next(err);
    }
  }
);

/*
 * Delete Layer
 */

router.delete(
  "/layers/:layer_id",
  requireAuth,
  async (req, res, next) => {
    try {

      const userId =
        getAuthUserId(req);

      const result =
        await CanvasService.deleteLayer(
          userId,
          req.params.layer_id
        );

      if (result === null) {
        return res.status(403).json({
          error: "Access denied"
        });
      }

      res.json(
        result
      );

    }
    catch (err) {
      next(err);
    }
  }
);

/*
 * Merge Layers
 */

router.post(
  "/layers/merge",
  requireAuth,
  async (req, res, next) => {
    try {

      const userId =
        getAuthUserId(req);

      const {
        targetLayerId,
        sourceLayerId
      } = req.body || {};

      const result =
        await CanvasService.mergeLayers(
          userId,
          targetLayerId,
          sourceLayerId
        );

      if (result === null) {
        return res.status(403).json({
          error: "Access denied"
        });
      }

      res.json(
        result
      );

    }
    catch (err) {
      next(err);
    }
  }
);

/*
 * Flatten Layers
 */

router.post(
  "/:canvas_id/flatten-layers",
  requireAuth,
  async (req, res, next) => {
    try {

      const userId =
        getAuthUserId(req);

      const result =
        await CanvasService.flattenLayers(
          userId,
          req.params.canvas_id
        );

      if (result === null) {
        return res.status(403).json({
          error: "Access denied"
        });
      }

      res.json(
        result
      );

    }
    catch (err) {
      next(err);
    }
  }
);

/*
 * Existing Canvas Routes
 */

// GET /auth/canvases/:canvas_id
router.get(
  "/:canvas_id",
  requireAuth,
  async (req, res, next) => {
    try {

      const userId =
        getAuthUserId(req);

      const canvas =
        await CanvasService.getCanvasById(
          userId,
          req.params.canvas_id
        );

      if (!canvas) {
        return res.status(404).json({
          error:
            "Canvas not found"
        });
      }

      res.json(
        canvas
      );

    }
    catch (err) {
      next(err);
    }
  }
);

// POST /auth/canvases
router.post(
  "/",
  requireAuth,
  async (req, res, next) => {
    try {

      const userId =
        getAuthUserId(req);

      const canvas =
        await CanvasService.createCanvas(
          userId,
          req.body || {}
        );

      res.status(201).json(
        canvas
      );

    }
    catch (err) {
      next(err);
    }
  }
);

// PUT /auth/canvases/:canvas_id
router.put(
  "/:canvas_id",
  requireAuth,
  async (req, res, next) => {
    try {

      const userId =
        getAuthUserId(req);

      const canvas =
        await CanvasService.updateCanvas(
          userId,
          req.params.canvas_id,
          req.body || {}
        );

      if (!canvas) {
        return res.status(404).json({
          error:
            "Canvas not found"
        });
      }

      res.json(
        canvas
      );

    }
    catch (err) {
      next(err);
    }
  }
);

// DELETE /auth/canvases/:canvas_id
router.delete(
  "/:canvas_id",
  requireAuth,
  async (req, res, next) => {
    try {

      const userId =
        getAuthUserId(req);

      const deleted =
        await CanvasService.deleteCanvas(
          userId,
          req.params.canvas_id
        );

      if (!deleted) {
        return res.status(404).json({
          error:
            "Canvas not found"
        });
      }

      res.status(204).send();

    }
    catch (err) {
      next(err);
    }
  }
);

module.exports = router;
