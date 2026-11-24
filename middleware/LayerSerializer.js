export default class LayerSerializer {

    static createPolyLayer(
        name,
        polys,
        holes
    ) {
        return {
            name,

            layerKind: "poly",

            layerData: {
                polys,
                holes
            }
        };
    }

    static createMeshLayer(
        name,
        mesh
    ) {
        return {
            name,

            layerKind: "mesh",

            layerData: mesh
        };
    }
}
