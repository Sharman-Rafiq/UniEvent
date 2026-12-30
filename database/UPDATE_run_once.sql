-- =====================================================================
-- UniEvent · UPDATE (run ONCE in the Supabase SQL Editor, on the existing database)
-- Adds: Contact page messages (table, rules, functions)
-- Fixes: users can edit only their name and roll number, never their role;
--        reports/analytics data need a login.
-- Nothing is deleted. Safe to run again. A fresh setup does not need this
-- file: 01-06 already contain all of it.
-- =====================================================================

-- 1. Security fixes
REVOKE UPDATE ON public.users FROM authenticated;
GRANT  UPDATE (full_name, roll_no) ON public.users TO authenticated;
REVOKE SELECT ON ALL TABLES IN SCHEMA analytics FROM anon;
REVOKE USAGE  ON SCHEMA analytics FROM anon;

-- 2. Contact messages table with its named rules
CREATE TABLE IF NOT EXISTS public.contact_messages (
    message_id  SERIAL       PRIMARY KEY,
    user_id     UUID         REFERENCES public.users (user_id) ON DELETE SET NULL,
    full_name   VARCHAR(100) NOT NULL,
    email       VARCHAR(150) NOT NULL,
    subject     VARCHAR(150) NOT NULL,
    message     TEXT         NOT NULL,
    status      VARCHAR(20)  NOT NULL DEFAULT 'new',
    created_at  TIMESTAMP    NOT NULL DEFAULT now(),
    CONSTRAINT chk_contact_name_filled    CHECK (length(trim(full_name)) > 0),
    CONSTRAINT chk_contact_email          CHECK (email LIKE '%_@_%._%'),
    CONSTRAINT chk_contact_subject_filled CHECK (length(trim(subject)) > 0),
    CONSTRAINT chk_contact_message_length CHECK (length(trim(message)) BETWEEN 10 AND 2000),
    CONSTRAINT chk_contact_status         CHECK (status IN ('new', 'resolved'))
);
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- 3. Activity log may now record "message_resolved"
ALTER TABLE audit.activity_log DROP CONSTRAINT IF EXISTS chk_activity_action;
ALTER TABLE audit.activity_log
    ADD CONSTRAINT chk_activity_action CHECK (action IN ('event_created', 'event_cancelled', 'registered',
                                                      'registration_cancelled', 'role_changed', 'society_created',
                                                      'message_resolved'));

-- 4. Functions
-- Multi-step RPC action: check input -> limit spam -> save the message
CREATE OR REPLACE FUNCTION public.submit_contact_message(p_name VARCHAR, p_email VARCHAR,
                                              p_subject VARCHAR, p_message TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
    v_recent INT;
BEGIN
    -- Step 1: check the input
    IF length(trim(COALESCE(p_name, ''))) = 0 OR length(trim(COALESCE(p_subject, ''))) = 0 THEN
        RETURN 'Please fill in your name and a subject';
    END IF;
    IF COALESCE(p_email, '') NOT LIKE '%_@_%._%' THEN
        RETURN 'Please enter a valid email address';
    END IF;
    IF length(trim(COALESCE(p_message, ''))) < 10 THEN
        RETURN 'Your message should be at least 10 characters';
    END IF;

    -- Step 2: at most 5 messages per email in one hour
    SELECT COUNT(*) INTO v_recent
    FROM public.contact_messages
    WHERE lower(email) = lower(trim(p_email))
      AND created_at > now() - INTERVAL '1 hour';
    IF v_recent >= 5 THEN
        RETURN 'Too many messages. Please try again later';
    END IF;

    -- Step 3: save it (linked to the account when the sender is logged in)
    INSERT INTO public.contact_messages (user_id, full_name, email, subject, message)
    VALUES (auth.uid(), trim(p_name), lower(trim(p_email)), trim(p_subject), trim(p_message));

    RETURN 'Message sent';
END;
$$;


-- Table-valued function: every contact message, newest first (admins only)
CREATE OR REPLACE FUNCTION public.admin_list_messages()
RETURNS TABLE (
    message_id  INT,
    created_at  TIMESTAMP,
    full_name   VARCHAR,
    email       VARCHAR,
    sender_role VARCHAR,
    subject     VARCHAR,
    message     TEXT,
    status      VARCHAR
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
    IF NOT public.is_admin() THEN
        RETURN;
    END IF;

    RETURN QUERY
    SELECT m.message_id, m.created_at, m.full_name, m.email,
           COALESCE(u.role, 'guest')::VARCHAR,
           m.subject, m.message, m.status
    FROM public.contact_messages m
    LEFT JOIN public.users u ON u.user_id = m.user_id
    ORDER BY (m.status = 'new') DESC, m.created_at DESC;
END;
$$;


-- RPC action: mark a contact message as resolved
CREATE OR REPLACE FUNCTION public.admin_resolve_message(p_message_id INT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
    v_subject VARCHAR;
BEGIN
    IF NOT public.is_admin() THEN
        RETURN 'Only admins can do this';
    END IF;

    UPDATE public.contact_messages
    SET status = 'resolved'
    WHERE message_id = p_message_id AND status = 'new'
    RETURNING subject INTO v_subject;

    IF v_subject IS NULL THEN
        RETURN 'Message not found or already resolved';
    END IF;

    INSERT INTO audit.activity_log (action, table_name, record_id, user_id, details)
    VALUES ('message_resolved', 'contact_messages', p_message_id, auth.uid(),
            jsonb_build_object('title', v_subject));

    RETURN 'Message marked as resolved';
END;
$$;


REVOKE EXECUTE ON FUNCTION public.submit_contact_message(VARCHAR, VARCHAR, VARCHAR, TEXT),
                           public.admin_list_messages(),
                           public.admin_resolve_message(INT)
FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_contact_message(VARCHAR, VARCHAR, VARCHAR, TEXT),
                          public.admin_list_messages(),
                          public.admin_resolve_message(INT)
TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_contact_message(VARCHAR, VARCHAR, VARCHAR, TEXT) TO anon;
