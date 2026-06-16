"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function HomeCourseSearch({ categories = [] }: { categories?: string[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/courses?q=${encodeURIComponent(trimmed)}`);
      return;
    }
    router.push("/courses");
  };

  return (
    <div className="home-discovery-panel">
      <form className="home-search" onSubmit={handleSubmit} role="search" aria-label="학습 주제 검색">
        <label htmlFor="home-course-search">배우고 싶은 주제를 찾아보세요</label>
        <div className="home-search-row">
          <input
            id="home-course-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="예: 공부 습관, 영어 문법, 한국사, 대출"
          />
          <button type="submit" className="btn btn-primary">검색</button>
        </div>
        <p>검색하거나 관심 분야를 눌러 Day 1부터 바로 시작할 수 있어요.</p>
      </form>

      {categories.length > 0 ? (
        <div className="home-category-filter" aria-label="관심 분야 바로가기">
          <span>관심 분야</span>
          <div className="category-chip-row">
            {categories.map((category) => (
              <Link key={category} className="category-chip" href={`/courses?category=${encodeURIComponent(category)}`}>
                {category}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
