/**
 * Hand-written Supabase database types matching supabase/migrations/0001_init.sql.
 * Keep in sync with the migration. jsonb columns are typed at the app layer.
 */

export type FaqItem = { question: string; answer: string };

// NOTE: these MUST be `type` aliases, not `interface`. supabase-js requires the
// row types to be assignable to Record<string, unknown> to infer query result
// types; interfaces lack an implicit index signature and degrade results to `never`.
export type ProfileRow = {
  id: string;
  email: string | null;
  shop_name: string | null;
  created_at: string;
};

export type ProductRow = {
  id: string;
  user_id: string;
  slug: string;
  title: string;
  price: string;
  currency: string;
  raw_description: string | null;
  ai_description: string | null;
  category: string | null;
  materials: string | null;
  size: string | null;
  availability: string | null;
  production_time: string | null;
  delivery_details: string | null;
  contact_method: string;
  contact_url: string;
  shop_name: string | null;
  tone: string | null;
  reasons: string[] | null;
  perfect_for: string | null;
  faq: FaqItem[] | null;
  cta_text: string | null;
  status: string;
  created_at: string;
  updated_at: string;
};

export type ProductImageRow = {
  id: string;
  product_id: string;
  url: string;
  sort_order: number;
  created_at: string;
};

type Insert<T, Optional extends keyof T> = Omit<T, Optional> &
  Partial<Pick<T, Optional>>;

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Insert<ProfileRow, "created_at" | "email" | "shop_name">;
        Update: Partial<ProfileRow>;
        Relationships: [];
      };
      products: {
        Row: ProductRow;
        Insert: Insert<
          ProductRow,
          "id" | "created_at" | "updated_at" | "status"
        >;
        Update: Partial<Omit<ProductRow, "id" | "user_id" | "created_at">>;
        Relationships: [];
      };
      product_images: {
        Row: ProductImageRow;
        Insert: Insert<ProductImageRow, "id" | "created_at" | "sort_order">;
        Update: Partial<ProductImageRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
