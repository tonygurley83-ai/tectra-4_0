DROP FUNCTION IF EXISTS public.get_layers(uuid);

CREATE OR REPLACE FUNCTION public.get_layers(
    p_canvas_id uuid
)
RETURNS TABLE
(
    id uuid,
    canvas_id uuid,
    name varchar,
    layer_kind varchar,
    display_order integer,
    visible boolean,
    locked boolean,
    layer_data jsonb,
    created_by uuid,
    created_at timestamptz,
    updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN

    RETURN QUERY

    SELECT
        l.id,
        l.canvas_id,
        l.name,
        l.layer_kind,
        l.display_order,
        l.visible,
        l.locked,
        l.layer_data,
        l.created_by,
        l.created_at,
        l.updated_at
    FROM public.layers l
    WHERE l.canvas_id = p_canvas_id
    ORDER BY l.display_order;

END;
$$;

REVOKE ALL
ON FUNCTION public.get_layers(uuid)
FROM PUBLIC;

GRANT EXECUTE
ON FUNCTION public.get_layers(uuid)
TO fea_nix_nest;

GRANT EXECUTE
ON FUNCTION public.get_layers(uuid)
TO fea_nix_nest_egg;
