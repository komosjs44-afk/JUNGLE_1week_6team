export type QuestionStatus = "solved" | "open" | "review";

export type ProjectRole = "owner" | "admin" | "member";

export interface Project {
  id: string;
  name: string;
  description?: string | null;
  inviteCode: string;
  ownerId: string;
  createdAt: string;
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  role: ProjectRole;
  createdAt: string;
}

export interface Profile {
  id: string;
  name: string;
  avatarUrl?: string | null;
  createdAt: string;
}

export interface User extends Profile {
  email: string;
}

export interface Tag {
  id: string;
  name: string;
  description?: string;
  questionCount: number;
  lastUsedAt: string;
}

export interface Question {
  id: string;
  authorId: string;
  title: string;
  summary: string;
  problem: string;
  environment: string;
  errorMessage: string;
  cause: string;
  attempts: string;
  solution: string;
  warning: string;
  content: string;
  status: QuestionStatus;
  viewCount: number;
  tags: string[];
  createdByAi: boolean;
  createdAt: string;
  updatedAt: string;
  projectId?: string;
  valueScore: number;
  important: boolean;
}

export interface Answer {
  id: string;
  questionId: string;
  authorId: string;
  content: string;
  code?: string;
  accepted: boolean;
  createdAt: string;
}

export type SortOption = "newest" | "answers" | "views";
export type StatusFilter = "all" | QuestionStatus;

export interface QuestionFilters {
  sort: SortOption;
  status: StatusFilter;
  tag?: string;
  search?: string;
  page: number;
  projectId?: string;
}

export interface QuestionListItem {
  id: string;
  title: string;
  summary: string;
  status: QuestionStatus;
  viewCount: number;
  answerCount: number;
  tags: string[];
  authorId: string;
  createdByAi: boolean;
  createdAt: string;
  valueScore: number;
  important: boolean;
}