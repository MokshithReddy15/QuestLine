# Questline V5.3

This separate build adds a local PDF importer to the V5.2 Questline interface. The single-file edition is in `dist/Questline-V5.3.html`. Open the file in a recent desktop browser. The app runs without a server or an API key.

## Turn a PDF into a Questline

1. Choose **New Questline → Import PDF** or **Studio → ⋯ → Import PDF**. Drop a PDF or choose a file.
2. Compare the original page and the roadmap preview. On a small screen, switch between Original PDF and Roadmap. Select a phase or quest to locate its source. Select a source label to find the matching card.
3. Open **Roadmap settings** to adjust the title, category, pages or reading mode. Try **Headings and lists** for a syllabus or **One task per line** for a simple list. Changing how pages are read rebuilds the preview. Undo restores the preceding version.
4. Use a pencil to edit a title, change its position in the sequence, move a quest to another phase or change phase connections. Select a line to disconnect it. Use + to add a phase. Expand a phase to add a quest. The preview layout and drag handles help inspect the source. Studio gives its editable nodes a separate layout with quests under their phases.
5. Inspect **Review** and **Other lines**. Add any relevant unassigned text to a phase. Review flags mark estimates and may miss errors. Only the content in the preview becomes part of your saved roadmap.
6. Choose **Open in Studio**. If a review appears, confirm with **Import as shown**. A new Solo roadmap opens with editable nodes. Set a different play mode from the existing lobby. Use **Map** to play, expand phases and complete or reopen quests.

A topic with no children gets a quest of the same name. Quests start at 40 base XP, with no deadline unless one is detected. Set base XP, checklists, notes, links, optional status, dates and proof requirements in the editor. Select **Boss challenge** to require proof on a quest within its phase. The Studio toolbar can also add independent Boss milestones.

## What the reader supports

PDF.js renders pages and extracts selectable text, positions, font sizes and web link annotations. The importer uses document structure, with no topic dictionary for phase or quest names.

- Diagrams with yellow main topics, light subtopics, frames and blue connectors, including the tested roadmap.sh layouts. Automatic reading estimates order and links.
- Outlines with headings, numbered sections, nested bullets and simple tables with explicit headers such as Week, Activity and Deadline. Clearly labelled dates in YYYY-MM-DD format can become deadlines. Other date formats may need manual entry.
- Creative, Fitness, Academics and Tech are the existing app categories. A category is suggested from the title and can be changed independently of the content.

Different colors, overlapping connectors, decorative labels, multiple columns, nonstandard fonts and fragmented text can lead to incorrect grouping. Use the preview to correct the result. Image-only scans need OCR first. Unlock password-protected documents before importing. A document with mixed text and scanned pages reports skipped pages.

The file limit is 25 MB and 60 pages. There are safeguards for long-running jobs, large page images and more than 5,500 extracted lines. A roadmap accepts 300 nodes and 900 connections. Select fewer pages in the preview for large maps. For a document over the file limits, export a smaller PDF first.

## Data and portability

The PDF and page images stay on the device and are released when the preview closes. The map stores the file name, source snippets, page references and imported content. No uploaded PDF is included in this package. As in V5.2, the game and social features use local browser state. External resource links open only when selected.

The app saves to `questline.v5.3` and can load an earlier save on the same browser origin. Keep using the same browser and file location. Separate file locations and different web origins may not share storage. Export a JSON blueprint from Questline settings to move a roadmap. Blueprints do not include player progress. Clearing site data removes local saves.

## Development

Use Node.js 22.13 or later with npm. From the extracted project directory run the following commands as needed.

```sh
npm ci
npm run dev
npm test
npm run build
npm run standalone
```

The dev server prints its local address. The production build writes the PWA into `dist` and clears previous build files. Run the standalone command last to recreate the portable HTML. The PDF.js engine and its module worker are bundled locally. A restrictive Content Security Policy must permit the local blob module and worker for this feature. See `PDFJS-LICENSE.txt` for the bundled PDF.js license.

The test suite exercises the previous game and social flows, generated PDFs, the reader, preview edits, Studio import, local saves, proof requirements, undo and redo, JSON export, XP and cat movement. To check your own sample files, use `node pdf-test.mjs /path/to/example.pdf`. Sample documents stay outside the source tree.
