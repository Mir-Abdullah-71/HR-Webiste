# Abdullah Imran — HR Portfolio

Static site: HTML5, CSS3, vanilla JavaScript. No build step, no frameworks.

```
hr-portfolio/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
    ├── abdullah.jpg
    ├── favicon.svg
    └── icons/        (official brand SVGs, served locally)
```

## Deploy

**Netlify (drag & drop):** open https://app.netlify.com/drop and drop the whole `hr-portfolio` folder.
**GitHub Pages:** push the folder to a repo, then Settings → Pages → deploy from the `main` branch root.
**Vercel:** import the repo; framework preset "Other"; no build command; output directory `.`.

After deploying, set `og:image` in `index.html` to the full URL of `assets/abdullah.jpg`
(for example `https://your-site.netlify.app/assets/abdullah.jpg`) so link previews show your photo,
and fill in the empty `<link rel="canonical" href="">` with your site address.

## Contact form — real integration requirement

A static site cannot send email by itself. Until an endpoint is configured the form works like this:
it validates the fields, then opens the visitor's email app with a pre-filled draft addressed to
`abdullahmran96@gmail.com`. The page says plainly that the message is **not sent until they press send**.

To receive messages directly, set `CONFIG.formEndpoint` at the top of `script.js`:

1. **Formspree (simple):** create a free form at formspree.io, copy its URL
   (`https://formspree.io/f/xxxxxxx`) into `formEndpoint`.
2. **Web3Forms / Getform / similar:** use the endpoint they give you; the form posts JSON
   with `name`, `email`, `subject`, `message`.
3. **Netlify Forms:** also works, but requires adding `data-netlify="true"` and a `form-name`
   field to the form and posting URL-encoded data — ask for this variant if you prefer it.

When an endpoint is set, the page shows "sent" only if the service returns a successful response,
and shows an error with your email address if it fails.

## Things to fill in when verified

- `CONFIG.linkedin` and `CONFIG.github` in `script.js` — the buttons stay hidden while empty.

## Content notes

- The TalentFlow dashboard and PeoplePulse AI chat are interface previews with sample data,
  and are labelled that way on the page. Replace them with real screenshots if you prefer.
- Counters are used only for verified figures (CGPA 3.73, Dean's Merit ×4).
- Microsoft Excel uses a generic table icon because no official logo was available in the
  icon library used; swap in an official logo SVG in `assets/icons/` if you have one.
