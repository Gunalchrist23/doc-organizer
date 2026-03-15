export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          name: string;
          icon: string;
          color: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          icon?: string;
          color?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          icon?: string;
          color?: string;
          created_at?: string;
        };
      };
      documents: {
        Row: {
          id: string;
          user_id: string;
          document_name: string;
          category_id: string | null;
          file_url: string;
          file_type: string;
          file_size: number;
          expiry_date: string | null;
          extracted_text: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          document_name: string;
          category_id?: string | null;
          file_url: string;
          file_type: string;
          file_size?: number;
          expiry_date?: string | null;
          extracted_text?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          document_name?: string;
          category_id?: string | null;
          file_url?: string;
          file_type?: string;
          file_size?: number;
          expiry_date?: string | null;
          extracted_text?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}
