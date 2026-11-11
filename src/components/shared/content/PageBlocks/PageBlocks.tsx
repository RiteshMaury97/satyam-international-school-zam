import type { PageBlock } from "@/lib/page-content";

type PageBlocksProps = {
  blocks: PageBlock[];
  className?: string;
};

function RichText({ value }: { value: string }) {
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  const parts = value.split(pattern);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        const linkMatch = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(part);
        if (linkMatch) {
          return (
            <a
              key={index}
              href={linkMatch[2]}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-brand-deep underline"
            >
              {linkMatch[1]}
            </a>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

export function PageBlocks({ blocks, className = "" }: PageBlocksProps) {
  return (
    <div className={className}>
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return (
            <h2
              key={`${block.type}-${index}`}
              className="mt-8 text-2xl font-semibold leading-8 first:mt-0"
            >
              {block.text}
            </h2>
          );
        }
        if (block.type === "list") {
          return (
            <ul
              key={`${block.type}-${index}`}
              className="mt-4 list-disc space-y-2 pl-6 text-base font-normal leading-6 text-text-secondary"
            >
              {block.items.map((item, itemIndex) => (
                <li key={`${itemIndex}-${item}`}>{item}</li>
              ))}
            </ul>
          );
        }
        return (
          <p
            key={`${block.type}-${index}`}
            className="mt-4 whitespace-pre-line text-base font-normal leading-6 text-text-secondary"
          >
            {block.type === "richText" ? (
              <RichText value={block.text} />
            ) : (
              block.text
            )}
          </p>
        );
      })}
    </div>
  );
}
