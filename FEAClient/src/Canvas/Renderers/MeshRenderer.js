// Canvas/renderers/MeshRenderer.js

export default class MeshRenderer {
    constructor({
        mesher,
        fillColor = "#d8d8d8",
        edgeColor = "#444",
        holeColor = "#ff8800",
        lineWidth = 1
    } = {}) {
        this.mesher = mesher;

        this.fillColor = fillColor;
        this.edgeColor = edgeColor;
        this.holeColor = holeColor;
        this.lineWidth = lineWidth;
    }

    /**
     * Render an entire Stage.
     *
     * Stage
     *  ├─ Layer
     *  │   ├─ RegionObject
     *  │   ├─ PolygonObject
     *  │   └─ OpeningObject
     *  └─ Layer
     */
    renderStage(ctx, stage) {
        if (!stage?.layers?.length) {
            return;
        }

        for (const layer of stage.layers) {
            this.renderLayer(ctx, layer);
        }
    }

    /**
     * Render a single layer.
     */
    renderLayer(ctx, layer) {
        if (!layer?.visible) {
            return;
        }

        for (const object of layer.objects) {
            const mesh = this.getMeshForObject(object);

            if (!mesh) {
                continue;
            }

            this.renderMesh(ctx, mesh);
        }
    }

    /**
     * Returns cached mesh if available.
     * Otherwise generates one.
     */
    getMeshForObject(object) {
        if (!object) {
            return null;
        }

        if (object.mesh) {
            return object.mesh;
        }

        if (
            object.type === "region" ||
            object.type === "polygon"
        ) {
            object.mesh = this.mesher.generate(object);

            return object.mesh;
        }

        return null;
    }

    /**
     * Render one mesh.
     */
    renderMesh(ctx, mesh) {
        this.renderElementFill(ctx, mesh);
        this.renderElementEdges(ctx, mesh);

        if (mesh.outerBoundary) {
            this.renderBoundary(ctx, mesh.outerBoundary, "#000");
        }

        if (mesh.holes?.length) {
            for (const hole of mesh.holes) {
                this.renderBoundary(
                    ctx,
                    hole,
                    this.holeColor
                );
            }
        }
    }

    /**
     * Render all mesh elements.
     */
    renderElementFill(ctx, mesh) {
        if (!mesh.elements?.length) {
            return;
        }

        ctx.save();

        ctx.fillStyle = this.fillColor;
        ctx.beginPath();

        for (const element of mesh.elements) {
            const nodes = element.nodes;

            if (nodes.length < 3) {
                continue;
            }

            ctx.moveTo(
                nodes[0].x,
                nodes[0].y
            );

            for (let i = 1; i < nodes.length; i++) {
                ctx.lineTo(
                    nodes[i].x,
                    nodes[i].y
                );
            }

            ctx.closePath();
        }

        ctx.fill();

        ctx.restore();
    }

    /**
     * Draw mesh wireframe.
     */
    renderElementEdges(ctx, mesh) {
        if (!mesh.elements?.length) {
            return;
        }

        ctx.save();

        ctx.strokeStyle = this.edgeColor;
        ctx.lineWidth = this.lineWidth;

        ctx.beginPath();

        for (const element of mesh.elements) {
            const nodes = element.nodes;

            ctx.moveTo(
                nodes[0].x,
                nodes[0].y
            );

            for (let i = 1; i < nodes.length; i++) {
                ctx.lineTo(
                    nodes[i].x,
                    nodes[i].y
                );
            }

            ctx.closePath();
        }

        ctx.stroke();

        ctx.restore();
    }

    /**
     * Draw outer or hole boundary.
     */
    renderBoundary(ctx, ring, color) {
        if (!ring?.length) {
            return;
        }

        ctx.save();

        ctx.strokeStyle = color;
        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.moveTo(
            ring[0].x,
            ring[0].y
        );

        for (let i = 1; i < ring.length; i++) {
            ctx.lineTo(
                ring[i].x,
                ring[i].y
            );
        }

        ctx.closePath();
        ctx.stroke();

        ctx.restore();
    }
}
