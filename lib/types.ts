export type Status = "present" | "absent" | "missing";

export type EventRow = {
  id: string;
  type: "alarm" | "drill";
  started_at: string;
  ended_at: string | null;
};

export type ClassRow = { id: string; name: string };
export type StudentRow = { id: string; name: string; class_id: string };

export type Checkin = {
  student_id: string;
  status: Status;
  room: string | null;
  checked_at: string;
  class_reported_at: string | null;
};

// Ответ SQL-функции get_state()
export type SchoolState = {
  now: string;
  event: EventRow | null;
  classes: ClassRow[];
  students: StudentRow[];
  checkins: Checkin[];
};

// Ответ SQL-функции parent_status(code)
export type ParentState = {
  now: string;
  name: string;
  class_name: string;
  event: { type: "alarm" | "drill"; started_at: string; ended_at: string | null } | null;
  status: Status | null;
  checked_at: string | null;
  reported: boolean;
};
