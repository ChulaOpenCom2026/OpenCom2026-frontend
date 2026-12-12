import { z } from "zod";

export const myWorkshopTicketSchema = z.object({
  registration_id: z.string(),
  status: z.enum(["registered", "cancelled"]),
  registered_at: z.string(),
  joined_at: z.string().nullable(),
  can_cancel: z.boolean(),
  workshop: z.object({
    id: z.string(),
    name: z.string(),
    location: z.string().nullable(),
  }),
  session: z.object({
    id: z.string(),
    start_at: z.string(),
    end_at: z.string(),
    is_cancelled: z.boolean(),
  }),
});

export const myWorkshopTicketsSchema = myWorkshopTicketSchema.array();

export const workshopRegistrationSummarySchema = z.object({
  id: z.string(),
  session_id: z.string(),
  status: z.enum(["registered", "cancelled"]),
  registered_at: z.string(),
  joined_at: z.string().nullable(),
  cancelled_at: z.string().nullable(),
});

export const qaDisplayStatusSchema = z.enum([
  "waiting",
  "called",
  "skipped",
  "joined",
  "cancelled",
]);

export const qaTicketStatusSchema = z.enum([
  "waiting",
  "called",
  "grace",
  "joined",
  "skipped",
  "cancelled",
]);

export const qaSessionSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  location: z.string().nullable(),
  start_at: z.string(),
  end_at: z.string(),
  queue_is_open: z.boolean(),
  call_grace_seconds: z.number().int(),
});

export const qaTicketSummarySchema = z.object({
  id: z.string(),
  session_id: z.string(),
  queue_no: z.number().int(),
  status: qaTicketStatusSchema,
  display_status: qaDisplayStatusSchema,
  in_grace_zone: z.boolean(),
  can_cancel: z.boolean(),
  created_at: z.string(),
  called_at: z.string().nullable(),
  call_expires_at: z.string().nullable(),
  joined_at: z.string().nullable(),
  skipped_at: z.string().nullable(),
  cancelled_at: z.string().nullable(),
});

export const myQaTicketSchema = z.object({
  ticket_id: z.string(),
  queue_no: z.number().int(),
  display_status: qaDisplayStatusSchema,
  in_grace_zone: z.boolean(),
  can_cancel: z.boolean(),
  queues_ahead: z.number().int().min(0).nullable(),
  created_at: z.string(),
  called_at: z.string().nullable(),
  call_expires_at: z.string().nullable(),
  skipped_at: z.string().nullable(),
  joined_at: z.string().nullable(),
  cancelled_at: z.string().nullable(),
  session: z.object({
    id: z.string(),
    name: z.string(),
    location: z.string().nullable(),
    start_at: z.string(),
    end_at: z.string(),
    queue_is_open: z.boolean(),
    current_queue_no: z.number().int().nullable(),
    waiting_count: z.number().int().min(0),
  }),
});

export const myQaTicketResponseSchema = z.object({
  server_now: z.string(),
  qa_ticket: myQaTicketSchema.nullable(),
});
