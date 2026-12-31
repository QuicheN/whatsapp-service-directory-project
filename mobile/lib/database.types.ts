export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      communities: {
        Row: {
          created_at: string;
          id: string;
          invite_code_hash: string;
          name: string;
          reviewer_code_hash: string | null;
          timezone: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          invite_code_hash: string;
          name: string;
          reviewer_code_hash?: string | null;
          timezone: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          invite_code_hash?: string;
          name?: string;
          reviewer_code_hash?: string | null;
          timezone?: string;
        };
        Relationships: [];
      };
      contractor_aliases: {
        Row: {
          alias: string;
          contractor_id: string;
        };
        ComputedFields: never;
        Insert: {
          alias: string;
          contractor_id: string;
        };
        Update: {
          alias?: string;
          contractor_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'contractor_aliases_contractor_id_fkey';
            columns: ['contractor_id'];
            isOneToOne: false;
            referencedRelation: 'contractors';
            referencedColumns: ['id'];
          },
        ];
      };
      contractor_other_trades: {
        Row: {
          contractor_id: string;
          trade: Database['public']['Enums']['trade'];
        };
        ComputedFields: never;
        Insert: {
          contractor_id: string;
          trade: Database['public']['Enums']['trade'];
        };
        Update: {
          contractor_id?: string;
          trade?: Database['public']['Enums']['trade'];
        };
        Relationships: [
          {
            foreignKeyName: 'contractor_other_trades_contractor_id_fkey';
            columns: ['contractor_id'];
            isOneToOne: false;
            referencedRelation: 'contractors';
            referencedColumns: ['id'];
          },
        ];
      };
      contractor_phones: {
        Row: {
          community_id: string;
          contractor_id: string;
          phone_e164: string;
        };
        ComputedFields: never;
        Insert: {
          community_id: string;
          contractor_id: string;
          phone_e164: string;
        };
        Update: {
          community_id?: string;
          contractor_id?: string;
          phone_e164?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'contractor_phones_contractor_id_community_id_fkey';
            columns: ['contractor_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'contractors';
            referencedColumns: ['id', 'community_id'];
          },
        ];
      };
      contractor_replies: {
        Row: {
          body: string;
          created_at: string;
          mention_id: string;
        };
        ComputedFields: never;
        Insert: {
          body: string;
          created_at?: string;
          mention_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          mention_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'contractor_replies_mention_id_fkey';
            columns: ['mention_id'];
            isOneToOne: true;
            referencedRelation: 'evidence';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'contractor_replies_mention_id_fkey';
            columns: ['mention_id'];
            isOneToOne: true;
            referencedRelation: 'mentions';
            referencedColumns: ['id'];
          },
        ];
      };
      contractors: {
        Row: {
          community_id: string;
          created_at: string;
          id: string;
          license_status: Database['public']['Enums']['license_status'];
          name: string;
          status: Database['public']['Enums']['contractor_status'];
          trade: Database['public']['Enums']['trade'];
          verified: boolean;
        };
        ComputedFields: never;
        Insert: {
          community_id: string;
          created_at?: string;
          id?: string;
          license_status?: Database['public']['Enums']['license_status'];
          name: string;
          status?: Database['public']['Enums']['contractor_status'];
          trade: Database['public']['Enums']['trade'];
          verified?: boolean;
        };
        Update: {
          community_id?: string;
          created_at?: string;
          id?: string;
          license_status?: Database['public']['Enums']['license_status'];
          name?: string;
          status?: Database['public']['Enums']['contractor_status'];
          trade?: Database['public']['Enums']['trade'];
          verified?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: 'contractors_community_id_fkey';
            columns: ['community_id'];
            isOneToOne: false;
            referencedRelation: 'communities';
            referencedColumns: ['id'];
          },
        ];
      };
      hidden_neighbors: {
        Row: {
          community_id: string;
          created_at: string;
          hidden_person_id: string | null;
          hidden_user_id: string | null;
          id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          community_id: string;
          created_at?: string;
          hidden_person_id?: string | null;
          hidden_user_id?: string | null;
          id?: string;
          user_id: string;
        };
        Update: {
          community_id?: string;
          created_at?: string;
          hidden_person_id?: string | null;
          hidden_user_id?: string | null;
          id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'hidden_neighbors_hidden_person_id_community_id_fkey';
            columns: ['hidden_person_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'people';
            referencedColumns: ['id', 'community_id'];
          },
          {
            foreignKeyName: 'hidden_neighbors_hidden_user_id_community_id_fkey';
            columns: ['hidden_user_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'members';
            referencedColumns: ['user_id', 'community_id'];
          },
          {
            foreignKeyName: 'hidden_neighbors_user_id_community_id_fkey';
            columns: ['user_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'members';
            referencedColumns: ['user_id', 'community_id'];
          },
        ];
      };
      members: {
        Row: {
          community_id: string;
          joined_at: string;
          role: Database['public']['Enums']['member_role'];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          community_id: string;
          joined_at?: string;
          role?: Database['public']['Enums']['member_role'];
          user_id: string;
        };
        Update: {
          community_id?: string;
          joined_at?: string;
          role?: Database['public']['Enums']['member_role'];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'members_community_id_fkey';
            columns: ['community_id'];
            isOneToOne: false;
            referencedRelation: 'communities';
            referencedColumns: ['id'];
          },
        ];
      };
      mention_sources: {
        Row: {
          community_id: string;
          mention_id: string;
          message_hash: string;
        };
        ComputedFields: never;
        Insert: {
          community_id: string;
          mention_id: string;
          message_hash: string;
        };
        Update: {
          community_id?: string;
          mention_id?: string;
          message_hash?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'mention_sources_community_id_message_hash_fkey';
            columns: ['community_id', 'message_hash'];
            isOneToOne: false;
            referencedRelation: 'seen_messages';
            referencedColumns: ['community_id', 'message_hash'];
          },
          {
            foreignKeyName: 'mention_sources_mention_id_community_id_fkey';
            columns: ['mention_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'mentions';
            referencedColumns: ['id', 'community_id'];
          },
        ];
      };
      mentions: {
        Row: {
          community_id: string;
          concern_tags: string[];
          contractor_id: string | null;
          created_at: string;
          firsthand: boolean;
          id: string;
          occurred_at: string;
          person_id: string | null;
          praise_tags: string[];
          rating: Database['public']['Enums']['rating'];
          service: string | null;
          source: Database['public']['Enums']['mention_source'];
          status: Database['public']['Enums']['mention_status'];
          summary: string | null;
          type: Database['public']['Enums']['mention_type'];
          upload_id: string | null;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          community_id: string;
          concern_tags?: string[];
          contractor_id?: string | null;
          created_at?: string;
          firsthand: boolean;
          id?: string;
          occurred_at: string;
          person_id?: string | null;
          praise_tags?: string[];
          rating: Database['public']['Enums']['rating'];
          service?: string | null;
          source: Database['public']['Enums']['mention_source'];
          status?: Database['public']['Enums']['mention_status'];
          summary?: string | null;
          type: Database['public']['Enums']['mention_type'];
          upload_id?: string | null;
          user_id?: string | null;
        };
        Update: {
          community_id?: string;
          concern_tags?: string[];
          contractor_id?: string | null;
          created_at?: string;
          firsthand?: boolean;
          id?: string;
          occurred_at?: string;
          person_id?: string | null;
          praise_tags?: string[];
          rating?: Database['public']['Enums']['rating'];
          service?: string | null;
          source?: Database['public']['Enums']['mention_source'];
          status?: Database['public']['Enums']['mention_status'];
          summary?: string | null;
          type?: Database['public']['Enums']['mention_type'];
          upload_id?: string | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'mentions_community_id_fkey';
            columns: ['community_id'];
            isOneToOne: false;
            referencedRelation: 'communities';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'mentions_contractor_id_community_id_fkey';
            columns: ['contractor_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'contractors';
            referencedColumns: ['id', 'community_id'];
          },
          {
            foreignKeyName: 'mentions_person_id_community_id_fkey';
            columns: ['person_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'people';
            referencedColumns: ['id', 'community_id'];
          },
          {
            foreignKeyName: 'mentions_upload_id_community_id_fkey';
            columns: ['upload_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'uploads';
            referencedColumns: ['id', 'community_id'];
          },
          {
            foreignKeyName: 'mentions_user_id_community_id_fkey';
            columns: ['user_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'members';
            referencedColumns: ['user_id', 'community_id'];
          },
        ];
      };
      people: {
        Row: {
          community_id: string;
          id: string;
        };
        ComputedFields: never;
        Insert: {
          community_id: string;
          id?: string;
        };
        Update: {
          community_id?: string;
          id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'people_community_id_fkey';
            columns: ['community_id'];
            isOneToOne: false;
            referencedRelation: 'communities';
            referencedColumns: ['id'];
          },
        ];
      };
      person_keys: {
        Row: {
          community_id: string;
          person_id: string;
          sender_hmac: string;
        };
        ComputedFields: never;
        Insert: {
          community_id: string;
          person_id: string;
          sender_hmac: string;
        };
        Update: {
          community_id?: string;
          person_id?: string;
          sender_hmac?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'person_keys_person_id_community_id_fkey';
            columns: ['person_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'people';
            referencedColumns: ['id', 'community_id'];
          },
        ];
      };
      reports: {
        Row: {
          community_id: string;
          created_at: string;
          details: string | null;
          id: string;
          mention_id: string;
          reasons: Database['public']['Enums']['report_reason'][];
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          community_id: string;
          created_at?: string;
          details?: string | null;
          id?: string;
          mention_id: string;
          reasons: Database['public']['Enums']['report_reason'][];
          user_id?: string | null;
        };
        Update: {
          community_id?: string;
          created_at?: string;
          details?: string | null;
          id?: string;
          mention_id?: string;
          reasons?: Database['public']['Enums']['report_reason'][];
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'reports_mention_id_community_id_fkey';
            columns: ['mention_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'mentions';
            referencedColumns: ['id', 'community_id'];
          },
          {
            foreignKeyName: 'reports_user_id_community_id_fkey';
            columns: ['user_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'members';
            referencedColumns: ['user_id', 'community_id'];
          },
        ];
      };
      review_queue: {
        Row: {
          candidates: NonNullable<Json>;
          community_id: string;
          context_expires_at: string | null;
          created_at: string;
          id: string;
          kind: Database['public']['Enums']['queue_kind'];
          mention_id: string;
          redacted_context: string | null;
          resolved_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          candidates?: NonNullable<Json>;
          community_id: string;
          context_expires_at?: string | null;
          created_at?: string;
          id?: string;
          kind: Database['public']['Enums']['queue_kind'];
          mention_id: string;
          redacted_context?: string | null;
          resolved_at?: string | null;
        };
        Update: {
          candidates?: NonNullable<Json>;
          community_id?: string;
          context_expires_at?: string | null;
          created_at?: string;
          id?: string;
          kind?: Database['public']['Enums']['queue_kind'];
          mention_id?: string;
          redacted_context?: string | null;
          resolved_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'review_queue_mention_id_community_id_fkey';
            columns: ['mention_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'mentions';
            referencedColumns: ['id', 'community_id'];
          },
        ];
      };
      seen_messages: {
        Row: {
          community_id: string;
          message_hash: string;
          person_id: string;
          sent_at: string;
          upload_id: string;
        };
        ComputedFields: never;
        Insert: {
          community_id: string;
          message_hash: string;
          person_id: string;
          sent_at: string;
          upload_id: string;
        };
        Update: {
          community_id?: string;
          message_hash?: string;
          person_id?: string;
          sent_at?: string;
          upload_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'seen_messages_person_id_community_id_fkey';
            columns: ['person_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'people';
            referencedColumns: ['id', 'community_id'];
          },
          {
            foreignKeyName: 'seen_messages_upload_id_community_id_fkey';
            columns: ['upload_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'uploads';
            referencedColumns: ['id', 'community_id'];
          },
        ];
      };
      uploads: {
        Row: {
          community_id: string;
          consent_admin: boolean;
          consent_ai: boolean;
          consent_ai_provider: string;
          consent_group: boolean;
          created_at: string;
          error: string | null;
          finished_at: string | null;
          id: string;
          matched_count: number | null;
          mentions_count: number | null;
          needs_review_count: number | null;
          new_business_count: number | null;
          status: Database['public']['Enums']['upload_status'];
          storage_path: string | null;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          community_id: string;
          consent_admin: boolean;
          consent_ai: boolean;
          consent_ai_provider: string;
          consent_group: boolean;
          created_at?: string;
          error?: string | null;
          finished_at?: string | null;
          id?: string;
          matched_count?: number | null;
          mentions_count?: number | null;
          needs_review_count?: number | null;
          new_business_count?: number | null;
          status?: Database['public']['Enums']['upload_status'];
          storage_path?: string | null;
          user_id?: string | null;
        };
        Update: {
          community_id?: string;
          consent_admin?: boolean;
          consent_ai?: boolean;
          consent_ai_provider?: string;
          consent_group?: boolean;
          created_at?: string;
          error?: string | null;
          finished_at?: string | null;
          id?: string;
          matched_count?: number | null;
          mentions_count?: number | null;
          needs_review_count?: number | null;
          new_business_count?: number | null;
          status?: Database['public']['Enums']['upload_status'];
          storage_path?: string | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'uploads_community_id_fkey';
            columns: ['community_id'];
            isOneToOne: false;
            referencedRelation: 'communities';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'uploads_user_id_community_id_fkey';
            columns: ['user_id', 'community_id'];
            isOneToOne: false;
            referencedRelation: 'members';
            referencedColumns: ['user_id', 'community_id'];
          },
        ];
      };
    };
    Views: {
      evidence: {
        Row: {
          concern_tags: string[];
          contractor_id: string | null;
          contractor_reply: string | null;
          id: string;
          month: string | null;
          praise_tags: string[];
          rating: Database['public']['Enums']['rating'];
          service: string | null;
          source: Database['public']['Enums']['mention_source'];
          summary: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
    };
    Functions: {
      join_community: {
        Args: { p_code: string; p_user_id: string };
        Returns: {
          community_id: string;
          community_name: string;
          result: string;
          role: Database['public']['Enums']['member_role'];
        }[];
      };
    };
    Enums: {
      contractor_status: 'active' | 'unverified';
      license_status: 'not_checked' | 'active' | 'inactive' | 'not_found';
      member_role: 'member' | 'reviewer';
      mention_source: 'group_chat' | 'in_app';
      mention_status: 'counted' | 'pending' | 'removed';
      mention_type: 'experience' | 'recommendation' | 'complaint';
      queue_kind: 'unsure_match' | 'unsure_reference' | 'reported' | 'new_business';
      rating: 'strong_positive' | 'mild_positive' | 'mixed' | 'mild_negative' | 'strong_negative';
      report_reason: 'different_business' | 'factually_wrong' | 'private_information';
      trade: 'plumbing' | 'electrical' | 'hvac' | 'cleaning' | 'gardening' | 'handyman';
      upload_status: 'queued' | 'processing' | 'done' | 'failed' | 'withdrawn';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      contractor_status: ['active', 'unverified'],
      license_status: ['not_checked', 'active', 'inactive', 'not_found'],
      member_role: ['member', 'reviewer'],
      mention_source: ['group_chat', 'in_app'],
      mention_status: ['counted', 'pending', 'removed'],
      mention_type: ['experience', 'recommendation', 'complaint'],
      queue_kind: ['unsure_match', 'unsure_reference', 'reported', 'new_business'],
      rating: ['strong_positive', 'mild_positive', 'mixed', 'mild_negative', 'strong_negative'],
      report_reason: ['different_business', 'factually_wrong', 'private_information'],
      trade: ['plumbing', 'electrical', 'hvac', 'cleaning', 'gardening', 'handyman'],
      upload_status: ['queued', 'processing', 'done', 'failed', 'withdrawn'],
    },
  },
} as const;
