export type BlockType = "text" | "image" | "spacer" | "divider" | "html";

interface BaseBlock {
  id: string;
  paddingTop: number;
  paddingBottom: number;
}

export interface TextBlock extends BaseBlock {
  type: "text";
  content: string;
  fontSize: number;
  color: string;
  align: "left" | "center" | "right";
  bold: boolean;
}

export interface ImageBlock extends BaseBlock {
  type: "image";
  src: string;
  alt: string;
  href: string;
  width: number;
  align: "left" | "center" | "right";
}

export interface SpacerBlock extends BaseBlock {
  type: "spacer";
  height: number;
  color: string;
}

export interface DividerBlock extends BaseBlock {
  type: "divider";
  color: string;
  thickness: number;
}

export interface HtmlBlock extends BaseBlock {
  type: "html";
  name: string;
  html: string;
}

export type Block = TextBlock | ImageBlock | SpacerBlock | DividerBlock | HtmlBlock;

export interface EmailTemplate {
  subject: string;
  preheader: string;
  containerWidth: number;
  backgroundColor: string;
  blocks: Block[];
}

export const BLOCK_LABELS: Record<BlockType, string> = {
  text: "Text",
  image: "Image",
  spacer: "Spacer",
  divider: "Divider",
  html: "HTML Block",
};

export function createBlock(type: BlockType, id: string): Block {
  const base = { id, paddingTop: 10, paddingBottom: 10 };
  switch (type) {
    case "text":
      return {
        ...base,
        type,
        content: "Add your text here.",
        fontSize: 16,
        color: "#333333",
        align: "left",
        bold: false,
      };
    case "image":
      return {
        ...base,
        type,
        src: "",
        alt: "",
        href: "",
        width: 600,
        align: "center",
      };
    case "spacer":
      return { ...base, type, height: 20, paddingTop: 0, paddingBottom: 0, color: "#ffffff" };
    case "divider":
      return { ...base, type, color: "#dddddd", thickness: 1 };
    case "html":
      return {
        ...base,
        type,
        name: "New HTML Block",
        html: "<!-- Paste or swap in custom HTML here -->",
      };
  }
}

export function defaultTemplate(): EmailTemplate {
  return {
    subject: "",
    preheader: "",
    containerWidth: 600,
    backgroundColor: "#f4f4f4",
    blocks: [],
  };
}
