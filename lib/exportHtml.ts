import type { Block, EmailTemplate } from "./types";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const SIDE_PADDING = 24;

function renderBlock(block: Block, containerWidth: number): string {
  const cellPad = (extra = 0) =>
    `padding:${block.paddingTop}px ${extra}px ${block.paddingBottom}px ${extra}px;`;

  switch (block.type) {
    case "text": {
      const html = escapeHtml(block.content).replace(/\n/g, "<br>");
      return `<tr><td style="${cellPad(
        SIDE_PADDING
      )}font-family:Arial,Helvetica,sans-serif;font-size:${block.fontSize}px;line-height:1.5;color:${
        block.color
      };text-align:${block.align};font-weight:${block.bold ? 700 : 400};">${html}</td></tr>`;
    }

    case "image": {
      const width = Math.min(block.width, containerWidth - SIDE_PADDING * 2);
      const img = `<img src="${escapeHtml(block.src)}" alt="${escapeHtml(
        block.alt
      )}" width="${width}" class="fluid-img" style="display:block;width:${width}px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none;${
        block.align === "center" ? "margin:0 auto;" : block.align === "right" ? "margin:0 0 0 auto;" : ""
      }" />`;
      const linked = block.href ? `<a href="${escapeHtml(block.href)}" target="_blank" style="text-decoration:none;">${img}</a>` : img;
      return `<tr><td align="${block.align}" style="${cellPad(SIDE_PADDING)}">${linked}</td></tr>`;
    }

    case "spacer": {
      const color = block.color || "#ffffff";
      return `<tr><td style="font-size:0;line-height:0;height:${block.height}px;background-color:${color};" height="${block.height}" bgcolor="${color}">&nbsp;</td></tr>`;
    }

    case "divider": {
      return `<tr><td style="${cellPad(SIDE_PADDING)}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="font-size:0;line-height:0;border-top:${
        block.thickness
      }px solid ${block.color};">&nbsp;</td></tr></table></td></tr>`;
    }

    case "html": {
      return `<tr><td style="${cellPad(0)}">${block.html}</td></tr>`;
    }
  }
}

export function exportTemplateToHtml(template: EmailTemplate): string {
  const { subject, preheader, containerWidth, backgroundColor, blocks } = template;
  const rows = blocks.map((block) => renderBlock(block, containerWidth)).join("\n          ");

  return `<!doctype html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<title>${escapeHtml(subject)}</title>
<!--[if mso]>
<noscript>
<xml>
<o:OfficeDocumentSettings>
<o:PixelsPerInch>96</o:PixelsPerInch>
</o:OfficeDocumentSettings>
</xml>
</noscript>
<![endif]-->
<style>
  body, table, td { font-family: Arial, Helvetica, sans-serif; }
  img { border: 0; line-height: 100%; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; }
  table { border-collapse: collapse !important; }
  body { margin: 0; padding: 0; width: 100% !important; height: 100% !important; }
  @media only screen and (max-width: 600px) {
    .email-container { width: 100% !important; }
    .fluid-img { width: 100% !important; height: auto !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:${backgroundColor};">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">
    ${escapeHtml(preheader)}
    ${"&nbsp;&zwnj;".repeat(40)}
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${backgroundColor};">
    <tr>
      <td align="center" style="padding: 20px 0;">
        <table role="presentation" class="email-container" width="${containerWidth}" cellpadding="0" cellspacing="0" border="0" style="width:${containerWidth}px;max-width:${containerWidth}px;background-color:#ffffff;">
          ${rows}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}
