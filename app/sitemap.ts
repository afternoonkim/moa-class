import type { MetadataRoute } from "next";
import { getSearchableSitemapEntries } from "@/lib/courseRepository";
import { getSiteUrl } from "@/lib/seo";

// DB에 새 강의 데이터가 들어오면 60초 안에 sitemap에 반영합니다.
// 단, 강의가 없는 빈 주제와 block이 없는 빈 Day는 검색엔진 제출 대상에서 제외합니다.
export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();
  const searchableCourses = await getSearchableSitemapEntries();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/courses`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  const courseRoutes: MetadataRoute.Sitemap = searchableCourses.flatMap((course) => [
    {
      url: `${baseUrl}/course/${course.slug}`,
      lastModified: course.lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
    ...course.days.map((day) => ({
      url: `${baseUrl}/course/${course.slug}/${day.studyMode}/day-${day.dayNumber}`,
      lastModified: day.lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.72,
    })),
  ]);

  return [...staticRoutes, ...courseRoutes];
}
