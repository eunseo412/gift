ALTER TABLE public.worm_gifts DROP CONSTRAINT worm_gifts_from_user_to_user_gift_day_key;

-- Gifts one worm to a friend on every call; no daily limit.
CREATE OR REPLACE FUNCTION public.gift_worm(friend uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := auth.uid();
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  IF friend = me THEN RAISE EXCEPTION '내 농장에는 선물할 수 없어요'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.friendships WHERE user_id = me AND friend_id = friend) THEN
    RAISE EXCEPTION '친구에게만 선물할 수 있어요';
  END IF;
  INSERT INTO public.worm_gifts (from_user, to_user, gift_day)
  VALUES (me, friend, (now() AT TIME ZONE 'Asia/Seoul')::date);
  RETURN true;
END $$;