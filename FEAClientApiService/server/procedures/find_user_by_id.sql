CREATE OR REPLACE FUNCTION find_user_by_id(
    p_user_id UUID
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
     WHERE id = p_user_id;

    IF v_user.id IS NULL THEN
     RETURN NULL;
    END IF;

    RETURN v_user;

END;
$$;
