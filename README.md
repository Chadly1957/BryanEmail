# Email Template Builder

A drag-and-drop email template builder for creating HTML emails to send through Constant Contact.

## Features

- Drag blocks onto a canvas: **Text**, **Image**, **Spacer**, **Divider**, and a swappable **HTML Block**
  for dropping in custom markup
- Reorder, duplicate, and delete blocks
- Set the **Subject** line and **Preheader** preview text
- Export the full template (including HTML block contents) to a single, table-based, inline-styled
  HTML file ready to paste into Constant Contact's custom code editor
- Template auto-saves to your browser's local storage

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to use the builder.

## Exporting

Click **Export HTML** to preview the rendered email and either copy the HTML or download it as a
`.html` file to upload/paste into Constant Contact.
