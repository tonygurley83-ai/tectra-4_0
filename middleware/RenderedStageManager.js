export default class RenderedStageManager {
    constructor() {
        this.mesh = null;
    }

    setMesh(mesh) {
        this.mesh = mesh;
    }

    clear() {
        this.mesh = null;
    }

    hasMesh() {
        return !!this.mesh;
    }

    serialize() {
        return {
            mesh: this.mesh
        };
    }
}
