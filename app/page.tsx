import type { Metadata } from "next";
import Link from "next/link";
import { ContinueLearning } from "@/components/LearningProgress";
import { CourseListItem } from "@/components/CourseListItem";
import { HomeCourseSearch } from "@/components/HomeCourseSearch";
import { getCourses, getFeaturedCourses } from "@/lib/courseRepository";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "MOA CLASS | 하루 10분 기초 학습",
  description: "하루 10분씩 부담 없이 필요한 기초 지식을 배울 수 있는 모바일 중심 학습 플랫폼입니다.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "MOA CLASS | 하루 10분 기초 학습",
    description: "필요한 주제를 하루 10분씩 읽고 복습하는 모바일 중심 학습 플랫폼입니다.",
    url: "/",
    type: "website",
    siteName: "MOA CLASS",
  },
};

export default async function HomePage() {
  const [allCourses, featuredCourses] = await Promise.all([getCourses(), getFeaturedCourses(5)]);
  const categories = Array.from(new Set(allCourses.map((course) => course.category))).slice(0, 8);

  return (
    <main>
      <section className="hero hero-simple">
        <div className="container hero-full">
          <span className="badge">하루 10분 학습</span>
          <h1>오늘 하나만 배워도 충분합니다.</h1>
          <p>필요한 주제를 검색하고, 모바일에서 하루 10분씩 읽고 복습하세요.</p>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container">
          <HomeCourseSearch categories={categories} />
        </div>
      </section>

      <ContinueLearning />

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 className="section-title">지금 시작하기 좋은 과정</h2>
              <p className="section-desc">처음 들어와도 바로 읽을 수 있는 기초 과정입니다.</p>
            </div>
            <Link className="text-link" href="/courses">전체 과정 보기</Link>
          </div>
          <div className="course-list compact-list">
            {featuredCourses.map((course) => <CourseListItem key={course.id} course={course} compact />)}
          </div>
        </div>
      </section>

      <section id="how" className="section">
        <div className="container">
          <h2 className="section-title">이렇게 학습합니다</h2>
          <div className="simple-steps">
            <div><strong>1</strong><span>주제를 검색합니다.</span></div>
            <div><strong>2</strong><span>하루 10분 강의를 읽습니다.</span></div>
            <div><strong>3</strong><span>완료 버튼을 누르면 다음에 이어서 볼 수 있습니다.</span></div>
          </div>
        </div>
      </section>
    </main>
  );
}
