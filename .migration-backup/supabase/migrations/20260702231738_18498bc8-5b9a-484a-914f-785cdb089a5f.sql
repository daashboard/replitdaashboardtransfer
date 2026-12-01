
-- Phase 2 admin analytics: Deal/OTD metrics + dealership reputation aggregates.
-- All functions are SECURITY DEFINER and self-check has_role(auth.uid(),'admin').
-- Only aggregates are returned; groups below _min_sample are suppressed.

CREATE OR REPLACE FUNCTION public.admin_analytics_otd_by_vehicle(
  _days integer DEFAULT 180,
  _min_sample integer DEFAULT 3,
  _limit integer DEFAULT 50
)
RETURNS TABLE(
  make text,
  model text,
  scenario_count bigint,
  distinct_users bigint,
  avg_selling_price numeric,
  avg_otd_price numeric,
  avg_trade_in numeric,
  avg_doc_fee numeric,
  avg_tax_rate numeric
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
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
      o.selling_price,
      o.documentation_fee,
      o.trade_in_credit,
      o.sales_tax_rate,
      o.title_registration,
      o.non_taxable_fees,
      -- estimate OTD: selling + doc + title + non_taxable + tax on (selling + doc - trade)
      (COALESCE(o.selling_price,0)
        + COALESCE(o.documentation_fee,0)
        + COALESCE(o.title_registration,0)
        + COALESCE(o.non_taxable_fees,0)
        + GREATEST(COALESCE(o.selling_price,0) + COALESCE(o.documentation_fee,0) - COALESCE(o.trade_in_credit,0), 0)
          * COALESCE(o.sales_tax_rate,0) / 100.0
        - COALESCE(o.trade_in_credit,0)
      ) AS otd_price
    FROM public.otd_scenarios o
    JOIN public.vehicle_profiles vp ON vp.id = o.vehicle_profile_id
    WHERE o.deleted_at IS NULL
      AND o.selling_price IS NOT NULL
      AND o.selling_price > 0
      AND o.created_at > now() - (_days || ' days')::interval
      AND vp.make IS NOT NULL
      AND vp.model IS NOT NULL
  )
  SELECT
    s.make,
    s.model,
    COUNT(*)::bigint,
    COUNT(DISTINCT s.user_id)::bigint,
    ROUND(AVG(s.selling_price)::numeric, 2),
    ROUND(AVG(s.otd_price)::numeric, 2),
    ROUND(AVG(s.trade_in_credit)::numeric, 2),
    ROUND(AVG(s.documentation_fee)::numeric, 2),
    ROUND(AVG(s.sales_tax_rate)::numeric, 3)
  FROM s
  GROUP BY s.make, s.model
  HAVING COUNT(*) >= _min_sample
  ORDER BY COUNT(*) DESC
  LIMIT _limit;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_analytics_deal_metrics(
  _days integer DEFAULT 180,
  _min_sample integer DEFAULT 3,
  _limit integer DEFAULT 50
)
RETURNS TABLE(
  acquisition_type text,
  deal_count bigint,
  distinct_users bigint,
  avg_monthly_payment numeric,
  avg_total_cost numeric,
  avg_finance_apr numeric,
  avg_finance_term_months numeric,
  avg_finance_down_payment numeric,
  avg_lease_term_months numeric,
  avg_lease_due_at_signing numeric
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN QUERY
  SELECT
    COALESCE(NULLIF(d.acquisition_type,''), 'unknown') AS acquisition_type,
    COUNT(*)::bigint,
    COUNT(DISTINCT vp.user_id)::bigint,
    ROUND(AVG(d.calculated_monthly_payment)::numeric, 2),
    ROUND(AVG(d.calculated_total_cost)::numeric, 2),
    ROUND(AVG(d.finance_apr)::numeric, 3),
    ROUND(AVG(d.finance_term_months)::numeric, 1),
    ROUND(AVG(d.finance_down_payment)::numeric, 2),
    ROUND(AVG(d.lease_term_months)::numeric, 1),
    ROUND(AVG(d.lease_due_at_signing)::numeric, 2)
  FROM public.deals d
  JOIN public.vehicle_profiles vp ON vp.id = d.vehicle_profile_id
  WHERE d.created_at > now() - (_days || ' days')::interval
  GROUP BY COALESCE(NULLIF(d.acquisition_type,''), 'unknown')
  HAVING COUNT(*) >= _min_sample
  ORDER BY COUNT(*) DESC
  LIMIT _limit;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_analytics_dealership_reputation(
  _days integer DEFAULT 180,
  _min_sample integer DEFAULT 2,
  _limit integer DEFAULT 50
)
RETURNS TABLE(
  dealership_name text,
  location text,
  lookup_count bigint,
  distinct_users bigint,
  avg_overall numeric,
  avg_google numeric,
  avg_cars_com numeric,
  avg_autotrader numeric,
  avg_edmunds numeric,
  avg_caredge numeric,
  last_seen timestamptz
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN QUERY
  SELECT
    dsc.dealership_name,
    COALESCE(dsc.dealership_location, '—') AS location,
    COUNT(*)::bigint AS lookup_count,
    COUNT(DISTINCT vp.user_id)::bigint AS distinct_users,
    ROUND(AVG(dsc.overall_rating)::numeric, 2),
    ROUND(AVG(dsc.google_rating)::numeric, 2),
    ROUND(AVG(dsc.cars_com_rating)::numeric, 2),
    ROUND(AVG(dsc.autotrader_rating)::numeric, 2),
    ROUND(AVG(dsc.edmunds_rating)::numeric, 2),
    ROUND(AVG(dsc.caredge_rating)::numeric, 2),
    MAX(dsc.updated_at)
  FROM public.dealer_sentiment_cache dsc
  LEFT JOIN public.vehicle_profiles vp ON vp.id = dsc.vehicle_profile_id
  WHERE dsc.dealership_name IS NOT NULL
    AND dsc.updated_at > now() - (_days || ' days')::interval
  GROUP BY dsc.dealership_name, COALESCE(dsc.dealership_location, '—')
  HAVING COUNT(*) >= _min_sample
  ORDER BY lookup_count DESC, avg_overall DESC NULLS LAST
  LIMIT _limit;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_analytics_otd_by_vehicle(integer, integer, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_analytics_deal_metrics(integer, integer, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_analytics_dealership_reputation(integer, integer, integer) TO authenticated;
