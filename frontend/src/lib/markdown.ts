/** A small parser for the subset of markdown the model writes. */

export type Block =
  | { type: "heading" | "quote" | "paragraph"; text: string }
  | { type: "bullets" | "numbers"; items: string[] };

export interface Section {
  title: string;
  blocks: Block[];
}

export function parseReport(markdown: string): Section[] {
  const sections: Section[] = [];
  let title = "";
  let lines: string[] = [];

  const finish = () => {
    const blocks = parseBlocks(lines);
    if (blocks.length > 0) sections.push({ title, blocks });
    lines = [];
  };

  for (const line of markdown.split(/\r?\n/)) {
    const heading = line.match(/^##?\s+(.*)$/);
    if (heading) {
      finish();
      title = heading[1].replace(/\*\*|:$/g, "").trim();
    } else {
      lines.push(line);
    }
  }
  finish();
  return sections;
}

function parseBlocks(lines: string[]): Block[] {
  const blocks: Block[] = [];

  const addItem = (type: "bullets" | "numbers", item: string) => {
    const last = blocks.at(-1);
    if (last?.type === type) last.items.push(item);
    else blocks.push({ type, items: [item] });
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || /^(-{3,}|\*{3,})$/.test(line)) continue;

    const heading = line.match(/^#{3,}\s+(.*)$/);
    const bullet = line.match(/^[-*•]\s+(.*)$/);
    const number = line.match(/^\d+[.)]\s+(.*)$/);
    const quote = line.match(/^>\s*(.*)$/);

    if (heading) blocks.push({ type: "heading", text: heading[1] });
    else if (bullet) addItem("bullets", bullet[1]);
    else if (number) addItem("numbers", number[1]);
    else if (quote) blocks.push({ type: "quote", text: quote[1] });
    else blocks.push({ type: "paragraph", text: line });
  }
  return blocks;
}
