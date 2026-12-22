export type UserRole = 'admin' | 'teacher' | 'student';
export type ProfileStatus = 'active' | 'inactive' | 'pending';
export type LeadType = 'student' | 'teacher';
export type LeadStatus =
  | 'new'
  | 'pending'
  | 'contacted'
  | 'approved'
  | 'converted'
  | 'rejected';
export type AssignmentStatus = 'active' | 'paused' | 'pending_payment';
export type LessonStatus = 'completed' | 'cancelled';
export type PaymentType = 'student_income' | 'teacher_payout';
export type PaymentStatus = 'paid' | 'pending';

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  status: ProfileStatus;
  hourly_rate: number | null;
  meet_link: string | null;
  created_at: string;
};

export type Lead = {
  id: string;
  type: LeadType;
  full_name: string;
  email: string;
  phone: string | null;
  english_level: string | null;
  goal_or_availability: string | null;
  video_url: string | null;
  desired_rate: number | null;
  status: LeadStatus;
  created_at: string;
};

export type Assignment = {
  id: string;
  student_id: string;
  teacher_id: string;
  package_name: string;
  monthly_price: number;
  billing_day: number;
  status: AssignmentStatus;
  created_at: string;
};

export type Lesson = {
  id: string;
  assignment_id: string;
  lesson_date: string;
  duration_hours: number;
  notes: string | null;
  status: LessonStatus;
  created_at: string;
};

export type Payment = {
  id: string;
  type: PaymentType;
  user_id: string;
  amount: number;
  billing_month: string;
  status: PaymentStatus;
  paid_at: string | null;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          full_name: string;
          email: string;
          role: UserRole;
          status?: ProfileStatus;
          hourly_rate?: number | null;
          meet_link?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          email?: string;
          role?: UserRole;
          status?: ProfileStatus;
          hourly_rate?: number | null;
          meet_link?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      leads: {
        Row: Lead;
        Insert: {
          id?: string;
          type: LeadType;
          full_name: string;
          email: string;
          phone?: string | null;
          english_level?: string | null;
          goal_or_availability?: string | null;
          video_url?: string | null;
          desired_rate?: number | null;
          status?: LeadStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          type?: LeadType;
          full_name?: string;
          email?: string;
          phone?: string | null;
          english_level?: string | null;
          goal_or_availability?: string | null;
          video_url?: string | null;
          desired_rate?: number | null;
          status?: LeadStatus;
          created_at?: string;
        };
        Relationships: [];
      };
      assignments: {
        Row: Assignment;
        Insert: {
          id?: string;
          student_id: string;
          teacher_id: string;
          package_name: string;
          monthly_price: number;
          billing_day: number;
          status?: AssignmentStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          teacher_id?: string;
          package_name?: string;
          monthly_price?: number;
          billing_day?: number;
          status?: AssignmentStatus;
          created_at?: string;
        };
        Relationships: [];
      };
      lessons: {
        Row: Lesson;
        Insert: {
          id?: string;
          assignment_id: string;
          lesson_date: string;
          duration_hours: number;
          notes?: string | null;
          status?: LessonStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          assignment_id?: string;
          lesson_date?: string;
          duration_hours?: number;
          notes?: string | null;
          status?: LessonStatus;
          created_at?: string;
        };
        Relationships: [];
      };
      payments: {
        Row: Payment;
        Insert: {
          id?: string;
          type: PaymentType;
          user_id: string;
          amount: number;
          billing_month: string;
          status?: PaymentStatus;
          paid_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          type?: PaymentType;
          user_id?: string;
          amount?: number;
          billing_month?: string;
          status?: PaymentStatus;
          paid_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
