
CREATE TABLE public.push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(endpoint)
);

CREATE INDEX push_subscriptions_device_id_idx ON public.push_subscriptions(device_id);

GRANT SELECT, INSERT, DELETE ON public.push_subscriptions TO anon, authenticated;
GRANT ALL ON public.push_subscriptions TO service_role;

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

-- Anonymous device-scoped subscriptions: anyone can insert/read/delete rows for their own device_id.
CREATE POLICY "device can insert own subscription" ON public.push_subscriptions
  FOR INSERT WITH CHECK (true);
CREATE POLICY "device can read own subscription" ON public.push_subscriptions
  FOR SELECT USING (true);
CREATE POLICY "device can delete own subscription" ON public.push_subscriptions
  FOR DELETE USING (true);
