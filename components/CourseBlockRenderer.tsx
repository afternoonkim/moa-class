import type { CourseBlock, CourseBlockContent, QuizItem } from "@/data/courses";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isQuizItem(value: unknown): value is QuizItem {
  return isRecord(value) && typeof value.question === "string" && typeof value.answer === "string";
}

function isQuizArray(content: unknown): content is QuizItem[] {
  return Array.isArray(content) && content.length > 0 && content.every(isQuizItem);
}

function getTextContent(content: CourseBlockContent): string | null {
  if (typeof content === "string") return content;
  if (isRecord(content) && typeof content.text === "string") return content.text;
  return null;
}

function getListContent(content: CourseBlockContent): string[] | null {
  if (Array.isArray(content) && !isQuizArray(content)) {
    return content.filter((item): item is string => typeof item === "string");
  }

  if (isRecord(content) && Array.isArray(content.items)) {
    return content.items.filter((item): item is string => typeof item === "string");
  }

  return null;
}

function getQuizContent(content: CourseBlockContent): QuizItem[] | null {
  if (isQuizArray(content)) return content;

  if (isRecord(content) && Array.isArray(content.questions) && content.questions.every(isQuizItem)) {
    return content.questions;
  }

  return null;
}

function blockClass(type: CourseBlock["type"]) {
  const map: Partial<Record<CourseBlock["type"], string>> = {
    highlight: "block-highlight",
    example: "block-example",
    warning: "block-warning",
    tip: "block-tip",
    story: "block-story",
    summary: "block-summary",
    next: "block-next",
  };
  return `block ${map[type] ?? ""}`;
}

export function CourseBlockRenderer({ block }: { block: CourseBlock }) {
  const textContent = getTextContent(block.content);
  const listContent = getListContent(block.content);
  const quizContent = getQuizContent(block.content);

  return (
    <section className={blockClass(block.type)}>
      {block.title ? <h2>{block.title}</h2> : null}

      {textContent ? <p>{textContent}</p> : null}

      {listContent && listContent.length > 0 ? (
        <ul>
          {listContent.map((item, index) => (
            <li key={`${item}-${index}`}>{item}</li>
          ))}
        </ul>
      ) : null}

      {quizContent && quizContent.length > 0 ? (
        <div>
          {quizContent.map((quiz, index) => (
            <div className="quiz-item" key={`${quiz.question}-${index}`}>
              <strong>Q{index + 1}. {quiz.question}</strong>
              <p>A. {quiz.answer}</p>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
