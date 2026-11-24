CREATE OR REPLACE FUNCTION find_user_by_identity_hash(
    p_identity_hash VARCHAR
)
RETURNS users
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_user users;
BEGIN

    SELECT *
      INTO v_user
      FROM users
     WHERE identity_hash = p_identity_hash;

    RETURN v_user;

END;
$$;
