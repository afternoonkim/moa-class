import Link from "next/link";
import type { Course } from "@/data/courses";
import { getPrimaryPlan } from "@/lib/courseRepository";

export function CourseCard({ course }: { course: Course }) {
  const plan = getPrimaryPlan(course);
  const hasLessons = Boolean(plan?.days.length);
  const firstDayHref = plan?.days[0]
    ? `/course/${course.slug}/${plan.studyMode}/day-${plan.days[0].dayNumber}`
    : `/course/${course.slug}`;

  return (
    <article className="card course-card">
      <div className="meta-row">
        <span className="meta">{course.category}</span>
        <span className="meta">{course.difficulty}</span>
      </div>
      <h3>{course.title}</h3>
      <p>{course.description}</p>
      {plan ? (
        <div className="course-card-info">
          <span>하루 10분</span>
          <span>{plan.days.length}개 강의</span>
          <span>{plan.estimatedDays}일 과정</span>
          {plan.days.length === 0 ? <span className="course-status">학습 내용 추가 예정</span> : null}
        </div>
      ) : null}
      <Link className="btn btn-primary" href={firstDayHref}>{hasLessons ? "시작하기" : "과정 보기"}</Link>
    </article>
  );
}
