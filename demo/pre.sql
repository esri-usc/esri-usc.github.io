create role anon; create role authenticated; create schema extensions;
create function extensions.digest(t text, a text) returns bytea language sql as $$ select sha256(convert_to(t, 'UTF8')) $$;
create function extensions.gen_random_bytes(n int) returns bytea language sql as $$ select substr(uuid_send(gen_random_uuid()) || uuid_send(gen_random_uuid()), 1, n) $$;
