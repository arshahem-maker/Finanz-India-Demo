export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      ai_usage: {
        Row: {
          count: number;
          day: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          count?: number;
          day: string;
          user_id: string;
        };
        Update: {
          count?: number;
          day?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      consents: {
        Row: {
          created_at: string;
          fields: string[];
          granted: boolean;
          id: string;
          notice_version: string;
          partner_id: string | null;
          purpose: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          fields?: string[];
          granted: boolean;
          id?: string;
          notice_version: string;
          partner_id?: string | null;
          purpose: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          fields?: string[];
          granted?: boolean;
          id?: string;
          notice_version?: string;
          partner_id?: string | null;
          purpose?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "consents_partner_id_fkey";
            columns: ["partner_id"];
            isOneToOne: false;
            referencedRelation: "partners";
            referencedColumns: ["id"];
          },
        ];
      };
      events: {
        Row: {
          created_at: string;
          id: number;
          name: string;
          props: NonNullable<Json>;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: never;
          name: string;
          props?: NonNullable<Json>;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          id?: never;
          name?: string;
          props?: NonNullable<Json>;
          user_id?: string | null;
        };
        Relationships: [];
      };
      lead_events: {
        Row: {
          created_at: string;
          from_status: string | null;
          id: number;
          lead_id: string;
          meta: NonNullable<Json>;
          source: string;
          to_status: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          from_status?: string | null;
          id?: never;
          lead_id: string;
          meta?: NonNullable<Json>;
          source: string;
          to_status: string;
        };
        Update: {
          created_at?: string;
          from_status?: string | null;
          id?: never;
          lead_id?: string;
          meta?: NonNullable<Json>;
          source?: string;
          to_status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lead_events_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
        ];
      };
      leads: {
        Row: {
          consent_id: string | null;
          created_at: string;
          id: string;
          offer_id: string;
          partner_id: string;
          qualification: NonNullable<Json>;
          ref_code: string;
          shared_fields: string[];
          status: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          consent_id?: string | null;
          created_at?: string;
          id?: string;
          offer_id: string;
          partner_id: string;
          qualification?: NonNullable<Json>;
          ref_code: string;
          shared_fields?: string[];
          status: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          consent_id?: string | null;
          created_at?: string;
          id?: string;
          offer_id?: string;
          partner_id?: string;
          qualification?: NonNullable<Json>;
          ref_code?: string;
          shared_fields?: string[];
          status?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "leads_consent_id_fkey";
            columns: ["consent_id"];
            isOneToOne: false;
            referencedRelation: "consents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_offer_id_fkey";
            columns: ["offer_id"];
            isOneToOne: false;
            referencedRelation: "offers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_partner_id_fkey";
            columns: ["partner_id"];
            isOneToOne: false;
            referencedRelation: "partners";
            referencedColumns: ["id"];
          },
        ];
      };
      lesson_progress: {
        Row: {
          attempts: number;
          best_score: number | null;
          completed_at: string | null;
          kiwis_earned: number;
          lesson_id: string;
          started_at: string;
          status: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          attempts?: number;
          best_score?: number | null;
          completed_at?: string | null;
          kiwis_earned?: number;
          lesson_id: string;
          started_at?: string;
          status: string;
          user_id: string;
        };
        Update: {
          attempts?: number;
          best_score?: number | null;
          completed_at?: string | null;
          kiwis_earned?: number;
          lesson_id?: string;
          started_at?: string;
          status?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      nudges: {
        Row: {
          channel: string;
          created_at: string;
          id: string;
          kind: string;
          scheduled_for: string | null;
          status: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          channel: string;
          created_at?: string;
          id?: string;
          kind: string;
          scheduled_for?: string | null;
          status?: string;
          user_id: string;
        };
        Update: {
          channel?: string;
          created_at?: string;
          id?: string;
          kind?: string;
          scheduled_for?: string | null;
          status?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      offers: {
        Row: {
          active: boolean;
          id: string;
          partner_id: string;
          path_id: string;
          product: string;
          sort: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          id: string;
          partner_id: string;
          path_id: string;
          product: string;
          sort?: number;
        };
        Update: {
          active?: boolean;
          id?: string;
          partner_id?: string;
          path_id?: string;
          product?: string;
          sort?: number;
        };
        Relationships: [
          {
            foreignKeyName: "offers_partner_id_fkey";
            columns: ["partner_id"];
            isOneToOne: false;
            referencedRelation: "partners";
            referencedColumns: ["id"];
          },
        ];
      };
      partners: {
        Row: {
          active: boolean;
          brand_color: string;
          category: string;
          cpa_inr: number;
          id: string;
          is_fictional: boolean;
          legal_name: string;
          name: string;
          payout_event: string;
          reg_label: string;
          reg_number: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          brand_color: string;
          category: string;
          cpa_inr: number;
          id: string;
          is_fictional?: boolean;
          legal_name: string;
          name: string;
          payout_event: string;
          reg_label: string;
          reg_number: string;
        };
        Update: {
          active?: boolean;
          brand_color?: string;
          category?: string;
          cpa_inr?: number;
          id?: string;
          is_fictional?: boolean;
          legal_name?: string;
          name?: string;
          payout_event?: string;
          reg_label?: string;
          reg_number?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string | null;
          goal: string | null;
          id: string;
          income_band: string | null;
          is_adult: boolean;
          onboarded_at: string | null;
          payday: number | null;
          stage: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          display_name?: string | null;
          goal?: string | null;
          id: string;
          income_band?: string | null;
          is_adult?: boolean;
          onboarded_at?: string | null;
          payday?: number | null;
          stage?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          display_name?: string | null;
          goal?: string | null;
          id?: string;
          income_band?: string | null;
          is_adult?: boolean;
          onboarded_at?: string | null;
          payday?: number | null;
          stage?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      quiz_answers: {
        Row: {
          choice_id: string;
          created_at: string;
          id: number;
          is_correct: boolean | null;
          lesson_id: string;
          question_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          choice_id: string;
          created_at?: string;
          id?: never;
          is_correct?: boolean | null;
          lesson_id: string;
          question_id: string;
          user_id: string;
        };
        Update: {
          choice_id?: string;
          created_at?: string;
          id?: never;
          is_correct?: boolean | null;
          lesson_id?: string;
          question_id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      path_reward_claims: {
        Row: {
          user_id: string;
          path_id: string;
          lesson_id: string | null;
          kiwis: number;
          source: string;
          claimed_at: string;
        };
        Insert: {
          user_id: string;
          path_id: string;
          lesson_id?: string | null;
          kiwis: number;
          source?: string;
          claimed_at?: string;
        };
        Update: {
          user_id?: string;
          path_id?: string;
          lesson_id?: string | null;
          kiwis?: number;
          source?: string;
          claimed_at?: string;
        };
        Relationships: [];
      };
      shop_purchases: {
        Row: {
          bought_at: string;
          item_id: string;
          kiwis_spent: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          bought_at?: string;
          item_id: string;
          kiwis_spent: number;
          user_id: string;
        };
        Update: {
          bought_at?: string;
          item_id?: string;
          kiwis_spent?: number;
          user_id?: string;
        };
        Relationships: [];
      };
      user_stats: {
        Row: {
          badges: string[];
          hearts: number;
          hearts_refill_at: string | null;
          kiwis: number;
          last_active_on: string | null;
          streak_best: number;
          streak_count: number;
          streak_freezes: number;
          updated_at: string;
          user_id: string;
          xp: number;
        };
        ComputedFields: never;
        Insert: {
          badges?: string[];
          hearts?: number;
          hearts_refill_at?: string | null;
          kiwis?: number;
          last_active_on?: string | null;
          streak_best?: number;
          streak_count?: number;
          streak_freezes?: number;
          updated_at?: string;
          user_id: string;
          xp?: number;
        };
        Update: {
          badges?: string[];
          hearts?: number;
          hearts_refill_at?: string | null;
          kiwis?: number;
          last_active_on?: string | null;
          streak_best?: number;
          streak_count?: number;
          streak_freezes?: number;
          updated_at?: string;
          user_id?: string;
          xp?: number;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      complete_onboarding_atomic: {
        Args: { p_user: string; p_action: string; p_answers: Json };
        Returns: Json;
      };
      record_exercise_atomic: {
        Args: { p_user: string; p_operation: string; p_exercise: string };
        Returns: boolean;
      };
      complete_practice_atomic: {
        Args: { p_user: string; p_operation: string; p_correct: number; p_answers: Json };
        Returns: Json;
      };
      engine_safe_learning: { Args: Record<PropertyKey, never>; Returns: Json };
      complete_lesson_atomic: {
        Args: {
          p_user: string;
          p_operation: string;
          p_lesson: string;
          p_path: string;
          p_path_lessons: string[];
          p_score: number | null;
          p_correct: number;
          p_total: number;
          p_wrong: number;
          p_answers: Json;
          p_checklists: Json;
          p_polls: Json;
        };
        Returns: Json;
      };
      buy_shop_item_atomic: {
        Args: { p_user: string; p_item: string; p_price: number };
        Returns: Json;
      };
      engine_daily: { Args: { p_days?: number }; Returns: Json };
      cleanup_stale_anonymous_users: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      engine_overview: { Args: { p_days?: number }; Returns: Json };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
