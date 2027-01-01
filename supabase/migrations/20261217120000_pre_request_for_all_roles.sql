-- The API runs aemmah.pre_request() before every request, whatever the role: the service role (scheduled jobs,
-- migration tools) must be able to call it too (it is never limited by it).
grant execute on function aemmah.pre_request(), aemmah.read_only_mode() to service_role, authenticator;
