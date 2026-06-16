import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseListItem } from "@/components/CourseListItem";
import { CourseDayProgressList, CourseProgressPanel } from "@/components/LearningProgress";
import { getCourseBySlugFromRepository, getPrimaryPlan, getRelatedCourses } from "@/lib/courseRepository";
import { createCourseBreadcrumbSchema, createCourseDescription, createCourseTitle, getCanonicalUrl } from "@/lib/seo";

// 하루 10분 과정만 운영합니다. URL의 /10m/ 구조는 기존 링크 호환을 위해 유지합니다.
export const revalidate = 60;
export const dynamicParams = true;
type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  // DB에 새 과정이 추가되어도 재배포 없이 /course/[slug]가 열리도록 온디맨드 생성합니다.
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlugFromRepository(slug);
  if (!course) {
    return {
      robots: { index: false, follow: false },
    };
  }

  const plan = getPrimaryPlan(course);
  const hasLessons = Boolean(plan?.days.length);
  const title = createCourseTitle(course, plan);
  const description = createCourseDescription(course, plan);
  const canonical = `/course/${course.slug}`;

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
      index: hasLessons,
      follow: true,
    },
  };
}

export default async function CourseDetailPage({ params }: Props) {
  const { slug } = await params;
  const [course, relatedCourses] = await Promise.all([
    getCourseBySlugFromRepository(slug),
    getRelatedCourses(slug, 3),
  ]);

  if (!course) notFound();

  const plan = getPrimaryPlan(course);
  if (!plan) notFound();

  const daySummaries = plan.days.map((day) => ({
    dayNumber: day.dayNumber,
    title: day.title,
    summary: day.summary,
    href: `/course/${course.slug}/${plan.studyMode}/day-${day.dayNumber}`,
  }));
  const hasLessons = daySummaries.length > 0;
  const breadcrumbSchema = createCourseBreadcrumbSchema(course);

  return (
    <main className="container page-hero">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="breadcrumb"><Link href="/">홈</Link> / <Link href="/courses">전체 과정</Link> / {course.title}</div>
      <span className="badge">{course.category} · 하루 10분</span>
      <h1>{course.title}</h1>
      <p className="section-desc">{course.description}</p>

      {hasLessons ? (
        <>
          <section className="section section-tight">
            <CourseProgressPanel courseSlug={course.slug} days={daySummaries} />
          </section>

          <section className="section section-tight">
            <h2 className="section-title">10분 학습 순서</h2>
            <p className="section-desc">
              한 번에 많이 보려고 하지 않아도 됩니다. 오늘은 하나만 읽고, 복습 질문까지 확인해보세요.
            </p>
            <CourseDayProgressList courseSlug={course.slug} days={daySummaries} />
          </section>
        </>
      ) : (
        <section className="section section-tight">
          <div className="empty-state empty-course-state">
            <h2>아직 학습 내용이 추가되지 않은 주제입니다.</h2>
            <p>{plan.estimatedDays}일 과정으로 다룰 예정입니다. 먼저 완성된 다른 하루 10분 과정을 둘러볼 수 있습니다.</p>
            <Link className="btn btn-primary" href="/courses">전체 과정 보기</Link>
          </div>
        </section>
      )}

      {relatedCourses.length > 0 ? (
        <section className="section section-tight">
          <h2 className="section-title">함께 보면 좋은 과정</h2>
          <div className="course-list compact-list">
            {relatedCourses.map((item) => <CourseListItem key={item.id} course={item} compact />)}
          </div>
        </section>
      ) : null}
    </main>
  );
}
