# EmberTable diner manual

Everything you can do at your table with EmberTable: scan the QR code, order, follow your food live, play games with your table (or against another table), call a waiter in one tap, collect rewards and pay. No sign-up and no app store needed.

> This manual is also in the app: tap the round **?** button at the top of the screen. It is generated from `src/android/help/content/customer.js` by `npm run manuals` — edit that file, not this one.

## Contents

1. [Getting started](#section-start)
   - [Open the app and choose “I’m dining”](#open-app)
   - [Scan the QR code on your table](#scan-qr)
   - [Type your table code](#type-code)
   - [Pick your table from the list](#pick-table)
   - [Add your name and open the menu](#your-name)
   - [Joined the wrong table?](#wrong-table-topic)
   - [Find help any time](#help-button)
2. [The menu](#section-menu)
   - [Browse the menu](#browse-menu)
   - [Search for a dish](#search-menu)
   - [Show only vegetarian dishes](#veg-filter)
   - [See dish details: allergens and spice level](#dish-details)
   - [Choose a Half or Full portion](#half-full)
   - [Combos — save more](#combos)
   - [What “Sold out” means](#sold-out)
3. [Cart & placing your order](#section-cart)
   - [Add dishes to your cart](#add-to-cart)
   - [Change quantities or remove items](#edit-cart)
   - [Add notes for the kitchen](#kitchen-notes)
   - [Place your order](#place-order)
   - [Order more later](#order-more)
4. [Live order tracking](#section-track)
   - [Follow your order: Ordered → Cooking → Ready → Served](#order-stages)
   - [The countdown timer](#countdown)
   - [See each dish’s status](#item-status)
   - [See your table mates’ orders](#table-orders)
   - [When an order stays on “Ordered”](#stuck-ordered-topic)
   - [Get the free guest WiFi](#wifi)
5. [Call a waiter](#section-waiter)
   - [Call a waiter in one tap](#call-waiter)
   - [Ask for water, napkins, the bill or cutlery](#quick-requests)
   - [What Sent, Seen and Done mean](#request-status)
   - [Cancel a request](#cancel-request)
6. [Games at your table](#section-games)
   - [How the Play tab works](#play-tab)
   - [Play with your table](#table-mode)
   - [Challenge another table (Table vs table)](#versus-mode)
   - [Accept or decline a challenge](#accept-challenge)
   - [Join a friend’s game](#join-lobby)
   - [The lobby: who’s in and starting the game](#lobby)
   - [Points, leaderboard and tonight’s prize](#leaderboard)
   - [Play again (Rematch)](#rematch)
   - [Leave a game](#leave-game)
   - [Spice Quiz — race to the right answer](#game-quiz)
   - [Chili Tap — fastest finger wins](#game-tap)
   - [Emoji Dish Guess — name the dish](#game-emoji)
   - [Memory Feast — find the pairs](#game-memory)
   - [Roti Boxes — draw lines, close boxes](#game-boxes)
7. [Rewards](#section-rewards)
   - [Join rewards with your phone number](#join-rewards)
   - [How you earn points](#earn-points)
   - [Redeem a free item](#redeem)
   - [Log out of rewards on this phone](#rewards-logout)
8. [The bill & paying](#section-bill)
   - [Read your table’s bill](#read-bill)
   - [Split the bill: Full bill, Equally or My items](#split-bill)
   - [Add a tip](#tip)
   - [Pay with UPI, Google Pay, Card, Cash or Bank transfer](#pay-methods)
   - [Why Cash and Bank transfer say “Waiting for staff”](#cash-bank)
   - [See who has paid](#table-status)
9. [After your meal](#section-after)
   - [Email yourself the receipt](#receipt)
   - [Rate your meal](#rate)
10. [My table & this phone](#section-table)
   - [Open “My table”](#my-table)
   - [Change your name](#rename)
   - [Leave the table](#leave-table)
   - [Switch to the owner app](#switch-role)
   - [When the restaurant closes your table](#table-closed)
11. [Something not working?](#troubleshooting)
12. [Questions people ask](#faq)

---

<a id="section-start"></a>
## 1. 🚀 Getting started

<a id="open-app"></a>
### Open the app and choose “I’m dining”

*The very first screen asks whether you are eating here or running the restaurant.*

1. Open EmberTable on your phone (or scan the QR code on your table with the phone camera — it opens the app for you).
2. On the first screen, tap **I’m dining**.
3. The **Find your table** screen opens. Now scan the QR code, type the table code, or pick your table — any one of the three works.

**Good to know**

- Tapped **I run a restaurant** by mistake? On the PIN screen tap **I’m a diner — not the owner** to come back.
- The round **?** button at the top of most screens opens this manual.

**Related:** [Scan the QR code on your table](#scan-qr) · [Type your table code](#type-code) · [Pick your table from the list](#pick-table)

<a id="scan-qr"></a>
### Scan the QR code on your table

*The quickest way in: point the camera at the code on your table.*

1. On **Find your table**, tap **Scan with camera**.
2. If your phone asks to use the camera, tap **Allow**.
3. Point the camera at the QR code on your table (“Point at the QR code on your table” shows on screen). Hold the phone steady about 20 cm away.
4. As soon as the code is read, the camera stops and the app shows **You’re at Table …** — check the table number.
5. Add your name (or skip it) and tap **Open the menu**.

**Good to know**

- With the app installed, you can also point your phone’s normal camera at the table code and tap the link — the app opens straight at that table.
- Changed your mind? Tap **Stop camera**.
- If the camera can’t be used, the app tells you why — just type the table code or pick your table below it.

**Related:** [Type your table code](#type-code) · [Add your name and open the menu](#your-name)

**If something goes wrong:** [The camera won’t scan the QR code](#fix-camera-wont-scan) · [It says “That QR code isn’t one of our tables”](#fix-not-our-table) · [My table was closed (“Thanks for dining with us”)](#fix-table-closed)

<a id="type-code"></a>
### Type your table code

*No camera? Type the code printed under the QR code on your table.*

1. On **Find your table**, find **Or type your table code**.
2. Tap the **Table code** box and type the number on your table, like **5** or **T5**.
3. Tap **Go**.
4. Check that it says **You’re at Table 5** (with your number), then tap **Open the menu**.

**Good to know**

- The code is printed under the QR code on your table’s stand.
- If the app says it couldn’t find the table, check the number or ask a member of staff.

**Related:** [Pick your table from the list](#pick-table) · [Scan the QR code on your table](#scan-qr)

**If something goes wrong:** [The camera won’t scan the QR code](#fix-camera-wont-scan) · [It says “That QR code isn’t one of our tables”](#fix-not-our-table) · [It says “We couldn’t find table …” when I type the code](#fix-table-not-found)

<a id="pick-table"></a>
### Pick your table from the list

*Every table is listed with its number and whether anyone is seated there.*

1. On **Find your table**, scroll down to **Or pick your table**.
2. Each box shows a table number and **Free** or how many people are seated (for example **2 seated**).
3. Tap your table’s number.
4. Check the number on the next screen, then tap **Open the menu**.

**Good to know**

- Joining friends who are already seated? Pick their table — the next screen shows who is already there.

**Related:** [Add your name and open the menu](#your-name) · [Joined the wrong table?](#wrong-table-topic)

**If something goes wrong:** [The camera won’t scan the QR code](#fix-camera-wont-scan) · [It says “We couldn’t find table …” when I type the code](#fix-table-not-found)

<a id="your-name"></a>
### Add your name and open the menu

*Your name is optional, but it helps your table mates and the waiter know who ordered what.*

1. After choosing a table you see **Almost there** and **You’re at Table …**.
2. Type your first name in **Your name (optional)**.
3. Tap **Open the menu** — or tap **Skip — join as “Guest”** to stay anonymous.
4. The menu opens and a message confirms the table you joined.

**Good to know**

- Wrong table? Tap the back arrow on this screen and choose again.
- You can change your name later in **My table**.

**Related:** [Change your name](#rename) · [Browse the menu](#browse-menu)

<a id="wrong-table-topic"></a>
### Joined the wrong table?

*Leave the table and join the right one — it takes a few seconds.*

1. Tap your round picture (avatar) at the top right of the screen to open **My table**.
2. Under **This phone**, tap **Leave Table …**.
3. Tap **Leave table** to confirm.
4. You are back on **Find your table** — scan, type or pick the right table.

**Good to know**

- Your table mates can keep ordering while you switch. Anything still in your cart is cleared.

**Related:** [Leave the table](#leave-table) · [Pick your table from the list](#pick-table)

**If something goes wrong:** [I joined the wrong table](#fix-wrong-table)

<a id="help-button"></a>
### Find help any time

*The round ? button opens this manual from almost every screen.*

1. Tap the round **?** button at the top right of the screen.
2. Search for your problem in **Search this manual**, or tap a topic.
3. Use the back arrow at the top left to return to where you were.

**Good to know**

- Need a person? Tap **Call waiter** at the bottom right of the screen.

**Related:** [Call a waiter in one tap](#call-waiter)

---

<a id="section-menu"></a>
## 2. 🍛 The menu

<a id="browse-menu"></a>
### Browse the menu

*The Menu tab shows tonight’s dishes by section, with the most popular ones first.*

1. Tap **Menu** in the bar at the bottom of the screen. The screen is called **Tonight’s menu**.
2. Swipe the section tabs under the search box — **All**, **Starters**, **Mains**, **Breads**, **Drinks**, **Desserts** and **Combos** — and tap one to see only that section.
3. On **All**, the **Popular tonight** strip shows the dishes people order most. Swipe it sideways.
4. Tap any dish to see its details.

**Good to know**

- A **green square** with a dot means vegetarian; a **red square** means non-vegetarian.
- **Popular** and **New** tags mark favourites and dishes the restaurant added tonight.
- The menu is live: if the restaurant changes a price or adds a dish, you see it straight away.

**Related:** [Search for a dish](#search-menu) · [Show only vegetarian dishes](#veg-filter) · [See dish details: allergens and spice level](#dish-details)

<a id="search-menu"></a>
### Search for a dish

*Type part of a dish name, an ingredient or a section.*

1. On **Tonight’s menu**, tap the search box (**Search dishes, drinks…**).
2. Type a word, like **paneer**, **naan** or **lassi**. Results appear as you type, with the number of results.
3. Tap a dish to see its details, or tap **+** to add it.
4. Tap the **×** in the search box to clear it and see the whole menu again.

**Good to know**

- A search looks at the whole menu, not just the section you were on.
- Nothing found? Try a shorter word, or tap **Show the whole menu**.

**Related:** [Browse the menu](#browse-menu) · [Show only vegetarian dishes](#veg-filter)

<a id="veg-filter"></a>
### Show only vegetarian dishes

*One tap hides every non-vegetarian dish and combo.*

1. On **Tonight’s menu**, tap the **Veg only** chip under the search box. It turns dark with a tick.
2. Only vegetarian dishes (green mark) are shown — in every section and in search results.
3. Tap **Veg only** again to show everything.

**Good to know**

- Combos only show with **Veg only** on when every dish in them is vegetarian.

**Related:** [Browse the menu](#browse-menu) · [See dish details: allergens and spice level](#dish-details)

<a id="dish-details"></a>
### See dish details: allergens and spice level

*Tap a dish to see what it contains, choose how spicy, how many and add a note.*

1. Tap a dish name or picture on the menu. A details panel slides up from the bottom.
2. Read the description and the **Vegetarian** / **Non-vegetarian** label.
3. If the dish has allergens, a yellow box says **Contains …** (for example Dairy, Nuts, Gluten, Egg, Fish or Soy).
4. For spicy dishes, choose a **Spice level**: **Mild**, **Medium**, **Hot** or **Extra hot** (Medium is chosen for you).
5. Set the **Quantity** with **−** and **+**, and add **Notes for the kitchen (optional)** such as “no onion”.
6. Tap **Add · ₹…** at the bottom to put it in your cart.

**Good to know**

- Allergic to something? Tell your waiter before you order — tap **Call waiter**.
- Tap **Close** (×) at the top of the panel, or tap outside it, to go back without adding.

**Related:** [Choose a Half or Full portion](#half-full) · [Add dishes to your cart](#add-to-cart) · [Add notes for the kitchen](#kitchen-notes)

<a id="half-full"></a>
### Choose a Half or Full portion

*Many dishes come in two sizes. Half costs 60% of the full price.*

1. Dishes that come in two sizes show a second price on the menu, like **Half ₹192**.
2. Tap the dish to open its details.
3. Under **Portion**, tap **Half · ₹…** or **Full · ₹…**.
4. Tap **Add · ₹…**. Your cart shows **Half** under the dish name when you chose a half portion.

**Good to know**

- Tapping **+** on a dish with portions or spice levels opens the details first, so you can choose.

**Related:** [See dish details: allergens and spice level](#dish-details) · [Add dishes to your cart](#add-to-cart)

<a id="combos"></a>
### Combos — save more

*Combos bundle several dishes at a lower price.*

1. On **Tonight’s menu**, tap the **Combos** tab (or scroll to **Combos · save more** on **All**).
2. Each combo lists its dishes, the combo price, the old price crossed out and how much you **Save**.
3. Tap **Add** on the combo.

**Good to know**

- If any dish in a combo is sold out, the combo shows **Not available** and can’t be ordered.
- Spicy dishes in a combo are cooked at Medium spice.

**Related:** [What “Sold out” means](#sold-out) · [Add dishes to your cart](#add-to-cart)

**If something goes wrong:** [A dish says Sold out (or disappeared from my cart)](#fix-sold-out)

<a id="sold-out"></a>
### What “Sold out” means

*The kitchen has run out of that dish for tonight.*

1. A sold-out dish is greyed out, its price is crossed out and it says **Sold out tonight** (or shows a **Sold out** label instead of the **+** button).
2. You can still read its details, but you can’t add it.
3. If a dish sells out while it is in your cart, the cart warns you (**… just sold out**) and leaves it out when you place the order. Everything else is still ordered.

**Good to know**

- The restaurant can switch a dish back on at any time — the menu updates by itself.
- A dish the restaurant removed completely shows **Dish unavailable** or **No longer on the menu**.

**Related:** [Combos — save more](#combos) · [Place your order](#place-order)

**If something goes wrong:** [A dish says Sold out (or disappeared from my cart)](#fix-sold-out)

---

<a id="section-cart"></a>
## 3. 🛍️ Cart & placing your order

<a id="add-to-cart"></a>
### Add dishes to your cart

*Tap + on a dish, or Add in its details.*

1. Tap the red **+** next to a dish. Simple dishes go straight into your cart; dishes with portions or spice levels open their details first.
2. In the details, choose what you like and tap **Add · ₹…**.
3. A message says **Added …** — tap **View cart** in that message to open your cart.
4. A dark bar appears above the bottom tabs: **… items · ₹… View cart**. Tap it any time to open your cart.

**Good to know**

- A small number on the **+** button shows how many of that dish are already in your cart.
- The cart bar shows on the **Menu**, **Order** and **Rewards** tabs.
- Nothing is charged when you add or order — you pay at the end on the **Bill** tab.

**Related:** [Change quantities or remove items](#edit-cart) · [Place your order](#place-order)

**If something goes wrong:** [I can’t find my cart](#fix-cart-missing)

<a id="edit-cart"></a>
### Change quantities or remove items

*Adjust your cart before you send it to the kitchen.*

1. Tap **View cart** in the dark bar at the bottom. **Your cart** opens.
2. Use **−** and **+** next to a dish to change how many you want. Going down to 0 removes it.
3. Tap the bin icon to remove a dish straight away.

**Good to know**

- Your cart is saved on this phone, even if you close the app.
- Removing a free reward from the cart gives your points back.

**Related:** [Add dishes to your cart](#add-to-cart) · [Add notes for the kitchen](#kitchen-notes)

**If something goes wrong:** [I can’t find my cart](#fix-cart-missing)

<a id="kitchen-notes"></a>
### Add notes for the kitchen

*Ask for no onion, less oil, a birthday candle — anything the kitchen should know.*

1. For one dish: in its details, type in **Notes for the kitchen (optional)**, for example “no onion”, then tap **Add · ₹…**.
2. For the whole order: open **Your cart** and type in **Note for the kitchen (optional)**, for example “it’s a birthday, please bring a candle”.
3. Place the order — the kitchen sees every note with your order.

**Good to know**

- Notes are requests, not guarantees. For allergies, also tell your waiter.

**Related:** [Place your order](#place-order) · [See dish details: allergens and spice level](#dish-details)

<a id="place-order"></a>
### Place your order

*Send your cart to the kitchen in one tap.*

1. Open **Your cart** (tap **View cart**).
2. Check the dishes, the quantities and the **Subtotal**. GST is added later on the bill.
3. Tap **Place order · ₹…**.
4. A message says **Order #… sent to the kitchen**, and the **Order** tab opens so you can follow it live.

**Good to know**

- Sold-out dishes are left out automatically and the message lists them.
- You pay at the end — nothing is charged when you order.

**Related:** [Follow your order: Ordered → Cooking → Ready → Served](#order-stages) · [Order more later](#order-more)

<a id="order-more"></a>
### Order more later

*Order again as many times as you like during your meal.*

1. Go back to the **Menu** tab and add more dishes to your cart.
2. Tap **View cart**, then **Place order · ₹…** again. Each order gets its own number and tracker.
3. Everything your table orders goes onto one shared bill.

**Good to know**

- Already paid? You can still order more — the bill reopens and shows what is still to pay.

**Related:** [Place your order](#place-order) · [Read your table’s bill](#read-bill)

---

<a id="section-track"></a>
## 4. ⏱️ Live order tracking

<a id="order-stages"></a>
### Follow your order: Ordered → Cooking → Ready → Served

*The Order tab shows every order at your table moving through four stages.*

1. Tap **Order** in the bottom bar. The screen is called **Your order**; orders still coming are under **On its way**.
2. **Ordered** — the restaurant has your order. Staff check it and send it to the kitchen.
3. **Cooking** — the kitchen is making it.
4. **Ready** — the food is done and a waiter is bringing it (“Ready! A waiter is bringing it to your table.”).
5. **Served** — it’s on your table. The order moves down to **Served**.

**Good to know**

- A number on the **Order** tab shows how many orders are still on their way.
- On the **Menu** tab, a blue strip shows your latest order’s stage — tap **Track** to jump to it.

**Related:** [The countdown timer](#countdown) · [See each dish’s status](#item-status)

**If something goes wrong:** [My order is stuck on Ordered](#fix-stuck-ordered)

<a id="countdown"></a>
### The countdown timer

*Each order shows roughly how long until it is ready.*

1. Open the **Order** tab and find your order.
2. Before staff send it to the kitchen, the box says **Estimated wait** and “Waiting for the staff to send it to the kitchen.”
3. Once the kitchen has it, it says **Ready in about** with minutes and seconds counting down, and “The kitchen is on it.”
4. At 00:00 it says “Any moment now…”. When the food is done the timer is replaced by **Ready!**.

**Good to know**

- The time is an estimate based on the slowest dish in the order, plus a few minutes.
- In this demo the kitchen runs fast, so the timer can count down quicker than a real clock.

**Related:** [Follow your order: Ordered → Cooking → Ready → Served](#order-stages) · [When an order stays on “Ordered”](#stuck-ordered-topic)

**If something goes wrong:** [The timer reached 00:00 but my food isn’t here](#fix-timer-zero)

<a id="item-status"></a>
### See each dish’s status

*Under the timer, every dish in the order has its own label.*

1. Open the **Order** tab and look at the list of dishes under the timer.
2. **In queue** — not started yet. **Cooking** — on the stove or in the oven. **Ready** — done and waiting to come out.
3. Once served, each dish shows its price (or **Free** for a reward) instead of a label.

**Good to know**

- Dishes in one order can be ready at different times — breads are often quicker than curries.

**Related:** [Follow your order: Ordered → Cooking → Ready → Served](#order-stages)

**If something goes wrong:** [The timer reached 00:00 but my food isn’t here](#fix-timer-zero)

<a id="table-orders"></a>
### See your table mates’ orders

*Everyone at your table sees every order, labelled with who placed it.*

1. Open the **Order** tab.
2. Your own orders have a red **You** label. Orders from others at your table show their name.
3. Their orders also appear on the shared bill on the **Bill** tab.

**Related:** [Follow your order: Ordered → Cooking → Ready → Served](#order-stages) · [Read your table’s bill](#read-bill)

<a id="stuck-ordered-topic"></a>
### When an order stays on “Ordered”

*Staff first check each new order and send it to the kitchen.*

1. Look at the text under the timer on the **Order** tab. “Waiting for the staff to send it to the kitchen.” means staff haven’t sent it yet.
2. Give it a minute — at busy times staff may take a little while.
3. Still waiting? Tap **Call waiter** and ask them to send your order to the kitchen.

**Related:** [Follow your order: Ordered → Cooking → Ready → Served](#order-stages) · [Call a waiter in one tap](#call-waiter)

**If something goes wrong:** [My order is stuck on Ordered](#fix-stuck-ordered)

<a id="wifi"></a>
### Get the free guest WiFi

*Copy the WiFi name and password with one tap.*

1. Open the **Order** tab and scroll to **While you’re here** — or open **My table** and find **Guest WiFi**.
2. The **Free guest WiFi** card shows the **Network** name and the **Password**.
3. Tap **Copy** next to the password (it changes to **Copied**).
4. Open your phone’s WiFi settings, choose that network name and paste the password.

**Good to know**

- If copying doesn’t work, a message shows the password so you can type it.

**Related:** [Open “My table”](#my-table)

---

<a id="section-waiter"></a>
## 5. 🙋 Call a waiter

<a id="call-waiter"></a>
### Call a waiter in one tap

*The red Call waiter button is on every screen — one tap and someone comes over.*

1. Tap the red **Call waiter** button at the bottom right of the screen. **Need a hand?** opens.
2. Tap the big **Call a waiter** button.
3. A message says **A waiter is on the way**, and the button now reads **Waiter called** with the live status underneath.
4. The red button at the bottom right changes too: **Request sent**, then **… is coming** with the staff member’s name.

**Good to know**

- Tapping again doesn’t send a second call — it tells you the status of the first one.
- In a game, tap the bell icon at the top right of the game screen.

**Related:** [Ask for water, napkins, the bill or cutlery](#quick-requests) · [What Sent, Seen and Done mean](#request-status)

**If something goes wrong:** [My order is stuck on Ordered](#fix-stuck-ordered) · [The waiter hasn’t come](#fix-waiter-not-come) · [The Call waiter button is missing](#fix-no-waiter-button)

<a id="quick-requests"></a>
### Ask for water, napkins, the bill or cutlery

*Quick requests tell staff exactly what you need, so they come prepared.*

1. Tap **Call waiter** at the bottom right.
2. Under **Quick requests**, tap **Water**, **Napkins**, **Bring the bill** or **Extra cutlery**.
3. The tile turns red and shows **Sent**, then **On the way** once a member of staff has seen it.

**Good to know**

- You can send several different requests at once.
- **Bring the bill** asks staff to come over — you can also pay yourself any time on the **Bill** tab.

**Related:** [What Sent, Seen and Done mean](#request-status) · [Pay with UPI, Google Pay, Card, Cash or Bank transfer](#pay-methods)

<a id="request-status"></a>
### What Sent, Seen and Done mean

*Every request shows a three-step status, live.*

1. Tap **Call waiter** and look under **Your table’s requests**.
2. **Sent** — your request reached the staff (“Sent — waiting for staff”).
3. **Seen** — a member of staff has seen it and is on the way; it shows their name, like **Seen by Ravi**.
4. **Done** — the request has been handled. Done requests disappear from the list after about 2 minutes.

**Good to know**

- Requests from everyone at your table are listed, with who asked and when.

**Related:** [Call a waiter in one tap](#call-waiter) · [Cancel a request](#cancel-request)

**If something goes wrong:** [The waiter hasn’t come](#fix-waiter-not-come)

<a id="cancel-request"></a>
### Cancel a request

*Asked by mistake, or no longer need it? Cancel it.*

1. Tap **Call waiter**.
2. Under **Your table’s requests**, find the request.
3. Tap **Cancel** on it. It disappears from the list and from the staff’s screen.

**Good to know**

- A request that is already **Done** can’t be cancelled — there’s nothing left to cancel.

**Related:** [What Sent, Seen and Done mean](#request-status)

---

<a id="section-games"></a>
## 6. 🎮 Games at your table

<a id="play-tab"></a>
### How the Play tab works

*Quick multiplayer games while you wait — with your table, or your table against another.*

1. Tap **Play** in the bottom bar. The screen is called **Play while you wait**; the top line shows your table’s points tonight.
2. The strip at the top shows your food’s status and countdown — tap it to open your order.
3. Under **Pick a game**, choose how to play: **With my table** (against the people at your table) or **Table vs table** (your table as a team against another table).
4. Each game card shows how long it takes and how many can play. Tap **How to play** for the rules, then **Start** (or **Challenge** in Table vs table).
5. Further down: **Tonight’s prize**, the scores **At Table …**, **All tables tonight** and **Recent games at your table**.

**Good to know**

- A number on the **Play** tab means a challenge or a game is waiting for you.
- Games from other people show up at the top of **Play**: **Challenges for your table**, **Join a game at your table** and **Your games**.
- If you see “Games are switched off”, the restaurant has turned games off for now.

**Related:** [Play with your table](#table-mode) · [Challenge another table (Table vs table)](#versus-mode) · [Points, leaderboard and tonight’s prize](#leaderboard)

**If something goes wrong:** [I can’t see my friend’s game](#fix-cant-see-game)

<a id="table-mode"></a>
### Play with your table

*Everyone at your table plays against each other — on their own phones.*

1. On **Play**, make sure **With my table** is selected under **Pick a game**.
2. Tap **Start** on a game (or **How to play** → **Start a game**). A lobby opens and you are the **Host**.
3. Others at your table see the game on their **Play** tab (and a pop-up on other screens) and tap **Join**. Demo companions join by themselves after a moment.
4. When the box says **Everyone’s ready — start when you are.**, tap **Start the game**.

**Good to know**

- Every game needs at least 2 players.
- Only the host can start. Changed your mind? Tap **Cancel game**.

**Related:** [The lobby: who’s in and starting the game](#lobby) · [Join a friend’s game](#join-lobby)

<a id="versus-mode"></a>
### Challenge another table (Table vs table)

*Team up with your table and take on another table. The winning table gets bonus points.*

1. On **Play**, tap **Table vs table** under **Pick a game**.
2. Tap **Challenge** on a game (or **How to play** → **Challenge a table**).
3. In **Pick a table to challenge**, tap a table. **Real players** means people are using their phones there.
4. A message says **Challenge sent to Table …** and your lobby opens. It shows “Waiting for Table … to accept…”.
5. When someone from each table is in, the host taps **Start the game**. Teammates’ points add up, and the winning table gets a win bonus.

**Good to know**

- Tables with only demo guests accept by themselves after a moment, so you can always try it.
- Challenges expire after 3 minutes if nobody accepts.
- People at your table can join your team from their **Play** tab.

**Related:** [Accept or decline a challenge](#accept-challenge) · [The lobby: who’s in and starting the game](#lobby) · [Points, leaderboard and tonight’s prize](#leaderboard)

**If something goes wrong:** [The challenge disappeared](#fix-challenge-gone)

<a id="accept-challenge"></a>
### Accept or decline a challenge

*When another table challenges yours, anyone at your table can answer.*

1. A card pops up near the top of the screen: **Table challenge** — “Table … challenges your table to …”. It also appears on **Play** under **Challenges for your table**.
2. Tap **Accept** to join the match. The lobby opens with you on your table’s team.
3. Or tap **Decline** — the other table is told. Tap the **×** to hide the pop-up and decide later on **Play**.

**Good to know**

- A challenge disappears if it isn’t answered within 3 minutes, or once someone at your table has answered it.
- Other tables may challenge yours now and then — you never have to play.

**Related:** [Challenge another table (Table vs table)](#versus-mode) · [The lobby: who’s in and starting the game](#lobby)

**If something goes wrong:** [The challenge disappeared](#fix-challenge-gone)

<a id="join-lobby"></a>
### Join a friend’s game

*Someone at your table opened a game? Jump in before it starts.*

1. Make sure you have joined the same table as your friend.
2. A pop-up says **Game at your table** — tap **Join** (or **Not now**).
3. Or open **Play** and find it under **Join a game at your table**, then tap **Join**.
4. You are in the lobby. Wait for the host to tap **Start the game**.

**Good to know**

- Games can only be joined before they start. If it says “That game is full or has already started.”, wait for the next one — or join the **Rematch**.

**Related:** [The lobby: who’s in and starting the game](#lobby) · [Play again (Rematch)](#rematch)

**If something goes wrong:** [I can’t see my friend’s game](#fix-cant-see-game)

<a id="lobby"></a>
### The lobby: who’s in and starting the game

*Before a game starts, everyone gathers in the lobby.*

1. The lobby shows the game, how many players are in, and everyone’s name. **Host** marks who opened it; **Demo player** marks a pretend player.
2. In **Table vs table**, players are grouped by table with **VS** between them.
3. The box at the bottom says what is missing, like “Need 1 more player to start.” or “Waiting for someone from Table … to join.”
4. The host taps **Start the game** when it is ready. Everyone else sees “Only … (the host) can start the game.”
5. To get out: the host taps **Cancel game**; anyone else taps **Leave lobby**.

**Good to know**

- A lobby that hasn’t started after 10 minutes closes by itself.

**Related:** [Play with your table](#table-mode) · [Challenge another table (Table vs table)](#versus-mode)

<a id="leaderboard"></a>
### Points, leaderboard and tonight’s prize

*Every point you score also counts for your table.*

1. During a game, **Live scores** at the top shows everyone’s points (and both table totals in Table vs table).
2. When a game ends you see the winner and “+… points added to Table …”.
3. On **Play**, **At Table …** ranks the people at your table, and **All tables tonight** ranks every table.
4. **Tonight’s prize** shows what the restaurant is giving the top table.

**Good to know**

- The winning table in a Table vs table match gets extra bonus points.
- Your table’s points start from zero when the table is opened for your visit.

**Related:** [Challenge another table (Table vs table)](#versus-mode) · [Play again (Rematch)](#rematch)

<a id="rematch"></a>
### Play again (Rematch)

*One tap starts the same game again with the same players.*

1. When the game ends, tap **Rematch**. A new lobby opens with everyone from the last game already in it.
2. If someone else tapped it first, the button says **Join the rematch** — tap it to go to that lobby.
3. The host taps **Start the game**.
4. Done playing? Tap **Back to games**.

**Good to know**

- If the rematch has already started without you, it says “The rematch started without you.” — start a new game from **Play**.

**Related:** [Leave a game](#leave-game) · [Join a friend’s game](#join-lobby)

**If something goes wrong:** [The game froze, or I left a game by accident](#fix-game-froze)

<a id="leave-game"></a>
### Leave a game

*You can leave any time — a computer player finishes your part.*

1. During a game, tap **Leave game** at the bottom (or the back arrow at the top left).
2. Read **Leave the game?** — a bot takes over your turns so everyone can finish, and points you already scored still count for your table.
3. Tap **Leave** to go, or **Keep playing** to stay.

**Good to know**

- Left by accident? You can watch the rest from **Play** → **Your games** → **Rejoin**, but the bot keeps your seat until the game ends.
- Need a waiter during a game? Tap the bell icon at the top right of the game screen.

**Related:** [Play again (Rematch)](#rematch) · [Call a waiter in one tap](#call-waiter)

**If something goes wrong:** [The game froze, or I left a game by accident](#fix-game-froze)

<a id="game-quiz"></a>
### Spice Quiz — race to the right answer

*Food trivia: everyone gets the same question at the same time. About 2 minutes, 2–8 players.*

1. After a short “get ready” countdown, everyone sees the same food question with four answers.
2. Tap your answer before the 15-second timer runs out. You get one answer per question.
3. A right answer scores 10, plus up to 5 more for answering fast. A wrong or missed answer scores nothing.
4. After each question you see the right answer, who picked what, and a fun fact.
5. Six questions. Most points wins. In Table vs table, every teammate’s points add up.

**Good to know**

- Speed only matters if you are right — read all four answers first.

**Related:** [Play with your table](#table-mode) · [Points, leaderboard and tonight’s prize](#leaderboard)

<a id="game-tap"></a>
### Chili Tap — fastest finger wins

*A reaction game: tap the chili the moment it turns red. About 1 minute, 2–8 players.*

1. Watch the big green chili (“Wait for it…”). Don’t tap yet.
2. When it turns red and says **TAP!**, tap it as fast as you can.
3. Fastest tap scores 10, then 6, then 4. Everyone else who taps in time gets 2.
4. Tap too early (**Too soon!**) and you lose 3 points and sit out that round.
5. Five rounds. Your total never goes below zero. In Table vs table, every teammate’s points add up.

**Good to know**

- The chili turns red at a different moment each round — patience pays.

**Related:** [Play with your table](#table-mode) · [Points, leaderboard and tonight’s prize](#leaderboard)

<a id="game-emoji"></a>
### Emoji Dish Guess — name the dish

*Read an emoji clue and pick the dish it describes. About 2 minutes, 2–8 players.*

1. Everyone sees the same emoji clue for a dish, like 🧈🐔.
2. Pick the dish from four choices. You get one guess and 12 seconds.
3. The first right guess scores 10. Every other right guess scores 6.
4. After each round you see the answer and who guessed what.
5. Six rounds. In Table vs table, every teammate’s points add up.

**Good to know**

- Say the emoji out loud — “butter + chicken” helps!

**Related:** [Play with your table](#table-mode) · [Points, leaderboard and tonight’s prize](#leaderboard)

<a id="game-memory"></a>
### Memory Feast — find the pairs

*Take turns flipping cards to find matching dishes. About 2 minutes, 2–6 players.*

1. Sixteen cards lie face down — eight pairs of dishes.
2. When the banner says **Your turn — flip 2 cards**, tap two cards to turn them over.
3. Found a pair? You score 10 and go again. No match? They turn back and the next player goes.
4. Watch the other players’ turns and remember where each dish is. You have 25 seconds per turn — if time runs out, the turn passes.
5. When every pair is found, most points wins. In Table vs table, turns swap between the tables and teammates’ points add up.

**Good to know**

- Turn over a card you have already seen first, then look for its twin.

**Related:** [Play with your table](#table-mode) · [Points, leaderboard and tonight’s prize](#leaderboard)

<a id="game-boxes"></a>
### Roti Boxes — draw lines, close boxes

*The classic dots-and-boxes game. About 3 minutes, 2–4 players.*

1. The board is a grid of dots. When the banner says **Your turn — draw a line**, tap the gap between two dots next to each other to draw a line.
2. Draw the fourth side of a square and it becomes your roti box: 5 points, and you go again.
3. Careful — drawing the third side of a square hands the next player an easy box.
4. You have 25 seconds per turn; if time runs out, the turn passes.
5. When every line is drawn, most points wins. In Table vs table, turns swap between the tables and teammates’ boxes add up.

**Good to know**

- Early on, draw lines that don’t make a third side anywhere.

**Related:** [Play with your table](#table-mode) · [Points, leaderboard and tonight’s prize](#leaderboard)

---

<a id="section-rewards"></a>
## 7. 🎁 Rewards

<a id="join-rewards"></a>
### Join rewards with your phone number

*Free to join — just your mobile number. You get welcome points straight away.*

1. Tap **Rewards** in the bottom bar.
2. Type your 10-digit number in **Mobile number** and your name in **Your name**.
3. Tap **Join or log in**.
4. A message welcomes you with your starting points (50 welcome points when you join for the first time).

**Good to know**

- Already a member? Enter the same number — it logs you straight in.
- Demo: try the member number **90000 00000**. No messages are ever sent.

**Related:** [How you earn points](#earn-points) · [Redeem a free item](#redeem)

**If something goes wrong:** [My points didn’t show up](#fix-points-missing)

<a id="earn-points"></a>
### How you earn points

*1 point for every ₹10 you pay.*

1. Join rewards on the **Rewards** tab before you pay.
2. Pay your share on the **Bill** tab. Above the pay button it says **You’ll earn … reward points**.
3. Points arrive as soon as the payment is confirmed: straight away for UPI, Google Pay and Card; for Cash and Bank transfer, once staff confirm.
4. See them on the **Rewards** tab and in **Points history**.

**Good to know**

- Points are counted on the bill amount — tips don’t earn points.
- Not joined yet? On the **Bill** tab tap **Join Rewards first to earn … points on this**.

**Related:** [Join rewards with your phone number](#join-rewards) · [Redeem a free item](#redeem) · [Pay with UPI, Google Pay, Card, Cash or Bank transfer](#pay-methods)

**If something goes wrong:** [My points didn’t show up](#fix-points-missing)

<a id="redeem"></a>
### Redeem a free item

*Swap points for a free dish — it goes into your cart for free.*

1. Open the **Rewards** tab. Your points and the next reward are at the top.
2. Under **Rewards**, find one you have enough points for (Free Masala Chai at 500, Free Gulab Jamun at 1,000, Free Butter Chicken at 2,000).
3. Tap **Redeem**. The points are taken off and the dish is added to your cart as a **Free reward**.
4. Open **Your cart** and tap **Place order** to actually get it.

**Good to know**

- Changed your mind? Remove the reward from your cart and your points come back.
- **Not tonight** means that dish isn’t available this evening. **… more to go** shows how many points you still need.

**Related:** [Place your order](#place-order) · [How you earn points](#earn-points)

<a id="rewards-logout"></a>
### Log out of rewards on this phone

*Sharing a phone? Log out so the next person can use their own number.*

1. Open the **Rewards** tab.
2. Scroll to the bottom and tap **Not … ? Log out of rewards**.
3. The join form appears again. Your points are kept with your phone number.

**Related:** [Join rewards with your phone number](#join-rewards)

---

<a id="section-bill"></a>
## 8. 🧾 The bill & paying

<a id="read-bill"></a>
### Read your table’s bill

*One shared, itemised bill for the whole table — with who ordered what.*

1. Tap **Bill** in the bottom bar. The screen is called **The bill**.
2. The top card shows **Still to pay** for the table (including GST).
3. Under **Your table’s bill**, the **Itemised bill** lists every order and dish with who ordered it (**You** or their name).
4. At the bottom: **Subtotal**, **GST**, **Total**, **Already paid**, anything **Waiting for staff to confirm**, and **Still to pay**.

**Good to know**

- A dot on the **Bill** tab means all food is served and there is something left to pay.
- You can pay before the food arrives — “you can pay now or later”.

**Related:** [Split the bill: Full bill, Equally or My items](#split-bill) · [See who has paid](#table-status)

<a id="split-bill"></a>
### Split the bill: Full bill, Equally or My items

*Pay everything, an equal share, or just what you ordered.*

1. On the **Bill** tab, tap **Pay now** (or scroll to **Pay your share**).
2. Under **How do you want to split it?**, tap one option:
3. **Full bill** — you pay everything the table still owes.
4. **Equally** — the total is split between a number of people. Set it with **−** and **+** next to **Split between … people** (2 to 8). It shows **₹… each**.
5. **My items** — you pay for the dishes you ordered from this phone, plus your part of the GST.
6. Check **You pay** at the bottom of the panel.

**Good to know**

- What you have already paid (or are waiting to have confirmed) is taken off your share automatically.
- An equal share is rounded up to the nearest rupee.
- If your share is already covered you see **Your share is covered** — tap **Pay the rest** to pay for the others.

**Related:** [Add a tip](#tip) · [Pay with UPI, Google Pay, Card, Cash or Bank transfer](#pay-methods) · [See who has paid](#table-status)

**If something goes wrong:** [The split looks wrong](#fix-split-wrong)

<a id="tip"></a>
### Add a tip

*Thank the staff with a tip on top of your share.*

1. In **Pay your share**, find **Add a tip for the staff**.
2. Tap **No tip**, **5%**, **10%**, **15%** or **20%**.
3. The tip is shown on its own line and added to **You pay**.

**Good to know**

- The tip is worked out on your share only, not the whole table’s bill.

**Related:** [Split the bill: Full bill, Equally or My items](#split-bill) · [Pay with UPI, Google Pay, Card, Cash or Bank transfer](#pay-methods)

<a id="pay-methods"></a>
### Pay with UPI, Google Pay, Card, Cash or Bank transfer

*Choose how to pay, then tap the big pay button.*

1. In **Pay your share**, under **Pay with**, tap one: **UPI** (any UPI app), **Google Pay** (tap to pay), **Card** (credit or debit), **Cash** (staff will collect) or **Bank transfer** (staff will confirm).
2. Check the amount in **You pay**.
3. Tap the button at the bottom — for example **Pay ₹… with UPI**, **Pay ₹… in cash** or **Pay ₹… by transfer**.
4. UPI, Google Pay and Card are done straight away: you see **Paid ₹…**. Cash and Bank transfer show **Waiting for staff to confirm**.

**Good to know**

- This is a demo — no money is ever charged.

**Related:** [Why Cash and Bank transfer say “Waiting for staff”](#cash-bank) · [Split the bill: Full bill, Equally or My items](#split-bill) · [How you earn points](#earn-points)

**If something goes wrong:** [My payment says “Waiting for staff to confirm”](#fix-payment-pending)

<a id="cash-bank"></a>
### Why Cash and Bank transfer say “Waiting for staff”

*Staff have to check they actually got the money before it counts as paid.*

1. After choosing **Cash** or **Bank transfer**, the top of the **Bill** tab shows **Waiting for staff to confirm**.
2. Cash: hand the cash to your waiter.
3. Bank transfer: send the transfer with the reference shown on screen (it starts with **EMB-**).
4. When staff confirm, the card changes to **Paid ₹…** by itself — no need to refresh.

**Good to know**

- Until then the amount shows as **Waiting** on the bill and in **Table status**, so nobody pays it twice.
- Reward points for cash and bank payments arrive once staff confirm.

**Related:** [Pay with UPI, Google Pay, Card, Cash or Bank transfer](#pay-methods) · [See who has paid](#table-status)

**If something goes wrong:** [My payment says “Waiting for staff to confirm”](#fix-payment-pending)

<a id="table-status"></a>
### See who has paid

*The Table status card shows what each person ordered and paid.*

1. On the **Bill** tab, scroll to **Table status**.
2. The bar shows how much is paid (green) and waiting for staff (yellow).
3. Each person shows **Not paid yet**, **Paid ₹…** or **Waiting ₹…**, and what they ordered including GST.
4. Under **Payments** you see every payment with the method and whether it is **Paid** or **Waiting**.

**Related:** [Read your table’s bill](#read-bill) · [Split the bill: Full bill, Equally or My items](#split-bill)

**If something goes wrong:** [The split looks wrong](#fix-split-wrong)

---

<a id="section-after"></a>
## 9. ⭐ After your meal

<a id="receipt"></a>
### Email yourself the receipt

*Get an itemised receipt by email after you pay.*

1. Pay your share first. **After your meal** then appears on the **Bill** tab.
2. In **Email my receipt**, type your **Email address**.
3. Tap **Send**. It says **Sent to …** and shows a preview of the email.
4. Need it again or at another address? Tap **Send again**.

**Good to know**

- This is a demo: the preview shows exactly what the email looks like, but no email is actually sent.

**Related:** [Rate your meal](#rate) · [Pay with UPI, Google Pay, Card, Cash or Bank transfer](#pay-methods)

**If something goes wrong:** [I didn’t get the receipt email](#fix-no-receipt)

<a id="rate"></a>
### Rate your meal

*One tap on the stars helps the kitchen a lot.*

1. After you pay, find **How was everything?** under **After your meal** on the **Bill** tab.
2. Tap 1 to 5 stars.
3. Optionally tap what you liked: **Great food**, **Fast service**, **Friendly staff**, **Fun games**, **Good value**.

**Good to know**

- Tap a different star any time to change your rating.

**Related:** [Email yourself the receipt](#receipt)

---

<a id="section-table"></a>
## 10. 📱 My table & this phone

<a id="my-table"></a>
### Open “My table”

*See your table, who is with you, the WiFi, and leave or switch role.*

1. Tap your round picture (your initials) at the top right of the **Menu**, **Order**, **Rewards** or **Bill** screen.
2. **My table** opens: **You’re at Table …**, the restaurant and the time you sat down.
3. **At this table** lists everyone: **You**, people **On their phone**, and any **Demo companion**.

**Good to know**

- Demo companions are pretend guests that fill empty seats so you can try games and bill splitting on your own. A real phone joining takes their seat.

**Related:** [Change your name](#rename) · [Leave the table](#leave-table) · [Get the free guest WiFi](#wifi)

<a id="rename"></a>
### Change your name

*Change how your table and the staff see you.*

1. Open **My table**.
2. Under **Your name**, edit the box **Shown to your table and the staff**.
3. Tap **Save**. A message confirms your new name.

**Related:** [Open “My table”](#my-table)

<a id="leave-table"></a>
### Leave the table

*Leave on this phone — your table mates can carry on.*

1. Open **My table**.
2. Under **This phone**, tap **Leave Table …**.
3. Tap **Leave table** to confirm (or **Stay** to cancel).
4. You return to **Find your table**.

**Good to know**

- Anything still in your cart is cleared. Redeemed rewards that weren’t ordered go back to your points.
- If you were in the middle of a game, a computer player finishes it for you.

**Related:** [Joined the wrong table?](#wrong-table-topic) · [Switch to the owner app](#switch-role)

**If something goes wrong:** [I joined the wrong table](#fix-wrong-table)

<a id="switch-role"></a>
### Switch to the owner app

*Run the restaurant on this phone instead.*

1. Open **My table** and tap **Switch role** under **This phone**.
2. Tap **Switch** to confirm. This phone leaves the table and goes back to the first screen.
3. Tap **I run a restaurant** and enter the owner PIN.

**Good to know**

- Not at a table yet? On **Find your table**, tap **Not dining? Switch role** at the bottom.

**Related:** [Leave the table](#leave-table) · [Open the app and choose “I’m dining”](#open-app)

**If something goes wrong:** [I want to switch to owner mode](#fix-switch-owner)

<a id="table-closed"></a>
### When the restaurant closes your table

*After you leave, staff clear the table in their app.*

1. When staff close your table, your phone shows **Thanks for dining with us**.
2. Your orders and bill for that visit are finished.
3. Back for more or at another table? Tap **Scan again** to join a table.

**Related:** [Scan the QR code on your table](#scan-qr)

**If something goes wrong:** [My table was closed (“Thanks for dining with us”)](#fix-table-closed)

---

<a id="troubleshooting"></a>
## Something not working?

Find your problem, then try the fixes in order.

| Problem | Try this first |
|---|---|
| [The camera won’t scan the QR code](#fix-camera-wont-scan) | Type the code instead: under **Or type your table code**, type the number on your table (like **5**) and tap **Go**. Or tap your table under **Or pick your table**. |
| [It says “That QR code isn’t one of our tables”](#fix-not-our-table) | You scanned a different code (an advert, a payment code or another restaurant’s). Point the camera only at the code on your table’s stand. |
| [It says “We couldn’t find table …” when I type the code](#fix-table-not-found) | Type only the table number, like **5** or **T5** — not the restaurant name. |
| [I joined the wrong table](#fix-wrong-table) | Tap your picture at the top right → **My table** → **Leave Table …** → **Leave table**, then join the right one. |
| [A dish says Sold out (or disappeared from my cart)](#fix-sold-out) | The kitchen has run out of it tonight. Choose something else — the restaurant may switch it back on later and your menu updates by itself. |
| [My order is stuck on Ordered](#fix-stuck-ordered) | If it says “Waiting for the staff to send it to the kitchen.”, staff haven’t sent it yet. At busy times this can take a little while. |
| [The timer reached 00:00 but my food isn’t here](#fix-timer-zero) | The countdown is an estimate. “Any moment now…” means the kitchen is finishing up. |
| [The waiter hasn’t come](#fix-waiter-not-come) | Tap **Call waiter** and look at **Your table’s requests**. **Sent** means staff haven’t seen it yet; **Seen by …** means someone is on the way. |
| [I can’t see my friend’s game](#fix-cant-see-game) | You must both be at the same table. Check the table number at the top of the screen; if it’s different, leave and join your friend’s table. |
| [The challenge disappeared](#fix-challenge-gone) | Challenges from other tables expire after 3 minutes if nobody accepts them. |
| [The game froze, or I left a game by accident](#fix-game-froze) | Check your internet connection, then open the **Play** tab: games you are still in are listed under **Your games** — tap **Rejoin** (or **Open** for a lobby). |
| [My payment says “Waiting for staff to confirm”](#fix-payment-pending) | That’s normal for **Cash** and **Bank transfer** — staff must confirm they received the money. |
| [The split looks wrong](#fix-split-wrong) | **Equally** splits the whole table total between the number of people you set — check **Split between … people** and change it with **−** / **+**. |
| [My points didn’t show up](#fix-points-missing) | You need to join rewards on the **Rewards** tab before you pay — payments made before joining don’t earn points. |
| [I didn’t get the receipt email](#fix-no-receipt) | This is a demo: no email is actually sent. The preview under **Email my receipt** shows exactly what you would receive. |
| [My table was closed (“Thanks for dining with us”)](#fix-table-closed) | Staff closed your table, usually after everyone paid and left. That visit is finished. |
| [I want to switch to owner mode](#fix-switch-owner) | Tap your picture at the top right → **My table** → **Switch role** → **Switch**. Then tap **I run a restaurant**. |
| [I can’t find my cart](#fix-cart-missing) | The dark **View cart** bar shows on the **Menu**, **Order** and **Rewards** tabs once something is in your cart. |
| [The Call waiter button is missing](#fix-no-waiter-button) | During a game the red button is hidden so it doesn’t get in the way — tap the bell icon at the top right of the game screen instead. |

<a id="fix-camera-wont-scan"></a>
### The camera won’t scan the QR code

1. Type the code instead: under **Or type your table code**, type the number on your table (like **5**) and tap **Go**. Or tap your table under **Or pick your table**.
2. If the app says camera access was blocked, allow the camera for this app in your phone’s settings, then tap **Try the camera again**.
3. If it says the camera may be busy, close other apps that use the camera and try again.
4. Hold the phone steady about 20 cm from the code, in good light, with the whole code inside the white frame. Wipe the camera lens.
5. Some browsers can’t read QR codes at all — the app tells you so. Typing the code works just the same.

**Learn more:** [Scan the QR code on your table](#scan-qr) · [Type your table code](#type-code) · [Pick your table from the list](#pick-table)

<a id="fix-not-our-table"></a>
### It says “That QR code isn’t one of our tables”

1. You scanned a different code (an advert, a payment code or another restaurant’s). Point the camera only at the code on your table’s stand.
2. Or type the table number printed under the code and tap **Go**.

**Learn more:** [Scan the QR code on your table](#scan-qr) · [Type your table code](#type-code)

<a id="fix-table-not-found"></a>
### It says “We couldn’t find table …” when I type the code

1. Type only the table number, like **5** or **T5** — not the restaurant name.
2. Check the number printed under the QR code on your table.
3. Pick your table from **Or pick your table** instead.
4. Still not there? The restaurant may have changed its tables — ask a member of staff.

**Learn more:** [Type your table code](#type-code) · [Pick your table from the list](#pick-table)

<a id="fix-wrong-table"></a>
### I joined the wrong table

1. Tap your picture at the top right → **My table** → **Leave Table …** → **Leave table**, then join the right one.
2. Already ordered at the wrong table? Tap **Call waiter** and tell the staff so the food goes to the right place.

**Learn more:** [Joined the wrong table?](#wrong-table-topic) · [Leave the table](#leave-table)

<a id="fix-sold-out"></a>
### A dish says Sold out (or disappeared from my cart)

1. The kitchen has run out of it tonight. Choose something else — the restaurant may switch it back on later and your menu updates by itself.
2. If it sold out while in your cart, it is marked **Sold out — it won’t be ordered**. The rest of your cart is still ordered. Tap the bin icon to remove it.
3. A combo with a sold-out dish shows **Not available**. Add the dishes you want one by one instead.

**Learn more:** [What “Sold out” means](#sold-out) · [Combos — save more](#combos)

<a id="fix-stuck-ordered"></a>
### My order is stuck on Ordered

1. If it says “Waiting for the staff to send it to the kitchen.”, staff haven’t sent it yet. At busy times this can take a little while.
2. Tap **Call waiter** → **Call a waiter** and ask them to send your order to the kitchen.
3. Check you are looking at the right order number — the newest order is at the bottom of **On its way**.

**Learn more:** [When an order stays on “Ordered”](#stuck-ordered-topic) · [Follow your order: Ordered → Cooking → Ready → Served](#order-stages) · [Call a waiter in one tap](#call-waiter)

<a id="fix-timer-zero"></a>
### The timer reached 00:00 but my food isn’t here

1. The countdown is an estimate. “Any moment now…” means the kitchen is finishing up.
2. Look at each dish’s label: **Cooking** dishes aren’t done yet; when every dish is **Ready**, a waiter brings them over.
3. Waiting a long time? Tap **Call waiter** and ask.

**Learn more:** [The countdown timer](#countdown) · [See each dish’s status](#item-status)

<a id="fix-waiter-not-come"></a>
### The waiter hasn’t come

1. Tap **Call waiter** and look at **Your table’s requests**. **Sent** means staff haven’t seen it yet; **Seen by …** means someone is on the way.
2. Tapping **Call a waiter** again won’t send a second call, but it shows you the current status.
3. If it has been a while, wave to a member of staff — your request is still on their screen.

**Learn more:** [What Sent, Seen and Done mean](#request-status) · [Call a waiter in one tap](#call-waiter)

<a id="fix-cant-see-game"></a>
### I can’t see my friend’s game

1. You must both be at the same table. Check the table number at the top of the screen; if it’s different, leave and join your friend’s table.
2. Open the **Play** tab on your phone. Games waiting for players at your table are listed there — tap the one your friend opened to join it.
3. A game that has already started can’t be joined. When it ends, ask your friend to tap **Rematch** — the new lobby appears on your **Play** tab under **Join a game at your table**.
4. Lobbies close by themselves after 10 minutes. Ask your friend to start a new one.

**Learn more:** [Join a friend’s game](#join-lobby) · [How the Play tab works](#play-tab)

<a id="fix-challenge-gone"></a>
### The challenge disappeared

1. Challenges from other tables expire after 3 minutes if nobody accepts them.
2. Someone else at your table may have already accepted or declined it.
3. The other table may have cancelled it, or left.
4. Want a match anyway? Open the **Play** tab, choose a game and pick **Table vs table** to challenge them yourself.

**Learn more:** [Accept or decline a challenge](#accept-challenge) · [Challenge another table (Table vs table)](#versus-mode)

<a id="fix-game-froze"></a>
### The game froze, or I left a game by accident

1. Check your internet connection, then open the **Play** tab: games you are still in are listed under **Your games** — tap **Rejoin** (or **Open** for a lobby).
2. If you leave a game that has already started, a computer player takes over your seat so the game can finish fairly for everyone else. You can’t take the seat back.
3. Wait for the game to end, then join the **Rematch**.

**Learn more:** [Leave a game](#leave-game) · [Play again (Rematch)](#rematch)

<a id="fix-payment-pending"></a>
### My payment says “Waiting for staff to confirm”

1. That’s normal for **Cash** and **Bank transfer** — staff must confirm they received the money.
2. Cash: hand it to your waiter. Bank transfer: use the reference shown on the screen (it starts with **EMB-**).
3. The screen changes to **Paid** by itself when they confirm. If it is taking long, tap **Call waiter**.
4. Please don’t pay a second time — the amount already counts as **Waiting** on the bill.

**Learn more:** [Why Cash and Bank transfer say “Waiting for staff”](#cash-bank) · [Pay with UPI, Google Pay, Card, Cash or Bank transfer](#pay-methods)

<a id="fix-split-wrong"></a>
### The split looks wrong

1. **Equally** splits the whole table total between the number of people you set — check **Split between … people** and change it with **−** / **+**.
2. Equal shares are rounded up to the nearest rupee.
3. Anything you already paid or are waiting to have confirmed is taken off your share.
4. **My items** only counts dishes ordered from this phone. If a friend ordered for you on their phone, use **Equally** or **Full bill** instead.
5. Your share never goes above what the table still owes. GST is shared in proportion to what each person ordered.

**Learn more:** [Split the bill: Full bill, Equally or My items](#split-bill) · [See who has paid](#table-status)

<a id="fix-points-missing"></a>
### My points didn’t show up

1. You need to join rewards on the **Rewards** tab before you pay — payments made before joining don’t earn points.
2. Cash and Bank transfer points arrive only after staff confirm the payment.
3. Points are 1 for every ₹10 of the bill you paid; tips don’t count.
4. Check you are logged in with the right number on the **Rewards** tab, then look at **Points history**.

**Learn more:** [How you earn points](#earn-points) · [Join rewards with your phone number](#join-rewards)

<a id="fix-no-receipt"></a>
### I didn’t get the receipt email

1. This is a demo: no email is actually sent. The preview under **Email my receipt** shows exactly what you would receive.
2. Check the address under **Sent to …**. If it’s wrong, tap **Send again** and type the right one.
3. Can’t see **Email my receipt**? It appears after you pay your share (or when the whole table has paid).

**Learn more:** [Email yourself the receipt](#receipt)

<a id="fix-table-closed"></a>
### My table was closed (“Thanks for dining with us”)

1. Staff closed your table, usually after everyone paid and left. That visit is finished.
2. Still eating or ordering? Tap **Scan again**, join the same table and tell a member of staff.

**Learn more:** [When the restaurant closes your table](#table-closed) · [Scan the QR code on your table](#scan-qr)

<a id="fix-switch-owner"></a>
### I want to switch to owner mode

1. Tap your picture at the top right → **My table** → **Switch role** → **Switch**. Then tap **I run a restaurant**.
2. Not at a table? On **Find your table**, tap **Not dining? Switch role**.
3. The owner app asks for the owner’s PIN.

**Learn more:** [Switch to the owner app](#switch-role)

<a id="fix-cart-missing"></a>
### I can’t find my cart

1. The dark **View cart** bar shows on the **Menu**, **Order** and **Rewards** tabs once something is in your cart.
2. No bar? Your cart is empty — add a dish with **+** on the **Menu** tab.
3. Leaving the table empties your cart.

**Learn more:** [Add dishes to your cart](#add-to-cart) · [Change quantities or remove items](#edit-cart)

<a id="fix-no-waiter-button"></a>
### The Call waiter button is missing

1. During a game the red button is hidden so it doesn’t get in the way — tap the bell icon at the top right of the game screen instead.
2. It is also not shown before you join a table — join first.

**Learn more:** [Call a waiter in one tap](#call-waiter)

---

<a id="faq"></a>
## Questions people ask

**Do I need to download an app or sign up?**

No. Scan the code on your table and the menu opens. Your name is optional, and rewards need only your phone number.

**Is any money charged?**

No. This is a demo: payments are pretend and no email or message is sent.

**Can my friends order from their own phones?**

Yes. Everyone scans the same table’s code. All orders appear on everyone’s **Order** tab with who placed them, and go on one shared bill.

**Can I order more after paying?**

Yes. Order from the menu as usual — the bill reopens and shows what is still to pay.

**Can I pay before my food arrives?**

Yes, you can pay any time on the **Bill** tab. Dishes ordered later are added to the bill.

**How much is a Half portion?**

Half costs 60% of the full price, rounded to the nearest rupee. Only dishes that show a Half price can be ordered as a half.

**How is GST added?**

GST (5% at this restaurant) is added once on the table’s bill. Your cart shows the price before GST.

**Who sees my name?**

The people at your table and the restaurant staff. You can change it in **My table**, or join as “Guest”.

**What are demo companions?**

Pretend guests who fill empty seats at your table so you can try games and splitting the bill on your own. A real person joining takes their seat.

**Does the app work without the camera?**

Yes. Type your table code or pick your table from the list — it works exactly the same.

**Do I have to play the games?**

No, games are just for fun while you wait. Challenges from other tables can be declined with one tap.

---

Still stuck? Tap **Call waiter** (bottom right of the screen) and a member of staff will come and help you in person.
