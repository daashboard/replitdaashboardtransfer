export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      apr_rebate_evaluations: {
        Row: {
          created_at: string
          down_payment: number
          id: string
          name: string
          option_a_apr: number
          option_a_label: string
          option_a_rebate: number
          option_b_apr: number
          option_b_label: string
          option_b_rebate: number
          price: number
          tax_before_rebate: boolean
          tax_rate: number
          term_months: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          down_payment?: number
          id?: string
          name: string
          option_a_apr?: number
          option_a_label?: string
          option_a_rebate?: number
          option_b_apr?: number
          option_b_label?: string
          option_b_rebate?: number
          price?: number
          tax_before_rebate?: boolean
          tax_rate?: number
          term_months?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          down_payment?: number
          id?: string
          name?: string
          option_a_apr?: number
          option_a_label?: string
          option_a_rebate?: number
          option_b_apr?: number
          option_b_label?: string
          option_b_rebate?: number
          price?: number
          tax_before_rebate?: boolean
          tax_rate?: number
          term_months?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      beta_access_tokens: {
        Row: {
          claimed_at: string | null
          created_at: string
          email: string | null
          id: string
          is_active: boolean
          notes: string | null
          token: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          claimed_at?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          notes?: string | null
          token: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          claimed_at?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          notes?: string | null
          token?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      beta_applications: {
        Row: {
          applicant_role: string | null
          company: string | null
          competitor_details: string | null
          created_at: string
          email: string
          id: string
          issued_token_id: string | null
          name: string
          nda_agreed: boolean
          nda_agreed_at: string | null
          purchase_timeline: string | null
          referral_source: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
          use_case: string
          works_for_competitor: boolean
          works_for_dealership: boolean
        }
        Insert: {
          applicant_role?: string | null
          company?: string | null
          competitor_details?: string | null
          created_at?: string
          email: string
          id?: string
          issued_token_id?: string | null
          name: string
          nda_agreed?: boolean
          nda_agreed_at?: string | null
          purchase_timeline?: string | null
          referral_source?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          use_case: string
          works_for_competitor?: boolean
          works_for_dealership?: boolean
        }
        Update: {
          applicant_role?: string | null
          company?: string | null
          competitor_details?: string | null
          created_at?: string
          email?: string
          id?: string
          issued_token_id?: string | null
          name?: string
          nda_agreed?: boolean
          nda_agreed_at?: string | null
          purchase_timeline?: string | null
          referral_source?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          use_case?: string
          works_for_competitor?: boolean
          works_for_dealership?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "beta_applications_issued_token_id_fkey"
            columns: ["issued_token_id"]
            isOneToOne: false
            referencedRelation: "beta_access_tokens"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          category: string | null
          content: string
          created_at: string
          excerpt: string | null
          featured_image: string | null
          id: string
          published: boolean | null
          published_at: string | null
          slug: string
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          content: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          published?: boolean | null
          published_at?: string | null
          slug: string
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          content?: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          published?: boolean | null
          published_at?: string | null
          slug?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      budget_checklist_items: {
        Row: {
          created_at: string
          id: string
          is_completed: boolean
          item_key: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_completed?: boolean
          item_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_completed?: boolean
          item_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      budget_scenarios: {
        Row: {
          created_at: string
          down_payment: number | null
          id: string
          interest_rate: number | null
          loan_term_months: number | null
          max_monthly_payment: number | null
          max_vehicle_price: number | null
          monthly_income: number | null
          name: string
          notes: string | null
          updated_at: string
          user_id: string
          vehicle_profile_id: string | null
        }
        Insert: {
          created_at?: string
          down_payment?: number | null
          id?: string
          interest_rate?: number | null
          loan_term_months?: number | null
          max_monthly_payment?: number | null
          max_vehicle_price?: number | null
          monthly_income?: number | null
          name: string
          notes?: string | null
          updated_at?: string
          user_id: string
          vehicle_profile_id?: string | null
        }
        Update: {
          created_at?: string
          down_payment?: number | null
          id?: string
          interest_rate?: number | null
          loan_term_months?: number | null
          max_monthly_payment?: number | null
          max_vehicle_price?: number | null
          monthly_income?: number | null
          name?: string
          notes?: string | null
          updated_at?: string
          user_id?: string
          vehicle_profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budget_scenarios_vehicle_profile_id_fkey"
            columns: ["vehicle_profile_id"]
            isOneToOne: false
            referencedRelation: "vehicle_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          citations: string[] | null
          content: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        Insert: {
          citations?: string[] | null
          content: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          citations?: string[] | null
          content?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      comparable_listings: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          price: number | null
          title: string | null
          url: string
          vehicle_profile_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          price?: number | null
          title?: string | null
          url: string
          vehicle_profile_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          price?: number | null
          title?: string | null
          url?: string
          vehicle_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comparable_listings_vehicle_profile_id_fkey"
            columns: ["vehicle_profile_id"]
            isOneToOne: false
            referencedRelation: "vehicle_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_score_documents: {
        Row: {
          created_at: string
          file_name: string
          file_size: number | null
          file_type: string
          file_url: string
          id: string
          notes: string | null
          vehicle_profile_id: string
        }
        Insert: {
          created_at?: string
          file_name: string
          file_size?: number | null
          file_type: string
          file_url: string
          id?: string
          notes?: string | null
          vehicle_profile_id: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number | null
          file_type?: string
          file_url?: string
          id?: string
          notes?: string | null
          vehicle_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_score_documents_vehicle_profile_id_fkey"
            columns: ["vehicle_profile_id"]
            isOneToOne: false
            referencedRelation: "vehicle_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_score_entries: {
        Row: {
          bureau: string | null
          created_at: string
          id: string
          note: string | null
          recorded_at: string
          score: number
          updated_at: string
          user_id: string
        }
        Insert: {
          bureau?: string | null
          created_at?: string
          id?: string
          note?: string | null
          recorded_at?: string
          score: number
          updated_at?: string
          user_id: string
        }
        Update: {
          bureau?: string | null
          created_at?: string
          id?: string
          note?: string | null
          recorded_at?: string
          score?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      dealer_sentiment_cache: {
        Row: {
          autotrader_rating: number | null
          caredge_rating: number | null
          cars_com_rating: number | null
          created_at: string
          dealership_location: string | null
          dealership_name: string
          edmunds_rating: number | null
          google_rating: number | null
          id: string
          negative_reviews: Json | null
          overall_rating: number | null
          platform_ratings: Json
          positive_reviews: Json | null
          raw_response: string | null
          updated_at: string
          vehicle_profile_id: string
        }
        Insert: {
          autotrader_rating?: number | null
          caredge_rating?: number | null
          cars_com_rating?: number | null
          created_at?: string
          dealership_location?: string | null
          dealership_name: string
          edmunds_rating?: number | null
          google_rating?: number | null
          id?: string
          negative_reviews?: Json | null
          overall_rating?: number | null
          platform_ratings?: Json
          positive_reviews?: Json | null
          raw_response?: string | null
          updated_at?: string
          vehicle_profile_id: string
        }
        Update: {
          autotrader_rating?: number | null
          caredge_rating?: number | null
          cars_com_rating?: number | null
          created_at?: string
          dealership_location?: string | null
          dealership_name?: string
          edmunds_rating?: number | null
          google_rating?: number | null
          id?: string
          negative_reviews?: Json | null
          overall_rating?: number | null
          platform_ratings?: Json
          positive_reviews?: Json | null
          raw_response?: string | null
          updated_at?: string
          vehicle_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dealer_sentiment_cache_vehicle_profile_id_fkey"
            columns: ["vehicle_profile_id"]
            isOneToOne: false
            referencedRelation: "vehicle_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      dealerships: {
        Row: {
          address: string | null
          city: string | null
          created_at: string
          id: string
          name: string
          salesperson_email: string | null
          salesperson_name: string | null
          salesperson_phone: string | null
          state: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          city?: string | null
          created_at?: string
          id?: string
          name: string
          salesperson_email?: string | null
          salesperson_name?: string | null
          salesperson_phone?: string | null
          state?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          city?: string | null
          created_at?: string
          id?: string
          name?: string
          salesperson_email?: string | null
          salesperson_name?: string | null
          salesperson_phone?: string | null
          state?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      deals: {
        Row: {
          acquisition_type: string
          budget_scenario_id: string | null
          calculated_monthly_payment: number | null
          calculated_total_cost: number | null
          created_at: string
          finance_amount: number | null
          finance_apr: number | null
          finance_down_payment: number | null
          finance_term_months: number | null
          id: string
          lease_acquisition_fee: number | null
          lease_annual_miles: number | null
          lease_cap_cost_reduction: number | null
          lease_capitalized_cost: number | null
          lease_due_at_signing: number | null
          lease_money_factor: number | null
          lease_residual_value: number | null
          lease_term_months: number | null
          lease_upfront_miles: number | null
          lease_upfront_miles_cost: number | null
          loan_preapproval: boolean | null
          loan_source: string | null
          manual_otd_price: number | null
          name: string
          otd_scenario_id: string | null
          status: string
          trade_in_value: number | null
          trade_in_vehicle: string | null
          updated_at: string
          use_manual_otd: boolean
          vehicle_profile_id: string
          vehicle_type: string | null
        }
        Insert: {
          acquisition_type?: string
          budget_scenario_id?: string | null
          calculated_monthly_payment?: number | null
          calculated_total_cost?: number | null
          created_at?: string
          finance_amount?: number | null
          finance_apr?: number | null
          finance_down_payment?: number | null
          finance_term_months?: number | null
          id?: string
          lease_acquisition_fee?: number | null
          lease_annual_miles?: number | null
          lease_cap_cost_reduction?: number | null
          lease_capitalized_cost?: number | null
          lease_due_at_signing?: number | null
          lease_money_factor?: number | null
          lease_residual_value?: number | null
          lease_term_months?: number | null
          lease_upfront_miles?: number | null
          lease_upfront_miles_cost?: number | null
          loan_preapproval?: boolean | null
          loan_source?: string | null
          manual_otd_price?: number | null
          name?: string
          otd_scenario_id?: string | null
          status?: string
          trade_in_value?: number | null
          trade_in_vehicle?: string | null
          updated_at?: string
          use_manual_otd?: boolean
          vehicle_profile_id: string
          vehicle_type?: string | null
        }
        Update: {
          acquisition_type?: string
          budget_scenario_id?: string | null
          calculated_monthly_payment?: number | null
          calculated_total_cost?: number | null
          created_at?: string
          finance_amount?: number | null
          finance_apr?: number | null
          finance_down_payment?: number | null
          finance_term_months?: number | null
          id?: string
          lease_acquisition_fee?: number | null
          lease_annual_miles?: number | null
          lease_cap_cost_reduction?: number | null
          lease_capitalized_cost?: number | null
          lease_due_at_signing?: number | null
          lease_money_factor?: number | null
          lease_residual_value?: number | null
          lease_term_months?: number | null
          lease_upfront_miles?: number | null
          lease_upfront_miles_cost?: number | null
          loan_preapproval?: boolean | null
          loan_source?: string | null
          manual_otd_price?: number | null
          name?: string
          otd_scenario_id?: string | null
          status?: string
          trade_in_value?: number | null
          trade_in_vehicle?: string | null
          updated_at?: string
          use_manual_otd?: boolean
          vehicle_profile_id?: string
          vehicle_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "deals_budget_scenario_id_fkey"
            columns: ["budget_scenario_id"]
            isOneToOne: false
            referencedRelation: "budget_scenarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_otd_scenario_id_fkey"
            columns: ["otd_scenario_id"]
            isOneToOne: false
            referencedRelation: "otd_scenarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_vehicle_profile_id_fkey"
            columns: ["vehicle_profile_id"]
            isOneToOne: false
            referencedRelation: "vehicle_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      disclaimer_analyses: {
        Row: {
          analysis_result: string
          citations: string[] | null
          created_at: string
          disclaimer_text: string
          id: string
          rating: string | null
          user_id: string
          vehicle_profile_id: string
        }
        Insert: {
          analysis_result: string
          citations?: string[] | null
          created_at?: string
          disclaimer_text: string
          id?: string
          rating?: string | null
          user_id: string
          vehicle_profile_id: string
        }
        Update: {
          analysis_result?: string
          citations?: string[] | null
          created_at?: string
          disclaimer_text?: string
          id?: string
          rating?: string | null
          user_id?: string
          vehicle_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "disclaimer_analyses_vehicle_profile_id_fkey"
            columns: ["vehicle_profile_id"]
            isOneToOne: false
            referencedRelation: "vehicle_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      foundation_videos: {
        Row: {
          category: string
          created_at: string
          id: string
          sort_order: number
          tiktok_url: string
          title: string
          transcript: string | null
          updated_at: string
        }
        Insert: {
          category: string
          created_at?: string
          id?: string
          sort_order?: number
          tiktok_url: string
          title: string
          transcript?: string | null
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          sort_order?: number
          tiktok_url?: string
          title?: string
          transcript?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      glossary_terms: {
        Row: {
          category: string | null
          created_at: string
          definition: string
          id: string
          related_topics: string[] | null
          term: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          definition: string
          id?: string
          related_topics?: string[] | null
          term: string
        }
        Update: {
          category?: string | null
          created_at?: string
          definition?: string
          id?: string
          related_topics?: string[] | null
          term?: string
        }
        Relationships: []
      }
      otd_dealer_addons: {
        Row: {
          amount: number | null
          created_at: string
          id: string
          name: string
          otd_scenario_id: string
        }
        Insert: {
          amount?: number | null
          created_at?: string
          id?: string
          name?: string
          otd_scenario_id: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          id?: string
          name?: string
          otd_scenario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "otd_dealer_addons_otd_scenario_id_fkey"
            columns: ["otd_scenario_id"]
            isOneToOne: false
            referencedRelation: "otd_scenarios"
            referencedColumns: ["id"]
          },
        ]
      }
      otd_dealer_discounts: {
        Row: {
          amount: number | null
          created_at: string
          id: string
          name: string
          otd_scenario_id: string
        }
        Insert: {
          amount?: number | null
          created_at?: string
          id?: string
          name?: string
          otd_scenario_id: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          id?: string
          name?: string
          otd_scenario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "otd_dealer_discounts_otd_scenario_id_fkey"
            columns: ["otd_scenario_id"]
            isOneToOne: false
            referencedRelation: "otd_scenarios"
            referencedColumns: ["id"]
          },
        ]
      }
      otd_other_fees: {
        Row: {
          amount: number | null
          created_at: string
          id: string
          name: string
          otd_scenario_id: string
        }
        Insert: {
          amount?: number | null
          created_at?: string
          id?: string
          name?: string
          otd_scenario_id: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          id?: string
          name?: string
          otd_scenario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "otd_other_fees_otd_scenario_id_fkey"
            columns: ["otd_scenario_id"]
            isOneToOne: false
            referencedRelation: "otd_scenarios"
            referencedColumns: ["id"]
          },
        ]
      }
      otd_quotes: {
        Row: {
          created_at: string
          file_name: string
          file_size: number | null
          file_type: string
          file_url: string
          id: string
          upload_name: string
          vehicle_profile_id: string
        }
        Insert: {
          created_at?: string
          file_name: string
          file_size?: number | null
          file_type: string
          file_url: string
          id?: string
          upload_name: string
          vehicle_profile_id: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number | null
          file_type?: string
          file_url?: string
          id?: string
          upload_name?: string
          vehicle_profile_id?: string
        }
        Relationships: []
      }
      otd_rebates: {
        Row: {
          amount: number | null
          created_at: string
          id: string
          name: string
          otd_scenario_id: string
        }
        Insert: {
          amount?: number | null
          created_at?: string
          id?: string
          name?: string
          otd_scenario_id: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          id?: string
          name?: string
          otd_scenario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "otd_rebates_otd_scenario_id_fkey"
            columns: ["otd_scenario_id"]
            isOneToOne: false
            referencedRelation: "otd_scenarios"
            referencedColumns: ["id"]
          },
        ]
      }
      otd_scenarios: {
        Row: {
          created_at: string
          dealership_city: string | null
          dealership_name: string | null
          dealership_state: string | null
          deleted_at: string | null
          documentation_fee: number | null
          id: string
          is_counter_offer: boolean | null
          msrp: number | null
          name: string
          non_taxable_fees: number | null
          registration_fee: number | null
          sales_tax_rate: number | null
          selling_price: number | null
          status: string
          title_fee: number | null
          title_registration: number | null
          trade_in_credit: number | null
          updated_at: string
          vehicle_profile_id: string
        }
        Insert: {
          created_at?: string
          dealership_city?: string | null
          dealership_name?: string | null
          dealership_state?: string | null
          deleted_at?: string | null
          documentation_fee?: number | null
          id?: string
          is_counter_offer?: boolean | null
          msrp?: number | null
          name?: string
          non_taxable_fees?: number | null
          registration_fee?: number | null
          sales_tax_rate?: number | null
          selling_price?: number | null
          status?: string
          title_fee?: number | null
          title_registration?: number | null
          trade_in_credit?: number | null
          updated_at?: string
          vehicle_profile_id: string
        }
        Update: {
          created_at?: string
          dealership_city?: string | null
          dealership_name?: string | null
          dealership_state?: string | null
          deleted_at?: string | null
          documentation_fee?: number | null
          id?: string
          is_counter_offer?: boolean | null
          msrp?: number | null
          name?: string
          non_taxable_fees?: number | null
          registration_fee?: number | null
          sales_tax_rate?: number | null
          selling_price?: number | null
          status?: string
          title_fee?: number | null
          title_registration?: number | null
          trade_in_credit?: number | null
          updated_at?: string
          vehicle_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "otd_scenarios_vehicle_profile_id_fkey"
            columns: ["vehicle_profile_id"]
            isOneToOne: false
            referencedRelation: "vehicle_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      preapproval_documents: {
        Row: {
          created_at: string
          file_name: string
          file_size: number | null
          file_type: string
          file_url: string
          id: string
          notes: string | null
          vehicle_profile_id: string
        }
        Insert: {
          created_at?: string
          file_name: string
          file_size?: number | null
          file_type: string
          file_url: string
          id?: string
          notes?: string | null
          vehicle_profile_id: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number | null
          file_type?: string
          file_url?: string
          id?: string
          notes?: string | null
          vehicle_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "preapproval_documents_vehicle_profile_id_fkey"
            columns: ["vehicle_profile_id"]
            isOneToOne: false
            referencedRelation: "vehicle_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          credit_bureau: string | null
          credit_score: number | null
          full_name: string | null
          id: string
          read_topics: string[]
          tools_used: string[]
          tts_speed: number
          tts_voice: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          credit_bureau?: string | null
          credit_score?: number | null
          full_name?: string | null
          id?: string
          read_topics?: string[]
          tools_used?: string[]
          tts_speed?: number
          tts_voice?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          credit_bureau?: string | null
          credit_score?: number | null
          full_name?: string | null
          id?: string
          read_topics?: string[]
          tools_used?: string[]
          tts_speed?: number
          tts_voice?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      purchases: {
        Row: {
          amount_paid: number
          created_at: string
          currency: string
          id: string
          product_name: string
          status: string
          stripe_payment_intent_id: string | null
          stripe_session_id: string
          user_id: string
        }
        Insert: {
          amount_paid: number
          created_at?: string
          currency?: string
          id?: string
          product_name?: string
          status?: string
          stripe_payment_intent_id?: string | null
          stripe_session_id: string
          user_id: string
        }
        Update: {
          amount_paid?: number
          created_at?: string
          currency?: string
          id?: string
          product_name?: string
          status?: string
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string
          user_id?: string
        }
        Relationships: []
      }
      showcase_screenshots: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          image_url: string
          is_active: boolean
          sort_order: number
          title: string
          updated_at: string
        }
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          image_url: string
          is_active?: boolean
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          image_url?: string
          is_active?: boolean
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value?: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vehicle_incentive_searches: {
        Row: {
          citations: Json | null
          created_at: string
          fetched_at: string
          id: string
          query_label: string | null
          results: Json
          updated_at: string
          user_id: string
          vehicle_profile_id: string
        }
        Insert: {
          citations?: Json | null
          created_at?: string
          fetched_at?: string
          id?: string
          query_label?: string | null
          results: Json
          updated_at?: string
          user_id: string
          vehicle_profile_id: string
        }
        Update: {
          citations?: Json | null
          created_at?: string
          fetched_at?: string
          id?: string
          query_label?: string | null
          results?: Json
          updated_at?: string
          user_id?: string
          vehicle_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_incentive_searches_vehicle_profile_id_fkey"
            columns: ["vehicle_profile_id"]
            isOneToOne: true
            referencedRelation: "vehicle_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_incentive_snapshots: {
        Row: {
          citations: Json
          created_at: string
          id: string
          query_label: string | null
          results: Json
          saved_at: string
          user_id: string
          vehicle_profile_id: string
        }
        Insert: {
          citations?: Json
          created_at?: string
          id?: string
          query_label?: string | null
          results: Json
          saved_at?: string
          user_id: string
          vehicle_profile_id: string
        }
        Update: {
          citations?: Json
          created_at?: string
          id?: string
          query_label?: string | null
          results?: Json
          saved_at?: string
          user_id?: string
          vehicle_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_incentive_snapshots_vehicle_profile_id_fkey"
            columns: ["vehicle_profile_id"]
            isOneToOne: false
            referencedRelation: "vehicle_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_profiles: {
        Row: {
          acquisition_type: string | null
          condition: string | null
          created_at: string
          credit_bureau: string | null
          credit_score: number | null
          current_progress: number | null
          dealer_listing_url: string | null
          dealership_address: string | null
          dealership_city: string | null
          dealership_id: string | null
          dealership_name: string | null
          dealership_state: string | null
          drivetrain: string | null
          engine: string | null
          exterior_color: string | null
          fuel_efficiency: string | null
          id: string
          image_url: string | null
          interior_color: string | null
          listing_url: string | null
          make: string | null
          model: string | null
          model_year: number | null
          name: string
          needs: string | null
          notes: string | null
          review_links: string[] | null
          salesperson_email: string | null
          salesperson_name: string | null
          salesperson_phone: string | null
          stock_number: string | null
          test_drive_notes: string | null
          trade_in_payoff: number | null
          trade_in_valuation_notes: string | null
          trade_in_value: number | null
          trade_in_vehicle: string | null
          transmission: string | null
          trim: string | null
          updated_at: string
          user_id: string
          valuation_links: string[] | null
          vin: string | null
          vin_tracking_enabled: boolean
          wants: string | null
        }
        Insert: {
          acquisition_type?: string | null
          condition?: string | null
          created_at?: string
          credit_bureau?: string | null
          credit_score?: number | null
          current_progress?: number | null
          dealer_listing_url?: string | null
          dealership_address?: string | null
          dealership_city?: string | null
          dealership_id?: string | null
          dealership_name?: string | null
          dealership_state?: string | null
          drivetrain?: string | null
          engine?: string | null
          exterior_color?: string | null
          fuel_efficiency?: string | null
          id?: string
          image_url?: string | null
          interior_color?: string | null
          listing_url?: string | null
          make?: string | null
          model?: string | null
          model_year?: number | null
          name: string
          needs?: string | null
          notes?: string | null
          review_links?: string[] | null
          salesperson_email?: string | null
          salesperson_name?: string | null
          salesperson_phone?: string | null
          stock_number?: string | null
          test_drive_notes?: string | null
          trade_in_payoff?: number | null
          trade_in_valuation_notes?: string | null
          trade_in_value?: number | null
          trade_in_vehicle?: string | null
          transmission?: string | null
          trim?: string | null
          updated_at?: string
          user_id: string
          valuation_links?: string[] | null
          vin?: string | null
          vin_tracking_enabled?: boolean
          wants?: string | null
        }
        Update: {
          acquisition_type?: string | null
          condition?: string | null
          created_at?: string
          credit_bureau?: string | null
          credit_score?: number | null
          current_progress?: number | null
          dealer_listing_url?: string | null
          dealership_address?: string | null
          dealership_city?: string | null
          dealership_id?: string | null
          dealership_name?: string | null
          dealership_state?: string | null
          drivetrain?: string | null
          engine?: string | null
          exterior_color?: string | null
          fuel_efficiency?: string | null
          id?: string
          image_url?: string | null
          interior_color?: string | null
          listing_url?: string | null
          make?: string | null
          model?: string | null
          model_year?: number | null
          name?: string
          needs?: string | null
          notes?: string | null
          review_links?: string[] | null
          salesperson_email?: string | null
          salesperson_name?: string | null
          salesperson_phone?: string | null
          stock_number?: string | null
          test_drive_notes?: string | null
          trade_in_payoff?: number | null
          trade_in_valuation_notes?: string | null
          trade_in_value?: number | null
          trade_in_vehicle?: string | null
          transmission?: string | null
          trim?: string | null
          updated_at?: string
          user_id?: string
          valuation_links?: string[] | null
          vin?: string | null
          vin_tracking_enabled?: boolean
          wants?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_profiles_dealership_id_fkey"
            columns: ["dealership_id"]
            isOneToOne: false
            referencedRelation: "dealerships"
            referencedColumns: ["id"]
          },
        ]
      }
      vin_price_captures: {
        Row: {
          captured_at: string
          created_at: string
          disclaimer_text: string | null
          discounts_total: number | null
          id: string
          is_listed: boolean
          listing_url: string | null
          msrp: number | null
          price_breakdown: Json | null
          rebates_total: number | null
          selling_price: number | null
          vehicle_profile_id: string
          vin: string
        }
        Insert: {
          captured_at?: string
          created_at?: string
          disclaimer_text?: string | null
          discounts_total?: number | null
          id?: string
          is_listed?: boolean
          listing_url?: string | null
          msrp?: number | null
          price_breakdown?: Json | null
          rebates_total?: number | null
          selling_price?: number | null
          vehicle_profile_id: string
          vin: string
        }
        Update: {
          captured_at?: string
          created_at?: string
          disclaimer_text?: string | null
          discounts_total?: number | null
          id?: string
          is_listed?: boolean
          listing_url?: string | null
          msrp?: number | null
          price_breakdown?: Json | null
          rebates_total?: number | null
          selling_price?: number | null
          vehicle_profile_id?: string
          vin?: string
        }
        Relationships: [
          {
            foreignKeyName: "vin_price_captures_vehicle_profile_id_fkey"
            columns: ["vehicle_profile_id"]
            isOneToOne: false
            referencedRelation: "vehicle_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_analytics_content_gaps: {
        Args: {
          _days?: number
          _known_terms?: string[]
          _limit?: number
          _max_words?: number
          _min_occurrences?: number
          _min_words?: number
        }
        Returns: {
          distinct_users: number
          occurrences: number
          phrase: string
        }[]
      }
      admin_analytics_credit_by_vehicle: {
        Args: { _days?: number; _limit?: number; _min_sample?: number }
        Returns: {
          avg_credit_score: number
          make: string
          max_credit_score: number
          min_credit_score: number
          model: string
          user_count: number
        }[]
      }
      admin_analytics_deal_metrics: {
        Args: { _days?: number; _limit?: number; _min_sample?: number }
        Returns: {
          acquisition_type: string
          avg_finance_apr: number
          avg_finance_down_payment: number
          avg_finance_term_months: number
          avg_lease_due_at_signing: number
          avg_lease_term_months: number
          avg_monthly_payment: number
          avg_total_cost: number
          deal_count: number
          distinct_users: number
        }[]
      }
      admin_analytics_dealership_reputation: {
        Args: { _days?: number; _limit?: number; _min_sample?: number }
        Returns: {
          avg_autotrader: number
          avg_caredge: number
          avg_cars_com: number
          avg_edmunds: number
          avg_google: number
          avg_overall: number
          dealership_name: string
          distinct_users: number
          last_seen: string
          location: string
          lookup_count: number
        }[]
      }
      admin_analytics_incentive_trends: {
        Args: { _days?: number; _limit?: number; _min_sample?: number }
        Returns: {
          avg_cash_offers: number
          avg_finance_offers: number
          avg_lease_offers: number
          avg_total_offers: number
          distinct_users: number
          last_snapshot: string
          make: string
          model: string
          snapshot_count: number
        }[]
      }
      admin_analytics_otd_by_vehicle: {
        Args: { _days?: number; _limit?: number; _min_sample?: number }
        Returns: {
          avg_doc_fee: number
          avg_otd_price: number
          avg_selling_price: number
          avg_tax_rate: number
          avg_trade_in: number
          distinct_users: number
          make: string
          model: string
          scenario_count: number
        }[]
      }
      admin_analytics_top_phrases: {
        Args: {
          _days?: number
          _limit?: number
          _max_words?: number
          _min_words?: number
        }
        Returns: {
          distinct_users: number
          occurrences: number
          phrase: string
        }[]
      }
      admin_analytics_top_vehicles: {
        Args: {
          _acquisition?: string
          _condition?: string
          _days?: number
          _limit?: number
        }
        Returns: {
          distinct_users: number
          make: string
          model: string
          model_year: number
          profile_count: number
          trim_name: string
        }[]
      }
      approve_beta_application: {
        Args: { _application_id: string; _notes?: string }
        Returns: {
          application_id: string
          token: string
        }[]
      }
      claim_beta_token: {
        Args: { _email: string; _token: string; _user_id: string }
        Returns: boolean
      }
      has_beta_access: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      purge_old_deleted_otd_scenarios: { Args: never; Returns: undefined }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
