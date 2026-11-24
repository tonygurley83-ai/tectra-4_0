BEGIN;

-- Remove direct table access
REVOKE ALL PRIVILEGES ON TABLE public.users FROM fea_nix_nest;
REVOKE ALL PRIVILEGES ON TABLE public.user_profiles FROM fea_nix_nest;
REVOKE ALL PRIVILEGES ON TABLE public.user_identities FROM fea_nix_nest;
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM fea_nix_nest;

-- Allow execution of approved functions
GRANT EXECUTE ON FUNCTION public.find_user_by_email(character varying) TO fea_nix_nest;
GRANT EXECUTE ON FUNCTION public.find_user_by_id(uuid) TO fea_nix_nest;
GRANT EXECUTE ON FUNCTION public.find_user_by_identity_hash(character varying) TO fea_nix_nest;
GRANT EXECUTE ON FUNCTION public.create_user(
    uuid,
    character varying,
    character varying,
    character varying,
    character varying
) TO fea_nix_nest;
GRANT EXECUTE ON FUNCTION public.create_user_identity(
    uuid,
    uuid,
    character varying,
    character varying,
    character varying
) TO fea_nix_nest;
GRANT EXECUTE ON FUNCTION public.update_last_login(uuid) TO fea_nix_nest;

COMMIT;

-- permissions_security_definer.sql

BEGIN;

------------------------------------------------------------------
-- User Functions
------------------------------------------------------------------

GRANT EXECUTE ON FUNCTION public.create_user(
    uuid,
    character varying,
    character varying,
    character varying,
    character varying
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.create_user_identity(
    uuid,
    uuid,
    character varying,
    character varying,
    character varying
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.find_user_by_id(
    uuid
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.find_user_by_email(
    character varying
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.find_user_by_identity_hash(
    character varying
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.find_identity(
    character varying,
    character varying
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.update_last_login(
    uuid
) TO fea_nix_nest;

------------------------------------------------------------------
-- Project Functions
------------------------------------------------------------------

GRANT EXECUTE ON FUNCTION public.create_project(
    uuid,
    text
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.get_project(
    text,
    uuid
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.get_projects(
    uuid
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.delete_project(
    uuid,
    uuid
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.update_project(
    text,
    uuid,
    text
) TO fea_nix_nest;

------------------------------------------------------------------
-- Canvas Functions
------------------------------------------------------------------

GRANT EXECUTE ON FUNCTION public.create_canvas(
    uuid,
    character varying,
    jsonb,
    uuid
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.create_canvas(
    uuid,
    uuid,
    character varying,
    jsonb
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.get_canvas(
    uuid
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.delete_canvas(
    uuid,
    uuid
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.create_canvas_version(
    uuid,
    uuid,
    jsonb
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.find_personal_canvases(
    uuid
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.find_project_canvases(
    uuid
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.find_shared_canvases(
    uuid
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.get_canvases_by_project_id_or_owner(
    uuid,
    uuid,
    boolean
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.share_canvas(
    uuid,
    uuid,
    character varying
) TO fea_nix_nest;

GRANT EXECUTE ON FUNCTION public.unshare_canvas(
    uuid,
    uuid
) TO fea_nix_nest;

------------------------------------------------------------------
-- Maintenance Functions
------------------------------------------------------------------

GRANT EXECUTE ON FUNCTION public.update_updated_at_column()
TO fea_nix_nest;

COMMIT;

REVOKE ALL ON TABLE users FROM fea_nix_nest;
REVOKE ALL ON TABLE projects FROM fea_nix_nest;
REVOKE ALL ON TABLE canvases FROM fea_nix_nest;
REVOKE ALL ON TABLE layers FROM fea_nix_nest;

SELECT proname, prosecdef
FROM pg_proc p
JOIN pg_namespace n
ON p.pronamespace = n.oid
WHERE n.nspname='public'
AND prosecdef = false;
