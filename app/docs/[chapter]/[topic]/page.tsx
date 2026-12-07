import { DocsReader } from "../../reader";

export default function TopicPage({ topicId }: { topicId: string }) {
  return <DocsReader topicId={topicId} />;
}
