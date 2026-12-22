"use strict";
/*
  Money Maths: lessons 31 to 60 (chapters 6 to 10). Generators live in public/maths2.js (same ids).
  "lvl0: 2" on every skill here means that the numbers start at level 2, so months 4 to 6 step up a little.
  The "days" shop challenge is a short story with a money choice on each day. Every option's effect can be worked out from the story.
  Investing is taught with made-up companies only. No real prices, no live data, no tips.
*/
const S = (name, emoji, mean, title, text, ex) => ({ name, emoji, mean, title, text, ex, lvl0: 2 });
const SKILLS = {
  // Lesson 31: Half and Quarter Orders
  fracprice:   S("Price of a portion", "🍕", "finding a fraction of a price", "Half and quarter prices", "To find a fraction of a price, divide by the bottom number. Then multiply by the top number.", "¾ of ₹200: 200 ÷ 4 = 50, then 3 × 50 = ₹150"),
  fracbill:    S("Your part of a bill", "🧾", "paying a fraction of a bill", "Paying your part", "The bottom number says how many equal parts to make. The top number says how many of them are yours.", "⅖ of a ₹500 bill: 500 ÷ 5 = 100, then 2 × 100 = ₹200"),
  fracsold:    S("How much sold?", "🥟", "finding a fraction of a batch", "Fraction of a batch", "The word “of” tells you to multiply. Divide the batch into equal parts, then count the parts you sold.", "⅔ of 60 samosas: 60 ÷ 3 = 20, then 2 × 20 = 40"),
  fracleft:    S("What is left?", "🥡", "stock minus the fraction sold", "What is left?", "Find how many you sold, then subtract. Or think: if ⅖ is sold, ⅗ is left.", "60 idlis, ⅖ sold → 24 sold → 36 left"),
  // Lesson 32: Scaling the Recipe
  scalerecipe: S("Scaling a recipe", "🍲", "making a recipe bigger by the same number of times", "Scaling up", "If you make 3 times as many plates, you need 3 times as much of everything.", "4 plates need 200 g → 12 plates need 3 × 200 = 600 g"),
  batchcost:   S("Cost of batches", "🥣", "one batch’s cost times the number of batches", "Cost of a batch", "Add up what one batch costs. Then multiply by how many batches you make.", "₹60 + ₹40 + ₹20 = ₹120 a batch → 3 batches = ₹360"),
  ratiomix:    S("Mixing in a ratio", "🍋", "keeping two amounts in the same balance", "Ratio", "A ratio compares two amounts. 1 : 4 means 4 parts of the second for every 1 part of the first.", "Lemon to water 1 : 4 → 3 cups of lemon need 12 cups of water"),
  platecost:   S("Cost of one plate", "🍛", "total ingredients divided by plates", "What does one plate cost?", "Add up the ingredients, then divide by how many plates they make. Now you know the lowest price you could charge.", "(₹80 + ₹120) ÷ 10 plates = ₹20 a plate"),
  // Lesson 33: Packing Laddoos
  eqrows:      S("Equal rows", "🟠", "sharing a number into equal rows", "Factors", "A factor divides a number with nothing left over. Factors tell you how you can line things up.", "24 laddoos in 4 rows = 6 in each row, so 4 and 6 are factors of 24"),
  boxsize:     S("How many boxes?", "🎁", "dividing an order into full boxes", "Filling boxes", "Number of boxes = laddoos in the order ÷ laddoos in one box.", "60 laddoos in boxes of 12 = 5 boxes"),
  leftover:    S("Left over", "🍬", "what does not fill a whole box", "Remainders", "Fill as many whole boxes as you can. The ones that don’t fill a box are the remainder.", "50 ÷ 8 = 6 boxes, with 2 left over"),
  fitboth:     S("One box for both", "📦", "the biggest number that divides two orders", "Biggest common factor", "List the factors of both numbers. The biggest one that is in both lists fits both orders.", "24 and 36 can both be packed in 12s"),
  // Lesson 34: Fair Shares
  ratioshare:  S("Sharing in a ratio", "🤝", "splitting money by the work each person did", "Sharing by ratio", "Add the parts of the ratio. Divide the money by that. Then multiply by each person’s parts.", "₹500 shared 2 : 3 → 5 parts of ₹100 → ₹200 and ₹300"),
  unequal:     S("One gets more", "⚖️", "sharing when one person gets extra", "One gets more", "Take the extra off first. Halve what is left. That is the smaller share.", "Share ₹500, one gets ₹100 more → (500 − 100) ÷ 2 = ₹200 and ₹300"),
  fracsave:    S("Saving a fraction", "🐷", "putting away the same fraction every week", "Save a fraction", "Many good shopkeepers save the same fraction every week, before they spend anything.", "¼ of ₹400 = ₹100 a week → ₹300 in 3 weeks"),
  biggerfrac:  S("Which fraction is bigger?", "🔍", "comparing two fractions of the same amount", "Compare fractions", "Work out both fractions of the same number. Then the bigger one is easy to see.", "Of 40: ⅗ = 24 and ½ = 20, so ⅗ is bigger"),
  // Lesson 35: Fraction Deals
  fracdisc:    S("Fraction off", "✂️", "taking a fraction off a price", "Fraction discounts", "Find the fraction of the price, then subtract it from the price.", "⅓ off ₹600: 600 ÷ 3 = 200, so you pay ₹400"),
  addfrac:     S("Adding half kilos", "🥜", "adding fractions of a kilo", "Adding fractions of a kilo", "½ kg is 500 g and ¼ kg is 250 g. Turn both into grams and add.", "½ kg + ¾ kg = 500 g + 750 g = 1250 g"),
  fracpct:     S("Fraction to percent", "🔁", "writing a fraction out of 100", "Fractions as percents", "Percent means “out of 100”. Divide 100 by the bottom number, then multiply by the top.", "⅗: 100 ÷ 5 = 20, and 3 × 20 = 60%"),
  fracoffer:   S("Which offer is lower?", "🏷️", "comparing a fraction off with money off", "Compare two offers", "Work out both final prices. Never judge an offer by how big the sign is.", "₹800: ¼ off = ₹600, ₹150 off = ₹650 → ¼ off is better"),
  // Lesson 37: By the Kilo
  perkg:       S("Price of one kilo", "🥔", "dividing the price by the kilos", "Price per kilo", "Divide the total price by the number of kilos. Then you can compare any two shops.", "5 kg for ₹200 → ₹40 a kilo"),
  gtokg:       S("Kilos to grams", "⚖️", "changing kilograms into grams", "Kilos and grams", "1 kilogram is 1000 grams. Multiply the kilos by 1000.", "2.5 kg = 2.5 × 1000 = 2500 g"),
  cost250:     S("Price by weight", "🧀", "charging for part of a kilo", "Charging by weight", "500 g is half a kilo and 250 g is a quarter. Take the same part of the price.", "Paneer ₹400 a kilo → 250 g costs ₹100"),
  betterkg:    S("Better buy by weight", "🏆", "comparing packs by the price of a kilo", "Which pack is the better buy?", "Work out what 1 kg would cost in each pack. The lower one is the better buy.", "250 g for ₹50 is ₹200 a kilo. 1 kg for ₹180 is the better buy"),
  // Lesson 38: Litres of Juice
  mltol:       S("Litres to millilitres", "🧃", "changing litres into millilitres", "Litres and millilitres", "1 litre is 1000 millilitres. Multiply the litres by 1000.", "1.5 litres = 1500 ml"),
  glasscost:   S("Cost of one glass", "🥤", "the cost of part of a litre", "What does a glass cost you?", "Find what part of a litre the glass holds. Then take that part of the cost.", "₹80 a litre → a 250 ml glass costs ₹20"),
  glasses:     S("How many glasses?", "🫗", "dividing litres into glasses", "Filling glasses", "Change the litres to millilitres, then divide by what one glass holds.", "2 litres = 2000 ml → 2000 ÷ 200 = 10 glasses"),
  orderjuice:  S("Juice for an order", "🎉", "litres needed for many glasses", "Making enough juice", "Multiply the glasses by the ml in each. Then divide by 1000 to get litres.", "20 glasses × 250 ml = 5000 ml = 5 litres"),
  // Lesson 39: Cloth and Ribbon
  mtocm:       S("Metres to centimetres", "📏", "changing metres into centimetres", "Metres and centimetres", "1 metre is 100 centimetres. Multiply the metres by 100.", "2.4 m = 240 cm"),
  clothcost:   S("Cost of cloth", "🧵", "price of a metre times the metres", "Buying cloth", "Multiply the price of one metre by the metres you need. For half a metre, take half the price.", "2.5 m at ₹200 a metre = ₹500"),
  pieces:      S("Cutting pieces", "🎀", "dividing a length into equal pieces", "Cutting equal pieces", "Change the metres to centimetres, then divide by the length of one piece.", "3 m = 300 cm → 300 ÷ 50 = 6 pieces"),
  ropeleft:    S("Cloth left over", "✂️", "the length left after cutting", "What is left on the roll?", "Find how much you cut in all, then subtract it from the whole length.", "5 m − 6 × 70 cm = 500 − 420 = 80 cm"),
  // Lesson 40: Set Up the Stall
  perim:       S("All the way round", "🎏", "the distance around an edge", "Perimeter", "Perimeter is the distance all the way round. Add the length and the width, then double it.", "5 m by 3 m: 5 + 3 = 8, and 2 × 8 = 16 m"),
  area:        S("Covering a floor", "🟩", "how much surface there is to cover", "Area", "Area is the surface inside. Multiply the length by the width. We count it in square metres.", "5 m by 3 m = 15 square metres"),
  tilecost:    S("Cost of a floor", "🧱", "area times the price of a square metre", "Cost to cover a floor", "Find the area first. Then multiply by the price for one square metre.", "15 sq m × ₹100 = ₹1500"),
  tablesfit:   S("How many tables fit?", "🪑", "how many equal spaces fit on a floor", "Fitting tables in", "See how many fit along the length and how many across the width. Then multiply.", "6 m by 4 m, 2 m tables: 3 along × 2 across = 6"),
  // Lesson 41: Decimals at the Counter
  addweights:  S("Adding on the scale", "🍅", "adding decimal weights", "Adding decimals", "Line up the decimal points and add. Or change both to grams first.", "1.5 kg + 0.75 kg = 1500 + 750 = 2250 g"),
  price15:     S("Price × a decimal", "🍇", "multiplying a price by a weight like 1.5", "One and a half kilos", "1.5 kg is one whole kilo and half a kilo more. Price both parts and add.", "₹120 a kilo × 1.5 = 120 + 60 = ₹180"),
  roundrs:     S("Round to a rupee", "🪙", "rounding paise to the nearest rupee", "Nearest rupee", "100 paise make a rupee. 50 paise or more? Round up. Less than 50? Round down.", "₹47.60 → ₹48, ₹47.30 → ₹47"),
  cmpdec:      S("Which is heavier?", "🔬", "comparing decimal weights", "Comparing decimals", "Longer does not mean bigger! Look at the tenths first, or change both to grams.", "0.5 kg is 500 g and 0.35 kg is 350 g, so 0.5 kg is heavier"),
  // Lesson 43: Tally the Sales
  tally:       S("Tally marks", "🖊️", "counting in bundles of five", "Tally marks", "Draw one mark for each sale. The fifth mark crosses the other four, so you can count in fives.", "4 bundles and 2 more = 20 + 2 = 22"),
  freq:        S("Compare two rows", "📋", "how many more in one row of a table", "Reading a table", "Find the two rows you need. Read across to the numbers, then subtract.", "Teas 45, juices 30 → 15 more teas"),
  popular:     S("Best seller", "🌟", "finding the biggest and its money", "Your best seller", "The biggest number in the table is your best seller. Multiply by the price to see what it earned.", "Biggest: 40 rolls × ₹20 = ₹800"),
  tabletotal:  S("Total of a table", "🧮", "price times number for each row, then add", "Total of a sales table", "Multiply across each row. Then add the row totals.", "5 × ₹10 + 4 × ₹20 = 50 + 80 = ₹130"),
  // Lesson 44: Bar Chart Week
  readbar:     S("Reading bars", "📊", "reading a bar with the scale", "Reading a bar chart", "Follow the top of the bar across to the scale at the side. That number is its value.", "Mon 30 and Tue 50 → 80 together"),
  compbar:     S("Tallest and shortest", "📶", "the gap between two bars", "Comparing bars", "Read the tallest bar and the shortest bar. Subtract to find the gap.", "Tallest 70, shortest 20 → gap 50"),
  drawbar:     S("Drawing a bar", "✏️", "how tall to draw a bar", "Drawing a bar", "Squares tall = the number sold ÷ what one square stands for.", "80 sold, 10 a square → 8 squares tall"),
  chartscale:  S("Choosing a scale", "📐", "what one square should stand for", "Choosing a scale", "Divide your biggest number by the squares you have. Then your best day just fits.", "Best day 200, 10 squares → 20 for each square"),
  // Lesson 45: Middle and Average
  median:      S("Middle value", "🎯", "the number in the middle when they are in order", "Median", "Put the numbers in order, from small to big. The one in the middle is the median.", "20, 50, 30 → in order 20, 30, 50 → median 30"),
  range:       S("Range", "↔️", "the biggest minus the smallest", "Range", "Range = biggest − smallest. A big range means that your days are very different.", "Biggest 60, smallest 25 → range 35"),
  bestday:     S("Best day against average", "🏅", "how far the best day beats the average", "Better than average?", "Find the average first. Then see how far above it your best day is.", "Average 30, best day 45 → 15 above average"),
  // Lesson 46: Item by Day
  twoway:      S("Row and column", "🔀", "finding a number where a row meets a column", "Two-way tables", "Go along the row and down the column. Your number is where they meet.", "Rolls on Tue 40, on Wed 25 → 15 more on Tue"),
  rowtotal:    S("Total of a row", "➡️", "adding across for one item", "Row totals", "Add across a row to see how one item did all week.", "Teas: 20 + 30 + 25 = 75"),
  coltotal:    S("Total of a day", "⬇️", "adding down for one day", "Column totals", "Add down a column to see how one day went.", "Monday: 20 + 15 + 10 = 45"),
  missingno:   S("Missing number", "🕵️", "using the total to find a gap", "The missing number", "Subtract the numbers that you know from the total. What is left is the missing one.", "Total 100, know 40 and 35 → 100 − 75 = 25"),
  // Lesson 47: What Should I Stock?
  trend:       S("Spot the trend", "📈", "seeing how numbers go up or down", "Trends", "A trend is the way your numbers are moving. Find the step from each week to the next.", "100, 120, 140 → up 20 each week → next 160"),
  cmpmonth:    S("Compare two months", "🗓️", "how much sales changed", "Month against month", "Subtract the smaller month from the bigger one. Say if it went up or down.", "June ₹5000, July ₹5600 → up ₹600"),
  sharepct:    S("Share of sales", "🥧", "one item as a percent of all sales", "Share of sales", "Divide the item’s sales by all the sales, then multiply by 100.", "30 out of 60 → 50% of your sales"),
  wrongentry:  S("Find the wrong entry", "🚨", "checking a record against the cash", "Check your record", "Good shopkeepers check every day. Add up the diary and compare it with the cash box.", "Diary ₹500, cash ₹470 → ₹30 too much was written"),
  // Lesson 49: Train Timetable
  clock24:     S("24-hour clock", "🕒", "reading railway time", "The 24-hour clock", "Trains use 24 hours. After 12 noon, add 12 to the hour. So 3 PM is 15:00.", "7:00 PM → 7 + 12 = 19:00"),
  jtime:       S("Journey time", "🚆", "time between leaving and arriving", "How long is the journey?", "Count up to the next full hour, then the full hours, then the minutes that are left.", "9:40 to 11:10 → 20 + 60 + 10 = 90 minutes"),
  waittime:    S("Waiting time", "⏳", "time until your train leaves", "How long do you wait?", "Count up from now to the time your train leaves.", "10:35 to 11:15 → 25 + 15 = 40 minutes"),
  arrtime:     S("When will I arrive?", "🏁", "start time plus travel time", "Arrival time", "Split the travel time into hours and minutes. Add the hours first, then the minutes.", "9:20 + 100 minutes → 10:20 + 40 minutes → 11:00"),
  // Lesson 50: Distance and Speed
  distance:    S("Distance", "🛣️", "speed times time", "Distance", "Speed tells you how far you go in one hour. Multiply it by the number of hours.", "50 km an hour × 3 hours = 150 km"),
  triptime:    S("Time for a trip", "🚚", "distance divided by speed", "Time for a trip", "Divide the distance by how far you go in one hour.", "240 km ÷ 60 km an hour = 4 hours"),
  mapscale:    S("Map scale", "🗺️", "turning map centimetres into kilometres", "Map scale", "A map scale says how many real kilometres each centimetre stands for. Multiply.", "4 cm at 1 cm = 50 km → 200 km"),
  faster:      S("Which is faster?", "🏎️", "comparing kilometres in one hour", "Comparing speeds", "Work out how far each one goes in ONE hour. Then you can compare them fairly.", "120 km in 2 h = 60. 150 km in 3 h = 50. The first is faster"),
  // Lesson 51: Fuel and Fares
  fuelcost:    S("Fuel cost", "⛽", "litres needed times the price of a litre", "What does the fuel cost?", "Divide the distance by the km you get from a litre. Then multiply by the price of a litre.", "100 km ÷ 20 = 5 litres → 5 × ₹100 = ₹500"),
  groupfare:   S("Tickets for a group", "🎫", "adding grown-up and child fares", "Group tickets", "Work out the grown-ups and the children apart. Then add.", "2 × ₹100 + 3 × ₹50 = 200 + 150 = ₹350"),
  autobus:     S("Auto or bus?", "🛺", "comparing one price for all with a price each", "Auto or bus?", "An auto has one price for everyone. A bus ticket is for each person. Find both totals.", "Auto ₹120, bus 3 × ₹20 = ₹60 → the bus saves ₹60"),
  returntrip:  S("There and back", "🔄", "doubling a one-way fare", "Return trips", "Going and coming back is two journeys. Double the fare, then multiply by the people.", "₹80 one way × 2 × 3 people = ₹480"),
  // Lesson 52: Travel Budget
  hotel:       S("Hotel bill", "🏨", "rooms times nights times price", "The hotel bill", "Multiply the price of a night by the nights, and then by the rooms.", "₹800 × 3 nights × 2 rooms = ₹4800"),
  foodday:     S("Food budget", "🍱", "food for people and days", "Food for the trip", "Find the food cost for everyone for one day. Then multiply by the days.", "3 people × ₹200 = ₹600 a day → 2 days = ₹1200"),
  tripcost:    S("Whole trip cost", "🧳", "adding hotel, food and travel", "The whole trip", "List every cost: the bed, the food and the travel. Then add them all.", "₹1500 + ₹600 + ₹900 = ₹3000"),
  tripleft:    S("Budget left", "👛", "budget minus what is already spent", "What is left to spend?", "Add up what you must pay. Subtract that from your budget.", "₹5000 − ₹3000 − ₹1200 = ₹800"),
  // Lesson 53: Calendar Planner
  daysbetween: S("Days between dates", "📅", "counting days across two months", "Days between two dates", "Count to the end of this month first. Then add the days in the next month.", "20 May to 8 June → 11 + 8 = 19 days"),
  weeksdays:   S("Weeks and days", "🗓️", "changing weeks into days", "Weeks into days", "A week has 7 days. Multiply the weeks by 7, then add the extra days.", "3 weeks and 2 days = 21 + 2 = 23 days"),
  earlybird:   S("Early bird price", "🐦", "saving by booking early", "Early bird tickets", "Planning ahead saves money. Take the discount off one ticket, then multiply.", "₹500, 10% off = ₹450 → 2 tickets = ₹900"),
  workdays:    S("Open days", "🚪", "days in a month minus days closed", "How many days are you open?", "Start with all the days in the month. Take away each day that you are closed.", "30 − 4 Sundays − 1 holiday = 25 days"),
  // Lesson 55: Piggy Bank to Bank
  deposit:     S("Money in and out", "🏦", "adding deposits and taking off withdrawals", "Deposits and withdrawals", "Putting money in is a deposit, so you add. Taking money out is a withdrawal, so you subtract.", "₹1000 + ₹500 − ₹200 = ₹1300"),
  passbook:    S("Reading a passbook", "📘", "following a bank balance line by line", "Your passbook", "The balance is what you have now. Each line starts from the balance above it.", "Balance ₹800, in ₹300 → new balance ₹1100"),
  needswants:  S("Needs and wants", "🛍️", "telling what you must have from what is nice", "Needs and wants", "A need is something you can’t do without. A want is nice to have. Pay for needs first.", "Lunch and school shoes are needs. A comic is a want"),
  monthsgoal:  S("Months to a goal", "🚲", "what is left to save divided by monthly saving", "How many months?", "Take off what you already have. Then divide by what you save each month.", "Goal ₹2000, have ₹500, save ₹300 → 1500 ÷ 300 = 5 months"),
  // Lesson 56: Interest Grows
  si1:         S("Interest for a year", "💹", "a percent the bank pays you", "What is interest?", "When you keep money in a bank, the bank uses it and pays you a little extra. That extra is interest.", "5% of ₹2000 = ₹100 in a year"),
  sin:         S("Simple interest", "📆", "the same interest every year", "Interest for more years", "With simple interest, you earn the same amount every year. Find one year, then multiply.", "₹100 a year × 3 years = ₹300"),
  totalamt:    S("Money after interest", "💰", "savings plus all the interest", "How much in all?", "Total = the money you put in + all the interest it earned.", "₹2000 + ₹300 = ₹2300"),
  cmprates:    S("Which bank pays more?", "🏛️", "comparing two interest rates", "Compare two banks", "Work out the interest from each bank on the same money, for the same time. Then subtract.", "₹5000: 6% = ₹300, 4% = ₹200 → ₹100 more"),
  // Lesson 57: Money That Grows on Its Own
  compound:    S("Compound interest", "🌱", "earning interest on your interest", "Compound interest", "Leave your interest in, and next year you earn interest on that too. It starts slowly and then speeds up.", "₹1000 at 10% → ₹1100 → ₹1210"),
  simvscomp:   S("Simple or compound?", "🌳", "the extra that compounding gives", "Simple against compound", "Simple interest adds the same each year. Compound interest adds a bit more every year.", "₹1000 at 10% for 2 years: ₹1200 or ₹1210 → ₹10 extra"),
  rule72:      S("Rule of 72", "⏩", "a quick way to guess when money doubles", "The rule of 72", "Divide 72 by the growth rate. The answer is about how many years your money takes to double.", "At 8% a year: 72 ÷ 8 = about 9 years"),
  startearly:  S("Start early", "⏰", "why more years beat more money", "Time is the secret", "Every extra doubling makes a huge difference. That is why it is smart to start young.", "₹1000 doubled twice = ₹4000. Doubled once = ₹2000"),
  // Lesson 58: First Steps in Investing
  oneshare:    S("Price of a share", "🍰", "a company’s value divided by its shares", "What is a share?", "A big company can be split into many equal pieces called shares. If you own a share, you own a tiny piece of it.", "Worth ₹10,000 in 100 shares → ₹100 a share"),
  sharecut:    S("Your part of the profit", "🎂", "profit for each share times your shares", "Owners get a part", "When a company does well, it can give some profit to its owners. Each share gets the same amount.", "₹1000 for 100 shares = ₹10 each → 5 shares get ₹50"),
  riskreward:  S("Risk and reward", "🎢", "bigger chances to win are bigger chances to lose", "Risk and reward", "A steady choice grows slowly. A risky one can go up a lot OR fall a lot. Nobody can be sure which.", "₹1000: steady +5% = ₹1050, risky −20% = ₹800"),
  spreadout:   S("Spread it out", "🧺", "not putting all your money in one place", "Don’t put all your eggs in one basket", "Spread your money over many companies. Then one bad year for one of them hurts much less.", "4 × ₹500, one falls 50% → you lose ₹250, not ₹1000"),
  // Lesson 59: Borrow and Pay Back
  owemoney:    S("Below zero", "🥶", "a balance that shows what you owe", "Numbers below zero", "If you spend more than you have, your balance goes below zero. −₹200 means that you owe ₹200.", "−₹200 + ₹500 = ₹300"),
  instalment:  S("Instalments", "🗂️", "paying for something bit by bit", "Paying bit by bit", "Take off what you pay now. Divide the rest by the number of months.", "(₹5000 − ₹1000) ÷ 4 = ₹1000 a month"),
  loantotal:   S("Cost of a loan", "🏷️", "what you pay back with interest", "A loan is not free", "When you borrow, YOU pay the interest. You give back the loan and the interest too.", "₹2000 at 10% for a year → pay back ₹2200"),
  cheaploan:   S("Cheaper loan", "🔎", "comparing the total you pay back", "Which loan is cheaper?", "A small monthly payment can hide a big total. Always compare what you pay back in all.", "₹500 × 12 = ₹6000 is more than ₹5700 in one go")
};

const items = a => a.map(([n, e, p]) => ({ n, e, p }));
const budget = (prompt, target, a) => ({ type: "budget", prompt, target, items: items(a) });
const price = (prompt, item, e, cost, qty, fixed, market, options) => ({ type: "price", prompt, item, e, cost, qty, fixed, market, options });
const sale = (prompt, item, e, cost, mrp, options) => ({ type: "sale", prompt, item, e, cost, mrp, options });
// days("story", money at the start, [[what happens, [choice, change in money, what you learn], [...]], ...])
const days = (prompt, start, d) => ({ type: "days", prompt, start, days: d.map(([t, ...o]) => ({ t, opts: o.map(([n, c, why]) => ({ n, d: c, t: why })) })) });
const L = (id, title, emoji, intro, badge, skills, warm, create) => ({ id, kind: "maths", title, emoji, theme: "Money Maths", intro, badge: { icon: badge[0], name: badge[1] }, skills: skills.split(" "), warm, create });

const quests = [
  /* ===== Chapter 6: Kitchen Stall ===== */
  L(31, "Half and Quarter Orders", "🍕", "Welcome to your kitchen stall! Some customers only want half a plate. Let’s price every portion.", ["🍕", "Portion Pro"],
    "fracprice fracbill fracsold fracleft", [["half of 90", "45"], ["quarter of 80", "20"], ["72 ÷ 3", "24"], ["150 ÷ 5", "30"]],
    price("You sell half plates of noodles. Each one costs you ₹25 to make and you made 40. Customers won’t pay more than ₹60. Pick the price that earns the most profit.", "half plates", "🍜", 25, 40, 0, 60, [35, 50, 60, 75])),
  L(32, "Scaling the Recipe", "🍲", "A big party order has come in! Let’s make your recipe bigger without spoiling the taste.", ["🍲", "Recipe Scaler"],
    "scalerecipe batchcost ratiomix platecost", [["3 × 250", "750"], ["480 ÷ 8", "60"], ["45 + 35 + 20", "100"], ["6 × 75", "450"]],
    budget("Your recipe costs must stay within ₹600. Tap items to fill the basket as close to ₹600 as you can, without going over.", 600, [["Paneer", "🧀", 180], ["Rice", "🍚", 120], ["Vegetables", "🥕", 90], ["Oil", "🫗", 150], ["Spices", "🌶️", 60], ["Curd", "🥣", 45]])),
  L(33, "Packing Laddoos", "🟠", "Diwali orders are pouring in! Let’s pack every laddoo so that no box is half empty.", ["🎁", "Perfect Packer"],
    "eqrows boxsize leftover fitboth", [["9 × 8", "72"], ["84 ÷ 12", "7"], ["7 × 6", "42"], ["96 ÷ 8", "12"]],
    days("Three laddoo orders, three ways to pack them. Work out each cost before you choose.", 500, [
      ["48 laddoos to pack. A box of 6 costs ₹5. A box of 8 costs ₹6.", ["Boxes of 6", -40, "48 ÷ 6 = 8 boxes, and 8 × ₹5 = ₹40."], ["Boxes of 8", -36, "48 ÷ 8 = 6 boxes, and 6 × ₹6 = ₹36."]],
      ["60 laddoos to pack. A tray of 12 costs ₹9. A tray of 20 costs ₹18.", ["Trays of 12", -45, "60 ÷ 12 = 5 trays, and 5 × ₹9 = ₹45."], ["Trays of 20", -54, "60 ÷ 20 = 3 trays, and 3 × ₹18 = ₹54."]],
      ["You have 50 laddoos to sell. A full box of 8 sells for ₹100. A full box of 10 sells for ₹120. You eat what is left over!", ["Sell boxes of 8", 600, "6 full boxes with 2 left over, and 6 × ₹100 = ₹600."], ["Sell boxes of 10", 600, "5 full boxes with none left over, and 5 × ₹120 = ₹600. The same money!"]]])),
  L(34, "Fair Shares", "🤝", "You have partners now. Let’s share the profit in a way that everyone thinks is fair.", ["🤝", "Fair Partner"],
    "ratioshare unequal fracsave biggerfrac", [["2 + 3", "5"], ["700 ÷ 7", "100"], ["half of 340", "170"], ["4 × 120", "480"]],
    price("You and a friend make friendship bands. Each costs ₹12 and you made 60. Your table costs ₹200. Customers won’t pay more than ₹30. Pick the price that earns the most to share.", "friendship bands", "🧶", 12, 60, 200, 30, [18, 24, 30, 40])),
  L(35, "Fraction Deals", "✂️", "Some shops say “⅓ off” and others say “30% off”. Let’s see through every sign!", ["✂️", "Deal Cutter"],
    "fracdisc addfrac fracpct fracoffer", [["⅓ of 90", "30"], ["100 ÷ 4", "25"], ["600 − 150", "450"], ["¾ of 100", "75"]],
    sale("Your lunch boxes cost you ₹220 and the MRP is ₹400. Choose the biggest discount that still earns a profit.", "lunch box", "🍱", 220, 400, [10, 25, 40, 50])),
  /* ===== Chapter 7: Weigh and Measure ===== */
  L(37, "By the Kilo", "⚖️", "Time to use the weighing scale! Let’s buy by the kilo and sell by the gram.", ["⚖️", "Scale Master"],
    "perkg gtokg cost250 betterkg", [["1000 ÷ 4", "250"], ["240 ÷ 6", "40"], ["half of 360", "180"], ["3 × 1000", "3000"]],
    budget("You have ₹800 at the wholesale market. Tap sacks to fill your cart as close to ₹800 as you can, without going over.", 800, [["Potatoes 5 kg", "🥔", 150], ["Onions 5 kg", "🧅", 200], ["Rice 5 kg", "🍚", 325], ["Dal 2 kg", "🫘", 275], ["Tomatoes 3 kg", "🍅", 125], ["Garlic 1 kg", "🧄", 175]])),
  L(38, "Litres of Juice", "🧃", "Your juice counter is open. Let’s pour the right amount, and know what each glass costs you!", ["🧃", "Juice Maker"],
    "mltol glasscost glasses orderjuice", [["1000 ÷ 5", "200"], ["4 × 250", "1000"], ["2000 ÷ 250", "8"], ["15 × 20", "300"]],
    price("You made 5 litres of juice, which fills 25 glasses. Each glass costs you ₹12. The counter costs ₹100. Customers won’t pay more than ₹35. Pick the price that earns the most profit.", "glasses of juice", "🥭", 12, 25, 100, 35, [18, 25, 35, 45])),
  L(39, "Cloth and Ribbon", "🎀", "Next stop, the cloth market! Let’s measure twice and cut once.", ["🎀", "Ribbon Ruler"],
    "mtocm clothcost pieces ropeleft", [["300 ÷ 50", "6"], ["2 × 150", "300"], ["500 − 420", "80"], ["8 × 25", "200"]],
    days("You run a gift-wrapping counter. Work out each choice before you pick it.", 1000, [
      ["You need 6 m of ribbon. Loose ribbon is ₹15 a metre. A 10 m roll is ₹100.", ["Buy 6 m loose", -90, "6 × ₹15 = ₹90."], ["Buy the 10 m roll", -100, "₹100, and you only needed 6 m of it."]],
      ["You have 4 m of cloth. Cut 50 cm squares that sell at ₹20, or 80 cm squares that sell at ₹35?", ["Cut 50 cm pieces", 160, "400 ÷ 50 = 8 pieces, and 8 × ₹20 = ₹160."], ["Cut 80 cm pieces", 175, "400 ÷ 80 = 5 pieces, and 5 × ₹35 = ₹175."]],
      ["A box needs 1.5 m of ribbon. An order is for 8 boxes. Ribbon is ₹15 a metre, or you can buy 8 ready-cut packs at ₹25 each.", ["Buy by the metre", -180, "8 × 1.5 = 12 m, and 12 × ₹15 = ₹180."], ["Buy ready-cut packs", -200, "8 × ₹25 = ₹200."]]])),
  L(40, "Set Up the Stall", "🎪", "You have an empty floor and big plans! Let’s work out the lights, the mat and the tables.", ["🎪", "Stall Designer"],
    "perim area tilecost tablesfit", [["7 × 6", "42"], ["2 × 13", "26"], ["35 × 10", "350"], ["8 ÷ 2", "4"]],
    budget("You have ₹3,000 to set up the stall. Tap items to get as close to ₹3,000 as you can, without going over.", 3000, [["Floor mat", "🟩", 900], ["Fairy lights", "💡", 350], ["Table", "🪑", 750], ["Banner", "🎏", 400], ["Shelf", "🗄️", 1200], ["Chair", "💺", 250]])),
  L(41, "Decimals at the Counter", "🔢", "Your new digital scale shows numbers like 1.75. Let’s make decimals your friends!", ["🔢", "Decimal Dealer"],
    "addweights price15 roundrs cmpdec", [["0.5 + 0.5", "1"], ["half of 180", "90"], ["1.5 + 1.5", "3"], ["10 × 2.5", "25"]],
    price("You sell trail mix in 0.25 kg packets. Each packet costs you ₹35 and you made 50. Customers won’t pay more than ₹75. Pick the price that earns the most profit.", "packets", "🥜", 35, 50, 0, 75, [45, 60, 75, 90])),
  /* ===== Chapter 8: Shop Records ===== */
  L(43, "Tally the Sales", "🖊️", "Smart shops write everything down. Let’s turn a busy day into a neat record!", ["🖊️", "Tally Champ"],
    "tally freq popular tabletotal", [["6 × 5", "30"], ["45 − 28", "17"], ["12 × 20", "240"], ["150 + 80", "230"]],
    days("Your records tell you what happened last week. Use them to choose!", 1000, [
      ["Last week you sold 40 teas a day at ₹5 profit each, and 25 juices a day at ₹10 profit each. You can only sell one of them today.", ["Sell tea", 200, "40 × ₹5 = ₹200."], ["Sell juice", 250, "25 × ₹10 = ₹250. Fewer cups, but more profit!"]],
      ["Your tally says you sell 20 kachoris every Tuesday. Each costs ₹8 to make and sells at ₹20. It is Tuesday.", ["Make 20", 240, "20 × ₹20 − 20 × ₹8 = ₹240."], ["Make 40 to be safe", 80, "You sell 20 for ₹400, but making 40 cost ₹320."]],
      ["Rolls sold 30 yesterday at ₹12 profit. Cakes sold 18 at ₹25 profit. Which one gets the front of the shelf today?", ["Rolls", 360, "30 × ₹12 = ₹360."], ["Cakes", 450, "18 × ₹25 = ₹450."]]])),
  L(44, "Bar Chart Week", "📊", "A picture can tell a whole week’s story. Let’s read it, and draw our own!", ["📊", "Chart Reader"],
    "readbar compbar drawbar chartscale", [["200 ÷ 20", "10"], ["70 − 25", "45"], ["8 × 15", "120"], ["350 ÷ 50", "7"]],
    price("Your chart says you sell 60 cups on a normal day. Each cup costs you ₹9 and the stall costs ₹150 a day. Customers won’t pay more than ₹25. Pick the price that earns the most profit.", "cups", "☕", 9, 60, 150, 25, [12, 18, 25, 30])),
  L(45, "Middle and Average", "🎯", "Some days are great and some are slow. Let’s find out what a normal day really looks like.", ["🎯", "Average Ace"],
    "avg median range bestday", [["200 ÷ 4", "50"], ["95 − 30", "65"], ["40 + 60 + 50", "150"], ["210 ÷ 7", "30"]],
    budget("On an average day you sell ₹900 of snacks. Stock up! Tap trays to get as close to ₹900 as you can, without going over.", 900, [["Samosa tray", "🥟", 240], ["Roll tray", "🌯", 300], ["Cake tray", "🍰", 360], ["Juice crate", "🧃", 180], ["Tea box", "🫖", 120], ["Biscuit tin", "🍪", 95]])),
  L(46, "Item by Day", "📋", "One table can hold a whole week. Let’s read across, read down, and rescue a number under a tea stain!", ["📋", "Table Detective"],
    "twoway rowtotal coltotal missingno", [["35 + 45 + 20", "100"], ["120 − 75", "45"], ["60 + 55", "115"], ["200 − 130", "70"]],
    days("Your item-by-day table shows a pattern. Use it!", 1000, [
      ["The table says that Friday sells 50 teas and Monday sells 20. Each tea earns ₹6. A helper costs ₹100 a day, and without one you can only serve 30.", ["Hire a helper on Friday", 200, "50 × ₹6 = ₹300, minus ₹100 for the helper = ₹200."], ["Work alone on Friday", 180, "You can serve only 30, and 30 × ₹6 = ₹180."]],
      ["Same table. Now it is Monday, and only 20 people want tea.", ["Hire a helper", 20, "20 × ₹6 = ₹120, minus ₹100 = ₹20."], ["Work alone", 120, "20 × ₹6 = ₹120. You didn’t need any help."]],
      ["The samosa row adds up to 90 for the week and the cake row to 60. Samosas earn ₹4 each. Cakes earn ₹7 each. You can keep only one next week.", ["Keep samosas", 360, "90 × ₹4 = ₹360."], ["Keep cakes", 420, "60 × ₹7 = ₹420."]]])),
  L(47, "What Should I Stock?", "📦", "Your records are full of clues. Let’s use them to decide what to buy next month!", ["📦", "Stock Planner"],
    "trend cmpmonth sharepct wrongentry", [["30 ÷ 60 × 100", "50"], ["4500 − 3800", "700"], ["150 + 25", "175"], ["1000 − 640", "360"]],
    sale("Your records say that sweaters stop selling in March. They cost you ₹450 and the MRP is ₹900. Choose the biggest discount that still earns a profit.", "sweater", "🧶", 450, 900, [20, 30, 40, 60])),
  /* ===== Chapter 9: Trip Planner ===== */
  L(49, "Train Timetable", "🚆", "Your shop is going to a big fair in another city! First, let’s catch the right train.", ["🚆", "Timetable Reader"],
    "clock24 jtime waittime arrtime", [["12 + 5", "17"], ["60 − 35", "25"], ["2 × 60", "120"], ["90 − 60", "30"]],
    days("The fair opens at 10:00. You must be there on time, and spend as little as you can.", 2000, [
      ["Train A leaves at 7:10, takes 2 h 30 min and costs ₹300. Train B leaves at 8:00, takes 2 h 30 min and costs ₹200.", ["Train A", -300, "7:10 + 2 h 30 min = 9:40. You are on time!"], ["Train B", -700, "8:00 + 2 h 30 min = 10:30. You are late and miss ₹500 of sales, so it really costs ₹700."]],
      ["Lunch time! It is 13:15 and the next show is at 14:00. The canteen takes 20 minutes and costs ₹120. The cafe takes 60 minutes and costs ₹100. If you are late, you miss ₹200 of sales.", ["Canteen", -120, "13:15 + 20 minutes = 13:35. Plenty of time."], ["Cafe", -300, "13:15 + 60 minutes = 14:15. You miss ₹200 of sales."]],
      ["The last train home is at 18:20. It is 17:30. A bus takes 40 minutes and costs ₹30. A taxi takes 15 minutes and costs ₹250.", ["Bus", -30, "17:30 + 40 minutes = 18:10. Ten minutes to spare!"], ["Taxi", -250, "17:45. You are very early, but it cost much more."]]])),
  L(50, "Distance and Speed", "🛣️", "How far is it, and how long will it take? Let’s plan the road trip!", ["🛣️", "Road Ranger"],
    "distance triptime mapscale faster", [["60 × 4", "240"], ["150 ÷ 50", "3"], ["5 × 45", "225"], ["360 ÷ 60", "6"]],
    days("You have parcels to deliver. Work out the time, then pick the way to go.", 1500, [
      ["A parcel must go 90 km within 2 hours, and you earn ₹500 if it is on time. A bike goes 30 km an hour and costs ₹80. A van goes 60 km an hour and costs ₹200.", ["Bike", -80, "90 ÷ 30 = 3 hours. It is late, so you are not paid."], ["Van", 300, "90 ÷ 60 = 1½ hours. On time! ₹500 − ₹200 = ₹300."]],
      ["Another parcel must go 40 km within 2 hours, and you earn ₹300. The same bike and van are free.", ["Bike", 220, "40 ÷ 30 is less than 2 hours. ₹300 − ₹80 = ₹220."], ["Van", 100, "On time too, but ₹300 − ₹200 = only ₹100."]],
      ["On the map, 1 cm = 10 km. The highway is 12 cm and the old road is 9 cm. Fuel costs ₹5 a km. The old road has a ₹100 toll.", ["Highway", -600, "12 × 10 = 120 km, and 120 × ₹5 = ₹600."], ["Old road", -550, "9 × 10 = 90 km, and 90 × ₹5 = ₹450. With the toll, ₹550."]]])),
  L(51, "Fuel and Fares", "⛽", "Van, bus, auto or train? Let’s find the cheapest way to move your team!", ["⛽", "Fare Finder"],
    "fuelcost groupfare autobus returntrip", [["120 ÷ 20", "6"], ["6 × 95", "570"], ["half of 140", "70"], ["2 × 3 × 50", "300"]],
    budget("Your team has ₹1,000 for tickets and snacks on the way. Tap items to get as close to ₹1,000 as you can, without going over.", 1000, [["Train ticket", "🚆", 220], ["Bus ticket", "🚌", 90], ["Auto ride", "🛺", 130], ["Snack box", "🍱", 80], ["Water pack", "💧", 60], ["Metro pass", "🚇", 150]])),
  L(52, "Travel Budget", "🧳", "Beds, meals and tickets all cost money. Let’s plan a trip that doesn’t run out of cash!", ["🧳", "Budget Traveller"],
    "hotel foodday tripcost tripleft", [["3 × 900", "2700"], ["4 × 250", "1000"], ["5000 − 3600", "1400"], ["2 × 2 × 150", "600"]],
    budget("You have ₹5,000 for a two-day trip. Tap items to get as close to ₹5,000 as you can, without going over.", 5000, [["Hotel night", "🏨", 1400], ["Meals for a day", "🍛", 450], ["Train tickets", "🚆", 850], ["Museum visit", "🏛️", 200], ["Boat ride", "⛵", 350], ["Gift for home", "🎁", 250]])),
  L(53, "Calendar Planner", "📅", "Festivals, holidays and sale days: a good planner sees them coming. Open the calendar!", ["📅", "Planner Pro"],
    "daysbetween weeksdays earlybird workdays", [["4 × 7", "28"], ["31 − 12", "19"], ["10% of 800", "80"], ["30 − 5", "25"]],
    days("The Diwali sale is coming. Plan ahead!", 3000, [
      ["It is 10 October and the sale is on 1 November. Diyas ordered 14 days early cost ₹600. Diyas bought in the last week cost ₹900.", ["Order today", -600, "There are 22 days to go, so you get the early price."], ["Wait until the last week", -900, "Waiting cost you ₹300 more."]],
      ["Train tickets are ₹500 each. Book 3 weeks early and get 20% off. You need 2.", ["Book now", -800, "20% of ₹500 is ₹100, so each is ₹400, and 2 × ₹400 = ₹800."], ["Book on the day", -1000, "2 × ₹500 = ₹1,000."]],
      ["The shop earns ₹400 on each open day. In November you can close on all 4 Sundays, or pay a helper ₹250 each Sunday and stay open.", ["Close on Sundays", 0, "A rest is good too! But you earn nothing extra."], ["Open with a helper", 600, "₹400 − ₹250 = ₹150 each Sunday, and 4 × ₹150 = ₹600."]]])),
  /* ===== Chapter 10: Save, Grow and Invest ===== */
  L(55, "Piggy Bank to Bank", "🏦", "I’m a piggy bank, but even I say: big savings belong in a real bank! Let’s see how one works.", ["🏦", "Bank Account Boss"],
    "deposit passbook needswants monthsgoal", [["1500 + 400", "1900"], ["2000 − 650", "1350"], ["1200 ÷ 300", "4"], ["800 + 250", "1050"]],
    budget("You saved ₹1,500 for the new school year. Tap what you need, and get as close to ₹1,500 as you can without going over.", 1500, [["School shoes", "👟", 650], ["School bag", "🎒", 500], ["Notebooks", "📓", 200], ["Water bottle", "🧴", 150], ["Geometry box", "📐", 100], ["Raincoat", "🧥", 400]])),
  L(56, "Interest Grows", "💹", "What if your money earned money while you slept? That’s called interest. Let’s see!", ["💹", "Interest Earner"],
    "si1 sin totalamt cmprates", [["5% of 1000", "50"], ["3 × 200", "600"], ["10% of 4000", "400"], ["6000 + 900", "6900"]],
    days("You have money to save. Pick the best place for it each time.", 10000, [
      ["Keep ₹10,000 for one year. Bank A pays 6% interest. Bank B pays a flat gift of ₹550.", ["Bank A", 600, "6% of ₹10,000 = ₹600."], ["Bank B", 550, "₹550 is a nice gift, but 6% was more."]],
      ["Keep ₹5,000 for 3 years at simple interest. Plan A pays 4% every year. Plan B pays ₹500 at the end.", ["Plan A", 600, "4% of ₹5,000 = ₹200 a year, and 3 × ₹200 = ₹600."], ["Plan B", 500, "₹500 in all. Plan A gave ₹100 more."]],
      ["Your cousin says: “Put ₹2,000 in a tin at home. It’s easier!” The bank pays 5% a year.", ["Tin at home", 0, "The tin pays no interest at all."], ["The bank", 100, "5% of ₹2,000 = ₹100, and the bank keeps it safe."]]])),
  L(57, "Money That Grows on Its Own", "🌱", "This is the biggest secret in money maths. Leave it alone, and it grows faster and faster!", ["🌳", "Compounding Champ"],
    "compound simvscomp rule72 startearly", [["72 ÷ 8", "9"], ["10% of 1100", "110"], ["1000 × 2 × 2", "4000"], ["72 ÷ 6", "12"]],
    days("Plant some money and let it grow. Which way grows more?", 5000, [
      ["₹5,000 for 2 years at 10% a year. Take the interest out each year, or leave it in?", ["Take it out each year", 1000, "₹500 + ₹500 = ₹1,000."], ["Leave it in", 1050, "₹500, then 10% of ₹5,500 = ₹550. That is ₹1,050!"]],
      ["Money doubles about every 72 ÷ rate years. You can put ₹1,000 in a plan at 6% for 12 years, or in one at 12% for 12 years.", ["6% for 12 years", 1000, "72 ÷ 6 = 12 years, so it doubles once: ₹2,000. You gain about ₹1,000."], ["12% for 12 years", 3000, "72 ÷ 12 = 6 years, so it doubles twice: ₹4,000. You gain about ₹3,000. (A higher rate often means more risk.)"]],
      ["₹1,000 doubles every 8 years. Start now and leave it for 24 years, or wait 8 years first?", ["Start now", 7000, "It doubles 3 times: ₹2,000, ₹4,000, ₹8,000. You gain ₹7,000."], ["Wait 8 years first", 3000, "It doubles only 2 times: ₹4,000. You gain ₹3,000."]]])),
  L(58, "First Steps in Investing", "🏗️", "Did you know that you can own a tiny piece of a company? Let’s learn how, with made-up companies.", ["🏗️", "Young Investor"],
    "oneshare sharecut riskreward spreadout", [["6000 ÷ 100", "60"], ["5 × 80", "400"], ["20% of 500", "100"], ["4 × 750", "3000"]],
    days("Try investing with made-up companies. Nobody can see the future, not even grown-ups!", 4000, [
      ["You have ₹4,000 for Year 1. Put it all in Blue Boat Books, because everyone is talking about it? Or put ₹1,000 in each of 4 companies?", ["All in Blue Boat Books", -2000, "Bad luck! Blue Boat Books fell 50%. You lost ₹2,000, because it was all in one place."], ["₹1,000 in each of 4", -200, "Blue Boat Books fell 50% (−₹500), but the other three grew 10% (+₹300). You lost only ₹200."]],
      ["Prices are down and everyone is worried. Sell your ₹2,000 of shares today, or wait for a few years?", ["Sell in a hurry", -300, "You sold at a low price and lost ₹300."], ["Wait calmly", 400, "This time the price came back and grew by ₹400. It can take years, and it isn’t certain."]],
      ["Someone says: “Give me ₹500 today and I PROMISE to double it in a week!”", ["Give the ₹500", -500, "It was a trick. No honest person can promise that. Always tell a grown-up."], ["Say no", 0, "Well done! A promise of quick, sure money is a warning sign."]]])),
  L(59, "Borrow and Pay Back", "🔁", "Sometimes a shop borrows to grow. Let’s learn what a loan really costs before we sign!", ["🔁", "Careful Borrower"],
    "owemoney instalment loantotal cheaploan", [["12 × 500", "6000"], ["10% of 3000", "300"], ["900 − 150", "750"], ["4800 ÷ 6", "800"]],
    days("Your bakery needs some big things. Work out what each choice really costs.", 20000, [
      ["An oven costs ₹6,000. Pay it all now from your savings, or pay 12 instalments of ₹550.", ["Pay it all now", -6000, "₹6,000, and it is yours."], ["12 instalments", -6600, "12 × ₹550 = ₹6,600. Paying slowly cost ₹600 more."]],
      ["You need to borrow ₹2,000 for flour. Loan A costs 12% for a year. With Loan B you pay ₹190 a month for 12 months.", ["Loan A", -240, "12% of ₹2,000 = ₹240 of interest."], ["Loan B", -280, "12 × ₹190 = ₹2,280, so the interest is ₹280."]],
      ["You owe ₹1,000 and it costs you ₹100 interest every month. You have ₹1,000 today. Pay it back now, or in 3 months?", ["Pay it back now", 0, "No more interest to pay!"], ["Pay in 3 months", -300, "3 × ₹100 = ₹300 of extra interest."]]]))
];

/* The Boss Quests build their questions from the chapter's skills, and each has its own shop story at the end. */
const BOSS = [
  [36, "Kitchen Stall", "🍛", "Lunch rush! Fractions, recipes, boxes and shares all at once. Can your kitchen keep up?", "Kitchen Stall Champion",
    days("Run your kitchen stall for five days. Work out each choice before you tap it!", 1000, [
      ["Monday. You need 3 batches of batter. One batch costs ₹80 to make. Ready-made batter for all 3 costs ₹270.", ["Make 3 batches", -240, "3 × ₹80 = ₹240."], ["Buy ready-made", -270, "It was ₹30 more."]],
      ["Tuesday. Sell half plates at ₹45 and you will sell 20. Sell full plates at ₹80 and you will sell 10.", ["Half plates", 900, "20 × ₹45 = ₹900."], ["Full plates", 800, "10 × ₹80 = ₹800."]],
      ["Wednesday. You need 1,200 g of paneer. Buy 400 g packs at ₹130, or 600 g packs at ₹180.", ["400 g packs", -390, "1200 ÷ 400 = 3 packs, and 3 × ₹130 = ₹390."], ["600 g packs", -360, "1200 ÷ 600 = 2 packs, and 2 × ₹180 = ₹360."]],
      ["Thursday. 30 samosas are left at closing time. They sell at ₹20. You can sell them all at half price, or sell ⅓ of them at full price.", ["All at half price", 300, "30 × ₹10 = ₹300."], ["⅓ at full price", 200, "10 × ₹20 = ₹200, and 20 go to waste."]],
      ["Friday. Party order! You will share the profit with a helper. Plan A: ₹900 shared 2 : 1, and you get the bigger part. Plan B: ₹1,000 shared equally.", ["Plan A", 600, "3 parts of ₹300, and you get 2 of them: ₹600."], ["Plan B", 500, "Half of ₹1,000 = ₹500."]]])],
  [42, "Weigh and Measure", "📏", "Kilos, litres, metres and square metres. Show that you can measure up a whole shop!", "Weigh and Measure Champion",
    days("Measure your new shop and get it ready in five days.", 5000, [
      ["Monday. The floor is 4 m by 3 m. Tiles cost ₹150 a square metre. A ready-made mat for the whole floor costs ₹2,000.", ["Tiles", -1800, "4 × 3 = 12 sq m, and 12 × ₹150 = ₹1,800."], ["Mat", -2000, "It was ₹200 more."]],
      ["Tuesday. You want lights all the way round the same 4 m by 3 m floor. Loose lights are ₹40 a metre. A 15 m box is ₹480.", ["Loose lights", -560, "4 + 3 = 7, twice is 14 m, and 14 × ₹40 = ₹560."], ["15 m box", -480, "You need 14 m, so 15 m is enough. Only ₹480!"]],
      ["Wednesday. You need 10 kg of rice. 1 kg packs cost ₹62. A 10 kg sack costs ₹580.", ["10 small packs", -620, "10 × ₹62 = ₹620."], ["One big sack", -580, "That is ₹58 a kilo."]],
      ["Thursday. You have 6 litres of juice. Sell 200 ml glasses at ₹20, or 300 ml glasses at ₹25. Everything will sell.", ["200 ml glasses", 600, "6000 ÷ 200 = 30 glasses, and 30 × ₹20 = ₹600."], ["300 ml glasses", 500, "6000 ÷ 300 = 20 glasses, and 20 × ₹25 = ₹500."]],
      ["Friday. You have 10 m of ribbon. Sell 50 cm pieces at ₹15, or 80 cm pieces at ₹20.", ["50 cm pieces", 300, "1000 ÷ 50 = 20 pieces, and 20 × ₹15 = ₹300."], ["80 cm pieces", 240, "Only 12 whole pieces, and 12 × ₹20 = ₹240."]]])],
  [48, "Shop Records", "📚", "Tables, charts and averages: your records hold the answers. Can you read them all?", "Shop Records Champion",
    days("For five days, let your records make the choice.", 2000, [
      ["Monday. Your table says that 50 customers come on Mondays. 60% want samosas (₹15 profit each) and 40% want rolls (₹20 profit each). You can only make one.", ["Samosas", 450, "60% of 50 = 30, and 30 × ₹15 = ₹450."], ["Rolls", 400, "40% of 50 = 20, and 20 × ₹20 = ₹400."]],
      ["Tuesday. In three days, the top shelf earned ₹120, ₹140 and ₹130. The bottom shelf earned ₹90, ₹200 and ₹70. Your new toy will earn that shelf’s average.", ["Top shelf", 130, "₹390 ÷ 3 = ₹130."], ["Bottom shelf", 120, "₹360 ÷ 3 = ₹120. One great day can fool you!"]],
      ["Wednesday. On the last five Wednesdays you sold 20 pies each time. A pie costs ₹10 to make and sells at ₹25.", ["Make 20 pies", 300, "20 × ₹25 − 20 × ₹10 = ₹300."], ["Make 35 pies", 150, "You sell 20 for ₹500, but making 35 cost ₹350."]],
      ["Thursday. Diary sales went 100, 120, 140 cups. If the trend goes on, how many cups should you prepare? Each earns ₹5, and each wasted cup costs ₹3.", ["Prepare 160 cups", 800, "Up 20 each time, so 160, and 160 × ₹5 = ₹800."], ["Prepare 200 cups", 680, "160 sold for ₹800, and 40 wasted cost ₹120."]],
      ["Friday. The bar chart says that Saturday earns ₹600 and Sunday earns ₹450. You need a helper on Saturday for ₹200. You can open on one day only.", ["Open on Saturday", 400, "₹600 − ₹200 = ₹400."], ["Open on Sunday", 450, "₹450, and no helper to pay!"]]])],
  [54, "Trip Planner", "🧭", "Tickets, times, distances and hotels. Plan the whole trip and still come home with money!", "Trip Planner Champion",
    days("You and a friend take your shop to a fair in Nashik. Plan the whole trip!", 6000, [
      ["Getting there and back. A bus ticket is ₹180 each, one way. A taxi for both of you, there and back, is ₹800.", ["Bus", -720, "2 people × 2 trips × ₹180 = ₹720."], ["Taxi", -800, "It was ₹80 more."]],
      ["A hotel for 2 nights. Hotel A is ₹900 a night, with breakfast. Hotel B is ₹800 a night, and breakfast is ₹80 each, every day.", ["Hotel A", -1800, "2 × ₹900 = ₹1,800."], ["Hotel B", -1920, "2 × ₹800 = ₹1,600, and breakfasts are 2 × 2 × ₹80 = ₹320."]],
      ["It is 7:30 and the fair opens at 9:00. It is 40 km away. A van goes 40 km an hour and costs ₹200. A fast cab goes 80 km an hour and costs ₹450.", ["Van", -200, "40 ÷ 40 = 1 hour, so you arrive at 8:30. In time!"], ["Fast cab", -450, "You arrive at 8:00. That is early, but it cost more."]],
      ["Where will you sell? By the gate you sell 12 toys an hour for 5 hours. By the stage you sell 20 an hour for 2 hours. Each toy earns ₹30.", ["By the gate", 1800, "12 × 5 = 60 toys, and 60 × ₹30 = ₹1,800."], ["By the stage", 1200, "20 × 2 = 40 toys, and 40 × ₹30 = ₹1,200."]],
      ["You want to come again next year. Tickets for the fair are ₹600. If you book 3 weeks early, you get 10% off.", ["Book early", -540, "10% of ₹600 = ₹60, so you pay ₹540."], ["Book later", -600, "You missed the discount."]]])],
  [60, "Save, Grow and Invest", "🏆", "The last Boss Quest of all! Save it, grow it, invest it, and never fall for a trick.", "Save, Grow and Invest Champion",
    days("Look after your money for five years. Everything here is made up, but the lessons are real!", 20000, [
      ["Year 1. Keep ₹10,000 in Bank A, which pays 6%, or in Bank B, which gives you ₹550.", ["Bank A", 600, "6% of ₹10,000 = ₹600."], ["Bank B", 550, "₹50 less than Bank A."]],
      ["Year 2. Keep ₹5,000 for 2 years at 10%. Simple interest or compound interest?", ["Simple", 1000, "₹500 + ₹500 = ₹1,000."], ["Compound", 1050, "₹500, then ₹550. That is ₹1,050."]],
      ["Year 3. Your shop needs a freezer for ₹8,000. Pay now, or pay ₹1,500 a month for 6 months?", ["Pay now", -8000, "₹8,000, and it is yours."], ["6 instalments", -9000, "6 × ₹1,500 = ₹9,000, so ₹1,000 more."]],
      ["Year 4. Invest ₹4,000. All of it in Mango Moon Juices, or ₹1,000 in each of 4 made-up companies?", ["All in Mango Moon Juices", -1200, "It fell 30% this year: ₹4,000 × 30% = ₹1,200 lost."], ["₹1,000 in each of 4", 0, "Mango Moon fell 30% (−₹300), but the other three grew 10% (+₹300). You are safe!"]],
      ["Year 5. A stranger on the phone promises to double ₹3,000 in a month. You could keep it in the bank, where it earns ₹15 a month.", ["Trust the stranger", -3000, "It was a trick. Never send money to a stranger. Tell a grown-up at once."], ["Keep it in the bank", 15, "Slow and safe wins. No honest person promises quick, sure money."]]])]
].map(([id, t, e, i, b, create]) => ({ id, boss: true, chapter: id / 6, kind: "boss", title: "Boss Quest: " + t, emoji: e, theme: "Boss Quest", intro: i, badge: { icon: "👑", name: b }, skills: [], create }));

module.exports = { SKILLS, quests: quests.concat(BOSS) };
