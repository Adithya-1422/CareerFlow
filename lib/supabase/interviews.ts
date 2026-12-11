
import { createClient } from "@/lib/supabase/client";

import type {
  Interview,
  InterviewForm,
  InterviewStatus,
  InterviewMode,
} from "@/lib/interviews";

// CLOUD INTERVIEW TYPES

type CloudInterview = {
  id: string;
  user_id: string;
  application_id: string | null;
  company: string;
  role: string;
  round: string;
  interview_date: string;
  interview_time: string;
  duration: number;
  mode: InterviewMode;
  meeting_link: string;
  location: string;
  interviewer: string;
  notes: string;
  status: InterviewStatus;
  created_at: string;
  updated_at: string;
};

// WORKSPACE UPDATE EVENT

export const INTERVIEW_EVENT =
  "careerflow-interviews-updated";

// AUTHENTICATED SUPABASE CLIENT

async function getAuthenticatedClient() {
  const supabase = createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Authentication required.");
  }

  return {
    supabase,
    userId: user.id,
  };
}

// NOTIFY WORKSPACE COMPONENTS

function notifyInterviewsUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new Event(INTERVIEW_EVENT)
    );
  }
}

// CONVERT DATABASE RECORD TO FRONTEND TYPE

function mapInterview(
  row: CloudInterview
): Interview {
  return {
    id: row.id,
    applicationId: row.application_id ?? "",
    company: row.company,
    role: row.role,
    round: row.round,
    date: row.interview_date,
    time: row.interview_time.slice(0, 5),
    duration: row.duration,
    mode: row.mode,
    meetingLink: row.meeting_link ?? "",
    location: row.location ?? "",
    interviewer: row.interviewer ?? "",
    notes: row.notes ?? "",
    status: row.status,
  };
}

// CONVERT FORM DATA TO DATABASE FORMAT

function mapInterviewForm(
  interview: InterviewForm
) {
  return {
    application_id:
      interview.applicationId.trim() || null,

    company: interview.company.trim(),
    role: interview.role.trim(),
    round: interview.round.trim(),

    interview_date: interview.date,
    interview_time: interview.time,

    duration: interview.duration,
    mode: interview.mode,

    meeting_link: interview.meetingLink.trim(),
    location: interview.location.trim(),
    interviewer: interview.interviewer.trim(),
    notes: interview.notes.trim(),

    status: interview.status,
  };
}

// GET ALL CLOUD INTERVIEWS

export async function getCloudInterviews(): Promise<
  Interview[]
> {
  const { supabase, userId } =
    await getAuthenticatedClient();

  const interviews: Interview[] = [];

  const pageSize = 500;
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("interviews")
      .select("*")
      .eq("user_id", userId)
      .order("interview_date", {
        ascending: true,
      })
      .order("interview_time", {
        ascending: true,
      })
      .order("id")
      .range(offset, offset + pageSize - 1);

    if (error) throw error;

    interviews.push(
      ...data.map(mapInterview)
    );

    if (data.length < pageSize) {
      break;
    }

    offset += pageSize;
  }

  return interviews;
}

// CREATE INTERVIEW

export async function createCloudInterview(
  interview: InterviewForm
): Promise<Interview> {
  const { supabase, userId } =
    await getAuthenticatedClient();

  const { data, error } = await supabase
    .from("interviews")
    .insert({
      ...mapInterviewForm(interview),
      user_id: userId,
    })
    .select("*")
    .single();

  if (error) throw error;

  notifyInterviewsUpdated();

  return mapInterview(data);
}

// UPDATE INTERVIEW

export async function updateCloudInterview(
  id: string,
  interview: InterviewForm
): Promise<Interview> {
  const { supabase, userId } =
    await getAuthenticatedClient();

  const { data, error } = await supabase
    .from("interviews")
    .update(mapInterviewForm(interview))
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) throw error;

  notifyInterviewsUpdated();

  return mapInterview(data);
}

// DELETE INTERVIEW

export async function deleteCloudInterview(
  id: string
): Promise<void> {
  const { supabase, userId } =
    await getAuthenticatedClient();

  const { error } = await supabase
    .from("interviews")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select("id")
    .single();

  if (error) throw error;

  notifyInterviewsUpdated();
}

// UPDATE INTERVIEW STATUS

export async function updateCloudInterviewStatus(
  id: string,
  status: InterviewStatus
): Promise<Interview> {
  const { supabase, userId } =
    await getAuthenticatedClient();

  const { data, error } = await supabase
    .from("interviews")
    .update({ status })
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) throw error;

  notifyInterviewsUpdated();

  return mapInterview(data);
}
