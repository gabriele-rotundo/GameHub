# GameHub

GameHub is a React application for finding video games and keeping track of what you play.

The idea was to keep two lists. If I find a game I want to play later, I can save it to my wishlist. Once I own it, I can move it to my library, record how many hours I’ve played and add a personal rating.

I developed GameHub for the Frontend Programming course at EPICODE.

---

## Main Features

- Search for games and filter the results by genre, platform, release year and Metacritic score
- Browse popular games, recent releases and top-rated titles
- View game details and screenshots
- Move games from the wishlist to the library
- Track progress, hours played and completion dates
- Write, edit and delete reviews
- View personal statistics and update account details
- Manage user roles, reviews and local games from the admin dashboard

---

## Pages

| Route | Page |
| --- | --- |
| `/` | Home with a featured game slider and three game lists |
| `/games` | Explore with search, filters, sorting and pagination |
| `/games/:id` | Game details, screenshots and community reviews |
| `/local-games` | Games added by an administrator |
| `/login` | Sign in |
| `/register` | Create an account |
| `/library` | My Library with progress and personal ratings |
| `/wishlist` | Games saved for later |
| `/profile` | Account settings, activity and statistics |
| `/admin` | Admin Dashboard |

For example, `/games/4200` opens Portal 2. If you open it from My Library, the back link takes you to your library. If you open it from Explore, you can return to the same search results.

---

## Technologies Used

- React and JavaScript
- React Router
- Redux Toolkit and React Redux
- Axios
- Tailwind CSS and Lucide React
- Vite and JSON Server

---

## APIs Used

### RAWG Video Games Database

[RAWG](https://rawg.io/) provides game information, cover images, ratings and screenshots. The app requests screenshots when you open the gallery.

### JSON Server

JSON Server reads and updates a local `db.json` file. It stores users, library entries, wishlist items, reviews and games created by administrators.

I kept Local Games separate from Explore so an administrator can create, edit and delete games without changing the catalog supplied by RAWG.

---

## React Overview

### `main.jsx` and `App.jsx`

The entry point connects React to the Redux store. App restores the current user and defines the routes. Each page loads on demand using React.lazy and Suspense.

### `Home.jsx` and `Explore.jsx`

Home uses the popular games list for its slider. Explore keeps filters and page numbers in the URL, so you can share a search or go back to it.

### `GameDetails.jsx` and `GameCard.jsx`

GameCard links to a game using its ID. GameDetails reads that ID from the URL and loads the game information. Signed-in users can save the game or write a review.

### `CollectionPage.jsx` and `useCollection.js`

My Library and Wishlist share a page component and a custom hook. When moving a game, the app checks whether it is already in the library before removing it from the wishlist. This keeps any existing progress.

### `Profile.jsx` and `AdminDashboard.jsx`

Profile shows personal activity. The admin dashboard shows totals across all accounts. For example, if two users own Portal 2, the dashboard counts two library entries.

---

## Redux and localStorage

Redux manages the current user, Home sections, search results and game details. The app can reuse RAWG responses for 30 minutes while the page stays open.

The browser stores the user ID under `gamehub.userId` in localStorage. After a refresh, GameHub uses that ID to load the account from JSON Server. Signing out removes the ID.

---

## Form Validation

React controls the form fields and displays validation errors before submitting changes.

- Registration requires matching passwords with at least eight characters.
- A game marked as completed needs a completion date. It cannot be in the future or before the known release date.
- Reviews require a title, a description and a whole-number rating from 1 to 10.
- The admin game form checks for duplicate titles and validates the optional cover URL.

---

## Protected Pages

Guests can browse games and read reviews. My Library, Wishlist and Profile require a signed-in user. Only users with the ADMIN role can access the admin dashboard.

`ProtectedRoute.jsx` redirects guests to the login page and sends regular users back to Home if they try to open the admin dashboard.

---

## Responsive Design

On smaller screens, the sidebar opens from a menu button. The Home sections scroll horizontally, while Explore adjusts the number of columns to the available space. The pagination controls also switch to a compact layout.

---

## How to Run the Project

Use Node.js 24 and npm. To browse the external catalog, get a [RAWG API key](https://rawg.io/apidocs).

1. Clone the repository and open the project folder.

   ```sh
   git clone https://github.com/gabriele-rotundo/GameHub.git
   cd GameHub
   ```

2. Install the dependencies and create the local configuration files.

   ```sh
   npm ci
   npm run setup
   ```

   Setup copies `.env.example` to `.env` and `db.example.json` to `db.json`. It keeps existing files.

3. Open `.env` and replace the placeholder below with your key.

   ```dotenv
   VITE_RAWG_API_KEY=your_key_here
   VITE_RAWG_BASE_URL=https://api.rawg.io/api
   ```

4. Start Vite and JSON Server together.

   ```sh
   npm start
   ```

5. Open the address shown by Vite, usually [http://localhost:5173](http://localhost:5173). JSON Server runs on port 3001.

To run the two services in separate terminals, use `npm run api` and `npm run dev`. Use `npm run lint` to check the code and `npm run build` to create the production files in `dist`.

### Demo Accounts

These accounts are included in `db.example.json`. If you already have a personal `db.json`, setup keeps your existing accounts.

| Role | Email | Password |
| --- | --- | --- |
| USER | user@gamehub.example | GameHubDemo19! |
| ADMIN | admin@gamehub.example | GameHubDemo19! |

---

## Suggested Test Flow

1. Open Explore and search for Portal 2.
2. Open the game details and view the screenshots.
3. Sign in with the USER account.
4. Open Wishlist and move Grand Theft Auto V to My Library.
5. Edit its progress and try a completion date before 17 September 2013. Then enter a valid date and save.
6. Open Profile and check how the statistics changed.
7. Sign out and sign in with the ADMIN account.
8. Add a game from the admin dashboard and check that it appears in Local Games.

---

## Project Structure

| Location | Contents |
| --- | --- |
| `public/` | Site icon |
| `scripts/` | Local setup script |
| `src/components/` | Shared components, navigation, game cards and filters |
| `src/constants/` | Filter options and page size |
| `src/features/` | Authentication, games, collections, reviews, profile and admin logic |
| `src/pages/` | Page components |
| `src/routes/` | Route access checks |
| `src/services/` | API clients and notifications |
| `src/store/` | Redux store configuration |
| `src/utils/` | Helpers for dates, images, ratings and search parameters |

---

## Notes

GameHub is a frontend course project. Login and role checks are simulated in the browser. JSON Server does not enforce permissions, so use fictional account details and run it locally.

Keep `.env` and `db.json` out of Git. Vite exposes client-side variables to the browser. Hosting the static build alone will not start JSON Server.

---

## Author

Gabriele Rotundo

Frontend Programming – EPICODE, 2026
