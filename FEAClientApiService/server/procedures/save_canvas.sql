DROP FUNCTION IF EXISTS public.save_canvas(
    uuid,
    uuid,
    jsonb
);

CREATE OR REPLACE FUNCTION public.save_canvas(
    p_canvas_id uuid,
    p_user_id uuid,
    p_canvas_data jsonb
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_version_number integer;
BEGIN
    IF p_canvas_id IS NULL THEN
        RAISE EXCEPTION
            'Canvas ID is required';
    END IF;

    IF p_user_id IS NULL THEN
        RAISE EXCEPTION
            'User ID is required';
    END IF;

    IF p_canvas_data IS NULL THEN
        RAISE EXCEPTION
            'Canvas data is required';
    END IF;

    SELECT c.current_version
    INTO v_version_number
    FROM public.canvases AS c
    WHERE c.id = p_canvas_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'Canvas not found: %',
            p_canvas_id;
    END IF;

    IF v_version_number IS NULL THEN
        v_version_number := 1;

        UPDATE public.canvases
        SET current_version = v_version_number
        WHERE id = p_canvas_id;
    END IF;

    INSERT INTO public.canvas_versions (
        canvas_id,
        version_number,
        canvas_data,
        created_by
    )
    VALUES (
        p_canvas_id,
        v_version_number,
        p_canvas_data,
        p_user_id
    )
    ON CONFLICT (
        canvas_id,
        version_number
    )
    DO UPDATE
    SET
        canvas_data =
            EXCLUDED.canvas_data,

        created_by =
            EXCLUDED.created_by;

    RETURN v_version_number;
END;
$$;

REVOKE ALL
ON FUNCTION public.save_canvas(
    uuid,
    uuid,
    jsonb
)
FROM PUBLIC;

GRANT EXECUTE
ON FUNCTION public.save_canvas(
    uuid,
    uuid,
    jsonb
)
TO fea_nix_nest;

GRANT EXECUTE
ON FUNCTION public.save_canvas(
    uuid,
    uuid,
    jsonb
)
TO fea_nix_nest_egg;
