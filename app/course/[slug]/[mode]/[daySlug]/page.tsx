import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseBlockRenderer } from "@/components/CourseBlockRenderer";
import { CourseListItem } from "@/components/CourseListItem";
import { DayProgressList, LearningTracker } from "@/components/LearningProgress";
import { type StudyMode } from "@/data/courses";
import { getCourseBySlugFromRepository, getCourseDayFromRepository, getPlanFromRepository, getRelatedCourses, PRIMARY_STUDY_MODE } from "@/lib/courseRepository";
import { createDayBreadcrumbSchema, createDayDescription, createDayTitle, createFaqSchema, getCanonicalUrl } from "@/lib/seo";

export const revalidate = 60;
export const dynamicParams = true;
type Props = { params: Promise<{ slug: string; mode: StudyMode; daySlug: string }> };

function parseDayNumber(daySlug: string) {
  if (!daySlug.startsWith("day-")) return NaN;
  return Number(daySlug.replace("day-", ""));
}

export async function generateStaticParams() {
  // DB에 새 Day가 추가되어도 재배포 없이 /course/[slug]/10m/day-n 페이지가 열리도록 온디맨드 생성합니다.
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, mode, daySlug } = await params;
  if (mode !== PRIMARY_STUDY_MODE) {
    return { robots: { index: false, follow: false } };
  }

  const dayNumber = parseDayNumber(daySlug);
  const course = await getCourseBySlugFromRepository(slug);
  const plan = await getPlanFromRepository(slug, mode);
  const courseDay = await getCourseDayFromRepository(slug, mode, dayNumber);
  if (!course || !plan || !courseDay) {
    return { robots: { index: false, follow: false } };
  }

  const hasBlocks = courseDay.blocks.length > 0;
  const title = createDayTitle(course, plan, courseDay);
  const description = createDayDescription(course, plan, courseDay);
  const canonical = `/course/${course.slug}/${mode}/day-${courseDay.dayNumber}`;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      type: "article",
      url: getCanonicalUrl(canonical),
      siteName: "MOA CLASS",
    },
    robots: {
      index: hasBlocks,
      follow: true,
    },
  };
}

export default async function CourseDayPage({ params }: Props) {
  const { slug, mode, daySlug } = await params;
  if (mode !== PRIMARY_STUDY_MODE) notFound();

  const dayNumber = parseDayNumber(daySlug);
  const [course, plan, courseDay, relatedCourses] = await Promise.all([
    getCourseBySlugFromRepository(slug),
    getPlanFromRepository(slug, mode),
    getCourseDayFromRepository(slug, mode, dayNumber),
    getRelatedCourses(slug, 3),
  ]);

  if (!course || !plan || !courseDay || courseDay.blocks.length === 0) notFound();

  const prevDay = plan.days.find((item) => item.dayNumber === dayNumber - 1);
  const nextDay = plan.days.find((item) => item.dayNumber === dayNumber + 1);
  const currentHref = `/course/${course.slug}/${mode}/day-${courseDay.dayNumber}`;
  const nextHref = nextDay ? `/course/${course.slug}/${mode}/day-${nextDay.dayNumber}` : undefined;
  const faqSchema = createFaqSchema(courseDay);
  const breadcrumbSchema = createDayBreadcrumbSchema(course, courseDay);
  const daySummaries = plan.days.map((day) => ({
    dayNumber: day.dayNumber,
    title: day.title,
    href: `/course/${course.slug}/${mode}/day-${day.dayNumber}`,
  }));

  return (
    <main className="container">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      ) : null}

      <div className="page-hero page-hero-compact">
        <div className="breadcrumb">
          <Link href="/">홈</Link> / <Link href="/courses">전체 과정</Link> / <Link href={`/course/${course.slug}`}>{course.title}</Link> / Day {courseDay.dayNumber}
        </div>
      </div>

      <div className="day-layout">
        <article className="lesson">
          <span className="badge">하루 10분 · Day {courseDay.dayNumber}</span>
          <h1>{courseDay.title}</h1>
          <p className="lesson-summary">{courseDay.summary}</p>

          {courseDay.blocks
            .sort((a, b) => a.orderNo - b.orderNo)
            .map((block) => <CourseBlockRenderer key={block.id} block={block} />)}

          <LearningTracker
            courseSlug={course.slug}
            courseTitle={course.title}
            dayNumber={courseDay.dayNumber}
            dayTitle={courseDay.title}
            href={currentHref}
            nextHref={nextHref}
          />

          <nav className="lesson-nav" aria-label="이전 다음 강의">
            {prevDay ? <Link className="btn" href={`/course/${course.slug}/${mode}/day-${prevDay.dayNumber}`}>← 이전 강의</Link> : <Link className="btn" href={`/course/${course.slug}`}>과정 소개 보기</Link>}
            {nextDay ? <Link className="btn btn-primary" href={nextHref!}>다음 강의 →</Link> : <Link className="btn btn-primary" href={`/course/${course.slug}`}>과정으로 돌아가기</Link>}
          </nav>
        </article>

        <aside className="sidebar panel">
          <h2>오늘 배우는 과정</h2>
          <p><strong>{course.title}</strong></p>
          <p>하루 10분 · 총 {plan.days.length}개 강의</p>
          <div className="meta-row">
            <span className="meta">Day {courseDay.dayNumber}</span>
            <span className="meta">{course.difficulty}</span>
          </div>

          <hr className="divider" />
          <h3>학습 순서</h3>
          <DayProgressList courseSlug={course.slug} days={daySummaries} currentDayNumber={courseDay.dayNumber} />
        </aside>
      </div>

      {relatedCourses.length > 0 ? (
        <section className="section section-tight">
          <h2 className="section-title">다음에 이어서 볼 만한 과정</h2>
          <div className="course-list compact-list">
            {relatedCourses.map((item) => <CourseListItem key={item.id} course={item} compact />)}
          </div>
        </section>
      ) : null}
    </main>
  );
}
