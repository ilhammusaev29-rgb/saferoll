import { getSupabase } from "./supabase";
import type { Status } from "./types";

// Все записи идут через SQL-функции: время ставит сервер, прямой записи в таблицы нет.
async function call(fn: string, args?: Record<string, unknown>) {
  const sb = getSupabase();
  if (!sb) throw new Error("config");
  const { error } = await sb.rpc(fn, args);
  if (error) throw new Error(error.message);
}

export const startEvent = (type: "alarm" | "drill") => call("start_event", { p_type: type });
export const endEvent = () => call("end_event");
export const resetDemo = () => call("reset_demo");
export const markStudent = (student: string, status: Status, room: string) =>
  call("mark_student", { p_student: student, p_status: status, p_room: room || null });
export const markClassPresent = (cls: string, room: string) =>
  call("mark_class_present", { p_class: cls, p_room: room || null });
export const setClassRoom = (cls: string, room: string) => call("set_class_room", { p_class: cls, p_room: room });
export const reportClass = (cls: string, room: string) => call("report_class", { p_class: cls, p_room: room || null });
