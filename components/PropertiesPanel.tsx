"use client";

import { Block, EmailTemplate } from "@/lib/types";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-gray-500">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-md border border-gray-300 px-2.5 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500";

function AlignSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
      <option value="left">Left</option>
      <option value="center">Center</option>
      <option value="right">Right</option>
    </select>
  );
}

type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> };

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const eyeDropperSupported = typeof window !== "undefined" && "EyeDropper" in window;

  const pickColor = async () => {
    const EyeDropper = (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper;
    if (!EyeDropper) return;
    try {
      const result = await new EyeDropper().open();
      onChange(result.sRGBHex);
    } catch {
      // user cancelled the pick
    }
  };

  return (
    <Field label={label}>
      <div className="flex gap-1.5">
        <input
          type="color"
          className="h-9 w-full rounded-md border border-gray-300 p-1"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        {eyeDropperSupported && (
          <button
            type="button"
            onClick={pickColor}
            title="Pick a color from your screen"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-gray-300 text-base leading-none hover:bg-gray-50"
          >
            💧
          </button>
        )}
      </div>
    </Field>
  );
}

function PaddingFields({
  block,
  onChange,
}: {
  block: Block;
  onChange: (patch: Partial<Block>) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Field label="Padding top (px)">
        <input
          type="number"
          className={inputClass}
          value={block.paddingTop}
          onChange={(e) => onChange({ paddingTop: Number(e.target.value) })}
        />
      </Field>
      <Field label="Padding bottom (px)">
        <input
          type="number"
          className={inputClass}
          value={block.paddingBottom}
          onChange={(e) => onChange({ paddingBottom: Number(e.target.value) })}
        />
      </Field>
    </div>
  );
}

function BlockFields({
  block,
  onChange,
}: {
  block: Block;
  onChange: (patch: Partial<Block>) => void;
}) {
  switch (block.type) {
    case "text":
      return (
        <>
          <Field label="Content">
            <textarea
              className={inputClass}
              rows={5}
              value={block.content}
              onChange={(e) => onChange({ content: e.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Font size (px)">
              <input
                type="number"
                className={inputClass}
                value={block.fontSize}
                onChange={(e) => onChange({ fontSize: Number(e.target.value) })}
              />
            </Field>
            <Field label="Color">
              <input
                type="color"
                className="h-9 w-full rounded-md border border-gray-300 p-1"
                value={block.color}
                onChange={(e) => onChange({ color: e.target.value })}
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Align">
              <AlignSelect value={block.align} onChange={(v) => onChange({ align: v as "left" | "center" | "right" })} />
            </Field>
            <Field label="Bold">
              <label className="flex h-9 items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={block.bold}
                  onChange={(e) => onChange({ bold: e.target.checked })}
                />
                Bold text
              </label>
            </Field>
          </div>
        </>
      );

    case "image":
      return (
        <>
          <Field label="Image URL">
            <input
              type="text"
              className={inputClass}
              placeholder="https://example.com/image.png"
              value={block.src}
              onChange={(e) => onChange({ src: e.target.value })}
            />
          </Field>
          <Field label="Alt text">
            <input
              type="text"
              className={inputClass}
              value={block.alt}
              onChange={(e) => onChange({ alt: e.target.value })}
            />
          </Field>
          <Field label="Link URL (optional)">
            <input
              type="text"
              className={inputClass}
              placeholder="https://example.com"
              value={block.href}
              onChange={(e) => onChange({ href: e.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Width (px)">
              <input
                type="number"
                className={inputClass}
                value={block.width}
                onChange={(e) => onChange({ width: Number(e.target.value) })}
              />
            </Field>
            <Field label="Align">
              <AlignSelect value={block.align} onChange={(v) => onChange({ align: v as "left" | "center" | "right" })} />
            </Field>
          </div>
        </>
      );

    case "spacer":
      return (
        <div className="grid grid-cols-2 gap-2">
          <Field label="Height (px)">
            <input
              type="number"
              className={inputClass}
              value={block.height}
              onChange={(e) => onChange({ height: Number(e.target.value) })}
            />
          </Field>
          <ColorField
            label="Color"
            value={block.color}
            onChange={(color) => onChange({ color })}
          />
        </div>
      );

    case "divider":
      return (
        <div className="grid grid-cols-2 gap-2">
          <Field label="Color">
            <input
              type="color"
              className="h-9 w-full rounded-md border border-gray-300 p-1"
              value={block.color}
              onChange={(e) => onChange({ color: e.target.value })}
            />
          </Field>
          <Field label="Thickness (px)">
            <input
              type="number"
              className={inputClass}
              value={block.thickness}
              onChange={(e) => onChange({ thickness: Number(e.target.value) })}
            />
          </Field>
        </div>
      );

    case "html":
      return (
        <>
          <Field label="Block name">
            <input
              type="text"
              className={inputClass}
              value={block.name}
              onChange={(e) => onChange({ name: e.target.value })}
            />
          </Field>
          <Field label="HTML content">
            <textarea
              className={`${inputClass} font-mono text-xs`}
              rows={12}
              spellCheck={false}
              value={block.html}
              onChange={(e) => onChange({ html: e.target.value })}
            />
          </Field>
          <p className="text-xs text-gray-400">
            This block&apos;s HTML is dropped into the exported template as-is. Rename it so you
            can find and swap it out later, e.g. for a different promo or announcement.
          </p>
        </>
      );
  }
}

export default function PropertiesPanel({
  template,
  onUpdateTemplate,
  selectedBlock,
  onUpdateBlock,
}: {
  template: EmailTemplate;
  onUpdateTemplate: (patch: Partial<EmailTemplate>) => void;
  selectedBlock: Block | null;
  onUpdateBlock: (patch: Partial<Block>) => void;
}) {
  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-4">
      <div>
        <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
          Email settings
        </h2>
        <div className="space-y-3 rounded-lg border border-gray-200 bg-white p-3">
          <Field label="Subject line">
            <input
              type="text"
              className={inputClass}
              placeholder="What subscribers see as the subject"
              value={template.subject}
              onChange={(e) => onUpdateTemplate({ subject: e.target.value })}
            />
          </Field>
          <Field label="Preheader text">
            <input
              type="text"
              className={inputClass}
              placeholder="Preview text shown after the subject in the inbox"
              value={template.preheader}
              onChange={(e) => onUpdateTemplate({ preheader: e.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Width (px)">
              <input
                type="number"
                className={inputClass}
                value={template.containerWidth}
                onChange={(e) => onUpdateTemplate({ containerWidth: Number(e.target.value) })}
              />
            </Field>
            <Field label="Background">
              <input
                type="color"
                className="h-9 w-full rounded-md border border-gray-300 p-1"
                value={template.backgroundColor}
                onChange={(e) => onUpdateTemplate({ backgroundColor: e.target.value })}
              />
            </Field>
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
          Block properties
        </h2>
        {selectedBlock ? (
          <div className="space-y-3 rounded-lg border border-gray-200 bg-white p-3">
            <BlockFields block={selectedBlock} onChange={onUpdateBlock} />
            {selectedBlock.type !== "spacer" && (
              <PaddingFields block={selectedBlock} onChange={onUpdateBlock} />
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-gray-200 p-4 text-center text-xs text-gray-400">
            Select a block on the canvas to edit its properties.
          </div>
        )}
      </div>
    </div>
  );
}
