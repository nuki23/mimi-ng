import type { Translation } from '../../../../i18n/translate';
import type { FILE_UPLOAD_PAGE } from './file-upload.page';

/** La página de File Upload en inglés (1.0-22): solo los textos, con la forma de `file-upload.page.ts`. */
export const FILE_UPLOAD_PAGE_EN: Translation<typeof FILE_UPLOAD_PAGE> = {
  lead: 'Zone for picking files with a click, the keyboard or by dragging, with validation and a list showing the progress your app reports.',
  purpose: 'Takes files, validates them and lists how the upload your app does is going',
  whenToUse: [
    'Attaching documents or images to a form',
    'Limits on the type, size or number of files',
  ],
  whenNotToUse: [
    { when: 'Viewing or zooming images that are already uploaded' },
    { when: 'The progress of a task that is not about files' },
  ],
  keywords: ['upload files', 'attach', 'drag and drop', 'dropzone', 'documents'],
  demo: {
    sentence:
      'With `accept` and `maxSize`, files that fail reach `(rejected)` with their reason. Drop or pick several files.',
  },
  usage: {
    note: 'Mimi uploads nothing: the upload belongs to your app, which passes each row its `status` and its `progress`.',
  },
  examples: {
    sizes: [
      {
        title: 'Sizes',
        sentence:
          'With `size`, the zone changes its minimum height (136, 176 or 216 px), the padding, the icon and the texts.',
      },
    ],
    states: [
      {
        title: 'States',
        sentence:
          'Disabled, read-only (focusable, but it doesn’t open the picker or accept dropped files) and with an error, as a form sets it.',
      },
    ],
    advanced: [
      {
        title: 'With a simulated upload',
        sentence:
          'Try images and PDFs; a file whose name contains "error" fails the first time and can be retried.',
      },
      {
        title: 'Already uploaded files and a custom icon',
        sentence:
          'No `File` needed: `[name]`, `[size]` and `[type]` are enough for files already on the server. `mimiFileIcon` changes the icon.',
      },
    ],
  },
  accessibility: {
    points: [
      'The zone’s accessible name is its visible title (`heading`); `aria-label` and `aria-labelledby` go before it, without replacing it.',
      'The zone is a button: you use it without dragging, with Enter or Space. Its description (`hint`) says what it accepts.',
      'It announces the added and rejected files (with the reason), and when one finishes or fails, not every percentage.',
      'When you remove a file, focus moves to the next one, the previous one or `emptyFocus`.',
      'With `readonly`, the zone stays focusable and has `aria-disabled`: a button does not support `aria-readonly`.',
      'With reduced motion, the zone does not grow and the icon does not bounce.',
    ],
  },
  api: {
    inputs: [
      { description: 'The chosen files. With `[(value)]` or a form. Rejected ones stay out.' },
      {
        description:
          'As in `<input type="file">`; also when dropping. It is not a protection: validate on the server.',
      },
      { description: 'Several files. Otherwise a new file replaces the previous.' },
      { description: 'Bytes per file and maximum count (including the ones already there).' },
      {
        default: '"Drag files here or click"',
        description: 'The zone’s visible title; also its accessible name.',
      },
      { description: 'Accepted files, below the title. Describes the zone.' },
      {
        default: "'md' (or the container’s, with mimiSize)",
        description:
          'Minimum height, padding, icon and texts of the zone. The file list does not change.',
      },
      { description: 'Doesn’t open the picker or accept files. A form sets it.' },
      { description: 'Focusable, but doesn’t open the picker or accept dropped files.' },
      {
        description:
          'The form passes them. The error shows if it is invalid and was touched or modified.',
      },
      {
        description:
          'They go before the title in the zone’s name: the name always contains the visible text.',
      },
      { description: 'Classes for the zone, merged with `cn()`: yours win.' },
    ],
    outputs: [
      {
        description:
          'Files not added, with the reason (`type`, `size` or `count`) and the message.',
      },
      { description: 'Files were picked or dropped: the form marks the field as touched.' },
      { description: 'Remove the row and Retry (with `status="error"`). Your app handles them.' },
    ],
    parts: [
      {
        description:
          'The list (`aria-label`, "Files" by default). Removing the focused last one sends focus to `[emptyFocus]`.',
      },
      {
        description:
          'A row: `[file]` or `[name]`, `[size]` and `[type]`; `[status]`, `[progress]`, `[error]`, `[retryable]` and `[thumbnailUrl]`.',
      },
      { description: 'A custom icon inside `mimi-file-item`, replacing the type’s icon.' },
    ],
  },
};
