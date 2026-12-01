
-- 1. Top phrases from daash chat
CREATE OR REPLACE FUNCTION public.admin_analytics_top_phrases(
  _days INT DEFAULT 30,
  _min_words INT DEFAULT 2,
  _max_words INT DEFAULT 3,
  _limit INT DEFAULT 50
)
RETURNS TABLE(phrase TEXT, occurrences BIGINT, distinct_users BIGINT)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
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
  )
  SELECT
    ng.phrase,
    COUNT(*)::BIGINT AS occurrences,
    COUNT(DISTINCT ng.user_id)::BIGINT AS distinct_users
  FROM ngrams ng
  WHERE ng.phrase <> ''
  GROUP BY ng.phrase
  HAVING COUNT(*) >= 2
  ORDER BY occurrences DESC
  LIMIT _limit;
END;
$$;

-- 2. Top vehicle profiles Year/Make/Model/Trim
CREATE OR REPLACE FUNCTION public.admin_analytics_top_vehicles(
  _days INT DEFAULT 90,
  _condition TEXT DEFAULT NULL,
  _acquisition TEXT DEFAULT NULL,
  _limit INT DEFAULT 50
)
RETURNS TABLE(
  model_year INT,
  make TEXT,
  model TEXT,
  trim_name TEXT,
  profile_count BIGINT,
  distinct_users BIGINT
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN QUERY
  SELECT
    vp.model_year,
    vp.make,
    vp.model,
    COALESCE(NULLIF(vp.trim, ''), '(any)') AS trim_name,
    COUNT(*)::BIGINT AS profile_count,
    COUNT(DISTINCT vp.user_id)::BIGINT AS distinct_users
  FROM public.vehicle_profiles vp
  WHERE vp.make IS NOT NULL
    AND vp.model IS NOT NULL
    AND vp.created_at > now() - (_days || ' days')::interval
    AND (_condition IS NULL OR vp.condition = _condition)
    AND (_acquisition IS NULL OR vp.acquisition_type = _acquisition)
  GROUP BY vp.model_year, vp.make, vp.model, COALESCE(NULLIF(vp.trim, ''), '(any)')
  ORDER BY profile_count DESC
  LIMIT _limit;
END;
$$;

-- 3. Credit score × Make/Model correlation, min 5 users
CREATE OR REPLACE FUNCTION public.admin_analytics_credit_by_vehicle(
  _days INT DEFAULT 180,
  _min_sample INT DEFAULT 5,
  _limit INT DEFAULT 50
)
RETURNS TABLE(
  make TEXT,
  model TEXT,
  user_count BIGINT,
  avg_credit_score NUMERIC,
  min_credit_score INT,
  max_credit_score INT
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN QUERY
  WITH latest_credit AS (
    SELECT DISTINCT ON (cs.user_id)
      cs.user_id,
      cs.score
    FROM public.credit_score_entries cs
    WHERE cs.score IS NOT NULL
    ORDER BY cs.user_id, cs.created_at DESC
  )
  SELECT
    vp.make,
    vp.model,
    COUNT(DISTINCT vp.user_id)::BIGINT AS user_count,
    ROUND(AVG(lc.score)::NUMERIC, 0) AS avg_credit_score,
    MIN(lc.score)::INT AS min_credit_score,
    MAX(lc.score)::INT AS max_credit_score
  FROM public.vehicle_profiles vp
  JOIN latest_credit lc ON lc.user_id = vp.user_id
  WHERE vp.make IS NOT NULL
    AND vp.model IS NOT NULL
    AND vp.created_at > now() - (_days || ' days')::interval
  GROUP BY vp.make, vp.model
  HAVING COUNT(DISTINCT vp.user_id) >= _min_sample
  ORDER BY user_count DESC, avg_credit_score DESC
  LIMIT _limit;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_analytics_top_phrases(INT, INT, INT, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_analytics_top_vehicles(INT, TEXT, TEXT, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_analytics_credit_by_vehicle(INT, INT, INT) TO authenticated;
