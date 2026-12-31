# Healthy Together

A phone-first app for Jeremy and Renee: tonight's dinner, daily wins, a shared grocery list, workouts with form tips, and the Saturday check-in. It's hosted free on GitHub Pages at **fit.jbromm.com**, and Firebase (free tier) stores your data.

## One-time setup (about 20 minutes)

### 1. Firebase (shared data and sign-in)
1. Go to https://console.firebase.google.com and click **Create a project**. Name it `healthy-together`; Google Analytics isn't needed.
2. **Build → Authentication → Get started → Email/Password → Enable.**
3. **Authentication → Users → Add user**, once for Jeremy and once for Renee (email + a password each).
4. **Authentication → Settings → Authorized domains → Add domain:** `fit.jbromm.com`
5. **Build → Firestore Database → Create database** (production mode, nearest US region).
6. **Firestore → Rules:** paste in `firestore.rules` with your two real emails, then click **Publish**.
7. **Project settings (gear) → Your apps → Web `</>`.** Register it as "Healthy Together" (skip Firebase Hosting) and copy the `firebaseConfig` block into `firebase-config.js`. Put your two emails in `HT_PEOPLE` there too.

### 2. GitHub Pages (hosting)
1. Create a **public** repo named `healthy-together` and upload these files.
2. **Settings → Pages → Build and deployment:** deploy from branch `main`, folder `/ (root)`.
3. **Custom domain:** `fit.jbromm.com`, then tick **Enforce HTTPS** once it's available.

### 3. DNS (WordPress.com, where jbromm.com lives)
Add a **CNAME** record: name `fit`, value `<your-github-username>.github.io`.

### 4. On each iPhone and iPad
Open **fit.jbromm.com** in Safari, sign in, then **Share → Add to Home Screen**. Sign in once inside the Home Screen app too, since iOS keeps it separate from Safari.

## Changing the plan
Meals, the rotation, grocery items and workouts live in `data.js`. To swap a dinner, tell Claude and it will update the file, or edit it yourself.

## Notes
- The code is public. Your data is not: Firestore only answers your two signed-in accounts.
- The search-engine tag `noindex` keeps the page out of Google.
- Without a Firebase config, the app runs in demo mode and saves only on that device.
