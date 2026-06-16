import Link from "next/link";

export function Header() {
  return (
    <header className="header">
      <div className="container header-inner">
        <Link href="/" className="logo" aria-label="MOA CLASS 홈">
          <span className="logo-mark">MOA</span>
          <span>MOA CLASS</span>
        </Link>
        <nav className="nav" aria-label="주요 메뉴">
          <Link href="/courses">주제 찾기</Link>
          <Link href="/#how">학습 방법</Link>
        </nav>
      </div>
    </header>
  );
}
