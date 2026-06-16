"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

type CourseSummary = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  difficulty: string;
  estimatedDays: number;
  dayCount: number;
  firstDayHref: string;
  keywords: string;
};

function normalize(value: string) {
  return value.toLowerCase().replace(/\s+/g, "").trim();
}

export function CourseExplorer({ courses }: { courses: CourseSummary[] }) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("전체");

  const categories = useMemo(() => ["전체", ...Array.from(new Set(courses.map((course) => course.category)))], [courses]);

  useEffect(() => {
    const initialCategory = searchParams.get("category");
    const initialQuery = searchParams.get("q");
    if (initialCategory && categories.includes(initialCategory)) {
      setCategory(initialCategory);
    }
    if (initialQuery) {
      setQuery(initialQuery);
    }
  }, [categories, searchParams]);
  const normalizedQuery = normalize(query);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchCategory = category === "전체" || course.category === category;
      const haystack = normalize(`${course.title} ${course.description} ${course.category} ${course.difficulty} ${course.keywords}`);
      const matchQuery = !normalizedQuery || haystack.includes(normalizedQuery);
      return matchCategory && matchQuery;
    });
  }, [category, courses, normalizedQuery]);

  return (
    <section className="course-explorer" aria-label="과정 검색과 필터">
      <div className="search-panel">
        <label className="search-label" htmlFor="course-search">배우고 싶은 주제를 검색해보세요</label>
        <input
          id="course-search"
          className="course-search-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="예: 공부 습관, 영어 문법, 한국사, 대출"
        />
      </div>

      <div className="category-chip-row category-chip-row-spaced" aria-label="카테고리 필터">
        {categories.map((item) => (
          <button
            type="button"
            key={item}
            className={item === category ? "category-chip active" : "category-chip"}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="result-head">
        <strong>{filteredCourses.length}개 과정</strong>
        <span>하루 10분 과정만 보여드립니다.</span>
      </div>

      {filteredCourses.length > 0 ? (
        <div className="course-list">
          {filteredCourses.map((course) => (
            <article className="course-list-item" key={course.id}>
              <div className="course-list-main">
                <div className="meta-row">
                  <span className="meta">{course.category}</span>
                  <span className="meta">{course.difficulty}</span>
                  <span className="meta">하루 10분</span>
                </div>
                <h3>{course.title}</h3>
                <p>{course.description}</p>
                <div className="course-list-info">
                  <span>총 {course.dayCount}개 강의</span>
                  <span>{course.estimatedDays}일 과정</span>
                  {course.dayCount === 0 ? <span className="course-status">학습 내용 추가 예정</span> : null}
                </div>
              </div>
              <div className="course-list-actions">
                {course.dayCount > 0 ? <Link className="btn btn-primary" href={course.firstDayHref}>시작하기</Link> : null}
                <Link className={course.dayCount > 0 ? "btn" : "btn btn-primary"} href={`/course/${course.slug}`}>과정 보기</Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>검색 결과가 없습니다.</h2>
          <p>다른 표현으로 검색해보세요. 예: 영어, 공부법, 한국사, 수학</p>
          <button type="button" className="btn" onClick={() => { setQuery(""); setCategory("전체"); }}>전체 과정 보기</button>
        </div>
      )}
    </section>
  );
}
