--
-- Users migration
-- Consolidates user -> users rename,
-- foreign keys, permissions, and functions.
--

BEGIN;

------------------------------------------------------------------
-- Rename user table if still present
------------------------------------------------------------------

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_tables
        WHERE schemaname = 'public'
        AND tablename = 'user'
    )
    AND NOT EXISTS (
        SELECT 1
        FROM pg_tables
        WHERE schemaname = 'public'
        AND tablename = 'users'
    )
    THEN
        ALTER TABLE public."user"
        RENAME TO users;
    END IF;
END;
$$;

------------------------------------------------------------------
-- Projects fixes
------------------------------------------------------------------

ALTER TABLE public.projects
ADD COLUMN IF NOT EXISTS active_canvas_id uuid;

ALTER TABLE public.projects
ADD COLUMN IF NOT EXISTS updated_at timestamptz
DEFAULT now();

------------------------------------------------------------------
-- Canvases fixes
------------------------------------------------------------------

ALTER TABLE public.canvases
ADD COLUMN IF NOT EXISTS created_by uuid;

UPDATE public.canvases
SET created_by = owner_id
WHERE created_by IS NULL;

------------------------------------------------------------------
-- Foreign Keys
------------------------------------------------------------------

ALTER TABLE public.user_identities
DROP CONSTRAINT IF EXISTS fk_user;

ALTER TABLE public.user_identities
ADD CONSTRAINT fk_user
FOREIGN KEY (user_id)
REFERENCES public.users(id);

ALTER TABLE public.user_profiles
DROP CONSTRAINT IF EXISTS user_profiles_user_id_fkey;

ALTER TABLE public.user_profiles
ADD CONSTRAINT user_profiles_user_id_fkey
FOREIGN KEY (user_id)
REFERENCES public.users(id)
ON DELETE CASCADE;

------------------------------------------------------------------
-- Permissions
------------------------------------------------------------------

DO $$
BEGIN

    IF EXISTS (
        SELECT 1
        FROM pg_roles
        WHERE rolname = 'fea_nix_nest'
    )
    THEN

        GRANT SELECT, INSERT, UPDATE, DELETE
        ON TABLE public.users
        TO fea_nix_nest;

        GRANT SELECT, INSERT, UPDATE, DELETE
        ON TABLE public.user_profiles
        TO fea_nix_nest;

        GRANT SELECT, INSERT, UPDATE, DELETE
        ON TABLE public.user_identities
        TO fea_nix_nest;

        GRANT USAGE, SELECT
        ON ALL SEQUENCES IN SCHEMA public
        TO fea_nix_nest;

    END IF;

END;
$$;

------------------------------------------------------------------
-- Functions
------------------------------------------------------------------

DROP FUNCTION IF EXISTS
public.find_user_by_email(varchar);

CREATE OR REPLACE FUNCTION
public.find_user_by_email(
    p_email varchar
)
RETURNS public.users
LANGUAGE plpgsql
AS $$
DECLARE
    v_user public.users%ROWTYPE;
BEGIN

    SELECT *
    INTO v_user
    FROM public.users
    WHERE email = p_email;

    RETURN v_user;

END;
$$;

------------------------------------------------------------------

DROP FUNCTION IF EXISTS
public.find_user_by_id(uuid);

CREATE OR REPLACE FUNCTION
public.find_user_by_id(
    p_user_id uuid
)
RETURNS public.users
LANGUAGE plpgsql
AS $$
DECLARE
    v_user public.users%ROWTYPE;
BEGIN

    SELECT *
    INTO v_user
    FROM public.users
    WHERE id = p_user_id;

    RETURN v_user;

END;
$$;

------------------------------------------------------------------

DROP FUNCTION IF EXISTS
public.find_user_by_identity_hash(varchar);

CREATE OR REPLACE FUNCTION
public.find_user_by_identity_hash(
    p_identity_hash varchar
)
RETURNS public.users
LANGUAGE plpgsql
AS $$
DECLARE
    v_user public.users%ROWTYPE;
BEGIN

    SELECT *
    INTO v_user
    FROM public.users
    WHERE identity_hash = p_identity_hash;

    RETURN v_user;

END;
$$;

------------------------------------------------------------------

DROP FUNCTION IF EXISTS
public.update_last_login(uuid);

CREATE OR REPLACE FUNCTION
public.update_last_login(
    p_user_id uuid
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN

    UPDATE public.users
    SET last_login = now()
    WHERE id = p_user_id;

END;
$$;

------------------------------------------------------------------

DROP FUNCTION IF EXISTS
public.create_user(
    uuid,
    varchar,
    varchar,
    varchar,
    varchar
);

CREATE OR REPLACE FUNCTION
public.create_user(
    p_id uuid,
    p_email varchar,
    p_display_name varchar,
    p_role varchar,
    p_identity_hash varchar
)
RETURNS public.users
LANGUAGE plpgsql
AS $$
DECLARE
    v_user public.users%ROWTYPE;
BEGIN

    INSERT INTO public.users
    (
        id,
        email,
        display_name,
        role,
        identity_hash
    )
    VALUES
    (
        p_id,
        p_email,
        p_display_name,
        p_role,
        p_identity_hash
    )
    RETURNING *
    INTO v_user;

    RETURN v_user;

END;
$$;

COMMIT;

BEGIN;

------------------------------------------------------------------
-- Remove old signature
------------------------------------------------------------------

DROP FUNCTION IF EXISTS public.delete_project(text, uuid);

------------------------------------------------------------------
-- Replace with UUID signature expected by Node API
------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.delete_project(
    p_owner_id uuid,
    p_project_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
AS $$
BEGIN

    DELETE FROM public.projects
    WHERE id = p_project_id
      AND owner_id = p_owner_id;

    RETURN FOUND;

END;
$$;

------------------------------------------------------------------
-- Permissions
------------------------------------------------------------------

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_roles
        WHERE rolname = 'fea_nix_nest'
    ) THEN

        GRANT EXECUTE
        ON FUNCTION public.delete_project(uuid, uuid)
        TO fea_nix_nest;

    END IF;
END;
$$;

COMMIT;

BEGIN;

DROP FUNCTION IF EXISTS public.delete_project(uuid, uuid);

CREATE OR REPLACE FUNCTION public.delete_project(
    p_owner_id uuid,
    p_project_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN

    DELETE
    FROM projects
    WHERE id = p_project_id
      AND owner_id = p_owner_id;

    RETURN FOUND;

END;
$$;

REVOKE ALL
ON FUNCTION public.delete_project(uuid, uuid)
FROM PUBLIC;

GRANT EXECUTE
ON FUNCTION public.delete_project(uuid, uuid)
TO fea_nix_nest;

COMMIT;

REVOKE ALL ON TABLE public.canvases FROM fea_nix_nest;
REVOKE ALL ON TABLE public.layers FROM fea_nix_nest;

CREATE TABLE layers (
    id UUID PRIMARY KEY
        DEFAULT gen_random_uuid(),

    canvas_id UUID NOT NULL
        REFERENCES canvases(id)
        ON DELETE CASCADE,

    name TEXT NOT NULL,

    layer_kind TEXT NOT NULL,

    display_order INTEGER NOT NULL,

    visible BOOLEAN NOT NULL
        DEFAULT TRUE,

    locked BOOLEAN NOT NULL
        DEFAULT FALSE,

    layer_data JSONB NOT NULL,

    created_by UUID NOT NULL
        REFERENCES users(id),

    created_at TIMESTAMPTZ NOT NULL
        DEFAULT now()
);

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
            SELECT COALESCE(
                MAX(display_order),
                0
            ) + 1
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

GRANT EXECUTE
ON FUNCTION public.create_layer(
    uuid,
    uuid,
    text,
    text,
    jsonb
)
TO fea_nix_nest;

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

    -- merge json here

    RETURN true;

END;
$$;

CREATE OR REPLACE FUNCTION public.flatten_layers(
    p_canvas_id uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_new_layer uuid;
BEGIN

    -- collect all layers
    -- generate merged layer

    RETURN v_new_layer;

END;
$$;

