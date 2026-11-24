CREATE OR REPLACE FUNCTION public.delete_layer(
    p_layer_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN

    DELETE
    FROM layers
    WHERE id = p_layer_id;

    RETURN FOUND;

END;
$$;
