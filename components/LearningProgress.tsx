"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type LastViewed = {
  courseSlug: string;
  courseTitle: string;
  dayNumber: number;
  dayTitle: string;
  href: string;
  viewedAt: string;
};

type DaySummary = {
  dayNumber: number;
  title: string;
  href: string;
  summary?: string;
};

type CompletedDays = Record<string, number[]>;

const LAST_VIEWED_KEY = "moa:lastViewed";
const RECENT_VIEWED_KEY = "moa:recentViewed";
const COMPLETED_DAYS_KEY = "moa:completedDays";
const MAX_RECENT_ITEMS = 5;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function getCompletedSet(courseSlug: string) {
  const completed = readJson<CompletedDays>(COMPLETED_DAYS_KEY, {});
  return new Set(completed[courseSlug] ?? []);
}

function emitProgressUpdated() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("moa-progress-updated"));
}

function toggleCompletedDay(courseSlug: string, dayNumber: number) {
  const completed = readJson<CompletedDays>(COMPLETED_DAYS_KEY, {});
  const next = new Set(completed[courseSlug] ?? []);
  if (next.has(dayNumber)) {
    next.delete(dayNumber);
  } else {
    next.add(dayNumber);
  }
  completed[courseSlug] = Array.from(next).sort((a, b) => a - b);
  writeJson(COMPLETED_DAYS_KEY, completed);
  emitProgressUpdated();
  return next.has(dayNumber);
}

function saveRecentViewed(item: LastViewed) {
  const current = readJson<LastViewed[]>(RECENT_VIEWED_KEY, []);
  const withoutSameCourse = current.filter((recent) => recent.courseSlug !== item.courseSlug);
  writeJson(RECENT_VIEWED_KEY, [item, ...withoutSameCourse].slice(0, MAX_RECENT_ITEMS));
}

export function ContinueLearning() {
  const [items, setItems] = useState<LastViewed[]>([]);

  useEffect(() => {
    setItems(readJson<LastViewed[]>(RECENT_VIEWED_KEY, []));
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="section section-tight">
      <div className="container continue-panel">
        <div className="section-head compact-head">
          <div>
            <span className="badge">오늘 이어서 학습하기</span>
            <h2 className="section-title">최근 보던 강의를 바로 이어가세요</h2>
            <p className="section-desc">최근 학습한 과정 최대 5개를 이곳에서 바로 열 수 있습니다.</p>
          </div>
        </div>
        <div className="continue-list">
          {items.map((item) => (
            <Link className="continue-link" href={item.href} key={`${item.courseSlug}-${item.dayNumber}`}>
              <span>{item.courseTitle}</span>
              <strong>Day {item.dayNumber}. {item.dayTitle}</strong>
              <em>이어서 보기</em>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function RecentLearning() {
  const [items, setItems] = useState<LastViewed[]>([]);

  useEffect(() => {
    setItems(readJson<LastViewed[]>(RECENT_VIEWED_KEY, []));
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="section section-tight">
      <div className="container">
        <div className="section-head compact-head">
          <div>
            <h2 className="section-title">최근 학습한 과정</h2>
            <p className="section-desc">자주 보던 과정은 여기서 바로 이어볼 수 있습니다.</p>
          </div>
        </div>
        <div className="recent-list">
          {items.map((item) => (
            <Link className="recent-link" href={item.href} key={`${item.courseSlug}-${item.dayNumber}`}>
              <span>{item.courseTitle}</span>
              <strong>Day {item.dayNumber}. {item.dayTitle}</strong>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CourseProgressPanel({ courseSlug, days }: { courseSlug: string; days: DaySummary[] }) {
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const [lastViewed, setLastViewed] = useState<LastViewed | null>(null);

  useEffect(() => {
    const refresh = () => {
      setCompleted(getCompletedSet(courseSlug));
      setLastViewed(readJson<LastViewed | null>(LAST_VIEWED_KEY, null));
    };
    refresh();
    window.addEventListener("moa-progress-updated", refresh);
    return () => window.removeEventListener("moa-progress-updated", refresh);
  }, [courseSlug]);

  const completedCount = completed.size;
  const totalCount = days.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const nextDay = days.find((day) => !completed.has(day.dayNumber)) ?? days[0];
  const continueHref = lastViewed?.courseSlug === courseSlug ? lastViewed.href : nextDay?.href;
  const continueLabel = completedCount > 0 || lastViewed?.courseSlug === courseSlug ? "이어서 학습하기" : "Day 1 시작하기";

  return (
    <div className="progress-panel panel">
      <div className="progress-panel-head">
        <div>
          <span className="badge">내 학습 기록</span>
          <h2>{completedCount > 0 ? `${completedCount}개를 완료했어요` : "오늘 하나만 시작해보세요"}</h2>
          <p>총 {totalCount}개 강의 중 {completedCount}개 완료</p>
        </div>
        <strong>{progress}%</strong>
      </div>
      <div className="progress-bar" aria-label={`학습 진행률 ${progress}%`}>
        <span style={{ width: `${progress}%` }} />
      </div>
      {continueHref ? <Link className="btn btn-primary btn-full" href={continueHref}>{continueLabel}</Link> : null}
    </div>
  );
}

export function LearningTracker({
  courseSlug,
  courseTitle,
  dayNumber,
  dayTitle,
  href,
}: {
  courseSlug: string;
  courseTitle: string;
  dayNumber: number;
  dayTitle: string;
  href: string;
  nextHref?: string;
}) {
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const lastViewed: LastViewed = {
      courseSlug,
      courseTitle,
      dayNumber,
      dayTitle,
      href,
      viewedAt: new Date().toISOString(),
    };
    writeJson(LAST_VIEWED_KEY, lastViewed);
    saveRecentViewed(lastViewed);
    setCompleted(getCompletedSet(courseSlug).has(dayNumber));
  }, [courseSlug, courseTitle, dayNumber, dayTitle, href]);

  const handleComplete = () => {
    setCompleted(toggleCompletedDay(courseSlug, dayNumber));
  };

  return (
    <div className="completion-card">
      <div>
        <h2>{completed ? "오늘 학습을 완료했어요" : "여기까지 읽었다면 완료해보세요"}</h2>
        <p>{completed ? "실수로 눌렀다면 완료 취소를 누르면 됩니다." : "완료 기록은 현재 사용하는 브라우저에 저장됩니다. 다음에 들어와도 이어서 볼 수 있어요."}</p>
      </div>
      <div className="completion-actions">
        <button type="button" className={completed ? "btn btn-cancel" : "btn btn-primary"} onClick={handleComplete}>
          {completed ? "완료 취소" : "오늘 학습 완료"}
        </button>
      </div>
    </div>
  );
}

export function DayProgressList({ courseSlug, days, currentDayNumber }: { courseSlug: string; days: DaySummary[]; currentDayNumber: number }) {
  const [completed, setCompleted] = useState<Set<number>>(new Set());

  useEffect(() => {
    const refresh = () => setCompleted(getCompletedSet(courseSlug));
    refresh();
    window.addEventListener("moa-progress-updated", refresh);
    return () => window.removeEventListener("moa-progress-updated", refresh);
  }, [courseSlug]);

  return (
    <div className="day-list">
      {days.map((day) => {
        const isActive = day.dayNumber === currentDayNumber;
        const isCompleted = completed.has(day.dayNumber);
        return (
          <Link className={["day-link", isActive ? "active" : "", isCompleted ? "completed" : ""].filter(Boolean).join(" ")} key={day.dayNumber} href={day.href}>
            <span>{isCompleted ? "✓ 완료" : `Day ${day.dayNumber}`}</span>
            <strong>{day.title}</strong>
          </Link>
        );
      })}
    </div>
  );
}

export function CourseDayProgressList({ courseSlug, days }: { courseSlug: string; days: DaySummary[] }) {
  const [completed, setCompleted] = useState<Set<number>>(new Set());

  useEffect(() => {
    const refresh = () => setCompleted(getCompletedSet(courseSlug));
    refresh();
    window.addEventListener("moa-progress-updated", refresh);
    return () => window.removeEventListener("moa-progress-updated", refresh);
  }, [courseSlug]);

  return (
    <div className="preview-day-list full-day-list">
      {days.map((day) => {
        const isCompleted = completed.has(day.dayNumber);
        return (
          <Link key={day.dayNumber} className={isCompleted ? "preview-day-link completed" : "preview-day-link"} href={day.href}>
            <span>{isCompleted ? "✓ 완료" : `Day ${day.dayNumber}`}</span>
            <strong>{day.title}</strong>
            {day.summary ? <small>{day.summary}</small> : null}
          </Link>
        );
      })}
    </div>
  );
}
