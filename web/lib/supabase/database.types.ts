export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          avatar_url: string | null;
          locale: string;
          created_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          avatar_url?: string | null;
          locale?: string;
          created_at?: string;
        };
        Update: {
          display_name?: string | null;
          avatar_url?: string | null;
          locale?: string;
        };
        Relationships: [];
      };
      books: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          author: string;
          publisher: string | null;
          year: number | null;
          isbn: string | null;
          genre: string | null;
          description: string | null;
          source_type: "metadata_only" | "full_book";
          drive_file_id: string | null;
          cover_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          author: string;
          publisher?: string | null;
          year?: number | null;
          isbn?: string | null;
          genre?: string | null;
          description?: string | null;
          source_type?: "metadata_only" | "full_book";
          drive_file_id?: string | null;
          cover_url?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["books"]["Insert"]>;
        Relationships: [];
      };
      tags: {
        Row: { id: string; user_id: string; name: string; created_at: string };
        Insert: { id?: string; user_id: string; name: string };
        Update: Partial<{ name: string }>;
        Relationships: [];
      };
      quotes: {
        Row: {
          id: string;
          user_id: string;
          book_id: string;
          content: string;
          page: number | null;
          source_locator: Json | null;
          explanation: string | null;
          visibility: "private" | "public";
          quote_no: number;
          display_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          book_id: string;
          content: string;
          page?: number | null;
          source_locator?: Json | null;
          explanation?: string | null;
          visibility?: "private" | "public";
          quote_no?: number;
          display_order?: number;
        };
        Update: Partial<{
          content: string;
          page: number | null;
          source_locator: Json | null;
          explanation: string | null;
          visibility: "private" | "public";
          display_order: number;
        }>;
        Relationships: [];
      };
      quote_tags: {
        Row: { quote_id: string; tag_id: string; user_id: string };
        Insert: { quote_id: string; tag_id: string; user_id: string };
        Update: Partial<{ quote_id: string; tag_id: string }>;
        Relationships: [];
      };
      connections: {
        Row: {
          id: string;
          user_id: string;
          quote_a: string;
          quote_b: string;
          reason: string | null;
          flagged: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          quote_a: string;
          quote_b: string;
          reason?: string | null;
          flagged?: boolean;
        };
        Update: Partial<{ reason: string | null; flagged: boolean }>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
