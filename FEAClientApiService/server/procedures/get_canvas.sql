DROP FUNCTION IF EXISTS public.get_canvas(uuid);

CREATE OR REPLACE FUNCTION public.get_canvas(
    p_canvas_id uuid
)
RETURNS TABLE (
    id uuid,
    name varchar,
    owner_id uuid,
    current_version integer,
    created_at timestamptz,
    project_id uuid,
    created_by uuid,
    canvas_data jsonb
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT
        c.id,
        c.name,
        c.owner_id,
        c.current_version,
        c.created_at,
        c.project_id,
        c.created_by,

        COALESCE(
            cv.canvas_data,
            '{}'::jsonb
        ) AS canvas_data

    FROM public.canvases AS c

    LEFT JOIN public.canvas_versions AS cv
        ON cv.canvas_id = c.id
       AND cv.version_number = c.current_version

    WHERE c.id = p_canvas_id;
$$;

REVOKE ALL
ON FUNCTION public.get_canvas(uuid)
FROM PUBLIC;

GRANT EXECUTE
ON FUNCTION public.get_canvas(uuid)
TO fea_nix_nest;

GRANT EXECUTE
ON FUNCTION public.get_canvas(uuid)
TO fea_nix_nest_egg;
