# GhamChayaa

A static web-shopping simulation: HTML, CSS, jQuery and ES6. No server or build step.

## Run it
Open `index.html` in a browser. Everything (jQuery and fonts) is included, so it works offline.
In VS Code, "Live Server" also works.

## Where to find each topic
| Topic | Where |
|---|---|
| Arrow functions | all of `js/app.js`, `js/storage.js` |
| jQuery DOM ready, events, delegation | `js/app.js` (`$(() => {...})`, `$('#grid').on('click', '.add', ...)`) |
| localStorage (stays after closing) | cart, accounts, profile, wallet, orders, theme |
| sessionStorage (cleared with the tab) | logged-in user, Sun/Shade filter, sample preview |
| `const` / `let` | throughout |
| Template literals | `productCard`, `renderCart` |
| Destructuring and spread | `addToCart`, `cartTotal`, `updateUser` |
| `map`, `filter`, `reduce`, `some`, `find` | cart and product code |
| `async` / `await` (ES2017) | login form submit |
| Opening sunrise | `js/intro.js` (Web Animations API, arrow functions, spread, promises); plays once per tab, replay from the menu |
| Intro sound | `audio/sunrise.mp3`, started from `js/intro.js`; a start button appears if the browser blocks sound |
| Hamburger menu | `#menu` in `index.html` |
| Modal | `#quickView`, `#account` |
| Hover effect | `.card:hover` in `css/style.css` |

To see storage: browser DevTools (F12) > Application (Firefox: Storage). Keys start with `gamchaya_`.

## Add your products
Fill the `PRODUCTS` array in `js/products.js` (the format is at the top of the file).
Have your scraping agent write that format. Save images in an `images/` folder, or use https links.
Until then the page shows skeletons; "Preview with sample items" lets you demonstrate the cart.

## Limit to mention if asked
Login is a simulation. Data lives only in your browser and can be edited by anyone using it,
so a real shop would check passwords and prices on a server.
