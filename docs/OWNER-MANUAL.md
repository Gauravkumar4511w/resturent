# EmberTable owner manual

How to run your restaurant with EmberTable: take orders from every table, run the kitchen, answer guest requests, confirm payments, manage your menu (including scanning a printed menu with AI), print table QR codes, and set up games and your restaurant details.

> This manual is also in the app: tap the round **?** button at the top of the screen. It is generated from `src/android/help/content/owner.js` by `npm run manuals` — edit that file, not this one.

## Contents

1. [Getting started](#section-start)
   - [Open the owner app](#open-owner)
   - [Sign in with your PIN](#pin)
   - [A quick tour: the five tabs](#tour)
   - [Getting help](#help)
2. [Home dashboard](#section-home)
   - [The Open / Closed switch](#open-closed)
   - [Today’s numbers](#kpis)
   - [“Needs you now”](#needs-you)
   - [Quick actions](#quick-actions)
   - [The live activity feed](#activity)
   - [New-order and request pop-ups](#alerts)
3. [Orders & kitchen](#section-orders)
   - [How an order moves: New → Kitchen → Ready → Served](#orders-flow)
   - [Check a new order and send it to the kitchen](#new-orders)
   - [Kitchen tickets by station](#kitchen-tickets)
   - [What the ticket colours mean](#ticket-colours)
   - [Mark dishes ready (bump)](#bump)
   - [Undo a bump (Recall)](#recall)
   - [Mark an order served](#serve)
   - [See what you served today](#served-list)
4. [Tables & guests](#section-tables)
   - [Read the floor map](#floor-map)
   - [Handle guest requests: Acknowledge → Done](#guest-requests)
   - [Open a table](#table-detail)
   - [Change the seats at a table](#seats)
   - [Close a table when guests leave](#close-table)
5. [Payments](#section-payments)
   - [Confirm cash and bank transfers](#confirm-payments)
   - [Today’s totals by method](#payment-totals)
6. [Menu manager](#section-menu)
   - [Find your way around the menu](#menu-overview)
   - [Add a dish](#add-dish)
   - [Every field of a dish, explained](#dish-fields)
   - [Edit a dish](#edit-dish)
   - [Mark a dish sold out (and back on)](#sold-out)
   - [Delete a dish](#delete-dish)
   - [Manage categories](#categories)
   - [Combos](#combos)
7. [AI menu scan](#section-ai-scan)
   - [What the AI menu scan does](#ai-what)
   - [Take a good photo](#ai-photo)
   - [Scan several pages at once](#ai-pages)
   - [Try it with the sample menu photo](#ai-sample)
   - [Demo mode or connected AI?](#ai-demo-vs-live)
   - [Review the dishes before publishing](#ai-review)
   - [Dishes already on your menu (duplicates)](#ai-duplicates)
   - [Fix a dish the AI got wrong](#ai-edit-dish)
   - [Publish to the live menu](#ai-publish)
   - [Scan history and resuming a scan](#ai-history)
   - [The AI menu scanner card in Settings](#scanner-card)
   - [Connect the real AI (with your developer)](#connect-ai)
8. [Table QR codes](#section-qr)
   - [Print your table QR codes](#print-qr)
   - [Stick the codes on your tables](#place-qr)
   - [If a guest can’t scan](#table-code)
9. [Analytics](#section-analytics)
   - [Read today’s analytics](#analytics-overview)
10. [Games settings](#section-games)
   - [Turn games on or off](#games-onoff)
   - [Set tonight’s prize and the win bonus](#games-prize)
   - [Leaderboard and recent matches](#games-leaderboard)
11. [Settings](#section-settings)
   - [Restaurant details](#restaurant-details)
   - [Guest WiFi](#wifi-settings)
   - [Number of tables and seats](#tables-settings)
   - [Demo controls: Autopilot, Kitchen speed, Demo companions](#demo-controls)
   - [Reset the demo](#reset-demo)
12. [Signing out & switching](#section-account)
   - [Sign out](#sign-out)
   - [Switch to diner mode](#diner-mode)
13. [Something not working?](#troubleshooting)
14. [Questions people ask](#faq)

---

<a id="section-start"></a>
## 1. 🔐 Getting started

<a id="open-owner"></a>
### Open the owner app

*Choose “I run a restaurant” on the first screen.*

1. Open EmberTable on your phone.
2. On the first screen, tap **I run a restaurant**.
3. The PIN screen (**Enter your PIN**) opens.

**Good to know**

- Each phone remembers its role. A diner’s phone and your phone can be used side by side — they share the same restaurant, live.

**Related:** [Sign in with your PIN](#pin) · [A quick tour: the five tabs](#tour)

<a id="pin"></a>
### Sign in with your PIN

*A 4-digit PIN keeps diners out of the owner app. The demo PIN is 2026.*

1. On **Enter your PIN**, tap the four digits on the keypad (or type them on a keyboard).
2. In the demo the PIN is shown on screen: **Demo PIN: 2026**.
3. When the PIN is right, the app opens on **Home** and greets you by name.
4. Wrong PIN? The dots shake and it says **Wrong PIN — try again**. Tap the digits again.

**Good to know**

- Tap the delete key (⌫) to remove the last digit.
- Picked the wrong role? Tap **I’m a diner — not the owner**.

**Related:** [A quick tour: the five tabs](#tour) · [Sign out](#sign-out)

**If something goes wrong:** [I forgot the PIN](#fix-forgot-pin)

<a id="tour"></a>
### A quick tour: the five tabs

*Home, Orders, Tables, Menu and More — at the bottom of the screen.*

1. **Home** — today’s numbers, everything that needs you now, and a live activity feed.
2. **Orders** — new orders, kitchen tickets, food ready to serve, and what you served.
3. **Tables** — the floor map, guest requests and payments.
4. **Menu** — your dishes, sold-out switches, categories and the AI menu scan.
5. **More** — payments, analytics, table QR codes, games settings, settings, help and sign out.

**Good to know**

- Red numbers on the tabs count what is waiting: **Home** = everything that needs you, **Orders** = new orders, **Tables** = guest requests plus payments to confirm.
- Deeper screens have a back arrow at the top left instead of the tabs.

**Related:** [“Needs you now”](#needs-you) · [How an order moves: New → Kitchen → Ready → Served](#orders-flow) · [Read the floor map](#floor-map)

<a id="help"></a>
### Getting help

*The round ? button on every owner screen opens this manual.*

1. Tap the round **?** button at the top right of any owner screen — or **More → Help & manual**.
2. Search in **Search this manual**, or tap a topic.
3. Tap the back arrow to return to where you were.

**Related:** [A quick tour: the five tabs](#tour)

---

<a id="section-home"></a>
## 2. 🏠 Home dashboard

<a id="open-closed"></a>
### The Open / Closed switch

*Show at a glance whether you are taking orders.*

1. On **Home**, the first card has a switch: **Open for orders** (green) or **Closed**.
2. Tap the switch to change it. A message confirms the new status.
3. Your status also shows on **More** next to your name (**Open** or **Closed**).

**Good to know**

- While you are **Closed**, diners see “The kitchen isn’t taking new orders right now” on the menu and can’t place orders. They can still call a waiter, play games and pay.

**Related:** [Today’s numbers](#kpis)

**If something goes wrong:** [Diners can still order after I switched to Closed](#fix-closed-still-ordering)

<a id="kpis"></a>
### Today’s numbers

*Revenue, orders, busy tables, prep time and rating — live.*

1. On **Home**, look under **Today so far**.
2. **Revenue today** — money from paid bills today (tips and average bill shown underneath). Tap it to open **Analytics**.
3. **Orders** — orders placed today, and how many are **still open**.
4. **Tables busy** — tables with guests, out of all your tables, and how many guests.
5. **Avg prep** — average time from sending an order to the kitchen until it is ready. **Avg rating** — today’s average star rating from diners.

**Good to know**

- Cash and bank transfers count as revenue once you confirm them.

**Related:** [Read today’s analytics](#analytics-overview) · [Confirm cash and bank transfers](#confirm-payments)

<a id="needs-you"></a>
### “Needs you now”

*Everything waiting for you, most urgent first, each with its one action.*

1. On **Home**, look under **Needs you now** (the red number shows how many).
2. Guest requests come first — tap **Acknowledge** to tell the guest someone is coming, then **Done** when handled.
3. New orders — tap **Send to kitchen**.
4. Cash and bank transfers — tap **Confirm** once you have the money.
5. Food that is ready — tap **Mark served** when it reaches the table.
6. Tap the text of any row to open that table. If there are more than 6 items, tap **Show all …**.

**Good to know**

- **All caught up** means nothing is waiting.

**Related:** [Handle guest requests: Acknowledge → Done](#guest-requests) · [Check a new order and send it to the kitchen](#new-orders) · [Confirm cash and bank transfers](#confirm-payments) · [Mark an order served](#serve)

**If something goes wrong:** [I don’t get new-order pop-ups](#fix-no-popups)

<a id="quick-actions"></a>
### Quick actions

*Shortcuts to the jobs you do most often.*

1. On **Home**, scroll to **Quick actions**.
2. Tap **Scan menu with AI** to photograph a printed menu, **Add a dish** to add one by hand, or **Table QR codes** to print codes.

**Related:** [Add a dish](#add-dish) · [Print your table QR codes](#print-qr)

<a id="activity"></a>
### The live activity feed

*A running list of everything happening in the restaurant.*

1. On **Home**, scroll to **Live activity** (newest at the top).
2. You see orders placed and sent to the kitchen, food ready and served, guest requests, payments, ratings, menu changes and game results — with how long ago.
3. Tap **Analytics** next to the heading for the full picture.

**Good to know**

- Actions done by the demo autopilot end with “(autopilot)”.

**Related:** [Read today’s analytics](#analytics-overview) · [Demo controls: Autopilot, Kitchen speed, Demo companions](#demo-controls)

<a id="alerts"></a>
### New-order and request pop-ups

*The phone vibrates and shows a message when something new arrives.*

1. While the owner app is open, a new order shows a message like **New order #… from Table …**, and a guest request shows **Table … asked for …**.
2. Tap **View** in the message to jump to it.
3. When several things arrive at once you see one message: **… new things need you**.

**Good to know**

- Pop-ups only appear while the owner app is open on screen. Badges on the tabs always show what is waiting.

**Related:** [“Needs you now”](#needs-you)

**If something goes wrong:** [I don’t get new-order pop-ups](#fix-no-popups)

---

<a id="section-orders"></a>
## 3. 🧾 Orders & kitchen

<a id="orders-flow"></a>
### How an order moves: New → Kitchen → Ready → Served

*The Orders tab has four lanes, one for each step.*

1. Tap **Orders** in the bottom bar. The screen is called **Orders & kitchen**.
2. Use the switch at the top: **New**, **Kitchen**, **Ready**, **Served**. Each shows how many orders are in it.
3. **New** — orders diners just placed. Check them and tap **Send to kitchen**.
4. **Kitchen** — tickets being cooked, by station. Mark dishes ready as they are done.
5. **Ready** — food waiting at the pass. Take it out and tap **Mark served**.
6. **Served** — what you have served today.

**Good to know**

- Diners see each step live on their phone: Ordered → Cooking → Ready → Served.
- With the demo **Autopilot** on, pretend staff move orders along by themselves.

**Related:** [Check a new order and send it to the kitchen](#new-orders) · [Kitchen tickets by station](#kitchen-tickets) · [Mark an order served](#serve) · [Demo controls: Autopilot, Kitchen speed, Demo companions](#demo-controls)

**If something goes wrong:** [A diner says their order didn’t arrive](#fix-order-didnt-arrive)

<a id="new-orders"></a>
### Check a new order and send it to the kitchen

*Every order lands in New first, so you can check it before cooking starts.*

1. Open **Orders** → **New**.
2. Each card shows the table, order number, guest, dishes (with **Half**, spice level, combo and notes) and a timer for how long it has waited.
3. Read any note (📝) from the guest.
4. Tap **Send to kitchen**. The order moves to **Kitchen** and the diner’s tracker starts its countdown.

**Good to know**

- Tap the black table badge to open that table.
- On a table’s page you can send all its new orders at once with **Send all new (…)**.

**Related:** [Kitchen tickets by station](#kitchen-tickets) · [Open a table](#table-detail)

<a id="kitchen-tickets"></a>
### Kitchen tickets by station

*Each order becomes a ticket; filter by Tandoor, Curry or Drinks.*

1. Open **Orders** → **Kitchen**.
2. Tap a station chip — **All**, **Tandoor**, **Curry** or **Drinks** — to see only that station’s dishes. The numbers show how many open tickets each station has.
3. Each ticket shows the table, order number, a timer since it reached the kitchen, the guest’s name and notes.
4. Tap **Start cooking** to mark waiting dishes as cooking.
5. With a station chosen, the ticket also lists the same order’s dishes at other stations (“Same order elsewhere”).

**Good to know**

- Oldest tickets are at the top; finished ones drop to the bottom.
- Each dish’s station is set in the menu manager (**Kitchen station**).

**Related:** [What the ticket colours mean](#ticket-colours) · [Mark dishes ready (bump)](#bump) · [Every field of a dish, explained](#dish-fields)

<a id="ticket-colours"></a>
### What the ticket colours mean

*Green, yellow and red show how long a ticket has been in the kitchen.*

1. Look at the coloured band at the top of each kitchen ticket.
2. **Green — On time**: under 8 minutes in the kitchen.
3. **Yellow — Getting long**: 8 to 15 minutes.
4. **Red — Running late**: over 15 minutes. Check on it first.
5. A ticket whose dishes are all ready turns pale green and says **All ready** (or **… done** for a station).

**Good to know**

- Times are “kitchen time”. With the demo **Kitchen speed** at **15× fast demo**, a ticket can go red after about a minute of real time.

**Related:** [Kitchen tickets by station](#kitchen-tickets) · [Demo controls: Autopilot, Kitchen speed, Demo companions](#demo-controls)

**If something goes wrong:** [A kitchen ticket is red](#fix-ticket-red)

<a id="bump"></a>
### Mark dishes ready (bump)

*Tap a dish when it is done, or bump a whole station or ticket.*

1. On a kitchen ticket, tap a dish (“tap a dish when it’s ready”) to mark just that dish **Ready**. It is crossed out in green.
2. Or tap **Bump Tandoor** / **Bump Curry** / **Bump Drinks** (when a station is chosen) to mark that station’s dishes ready.
3. With **All** chosen, tap **Bump whole ticket** to mark every dish ready.
4. When every dish in an order is ready, it moves to **Ready** and the diner sees “Ready!”.

**Related:** [Undo a bump (Recall)](#recall) · [Mark an order served](#serve)

**If something goes wrong:** [A kitchen ticket is red](#fix-ticket-red)

<a id="recall"></a>
### Undo a bump (Recall)

*Marked something ready by mistake? Put it back to cooking.*

1. On the ticket, tap **Recall**.
2. The ready dishes in your current view (that station, or the whole ticket on **All**) go back to **Cooking**.

**Good to know**

- Recall works while the order is still in the kitchen. Once it is served it can’t be recalled.

**Related:** [Mark dishes ready (bump)](#bump)

<a id="serve"></a>
### Mark an order served

*Tell the app (and the diner) the food reached the table.*

1. Open **Orders** → **Ready**. Each card says “take it to the table”.
2. Carry the food out.
3. Tap **Mark served**. The diner’s tracker shows **Served**.

**Good to know**

- You can also tap **Mark served** in **Needs you now** on **Home**, or **Serve ready (…)** on a table’s page.
- **Mark served** on an order that isn’t fully ready marks all its dishes ready too.

**Related:** [See what you served today](#served-list) · [“Needs you now”](#needs-you)

<a id="served-list"></a>
### See what you served today

*The Served lane lists today’s served orders, newest first.*

1. Open **Orders** → **Served**.
2. Each row shows the table, order number, dishes, time served and amount.
3. Tap a row to open that table.

**Related:** [How an order moves: New → Kitchen → Ready → Served](#orders-flow)

---

<a id="section-tables"></a>
## 4. 🪑 Tables & guests

<a id="floor-map"></a>
### Read the floor map

*Every table as a tile, coloured by what is happening there.*

1. Tap **Tables** in the bottom bar. The screen is called **Your floor** and the top line says how many tables are busy.
2. Each tile shows the table number, guests out of seats (for example **3/4**) and a status.
3. **Free** (white) — no guests. **Seated** (blue) — guests are in but haven’t ordered. **New order** (red) — an order is waiting for you to send it to the kitchen.
4. **Cooking** (yellow) — food is in the kitchen. **Food ready** (green) — food is waiting to be served. **Eating** (purple) — everything is served.
5. **Paying** (yellow) — someone has paid or is paying. **Paid** (green) — the whole bill is settled.
6. A red outline and a flashing **HELP** badge mean a guest request is open. A small yellow **₹** means a cash or bank payment needs confirming.

**Good to know**

- Tap a tile to open that table.

**Related:** [Open a table](#table-detail) · [Handle guest requests: Acknowledge → Done](#guest-requests)

<a id="guest-requests"></a>
### Handle guest requests: Acknowledge → Done

*Waiter calls, water, napkins, the bill and cutlery all arrive here.*

1. Open **Tables** and scroll to **Guest requests** (also on **Home** under **Needs you now**).
2. Each row shows the table, what they asked for, who asked and how long ago.
3. Tap **Acknowledge** when someone is on the way. The diner sees **Seen by …** with your name.
4. Tap **Done** once it is handled. The diner sees **Done**.

**Good to know**

- Diners can cancel a request themselves; it then disappears from your list.
- With **Autopilot** on, pretend staff acknowledge after about 15 seconds and finish about 25 seconds later.

**Related:** [Read the floor map](#floor-map) · [Demo controls: Autopilot, Kitchen speed, Demo companions](#demo-controls)

<a id="table-detail"></a>
### Open a table

*Everything about one table on one page.*

1. Tap a table on **Tables** (or a row in **Needs you now**).
2. The top card shows the status, when it opened, guests and seats.
3. Shortcut buttons appear when needed: **Send all new (…)** and **Serve ready (…)**.
4. Scroll for **Guests** (**On their phone** or **Demo guest**), **Requests**, **Orders** with their stage, the **Bill**, **Payments** (with **Confirm** for cash and bank) and the table’s QR code.

**Good to know**

- **Still to pay** on the bill shows what the table owes; **Waiting for you to confirm** shows cash and bank transfers to check.

**Related:** [Close a table when guests leave](#close-table) · [Confirm cash and bank transfers](#confirm-payments) · [Change the seats at a table](#seats)

**If something goes wrong:** [A diner says their order didn’t arrive](#fix-order-didnt-arrive)

<a id="seats"></a>
### Change the seats at a table

*Set how many people a table seats.*

1. Open the table.
2. In the top card, use **−** and **+** under **Seats** (1 to 20).
3. The floor map shows the new number straight away.

**Good to know**

- You can also set every table’s seats in **More → Settings → Tables → Seats per table**.

**Related:** [Number of tables and seats](#tables-settings)

<a id="close-table"></a>
### Close a table when guests leave

*Clear the table so it shows as free for the next guests.*

1. Open the table and scroll to the bottom.
2. Tap **Close table**.
3. Read the message: if money is still unpaid or unconfirmed, it warns you in red.
4. Tap **Close table** to confirm. The table becomes **Free**, its open requests are cleared, and diners’ phones show **Thanks for dining with us**.

**Good to know**

- Close a table only after guests have paid and left — closing ends the session for every guest at the table.
- With **Autopilot** on, fully paid tables with only demo guests are cleared about a minute after paying.

**Related:** [Open a table](#table-detail) · [Confirm cash and bank transfers](#confirm-payments)

**If something goes wrong:** [I can’t reduce the number of tables](#fix-reduce-tables) · [A table looks busy after the guests left](#fix-table-busy)

---

<a id="section-payments"></a>
## 5. 💵 Payments

<a id="confirm-payments"></a>
### Confirm cash and bank transfers

*UPI, Google Pay and Card are paid instantly. Cash and bank transfers wait for you.*

1. Open **More → Payments** (or tap the **Payments** card at the bottom of **Tables**).
2. Under **To confirm** you see each cash or bank payment: amount (including tip), method, table, guest and how long ago.
3. Collect the cash, or check the transfer arrived (the diner uses a reference starting with **EMB-**).
4. Tap **Confirm**. The diner’s screen changes to **Paid** by itself, and their reward points are added.

**Good to know**

- You can also confirm from **Home → Needs you now** or on the table’s page.
- Only confirm once you actually have the money — confirming can’t be undone.

**Related:** [Today’s totals by method](#payment-totals) · [Open a table](#table-detail)

**If something goes wrong:** [A cash payment is stuck on pending](#fix-cash-pending) · [A table looks busy after the guests left](#fix-table-busy)

<a id="payment-totals"></a>
### Today’s totals by method

*How much came in by UPI, Google Pay, Card, Cash and Bank transfer.*

1. Open **More → Payments**.
2. **Today by method** shows **Collected today**, tips, and a bar for each method with its share.
3. **All payments today** lists every payment with its table, time, tip and **Paid** or **Pending**.

**Related:** [Confirm cash and bank transfers](#confirm-payments) · [Read today’s analytics](#analytics-overview)

---

<a id="section-menu"></a>
## 6. 📖 Menu manager

<a id="menu-overview"></a>
### Find your way around the menu

*Every dish, its price and a sold-out switch — plus categories, combos and AI scan.*

1. Tap **Menu** in the bottom bar. The top line shows how many dishes you have and how many are sold out.
2. At the top: **Scan your printed menu with AI**, **Scan history** and **Categories**.
3. Search with **Search dishes**, or tap a category chip to filter.
4. Each dish row shows its price and category, an **AI** tag if the AI scan added it, and **Sold out** if it is switched off.
5. Tap a dish to edit it. Tap the red **Add dish** button to add a new one.

**Related:** [Add a dish](#add-dish) · [Mark a dish sold out (and back on)](#sold-out) · [Manage categories](#categories)

<a id="add-dish"></a>
### Add a dish

*Add a dish by hand — diners see it seconds later.*

1. Open **Menu** and tap **Add dish** (bottom right) — or **Home → Add a dish**.
2. Fill in **Dish name**, **Category** and **Price (full portion)**. These three are required.
3. Add a **Description**, choose **Veg** or **Non-veg**, and set the options, allergens, kitchen station, prep time and picture (see “Every field of a dish”).
4. Tap **Add to menu** at the bottom. A message confirms it and diners see it with a **New** tag.

**Good to know**

- If a field is wrong, it turns red with a short explanation — fix it and tap **Add to menu** again.
- Two dishes can’t have the same name.

**Related:** [Every field of a dish, explained](#dish-fields) · [Edit a dish](#edit-dish)

**If something goes wrong:** [The scan failed, or the photo is too blurry](#fix-scan-failed) · [It says a dish “is already on the menu”](#fix-name-taken)

<a id="dish-fields"></a>
### Every field of a dish, explained

*What each box on the dish screen does for diners and the kitchen.*

1. **Dish name** — 2 to 60 letters, different from every other dish.
2. **Category** — the menu tab it appears under. Choose **+ New category…** to type a new one in **New category name**.
3. **Price (full portion)** — in rupees, more than ₹0. **Description** — up to 240 letters. **Type** — **Veg** (green mark) or **Non-veg** (red mark).
4. **Spicy** — diners pick a spice level (Mild to Extra hot). **Half portion offered** — diners can order a half at 60% of the price. **Available now** — off shows the dish as **Sold out**.
5. **Allergens** — tap any it contains: Dairy, Nuts, Gluten, Egg, Fish, Soy. Diners see them on the dish.
6. **Kitchen station** — **Tandoor**, **Curry** or **Drinks**: where its ticket goes. **Prep time** — 1 to 90 minutes; sets the diner’s countdown. **Picture** — the emoji shown on the menu.

**Related:** [Add a dish](#add-dish) · [Kitchen tickets by station](#kitchen-tickets)

<a id="edit-dish"></a>
### Edit a dish

*Change a price, description or any other detail.*

1. Open **Menu** and tap the dish. **Edit dish** opens.
2. Change any field.
3. Tap **Save changes**. Diners see the change straight away.

**Good to know**

- Dishes added by the AI scan say “Added by the AI menu scan — check the details.” — worth a quick look.
- Price changes apply to new orders only; orders already placed keep their price.

**Related:** [Every field of a dish, explained](#dish-fields) · [Delete a dish](#delete-dish)

**If something goes wrong:** [The AI read a price wrong](#fix-scan-price-wrong) · [It says a dish “is already on the menu”](#fix-name-taken)

<a id="sold-out"></a>
### Mark a dish sold out (and back on)

*One switch per dish — diners see it instantly.*

1. Open **Menu** and find the dish.
2. Tap the switch on the right of its row to turn it off. A message says **… marked sold out** (tap **Undo** if that was a mistake).
3. Diners see it greyed out as **Sold out tonight** and can’t order it. It is also left out of any cart it was in.
4. Tap the switch again when it is back. The message says **… is back on the menu**.

**Good to know**

- Any combo containing a sold-out dish shows **Not available** to diners.
- You can also use **Available now** on the dish’s edit screen.

**Related:** [Delete a dish](#delete-dish) · [Combos](#combos)

**If something goes wrong:** [A dish shows on the menu but shouldn’t](#fix-dish-shouldnt-show) · [Diners can still order after I switched to Closed](#fix-closed-still-ordering)

<a id="delete-dish"></a>
### Delete a dish

*Remove a dish from the menu for good.*

1. Open **Menu** and tap the dish.
2. Scroll to the bottom and tap **Delete dish**.
3. Tap **Delete** to confirm. It disappears from every diner’s menu right away.

**Good to know**

- Past orders and bills keep the dish, so nothing is lost.
- Combos that include it are switched off.
- Only off for tonight? Use the sold-out switch instead — it is easy to switch back.

**Related:** [Mark a dish sold out (and back on)](#sold-out) · [Edit a dish](#edit-dish)

**If something goes wrong:** [A dish shows on the menu but shouldn’t](#fix-dish-shouldnt-show) · [Duplicates after scanning](#fix-scan-duplicates)

<a id="categories"></a>
### Manage categories

*Add, rename, reorder and delete the menu tabs diners see.*

1. Open **Menu** → **Categories**. The screen is called **Menu categories**; diners see the categories as tabs in this order.
2. Use the up and down arrows to change the order.
3. Tap the pencil to rename a category (its dishes move with it), then **Save**.
4. Tap the bin to delete a category. Only empty categories can be deleted.
5. To add one, type a name under **Add a category** and tap **Add**.

**Good to know**

- To empty a category, edit each dish and choose another **Category**, or delete the dishes.

**Related:** [Every field of a dish, explained](#dish-fields) · [Find your way around the menu](#menu-overview)

**If something goes wrong:** [I can’t delete a category](#fix-category-delete)

<a id="combos"></a>
### Combos

*Switch your combo deals on or off.*

1. Open **Menu** and scroll to **Combos**. Each shows its price and the dishes in it.
2. Tap the switch on a combo to take it off the menu or put it back.
3. Diners see combos under **Combos · save more**, with the saving.

**Good to know**

- A combo is automatically shown as **Not available** while any of its dishes is sold out.
- Creating new combos or changing what is in them isn’t possible in the app yet — ask your developer.

**Related:** [Mark a dish sold out (and back on)](#sold-out) · [Find your way around the menu](#menu-overview)

**If something goes wrong:** [A dish shows on the menu but shouldn’t](#fix-dish-shouldnt-show)

---

<a id="section-ai-scan"></a>
## 7. ✨ AI menu scan

<a id="ai-what"></a>
### What the AI menu scan does

*Photograph your printed menu — AI reads every dish and price, you check them, then publish.*

1. Open **Menu** and tap **Scan your printed menu with AI** (or **Home → Scan menu with AI**). The **Scan menu** screen opens: **Photograph your menu**.
2. Add photos of your menu pages (or the sample photo), then tap **Read … pages with AI**.
3. The AI reads the photos: **Uploading → Reading the menu → Finding prices → Sorting into categories**.
4. You review the dishes on **Check the dishes** — fix anything, untick what you don’t want.
5. Tap **Publish … dishes**. Only then do they appear on diners’ menus.

**Good to know**

- Nothing goes live until you tap **Publish**.
- The coloured label at the top (**Demo mode** or **Connected — Claude**) tells you whether a real AI is reading your photos.

**Related:** [Take a good photo](#ai-photo) · [Demo mode or connected AI?](#ai-demo-vs-live) · [Review the dishes before publishing](#ai-review)

<a id="ai-photo"></a>
### Take a good photo

*A sharp, bright, flat photo of the whole page gives the best results.*

1. On **Photograph your menu**, tap **Take a photo**. Your phone’s camera opens (allow camera access if asked).
2. Lay the menu flat on a table and fit the whole page in the frame.
3. Use bright, even light — avoid glare from lamps and shadows from your phone or hand.
4. Take one page per photo. It appears under **Pages** as **Page 1**.
5. If it is sideways, tap the rotate button on the photo. Tap **×** on it to remove it and try again.

**Good to know**

- Already have photos? Tap **Choose from gallery**.
- Glossy or laminated menus reflect light — tilt the menu slightly or move away from the lamp.
- If a photo “couldn’t be opened”, take it again or use a JPEG or PNG picture.

**Related:** [Scan several pages at once](#ai-pages) · [Try it with the sample menu photo](#ai-sample)

**If something goes wrong:** [The scan failed, or the photo is too blurry](#fix-scan-failed)

<a id="ai-pages"></a>
### Scan several pages at once

*Up to 5 pages in one scan.*

1. Add each page: tap **Take a photo** again for every page, or **Choose from gallery** and pick several photos at once.
2. Check the count next to **Pages** (for example **3 / 5**) and the order of the pages.
3. Tap **Read 3 pages with AI** (the button shows your number of pages).
4. Wait on **Reading your menu…** — it usually takes a few seconds per page. Tap **Cancel** to stop.

**Good to know**

- A menu with more than 5 pages? Scan it in two goes — each scan is reviewed and published separately.
- If you see “Photos too large”, remove a page or scan fewer pages at once.

**Related:** [Take a good photo](#ai-photo) · [Review the dishes before publishing](#ai-review)

**If something goes wrong:** [The scan failed, or the photo is too blurry](#fix-scan-failed)

<a id="ai-sample"></a>
### Try it with the sample menu photo

*No menu to hand? The app can draw a sample printed menu for you.*

1. On **Photograph your menu**, tap **Use a sample menu photo**. A page marked **Sample** is added.
2. Tap **Read 1 page with AI**.
3. Review the dishes found on the sample page, exactly as with a real menu.
4. Publish if you like — or tap the back arrow to leave without changing your menu.

**Good to know**

- Sample dishes you publish are real menu dishes. Delete them from **Menu** afterwards, or use **Reset demo**.

**Related:** [Review the dishes before publishing](#ai-review) · [Demo mode or connected AI?](#ai-demo-vs-live)

<a id="ai-demo-vs-live"></a>
### Demo mode or connected AI?

*Until an AI key is set up, the scanner runs in demo mode with sample dishes.*

1. Look at the label on **Photograph your menu** (also in **More → Settings → AI menu scanner**).
2. **Demo mode** — no AI key is set up yet, so every scan returns sample dishes, not the dishes in your photo. Reviewing and publishing still work.
3. **Connected — Claude** (or **Connected — Custom API**) — your photos are really read by AI.
4. On the review screen, results are labelled **Demo results** or **Read by Claude**.
5. To check, open **More → Settings → AI menu scanner** and tap **Test connection**.

**Good to know**

- In demo mode the sample menu photo returns exactly the dishes printed on it.
- To read your real menu, the AI key has to be connected — see “Connect the real AI”.

**Related:** [Connect the real AI (with your developer)](#connect-ai) · [The AI menu scanner card in Settings](#scanner-card)

**If something goes wrong:** [The AI scan says “Demo mode” (or added dishes that aren’t on my menu)](#fix-scan-demo-mode)

<a id="ai-review"></a>
### Review the dishes before publishing

*Check every dish the AI found; fix prices, untick what you don’t want.*

1. After reading, **Check the dishes** shows how many dishes were found, grouped by category. A **New category** label means that category will be created.
2. Each dish has a tick box. Untick any dish you don’t want. **Select all** and **Select none** do it for every dish.
3. Check each price in the **₹** box on the right and type a correction if needed.
4. **Check this** means the AI wasn’t sure — tap it and compare with your printed menu.
5. **Needs a price** means no price was found. Type one, or untick the dish — you can’t publish until you do.
6. Tap the pencil on a dish to change anything else (see “Fix a dish the AI got wrong”).

**Good to know**

- The line above the button sums it up, like “9 new · 1 update · 1 skipped”.
- **Half / Full** means the AI found two prices (a half portion is offered).

**Related:** [Fix a dish the AI got wrong](#ai-edit-dish) · [Dishes already on your menu (duplicates)](#ai-duplicates) · [Publish to the live menu](#ai-publish)

**If something goes wrong:** [The AI read a price wrong](#fix-scan-price-wrong) · [I can’t tap Publish after a scan](#fix-scan-cant-publish)

<a id="ai-duplicates"></a>
### Dishes already on your menu (duplicates)

*When a scanned dish has the same name as one on your menu, you choose what happens.*

1. A scanned dish that matches a live dish shows **On your menu** and “Already on your menu at ₹… — this scan says ₹…”.
2. Choose **Update price** to give your existing dish the new price (this is chosen for you).
3. Choose **Add as new** to keep your dish and add the scanned one as a second dish.
4. Choose **Skip** to leave your menu as it is for that dish.

**Good to know**

- **Update price** changes only the price (and adds the scanned description if your dish had none). Your category, veg mark, spice setting, allergens and sold-out switch stay as you set them.
- **Add as new** adds the scanned dish with a number after its name, e.g. “Paneer Tikka (2)”, so both can be edited. Rename it in **Menu** if you like.

**Related:** [Review the dishes before publishing](#ai-review) · [Delete a dish](#delete-dish)

**If something goes wrong:** [Duplicates after scanning](#fix-scan-duplicates)

<a id="ai-edit-dish"></a>
### Fix a dish the AI got wrong

*Change the name, price, category and more before it goes live.*

1. On **Check the dishes**, tap the pencil next to the dish (or its **Check this** label). **Edit dish** opens.
2. Correct the **Dish name** and **Price**. Pick a **Category**, or choose **+ New category…** and type one.
3. Set **Vegetarian**, **Spicy** and **Half portion available**, add a **Description** and tap any **Allergens**.
4. Tap **Save**. The dish is ticked and marked as checked.

**Good to know**

- The kitchen station, prep time and picture are filled in for you. Change them after publishing in **Menu** → the dish.

**Related:** [Review the dishes before publishing](#ai-review) · [Edit a dish](#edit-dish)

**If something goes wrong:** [The AI read a price wrong](#fix-scan-price-wrong)

<a id="ai-publish"></a>
### Publish to the live menu

*One tap puts the ticked dishes on every diner’s menu.*

1. When everything looks right, tap **Publish … dishes** at the bottom.
2. You see **… dishes are live**, with each dish marked **New** or **Updated**.
3. Diners see the new dishes straight away (with a **New** tag). In your menu manager they carry an **AI** tag.
4. Tap **View menu** to see them, or **Scan another page** to keep going.

**Good to know**

- If the button says **Tick dishes to publish**, nothing is ticked. If it is greyed out with a missing-price message, add the price or untick that dish.

**Related:** [Review the dishes before publishing](#ai-review) · [Find your way around the menu](#menu-overview)

**If something goes wrong:** [I can’t tap Publish after a scan](#fix-scan-cant-publish)

<a id="ai-history"></a>
### Scan history and resuming a scan

*Every recent scan is kept so you can come back to it.*

1. Open **Menu → Scan history** (or tap the clock icon at the top of the scan screen). The screen is called **Menu scans**.
2. Each scan shows when it was made, pages, dishes and a status: **Reading**, **Ready to review**, **Published (… added, … updated)** or **Failed**.
3. Tap a scan marked **Ready to review** to pick up where you left off and publish it.
4. To remove a scan, tap its bin icon, then **Delete**. Dishes it already published stay on your menu.

**Good to know**

- The 12 most recent scans are kept.
- When you resume, your ticks and fixes are still there — the app saves them as you go.
- Tap **Scan a new page** to start another scan.

**Related:** [Review the dishes before publishing](#ai-review) · [What the AI menu scan does](#ai-what)

**If something goes wrong:** [A scan is stuck on “Reading” (or “This scan didn’t finish”)](#fix-scan-stuck)

<a id="scanner-card"></a>
### The AI menu scanner card in Settings

*See which AI reads your photos and test the connection.*

1. Open **More → Settings** and scroll to **AI menu scanner**.
2. The label shows the status: **Demo mode**, **Connected — Claude**, **Connected — Custom API**, or a problem such as **Scanner unreachable** or **Claude chosen — key missing**.
3. Tap **Test connection** to check again. A message says whether it is working.
4. Tap **How to connect your AI** for the setup steps (to share with your developer), or **Scan a menu** to start a scan.

**Related:** [Connect the real AI (with your developer)](#connect-ai) · [Demo mode or connected AI?](#ai-demo-vs-live)

**If something goes wrong:** [The scanner says “AI key rejected”, “key missing” or “Scanner unreachable”](#fix-scan-key-problem)

<a id="connect-ai"></a>
### Connect the real AI (with your developer)

*A one-time setup on the server — the AI key never goes into the app.*

1. Get an AI key. The scanner works with Claude by Anthropic: create an API key in your Anthropic account (or ask your developer to). Treat it like a password.
2. Ask your developer to put the key in the app’s settings file on the server: copy the file .env.example to .env.local in the project folder and add the line ANTHROPIC_API_KEY= followed by your key.
3. Restart the app server (your developer does this).
4. Open **More → Settings → AI menu scanner** and tap **Test connection**. It should say **Connected — Claude**.
5. For the Android app installed on phones, your developer also runs the small scan server and builds the app to point at it. Everything is explained for them in server/menu-ai/README.md.

**Good to know**

- Using a different AI service? Your developer can connect it instead (settings MENU_AI_PROVIDER, MENU_AI_ENDPOINT and MENU_AI_KEY).
- Never type the key into the app, and never put it in a setting that starts with VITE_ — those end up inside the app where anyone could read them.
- Real AI scans use your AI account’s credits. Photos are sent to the AI to be read and aren’t stored by the scan server.

**Related:** [The AI menu scanner card in Settings](#scanner-card) · [Demo mode or connected AI?](#ai-demo-vs-live)

**If something goes wrong:** [The AI scan says “Demo mode” (or added dishes that aren’t on my menu)](#fix-scan-demo-mode) · [The scanner says “AI key rejected”, “key missing” or “Scanner unreachable”](#fix-scan-key-problem)

---

<a id="section-qr"></a>
## 8. 🔳 Table QR codes

<a id="print-qr"></a>
### Print your table QR codes

*One real, scannable code per table — print them all at once.*

1. Open **More → Table QR codes** (or **Home → Table QR codes**).
2. Read **How diners use it** — three short steps.
3. Tap **Print all … codes** (or the printer icon at the top).
4. Your print screen opens with one card per table: your restaurant name, the QR code, the table number and “Scan to see the menu & order”. Choose your printer, or save as PDF to print elsewhere.

**Good to know**

- Printing works from a browser. In the Android app, open the owner app in a browser on a computer (same PIN) and print from there.
- Codes never change, so you only print once. If you add tables later, print again for the new ones.
- Each table’s page also shows its code, with **All QR codes**.

**Related:** [Stick the codes on your tables](#place-qr) · [Number of tables and seats](#tables-settings)

**If something goes wrong:** [The printed QR code won’t scan](#fix-qr-print) · [Nothing happens when I tap Print](#fix-print-nothing)

<a id="place-qr"></a>
### Stick the codes on your tables

*Put each code where guests can easily scan it.*

1. Cut out each card and check the table number on it.
2. Stick it on the matching table, or slide it into a table stand, face up.
3. Test one: open your phone camera, point it at the code and check the right table opens.

**Good to know**

- Avoid shiny laminate that reflects ceiling lights, and don’t print the codes too small (at least 4 cm wide).
- Each card also says “No camera? Open EmberTable and type code T…”, so guests can type the code instead.

**Related:** [Print your table QR codes](#print-qr) · [If a guest can’t scan](#table-code)

**If something goes wrong:** [The printed QR code won’t scan](#fix-qr-print)

<a id="table-code"></a>
### If a guest can’t scan

*Guests can type the table code or pick the table instead.*

1. Tell the guest to open EmberTable and tap **I’m dining**.
2. Under **Or type your table code** they type the table number (like **5** or **T5**) and tap **Go** — or they pick it under **Or pick your table**.

**Related:** [Stick the codes on your tables](#place-qr)

---

<a id="section-analytics"></a>
## 9. 📊 Analytics

<a id="analytics-overview"></a>
### Read today’s analytics

*Revenue, busiest hour, payment methods, top dishes, ratings and games.*

1. Open **More → Analytics** (or tap **Revenue today** on **Home**). Everything covers today and updates live.
2. The four boxes show **Revenue** (paid bills, without tips), **Average bill** per paid table, **Tips** and **Orders**.
3. **Revenue by hour** — a bar per hour; the busiest hour is named at the top. Tap a bar for details.
4. **Payments by method**, **Top dishes** (the five most ordered) and **Ratings** (average and how many of each star).
5. **Games tonight** — games finished today and the table leaderboard.

**Related:** [Today’s numbers](#kpis) · [Today’s totals by method](#payment-totals) · [Leaderboard and recent matches](#games-leaderboard)

---

<a id="section-games"></a>
## 10. 🎮 Games settings

<a id="games-onoff"></a>
### Turn games on or off

*Choose which of the five table games diners can play.*

1. Open **More → Games settings**. It says how many games are on.
2. Under **Games**, each game has a switch: **Spice Quiz**, **Chili Tap**, **Emoji Dish Guess**, **Memory Feast** and **Roti Boxes**.
3. Tap a switch to turn that game off (or on). A message confirms it, and diners’ **Play** tab updates straight away.

**Good to know**

- Games already being played finish normally.

**Related:** [Set tonight’s prize and the win bonus](#games-prize) · [Leaderboard and recent matches](#games-leaderboard)

**If something goes wrong:** [Games aren’t showing for diners](#fix-games-missing)

<a id="games-prize"></a>
### Set tonight’s prize and the win bonus

*Give tables something to play for.*

1. Open **More → Games settings** and scroll to **Prize & points**.
2. Type the prize in **Tonight’s prize** — it is shown to every table on the leaderboard.
3. Set **Win bonus (table points)** — extra points the winning table gets in a table-vs-table match (a whole number from 0 to 500).
4. Tap **Save**.

**Good to know**

- Handing out the prize is up to you — the app shows the leaderboard, but it doesn’t give the prize automatically.

**Related:** [Leaderboard and recent matches](#games-leaderboard)

<a id="games-leaderboard"></a>
### Leaderboard and recent matches

*See which table is winning tonight.*

1. Open **More → Games settings**.
2. **Tonight’s table leaderboard** ranks open tables by points, with who is sitting there. The leader has a trophy.
3. **Recent matches** lists the last games: game, tables, whether it was **With my table** or **Table vs table**, and the winner.

**Good to know**

- A table’s points start from zero each time it is opened for new guests.

**Related:** [Set tonight’s prize and the win bonus](#games-prize) · [Read today’s analytics](#analytics-overview)

---

<a id="section-settings"></a>
## 11. ⚙️ Settings

<a id="restaurant-details"></a>
### Restaurant details

*Name, tagline, address, phone and GST rate.*

1. Open **More → Settings**. **Restaurant** is the first card.
2. Edit **Restaurant name**, **Tagline**, **Address** and **Phone**.
3. Set **GST rate (%)** — added to every bill (0 to 28; restaurants usually charge 5%).
4. Tap **Save details**. Diners see the new details straight away.

**Good to know**

- Further down the same screen: **Guest WiFi**, **Tables**, **AI menu scanner**, **Demo controls** and **Reset demo**.

**Related:** [Guest WiFi](#wifi-settings) · [The AI menu scanner card in Settings](#scanner-card) · [Demo controls: Autopilot, Kitchen speed, Demo companions](#demo-controls)

<a id="wifi-settings"></a>
### Guest WiFi

*The WiFi name and password diners can copy with one tap.*

1. Open **More → Settings** and find **Guest WiFi**.
2. Type the **WiFi name** and **WiFi password**.
3. Tap **Save WiFi**. Diners see it on their **Order** tab and in **My table**.

**Related:** [Restaurant details](#restaurant-details)

<a id="tables-settings"></a>
### Number of tables and seats

*Add or remove tables and set seats for each.*

1. Open **More → Settings** and find **Tables**.
2. Use **−** and **+** next to **Number of tables** (1 to 40). New tables get 4 seats and their own QR code.
3. Tap **Seats per table** to open the list, then use **−** and **+** for each table.

**Good to know**

- Only free tables can be removed, and they are removed from the end (highest number first). Close busy tables first.
- Added tables? Print their QR codes in **More → Table QR codes**.

**Related:** [Print your table QR codes](#print-qr) · [Change the seats at a table](#seats)

**If something goes wrong:** [I can’t reduce the number of tables](#fix-reduce-tables)

<a id="demo-controls"></a>
### Demo controls: Autopilot, Kitchen speed, Demo companions

*Make the demo run itself, or do everything by hand.*

1. Open **More → Settings** and find **Demo controls**.
2. **Autopilot** (on by default) — pretend staff send orders to the kitchen (within about 20 seconds), cook them, serve them about 25 seconds after they are ready, answer requests and confirm cash and bank payments (after about 25 seconds). Turn it off to do it all yourself.
3. **Kitchen speed** — **1× real time** or **15× fast demo** (a 12-minute dish is ready in under a minute).
4. **Demo companions** — fill empty seats at a newly opened table with pretend guests, so one person can try games and bill splitting.

**Good to know**

- Your own taps always win: you can send, bump or serve before the autopilot does.

**Related:** [Reset the demo](#reset-demo) · [How an order moves: New → Kitchen → Ready → Served](#orders-flow)

**If something goes wrong:** [Orders move on their own](#fix-autopilot-moving) · [A kitchen ticket is red](#fix-ticket-red) · [A cash payment is stuck on pending](#fix-cash-pending)

<a id="reset-demo"></a>
### Reset the demo

*Start a fresh evening service on every phone.*

1. Open **More → Settings** and scroll to the bottom.
2. Tap **Reset demo**.
3. Read the warning and tap **Reset**. Every order, payment, menu edit, AI scan and game score goes back to the start — on every phone.

**Good to know**

- This can’t be undone.

**Related:** [Demo controls: Autopilot, Kitchen speed, Demo companions](#demo-controls)

**If something goes wrong:** [I want to reset everything](#fix-reset-everything)

---

<a id="section-account"></a>
## 12. 🔁 Signing out & switching

<a id="sign-out"></a>
### Sign out

*Lock the owner app so it needs the PIN again.*

1. Open **More**.
2. Under **Help & account**, tap **Sign out**.
3. The PIN screen appears. Enter the PIN to come back.

**Good to know**

- Sign out before handing your phone to someone else.

**Related:** [Sign in with your PIN](#pin) · [Switch to diner mode](#diner-mode)

<a id="diner-mode"></a>
### Switch to diner mode

*Use this phone to scan a table and order like a guest.*

1. Open **More**.
2. Tap **Switch to diner mode**.
3. The first screen appears — tap **I’m dining** and join a table.

**Good to know**

- Handy for testing what diners see. To come back, switch role from the diner app and enter the PIN.

**Related:** [Sign out](#sign-out)

---

<a id="troubleshooting"></a>
## Something not working?

Find your problem, then try the fixes in order.

| Problem | Try this first |
|---|---|
| [I forgot the PIN](#fix-forgot-pin) | In the demo, the PIN is shown on the PIN screen: **Demo PIN: 2026**. |
| [A diner says their order didn’t arrive](#fix-order-didnt-arrive) | Open **Tables**, tap their table and look under **Orders**. No order there? It wasn’t placed — ask them to open **Your cart** and tap **Place order**. |
| [Orders move on their own](#fix-autopilot-moving) | That is the demo **Autopilot** — pretend staff sending, cooking, serving and confirming. Feed entries end with “(autopilot)”. |
| [A kitchen ticket is red](#fix-ticket-red) | Red (**Running late**) means it has been in the kitchen for more than 15 minutes of kitchen time. Check on it first. |
| [A dish shows on the menu but shouldn’t](#fix-dish-shouldnt-show) | Only off for tonight? Open **Menu** and tap the switch on its row — diners see **Sold out tonight**. |
| [The AI scan says “Demo mode” (or added dishes that aren’t on my menu)](#fix-scan-demo-mode) | Demo mode means no AI key is set up, so every scan returns sample dishes instead of reading your photo. The results are labelled **Demo results**. |
| [The scan failed, or the photo is too blurry](#fix-scan-failed) | Read the message and tap **Retry**. “You’re offline” — connect to Wi-Fi or mobile data first. “The AI is busy” — wait a minute. |
| [The AI read a price wrong](#fix-scan-price-wrong) | Before publishing: type the right price in the **₹** box on that dish, or tap the pencil and correct **Price**. Dishes marked **Check this** are the ones the AI was unsure about. |
| [Duplicates after scanning](#fix-scan-duplicates) | You chose **Add as new** for a dish that was already on your menu, or scanned the same page twice. |
| [I can’t tap Publish after a scan](#fix-scan-cant-publish) | A dish marked **Needs a price** is ticked. Type its price in the **₹** box, or untick it. |
| [The scanner says “AI key rejected”, “key missing” or “Scanner unreachable”](#fix-scan-key-problem) | “AI key rejected” or “Claude chosen — key missing”: the key on the server is wrong, expired or empty. Ask your developer to check ANTHROPIC_API_KEY in .env.local and restart the server. |
| [A scan is stuck on “Reading” (or “This scan didn’t finish”)](#fix-scan-stuck) | The app was closed, or the scan is still being read on another phone. Wait a moment and open it again from **Menu → Scan history**. |
| [The printed QR code won’t scan](#fix-qr-print) | Print it bigger — at least 4 cm wide — in black on white paper, without scaling it to “fit” a tiny area. |
| [Nothing happens when I tap Print](#fix-print-nothing) | Some phones can’t print from inside the app. Open the owner app in a web browser such as Chrome on the same phone or a computer (ask your developer for the address), sign in, open **More → Table QR codes** and tap **Print all … codes** there. |
| [I can’t reduce the number of tables](#fix-reduce-tables) | Only free tables can be removed, starting from the highest number. If that table has guests, nothing is removed and you see “Tables with guests can’t be removed — close them first”. |
| [A cash payment is stuck on pending](#fix-cash-pending) | Cash and bank transfers wait for you. Open **More → Payments** and tap **Confirm** once you have the money. |
| [A table looks busy after the guests left](#fix-table-busy) | A table stays open until you close it. Open the table and tap **Close table**. |
| [Games aren’t showing for diners](#fix-games-missing) | Open **More → Games settings** and check the game’s switch is on. |
| [I want to reset everything](#fix-reset-everything) | Open **More → Settings**, scroll to the bottom and tap **Reset demo**, then **Reset**. |
| [I don’t get new-order pop-ups](#fix-no-popups) | Pop-ups appear only while the owner app is open on screen. Check the red badges on **Home**, **Orders** and **Tables**. |
| [I can’t delete a category](#fix-category-delete) | A category with dishes in it can’t be deleted — the app says “… isn’t empty”. |
| [It says a dish “is already on the menu”](#fix-name-taken) | Two dishes can’t share a name. Open the existing dish and edit it instead. |
| [Diners can still order after I switched to Closed](#fix-closed-still-ordering) | In this version the **Open for orders / Closed** switch only changes your status in the owner app — it doesn’t stop diners ordering. |

<a id="fix-forgot-pin"></a>
### I forgot the PIN

1. In the demo, the PIN is shown on the PIN screen: **Demo PIN: 2026**.
2. Typed a wrong digit? The dots shake and reset — tap the four digits again.
3. In a real restaurant the PIN is set up with your account — ask your developer or EmberTable support to reset it.

**Learn more:** [Sign in with your PIN](#pin)

<a id="fix-order-didnt-arrive"></a>
### A diner says their order didn’t arrive

1. Open **Tables**, tap their table and look under **Orders**. No order there? It wasn’t placed — ask them to open **Your cart** and tap **Place order**.
2. Stage **New**: it is waiting for you — tap **Send to kitchen**.
3. Stage **Cooking**: check the ticket in **Orders → Kitchen**.
4. Stage **Ready**: the food is waiting at the pass — take it out and tap **Mark served**.
5. Also check the table number: a diner who joined the wrong table will have their order there.

**Learn more:** [Open a table](#table-detail) · [How an order moves: New → Kitchen → Ready → Served](#orders-flow)

<a id="fix-autopilot-moving"></a>
### Orders move on their own

1. That is the demo **Autopilot** — pretend staff sending, cooking, serving and confirming. Feed entries end with “(autopilot)”.
2. To do everything yourself, open **More → Settings → Demo controls** and turn **Autopilot** off.

**Learn more:** [Demo controls: Autopilot, Kitchen speed, Demo companions](#demo-controls)

<a id="fix-ticket-red"></a>
### A kitchen ticket is red

1. Red (**Running late**) means it has been in the kitchen for more than 15 minutes of kitchen time. Check on it first.
2. If the food is done, tap the dishes or **Bump …** so the ticket clears and the diner sees **Ready**.
3. In the demo at **15× fast demo** speed, tickets turn red after about a minute. Set **Kitchen speed** to **1× real time** in **More → Settings** for real timings.

**Learn more:** [What the ticket colours mean](#ticket-colours) · [Mark dishes ready (bump)](#bump) · [Demo controls: Autopilot, Kitchen speed, Demo companions](#demo-controls)

<a id="fix-dish-shouldnt-show"></a>
### A dish shows on the menu but shouldn’t

1. Only off for tonight? Open **Menu** and tap the switch on its row — diners see **Sold out tonight**.
2. Never coming back? Tap the dish → **Delete dish** → **Delete**.
3. It’s in a combo? Turn the combo off under **Combos** on the **Menu** tab.
4. Added twice by the AI scan? Delete the extra copy (see “Duplicates after scanning”).

**Learn more:** [Mark a dish sold out (and back on)](#sold-out) · [Delete a dish](#delete-dish) · [Combos](#combos)

<a id="fix-scan-demo-mode"></a>
### The AI scan says “Demo mode” (or added dishes that aren’t on my menu)

1. Demo mode means no AI key is set up, so every scan returns sample dishes instead of reading your photo. The results are labelled **Demo results**.
2. Don’t publish sample dishes you don’t want — untick them, or delete them from **Menu** afterwards.
3. To read your real menu, the AI key must be connected on the server — see “Connect the real AI” and ask your developer.
4. If a key was just added, open **More → Settings → AI menu scanner** and tap **Test connection**.

**Learn more:** [Demo mode or connected AI?](#ai-demo-vs-live) · [Connect the real AI (with your developer)](#connect-ai)

<a id="fix-scan-failed"></a>
### The scan failed, or the photo is too blurry

1. Read the message and tap **Retry**. “You’re offline” — connect to Wi-Fi or mobile data first. “The AI is busy” — wait a minute.
2. Blurry, dark or cut-off photo? Tap **Change photos**, remove it with **×** and take it again: menu flat, whole page in the frame, bright even light, phone held still.
3. “Photos too large” or “That took too long” — remove a page and scan fewer pages at once.
4. “No dishes found” — the AI couldn’t read anything. Try a brighter, straighter photo of the whole page.
5. Still not working? Tap **Add dishes by hand** and add them in the menu manager.

**Learn more:** [Take a good photo](#ai-photo) · [Scan several pages at once](#ai-pages) · [Add a dish](#add-dish)

<a id="fix-scan-price-wrong"></a>
### The AI read a price wrong

1. Before publishing: type the right price in the **₹** box on that dish, or tap the pencil and correct **Price**. Dishes marked **Check this** are the ones the AI was unsure about.
2. Half and full prices printed together (like “180 / 320”) are read as Half / Full — the full price is the bigger one.
3. Already published? Open **Menu**, tap the dish, fix **Price (full portion)** and tap **Save changes**.

**Learn more:** [Review the dishes before publishing](#ai-review) · [Fix a dish the AI got wrong](#ai-edit-dish) · [Edit a dish](#edit-dish)

<a id="fix-scan-duplicates"></a>
### Duplicates after scanning

1. You chose **Add as new** for a dish that was already on your menu, or scanned the same page twice.
2. Open **Menu**, search for the dish, tap the copy you don’t want → **Delete dish** → **Delete**.
3. Next time, choose **Update price** or **Skip** for dishes marked **On your menu**.

**Learn more:** [Dishes already on your menu (duplicates)](#ai-duplicates) · [Delete a dish](#delete-dish)

<a id="fix-scan-cant-publish"></a>
### I can’t tap Publish after a scan

1. A dish marked **Needs a price** is ticked. Type its price in the **₹** box, or untick it.
2. The button says **Tick dishes to publish**: no dish is ticked — tick the ones you want, or tap **Select all**.

**Learn more:** [Review the dishes before publishing](#ai-review) · [Publish to the live menu](#ai-publish)

<a id="fix-scan-key-problem"></a>
### The scanner says “AI key rejected”, “key missing” or “Scanner unreachable”

1. “AI key rejected” or “Claude chosen — key missing”: the key on the server is wrong, expired or empty. Ask your developer to check ANTHROPIC_API_KEY in .env.local and restart the server.
2. “Scanner unreachable”: the phone can’t reach the scan server. Check your internet; on the Android app, your developer must have the scan server running.
3. Tap **Test connection** in **More → Settings → AI menu scanner** after any change.

**Learn more:** [Connect the real AI (with your developer)](#connect-ai) · [The AI menu scanner card in Settings](#scanner-card)

<a id="fix-scan-stuck"></a>
### A scan is stuck on “Reading” (or “This scan didn’t finish”)

1. The app was closed, or the scan is still being read on another phone. Wait a moment and open it again from **Menu → Scan history**.
2. If nothing changes, tap **Scan again** and photograph the page again, then **Delete this scan** to tidy up.

**Learn more:** [Scan history and resuming a scan](#ai-history)

<a id="fix-qr-print"></a>
### The printed QR code won’t scan

1. Print it bigger — at least 4 cm wide — in black on white paper, without scaling it to “fit” a tiny area.
2. Keep the white border around the code; don’t trim it off.
3. Avoid glossy laminate and creases; glare from lights stops cameras reading it.
4. Test with your own phone camera from about 20 cm away.
5. Guests can always type the table code printed on the card instead.

**Learn more:** [Print your table QR codes](#print-qr) · [Stick the codes on your tables](#place-qr)

<a id="fix-print-nothing"></a>
### Nothing happens when I tap Print

1. Some phones can’t print from inside the app. Open the owner app in a web browser such as Chrome on the same phone or a computer (ask your developer for the address), sign in, open **More → Table QR codes** and tap **Print all … codes** there.
2. In the print screen you can also choose **Save as PDF** and print the file from a computer.

**Learn more:** [Print your table QR codes](#print-qr)

<a id="fix-reduce-tables"></a>
### I can’t reduce the number of tables

1. Only free tables can be removed, starting from the highest number. If that table has guests, nothing is removed and you see “Tables with guests can’t be removed — close them first”.
2. Open **Tables**, tap the busy table at the end and **Close table** once the guests have left — then lower **Number of tables** again.

**Learn more:** [Number of tables and seats](#tables-settings) · [Close a table when guests leave](#close-table)

<a id="fix-cash-pending"></a>
### A cash payment is stuck on pending

1. Cash and bank transfers wait for you. Open **More → Payments** and tap **Confirm** once you have the money.
2. You can also confirm on the table’s page under **Payments**, or from **Home → Needs you now**.
3. In the demo, **Autopilot** confirms them by itself after about 25 seconds — if it is off, it is up to you.

**Learn more:** [Confirm cash and bank transfers](#confirm-payments) · [Demo controls: Autopilot, Kitchen speed, Demo companions](#demo-controls)

<a id="fix-table-busy"></a>
### A table looks busy after the guests left

1. A table stays open until you close it. Open the table and tap **Close table**.
2. If it warns that money isn’t paid or confirmed, check **Payments** first.
3. With **Autopilot** on, paid tables with only demo guests clear themselves after about a minute — tables where a real diner joined wait for you.

**Learn more:** [Close a table when guests leave](#close-table) · [Confirm cash and bank transfers](#confirm-payments)

<a id="fix-games-missing"></a>
### Games aren’t showing for diners

1. Open **More → Games settings** and check the game’s switch is on.
2. Diners find games on the **Play** tab, after joining a table.
3. Table-vs-table needs another table with guests. A table on its own can still play **With my table** against people at the same table (demo companions count).

**Learn more:** [Turn games on or off](#games-onoff)

<a id="fix-reset-everything"></a>
### I want to reset everything

1. Open **More → Settings**, scroll to the bottom and tap **Reset demo**, then **Reset**.
2. Everything goes back to the start of the evening on every phone: orders, payments, menu edits, AI scans and game scores. This can’t be undone.

**Learn more:** [Reset the demo](#reset-demo)

<a id="fix-no-popups"></a>
### I don’t get new-order pop-ups

1. Pop-ups appear only while the owner app is open on screen. Check the red badges on **Home**, **Orders** and **Tables**.
2. Check your phone isn’t on silent if you rely on the vibration.

**Learn more:** [New-order and request pop-ups](#alerts) · [“Needs you now”](#needs-you)

<a id="fix-category-delete"></a>
### I can’t delete a category

1. A category with dishes in it can’t be deleted — the app says “… isn’t empty”.
2. Move its dishes: open each dish, choose another **Category** and tap **Save changes** (or delete them). Then delete the category.

**Learn more:** [Manage categories](#categories)

<a id="fix-name-taken"></a>
### It says a dish “is already on the menu”

1. Two dishes can’t share a name. Open the existing dish and edit it instead.
2. Or give the new one a different name, like “Paneer Tikka (Half plate)”.

**Learn more:** [Add a dish](#add-dish) · [Edit a dish](#edit-dish)

<a id="fix-closed-still-ordering"></a>
### Diners can still order after I switched to Closed

1. In this version the **Open for orders / Closed** switch only changes your status in the owner app — it doesn’t stop diners ordering.
2. If you need to stop orders, ask your developer. Meanwhile you can mark dishes sold out from the **Menu** tab.

**Learn more:** [The Open / Closed switch](#open-closed) · [Mark a dish sold out (and back on)](#sold-out)

---

<a id="faq"></a>
## Questions people ask

**Is any money charged or any message sent?**

No. This is a demo: payments are pretend and no email or SMS is sent.

**Do diners need to download an app?**

No. They point their camera at the table’s QR code and the menu opens — or they type the table code.

**Do menu changes reach diners straight away?**

Yes. New dishes, price changes and sold-out switches appear on every diner’s phone within a second.

**What happens to past orders when I delete a dish?**

Nothing — past orders and bills keep the dish. It just disappears from the menu.

**Can my staff use the owner app on other phones?**

Yes. Every phone signed in to the owner app sees the same restaurant, live. In this version every action is logged under the owner’s name.

**What is a “Demo guest”?**

A pretend diner who fills an empty seat (when **Demo companions** is on), so a single person can try games and bill splitting. A real diner joining takes their seat.

**Do I need to reprint QR codes if I rename the restaurant?**

No. Codes never change. You only print new ones for tables you add.

**Where is my data kept?**

In this demo it is stored on the phone. A live restaurant uses EmberTable’s server — ask your developer for details.

**Is my AI key stored in the app?**

No. The key stays on the scan server (in a settings file called .env.local) and never goes onto phones.

**How do diners pay?**

On the **Bill** tab: UPI, Google Pay or Card are paid at once; Cash and Bank transfer wait for you to tap **Confirm** in **Payments**.

---

Still stuck? Note what you see on the screen (and the time), then ask your developer or EmberTable support. In the demo, **More → Settings → Reset demo** puts everything back to the start.
