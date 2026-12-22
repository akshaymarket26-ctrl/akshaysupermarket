# Akshay Supermarkt & Slijterij website

Shop website (Dutch and English) with an admin control panel. It runs for free on GitHub Pages with your own domain.

- `index.html` is the shop. Visitors switch language with the NL/EN button.
- `admin.html` is the control panel (open `yourdomain.nl/admin.html`).
- `data/products.json` holds the products, `data/settings.json` the phone, WhatsApp, opening hours and banner. The admin page edits these two files for you.

## 1. Put the site online (one time)

1. In this repository on GitHub, open **Settings → General**. Under *Danger Zone*, make sure the repository is **Public** (free GitHub Pages needs a public repository).
2. Open **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and press **Save**.
3. Still on **Settings → Pages**, type your domain (for example `www.yourdomain.nl`) under *Custom domain* and press **Save**.
4. At the company where you bought the domain, open the DNS settings and add:
   - a **CNAME** record: name `www`, value `saravananguna025-lang.github.io`
   - four **A** records for the bare domain (name `@`): `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
5. Wait until GitHub shows the domain check as successful (minutes to a few hours), then tick **Enforce HTTPS**.

## 2. Make your admin key (one time)

The admin page saves to GitHub, so it needs a key that only you have.

1. On GitHub, open your profile picture → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Name: `Akshay admin`. Expiration: 1 year (set a reminder to renew it).
3. Repository access: **Only select repositories** → pick `akshay-website`.
4. Permissions → Repository permissions → **Contents: Read and write**. Leave everything else as it is.
5. Press **Generate token** and copy it (it starts with `github_pat_`). GitHub shows it only once. Keep it private, like a password.

## 3. Use the admin page

1. Go to `yourdomain.nl/admin.html`.
2. Check the repository name, paste your token, tick *Remember me on this device* on your own phone or computer only, and press **Sign in**.
3. **Add a product:** fill in the Dutch name, the English name, category, price and size, and press **Add product**.
4. **Change a product:** type straight into the table (name, price, size, category).
   - Untick **In stock** to show it as *Sold out*.
   - Untick **Visible** to hide it from the shop without deleting it.
   - **Delete** asks *Sure?*: press it again to remove the product.
5. **Shop details:** fill in phone, email, WhatsApp number (like `31612345678`), opening hours in both languages, and an optional banner (for example holiday hours). Leave the banner empty to hide it.
6. A yellow bar appears at the top. Press **Publish changes**. The shop shows your changes about 1 minute later (refresh the page). **Discard** throws your edits away.
7. Press **Sign out** when you use someone else's device.

## How orders work

Visitors fill their basket at any time, enter name and phone, and press *Make order list*. They copy the list or send it to your WhatsApp (once you fill in the WhatsApp number). They pay and show ID for alcohol when they pick up in the shop.
