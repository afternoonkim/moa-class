import type { Course, CourseDay, CoursePlan } from "@/data/courses";
import { PRIMARY_STUDY_MODE } from "@/lib/courseRepository";

const DEFAULT_SITE_URL = "https://moaclass.kr";
const SITE_NAME = "MOA CLASS";

export function getSiteUrl() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL;
  return siteUrl.replace(/\/$/, "");
}

export function getCanonicalUrl(path = "/") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${getSiteUrl()}${normalizedPath}`;
}

function compactText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export function createMetaDescription(value: string, maxLength = 145) {
  const text = compactText(value);
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trim()}…`;
}

export function createCourseTitle(course: Course, plan?: CoursePlan) {
  const days = plan?.estimatedDays ? `${plan.estimatedDays}일 과정` : "하루 10분 과정";
  return `${course.title} ${days}`;
}

export function createCourseDescription(course: Course, plan?: CoursePlan) {
  const source = plan?.description || course.description;
  return createMetaDescription(`${course.title}. ${source}`);
}

export function createDayTitle(course: Course, _plan: CoursePlan, day: CourseDay) {
  return `${day.title} | ${course.title} Day ${day.dayNumber}`;
}

export function createDayDescription(course: Course, _plan: CoursePlan, day: CourseDay) {
  return createMetaDescription(`${course.title} Day ${day.dayNumber}. ${day.summary} 하루 10분 학습으로 핵심 개념과 실습, 복습 질문까지 확인합니다.`);
}

export function createFaqSchema(day: CourseDay) {
  const quizBlock = day.blocks.find((block) => block.type === "quiz");
  if (!quizBlock || !Array.isArray(quizBlock.content)) return null;

  const questions = quizBlock.content
    .filter((item) => typeof item === "object" && "question" in item && "answer" in item)
    .map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    }));

  if (questions.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions,
  };
}

export function createBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function createCourseBreadcrumbSchema(course: Course) {
  return createBreadcrumbSchema([
    { name: SITE_NAME, url: getCanonicalUrl("/") },
    { name: "전체 과정", url: getCanonicalUrl("/courses") },
    { name: course.category, url: getCanonicalUrl(`/courses?category=${encodeURIComponent(course.category)}`) },
    { name: course.title, url: getCanonicalUrl(`/course/${course.slug}`) },
  ]);
}

export function createDayBreadcrumbSchema(course: Course, day: CourseDay) {
  return createBreadcrumbSchema([
    { name: SITE_NAME, url: getCanonicalUrl("/") },
    { name: "전체 과정", url: getCanonicalUrl("/courses") },
    { name: course.title, url: getCanonicalUrl(`/course/${course.slug}`) },
    { name: `Day ${day.dayNumber}`, url: getCanonicalUrl(`/course/${course.slug}/${PRIMARY_STUDY_MODE}/day-${day.dayNumber}`) },
  ]);
}
