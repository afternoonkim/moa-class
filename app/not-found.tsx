import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container page-hero">
      <h1>페이지를 찾을 수 없습니다</h1>
      <p className="section-desc">요청하신 과정이나 강의가 아직 준비되지 않았습니다.</p>
      <Link className="btn btn-primary" href="/courses">전체 과정 보기</Link>
    </main>
  );
}
