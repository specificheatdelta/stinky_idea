export interface User {
  id: number;
  first_name: string;
  last_initial: string;
  phone_number?: string | null;
  life_goal: string;
  date_to_hit_goal: string; // ISO date string
  created_at?: string;
  updated_at?: string;
}

export interface CreateUserRequest {
  firstName: string;
  lastInitial: string;
  phoneNumber?: string;
  lifeGoal: string;
  dateToHitGoal: string; // ISO date string (YYYY-MM-DD)
}

export interface UpdateUserRequest {
  firstName?: string;
  lastInitial?: string;
  phoneNumber?: string | null;
  lifeGoal?: string;
  dateToHitGoal?: string; // ISO date string (YYYY-MM-DD)
}


