# Folio

A browser-based Markdown notebook by [Zain Asif](https://github.com/ZainAsif767). Search the notebook, pin frequently used pages, and switch between plain Markdown and a typeset preview.

![Folio reading view with an illustrated field guide](public/social.png)

## Use it

Choose **New note** to start writing. The first line becomes the note title. Format selected text with the toolbar or Ctrl/Command + B, I or K. The download button exports the current page as a Markdown file.

Notes are stored under the original `notes` key in localStorage. Existing notes open on the same browser profile and origin. The starter collection appears only when that key is absent. A deliberately empty collection stays empty.

Storage is local to one site and browser. Download important notes before clearing site data, changing domains or moving devices. Markdown files preserve links to images, without embedding the image files. There is no account or cloud sync.

## Run and test

Use Node 24 and npm.

```sh
npm ci
npm run dev
npm run lint
npm test
npm run build
```

The Vite production build goes to `build/`. Serve it at the root of an HTTPS site, or use localhost for development.

## Inside the editor

React and TypeScript keep the note collection, selection and reading mode in sync. The preview uses react-markdown with GitHub Flavored Markdown support. Deleting an open note selects its neighbor and offers Undo. If a stored collection cannot be read, the app warns the writer and leaves the original value in place.
