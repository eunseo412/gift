-- Read-only regression test of the live profile SELECT policy, not a duplicate rule.
-- Run with the Cloud read-query tool. Every row must report passed = true.
WITH policy AS (
  SELECT pg_get_expr(polqual, polrelid) AS expression,
    polroles = ARRAY[(SELECT oid FROM pg_roles WHERE rolname = 'authenticated')] AS authenticated_only,
    (SELECT relrowsecurity FROM pg_class WHERE oid = polrelid) AS rls_enabled
  FROM pg_policy
  WHERE polrelid = 'public.profiles'::regclass AND polcmd = 'r'
), cases(name, viewer, target, expected) AS (
  VALUES
    ('owner can read own profile', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', true),
    ('registered friend is visible', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', true),
    ('stranger is hidden', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', false),
    ('another users friendship grants no access', '00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', false),
    ('signed out has no profile access', NULL, '00000000-0000-0000-0000-000000000001', false)
), results AS (
  SELECT name, expected, authenticated_only, rls_enabled,
    (xpath('/row/allowed/text()', query_to_xml(
      format(
        'WITH friendships(user_id, friend_id) AS (VALUES (''00000000-0000-0000-0000-000000000001''::uuid, ''00000000-0000-0000-0000-000000000002''::uuid)) SELECT coalesce((%s), false) AS allowed FROM (SELECT %L::uuid AS id) AS profiles',
        replace(expression, 'auth.uid()', format('%L::uuid', viewer)), target
      ), false, true, ''
    )))[1]::text::boolean AS actual
  FROM policy CROSS JOIN cases
)
SELECT name, expected, actual,
  actual = expected AND authenticated_only AND rls_enabled AS passed
FROM results;