# toddmichaelrice.com

Todd Rice's portfolio as a plain static site (HTML, one stylesheet, one small script). No build step is needed to host it: every page is a folder with an `index.html`.

- `assets/site.css` and `assets/site.js` are shared by every page.
- `assets/img`, `assets/video` and `assets/files` hold the media.
- The contact form on the About page posts to the address in the form's `action`, or opens the visitor's email app when `data-mailto` is set.
