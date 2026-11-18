"use strict";
/* Money Maths: new skills and lessons for the 30-lesson plan. Generators live in public/maths.js (same ids). */
const S = (name, emoji, mean, title, text, ex) => ({ name, emoji, mean, title, text, ex });
const SKILLS = {
  // Lesson 2: Coins & Notes
  coins:      S("Counting coins", "🪙", "adding up coins of different values", "Count your coins", "Multiply each kind of coin by how many you have, then add the totals.", "3 coins of ₹5 and 4 coins of ₹2 → 15 + 8 = ₹23"),
  fewnotes:   S("Fewest notes", "💵", "paying an amount with as few notes as possible", "Fewest notes", "Use the biggest note that fits first, then the next biggest, until nothing is left.", "₹370 → 3 × ₹100, 1 × ₹50, 1 × ₹20 = 5 notes"),
  round10:    S("Rounding", "🎯", "making a price simple to add quickly", "Rounding", "Look at the last digit. 5 or more? Round up. Less than 5? Round down.", "₹47 → ₹50 (nearest 10), ₹283 → ₹300 (nearest 100)"),
  // Lesson 4: Price Detective
  saveper:    S("Saving with a pack", "📦", "how much a bigger pack saves", "Pack savings", "Find the cost of buying one by one, then subtract the pack price. The gap is your saving.", "3 × ₹20 = ₹60, pack ₹50 → save ₹10"),
  howmany:    S("How many can I buy?", "🛍️", "dividing your money by the price of one", "How many can I buy?", "Divide the money you have by the price of one item.", "₹120 ÷ ₹20 = 6 items"),
  cheapunit:  S("Best deal", "🏆", "finding which pack has the cheapest price for one", "The better deal", "Divide each pack price by the number inside it. The smaller price of one wins.", "₹60 ÷ 6 = ₹10 and ₹54 ÷ 6 = ₹9 → ₹9 is the better deal"),
  // Lesson 5: Quick Counter
  dbl:        S("Double and half", "✌️", "doubling, halving and times four in your head", "Double and half", "Doubling is adding a number to itself. Halving shares it into 2 equal parts. ×4 is double twice.", "Double 35 = 70, half of 80 = 40, 4 × 15 = 60"),
  tens:       S("Times 10, 100 and 20", "💨", "multiplying fast with zeros", "Zero tricks", "To multiply by 10 or 100, shift the digits left. For ×20, double it and then multiply by 10.", "12 × 10 = 120, 12 × 100 = 1200, 12 × 20 = 240"),
  comp100:    S("How much is left?", "🧩", "counting up to find what remains", "Make it to the target", "Count up from what you spent to your budget. The jump is what is left.", "Spent ₹63 of ₹100 → 63 + 37 = 100, so ₹37 left"),
  // Lesson 8: Wholesale & Retail
  markup:     S("Markup", "🏷️", "the extra a shopkeeper adds to the cost", "Markup", "Wholesalers sell cheaply in bulk. Shopkeepers add a markup to cover their costs and earn profit. Selling price = cost + markup.", "Cost ₹80 + markup ₹20 = ₹100"),
  dozen:      S("Price of one from a dozen", "🥚", "dividing a bulk price", "Bulk prices", "A dozen is 12. Divide the price of the dozen by 12 to find the price of one.", "₹60 for a dozen → ₹60 ÷ 12 = ₹5 each"),
  dzprofit:   S("Profit on a bulk buy", "📈", "earnings from selling a whole bulk pack", "Bulk profit", "Total sales = items × selling price. Then subtract what you paid for all of them.", "Pay ₹120 for 12, sell each at ₹15 → 180 − 120 = ₹60"),
  // Lesson 9: Stock Check
  stockleft:  S("Stock left", "🗃️", "what remains after selling and restocking", "Stock check", "Stock now = what you had + what arrived − what you sold.", "50 + 20 − 30 = 40 left"),
  restock:    S("Restocking", "🔄", "how many to add to fill a shelf", "Refill the shelf", "Subtract what is on the shelf from what it can hold.", "Holds 60, has 45 → refill 15"),
  stockvalue: S("Value of stock", "🏬", "how much money is sitting on your shelves", "Stock value", "Multiply the number of items by what each one cost you.", "20 items × ₹30 = ₹600 of stock"),
  // Lesson 10: Fair Price
  makecost:   S("Cost to make one", "🍪", "dividing the ingredient cost", "Cost of one", "Divide the total cost of ingredients by how many you made.", "₹120 for 20 cookies → ₹6 each"),
  pricetarget:S("Pricing for a goal", "🎯", "choosing a price to reach a profit goal", "Pricing for a goal", "Split the profit you want between all the items, then add that to the cost of one.", "Cost ₹30, 10 items, want ₹100 profit → 30 + 10 = ₹40 each"),
  // Lesson 11: Profit Story
  dayprofit:  S("Profit for the day", "☀️", "money in minus money out for one day", "A day’s profit", "Take everything you spent away from what you earned.", "Earned ₹900, spent ₹500 → ₹400 profit"),
  weekprofit: S("Profit and loss together", "📅", "adding profits and subtracting losses", "Good days and bad days", "Add the profit days, and take away the loss days.", "₹300 + ₹200 − ₹150 = ₹350"),
  profitper:  S("Profit on each", "🔬", "sharing a total profit across items", "Profit on each item", "Divide the total profit by the number of items sold.", "₹200 profit on 20 items → ₹10 each"),
  // Lesson 15: Online Shopper
  freeship:   S("Free delivery goal", "🚚", "how much more to spend for free delivery", "Free delivery", "Many online shops give free delivery above a certain amount. Subtract your cart from that amount.", "Free above ₹499, cart ₹430 → add ₹69 more"),
  coupon:     S("Coupons and delivery", "🎟️", "a total after a coupon and a delivery fee", "Coupons", "Take the coupon off the cart, then add the delivery fee.", "₹600 − ₹100 coupon + ₹40 delivery = ₹540"),
  cashback:   S("Cashback", "🔙", "money returned to you after paying", "Cashback", "Cashback is money you get back. The real cost is what you paid minus the cashback.", "Pay ₹500, 10% cashback ₹50 → real cost ₹450"),
  // Lesson 16: Combo Deals
  bogo:       S("Buy 1 Get 1 Free", "🎁", "paying for half of what you take home", "Buy 1 Get 1", "With Buy 1 Get 1 Free, you only pay for half of the items.", "Want 6 at ₹50 → pay for 3 = ₹150"),
  combo:      S("Combo savings", "🍔", "how much a combo meal saves", "Combo meals", "Add the separate prices, then subtract the combo price. The gap is your saving.", "100 + 50 + 30 = 180, combo 150 → save ₹30"),
  second50:   S("Second at half price", "✂️", "buying two when the second is half price", "Half-price second item", "Pay full price for the first and half price for the second. Add them together.", "₹80 + ₹40 = ₹120 for two"),
  // Lesson 17: Compare & Choose
  betteroffer:S("Which offer is better?", "⚖️", "comparing a percent off with a rupee discount", "Compare offers", "Work out the price in each shop, then choose the lower one.", "20% off ₹500 → ₹400, ₹80 off → ₹420. The first is lower."),
  discpct:    S("Discount percent", "🔍", "finding what percent a sale took off", "How big is the discount?", "Discount in rupees ÷ MRP × 100 gives the discount percent.", "MRP ₹500, sale ₹400 → 100 ÷ 500 × 100 = 20%"),
  // Lesson 20: Wages & Time
  wage:       S("Wages", "👷", "pay for hours worked", "Wages", "Wage = hours worked × pay for each hour.", "6 hours × ₹50 = ₹300"),
  hours:      S("Hours worked", "⏰", "counting hours between two times", "Hours worked", "Count the hours from the start time to the finish time. Take away unpaid breaks.", "9 AM to 5 PM = 8 hours"),
  payroll:    S("Wage bill", "🧾", "paying several helpers for several days", "Wage bill", "Helpers × daily pay × days gives the total wage bill.", "3 helpers × ₹200 × 5 days = ₹3000"),
  // Lesson 21: Spoilage & Stock
  spoil:      S("Spoilage", "🍌", "what is left after some spoil", "Spoilage", "Subtract the spoiled items from what you bought. With a percent, find the spoiled part first.", "100 bought, 10% spoil → 100 − 10 = 90 left"),
  lostmoney:  S("Money lost to waste", "🗑️", "the cost of items you could not sell", "The cost of waste", "Spoiled items × the cost of one is the money you lost.", "5 cakes × ₹40 = ₹200 lost"),
  boxes:      S("Boxes to order", "📦", "how many boxes cover what you need", "Ordering boxes", "Divide what you need by how many are in each box.", "Need 120, boxes of 24 → 5 boxes"),
  // Lesson 22: Rent & Bills
  elec:       S("Electricity bill", "💡", "units used times price per unit", "Electricity", "Bill = units used × price per unit. Some bills also add a fixed charge.", "200 units × ₹8 = ₹1600"),
  splitbill:  S("Sharing a bill", "🤝", "splitting a cost equally", "Splitting costs", "Divide the total by the number of people sharing.", "₹3000 ÷ 5 shops = ₹600 each"),
  weekly4:    S("Weekly to monthly", "🗓️", "turning a weekly cost into a monthly or quarterly one", "Weekly to monthly", "Multiply the weekly cost by 4 for a month, or by 13 for three months.", "₹250 a week × 4 = ₹1000 a month"),
  // Lesson 23: Break-even Plus
  unitmargin: S("Earning on each item", "➖", "selling price minus the cost to make one", "Profit on one", "Selling price − cost to make = what you earn on each item before rent.", "Sell ₹50, make ₹30 → ₹20 each"),
  targetprofit:S("Sales for a profit goal", "🎯", "items needed to cover costs and reach a goal", "Sales for a goal", "Add the cost you must cover and the profit you want, then divide by what you earn on each item.", "(₹500 + ₹300) ÷ ₹20 = 40 items"),
  belowbe:    S("Loss below break-even", "📉", "how much you lose if you sell too few", "Below break-even", "Find what you earned, then subtract it from your cost. The gap is the loss.", "Cost ₹600, sold 10 × ₹20 = ₹200 → loss ₹400"),
  // Lesson 27: Price It Right
  bundle:     S("Bundle price", "🛍️", "the price of a bundle with a discount", "Bundle deals", "Find the total of all the items, then take the bundle discount off.", "3 × ₹50 = ₹150, 10% off → ₹135"),
  charm:      S("Charm pricing", "🪄", "why ₹99 looks cheaper than ₹100", "Charm pricing", "Shops use prices like ₹199 instead of ₹200 to look cheaper. To multiply, use the round price and subtract.", "3 × ₹199 = 3 × ₹200 − ₹3 = ₹597"),
  // Lesson 28: Forecast Week
  forecast:   S("Sales forecast", "🔮", "predicting sales from a daily average", "Forecasting", "Average sales per day × the number of days is a forecast.", "₹500 a day × 14 days = ₹7000"),
  nextweek:   S("Expected growth", "📊", "next week’s sales if they grow by a percent", "Next week", "Find the percent of this week’s sales, then add it to this week’s sales.", "₹2000 + 10% = ₹2200"),
  festival:   S("Festival boost", "🪔", "sales in a busy week", "Festival sales", "A busy week brings in a number of times the normal amount. Multiply.", "Normal week ₹3000, festival week 2 × = ₹6000"),
  // Lesson 29: Your Business Pitch
  startup:    S("Start-up cost", "🏁", "the money needed before you open", "Start-up cost", "Add up everything you must buy before the first customer arrives.", "₹5000 + ₹3000 + ₹500 = ₹8500"),
  payback:    S("Payback time", "⏳", "days to earn back your start-up cost", "Payback time", "Start-up cost ÷ profit per day tells you how many days until you have earned it all back.", "₹6000 ÷ ₹200 = 30 days"),
  investor:   S("Investor’s share", "🤲", "an investor’s part of the profit", "Investor’s share", "If an investor gets a percent of the profit, find that percent of the profit.", "20% of ₹5000 = ₹1000")
};

const budget = (prompt, target, items) => ({ type: "budget", prompt, target, items: items.map(([n, e, p]) => ({ n, e, p })) });
const price = (prompt, item, e, cost, qty, fixed, market, options) => ({ type: "price", prompt, item, e, cost, qty, fixed, market, options });
const sale = (prompt, item, e, cost, mrp, options) => ({ type: "sale", prompt, item, e, cost, mrp, options });

const quests = [
  { id: 2, kind: "maths", title: "Coins & Notes", emoji: "🪙", theme: "Money Maths",
    intro: "A real shopkeeper handles coins and notes all day. Let’s get fast at counting, paying and rounding!",
    badge: { icon: "🪙", name: "Coin Counter" }, skills: ["coins", "fewnotes", "round10", "change"],
    warm: [["6 × 5", "30"], ["20 + 35", "55"], ["100 − 40", "60"], ["8 + 9", "17"]],
    create: budget("A customer wants to pay exactly ₹200 for snacks. Tap items to fill the basket as close to ₹200 as you can, without going over.", 200, [["Pizza slice", "🍕", 60], ["Burger", "🍔", 50], ["Fries", "🍟", 40], ["Juice", "🧃", 30], ["Cookie", "🍪", 20], ["Ice cream", "🍦", 45]]) },
  { id: 4, kind: "maths", title: "Price Detective", emoji: "🔎", theme: "Money Maths",
    intro: "Two packs, two prices: which one is the real bargain? Put on your detective hat and compare!",
    badge: { icon: "🔎", name: "Price Detective" }, skills: ["saveper", "howmany", "cheapunit", "unitprice"],
    warm: [["48 ÷ 6", "8"], ["9 × 7", "63"], ["70 + 25", "95"], ["90 − 35", "55"]],
    create: budget("You have ₹120 for party supplies. Tap items to fill the basket as close to ₹120 as you can, without going over.", 120, [["Balloons", "🎈", 30], ["Cake", "🎂", 60], ["Juice", "🧃", 25], ["Party hats", "🥳", 20], ["Candles", "🕯️", 10], ["Chips", "🍿", 15]]) },
  { id: 5, kind: "maths", title: "Quick Counter", emoji: "⚡", theme: "Money Maths",
    intro: "The best shopkeepers do sums in their heads in a flash. Learn the speed tricks!",
    badge: { icon: "⚡", name: "Mental Maths Whiz" }, skills: ["dbl", "tens", "comp100", "mulq"],
    warm: [["25 + 25", "50"], ["12 × 10", "120"], ["100 − 64", "36"], ["40 ÷ 2", "20"]],
    create: budget("A customer has ₹100 to spend. Tap items to make exactly ₹100 if you can, using your quick-count tricks.", 100, [["Chocolate", "🍫", 25], ["Pencil box", "✏️", 35], ["Sticker pack", "⭐", 15], ["Eraser", "🧽", 5], ["Notebook", "📓", 40], ["Pen", "🖊️", 10]]) },
  { id: 8, kind: "maths", title: "Wholesale & Retail", emoji: "🏭", theme: "Money Maths",
    intro: "Shopkeepers buy big boxes cheaply from the wholesaler and sell one by one. Let’s see how that makes profit!",
    badge: { icon: "🏭", name: "Wholesale Whiz" }, skills: ["markup", "dozen", "dzprofit", "loss"],
    warm: [["60 ÷ 12", "5"], ["15 × 4", "60"], ["80 + 45", "125"], ["200 − 75", "125"]],
    create: price("You buy pencils by the dozen and sell them one by one. Each costs you ₹4. Students won’t pay more than ₹10. Pick the price that earns the most profit.", "pencils", "✏️", 4, 60, 0, 10, [5, 6, 10, 12]) },
  { id: 9, kind: "maths", title: "Stock Check", emoji: "📋", theme: "Money Maths",
    intro: "Smart owners always know what’s on their shelves. Let’s learn to count, refill and value your stock!",
    badge: { icon: "📋", name: "Stock Keeper" }, skills: ["stockleft", "restock", "stockvalue", "profitn"],
    warm: [["50 − 18", "32"], ["20 × 5", "100"], ["64 + 36", "100"], ["90 ÷ 3", "30"]],
    create: budget("You have ₹300 to restock your shop. Tap items to fill the basket as close to ₹300 as you can, without going over.", 300, [["Notebooks", "📓", 90], ["Pens", "🖊️", 60], ["Chips", "🍿", 45], ["Juice crate", "🧃", 120], ["Biscuits", "🍪", 70], ["Toffees", "🍬", 30]]) },
  { id: 10, kind: "maths", title: "Fair Price", emoji: "⚖️", theme: "Money Maths",
    intro: "Too high and nobody buys. Too low and you lose. Let’s find a price that is fair to you and to your customers!",
    badge: { icon: "⚖️", name: "Fair Pricer" }, skills: ["makecost", "pricetarget", "findcost", "profit"],
    warm: [["72 ÷ 6", "12"], ["13 × 4", "52"], ["45 + 28", "73"], ["150 − 65", "85"]],
    create: price("You bake cookies. Each costs you ₹6 and you made 40. Customers won’t pay more than ₹25. Pick the price that earns the most profit.", "cookies", "🍪", 6, 40, 0, 25, [8, 12, 25, 35]) },
  { id: 11, kind: "maths", title: "Profit Story", emoji: "📖", theme: "Money Maths",
    intro: "Every business has good days and bad days. Let’s follow the money to see the real story!",
    badge: { icon: "📖", name: "Profit Storyteller" }, skills: ["dayprofit", "weekprofit", "profitper", "monthprofit"],
    warm: [["84 ÷ 7", "12"], ["16 × 5", "80"], ["90 + 85", "175"], ["400 − 135", "265"]],
    create: price("You sell lemonade. Each glass costs ₹5 and you made 50. Rent for the corner is ₹100. Customers won’t pay more than ₹30. Pick the price that earns the most after rent.", "glasses", "🥤", 5, 50, 100, 30, [10, 15, 30, 40]) },
  { id: 15, kind: "maths", title: "Online Shopper", emoji: "📦", theme: "Money Maths",
    intro: "Online shops have coupons, cashback and free-delivery limits. Let’s shop smart without overspending!",
    badge: { icon: "📦", name: "Smart Shopper" }, skills: ["freeship", "coupon", "cashback", "discamt"],
    warm: [["500 − 120", "380"], ["35 × 4", "140"], ["250 + 70", "320"], ["10% of 300", "30"]],
    create: budget("Your online cart limit is ₹500. Tap items to fill the cart as close to ₹500 as you can, without going over.", 500, [["Headphones", "🎧", 250], ["Phone cover", "📱", 120], ["Water bottle", "🧴", 180], ["Backpack", "🎒", 400], ["Notebook set", "📓", 150], ["Board game", "🎲", 200]]) },
  { id: 16, kind: "maths", title: "Combo Deals", emoji: "🍔", theme: "Money Maths",
    intro: "Combos, Buy 1 Get 1 Free, half-price seconds: let’s find out which deals really save money!",
    badge: { icon: "🍔", name: "Deal Hunter" }, skills: ["bogo", "combo", "second50", "saleprice"],
    warm: [["60 ÷ 2", "30"], ["25 × 6", "150"], ["120 + 80", "200"], ["300 − 150", "150"]],
    create: budget("You have ₹250 for a family meal. Tap items to fill the basket as close to ₹250 as you can, without going over.", 250, [["Pizza", "🍕", 200], ["Burgers", "🍔", 120], ["Fries", "🍟", 60], ["Cold drinks", "🥤", 40], ["Ice cream", "🍦", 50], ["Garlic bread", "🥖", 80]]) },
  { id: 17, kind: "maths", title: "Compare & Choose", emoji: "⚖️", theme: "Money Maths",
    intro: "Shop A says 20% off. Shop B says ₹90 off. Who is cheaper? Let’s do the maths and decide!",
    badge: { icon: "⚖️", name: "Offer Judge" }, skills: ["betteroffer", "discpct", "pct", "gst"],
    warm: [["25% of 80", "20"], ["10% of 450", "45"], ["300 − 90", "210"], ["50% of 120", "60"]],
    create: sale("Your jackets cost you ₹800 and the MRP is ₹1500. Choose a discount that attracts customers but still earns a profit.", "jacket", "🧥", 800, 1500, [10, 25, 40, 60]) },
  { id: 20, kind: "maths", title: "Wages & Time", emoji: "👷", theme: "Money Maths",
    intro: "Helpers make a business bigger. Let’s work out hours, wages and the weekly wage bill!",
    badge: { icon: "👷", name: "Wage Whiz" }, skills: ["wage", "hours", "payroll", "perday"],
    warm: [["6 × 8", "48"], ["9 + 8 + 3", "20"], ["300 ÷ 6", "50"], ["5 × 25", "125"]],
    create: price("You make bags with a helper. Each bag costs ₹40 (including the helper’s wage) and you made 30. Customers won’t pay more than ₹120. Pick the price that earns the most profit.", "bags", "👜", 40, 30, 0, 120, [60, 80, 120, 150]) },
  { id: 21, kind: "maths", title: "Spoilage & Stock", emoji: "🍅", theme: "Money Maths",
    intro: "Fresh food spoils! Let’s see how to plan, order and avoid wasting money.",
    badge: { icon: "🍅", name: "Waste Watcher" }, skills: ["spoil", "lostmoney", "boxes", "avg"],
    warm: [["120 ÷ 4", "30"], ["8 × 12", "96"], ["150 − 45", "105"], ["35 + 65", "100"]],
    create: budget("You run a fruit stall with ₹400 to buy stock. Tap items to fill the basket as close to ₹400 as you can, without going over.", 400, [["Mangoes", "🥭", 150], ["Bananas", "🍌", 60], ["Apples", "🍎", 120], ["Grapes", "🍇", 100], ["Oranges", "🍊", 80], ["Watermelon", "🍉", 50]]) },
  { id: 22, kind: "maths", title: "Rent & Bills", emoji: "💡", theme: "Money Maths",
    intro: "Shops pay rent, electricity and more. Let’s learn to split bills and plan costs by the week and the month.",
    badge: { icon: "💡", name: "Bill Buster" }, skills: ["elec", "splitbill", "weekly4", "sub"],
    warm: [["7 × 8", "56"], ["240 ÷ 4", "60"], ["150 + 175", "325"], ["500 − 285", "215"]],
    create: price("Your tea stall costs ₹5 a cup to run and you made 100 cups. Rent and power cost ₹300. Customers won’t pay more than ₹20. Pick the price that earns the most after bills.", "tea cups", "🍵", 5, 100, 300, 20, [8, 10, 20, 25]) },
  { id: 23, kind: "maths", title: "Break-even Plus", emoji: "🚦", theme: "Money Maths",
    intro: "Break-even tells you when you stop losing. Now let’s learn how many sales it takes to reach a real profit goal!",
    badge: { icon: "🚦", name: "Break-even Boss" }, skills: ["unitmargin", "targetprofit", "belowbe", "breakeven"],
    warm: [["400 ÷ 20", "20"], ["15 × 6", "90"], ["600 − 250", "350"], ["45 + 55", "100"]],
    create: price("You sell fruit juice. Each cup costs ₹8 and you made 150. Stall rent is ₹500. Customers won’t pay more than ₹30. Pick the price that earns the most profit after rent.", "juice cups", "🧃", 8, 150, 500, 30, [12, 20, 30, 40]) },
  { id: 27, kind: "maths", title: "Price It Right", emoji: "🏷️", theme: "Money Maths",
    intro: "Prices like ₹99 and bundle deals are made on purpose. Learn how real shops choose prices that sell AND earn a profit!",
    badge: { icon: "🏷️", name: "Pricing Pro" }, skills: ["bundle", "charm", "spmargin", "discprofit"],
    warm: [["20% of 150", "30"], ["200 − 1", "199"], ["3 × 99", "297"], ["50% of 90", "45"]],
    create: sale("Your art kits cost you ₹250 and the MRP is ₹600. Choose a sale that attracts customers but still earns a profit.", "art kit", "🎨", 250, 600, [10, 25, 40, 60]) },
  { id: 28, kind: "maths", title: "Forecast Week", emoji: "🔮", theme: "Money Maths",
    intro: "Great owners plan ahead. Let’s forecast sales for the next week, the next month and the festival rush!",
    badge: { icon: "🔮", name: "Forecaster" }, skills: ["forecast", "nextweek", "festival", "growth"],
    warm: [["7 × 300", "2100"], ["10% of 3000", "300"], ["2 × 1500", "3000"], ["4000 + 400", "4400"]],
    create: budget("Festival week! You have ₹500 to buy stock for the rush. Tap items to fill the basket as close to ₹500 as you can, without going over.", 500, [["Diyas", "🪔", 100], ["Sweets", "🍬", 200], ["Rangoli colours", "🎨", 80], ["Lights", "💡", 150], ["Gift bags", "🛍️", 120], ["Candles", "🕯️", 60]]) },
  { id: 29, kind: "maths", title: "Your Business Pitch", emoji: "🎤", theme: "Money Maths",
    intro: "Time to pitch your own business! Work out your start-up cost, how fast it pays back and what an investor would get.",
    badge: { icon: "🎤", name: "Pitch Perfect" }, skills: ["startup", "payback", "investor", "share"],
    warm: [["6000 ÷ 200", "30"], ["25% of 800", "200"], ["3500 + 1500", "5000"], ["9 × 40", "360"]],
    create: price("Your juice bar costs ₹10 a cup and you made 100 cups. Rent is ₹400. Customers won’t pay more than ₹40. Pick the price that earns the most profit after rent.", "juice cups", "🥤", 10, 100, 400, 40, [15, 25, 40, 55]) }
];

const BOSS = [
  [6, "Shop Basics", "🛒", "Time to prove your shopkeeper skills! Questions from the whole chapter are coming. Ready?", "Shop Basics Champion"],
  [12, "Buy & Sell", "💰", "Profit, loss, stock and prices all at once. Show you can run the books!", "Buy & Sell Champion"],
  [18, "Deals & Bills", "🏷️", "Discounts, GST, online shopping and combos. Can you spot every great deal?", "Deals & Bills Champion"],
  [24, "Running Costs", "🏠", "Rent, wages, waste and break-even. Show you can keep a business running!", "Running Costs Champion"],
  [30, "Her Business", "🏢", "The final boss! Pricing, forecasting and your pitch. Show you can run a real business!", "Business Boss Champion"]
].map(([id, t, e, i, b]) => ({ id, boss: true, chapter: id / 6, kind: "boss", title: "Boss Quest: " + t, emoji: e, theme: "Boss Quest", intro: i, badge: { icon: "👑", name: b }, skills: [] }));

module.exports = { SKILLS, quests: quests.concat(BOSS) };
