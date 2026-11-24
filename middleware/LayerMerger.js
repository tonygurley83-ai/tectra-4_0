export default class LayerMerger {

    static mergePolyLayers(
        target,
        source
    ) {
        return {
            ...target,

            layerData: {
                polys: [
                    ...(target.layerData.polys || []),
                    ...(source.layerData.polys || [])
                ],

                holes: [
                    ...(target.layerData.holes || []),
                    ...(source.layerData.holes || [])
                ]
            }
        };
    }

    static mergeMeshLayers(
        target,
        source
    ) {
        return {
            ...target,

            layerData: {
                nodes: [
                    ...(target.layerData.nodes || []),
                    ...(source.layerData.nodes || [])
                ],

                elements: [
                    ...(target.layerData.elements || []),
                    ...(source.layerData.elements || [])
                ]
            }
        };
    }
}
