
import { createClient } from "@/lib/supabase/client";

import type {
  Application,
  ApplicationForm,
  Status,
} from "@/lib/applications";

// CLOUD APPLICATION TYPES

type CloudApplication = {
  id: string;
  user_id: string;
  company: string;
  role: string;
  location: string;
  employment_type: string;
  salary: string;
  application_date: string;
  status: Status;
  job_url: string;
  notes: string;
  created_at: string;
  updated_at: string;
};

export const APPLICATION_EVENT =
  "careerflow-applications-updated";

// AUTHENTICATED CLIENT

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

function notifyApplicationsUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new Event(APPLICATION_EVENT)
    );
  }
}

// CONVERT DATABASE RECORD TO UI FORMAT

function mapApplication(
  row: CloudApplication
): Application {
  return {
    id: row.id,
    company: row.company,
    role: row.role,
    location: row.location ?? "",
    employmentType: row.employment_type,
    salary: row.salary ?? "",
    date: row.application_date,
    status: row.status,
    jobUrl: row.job_url ?? "",
    notes: row.notes ?? "",
  };
}

// CONVERT UI FORM TO DATABASE FORMAT

function mapApplicationForm(
  application: ApplicationForm
) {
  return {
    company: application.company.trim(),
    role: application.role.trim(),
    location: application.location.trim(),
    employment_type: application.employmentType,
    salary: application.salary.trim(),
    application_date: application.date,
    status: application.status,
    job_url: application.jobUrl.trim(),
    notes: application.notes.trim(),
  };
}

// GET ALL USER APPLICATIONS

export async function getCloudApplications():
  Promise<Application[]> {

  const { supabase, userId } =
    await getAuthenticatedClient();

  const applications: Application[] = [];
  const pageSize = 500;
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("applications")
      .select("*")
      .eq("user_id", userId)
      .order("application_date", {
        ascending: false,
      })
      .order("created_at", {
        ascending: false,
      })
      .order("id")
      .range(offset, offset + pageSize - 1);

    if (error) throw error;

    applications.push(
      ...data.map(mapApplication)
    );

    if (data.length < pageSize) break;

    offset += pageSize;
  }

  return applications;
}

// CREATE APPLICATION

export async function createCloudApplication(
  application: ApplicationForm
): Promise<Application> {

  const { supabase, userId } =
    await getAuthenticatedClient();

  const { data, error } = await supabase
    .from("applications")
    .insert({
      ...mapApplicationForm(application),
      user_id: userId,
    })
    .select("*")
    .single();

  if (error) throw error;

  notifyApplicationsUpdated();

  return mapApplication(data);
}

// UPDATE APPLICATION

export async function updateCloudApplication(
  id: string,
  application: ApplicationForm
): Promise<Application> {

  const { supabase, userId } =
    await getAuthenticatedClient();

  const { data, error } = await supabase
    .from("applications")
    .update(
      mapApplicationForm(application)
    )
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) throw error;

  notifyApplicationsUpdated();

  return mapApplication(data);
}

// DELETE APPLICATION

export async function deleteCloudApplication(
  id: string
): Promise<void> {

  const { supabase, userId } =
    await getAuthenticatedClient();

  const { error } = await supabase
    .from("applications")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select("id")
    .single();

  if (error) throw error;

  notifyApplicationsUpdated();
}

// UPDATE APPLICATION STATUS

export async function updateCloudApplicationStatus(
  id: string,
  status: Status
): Promise<Application> {

  const { supabase, userId } =
    await getAuthenticatedClient();

  const { data, error } = await supabase
    .from("applications")
    .update({ status })
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) throw error;

  notifyApplicationsUpdated();

  return mapApplication(data);
}
