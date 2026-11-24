CREATE OR REPLACE FUNCTION public.merge_layers(
    p_target_layer uuid,
    p_source_layer uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN

    /*
     * TODO:
     * Poly + Poly => Poly
     * Mesh + Mesh => Mesh
     */

    RETURN TRUE;

END;
$$;
