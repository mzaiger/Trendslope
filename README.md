# Trendslope

One page that pulls the best of my other sites into a single live feed: what's trending, the day's top games, new movies, deals, music, software, books and audio, stocks, prediction-market futures, and today's meals. Tap a tile to open it, tap the star to save it, or open any of the full sites from the menu without leaving the page.

It is a plain static site: one `index.html`, a few stylesheets, and no build step.

**Live:** `https://www.trendslope.com/`

The old address, `https://marcitech.is-a.dev/Trendslope/`, stays up until 1/1/2027 with a notice and a one-click way to move your saved data (see [Moving from the old address](#moving-from-the-old-address)). The other sites still live at `marcitech.is-a.dev/<repo>`.

## What it shows

The page has two tabs, **Live Stream** and **Favorites**, and a **Popular / Latest** sort. Source chips under the tabs show or hide each site's tiles (Sports, Movies, Music, Deals, Software, Futures, Books & Audio, Trending Topics, Stocks & Crypto, Diet: the menu uses the same order and calls the deals site "Slickdeals" and the diet site "Single Man's Diet", while the chips say "Deals" and "Diet"). On phones the chips use 11px type with tighter spacing, so all ten stay on two lines down to about 360px wide (three lines on narrower phones). On desktop the menu pills use a smaller font (about 9px, a little less on narrower windows) so the row stays well clear of the logo. The grid draws once everything has loaded, shows 60 tiles at a time, and loads more as you scroll. Switching tab or sort jumps back to the top, and a **Top** button appears after you scroll down (it also appears inside every site opened from the menu, once you scroll that site down about a screen). **Mixing.** The sources take turns so the page is not one source after another. On **Popular**, each source keeps its own ranking order, but the grid shows one tile from each source in turn (a different random source order each round: one sport, one trending topic, one music tile, and so on, then the second tile of each). On **Latest**, the grid stays in date order **between 4-hour blocks** (local time: 0 to 4, 4 to 8, and so on, never crossing midnight), and inside each block the sources are mixed the same way. The random order is seeded by the clock, so it holds still for 4 hours and then reshuffles on Popular; on Latest a given block always mixes the same way. Day headings (Today, Yesterday...) work as before. **Futures is the one source that is not placed by date on Latest** (its bets all opened long ago): there it follows 24-hour volume order, and its 20 tiles are spread through the stream, one every few tiles (as often as a source comes up when the sources take turns), each borrowing the time of the tile it lands beside, so the day headings stay right and the usual block mixing places it. On Popular it follows volume order and takes turns like every other source.

Each tile type has its own rules:

| Source | Repo | What goes into the Live Stream |
| --- | --- | --- |
| **Sports** | `SportsDashboard` | NFL, NHL, MLB, NBA, college football and college basketball. Each day gets its own best matchups, sorted by `matchup_rank` (the data ranks the whole week, so Trendslope cuts the picks per day; a Saturday, a Sunday or a Black Friday never loses its picks to better games on other days). NHL, MLB, NBA and college basketball take the day's top 3. Football (NFL and college football) scales with how many games that day has: 6 or more games gets the top 3, 3 to 5 games the top 2, fewer than 3 the top 1. On top of that, football always shows the week's overall top 3 matchups, even when that goes past the day's count (for example, all three of the week's best games on Thanksgiving, which has only 3 games that day). Only games on the Sports Dashboard's own board count: football shows the current week and the next, every other sport shows yesterday, today and tomorrow. The Live Stream runs through the end of tomorrow, and tomorrow's tiles stay hidden until 6pm local time. Live scores are added to tiles, and sports tiles are always light. |
| **Movies** | `Movies` | The Movies site's overall board for the last 3 months. A movie is ranked if it has a box office of $2M or more (or $1M or more with a Rotten Tomatoes or IMDb score), or both a Rotten Tomatoes score and an IMDb rating, and the tile date is the release date. Ranks come from the 3-month board, but only movies released in roughly the last month (through tomorrow) get a Live Stream tile. |
| **Music** | `Music` | The Music site's all-sources list. Each link button (Spotify, Apple, Video, Billboard) shows that service's favicon. The rank pill carries the Music site's movement arrow: ▲/▼ with the places moved against the chart a week ago, – for no change, NEW if the song was not on it then. It comes from `prev` and `trend_base` in the Music site's `all.json` (drawn by `mtr()` in `index.html`, styled by `.tr` in `css/music.css`), so it appears once Music has a week of history and never on a favorite rebuilt from a saved snapshot. |
| **Software** | `Software` | Top GitHub (stars), Steam (most played) and App Store (Apple ranking) lists. The Open button on each tile shows that store's favicon, and a "Search Google Play" button with the Play favicon sits under it on App Store tiles only. |
| **Books & Audio** | `BooksAudio` | Apple's Top Paid Books, Top Audiobooks and Top Podcasts charts, shown as Books, Audio Books and Podcasts tiles. Only the top 20 of each chart get a tile, and, like every other source, only if the item's date falls in the 30-day window. Each tile has link buttons in lines of two (Amazon and Google Books, then Apple Books and Goodreads, then Barnes & Noble on a line of its own for books; Audible and Amazon, then Apple Books and Spotify for audio books; Apple Podcasts and Spotify, then YouTube and Amazon Music for podcasts). |
| **Stocks & Crypto** | `StocksCrypto` | The Stocks & Crypto site's overall board (its Both view, All tab): stocks and coins that are on at least 2 of its 4 rankings (Gainers, Losers, Most Active, Buzz), in that board's order. **The source has 20 tiles in all and the three index tiles are part of the 20: 3 indexes and the top 17 stocks and coins.** How many of the 17 are coins depends on how they rank against the stocks; `STK_COINS` (a constant above `stocks()` in `index.html`) limits the coins to a list, for example `['BTC-USD','ETH-USD']`. Stocks come from the site's `data/board.json` and coins from `data/crypto.json`, a separate file that the site refreshes on every run, around the clock. Losers appear on the tile with a red negative change; the Chg box shows the stock's or coin's Gainers or Losers rank. A **coin tile** has a CRYPTO badge next to the symbol, the coin's logo, a price with as many decimals as a small price needs, a change and a Volume (dollars traded) over the last 24 hours (the first box is labelled 24h), and links to its website (when known), CoinGecko, Yahoo Finance, TradingView and Reddit; coin ranks count stocks and coins together, like the site's Both view. The tile time is when the stock or coin started trending (the "35m ago" on the tile). The board has no time window of its own: the stocks are the latest stock snapshot, refreshed every 15 minutes from Sunday 9 PM to Friday 8 PM Eastern (overnight, pre-market, regular hours and after-hours), and the coins the latest crypto snapshot, refreshed every 15 minutes round the clock. Outside the regular session a tile has a second price line badged Pre, AH or ON (overnight). Like Trending Topics and Slickdeals, it also ignores the page's 30-day window, so the 20 always have tiles, even a stock or coin that has been on the board for more than 30 days. **Index tiles:** the S&P 500, Dow and Nasdaq (from the `indices` block of that same `board.json`) count towards the 20, with ranks 0.1, 0.2 and 0.3, so they are the first three Stocks & Crypto tiles in each Popular round. Their banner reads "Stocks & Crypto · Index", the pill says INDEX, and they show the level, change, open/high/low, a 52-week line, and a Pre / AH / ON line outside the regular session (implied by SPY, DIA and QQQ, worked out on the Stocks side). They stay out of the header line. |
| **Futures** | `Futures` | The Futures site's `data/board.json` (Kalshi and Polymarket prediction markets; sports games are already left out of it): **20 tiles, 10 from Kalshi and 10 from Polymarket.** From each platform, the top 5 by all-time volume plus the top 5 by volume in the last 24 hours (when a future is on both lists, the next one down takes the second slot), so the tiles are a mix of the biggest and the busiest. The same future on both platforms is shown only once (the 2028 nominee and election questions, for example, are on both): titles are compared with a fuzzy match (words count as the same when they are equal, when one starts the other, or when they are spelled almost alike; years, months, amounts and model numbers must agree), and the better-ranked version stays while the next future takes the place of the other, so each platform still has 10. The code is `fuPick` and `fuSame` above `futures()` in `index.html`. A tile has a graph of the chance (%) of the first two bets over up to 30 days where the image would be, the 4 most likely bets with their chance in percent, volume for all time and for the last 24 hours (each with its rank on that platform, or 50+), the due date, the day the future opened (**Open:**) and a link to the market. The banner reads "Futures · Kalshi" or "Futures · Polymarket". **No dates here:** the source ignores the 30-day window, and its tiles are ordered by volume instead of by date. On **Popular** they follow all-time volume (Kalshi #1, Polymarket #1, Kalshi #2 and so on, within the 10 each platform has here), and on **Latest** 24-hour volume; the rank pill on the tile follows the sort. They stay out of the header line. A starred future only shows on the Favorites tab while it is one of the 20 (the Futures site shows it greyed out when it is not on its board); stars use the Futures site's `futures_favs` list. `FU_TOP` (above `futures()` in `index.html`) is the length of the Futures site's lists (50). |
| **Trending Topics** | `TrendingTopics` | Social media: top 20. Reddit: top 25. Google: everything added in the past hour (up to 25) plus the top 20 overall, each by rank. Google and Reddit tiles show the site's favicon in a boxed button; Social Media tiles show a row of five favicon-only search links (Facebook, X, Threads, Bluesky, Mastodon) for the topic. Social Media tiles use the default `SocialMedia.png` picture, Google tiles use `Google.png` and Reddit tiles use `Reddit.png` when the topic has no image (or its image fails to load or is a tiny placeholder), same as the TrendingTopics site. |
| **Slickdeals** | `SlickDealsTracker` | Every deal from the past 2 hours plus the top 20 overall by rating. Expired deals show an "Expired" badge, and the rating comes from `expired.xml` when it has one. Each tile ends with a centered, boxed "View deal" button with the Slickdeals favicon. |
| **Single Man's Diet** | `SingleManDiet` | Today's and tomorrow's meals from the planner's saved weeks (every week that has dates; if two weeks cover the same day the higher-numbered week wins, and the unsaved current week is used only when no saved week has dates). Meals sit at 8am (breakfast), 10am (brunch), 12pm (lunch), 7pm (dinner) and 10pm (late dinner). On Popular, the meal closest to now comes first, then the rest go forward in time. Regen and Select sit under the photo; Select opens the planner to pick a replacement. The link row starts with a MyFitnessPal link that opens its food search for that meal on the meal's day and under breakfast, lunch or dinner (brunch counts as breakfast, late dinner as dinner), using the same food name as the Walmart and Instacart links, so the food logs there. The dates come from the planner's saved weeks, so changing a week's start date there moves its tiles here; if two saved weeks cover the same day, the one saved later is used. |

The trending, deals, stocks and crypto, futures, and diet feeds ignore the date filter on purpose. They always show their own top lists so no one source takes over the page. Everything else uses a fixed window of the last 30 days (plus the next 12 hours). The old 1 hour / 1 day / 1 week / 1 month buttons were removed. **Tomorrow's items stay hidden until 6pm local time tonight**, then appear on the next minute's refresh.

### Tiles and the header

- Every tile has a purple banner on top with the source name (and the sub category where there is one: Reddit / Google / Social Media for Trending Topics, GitHub / Steam / App Store for Software, Books / Audio Books / Podcasts for Books & Audio, Stock / Crypto / Index for Stocks & Crypto, where Index is the S&P 500 / Dow / Nasdaq tiles, Kalshi / Polymarket for Futures). Tapping it opens that site in the in-page viewer. Sports banners go to that sport's own Sports Dashboard page (`index.html` for college football, `nfl.html`, `mlb.html`, `nba.html`, `nhl.html`, `ncaamb.html`).
- The slanted header line scrolls the titles of what landed on the board in the last hour, separated by stars. If nothing landed in the last hour it falls back to the last day.

## How it works

- **No backend.** On load the page fetches each site's JSON (and `deals.xml` / `expired.xml` for Slickdeals) straight from `raw.githubusercontent.com`. Requests are cached for 5 minutes with a `?v=` parameter, and the page re-renders every 60 seconds.
- **The data repos do the work.** Each of those repos has its own scheduled job (usually GitHub Actions) that refreshes its JSON. Trendslope only reads it, so a tile is only as fresh as its repo's last run.
- **Two domains.** Trendslope lives at `www.trendslope.com`; the sites it shows live at `marcitech.is-a.dev/<repo>`, so inside Trendslope they are cross-origin frames. Three small pieces make that work (details under [Cross-domain pieces](#cross-domain-pieces)): a storage bridge for favorites, `ts-embed.js` loaded by each site so the banner can follow its scroll, and a one-time data transfer from the old address.
- **Menu and in-page viewer.** The menu (or `#/<site>` in the URL) opens a site in a full-screen frame under the Trendslope banner. While a site is open the address follows the page it is showing, so a refresh or a copied link opens that same page: tapping a sport's banner gives `#/sports/nhl.html`, and switching to NBA inside the Sports site changes it to `#/sports/nba.html`. The address is rewritten in place (`history.replaceState`), so it adds no Back steps and does not reload the frame, and nothing stored (cookies, favorites, picks) depends on it. It needs the site's `ts-embed.js` to be the version that reports its page (see Cross-domain pieces); with an older one the address stays at the page the site was opened on. The **Main page** button returns to the grid. A site that loads `ts-embed.js` runs behind the banner and the banner scrolls up and away as you scroll the site (the sliver under the banner's slanted edge takes the site's own color, in light and dark). A site without it opens in a frame that starts below a fixed banner. The **Top** button works in the viewer too: the site reports how far it has scrolled, the button shows after about a screen, and tapping it asks the site to scroll back up (on the Sports pages it sits just above their own Key button).
- **Per-site look.** Each source's tiles are styled by its own file in `css/`, copied from that site so tiles match.

## Favorites and saved settings

- **Favorites tab.** It shows anything you starred here or on the other sites, today's diet meals, and any sports game you made a pick on. Items you starred on another site that are no longer in today's data are rebuilt from the snapshot that site saved.
- **Loading.** Changing the tab, sort or a source chip, and the first load, show a plain "Loading…" right away and then draw the tiles a moment later, so the page never sits frozen on the old view.
- Stars are stored per site in the browser (`movies_favs`, `music_favs`, `stocks_favs`, `futures_favs` and so on), using the same storage as each site, so a favorite saved here shows up there and the other way round. On `www.trendslope.com` that storage is reached through the bridge (below).
- Sports picks are kept in `localStorage` under `fb_pick_pick_<sport>_<id>` (each entry carries an expiry, so picks still lapse every Aug 1). Older `pick_<sport>_<id>` cookies are still read, and removed as picks change. Cookies can't be written from a frame on another site, which is why picks moved to storage.
- A starred stock or coin only shows on the Favorites tab while it is one of the 20 Stocks & Crypto tiles (the Stocks & Crypto site shows it greyed out when it is not on its board). Coins are saved in the same `stocks_favs` list as stocks, as `BTC-USD`, `ETH-USD` and so on.
- Single Man's Diet meals come from the weekly plan saved by the planner in the same browser. If no plan with dates has been saved, no diet tiles show.
- Your last tab, sort and hidden sources are kept in cookies (`ts_tab`, `ts_sort2`, `ts_win`, `ts_hide`) for a year. These belong to whichever address you are on, so they are separate on the old and new address until you transfer them.
- Safari clears script-written storage after about 7 days without a visit to the site. Browsers other than Safari keep it until you clear it.

## Mobile

- On screens 700px wide or less, the banner becomes a slim slanted bar with a small menu button, and the controls and fonts are smaller.
- The page runs under Safari's bars (`viewport-fit=cover`), with padding to keep content clear of the notch and home indicator. Safari decides how its own bar looks, and it stays white on some versions.
- On touch phones, each site opens in the frame at its own mobile scale. A viewport tag inside a frame is ignored, so Trendslope sets the scale itself: Movies, Music and Software 0.8, Stocks & Crypto, Futures and Trending Topics 0.75, Books & Audio 0.62, Slickdeals 0.6, Sports 0.85, Single Man's Diet 1.0. Desktop and tablet are not scaled.

## Cross-domain pieces

- **Storage bridge** (`bridge.html`, in the **root of the `marcitech.is-a.dev` base repo**, not in this repo). On `www.trendslope.com`, `transfer.js` loads it in a hidden frame and reads and writes the favorites keys through `postMessage`. The bridge only answers `www.trendslope.com` and `trendslope.com`, and only for an allowlist of keys (the favorites, the diet planner's saved weeks, and anything starting `fb_`, which includes sports picks and theme). Its address is the `BRIDGE` constant at the top of `transfer.js`; if the file moves, change it there. Keep the bridge on `marcitech.is-a.dev`, because that is where the sites' storage lives.
- **`ts-embed.js`** (also in the base repo's root). Each site loads it with `<script src="/ts-embed.js"></script>` (Sports does it once from `site-key.js`, which every Sports page already loads). Inside Trendslope it says hello (with the page's path, so Trendslope can keep its address on that page), pads the top of the page by the banner's height (a flat strip in the site's own color for Sports), reports how far the page has scrolled so the banner can follow, and scrolls the page back to the top when the Top button is tapped. Outside Trendslope it does nothing.
- **`transfer.js`** (this repo). It is the storage layer (`TSB`) used by `index.html` and the data transfer described below.

Add `?tsdebug=1` to the address to see a small readout of what the frame is sending (`hello`, or a warning if `ts-embed.js` isn't loaded).

## Moving from the old address

On `marcitech.is-a.dev/Trendslope` (the old site) `transfer.js` shows a banner saying the site will be removed on **1/1/2027**, plus a popup with a **Transfer my data** button. The button gathers your favorites, diet weeks, sports picks, `fb_` settings and the `ts_*` cookies, compresses them into the address, and sends you to `www.trendslope.com/#migrate=...`. The new page merges them with anything already there (what is already on the new site wins), clears the address, and reloads once. Nothing is removed from the old site. From 1/1/2027 (`AUTO_FROM` in `transfer.js`) the old site transfers and redirects without asking. Keep `bridge.html` up for as long as the new site is live.

## Files

```
index.html      the whole app (markup, logic, banner, menu, viewer)
transfer.js     storage layer for the cross-domain bridge, plus the old-to-new data transfer and the old site's notice
css/            per-source tile styles: books, deals, diet, fonts, futures, movies, music, software, sports, stocks, trends
diet-shared.js  copy of the Single Man's Diet planner code, used to build the meal tiles
picks-store.js  copy of the Sports Dashboard picks and scores code
runner.gif      banner image
favicon.gif     favicon
SocialMedia.png default picture for Social Media tiles that have no image (copy of the one in the TrendingTopics repo)
Google.png      default picture for Google tiles that have no image (copy of the one in the TrendingTopics repo)
Reddit.png      default picture for Reddit tiles that have no image (copy of the one in the TrendingTopics repo)
```

`diet-shared.js` and `picks-store.js` are copies of files from the other repos. If those change, update the copies here. `picks-store.js` here and in the Sports Dashboard repo must both be the version that keeps picks in `localStorage`.

## Configuration

Settings are constants near the top of the script in `index.html`:

- `U` and `BRANCH`: the GitHub user and branch the data is read from (`mzaiger`, `main`).
- `SITE`: the repo name for each source (for example `deals: 'SlickDealsTracker'`).
- `SITEBASE`: where the full sites are served from (`https://marcitech.is-a.dev/`). Set `window.TS_BASE` before the script to override it.
- `COLORS` and `NAMES`: each source's chip color and label.
- `SITESCALE`: the mobile scale used when a site opens in the frame.
- `SPAGE`: which Sports Dashboard page each sport's tile banner links to.
- `topFor`: how many of a football day's matchups make the Live Stream (6 or more games gives 3, 3 to 5 gives 2, fewer than 3 gives 1). The week's overall top 3 are always added on top of that (`wkTop` in `sports()`).

The Stocks & Crypto repo was renamed from `Stocks` to `StocksCrypto`; `SITE.stocks` holds the new name, so the data is read from `raw.githubusercontent.com/mzaiger/StocksCrypto/main/data/` and the site opens from `marcitech.is-a.dev/StocksCrypto/`. Stock tiles are drawn by `stkTile()` and coin tiles by `coinTile()` (the twin of `coinCardHtml()` on the site) in `index.html`, and both are styled by `css/stocks.css`, which is the site's own stylesheet (`:root` became `:host`; the site's `.kind` badge rule for coin tiles was added to the copy). If a tile changes on the site, copy its `<style>` block over `css/stocks.css` the same way and update `stkTile()` or `coinTile()`. The Pre / AH / ON badge names live in `STK_EXT`, the twin of `EXT` on the Stocks site (an unknown session falls back to AH). The index tiles (S&P 500, Dow, Nasdaq) are drawn by `idxTile()`, the twin of `indexCardHtml()` on the Stocks site, from whatever the `indices` block of the Stocks `board.json` holds, so a new index added in `INDEX_DEFS` there shows up here without an edit.

To add a source: add it to `SITE`, `COLORS` and `NAMES`, write a loader that calls `add([...])` with items shaped like the others, add a tile renderer, and put its styles in `css/`.

## Run locally

Any static server works:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

The data still comes from GitHub, so the grid works locally. On `localhost` the bridge is off and favorites use local storage, so they won't match the sites' real data, and the frames are cross-origin so sites open below a fixed banner.

## Deploy

Push to `main` and turn on GitHub Pages for the repo (Settings, then Pages, then deploy from the `main` branch root). There is nothing to build.

**Custom domain.** In Settings, then Pages, the custom domain is `www.trendslope.com`, with Enforce HTTPS on. At the registrar (Spaceship) the apex has four A records (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and `www` is a CNAME to `mzaiger.github.io`. GitHub redirects `trendslope.com` to `www`. The repo can be renamed without affecting the site, since nothing uses the repo name.

## Credits

Tile data, images and styles come from the repos listed above. Each of them lists its own upstream sources, such as TMDb and OMDb for movies.
