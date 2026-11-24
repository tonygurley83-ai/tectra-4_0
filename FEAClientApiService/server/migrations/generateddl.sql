SELECT
'ALTER FUNCTION public.' ||
proname ||
'(' ||
pg_get_function_identity_arguments(p.oid) ||
') SECURITY DEFINER;'
FROM pg_proc p
JOIN pg_namespace n
ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND NOT prosecdef;

SELECT
'ALTER FUNCTION public.' ||
proname ||
'(' ||
pg_get_function_identity_arguments(p.oid) ||
') SET search_path = public;'
FROM pg_proc p
JOIN pg_namespace n
ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND NOT prosecdef;
