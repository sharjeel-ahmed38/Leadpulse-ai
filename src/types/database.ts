import type { WorkspacePlan, WorkspaceRole } from "@/lib/auth/rbac";

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  plan: WorkspacePlan;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceMembership {
  id: string;
  workspace_id: string;
  user_id: string;
  role: WorkspaceRole;
  created_at: string;
  workspace?: Workspace;
}

export interface Bot {
  id: string;
  workspace_id: string;
  name: string;
  slug: string;
  website_url: string | null;
  status: "active" | "paused" | "draft";
  brand_color: string;
  welcome_message: string;
  system_prompt: string;
  lead_capture_enabled: boolean;
  booking_enabled: boolean;
  handoff_enabled: boolean;
  widget_position: "bottom-right" | "bottom-left";
  created_at: string;
  updated_at: string;
}

export interface Lead {
  id: string;
  workspace_id: string;
  bot_id: string | null;
  conversation_id: string | null;
  name: string | null;
  email: string | null;
  phone: string | null;
  company: string | null;
  intent: string | null;
  score: number;
  stage: "new" | "qualified" | "contacted" | "booked" | "won" | "lost";
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  workspace_id: string;
  bot_id: string | null;
  lead_id: string | null;
  conversation_id: string | null;
  attendee_name: string;
  attendee_email: string;
  attendee_notes: string | null;
  scheduled_start: string;
  scheduled_end: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  created_at: string;
}

export interface Conversation {
  id: string;
  workspace_id: string;
  bot_id: string;
  visitor_id: string;
  visitor_name: string | null;
  visitor_email: string | null;
  status: "bot" | "human_requested" | "human_active" | "resolved";
  assigned_to: string | null;
  last_message_at: string;
  created_at: string;
}

export interface AvailabilityRule {
  id: string;
  workspace_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  timezone: string;
  slot_duration_minutes: number;
  is_active: boolean;
  created_at: string;
}
