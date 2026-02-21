export type TaskStatus =
  | 'open'
  | 'assigned'
  | 'in_progress'
  | 'in_review'
  | 'completed'
  | 'cancelled';

export type TaskCategory =
  | 'coding'
  | 'design'
  | 'writing'
  | 'delivery'
  | 'cleaning'
  | 'moving'
  | 'errands'
  | 'tutoring'
  | 'repair'
  | 'other';

export type TaskType = 'online' | 'in_person';

export type BidStatus = 'pending' | 'accepted' | 'rejected' | 'withdrawn';

export type PaymentStatus = 'pending' | 'held' | 'released' | 'refunded';

export type NotificationType =
  | 'bid_received'
  | 'bid_accepted'
  | 'message'
  | 'task_completed'
  | 'payment'
  | 'review';

export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  bio: string | null;
  phone: string | null;
  rating_avg: number;
  rating_count: number;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  poster_id: string;
  executor_id: string | null;
  title: string;
  description: string;
  category: TaskCategory;
  type: TaskType;
  status: TaskStatus;
  budget_min: number;
  budget_max: number;
  final_price: number | null;
  location_lat: number | null;
  location_lng: number | null;
  location_address: string | null;
  deadline: string | null;
  created_at: string;
  updated_at: string;
  poster?: User;
  executor?: User;
  bids_count?: number;
}

export interface Bid {
  id: string;
  task_id: string;
  bidder_id: string;
  amount: number;
  message: string;
  status: BidStatus;
  created_at: string;
  updated_at: string;
  bidder?: User;
  task?: Task;
}

export interface Message {
  id: string;
  task_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
  sender?: User;
}

export interface Conversation {
  task_id: string;
  task_title: string;
  other_user: User;
  last_message: Message;
  unread_count: number;
}

export interface Payment {
  id: string;
  task_id: string;
  payer_id: string;
  payee_id: string;
  amount: number;
  platform_fee: number;
  status: PaymentStatus;
  stripe_payment_id: string | null;
  created_at: string;
  updated_at: string;
  task?: Task;
}

export interface Review {
  id: string;
  task_id: string;
  reviewer_id: string;
  reviewee_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  reviewer?: User;
  task?: Task;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface TaskFilters {
  category?: TaskCategory;
  type?: TaskType;
  status?: TaskStatus;
  search?: string;
  budget_min?: number;
  budget_max?: number;
  page?: number;
  limit?: number;
}

export interface CreateTaskInput {
  title: string;
  description: string;
  category: TaskCategory;
  type: TaskType;
  budget_min: number;
  budget_max: number;
  location_lat?: number;
  location_lng?: number;
  location_address?: string;
  deadline?: string;
}

export interface CreateBidInput {
  amount: number;
  message: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  full_name: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
