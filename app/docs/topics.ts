import chapters from "./catalog.json";

export const pages = chapters.flatMap(chapter => chapter.topics.map(topic => ({
  ...topic, chapter, href: `/docs/${chapter.slug}/${topic.slug}`,
})));
