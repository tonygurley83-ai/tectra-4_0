CREATE OR REPLACE FUNCTION public.create_layer(
    p_canvas_id uuid,
    p_user_id uuid,
    p_name text,
    p_layer_kind text,
    p_layer_data jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_layer_id uuid;
BEGIN

    INSERT INTO layers (
        canvas_id,
        name,
        layer_kind,
        display_order,
        layer_data,
        created_by
    )
    VALUES (
        p_canvas_id,
        p_name,
        p_layer_kind,
        (
            SELECT COALESCE(MAX(display_order),0)+1
            FROM layers
            WHERE canvas_id = p_canvas_id
        ),
        p_layer_data,
        p_user_id
    )
    RETURNING id
    INTO v_layer_id;

    RETURN v_layer_id;

END;
$$;
