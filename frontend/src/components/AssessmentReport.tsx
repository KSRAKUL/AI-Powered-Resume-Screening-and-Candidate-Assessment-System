import { parseReport, type Block } from "@/lib/markdown";

/** Renders **bold** and drops `code` marks. */
function InlineText({ text }: { text: string }) {
  return text
    .replaceAll("`", "")
    .split("**")
    .map((part, index) =>
      index % 2 === 1 ? (
        <strong key={index} className="font-semibold">
          {part}
        </strong>
      ) : (
        part
      ),
    );
}

function ReportBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "heading":
      return (
        <h3 className="font-medium">
          <InlineText text={block.text} />
        </h3>
      );
    case "quote":
      return (
        <blockquote className="rounded-md bg-sunken px-4 py-3">
          <InlineText text={block.text} />
        </blockquote>
      );
    case "paragraph":
      return (
        <p>
          <InlineText text={block.text} />
        </p>
      );
    default: {
      const List = block.type === "bullets" ? "ul" : "ol";
      return (
        <List className={`space-y-2 pl-5 marker:text-accent ${block.type === "bullets" ? "list-disc" : "list-decimal"}`}>
          {block.items.map((item, index) => (
            <li key={index} className="pl-1">
              <InlineText text={item} />
            </li>
          ))}
        </List>
      );
    }
  }
}

export default function AssessmentReport({ content }: { content: string }) {
  // The classification is shown above the report.
  const sections = parseReport(content).filter((section) => section.title !== "Fit Classification");

  return (
    <article className="space-y-6">
      {sections.map((section, index) => (
        <section key={index}>
          {section.title && <h2 className="mb-2 font-semibold">{section.title}</h2>}
          <div className="max-w-[70ch] space-y-3 leading-relaxed">
            {section.blocks.map((block, blockIndex) => (
              <ReportBlock key={blockIndex} block={block} />
            ))}
          </div>
        </section>
      ))}
    </article>
  );
}
