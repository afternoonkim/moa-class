import { courses as fallbackCourses, type BlockType, type Course, type CourseBlock, type CourseDay, type CoursePlan, type QuizItem, type StudyMode } from "@/data/courses";
import { createSupabaseServerClient } from "@/lib/supabase";

type CourseRow = {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: Course["difficulty"];
  category: string;
  thumbnail: string;
  is_published: boolean;
  updated_at?: string | null;
};

type CoursePlanRow = {
  id: string;
  course_id: string;
  study_mode: StudyMode;
  daily_minutes: number;
  estimated_days: number;
  description: string;
  updated_at?: string | null;
};

type CourseDayRow = {
  id: string;
  course_plan_id: string;
  day_number: number;
  title: string;
  summary: string;
  updated_at?: string | null;
};

type CourseBlockRow = {
  id: string;
  course_day_id: string;
  order_no: number;
  type: BlockType;
  title: string | null;
  content: unknown;
  updated_at?: string | null;
};

type CourseBlockSitemapRow = {
  course_day_id: string;
  updated_at?: string | null;
};

export type SitemapCourseEntry = {
  slug: string;
  lastModified: Date;
  days: Array<{
    studyMode: StudyMode;
    dayNumber: number;
    lastModified: Date;
  }>;
};

type SupabaseListResult<T> = PromiseLike<{
  data: T[] | null;
  error: { message: string } | null;
}>;

export const PRIMARY_STUDY_MODE: StudyMode = "10m";

const studyModeOrder: Record<StudyMode, number> = {
  "10m": 1,
  "30m": 2,
  "60m": 3,
};

function sortCourses(items: Course[]) {
  return [...items].sort((a, b) => {
    const categoryCompare = a.category.localeCompare(b.category, "ko");
    if (categoryCompare !== 0) return categoryCompare;
    return a.title.localeCompare(b.title, "ko");
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isQuizItem(value: unknown): value is QuizItem {
  return isRecord(value) && typeof value.question === "string" && typeof value.answer === "string";
}

function normalizeBlockContent(content: CourseBlockRow["content"]): CourseBlock["content"] {
  if (content === null || content === undefined) return "";

  if (typeof content === "string") {
    const trimmed = content.trim();
    if (!trimmed) return content;

    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        return normalizeBlockContent(JSON.parse(trimmed));
      } catch {
        return content;
      }
    }

    return content;
  }

  if (Array.isArray(content)) {
    if (content.every((item) => typeof item === "string")) {
      return content as string[];
    }

    if (content.every(isQuizItem)) {
      return content as QuizItem[];
    }

    return content.map((item) => String(item));
  }

  if (isRecord(content)) {
    if (typeof content.text === "string") {
      return content.text;
    }

    if (Array.isArray(content.items)) {
      return content.items.filter((item): item is string => typeof item === "string");
    }

    if (Array.isArray(content.questions) && content.questions.every(isQuizItem)) {
      return content.questions;
    }
  }

  return String(content);
}

function mapBlockRow(block: CourseBlockRow): CourseBlock {
  return {
    id: block.id,
    orderNo: block.order_no,
    type: block.type,
    title: block.title ?? undefined,
    content: normalizeBlockContent(block.content),
    updatedAt: block.updated_at ?? undefined,
  };
}

function composeCourses(rows: {
  courseRows: CourseRow[];
  planRows: CoursePlanRow[];
  dayRows: CourseDayRow[];
  blockRows?: CourseBlockRow[];
}): Course[] {
  const { courseRows, planRows, dayRows, blockRows = [] } = rows;

  return sortCourses(
    courseRows.map((course): Course => {
      const plans: CoursePlan[] = planRows
        .filter((plan) => plan.course_id === course.id && plan.study_mode === PRIMARY_STUDY_MODE)
        .sort((a, b) => studyModeOrder[a.study_mode] - studyModeOrder[b.study_mode])
        .map((plan) => {
          const days: CourseDay[] = dayRows
            .filter((day) => day.course_plan_id === plan.id)
            .sort((a, b) => a.day_number - b.day_number)
            .map((day) => {
              const blocks: CourseBlock[] = blockRows
                .filter((block) => block.course_day_id === day.id)
                .sort((a, b) => a.order_no - b.order_no)
                .map(mapBlockRow);

              return {
                dayNumber: day.day_number,
                title: day.title,
                summary: day.summary,
                blocks,
                updatedAt: day.updated_at ?? undefined,
              };
            });

          return {
            studyMode: plan.study_mode,
            dailyMinutes: plan.daily_minutes,
            estimatedDays: plan.estimated_days,
            description: plan.description,
            days,
            updatedAt: plan.updated_at ?? undefined,
          };
        });

      return {
        id: course.id,
        title: course.title,
        slug: course.slug,
        description: course.description,
        difficulty: course.difficulty,
        category: course.category,
        thumbnail: course.thumbnail,
        plans,
        updatedAt: course.updated_at ?? undefined,
      };
    })
  );
}

async function fetchAllRows<T>(createQuery: (from: number, to: number) => SupabaseListResult<T>, pageSize = 1000) {
  const rows: T[] = [];

  for (let from = 0; ; from += pageSize) {
    const to = from + pageSize - 1;
    const { data, error } = await createQuery(from, to);

    if (error) {
      return { data: rows, error };
    }

    const chunk = data ?? [];
    rows.push(...chunk);

    if (chunk.length < pageSize) {
      return { data: rows, error: null };
    }
  }
}

async function getCoursesFromSupabase(): Promise<Course[] | null> {
  const supabase = createSupabaseServerClient();
  if (!supabase) return null;

  const [coursesResult, plansResult, daysResult] = await Promise.all([
    fetchAllRows<CourseRow>((from, to) =>
      supabase
        .from("courses")
        .select("id,title,slug,description,difficulty,category,thumbnail,is_published,updated_at")
        .eq("is_published", true)
        .order("category", { ascending: true })
        .order("title", { ascending: true })
        .range(from, to)
    ),
    fetchAllRows<CoursePlanRow>((from, to) =>
      supabase
        .from("course_plans")
        .select("id,course_id,study_mode,daily_minutes,estimated_days,description,updated_at")
        .eq("study_mode", PRIMARY_STUDY_MODE)
        .range(from, to)
    ),
    fetchAllRows<CourseDayRow>((from, to) =>
      supabase
        .from("course_days")
        .select("id,course_plan_id,day_number,title,summary,updated_at")
        .order("day_number", { ascending: true })
        .range(from, to)
    ),
  ]);

  if (coursesResult.error || plansResult.error || daysResult.error) {
    console.error("Supabase course fetch failed", {
      coursesError: coursesResult.error?.message,
      plansError: plansResult.error?.message,
      daysError: daysResult.error?.message,
    });
    return null;
  }

  const courseRows = coursesResult.data ?? [];
  if (courseRows.length === 0) return null;

  return composeCourses({
    courseRows,
    planRows: plansResult.data ?? [],
    dayRows: daysResult.data ?? [],
  });
}

async function getCourseDayFromSupabase(courseSlug: string, mode: StudyMode, dayNumber: number): Promise<CourseDay | null> {
  const supabase = createSupabaseServerClient();
  if (!supabase) return null;

  const { data: courseRow, error: courseError } = await supabase
    .from("courses")
    .select("id")
    .eq("slug", courseSlug)
    .eq("is_published", true)
    .maybeSingle();

  if (courseError || !courseRow) {
    if (courseError) console.error("Supabase course day fetch failed", courseError.message);
    return null;
  }

  const { data: planRow, error: planError } = await supabase
    .from("course_plans")
    .select("id")
    .eq("course_id", courseRow.id)
    .eq("study_mode", mode)
    .maybeSingle();

  if (planError || !planRow) {
    if (planError) console.error("Supabase course plan fetch failed", planError.message);
    return null;
  }

  const { data: dayRow, error: dayError } = await supabase
    .from("course_days")
    .select("id,course_plan_id,day_number,title,summary,updated_at")
    .eq("course_plan_id", planRow.id)
    .eq("day_number", dayNumber)
    .maybeSingle();

  if (dayError || !dayRow) {
    if (dayError) console.error("Supabase course day fetch failed", dayError.message);
    return null;
  }

  const { data: blockRows, error: blockError } = await supabase
    .from("course_blocks")
    .select("id,course_day_id,order_no,type,title,content,updated_at")
    .eq("course_day_id", dayRow.id)
    .order("order_no", { ascending: true });

  if (blockError) {
    console.error("Supabase course block fetch failed", blockError.message);
    return null;
  }

  return {
    dayNumber: dayRow.day_number,
    title: dayRow.title,
    summary: dayRow.summary,
    blocks: ((blockRows ?? []) as CourseBlockRow[]).map(mapBlockRow),
    updatedAt: dayRow.updated_at ?? undefined,
  };
}


function toSafeDate(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function maxDate(...values: Array<string | Date | null | undefined>) {
  const dates = values
    .map((value) => (value instanceof Date ? value : toSafeDate(value)))
    .filter((value): value is Date => Boolean(value));

  if (dates.length === 0) return new Date();
  return new Date(Math.max(...dates.map((date) => date.getTime())));
}

function getFallbackSitemapEntries(): SitemapCourseEntry[] {
  return keepPrimaryPlanOnly(sortCourses(fallbackCourses))
    .map((course) => {
      const days = course.plans
        .filter((plan) => plan.studyMode === PRIMARY_STUDY_MODE)
        .flatMap((plan) =>
          plan.days
            .filter((day) => day.blocks.length > 0)
            .map((day) => ({
              studyMode: plan.studyMode,
              dayNumber: day.dayNumber,
              lastModified: maxDate(course.updatedAt, plan.updatedAt, day.updatedAt, ...day.blocks.map((block) => block.updatedAt)),
            }))
        );

      if (days.length === 0) return null;

      return {
        slug: course.slug,
        lastModified: maxDate(course.updatedAt, ...days.map((day) => day.lastModified)),
        days,
      } satisfies SitemapCourseEntry;
    })
    .filter((item): item is SitemapCourseEntry => Boolean(item));
}

async function getSitemapEntriesFromSupabase(): Promise<SitemapCourseEntry[] | null> {
  const supabase = createSupabaseServerClient();
  if (!supabase) return null;

  const [coursesResult, plansResult, daysResult, blocksResult] = await Promise.all([
    fetchAllRows<CourseRow>((from, to) =>
      supabase
        .from("courses")
        .select("id,title,slug,description,difficulty,category,thumbnail,is_published,updated_at")
        .eq("is_published", true)
        .range(from, to)
    ),
    fetchAllRows<CoursePlanRow>((from, to) =>
      supabase
        .from("course_plans")
        .select("id,course_id,study_mode,daily_minutes,estimated_days,description,updated_at")
        .eq("study_mode", PRIMARY_STUDY_MODE)
        .range(from, to)
    ),
    fetchAllRows<CourseDayRow>((from, to) =>
      supabase
        .from("course_days")
        .select("id,course_plan_id,day_number,title,summary,updated_at")
        .range(from, to)
    ),
    fetchAllRows<CourseBlockSitemapRow>((from, to) =>
      supabase
        .from("course_blocks")
        .select("course_day_id,updated_at")
        .range(from, to)
    ),
  ]);

  if (coursesResult.error || plansResult.error || daysResult.error || blocksResult.error) {
    console.error("Supabase sitemap fetch failed", {
      coursesError: coursesResult.error?.message,
      plansError: plansResult.error?.message,
      daysError: daysResult.error?.message,
      blocksError: blocksResult.error?.message,
    });
    return null;
  }

  const blockUpdatesByDay = new Map<string, string[]>();
  for (const block of blocksResult.data ?? []) {
    const items = blockUpdatesByDay.get(block.course_day_id) ?? [];
    if (block.updated_at) items.push(block.updated_at);
    blockUpdatesByDay.set(block.course_day_id, items);
  }

  const entries = (coursesResult.data ?? [])
    .map((course) => {
      const coursePlans = (plansResult.data ?? []).filter((plan) => plan.course_id === course.id && plan.study_mode === PRIMARY_STUDY_MODE);
      const days = coursePlans.flatMap((plan) =>
        (daysResult.data ?? [])
          .filter((day) => day.course_plan_id === plan.id && blockUpdatesByDay.has(day.id))
          .sort((a, b) => a.day_number - b.day_number)
          .map((day) => ({
            studyMode: plan.study_mode,
            dayNumber: day.day_number,
            lastModified: maxDate(course.updated_at, plan.updated_at, day.updated_at, ...(blockUpdatesByDay.get(day.id) ?? [])),
          }))
      );

      if (days.length === 0) return null;

      return {
        slug: course.slug,
        lastModified: maxDate(course.updated_at, ...coursePlans.map((plan) => plan.updated_at), ...days.map((day) => day.lastModified)),
        days,
      } satisfies SitemapCourseEntry;
    })
    .filter((item): item is SitemapCourseEntry => Boolean(item));

  return entries;
}

export async function getSearchableSitemapEntries() {
  const dbEntries = await getSitemapEntriesFromSupabase();
  return dbEntries ?? getFallbackSitemapEntries();
}

export function getPrimaryPlan(course: Course) {
  return course.plans.find((plan) => plan.studyMode === PRIMARY_STUDY_MODE);
}

function keepPrimaryPlanOnly(items: Course[]) {
  return items
    .map((course) => ({
      ...course,
      plans: course.plans.filter((plan) => plan.studyMode === PRIMARY_STUDY_MODE),
    }))
    .filter((course) => course.plans.length > 0);
}

function getFallbackCourseBySlug(slug: string) {
  return keepPrimaryPlanOnly(sortCourses(fallbackCourses)).find((course) => course.slug === slug);
}

function getFallbackCourseDay(courseSlug: string, mode: StudyMode, dayNumber: number) {
  const course = getFallbackCourseBySlug(courseSlug);
  const plan = course?.plans.find((item) => item.studyMode === mode);
  return plan?.days.find((day) => day.dayNumber === dayNumber);
}

export async function getCourses() {
  const dbCourses = await getCoursesFromSupabase();
  return keepPrimaryPlanOnly(dbCourses ?? sortCourses(fallbackCourses));
}

function hasPublishedLessons(course: Course) {
  const primaryPlan = getPrimaryPlan(course);
  return Boolean(primaryPlan && primaryPlan.days.length > 0);
}

export async function getFeaturedCourses(limit = 6) {
  const courses = await getCourses();
  return courses.filter(hasPublishedLessons).slice(0, limit);
}

export async function getCoursesGroupedByCategory() {
  const courses = await getCourses();

  return courses.reduce<Array<{ category: string; courses: Course[] }>>((groups, course) => {
    const group = groups.find((item) => item.category === course.category);
    if (group) {
      group.courses.push(course);
    } else {
      groups.push({ category: course.category, courses: [course] });
    }
    return groups;
  }, []);
}

export async function getRelatedCourses(courseSlug: string, limit = 3) {
  const courses = await getCourses();
  const current = courses.find((course) => course.slug === courseSlug);
  if (!current) return [];

  const visibleRelatedCourses = courses.filter((course) => course.slug !== courseSlug && hasPublishedLessons(course));
  const sameCategory = visibleRelatedCourses.filter((course) => course.category === current.category);
  const otherCourses = visibleRelatedCourses.filter((course) => course.category !== current.category);

  return [...sameCategory, ...otherCourses].slice(0, limit);
}

export async function getCourseBySlugFromRepository(slug: string) {
  const items = await getCourses();
  return items.find((course) => course.slug === slug);
}

export async function getPlanFromRepository(courseSlug: string, mode: StudyMode = PRIMARY_STUDY_MODE) {
  const course = await getCourseBySlugFromRepository(courseSlug);
  return course?.plans.find((plan) => plan.studyMode === mode);
}

export async function getPrimaryPlanFromRepository(courseSlug: string) {
  return getPlanFromRepository(courseSlug, PRIMARY_STUDY_MODE);
}

export async function getCourseDayFromRepository(courseSlug: string, mode: StudyMode, dayNumber: number) {
  const dbDay = await getCourseDayFromSupabase(courseSlug, mode, dayNumber);
  if (dbDay) return dbDay;

  const fallbackDay = getFallbackCourseDay(courseSlug, mode, dayNumber);
  if (fallbackDay) return fallbackDay;

  const plan = await getPlanFromRepository(courseSlug, mode);
  return plan?.days.find((day) => day.dayNumber === dayNumber);
}
