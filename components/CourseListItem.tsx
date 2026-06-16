import Link from "next/link";
import type { Course } from "@/data/courses";
import { getPrimaryPlan } from "@/lib/courseRepository";

export function CourseListItem({ course, compact = false }: { course: Course; compact?: boolean }) {
  const plan = getPrimaryPlan(course);
  const hasLessons = Boolean(plan?.days.length);
  const firstDayHref = plan?.days[0]
    ? `/course/${course.slug}/${plan.studyMode}/day-${plan.days[0].dayNumber}`
    : `/course/${course.slug}`;

  return (
    <article className={compact ? "course-list-item compact" : "course-list-item"}>
      <div className="course-list-main">
        <div className="meta-row">
          <span className="meta">{course.category}</span>
          <span className="meta">{course.difficulty}</span>
          <span className="meta">하루 10분</span>
        </div>
        <h3>{course.title}</h3>
        <p>{course.description}</p>
        {plan ? (
          <div className="course-list-info">
            <span>총 {plan.days.length}개 강의</span>
            <span>{plan.estimatedDays}일 과정</span>
            {plan.days.length === 0 ? <span className="course-status">학습 내용 추가 예정</span> : null}
          </div>
        ) : null}
      </div>
      <div className="course-list-actions">
        {hasLessons ? <Link className="btn btn-primary" href={firstDayHref}>시작하기</Link> : null}
        <Link className={hasLessons ? "btn" : "btn btn-primary"} href={`/course/${course.slug}`}>과정 보기</Link>
      </div>
    </article>
  );
}
