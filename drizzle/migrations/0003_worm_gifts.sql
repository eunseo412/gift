CREATE TABLE public.worm_gifts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  to_user uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  gift_day date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (from_user, to_user, gift_day)
);
CREATE INDEX worm_gifts_to_user_idx ON public.worm_gifts (to_user);
GRANT SELECT ON public.worm_gifts TO authenticated;
GRANT ALL ON public.worm_gifts TO service_role;
ALTER TABLE public.worm_gifts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sent or received worm gifts read" ON public.worm_gifts FOR SELECT TO authenticated
  USING (from_user = (select auth.uid()) OR to_user = (select auth.uid()));

-- Gifts one worm to a friend; at most one per friend per day (Korea time). Returns false when already gifted today.
CREATE OR REPLACE FUNCTION public.gift_worm(friend uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := auth.uid(); n integer;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  IF friend = me THEN RAISE EXCEPTION '내 농장에는 선물할 수 없어요'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.friendships WHERE user_id = me AND friend_id = friend) THEN
    RAISE EXCEPTION '친구에게만 선물할 수 있어요';
  END IF;
  INSERT INTO public.worm_gifts (from_user, to_user, gift_day)
  VALUES (me, friend, (now() AT TIME ZONE 'Asia/Seoul')::date)
  ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n > 0;
END $$;
REVOKE EXECUTE ON FUNCTION public.gift_worm(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.gift_worm(uuid) TO authenticated, service_role;

-- Total worms a farm has received; only the owner and their friends may ask.
CREATE OR REPLACE FUNCTION public.worm_count(farmer uuid) RETURNS integer
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := auth.uid();
BEGIN
  IF me IS NULL THEN RETURN NULL; END IF;
  IF farmer <> me AND NOT EXISTS (SELECT 1 FROM public.friendships WHERE user_id = me AND friend_id = farmer) THEN
    RETURN NULL;
  END IF;
  RETURN (SELECT count(*)::integer FROM public.worm_gifts WHERE to_user = farmer);
END $$;
REVOKE EXECUTE ON FUNCTION public.worm_count(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.worm_count(uuid) TO authenticated, service_role;