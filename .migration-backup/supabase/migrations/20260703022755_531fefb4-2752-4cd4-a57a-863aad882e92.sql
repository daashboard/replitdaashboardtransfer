
CREATE OR REPLACE FUNCTION public.admin_analytics_content_gaps(
  _days integer DEFAULT 60,
  _known_terms text[] DEFAULT ARRAY[]::text[],
  _min_words integer DEFAULT 2,
  _max_words integer DEFAULT 3,
  _min_occurrences integer DEFAULT 3,
  _limit integer DEFAULT 50
)
RETURNS TABLE(phrase text, occurrences bigint, distinct_users bigint)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN QUERY
  WITH stopwords AS (
    SELECT unnest(ARRAY[
      'the','and','for','with','about','from','are','was','were','been',
      'you','your','our','they','their','them',
      'does','did','have','has','had','will','would','can','could','should',
      'this','that','these','those','what','which','who','how','when','where','why',
      'not','yes','get','got','just','than','then','also','out','down','car','cars'
    ]) AS w
  ),
  known AS (
    SELECT DISTINCT lower(trim(t)) AS term
    FROM unnest(COALESCE(_known_terms, ARRAY[]::text[])) AS t
    WHERE length(trim(t)) > 2
  ),
  tokens AS (
    SELECT
      m.user_id,
      m.id AS msg_id,
      regexp_split_to_array(
        lower(regexp_replace(m.content, '[^a-zA-Z0-9\s]', ' ', 'g')),
        '\s+'
      ) AS toks
    FROM public.chat_messages m
    WHERE m.role = 'user'
      AND m.created_at > now() - (_days || ' days')::interval
      AND length(m.content) < 2000
  ),
  filtered AS (
    SELECT
      t.user_id,
      t.msg_id,
      array_agg(tok) AS toks
    FROM tokens t, unnest(t.toks) AS tok
    WHERE length(tok) > 2 AND tok NOT IN (SELECT w FROM stopwords)
    GROUP BY t.user_id, t.msg_id
  ),
  ngrams AS (
    SELECT
      f.user_id,
      array_to_string(f.toks[i:i + n - 1], ' ') AS phrase
    FROM filtered f
    CROSS JOIN generate_series(_min_words, _max_words) AS n
    CROSS JOIN LATERAL generate_series(1, GREATEST(array_length(f.toks, 1) - n + 1, 0)) AS i
    WHERE array_length(f.toks, 1) >= n
  ),
  grouped AS (
    SELECT
      ng.phrase,
      COUNT(*)::BIGINT AS occurrences,
      COUNT(DISTINCT ng.user_id)::BIGINT AS distinct_users
    FROM ngrams ng
    WHERE ng.phrase <> ''
    GROUP BY ng.phrase
  )
  SELECT g.phrase, g.occurrences, g.distinct_users
  FROM grouped g
  WHERE g.occurrences >= _min_occurrences
    AND NOT EXISTS (
      SELECT 1 FROM known k
      WHERE g.phrase LIKE '%' || k.term || '%'
         OR k.term LIKE '%' || g.phrase || '%'
    )
  ORDER BY g.occurrences DESC
  LIMIT _limit;
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_analytics_incentive_trends(
  _days integer DEFAULT 180,
  _min_sample integer DEFAULT 2,
  _limit integer DEFAULT 50
)
RETURNS TABLE(
  make text,
  model text,
  snapshot_count bigint,
  distinct_users bigint,
  avg_finance_offers numeric,
  avg_cash_offers numeric,
  avg_lease_offers numeric,
  avg_total_offers numeric,
  last_snapshot timestamp with time zone
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN QUERY
  WITH s AS (
    SELECT
      vp.make,
      vp.model,
      vp.user_id,
      snap.saved_at,
      COALESCE(jsonb_array_length(NULLIF(snap.results->'finance', 'null'::jsonb)), 0) AS finance_ct,
      COALESCE(jsonb_array_length(NULLIF(snap.results->'cash', 'null'::jsonb)), 0) AS cash_ct,
      COALESCE(jsonb_array_length(NULLIF(snap.results->'lease', 'null'::jsonb)), 0) AS lease_ct
    FROM public.vehicle_incentive_snapshots snap
    JOIN public.vehicle_profiles vp ON vp.id = snap.vehicle_profile_id
    WHERE snap.saved_at > now() - (_days || ' days')::interval
      AND vp.make IS NOT NULL
      AND vp.model IS NOT NULL
      AND jsonb_typeof(snap.results) = 'object'
  )
  SELECT
    s.make,
    s.model,
    COUNT(*)::bigint,
    COUNT(DISTINCT s.user_id)::bigint,
    ROUND(AVG(s.finance_ct)::numeric, 2),
    ROUND(AVG(s.cash_ct)::numeric, 2),
    ROUND(AVG(s.lease_ct)::numeric, 2),
    ROUND(AVG(s.finance_ct + s.cash_ct + s.lease_ct)::numeric, 2),
    MAX(s.saved_at)
  FROM s
  GROUP BY s.make, s.model
  HAVING COUNT(*) >= _min_sample
  ORDER BY COUNT(*) DESC, MAX(s.saved_at) DESC
  LIMIT _limit;
END;
$function$;
