ALTER POLICY "signed in can read profiles" ON public.profiles TO authenticated USING (
  id = (select auth.uid())
  OR id IN (
    SELECT friend_id FROM public.friendships WHERE user_id = (select auth.uid())
  )
);
ALTER POLICY "signed in can read profiles" ON public.profiles RENAME TO "own or friends read profiles";