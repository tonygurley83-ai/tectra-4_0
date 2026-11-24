CREATE OR REPLACE FUNCTION public.update_layer(
    p_layer_id uuid,
    p_layer_data jsonb
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN

    UPDATE layers
    SET layer_data = p_layer_data
    WHERE id = p_layer_id;

    RETURN FOUND;

END;
$$;
