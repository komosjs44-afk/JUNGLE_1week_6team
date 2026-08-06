import { getProjectsForUser } from "@/lib/repositories/projects.repository";
import { getAllQuestionsRaw } from "@/lib/repositories/questions.repository";
import { getMembersForProject } from "@/lib/repositories/members.repository";
import { listAnswersByQuestion } from "@/lib/repositories/answers.repository";
import { resolveProfileNames } from "@/lib/services/profiles.service";
import type { QuestionStatus } from "@/lib/types";

export interface ProjectStat {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  memberCount: number;
  questionCount: number;
  solvedCount: number;
  openCount: number;
  solvedRate: number;
  lastActivity: string | null;
}

export interface DashboardStats {
  projectCount: number;
  solvedCount: number;
  aiCount: number;
  knowledgeCount: number;
  myContribution: number;
  totalRecords: number;
}

export interface ActivityRow {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  authorId: string;
  authorName: string;
  type: "question" | "answer" | "ai";
  status: QuestionStatus;
  createdAt: string;
}

export interface DashboardData {
  stats: DashboardStats;
  projects: ProjectStat[];
  recentActivity: ActivityRow[];
  aiRecommended: ActivityRow[];
  topTags: { name: string; count: number }[];
}

/**
 * 로그인 사용자 기준 대시보드 집계 (읽기 전용).
 * 기존 repository를 조합만 하므로 데이터 구조 / API는 변경하지 않는다.
 */
export async function getDashboardData(userId: string): Promise<DashboardData> {
  const projects = await getProjectsForUser(userId);

  const projectRows: ProjectStat[] = [];
  let solvedCount = 0;
  let aiCount = 0;
  let knowledgeCount = 0;
  let myContribution = 0;
  const tagMap = new Map<string, number>();
  const activityRows: ActivityRow[] = [];

  const withProject = projects.map(async (p) => {
    const [questions, members] = await Promise.all([
      getAllQuestionsRaw(p.id),
      getMembersForProject(p.id),
    ]);

    const questionIds = questions.map((q) => q.id);
    const answers = (
      await Promise.all(questionIds.map((id) => listAnswersByQuestion(id)))
    ).flat();

    const solved = questions.filter((q) => q.status === "solved").length;
    const open = questions.filter((q) => q.status !== "solved").length;
    const solvedRate = questions.length ? Math.round((solved / questions.length) * 100) : 0;

    solvedCount += solved;
    aiCount += questions.filter((q) => q.createdByAi).length;
    knowledgeCount += questions.length;
    myContribution += questions.filter((q) => q.authorId === userId).length;

    for (const q of questions) {
      for (const t of q.tags) tagMap.set(t, (tagMap.get(t) ?? 0) + 1);
    }

    const lastActivity = [...questions, ...answers]
      .map((item) => item.createdAt)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0];

    projectRows.push({
      id: p.id,
      name: p.name,
      description: p.description ?? null,
      createdAt: p.createdAt,
      memberCount: members.length,
      questionCount: questions.length,
      solvedCount: solved,
      openCount: open,
      solvedRate,
      lastActivity: lastActivity ?? null,
    });

    for (const q of questions) {
      activityRows.push({
        id: q.id,
        projectId: p.id,
        projectName: p.name,
        title: q.title,
        authorId: q.authorId,
        authorName: "",
        type: q.createdByAi ? "ai" : "question",
        status: q.status,
        createdAt: q.createdAt,
      });
    }
    for (const a of answers) {
      const q = questions.find((item) => item.id === a.questionId);
      if (!q) continue;
      activityRows.push({
        id: a.id,
        projectId: p.id,
        projectName: p.name,
        title: q.title,
        authorId: a.authorId,
        authorName: "",
        type: "answer",
        status: q.status,
        createdAt: a.createdAt,
      });
    }
  });

  await Promise.all(withProject);

  const names = await resolveProfileNames(
    activityRows.map((r) => r.authorId).filter(Boolean),
  );
  for (const row of activityRows) {
    row.authorName = names.get(row.authorId) ?? "알 수 없음";
  }

  const sortedActivity = activityRows.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const topTags = Array.from(tagMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const aiRecommended = sortedActivity
    .filter((r) => r.type === "ai" || r.type === "question")
    .slice(0, 5);

  return {
    stats: {
      projectCount: projects.length,
      solvedCount,
      aiCount,
      knowledgeCount,
      myContribution,
      totalRecords: knowledgeCount,
    },
    projects: projectRows,
    recentActivity: sortedActivity.slice(0, 6),
    aiRecommended,
    topTags,
  };
}

/** 사이드바 프로필 카드용 간단한 통계. */
export async function getSidebarStats(userId: string): Promise<{
  projectsCount: number;
  solvedRate: number;
  knowledgeCount: number;
}> {
  const projects = await getProjectsForUser(userId);
  let total = 0;
  let solved = 0;
  for (const p of projects) {
    const questions = await getAllQuestionsRaw(p.id);
    total += questions.length;
    solved += questions.filter((q) => q.status === "solved").length;
  }
  return {
    projectsCount: projects.length,
    knowledgeCount: total,
    solvedRate: total ? Math.round((solved / total) * 100) : 0,
  };
}
