CREATE OR REPLACE FUNCTION public.save_current_stage(
    p_canvas_id uuid,
    p_user_id uuid,
    p_name text,
    p_polys jsonb,
    p_holes jsonb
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
        'poly',
        jsonb_build_object(
            'polys', p_polys,
            'holes', p_holes
        )
    )
    INTO v_layer_id;

    RETURN v_layer_id;

END;
$$;
