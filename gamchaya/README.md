# GhamChayaa

A static web shopping simulation built with HTML, CSS, jQuery, and ES6. No server or build step needed.

## How to run
Open `index.html` in a browser (or use Live Server in VS Code). Fonts and jQuery are bundled locally, so it works offline.

## Project structure
- `index.html` - page layout, drawers, and modals
- `css/style.css` - light/shade theme, hero, product grid, and animations
- `js/products.js` - 12 products (6 sun, 6 shade) with local images
- `js/storage.js` - small wrapper around `localStorage` and `sessionStorage`
- `js/app.js` - product filtering, cart, wallet, login/profile, and theme toggle
- `js/intro.js` - sunrise intro animation using the Web Animations API
- `images/` - product images (`p01.jpg` to `p12.jpg`)
- `fonts/`, `audio/`, `vendor/` - bundled assets and jQuery

## Notes
- Cart, demo accounts, wallet balance, orders, and theme are stored in `localStorage`.
- Logged-in user, active filter, and intro state are stored in `sessionStorage`.
- All storage keys start with `gamchaya_`.
- Accounts and payments are client-side only for this assignment.
