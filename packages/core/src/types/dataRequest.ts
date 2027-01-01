/** A copy of the user's data that they asked for. */
export interface DataRequest {
  harvest_id: string;
  user_id: string;
  status: number;
  created_at: string;
  completed_at: string | null;
}
