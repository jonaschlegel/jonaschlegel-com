# Portfolio design plan

## Shared fieldbook styles

The reference page is `/services`. Shared styles live in `app/fieldbook.css`. Keep page layout in the page stylesheet. Use the existing paper, sheet, ink, pencil, annotation and rule colours for new controls.

- Set headings in EB Garamond with the shared serif styles. Use Geist for body text, labels and instructions.
- Use Jona Fieldbook ExtraFine for brief captions and margin notes. Use `book-note` for the lettering and `book-caption` for a centred caption under a drawing. Keep long descriptions and credits in ordinary text. Avoid unsupported characters in handwritten notes.
- Use `book-sheet` for a whole form, `book-frame` for a map and `book-entry` for an item in a list. Use `book-label` with a matching input ID and `book-control` for text fields, search, text areas and selects.
- Keep native select elements. Browsers with customisable select support use the paper menu. Other browsers retain their system picker. Test keyboard selection, Escape, focus and the chosen value. Use `book-action` for the main action, add `book-action-secondary` for an alternative and use `book-toggle` with `aria-pressed` for persistent on/off controls.
- Write in full forms, including “I am” and “I have”. Avoid contractions in headings, captions, forms and descriptions.

The fonts are served from `app/fonts`. EB Garamond is the variable upright [Google Fonts release](https://github.com/google/fonts/tree/main/ofl/ebgaramond) compressed as WOFF2. Keep its licence with the font. The handwriting is Jona’s own supplied OpenType file. Font files used by the browser can be downloaded when the site is published.

## Next case study

Start with one existing case study, the Roman burial reconstruction. Pair a finished illustration with a preparatory drawing if a cleared one is available. Use a short caption to identify the archaeological evidence and one drawing decision. Mark interpretive details explicitly. Keep the image large enough to study on a phone.

Use the shared fieldbook styles and simple text links. Let the marks on the original artwork supply the sketchbook character. Keep paper textures, simulated handwriting and decorative dividers out of the interface. Use one small field-note treatment for a genuine annotation, such as a dated revision or a material observation. Omit it when no source exists.

## Apply the result

1. Test the case study at phone, tablet and desktop widths, with keyboard navigation, reduced motion and enlarged text. Check captions, artwork credit, rights and image detail.
2. Use the same image, caption and credit hierarchy on Selected and Work. Keep search across the full visible collection. Check that a visitor can move from an image to the relevant research or commission.
3. Apply the typography and spacing to Projects, About and Services. Keep the CV easy to scan and print. Keep direct email and project enquiries easy to find.
4. Before release, check internal links, metadata, route visibility, accessible controls and actual enquiry delivery. Review the prototype before extending the visual treatment to the whole site.

## Impact stays in development

Lead with dated work and changes in responsibility. Keep annual output, citations and examples of reuse separate. Review incomplete evidence, including teaching hours and commissioned covers, with Jona. Decide which goals have agreed targets and which indicators have confirmed zeroes. Retain the trial score only as a private planning aid while these questions are open.

A public version would need explicit approval, a review of all exposed records, and a separate decision about restoring links, metadata and sitemap entries.
