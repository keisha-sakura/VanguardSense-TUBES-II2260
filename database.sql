CREATE TABLE IF NOT EXISTS public.personal_safety_events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    device_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    severity TEXT NOT NULL,
    message TEXT,
    raw_data JSONB
);

GRANT ALL ON TABLE public.personal_safety_events TO anon;
GRANT ALL ON TABLE public.personal_safety_events TO authenticated;
GRANT ALL ON TABLE public.personal_safety_events TO service_role;

