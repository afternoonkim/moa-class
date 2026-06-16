import type { Metadata } from "next";
import { Suspense } from "react";
import { CourseExplorer } from "@/components/CourseExplorer";
import { getCourses, getPrimaryPlan } from "@/lib/courseRepository";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "전체 과정",
  description: "하루 10분씩 부담 없이 배울 수 있는 기초 학습 과정을 검색하고 시작해보세요.",
  alternates: {
    canonical: "/courses",
  },
  openGraph: {
    title: "전체 과정 | MOA CLASS",
    description: "공부법, 금융 생활, 투자 기초 등 하루 10분씩 읽고 복습할 수 있는 기초 과정을 찾아보세요.",
    url: "/courses",
    type: "website",
    siteName: "MOA CLASS",
  },
};

export default async function CoursesPage() {
  const courses = await getCourses();
  const courseSummaries = courses.map((course) => {
    const plan = getPrimaryPlan(course);
    const firstDay = plan?.days[0];

    return {
      id: course.id,
      title: course.title,
      slug: course.slug,
      description: course.description,
      category: course.category,
      difficulty: course.difficulty,
      estimatedDays: plan?.estimatedDays ?? 0,
      dayCount: plan?.days.length ?? 0,
      firstDayHref: firstDay ? `/course/${course.slug}/${plan?.studyMode}/day-${firstDay.dayNumber}` : `/course/${course.slug}`,
      keywords: `${course.title} ${course.description} ${course.category} ${course.difficulty}`,
    };
  });

  return (
    <main className="container page-hero">
      <div className="breadcrumb">홈 / 전체 과정</div>
      <span className="badge">하루 10분 과정</span>
      <h1>배우고 싶은 주제를 찾아보세요</h1>
      <p className="section-desc">
        긴 설명을 둘러볼 필요 없이 검색하고 바로 시작하세요. 각 과정은 모바일에서 하루 10분씩 읽고 복습할 수 있게 구성했습니다.
      </p>
      <Suspense fallback={<div className="panel section-panel">과정을 불러오는 중입니다.</div>}><CourseExplorer courses={courseSummaries} /></Suspense>
    </main>
  );
}
