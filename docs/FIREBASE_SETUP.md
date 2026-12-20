# Firebase Setup & Admin Panel Guide

The portfolio is a static site exported to GitHub Pages, so there is no server. All editable content lives in **Cloud Firestore** and is managed from the built-in admin panel at `/admin`. Anyone can read the content; only the admin account can change it.

---

## 1. Create a Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com) and click **Add project**.
2. Give it a name (e.g. `code-monarch-portfolio`) and finish the wizard. Google Analytics is optional.

## 2. Register the web app and copy the config

1. In the Firebase Console, open **Project settings** (gear icon) → **General**.
2. Under **Your apps**, click the **Web** icon (`</>`) and register an app (nickname e.g. `portfolio-web`).
3. Copy these values from the SDK setup snippet:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `appId`

> These values are not secrets. They are compiled into the public site. Security comes from the Firestore Security Rules in step 4.

## 3. Enable Email/Password login and create the admin user

1. Go to **Build → Authentication → Get started**.
2. Open the **Sign-in method** tab → enable **Email/Password** → **Save**.
3. Open the **Users** tab → **Add user** → enter the admin email and a strong password → **Add user**.
4. Copy the new user's **User UID** (you will paste it into the rules). There is no sign-up form on the site, so no one else can create an account.

## 4. Create Firestore and publish the security rules

1. Go to **Build → Firestore Database → Create database**.
2. Choose **Production mode** and pick a region near you.
3. Open the **Rules** tab and replace the contents with the rules from `firestore.rules` in this repository.
4. Replace `REPLACE_WITH_YOUR_ADMIN_UID` with the UID copied in step 3.
5. Click **Publish**.

The rules allow public reads and restrict writes to that single UID:

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null
        && request.auth.uid == '<YOUR_ADMIN_UID>';
    }

    match /siteContent/{docId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /skills/{skillId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /projects/{projectId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /certificates/{certificateId} {
      allow read: if true;
      allow write: if isAdmin();
    }
  }
}
```

## 5. Configure environment variables

Copy `.env.example` to `.env.local` in the project root and fill in the values:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project
NEXT_PUBLIC_FIREBASE_APP_ID=1:1234567890:web:...
NEXT_PUBLIC_ADMIN_EMAIL=you@example.com   # optional UI guard
```

- `.env.local` is git-ignored; do not commit it.
- `NEXT_PUBLIC_ADMIN_EMAIL` is optional. If set, the admin page signs out any other authenticated account instead of showing the dashboard. It is a convenience guard only; the Firestore rules are the real protection.
- `NEXT_PUBLIC_*` values are baked in when Next.js builds. Restart `npm run dev`, or rebuild/redeploy after changing them.
- If you later add a GitHub Actions deployment, add these values to the workflow build step (repository **Variables**).

## 6. Initialize content and sign in

1. Run `npm run dev` and open [http://localhost:3000/admin](http://localhost:3000/admin).
   - Deployed on GitHub Pages (project repo `portfolio`): `https://<username>.github.io/portfolio/admin/`.
2. Sign in with the admin email and password from step 3.
3. The first time, Firestore is empty and the panel shows **“Initialize your content”**. Click **Initialize content from current site**. This copies the built-in portfolio content (hero, about, contact, navbar, headings, footer, 8 skills, 2 certificates, 10 top projects, 3 other projects) into Firestore.
4. After that, the public site reads from Firestore and any change saved in the panel appears live on open pages (no redeploy needed).

## 7. Image uploads (Cloudinary)

Images in the admin panel can either be pasted as a URL or picked from your device. Device uploads go to Cloudinary and the returned `https://res.cloudinary.com/...` URL is saved in Firestore.

1. Create a free account at [cloudinary.com](https://cloudinary.com).
2. In the Cloudinary Console → **Dashboard**, copy your **Cloud name**.
3. Go to **Settings (gear) → Upload → Upload presets → Add upload preset**.
   - Set **Signing mode** to **Unsigned**.
   - Optional: set a folder such as `portfolio`, and limit incoming image dimensions to keep files small.
   - Save and copy the **preset name**.
4. Add these to `.env.local`:

   ```env
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
   NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-preset-name
   ```

5. Restart the dev server (`Ctrl+C`, then `npm run dev`). In `/admin`, every image field now has an **Upload** button next to the URL input; selecting an image uploads it, shows progress, and fills the URL automatically.

Notes:

- Cloudinary's free tier includes generous storage/bandwidth; images are served from Cloudinary's CDN with automatic format/quality optimizations.
- Cloudinary URLs are public read-only links; the unsigned preset only allows uploads, not management of your account.
- If the upload button shows a configuration hint, the two env vars are missing or the dev server wasn't restarted.
- Resume files are not images: upload the PDF to Google Drive, share it as “Anyone with the link”, and paste the sharing link (or `https://drive.google.com/uc?export=download&id=FILE_ID`) into **Hero → Resume URL**. External links open in a new tab. Alternatively place `resume.pdf` in `public/` and use `/resume.pdf` (GitHub Pages serves it at `/portfolio/resume.pdf`).

## 8. What you can edit

| Tab | What it controls | Firestore location |
| --- | --- | --- |
| **Site Content → Hero** | Welcome line, name, typed roles, bio, profile photo URL, resume URL, hero social icons | `siteContent/main` |
| **Site Content → About** | About card headings, typing lines, status text, flip-side heading and contact links | `siteContent/main` |
| **Site Content → Contact** | Contact heading/description, address, phone, email, social icons | `siteContent/main` |
| **Site Content → Navbar, Headings & Footer** | Navbar brand, links, CTA label, section headings, footer text | `siteContent/main` |
| **Site Content → Website colours** | Main and gradient colours for the dark and light themes (`display.themeColors`) | `siteContent/main` |
| **Site Content → Skills globe** | Min/max speed, vertical ratio, skills on the globe, bounces before a swap (`display.skillsGlobe`) | `siteContent/main` |
| **Site Content → Certificate skill chips** | Chips per card and seconds between swaps (`display.certificateChips`) | `siteContent/main` |
| **Skills** | Orbiting skill pills around the binary globe in the “My Skills” section (name, icon URL, proficiency level, visibility, order) | `skills/{id}` |
| **Certificates** | Cards in the “Certificates” section (title, issuer, issue date, skills earned, Credly badge URL, badge image, visibility, order) | `certificates/{id}` |
| **Top Projects** | Cards in the 3D carousel: title, short description, full details, stack, GitHub/live URLs, image URL, category, visibility, order | `projects/{id}` (`category: "top"`) |
| **Other Projects** | Cards in the grid below the carousel (same fields plus the same View Project popup) | `projects/{id}` (`category: "other"`) |

Notes:

- **Images are URLs.** Paste a link to an image hosted anywhere public (GitHub, Cloudinary, ImgBB, Firebase Storage, etc.). There are previews in the panel. A path starting with `/` points at the domain root; on GitHub Pages include the repo prefix, e.g. `/portfolio/img/projects/example.jpg`, or use a full `https://` URL.
- **Order:** use the up/down arrow buttons; order values are recalculated in a batch write.
- **Visibility:** hidden skills/projects stay saved but are not shown on the public site. The eye button toggles this quickly for projects.
- **Category:** a project can be moved between Top and Other from its edit form; it will appear in the other tab.
- **Carousel:** the 3D carousel computes its circle radius from the number of visible top projects, so adding/removing top projects works without code changes.
- **Delete** asks for confirmation and removes the Firestore document permanently.

## 9. Data model

```
siteContent/main
  navbar   { brand, links[{ href, label }], ctaLabel }
  hero     { welcome, name, roles[], bio, profileImage, resumeUrl, socials[{ icon, label, value, url }] }
  about    { headingPrefix, headingHighlight, typedLines[], statusText,
             backHeadingPrefix, backHeadingHighlight, links[{ icon, label, value, url }] }
  contact  { verticalTitle, headingLine1, headingLine2, description,
             address, phoneDisplay, phoneHref, email, socials[{ icon, label, value, url }] }
  headings { skillsPrefix, skillsHighlight, certificatesPrefix,
             certificatesHighlight, projectsTitle, otherProjectsTitle,
             otherProjectsDescription }
  footerText

skills/{id}
  name, iconUrl, terminalText, level, order, visible

certificates/{id}
  title, issuer, issuedDate, badgeUrl, imageUrl, skills[], order, visible

projects/{id}
  title, description, details, stack, imageUrl,
  githubUrl, liveUrl, category("top"|"other"), order, visible
```

- `description` is the short text shown on the card.
- `details` is the longer write-up shown in the **View Project** popup (blank lines create paragraphs).
- `githubUrl` and `liveUrl` power the **GitHub Repo** / **Live Site** buttons in the popup; either can be left empty.
- Older documents with a single `link` field are read as `liveUrl` automatically.

`icon` values are Boxicons class names such as `bxl-github`, `bxl-instagram`, `bxl-linkedin-square`, `bxl-discord-alt`, `bx-mail-send`, `bxs-phone`, `bx-envelope`.

## 10. Deploying

- Content changes are saved in Firestore, so they appear on the deployed site immediately without rebuilding.
- Env config changes require a rebuild and redeploy: `npm run predeploy && npm run deploy`.
- The default content is also kept in `src/lib/defaults.ts` and is used as a fallback when Firebase is not configured or unreachable.
- `firebase.json` is intentionally not needed; deploy the static `out/` folder via `gh-pages` as before.

## 11. Troubleshooting

| Symptom | Likely cause / fix |
| --- | --- |
| `/admin` shows “Firebase is not configured for this build” | Missing `NEXT_PUBLIC_FIREBASE_*` values in `.env.local`, or the dev server/build was run before the file existed. Restart/rebuild. |
| “Permission denied…” when saving or seeding | The UID in `firestore.rules` does not match the signed-in user, or the rules were not published. Re-publish the rules. |
| Sign-in fails with “Invalid email or password” | Wrong credentials, or Email/Password provider is not enabled. |
| “Email/password sign-in is not enabled…” | Enable Email/Password in Authentication → Sign-in method. |
| Admin says “Initialize your content” | Firestore has no `siteContent/main` document yet. Click the initialize button (requires admin rules to be published). |
| Public site still shows old/default content | Public site uses defaults until `siteContent/main` exists. After seeding, reload the page. Check the browser console for Firestore permission/network errors. |
| Public site content is empty after seeding | Collections were empty when seeded or all items deleted/hidden. Add items and mark them visible. |
| Images show broken | The URL is not publicly reachable, or a `/...` path is missing the `/portfolio` prefix on GitHub Pages. Use an absolute `https://` URL. |
| Upload button says Cloudinary is not configured | Add `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` and `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` to `.env.local`, then restart `npm run dev` / rebuild. |
| Cloudinary upload fails with “Upload preset must be whitelisted for unsigned uploads” | Edit the preset in Cloudinary → Signing mode → **Unsigned** → Save. |
| Cloudinary upload fails with “Invalid cloud_name” | Check `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` matches the Cloud name on your Cloudinary Dashboard. |
| Contact form spam / exposed webhook | Unrelated to Firebase: `src/components/sections/Contact.tsx` still contains a Discord webhook URL in client code. Rotate/remove it and use a form service or serverless function. |
