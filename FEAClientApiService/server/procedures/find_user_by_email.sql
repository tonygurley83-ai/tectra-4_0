CREATE OR REPLACE FUNCTION find_user_by_email(
    p_email VARCHAR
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
     WHERE email = p_email;

    RETURN v_user;

END;
$$;
