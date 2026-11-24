CREATE OR REPLACE FUNCTION public.flatten_layers(
    p_canvas_id uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_layer_id uuid;
BEGIN

    /*
     * TODO:
     * merge all poly layers
     * or merge all mesh layers
     */

    RETURN v_layer_id;

END;
$$;
