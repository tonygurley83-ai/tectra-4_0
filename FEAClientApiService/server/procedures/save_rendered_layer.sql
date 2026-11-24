CREATE OR REPLACE FUNCTION public.save_rendered_layer(
    p_canvas_id uuid,
    p_user_id uuid,
    p_name text,
    p_mesh jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_layer_id uuid;
BEGIN

    SELECT create_layer(
        p_canvas_id,
        p_user_id,
        p_name,
        'mesh',
        p_mesh
    )
    INTO v_layer_id;

    RETURN v_layer_id;

END;
$$;
