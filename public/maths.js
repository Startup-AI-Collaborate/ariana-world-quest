/* Money Maths problem generators: one per skill id (see content/maths.js).
   Every call makes fresh numbers, so replays never repeat. All answers are whole numbers. */
(function (root) {
"use strict";
const R = (a, b, s) => { s = s || 1; return a + s * Math.floor(Math.random() * (Math.floor((b - a) / s) + 1)); };
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const inr = n => "₹" + Number(n).toLocaleString("en-IN");
// Real-world settings. Every question happens somewhere a kid actually shops or sees money change hands.
const I = (n, lo, hi) => ({ n, lo, hi });
const SC = {
  super:      { at: "At the supermarket",     phys: true,  pool: [I("packet of biscuits", 10, 40), I("bottle of juice", 20, 60), I("loaf of bread", 30, 50), I("tub of curd", 30, 70), I("packet of noodles", 10, 30), I("box of cereal", 60, 95)] },
  stationery: { at: "At the stationery shop", phys: true,  pool: [I("notebook", 20, 60), I("geometry box", 40, 90), I("sketch pad", 30, 80), I("pack of pens", 20, 60), I("school bag", 60, 95)] },
  canteen:    { at: "At the school canteen",  phys: true,  pool: [I("samosa", 10, 25), I("sandwich", 30, 60), I("juice box", 15, 40), I("plate of idli", 30, 60), I("veg roll", 20, 50)] },
  cinema:     { at: "At the cinema",          phys: true,  pool: [I("movie ticket", 120, 200), I("popcorn tub", 80, 150), I("cold drink", 40, 80)] },
  toys:       { at: "At the toy store",       phys: true,  pool: [I("board game", 150, 400), I("puzzle", 100, 250), I("toy car", 50, 150), I("colour kit", 80, 200)] },
  online:     { at: "On an online shop",      phys: false, pool: [I("phone cover", 100, 300), I("water bottle", 150, 400), I("backpack", 400, 900), I("board game", 200, 500), I("pair of earphones", 300, 800), I("notebook set", 100, 250)] },
  app:        { at: "On a food delivery app", phys: false, pool: [I("pizza", 200, 400), I("burger", 100, 250), I("pasta", 150, 300), I("wrap", 100, 200)] }
};
const price = (it, L) => R(it.lo, Math.round(it.hi * (1 + 0.5 * ((L || 1) - 1)) / 5) * 5, 5);   // higher level, pricier items
const lv = (L, a, b, c) => (L >= 3 ? c : L === 2 ? b : a);                                         // pick a value by level
// keep trying until the arithmetic comes out as whole numbers
const whole = (make, ok) => { let v, t = 0; do { v = make(); t++; } while (!ok(v) && t < 60); return v; };
const scAny = () => pick(Object.keys(SC).map(k => SC[k]));
const scPhys = () => pick(Object.keys(SC).map(k => SC[k]).filter(x => x.phys));
const some = (sc, n) => shuffle(sc.pool).slice(0, n);
const SELL = ["school bag", "water bottle", "kurta", "football", "clock", "lunch box", "torch"];
const PACK = ["pen", "pencil", "eraser", "chocolate", "notebook", "sticker sheet"];
const BIZ = ["uncle’s kirana store", "mother’s boutique", "cousin’s online shop", "school fair stall", "neighbour’s bakery"];

function fmt(ans, unit) {
  if (unit === "₹") return inr(ans);
  if (unit === "%") return ans + "%";
  if (!unit) return String(ans);
  return ans + " " + (ans === 1 ? unit.replace(/(x)es$|s$/, "$1") : unit);
}
const P = (expr, q, ans, unit, why, hint) => ({ expr, q, ans, unit, why, hint });

const G = {
  add2(L) { const sc = scAny(); let a, b, q;
    if (sc === SC.online && Math.random() < 0.6) { a = R(200, lv(L, 900, 1500, 2500), 50); b = pick([30, 40, 50, 60]); q = `${sc.at}, your cart total is ${inr(a)} and the delivery fee is ${inr(b)}. How much do you pay in all?`; }
    else { const [X, Y] = some(sc, 2); a = price(X, L); b = price(Y, L); q = `${sc.at}, a ${X.n} costs ${inr(a)} and a ${Y.n} costs ${inr(b)}. What is the total for both?`; }
    return P(`${inr(a)} + ${inr(b)}`, q, a + b, "₹", `${a} + ${b} = ${a + b}.`, ["Add the two amounts.", "Add the tens first, then the ones."]); },
  add3(L) { const sc = scAny(), [X, Y, Z] = some(sc, 3), a = price(X, L), b = price(Y, L), c = price(Z, L);
    return P(`${inr(a)} + ${inr(b)} + ${inr(c)}`, `${sc.at}, you pick a ${X.n} (${inr(a)}), a ${Y.n} (${inr(b)}) and a ${Z.n} (${inr(c)}). What is the total bill?`, a + b + c, "₹", `${a} + ${b} + ${c} = ${a + b + c}.`, ["Add two prices, then add the third.", "Add the easy numbers first."]); },
  mulq(L) { const sc = scAny(), [X] = some(sc, 1), p = price(X, L), n = p > 100 ? R(2, lv(L, 4, 6, 9)) : R(lv(L, 3, 6, 11), lv(L, 9, 12, 19));
    return P(`${n} × ${inr(p)}`, `${sc.at}, one ${X.n} costs ${inr(p)}. You buy ${n} of them for a party. How much do you pay?`, p * n, "₹", `${n} × ${p} = ${p * n}.`, ["Multiply the price of one by how many.", `Think of ${p} added ${n} times.`]); },
  change(L) { const note = pick(lv(L, [50, 100, 200, 500], [200, 500, 1000], [500, 1000, 2000])), bill = L >= 3 ? R(Math.round(note / 10), note - 1) : R(1, note / 5 - 1) * 5, sc = scPhys();
    return P(`${inr(note)} − ${inr(bill)}`, `${sc.at}, your bill is ${inr(bill)}. You hand over a ${inr(note)} note. How much change should the shopkeeper give back?`, note - bill, "₹", `${note} − ${bill} = ${note - bill}.`, ["Change = money paid − bill.", "Count up from the bill to the note."]); },
  sub(L) { const sc = scAny(); let X, Y, a, b, t = 0;
    do { [X, Y] = some(sc, 2); a = price(X, L); b = price(Y, L); t++; } while (a <= b && t < 20);
    if (a <= b) { a = b + 5 * R(2, 8); }
    return P(`${inr(a)} − ${inr(b)}`, `${sc.at}, a ${X.n} costs ${inr(a)} and a ${Y.n} costs ${inr(b)}. How much more does the ${X.n} cost than the ${Y.n}?`, a - b, "₹", `${a} − ${b} = ${a - b}.`, ["Subtract the smaller price from the bigger one."]); },
  unitprice(L) { const u = R(lv(L, 3, 10, 20), lv(L, 20, 50, 99)), n = R(3, lv(L, 9, 12, 15)), sc = pick([SC.super, SC.stationery, SC.online]), x = pick(PACK);
    return P(`${inr(u * n)} ÷ ${n}`, `${sc.at}, ${n} ${x}s are sold together in one pack for ${inr(u * n)}. What is the price of one ${x}?`, u, "₹", `${u * n} ÷ ${n} = ${u}.`, ["Divide the pack price by how many are inside.", `What number times ${n} makes ${u * n}?`]); },
  add4(L) { const f = () => R(100, lv(L, 500, 900, 990), lv(L, 50, 50, 10)), a = f(), b = f(), c = f(), d = f(), biz = pick(BIZ);
    return P(`${a} + ${b} + ${c} + ${d}`, `You help at your ${biz}. Sales this week were Mon ${inr(a)}, Tue ${inr(b)}, Wed ${inr(c)} and Thu ${inr(d)}. What are the total sales for these four days?`, a + b + c + d, "₹", `${a} + ${b} + ${c} + ${d} = ${a + b + c + d}.`, ["Add the days two at a time.", "Add the hundreds first."]); },
  avg(L) { const m = R(lv(L, 30, 50, 60), lv(L, 90, 150, 250), 10), k = lv(L, 1, 1.5, 2), o = shuffle([20 * k, -10 * k, -20 * k, 10 * k]), v = o.map(x => m + x), w = pick(["glasses of juice at the school fair", "cakes at the bakery", "parcels from the online shop"]);
    return P(`Average of ${v.join(", ")}`, `Over four days, a shop sold ${v[0]}, ${v[1]}, ${v[2]} and ${v[3]} ${w}. What is the average sold per day?`, m, "", `Total ${v.reduce((s, x) => s + x, 0)} ÷ 4 = ${m}.`, ["Add all four, then divide by 4.", "The answer is somewhere in the middle of the numbers."]); },
  profit(L) { const cp = R(lv(L, 10, 50, 100), lv(L, 90, 400, 900), lv(L, 5, 10, 25)), p = R(lv(L, 5, 10, 25), lv(L, 40, 100, 300), lv(L, 5, 10, 25)), x = pick(SELL), t = pick([0, 1, 2]);
    const q = t === 0 ? `Your uncle buys a ${x} from a wholesaler for ${inr(cp)} and sells it in his shop for ${inr(cp + p)}. What is his profit on one?`
      : t === 1 ? `You buy a ${x} for ${inr(cp)} and resell it on an online marketplace for ${inr(cp + p)}. What is your profit?`
      : `A shopkeeper pays ${inr(cp)} for a ${x} and sells it for ${inr(cp + p)}. How much profit does she make?`;
    return P(`Bought ${inr(cp)}, sold ${inr(cp + p)}: profit`, q, p, "₹", `Profit = SP − CP = ${cp + p} − ${cp} = ${p}.`, ["Profit = selling price − cost price."]); },
  loss(L) { const cp = R(lv(L, 30, 100, 200), lv(L, 100, 500, 1200), lv(L, 5, 10, 25)), l = R(lv(L, 5, 10, 25), lv(L, 25, 90, 150), lv(L, 5, 10, 25)), x = pick(SELL);
    return P(`Bought ${inr(cp)}, sold ${inr(cp - l)}: loss`, `At an end-of-season clearance, a shopkeeper bought a ${x} for ${inr(cp)} but had to sell it for ${inr(cp - l)}. How much is the loss?`, l, "₹", `Loss = CP − SP = ${cp} − ${cp - l} = ${l}.`, ["He sold for less than he paid. Loss = cost price − selling price."]); },
  profitn(L) { const p = R(lv(L, 2, 10, 20), lv(L, 12, 45, 95), lv(L, 1, 5, 5)), n = R(lv(L, 5, 10, 20), lv(L, 20, 40, 60), lv(L, 5, 10, 10)), x = pick(SELL), biz = pick(["Your online shop", "Your school fair stall", "Your mother’s boutique"]);
    return P(`${n} items × ${inr(p)} profit each: total profit`, `${biz} makes ${inr(p)} profit on each ${x} sold. This week it sold ${n}. What is the total profit?`, p * n, "₹", `${n} × ${p} = ${p * n}.`, ["Total profit = profit on one × how many sold."]); },
  findcost(L) { const sp = R(lv(L, 40, 100, 300), lv(L, 150, 500, 1500), lv(L, 5, 10, 10)), p = R(lv(L, 5, 20, 50), lv(L, 30, 90, 250), lv(L, 5, 10, 10)), x = pick(SELL);
    return P(`Sold ${inr(sp)} with ${inr(p)} profit: cost`, `A shopkeeper sold a ${x} for ${inr(sp)} and made ${inr(p)} profit. How much did he pay for it?`, sp - p, "₹", `Cost = SP − profit = ${sp} − ${p} = ${sp - p}.`, ["Work backwards: cost = selling price − profit."]); },
  pct10(L) { const a = R(lv(L, 50, 200, 500), lv(L, 500, 2000, 5000), 10), t = pick([0, 1]);
    const q = t === 0 ? `Your family eats at a restaurant and the bill is ${inr(a)}. You leave a 10% tip. How much is the tip?` : `An online shop gives 10% cashback on a ${inr(a)} order. How much cashback do you get?`;
    return P(`10% of ${inr(a)}`, q, a / 10, "₹", `10% is one tenth: ${a} ÷ 10 = ${a / 10}.`, ["10% means one tenth. Divide by 10."]); },
  pct(L) { const p = pick(lv(L, [20, 25, 50], [20, 25, 50, 75], [5, 15, 30, 75])), a = pick(lv(L, [40, 60, 80, 100, 120, 200, 400, 500], [60, 80, 120, 200, 400, 500, 800], [120, 200, 400, 500, 800, 1200])), t = pick([0, 1]);
    const h = { 5: "5% is half of 10%: divide by 10, then halve it.", 15: "15% is 10% plus 5%.", 20: "20% is a fifth: divide by 5.", 25: "25% is a quarter: divide by 4.", 30: "30% is three lots of 10%.", 50: "50% is half: divide by 2.", 75: "75% is three quarters: find a quarter, then multiply by 3." };
    const q = t === 0 ? `You have a coupon for ${p}% off on a ${inr(a)} shopping order. How much do you save?` : `A shopping app gives ${p}% cashback on a ${inr(a)} order. How much cashback do you get?`;
    return P(`${p}% of ${inr(a)}`, q, a * p / 100, "₹", `${h[p]} ${a} → ${a * p / 100}.`, [h[p]]); },
  discamt(L) { const m = pick(lv(L, [100, 200, 400, 500, 800, 1000], [200, 400, 500, 800, 1000, 1200, 1500, 2000], [500, 800, 1000, 1500, 2000, 2500])), d = pick(lv(L, [10, 20, 25, 50], [10, 15, 20, 25, 30, 50], [10, 15, 20, 25, 30, 35, 40, 45, 50])), x = pick(SELL), sc = pick(["On an online shop", "At a shop"]);
    return P(`${d}% off MRP ${inr(m)}: you save`, `${sc}, a ${x} has an MRP of ${inr(m)} and is on sale at ${d}% off. How much do you save?`, m * d / 100, "₹", `${d}% of ${m} = ${m * d / 100}.`, [`Find ${d}% of the MRP.`, "Discount amount = percent × MRP."]); },
  saleprice(L) { const m = pick(lv(L, [100, 200, 400, 500, 800, 1000], [200, 400, 500, 800, 1000, 1200, 1500, 2000], [500, 800, 1000, 1500, 2000, 2500])), d = pick(lv(L, [10, 20, 25, 50], [10, 15, 20, 25, 30, 50], [10, 15, 20, 25, 30, 35, 40, 45, 50])), s = m * d / 100, x = pick(SELL), sc = pick(["On an online shop", "At a shop"]);
    return P(`MRP ${inr(m)} with ${d}% off: you pay`, `${sc}, a ${x} has an MRP of ${inr(m)} and is on sale at ${d}% off. How much do you actually pay?`, m - s, "₹", `${d}% of ${m} = ${s}, so ${m} − ${s} = ${m - s}.`, ["First find the discount, then subtract it from the MRP."]); },
  pctof(L) { const { w, p } = whole(() => ({ w: pick(lv(L, [20, 40, 80, 100, 200], [40, 80, 100, 200, 250, 400], [200, 250, 400, 500, 800])), p: pick(lv(L, [10, 20, 25, 50], [10, 20, 25, 40, 50, 75], [5, 10, 20, 25, 40, 60, 75, 80])) }), x => x.w * x.p % 100 === 0), part = w * p / 100, t = pick([0, 1]);
    const q = t === 0 ? `You list ${w} products on your online shop and ${part} get sold this month. What percent of your products sold?` : `A bakery baked ${w} cakes for a festival and sold ${part}. What percent were sold?`;
    return P(`${part} out of ${w}`, q, p, "%", `${part} ÷ ${w} × 100 = ${p}%.`, ["Part ÷ whole × 100.", "Try: how many of these fit in 100?"]); },
  margin(L) { const { cp, p } = whole(() => ({ cp: pick(lv(L, [40, 80, 100, 200, 400], [80, 100, 200, 250, 400, 500], [200, 250, 400, 500, 800, 1000])), p: pick(lv(L, [10, 20, 25, 50], [10, 20, 25, 40, 50], [5, 15, 20, 30, 40, 60])) }), x => x.cp * x.p % 100 === 0), pr = cp * p / 100, x = pick(SELL);
    return P(`Bought ${inr(cp)}, sold ${inr(cp + pr)}: profit %`, `A shopkeeper buys a ${x} for ${inr(cp)} and sells it for ${inr(cp + pr)}. What is her profit percent?`, p, "%", `Profit ${pr} ÷ cost ${cp} × 100 = ${p}%.`, ["First find the profit, then do profit ÷ cost × 100."]); },
  spmargin(L) { const { cp, p } = whole(() => ({ cp: pick(lv(L, [40, 80, 100, 200, 400], [80, 100, 200, 250, 400, 500], [200, 250, 400, 500, 800, 1000])), p: pick(lv(L, [10, 20, 25, 50], [10, 20, 25, 40, 50], [5, 15, 20, 30, 40, 60])) }), x => x.cp * x.p % 100 === 0), pr = cp * p / 100, x = pick(SELL);
    return P(`Cost ${inr(cp)} + ${p}% profit: sell at`, `You buy a ${x} for ${inr(cp)} to sell in your shop and you want ${p}% profit. What should your selling price be?`, cp + pr, "₹", `${p}% of ${cp} = ${pr}, so ${cp} + ${pr} = ${cp + pr}.`, [`Find ${p}% of the cost, then add it to the cost.`]); },
  discprofit(L) { const m = pick(lv(L, [100, 200, 400, 500], [200, 400, 500, 800, 1000], [500, 800, 1000, 1500, 2000])), d = pick(lv(L, [10, 20, 25, 50], [10, 15, 20, 25, 30, 50], [10, 15, 20, 25, 30, 35, 40, 50])), sale = m - m * d / 100, extra = pick(lv(L, [10, 20, 30], [20, 30, 40, 50], [30, 40, 50, 60, 80])), cost = sale - extra, x = pick(SELL);
    return P(`Cost ${inr(cost)}, MRP ${inr(m)}, ${d}% off: profit`, `Your shop buys a ${x} for ${inr(cost)}. Its MRP is ${inr(m)}, but during a festival sale you give ${d}% off. What is your profit now?`, extra, "₹", `Sale price = ${m} − ${m * d / 100} = ${sale}. Profit = ${sale} − ${cost} = ${extra}.`, ["Find the sale price first.", "Then profit = sale price − cost."]); },
  monthcost(L) { const f = pick(lv(L, [500, 1000, 2000, 3000], [2000, 3000, 4000, 5000], [5000, 8000, 10000, 15000])), v = R(lv(L, 5, 10, 20), lv(L, 20, 60, 150), 5), n = pick(lv(L, [20, 50, 100], [50, 100, 200], [100, 200, 500]));
    return P(`${inr(f)} + ${n} × ${inr(v)}: total cost`, `You run a small bakery. The shop rent is ${inr(f)} a month and each cake costs ${inr(v)} to make. You make ${n} cakes this month. What is your total cost?`, f + n * v, "₹", `${n} × ${v} = ${n * v}, then ${f} + ${n * v} = ${f + n * v}.`, ["Find the cost of making the cakes first.", "Then add the rent."]); },
  breakeven(L) { const { f, p } = whole(() => ({ f: pick(lv(L, [200, 300, 500, 600, 1000], [600, 1000, 1200, 1500, 2000], [2000, 2400, 3000, 5000])), p: pick(lv(L, [5, 10, 20, 25, 50], [20, 25, 40, 50, 60], [40, 60, 75, 80, 120])) }), x => x.f % x.p === 0);
    return P(`${inr(f)} ÷ ${inr(p)} profit each: sales to break even`, `Your food stall costs ${inr(f)} a day to run. You earn ${inr(p)} profit on each plate sold. How many sales do you need just to cover the day’s cost?`, f / p, "sales", `${f} ÷ ${p} = ${f / p}.`, ["Sales needed = cost ÷ profit on each sale."]); },
  monthprofit(L) { const rev = R(lv(L, 4, 10, 20), lv(L, 12, 30, 60)) * 500, cost = rev - pick(lv(L, [500, 1000, 1500], [1000, 2000, 3000], [2500, 4000, 6000]));
    return P(`Earned ${inr(rev)}, spent ${inr(cost)}: profit`, `Your online shop earned ${inr(rev)} this month. After paying for stock, packing and delivery you spent ${inr(cost)}. What is your profit?`, rev - cost, "₹", `${rev} − ${cost} = ${rev - cost}.`, ["Profit = money earned − money spent."]); },
  perday(L) { const days = L >= 3 ? 25 : 30, r = pick(lv(L, [600, 900, 1200, 1500, 3000], [1800, 2400, 4500, 6000, 9000], [1000, 1500, 2500, 3000, 5000]));
    return P(`${inr(r)} ÷ ${days} days: rent per day`, `Your shop’s rent is ${inr(r)} for a ${days}-day month. What does the rent cost for one day?`, r / days, "₹", `${r} ÷ ${days} = ${r / days}.`, [`Divide the monthly rent by ${days}.`, "Try breaking the division into smaller steps."]); },
  gstamt(L) { const a = pick(lv(L, [100, 200, 400, 500, 1000], [500, 800, 1000, 1500, 2000], [1200, 2500, 3000, 4500])), g = pick(lv(L, [5, 12, 18], [5, 12, 18], [5, 12, 18, 28])), t = pick([0, 1]);
    const q = t === 0 ? `Your family’s restaurant bill is ${inr(a)} before tax. GST is ${g}%. How much GST is added?` : `You buy a gadget online for ${inr(a)} before tax. GST is ${g}%. How much GST is added?`;
    return P(`${g}% GST on ${inr(a)}`, q, a * g / 100, "₹", `${g}% of ${a} = ${a * g / 100}.`, [`Find ${g}% of the price.`]); },
  gst(L) { const a = pick(lv(L, [100, 200, 400, 500, 1000], [500, 800, 1000, 1500, 2000], [1200, 2500, 3000, 4500])), g = pick(lv(L, [5, 12, 18], [5, 12, 18], [5, 12, 18, 28])), t = a * g / 100, x = pick(["pair of headphones", "school bag", "water bottle", "backpack"]);
    return P(`${inr(a)} + ${g}% GST: final bill`, `On an online shop, a ${x} is priced at ${inr(a)} before tax. GST is ${g}%. What is the final price at checkout?`, a + t, "₹", `GST = ${t}, so ${a} + ${t} = ${a + t}.`, ["Find the GST first, then add it to the price."]); },
  bill2(L) { const sc = scAny(), [X, Y] = some(sc, 2), q1 = R(2, lv(L, 4, 6, 9)), q2 = R(2, lv(L, 4, 6, 9)), p1 = price(X, L), p2 = price(Y, L);
    return P(`${q1} × ${inr(p1)} + ${q2} × ${inr(p2)}`, `${sc.at}, your basket has: ${X.n} at ${inr(p1)} each, quantity ${q1}; and ${Y.n} at ${inr(p2)} each, quantity ${q2}. What is the bill?`, q1 * p1 + q2 * p2, "₹", `${q1 * p1} + ${q2 * p2} = ${q1 * p1 + q2 * p2}.`, ["Work out each item’s cost first.", "Then add the two totals."]); },
  est(L) { const f = () => { let n = R(11, lv(L, 99, 499, 999)); while (n % 10 === 5) n = R(11, lv(L, 99, 499, 999)); return n; }, a = f(), b = f(), c = f(), r = n => Math.round(n / 10) * 10;
    return P(`Round and add ${a}, ${b}, ${c}`, `At the supermarket you want a quick idea of your bill. Your three items cost ${inr(a)}, ${inr(b)} and ${inr(c)}. Estimate the total by rounding each price to the nearest ₹10.`, r(a) + r(b) + r(c), "₹", `${r(a)} + ${r(b)} + ${r(c)} = ${r(a) + r(b) + r(c)}.`, ["Round each price to the nearest 10 first, then add."]); },
  budget(L) { const inc = R(lv(L, 30, 60, 120), lv(L, 80, 150, 300), 10) * 100, r = R(5, lv(L, 12, 25, 50)) * 100, s = R(5, lv(L, 12, 25, 50)) * 100;
    return P(`${inr(inc)} − ${inr(r)} − ${inr(s)}`, `Your small shop earns ${inr(inc)} this month. Rent is ${inr(r)} and stock is ${inr(s)}. How much money is left?`, inc - r - s, "₹", `${r} + ${s} = ${r + s}, so ${inc} − ${r + s} = ${inc - r - s}.`, ["Add the expenses first.", "Then subtract them from the income."]); },
  saveweeks(L) { const { t, p } = whole(() => ({ t: pick(lv(L, [200, 300, 500, 600, 1000], [1000, 1500, 2000, 2500, 3000], [5000, 6000, 8000, 10000])), p: pick(lv(L, [20, 25, 50, 100], [50, 100, 125, 150, 200], [250, 400, 500, 600])) }), x => x.t % x.p === 0 && x.t > x.p), x = pick(["a new bicycle", "a tablet for your stall’s accounts", "a stall for the school fair"]);
    return P(`${inr(t)} ÷ ${inr(p)} a week: weeks`, `You want to save ${inr(t)} for ${x}. You put ${inr(p)} into your piggy bank every week. How many weeks will it take?`, t / p, "weeks", `${t} ÷ ${p} = ${t / p}.`, ["Weeks = goal ÷ saved each week."]); },
  share(L) { const n = pick(lv(L, [2, 3, 4, 5], [3, 4, 5, 6], [4, 5, 6, 8])), each = R(lv(L, 5, 20, 50), lv(L, 40, 100, 300), 5) * 10, total = each * n;
    return P(`${inr(total)} ÷ ${n} people`, `You and ${n - 1} friend${n > 2 ? "s" : ""} run a stall at the school fair and make ${inr(total)} profit together. You share it equally. How much does each person get?`, each, "₹", `${total} ÷ ${n} = ${each}.`, ["Divide the profit by the number of people."]); },
  growth(L) { const { old, p } = whole(() => ({ old: pick(lv(L, [50, 100, 200, 400, 500], [250, 500, 800, 1000], [1200, 2000, 2500, 5000])), p: pick(lv(L, [10, 20, 25, 50], [10, 20, 25, 40, 50, 75], [5, 15, 30, 35, 60, 80])) }), x => x.old * x.p % 100 === 0), nw = old + old * p / 100;
    return P(`Grew from ${inr(old)} to ${inr(nw)}: growth %`, `Your online shop’s sales grew from ${inr(old)} last month to ${inr(nw)} this month. By what percent did they grow?`, p, "%", `Increase ${nw - old} ÷ old ${old} × 100 = ${p}%.`, ["Find the increase first.", "Then increase ÷ old amount × 100."]); },
  /* ===== 60-lesson plan: more skills ===== */
  coins(L) { const cs = lv(L, [5, 1], [10, 5, 2], [10, 5, 2, 1]), n = cs.map(() => R(2, lv(L, 6, 8, 12))), tot = cs.reduce((s, c, i) => s + c * n[i], 0),
      txt = cs.map((c, i) => `${n[i]} coin${n[i] > 1 ? "s" : ""} of ${inr(c)}`).join(", ");
    return P(cs.map((c, i) => `${n[i]} × ${inr(c)}`).join(" + "), `You empty your piggy bank and find ${txt}. How much money is that in all?`, tot, "₹", `${cs.map((c, i) => `${n[i]} × ${c} = ${n[i] * c}`).join(", ")}. Add them: ${tot}.`, ["Work out each kind of coin, then add."]); },
  fewnotes(L) { const notes = lv(L, [100, 50, 10], [500, 100, 50, 20, 10], [500, 200, 100, 50, 20, 10]), amt = R(lv(L, 12, 30, 60), lv(L, 39, 99, 199)) * 10;
    let left = amt, cnt = 0; notes.forEach(n => { cnt += Math.floor(left / n); left %= n; });
    return P(`Fewest notes for ${inr(amt)}`, `A customer wants to pay exactly ${inr(amt)}. You have notes of ${notes.map(inr).join(", ")}. What is the fewest notes you can use?`, cnt, "notes", `Start with the biggest note that fits, then the next biggest. That uses ${cnt} notes.`, ["Use the biggest notes first.", "Then fill what is left with smaller notes."]); },
  round10(L) { const a = whole(() => R(lv(L, 12, 112, 123), lv(L, 98, 998, 997)), x => x % 10 !== 5 && (L < 3 || x % 100 !== 50)), u = L >= 3 ? 100 : 10, r = Math.round(a / u) * u, sc = scAny();
    return P(`Round ${inr(a)} to the nearest ${inr(u)}`, `${sc.at}, a price tag says ${inr(a)}. Round it to the nearest ${inr(u)} for a quick estimate.`, r, "₹", `${a} is closest to ${r}.`, [`Look at the ${u === 100 ? "tens" : "ones"} digit: 5 or more rounds up, less than 5 rounds down.`]); },
  saveper(L) { const x = pick(PACK), s = R(lv(L, 8, 15, 30), lv(L, 20, 40, 80), 5), n = R(3, lv(L, 5, 8, 12)), sv = pick(lv(L, [5, 10], [10, 15, 20], [20, 30, 40, 50])), p = n * s - sv, sc = pick([SC.super, SC.stationery, SC.online]);
    return P(`${n} × ${inr(s)} − ${inr(p)}`, `${sc.at}, a ${x} costs ${inr(s)} on its own. A pack of ${n} costs ${inr(p)}. How much do you save by buying the pack?`, sv, "₹", `${n} × ${s} = ${n * s}, and ${n * s} − ${p} = ${sv}.`, ["Find the cost of buying them one by one.", "Then subtract the pack price."]); },
  howmany(L) { const it = pick(SELL.concat(PACK)), pp = pick(lv(L, [5, 10, 20, 25], [15, 25, 40, 50], [35, 45, 60, 75])), k = R(2, lv(L, 9, 12, 16)), b = pp * k;
    return P(`${inr(b)} ÷ ${inr(pp)}`, `You have ${inr(b)} to spend. A ${it} costs ${inr(pp)}. How many can you buy?`, k, "", `${b} ÷ ${pp} = ${k}.`, ["Divide your money by the price of one."]); },
  cheapunit(L) { const x = pick(PACK), n1 = R(3, lv(L, 5, 8, 10)), n2 = n1 + R(1, 3), u1 = R(lv(L, 5, 10, 20), lv(L, 15, 30, 60), 5), u2 = u1 - pick([1, 2, 5].filter(d => d < u1)), sc = pick([SC.super, SC.stationery, SC.online]), sw = Math.random() < 0.5;
    const A = [n1, n1 * u1], B = [n2, n2 * u2];
    return P(`${inr(A[1])} ÷ ${A[0]} or ${inr(B[1])} ÷ ${B[0]}`, `${sc.at}, a pack of ${(sw ? B : A)[0]} ${x}s costs ${inr((sw ? B : A)[1])}. Another pack of ${(sw ? A : B)[0]} costs ${inr((sw ? A : B)[1])}. What is the price of ONE ${x} in the better deal (the cheaper one)?`, Math.min(u1, u2), "₹", `${A[1]} ÷ ${A[0]} = ${u1} and ${B[1]} ÷ ${B[0]} = ${u2}. The cheaper one is ${Math.min(u1, u2)}.`, ["Divide each pack price by its number of items.", "Compare the two prices of one."]); },
  dbl(L) { const m = lv(L, 2, 0.5, 4), x = m === 0.5 ? R(5, 99) * 2 : R(lv(L, 12, 12, 15), lv(L, 49, 49, 75)), sc = scAny(), it = pick(SC.canteen.pool).n;
    const q = m === 2 ? `${sc.at}, one ${it} costs ${inr(x)}. What do 2 of them cost?` : m === 0.5 ? `Two friends split a ${inr(x)} bill equally. How much does each pay?` : `A bus ticket costs ${inr(x)}. What do 4 tickets cost?`;
    return P(m === 2 ? `Double ${x}` : m === 0.5 ? `Half of ${x}` : `4 × ${x}`, q, x * m, "₹", m === 2 ? `Double ${x} is ${x * 2}.` : m === 0.5 ? `Half of ${x} is ${x / 2}.` : `Double ${x} twice: ${x * 2}, then ${x * 4}.`, m === 4 ? ["Double it, then double again."] : ["Think about doubling or halving in your head."]); },
  tens(L) { const x = R(2, lv(L, 9, 25, 45)), m = lv(L, 10, 100, 20), it = pick(PACK);
    return P(`${m} × ${inr(x)}`, `A shop orders ${m} ${it}s. Each costs ${inr(x)}. What is the total cost?`, x * m, "₹", m === 20 ? `Double ${x} is ${x * 2}, then ×10 is ${x * 20}.` : `Multiply ${x} by ${m}: ${x * m}.`, m === 20 ? ["×20 is “double it, then ×10”."] : ["To multiply by 10 or 100, shift the digits: add one or two zeros."]); },
  comp100(L) { const t = lv(L, 100, 100, 1000), s = t === 1000 ? R(5, 195) * 5 : R(lv(L, 2, 11, 11), lv(L, 18, 95, 95), lv(L, 2, 1, 1)) * (L === 1 ? 5 : 1);
    return P(`${inr(t)} − ${inr(s)}`, `Your budget is ${inr(t)} and you have already spent ${inr(s)}. How much is left?`, t - s, "₹", `${t} − ${s} = ${t - s}. (Count up from ${s} to ${t}.)`, ["Count up from what you spent to your budget."]); },
  markup(L) { const cp = R(lv(L, 20, 60, 120), lv(L, 90, 400, 900), 5), m = R(lv(L, 5, 10, 20), lv(L, 25, 60, 150), 5), x = pick(SELL);
    return P(`${inr(cp)} + ${inr(m)} markup`, `A shopkeeper buys a ${x} for ${inr(cp)} and adds a markup of ${inr(m)}. What is the selling price?`, cp + m, "₹", `${cp} + ${m} = ${cp + m}.`, ["Selling price = cost + markup."]); },
  dozen(L) { const u = R(lv(L, 3, 8, 12), lv(L, 15, 30, 60), lv(L, 1, 1, 2)), d = lv(L, 12, 12, 24), x = pick(["bananas", "eggs", "pencils", "bangles", "rakhis", "balloons"]);
    return P(`${inr(u * d)} ÷ ${d}`, `A wholesaler sells ${d} ${x} for ${inr(u * d)}. What does ONE cost?`, u, "₹", `${u * d} ÷ ${d} = ${u}.`, [`Divide the total by ${d}.`]); },
  dzprofit(L) { const u = R(lv(L, 5, 8, 12), lv(L, 15, 30, 60), 1), s = u + R(lv(L, 2, 3, 5), lv(L, 6, 12, 20), 1), n = lv(L, 12, 12, 24), x = pick(["notebooks", "toy cars", "keychains", "hair clips"]);
    return P(`${n} × ${inr(s)} − ${inr(u * n)}`, `You buy ${n} ${x} for ${inr(u * n)} and sell every one for ${inr(s)}. What is your total profit?`, n * s - u * n, "₹", `Sales: ${n} × ${s} = ${n * s}. Profit: ${n * s} − ${u * n} = ${n * s - u * n}.`, ["First find all the money you earn.", "Then subtract what you paid."]); },
  stockleft(L) { const o = R(lv(L, 30, 80, 150), lv(L, 80, 200, 400), 10), s1 = R(5, Math.round(o / 3), 5), s2 = R(5, Math.round(o / 4), 5), d = R(10, 60, 10), x = pick(["notebooks", "juice bottles", "biscuit packets", "pens", "T-shirts"]);
    const q = L === 1 ? `Your shop starts the day with ${o} ${x} and sells ${s1}. How many are left?` : L === 2 ? `You start with ${o} ${x}. You sell ${s1} in the morning and ${s2} in the evening. How many are left?` : `You start with ${o} ${x}, and ${d} more arrive from the wholesaler. You then sell ${s1 + s2}. How many are left?`;
    const a = L === 1 ? o - s1 : L === 2 ? o - s1 - s2 : o + d - s1 - s2;
    return P(L === 1 ? `${o} − ${s1}` : L === 2 ? `${o} − ${s1} − ${s2}` : `${o} + ${d} − ${s1 + s2}`, q, a, "", L === 3 ? `${o} + ${d} = ${o + d}, then ${o + d} − ${s1 + s2} = ${a}.` : `${o} take away what you sold leaves ${a}.`, ["Start with what you had.", "Take away what was sold and add what arrived."]); },
  restock(L) { const cap = R(lv(L, 20, 50, 100), lv(L, 50, 120, 300), 10), c = R(5, cap - 5, 5), x = pick(["water bottles", "packets of chips", "notebooks", "ice creams"]);
    return P(`${cap} − ${c}`, `Your fridge shelf holds ${cap} ${x}. Right now it has ${c}. How many must you add to fill it up?`, cap - c, "", `${cap} − ${c} = ${cap - c}.`, ["Subtract what is there from the full amount."]); },
  stockvalue(L) { const n = R(lv(L, 5, 10, 20), lv(L, 20, 50, 120), 5), c = R(lv(L, 5, 15, 30), lv(L, 20, 60, 120), 5), x = pick(SELL);
    return P(`${n} × ${inr(c)}`, `Your shop has ${n} ${x}s in stock. Each one cost you ${inr(c)}. What is the total value of your stock?`, n * c, "₹", `${n} × ${c} = ${n * c}.`, ["Multiply the number of items by the cost of one."]); },
  makecost(L) { const n = pick(lv(L, [4, 5, 10], [6, 8, 12, 20], [15, 24, 30, 40])), u = R(lv(L, 3, 5, 8), lv(L, 12, 20, 35), 1), x = pick(["cookies", "samosas", "laddoos", "cupcakes", "bracelets"]);
    return P(`${inr(u * n)} ÷ ${n}`, `Ingredients for ${n} ${x} cost ${inr(u * n)} in all. What does each one cost to make?`, u, "₹", `${u * n} ÷ ${n} = ${u}.`, ["Divide the total cost by how many you made."]); },
  pricetarget(L) { const n = pick(lv(L, [4, 5, 10], [10, 20, 25], [20, 25, 40])), c = R(lv(L, 10, 20, 30), lv(L, 30, 60, 100), 5), g = n * pick(lv(L, [2, 3, 5], [5, 8, 10], [10, 15, 20])), x = pick(["candles", "paintings", "soaps", "greeting cards"]);
    return P(`${inr(c)} + ${inr(g)} ÷ ${n}`, `You make ${n} ${x} that cost ${inr(c)} each. You want ${inr(g)} profit altogether. What price should you charge for each one?`, c + g / n, "₹", `Profit on each: ${g} ÷ ${n} = ${g / n}. Price: ${c} + ${g / n} = ${c + g / n}.`, ["Split the profit you want between all the items.", "Add that to the cost of one."]); },
  dayprofit(L) { const e = R(lv(L, 3, 6, 12), lv(L, 8, 15, 30), 1) * 100, a = R(lv(L, 100, 150, 300), Math.round(e * 0.5), 10), b = L === 1 ? 0 : R(50, lv(L, 100, 150, 300), 10), p = e - a - b;
    return P(L === 1 ? `${inr(e)} − ${inr(a)}` : `${inr(e)} − ${inr(a)} − ${inr(b)}`, `Your stall earned ${inr(e)} today. You spent ${inr(a)} on stock${b ? ` and ${inr(b)} on a helper` : ""}. What was your profit for the day?`, p, "₹", `${e} − ${a}${b ? " − " + b : ""} = ${p}.`, ["Profit = money in − money out."]); },
  weekprofit(L) { const a = R(lv(L, 50, 100, 200), lv(L, 300, 500, 900), 10), b = R(lv(L, 50, 100, 200), lv(L, 300, 500, 900), 10), l = R(lv(L, 20, 40, 80), lv(L, 90, 150, 250), 10);
    return P(`${a} + ${b} − ${l}`, `You made a profit of ${inr(a)} on Monday and ${inr(b)} on Tuesday. On Wednesday it rained and you made a loss of ${inr(l)}. What is your total profit for the three days?`, a + b - l, "₹", `${a} + ${b} = ${a + b}, then take away the loss: ${a + b} − ${l} = ${a + b - l}.`, ["Add the profits first.", "A loss is taken away."]); },
  profitper(L) { const n = pick(lv(L, [4, 5, 10], [8, 12, 20, 25], [30, 40, 50])), p = R(lv(L, 3, 5, 10), lv(L, 15, 25, 40), 1), x = pick(SELL);
    return P(`${inr(p * n)} ÷ ${n}`, `You sold ${n} ${x}s and made a total profit of ${inr(p * n)}. How much profit did you make on each one?`, p, "₹", `${p * n} ÷ ${n} = ${p}.`, ["Divide the total profit by the number sold."]); },
  freeship(L) { const T = pick(lv(L, [299, 499], [499, 799, 999], [999, 1499, 1999])), c = T - R(lv(L, 20, 40, 90), lv(L, 190, 290, 590), 1);
    return P(`${inr(T)} − ${inr(c)}`, `An online shop gives free delivery on orders above ${inr(T)}. Your cart is ${inr(c)}. How much more must you add to get free delivery?`, T - c, "₹", `${T} − ${c} = ${T - c}.`, ["Subtract your cart total from the free-delivery amount."]); },
  coupon(L) { const c = R(lv(L, 3, 6, 10), lv(L, 9, 20, 40), 1) * 50, d = pick(lv(L, [20, 30, 50], [50, 75, 100], [100, 125, 150])), f = pick([40, 50, 60]), x = pick(["pair of shoes", "backpack", "headphones", "board game", "water bottle"]);
    return P(`${inr(c)} − ${inr(d)} + ${inr(f)}`, `You add a ${x} worth ${inr(c)} to your cart. A coupon takes ${inr(d)} off, and delivery costs ${inr(f)}. What do you pay in all?`, c - d + f, "₹", `${c} − ${d} = ${c - d}, then add delivery: ${c - d + f}.`, ["Take off the coupon first.", "Then add the delivery fee."]); },
  cashback(L) { const c = R(lv(L, 2, 4, 8), lv(L, 8, 20, 40), 1) * 100, mode = L === 1 ? 0 : 1, pc = pick(lv(L, [10], [10, 5], [5, 10, 20])), k = mode ? c * pc / 100 : pick([20, 30, 50]), x = pick(["recharge", "grocery order", "online order", "shopping bill"]);
    return P(mode ? `${inr(c)} − ${pc}% cashback` : `${inr(c)} − ${inr(k)} cashback`, `You pay ${inr(c)} for a ${x} and the app gives you ${mode ? pc + "% " : inr(k) + " "}cashback. What is the real cost after cashback?`, c - k, "₹", mode ? `${pc}% of ${c} = ${k}, so ${c} − ${k} = ${c - k}.` : `${c} − ${k} = ${c - k}.`, mode ? ["Find the cashback first.", "Then take it off what you paid."] : ["Take the cashback off what you paid."]); },
  bogo(L) { const p = pick(lv(L, [20, 30, 50], [60, 80, 100, 120], [150, 200, 250])), n = pick(lv(L, [4, 6], [6, 8, 10], [8, 12, 16])), x = pick(["T-shirt", "ice cream", "notebook", "pizza", "burger"]);
    return P(`${n / 2} × ${inr(p)}`, `A shop has “Buy 1 Get 1 Free” on ${x}s that cost ${inr(p)} each. You want ${n}. How much do you pay?`, n / 2 * p, "₹", `You pay for half of them: ${n / 2} × ${p} = ${n / 2 * p}.`, ["Every second one is free, so you pay for half."]); },
  combo(L) { const a = R(lv(L, 60, 100, 150), lv(L, 120, 200, 300), 10), b = R(lv(L, 30, 50, 80), lv(L, 60, 100, 150), 10), c = R(lv(L, 20, 40, 50), lv(L, 40, 80, 100), 10), k = pick(lv(L, [10, 20], [20, 30, 40], [40, 50, 60])), m = pick([["burger", "fries", "cold drink"], ["pizza", "garlic bread", "cola"], ["wrap", "chips", "juice"]]);
    return P(`${a} + ${b} + ${c} − ${a + b + c - k}`, `A ${m[0]} costs ${inr(a)}, ${m[1]} costs ${inr(b)} and a ${m[2]} costs ${inr(c)}. The combo meal of all three costs ${inr(a + b + c - k)}. How much do you save by buying the combo?`, k, "₹", `Separately: ${a} + ${b} + ${c} = ${a + b + c}. Combo: ${a + b + c - k}. You save ${k}.`, ["Add the three prices separately.", "Subtract the combo price."]); },
  second50(L) { const p = pick(lv(L, [40, 60, 80], [100, 120, 160, 200], [250, 300, 400])), pairs = lv(L, 1, 1, 2), x = pick(["T-shirt", "kurta", "pair of socks", "cap"]);
    return P(`${inr(p)} + half of ${inr(p)}`, `A shop sells ${x}s at ${inr(p)} each, with the second one at half price. You buy ${pairs * 2}. How much do you pay?`, pairs * (p + p / 2), "₹", `One pair: ${p} + ${p / 2} = ${p + p / 2}.${pairs > 1 ? ` Two pairs: ${2 * (p + p / 2)}.` : ""}`, ["Find the price of one pair first."]); },
  betteroffer(L) { const M = pick(lv(L, [200, 400, 500], [500, 800, 1000], [1000, 1500, 2000])), pc = pick(lv(L, [10, 20], [20, 25, 50], [20, 25, 30, 40])), pa = M * pc / 100, f = pa + pick([-1, 1]) * pick([10, 20, 30, 50]), x = pick(["pair of shoes", "school bag", "tablet cover", "jacket"]);
    const A = M - pa, B = M - f;
    return P(`${pc}% off ${inr(M)} or ${inr(f)} off`, `A ${x} has an MRP of ${inr(M)}. Shop A offers ${pc}% off. Shop B offers ${inr(f)} off. What is the lowest price you can pay?`, Math.min(A, B), "₹", `Shop A: ${M} − ${pa} = ${A}. Shop B: ${M} − ${f} = ${B}. The lower price is ${Math.min(A, B)}.`, ["Work out the price in each shop.", "Then pick the lower one."]); },
  discpct(L) { const M = pick(lv(L, [100, 200, 500], [200, 400, 500, 800], [500, 1000, 1500, 2000])), p = pick(lv(L, [10, 20, 50], [10, 20, 25, 50], [10, 15, 20, 25, 30, 40])), S = M - M * p / 100, x = pick(["T-shirt", "pair of jeans", "toy", "backpack"]);
    return P(`MRP ${inr(M)}, sale ${inr(S)}`, `A ${x} has an MRP of ${inr(M)} but is on sale for ${inr(S)}. What percent discount is that?`, p, "%", `Discount = ${M} − ${S} = ${M - S}. ${M - S} ÷ ${M} × 100 = ${p}%.`, ["Find the discount in rupees first.", "Then discount ÷ MRP × 100."]); },
  wage(L) { const r = pick(lv(L, [20, 30, 40, 50], [60, 75, 80, 100], [120, 150, 175, 200])), h = R(lv(L, 2, 4, 6), lv(L, 6, 9, 12), 1), w = pick(["helper", "delivery boy", "cashier", "baker’s assistant"]);
    return P(`${h} × ${inr(r)}`, `A ${w} at your shop is paid ${inr(r)} per hour. He works ${h} hours. How much do you pay him?`, r * h, "₹", `${h} × ${r} = ${r * h}.`, ["Hours × pay per hour."]); },
  hours(L) { const s = R(8, 11), e = R(lv(L, 12, 3, 4), lv(L, 12, 8, 9)), pm = e < 12 ? e + 12 : e, br = L === 3 ? 1 : 0, h = pm - s - br, fmtT = (t) => (t === 12 ? "12 noon" : t > 12 ? (t - 12) + " PM" : t + " AM");
    return P(`${fmtT(s)} to ${fmtT(pm)}${br ? " (1 hour break)" : ""}`, `Your helper starts at ${fmtT(s)} and finishes at ${fmtT(pm)}${br ? ", with a 1-hour lunch break that is not paid" : ""}. How many hours does he work?`, h, "hours", `From ${fmtT(s)} to ${fmtT(pm)} is ${pm - s} hours${br ? `, minus the 1-hour break = ${h}` : ""}.`, ["Count the hours from the start to the finish.", "Use 24-hour thinking: 1 PM is 13 o’clock."]); },
  payroll(L) { const n = R(2, lv(L, 3, 4, 6)), d = pick(lv(L, [100, 150, 200], [200, 250, 300], [300, 350, 400, 500])), days = L === 1 ? 1 : R(3, lv(L, 3, 6, 7));
    return P(`${n} × ${inr(d)}${days > 1 ? " × " + days : ""}`, `You have ${n} helpers. Each is paid ${inr(d)} a day${days > 1 ? ` and works ${days} days this week` : ""}. What is your total wage bill${days > 1 ? " for the week" : " for the day"}?`, n * d * days, "₹", `${n} × ${d}${days > 1 ? " × " + days : ""} = ${n * d * days}.`, ["Multiply the helpers by the pay, then by the days."]); },
  spoil(L) { const n = pick(lv(L, [20, 30, 50], [60, 80, 100], [100, 200, 400])), pc = pick([10, 20, 25]), s = L === 3 ? n * pc / 100 : R(2, Math.round(n / 5), 1), x = pick(["bananas", "tomatoes", "bread loaves", "milk packets", "mangoes"]);
    return P(L === 3 ? `${n} − ${pc}% of ${n}` : `${n} − ${s}`, L === 3 ? `A vendor buys ${n} ${x}. ${pc}% spoil before they can be sold. How many are still good to sell?` : `A vendor buys ${n} ${x} and ${s} spoil. How many are still good to sell?`, n - s, "", L === 3 ? `${pc}% of ${n} = ${s}, so ${n} − ${s} = ${n - s}.` : `${n} − ${s} = ${n - s}.`, L === 3 ? ["Find the spoiled number with the percent.", "Then subtract."] : ["Take away the spoiled ones."]); },
  lostmoney(L) { const s = R(2, lv(L, 8, 15, 25), 1), c = R(lv(L, 5, 10, 20), lv(L, 20, 40, 80), 5), x = pick(["tomatoes", "bread loaves", "ice creams", "flowers", "cakes"]);
    return P(`${s} × ${inr(c)}`, `${s} ${x} spoiled before they were sold. Each one cost you ${inr(c)}. How much money did you lose?`, s * c, "₹", `${s} × ${c} = ${s * c}.`, ["Spoiled items × cost of one."]); },
  boxes(L) { const k = pick(lv(L, [6, 10, 12], [12, 20, 24], [24, 30, 36, 48])), b = R(3, lv(L, 8, 12, 20)), x = pick(["mangoes", "water bottles", "eggs", "notebooks", "toys"]);
    return P(`${k * b} ÷ ${k}`, `You need ${k * b} ${x}. They come in boxes of ${k}. How many boxes must you order?`, b, "boxes", `${k * b} ÷ ${k} = ${b}.`, ["Divide what you need by what is in each box."]); },
  elec(L) { const u = R(lv(L, 20, 50, 100), lv(L, 90, 250, 500), 10), r = pick(lv(L, [5, 6, 8, 10], [7, 8, 9, 10], [6, 7, 8, 9, 11])), b = L === 3 ? pick([50, 100, 150]) : 0;
    return P(`${u} × ${inr(r)}${b ? " + " + inr(b) : ""}`, `Your shop used ${u} units of electricity this month. Each unit costs ${inr(r)}${b ? ` and there is a fixed charge of ${inr(b)}` : ""}. What is the bill?`, u * r + b, "₹", `${u} × ${r} = ${u * r}${b ? `, plus ${b} = ${u * r + b}` : ""}.`, ["Units × price per unit.", b ? "Then add the fixed charge." : "That is the bill."]); },
  splitbill(L) { const n = pick(lv(L, [2, 3, 4], [4, 5, 6], [6, 8, 10])), e = R(lv(L, 100, 250, 500), lv(L, 400, 900, 1500), 50), x = pick(["rent for a shared shop", "electricity bill", "stall fee at the fair", "cost of a big order"]);
    return P(`${inr(e * n)} ÷ ${n}`, `${n} friends share the ${x} of ${inr(e * n)} equally. How much does each person pay?`, e, "₹", `${e * n} ÷ ${n} = ${e}.`, ["Divide the total by the number of people."]); },
  weekly4(L) { const w = R(lv(L, 2, 4, 8), lv(L, 8, 16, 30), 1) * 50, wk = lv(L, 4, 4, 13), t = wk === 13 ? "three months (13 weeks)" : "a month (4 weeks)";
    return P(`${wk} × ${inr(w)}`, `You pay ${inr(w)} every week for packing material. How much is that for ${t}?`, w * wk, "₹", `${wk} × ${w} = ${w * wk}.`, ["Multiply the weekly cost by the number of weeks."]); },
  unitmargin(L) { const p = R(lv(L, 20, 50, 100), lv(L, 60, 150, 300), 5), v = R(Math.round(p * 0.3 / 5) * 5, Math.round(p * 0.8 / 5) * 5, 5), x = pick(["samosa", "cake", "t-shirt", "lunch box", "greeting card"]);
    return P(`${inr(p)} − ${inr(v)}`, `You sell a ${x} for ${inr(p)}. It costs ${inr(v)} to make. How much do you earn on each one, before rent?`, p - v, "₹", `${p} − ${v} = ${p - v}.`, ["Selling price − cost to make."]); },
  targetprofit(L) { const m = pick(lv(L, [5, 10], [10, 20, 25], [25, 40, 50])), k = R(lv(L, 10, 20, 30), lv(L, 40, 80, 120), 5), g = m * R(lv(L, 5, 10, 20), lv(L, 20, 40, 60), 5), f = m * k;
    return P(`(${inr(f)} + ${inr(g)}) ÷ ${inr(m)}`, `Your shop’s rent is ${inr(f)}. You earn ${inr(m)} on each item sold. How many must you sell to pay the rent AND earn ${inr(g)} profit?`, (f + g) / m, "items", `You need ${f} + ${g} = ${f + g}. Then ${f + g} ÷ ${m} = ${(f + g) / m}.`, ["Add the rent and the profit you want.", "Divide by what you earn on each item."]); },
  belowbe(L) { const m = pick(lv(L, [5, 10], [10, 20, 25], [20, 25, 40])), k = R(lv(L, 10, 20, 30), lv(L, 40, 80, 100), 5), f = m * k, s = R(Math.round(k / 4), k - 2, 1);
    return P(`${inr(f)} − ${s} × ${inr(m)}`, `Your daily cost is ${inr(f)}. You earn ${inr(m)} on each item. Today you only sold ${s}. How much did you lose today?`, f - s * m, "₹", `You earned ${s} × ${m} = ${s * m}. Loss = ${f} − ${s * m} = ${f - s * m}.`, ["Find what you earned.", "Subtract it from your cost."]); },
  bundle(L) { const p = pick(lv(L, [20, 40, 50], [50, 100, 120], [100, 150, 200])), n = lv(L, 3, 3, 5), pc = lv(L, 10, 10, 20), k = p * n * pc / 100, x = pick(["notebooks", "greeting cards", "soaps", "candles", "pens"]);
    return P(`${n} × ${inr(p)} − ${pc}%`, `You sell ${x} for ${inr(p)} each. A bundle of ${n} gets ${pc}% off the total. What is the bundle price?`, p * n - k, "₹", `${n} × ${p} = ${p * n}. ${pc}% of that is ${k}. ${p * n} − ${k} = ${p * n - k}.`, ["Find the total first.", "Take the discount off."]); },
  charm(L) { const t = R(lv(L, 1, 2, 3), lv(L, 5, 8, 12), 1), n = R(2, lv(L, 4, 6, 9)), p = t * 100 - 1, x = pick(["T-shirt", "story book", "toy", "bag"]);
    return P(`${n} × ${inr(p)}`, `A shop prices every ${x} at ${inr(p)} instead of ${inr(p + 1)} to look cheaper. You buy ${n}. What is the total price?`, n * p, "₹", `Each is ${p + 1} − 1. So ${n} × ${p + 1} = ${n * (p + 1)}, minus ${n} = ${n * p}.`, [`Think: ${n} × ${p + 1}, then subtract ${n}.`]); },
  forecast(L) { const a = R(lv(L, 2, 4, 8), lv(L, 8, 15, 30), 1) * 100, d = lv(L, 7, 14, 30);
    return P(`${d} × ${inr(a)}`, `Your shop sells ${inr(a)} on an average day. If that continues, how much will it sell in ${d} days?`, a * d, "₹", `${d} × ${a} = ${a * d}.`, ["Average per day × number of days."]); },
  nextweek(L) { const S = pick(lv(L, [1000, 2000, 4000], [2000, 3000, 5000], [4000, 6000, 8000, 10000])), p = pick(lv(L, [10, 20], [10, 20, 25], [5, 10, 15, 25])), x = pick(["online shop", "bakery", "stall", "bookshop"]);
    return P(`${inr(S)} + ${p}%`, `Your ${x} sold ${inr(S)} this week. You expect ${p}% more next week. How much do you expect to sell next week?`, S + S * p / 100, "₹", `${p}% of ${S} = ${S * p / 100}, so ${S} + ${S * p / 100} = ${S + S * p / 100}.`, ["Find the extra amount, then add it to this week."]); },
  festival(L) { const S = R(lv(L, 2, 4, 6), lv(L, 8, 15, 25), 1) * 500, k = lv(L, 2, 3, 1.5), x = pick(["sweet shop", "toy shop", "clothes stall", "flower stall"]), f = pick(["Diwali", "Eid", "Christmas", "Rakhi", "Ganesh Chaturthi"]);
    return P(`${k} × ${inr(S)}`, `A normal week at your ${x} brings in ${inr(S)}. During the ${f} week you sell ${k === 1.5 ? "one and a half times" : k + " times"} as much. How much is that?`, S * k, "₹", `${k} × ${S} = ${S * k}.`, k === 1.5 ? ["One and a half times = the amount plus half of it."] : ["Multiply the normal week by the number of times."]); },
  startup(L) { const a = R(lv(L, 20, 50, 100), lv(L, 50, 120, 300), 10) * 10, b = R(lv(L, 20, 50, 100), lv(L, 60, 150, 300), 10) * 10, c = R(lv(L, 5, 10, 20), lv(L, 20, 50, 100), 5) * 10, x = pick(["bakery", "bookshop", "juice bar", "gift shop"]);
    return P(`${a} + ${b} + ${c}`, `To open your ${x} you need ${inr(a)} for the shop set-up, ${inr(b)} for the first stock and ${inr(c)} for a signboard. What is your total start-up cost?`, a + b + c, "₹", `${a} + ${b} + ${c} = ${a + b + c}.`, ["Add all three amounts."]); },
  payback(L) { const d = pick(lv(L, [100, 200, 250], [150, 200, 300, 500], [250, 400, 500, 800])), k = R(lv(L, 10, 15, 20), lv(L, 30, 40, 60), 5), C = d * k;
    return P(`${inr(C)} ÷ ${inr(d)}`, `You spent ${inr(C)} to open your shop. It earns ${inr(d)} profit a day. How many days until you have earned your start-up money back?`, k, "days", `${C} ÷ ${d} = ${k}.`, ["Start-up cost ÷ profit per day."]); },
  investor(L) { const P0 = pick(lv(L, [1000, 2000, 5000], [2000, 5000, 8000, 10000], [10000, 20000, 25000])), pc = pick(lv(L, [10, 20, 50], [10, 20, 25, 50], [5, 10, 15, 20, 25, 30]));
    return P(`${pc}% of ${inr(P0)}`, `An investor helped you start your business and gets ${pc}% of the monthly profit. This month the profit is ${inr(P0)}. How much does the investor get?`, P0 * pc / 100, "₹", `${pc}% of ${P0} = ${P0 * pc / 100}.`, [`Find ${pc}% of the profit.`]); }
};

// three answer choices, one correct
function options(p) {
  const a = p.ans, base = Math.max(1, Math.round(a * 0.1));
  let c = [a + 5, a - 5, a + 10, a - 10, a + base, a - base, a * 2, Math.round(a / 2), a + 1, a - 1, a + 20, a - 20];
  c = shuffle(c.filter((v, i) => v > 0 && v !== a && c.indexOf(v) === i));
  const picks = c.slice(0, 2);
  const all = shuffle([a].concat(picks));
  return { opts: all.map(v => fmt(v, p.unit)), ans: all.indexOf(a) };
}

// "which calculation is wrong?": two correct statements and one wrong
function spot(id, L) {
  const ps = [];
  for (let t = 0; ps.length < 3; t++) { const p = G[id](L); if (t > 200 || !ps.some(x => x.expr === p.expr)) ps.push(p); }
  const wrongSet = options(ps[2]);
  const wrongStr = wrongSet.opts.filter((o, i) => i !== wrongSet.ans)[0];
  const st = [
    { t: `${ps[0].expr} = ${fmt(ps[0].ans, ps[0].unit)}`, bad: false },
    { t: `${ps[1].expr} = ${fmt(ps[1].ans, ps[1].unit)}`, bad: false },
    { t: `${ps[2].expr} = ${wrongStr}`, bad: true }
  ];
  const order = shuffle(st);
  return { opts: order.map(s => s.t), ans: order.findIndex(s => s.bad),
           why: `The right answer is ${fmt(ps[2].ans, ps[2].unit)}. ${ps[2].why}`, hint: ps[2].hint };
}

root.MATHS = {
  has: id => typeof G[id] === "function",
  gen: (id, L) => G[id](L || 1),
  options, spot, fmt, inr,
  add: more => Object.assign(G, more),                            // maths2.js adds the generators for lessons 31 to 60
  lib: { R, pick, shuffle, inr, lv, whole, P },
  pair(id, L) { const p = G[id](L || 1); return { a: p.expr, b: fmt(p.ans, p.unit) }; }
};
if (typeof module !== "undefined" && module.exports) { module.exports = root.MATHS; require("./maths2.js"); }
})(typeof window !== "undefined" ? window : globalThis);
