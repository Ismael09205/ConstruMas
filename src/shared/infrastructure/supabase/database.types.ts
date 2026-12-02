// Generated from the Supabase schema (public) with the Supabase MCP
// `generate_typescript_types`; only the Database type is kept.
// Regenerate after every migration instead of editing by hand.

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.1';
  };
  public: {
    Tables: {
      conversations: {
        Row: {
          buyer_id: string;
          created_at: string;
          id: string;
          listing_id: string;
          vendor_id: string;
        };
        Insert: {
          buyer_id: string;
          created_at?: string;
          id?: string;
          listing_id: string;
          vendor_id: string;
        };
        Update: {
          buyer_id?: string;
          created_at?: string;
          id?: string;
          listing_id?: string;
          vendor_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'conversations_buyer_id_fkey';
            columns: ['buyer_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'conversations_listing_id_fkey';
            columns: ['listing_id'];
            isOneToOne: false;
            referencedRelation: 'listings';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'conversations_vendor_id_fkey';
            columns: ['vendor_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      listings: {
        Row: {
          category: string;
          condition: string;
          created_at: string;
          description: string;
          id: string;
          location: string;
          photo_paths: string[];
          price_usd: number;
          quantity: number;
          status: string;
          title: string;
          unit: string;
          updated_at: string;
          vendor_id: string;
        };
        Insert: {
          category: string;
          condition: string;
          created_at?: string;
          description: string;
          id?: string;
          location: string;
          photo_paths?: string[];
          price_usd: number;
          quantity: number;
          status?: string;
          title: string;
          unit: string;
          updated_at?: string;
          vendor_id: string;
        };
        Update: {
          category?: string;
          condition?: string;
          created_at?: string;
          description?: string;
          id?: string;
          location?: string;
          photo_paths?: string[];
          price_usd?: number;
          quantity?: number;
          status?: string;
          title?: string;
          unit?: string;
          updated_at?: string;
          vendor_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'listings_vendor_id_fkey';
            columns: ['vendor_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      messages: {
        Row: {
          body: string;
          conversation_id: string;
          created_at: string;
          id: string;
          sender_id: string;
        };
        Insert: {
          body: string;
          conversation_id: string;
          created_at?: string;
          id?: string;
          sender_id: string;
        };
        Update: {
          body?: string;
          conversation_id?: string;
          created_at?: string;
          id?: string;
          sender_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'messages_conversation_id_fkey';
            columns: ['conversation_id'];
            isOneToOne: false;
            referencedRelation: 'conversations';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'messages_sender_id_fkey';
            columns: ['sender_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          full_name: string;
          id: string;
          role: string;
        };
        Insert: {
          created_at?: string;
          full_name: string;
          id: string;
          role: string;
        };
        Update: {
          created_at?: string;
          full_name?: string;
          id?: string;
          role?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

export type TableRow<Name extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][Name]['Row'];
