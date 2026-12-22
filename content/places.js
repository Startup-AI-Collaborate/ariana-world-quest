"use strict";
/*
  World Explorer: the places taught inside Love English lessons 31 to 59 (four a lesson).
  Each place goes into her English review boxes with the unit id "place:<id>", so states and capitals come back like words do.
  c(id, name, emoji, map, lat, lon, capital, note)  a state, union territory or country with its capital
  f(id, name, emoji, map, lat, lon, clue, note)     anything else; the clue finishes "Which of these is ...?"
  map: "in" = the India outline, "w" = the world outline (public/maps.js). For a state, lat/lon is roughly its middle.
  Only steady facts: no populations, no rankings that change, no current affairs.
*/
const PLACES = {};
const c = (id, name, emoji, map, lat, lon, cap, note) => { PLACES[id] = { id, name, emoji, map, lat, lon, cap, note }; };
const f = (id, name, emoji, map, lat, lon, clue, note) => { PLACES[id] = { id, name, emoji, map, lat, lon, clue, note }; };

// ---- India: 28 states and 8 union territories ----
c("jk", "Jammu and Kashmir", "🏔️", "in", 33.6, 75.2, "Srinagar and Jammu", "It has two capitals: Srinagar in summer and Jammu in winter.");
c("ladakh", "Ladakh", "🐐", "in", 34.2, 77.9, "Leh", "A high, cold desert with blue lakes and old monasteries.");
c("himachal", "Himachal Pradesh", "🍎", "in", 31.8, 77.3, "Shimla", "Famous for apples, snow and mountain valleys.");
c("punjab", "Punjab", "🌾", "in", 30.9, 75.3, "Chandigarh", "Its name means “five rivers”. It shares its capital with Haryana.");
c("haryana", "Haryana", "🐄", "in", 29.2, 76.1, "Chandigarh", "A farming state that shares its capital with Punjab.");
f("chandigarh", "Chandigarh", "🌳", "in", 30.74, 76.78, "a planned city that is the capital of two states", "A union territory, and the capital of both Punjab and Haryana.");
c("uttarakhand", "Uttarakhand", "⛰️", "in", 30.1, 79.2, "Dehradun", "The rivers Ganga and Yamuna begin in its mountains.");
c("delhi", "Delhi", "🏛️", "in", 28.6, 77.2, "New Delhi", "New Delhi is also the capital of the whole of India.");
c("up", "Uttar Pradesh", "🕌", "in", 27.0, 80.7, "Lucknow", "The Taj Mahal and the ghats of Varanasi are in this state.");
c("mp", "Madhya Pradesh", "🐅", "in", 23.5, 78.3, "Bhopal", "Its name means “middle land”. It has many tiger reserves.");
c("chhattisgarh", "Chhattisgarh", "🌳", "in", 21.3, 82.0, "Raipur", "A green state of forests, rice fields and waterfalls.");
c("rajasthan", "Rajasthan", "🐪", "in", 26.6, 73.8, "Jaipur", "The largest state in India by area, home of the Thar Desert.");
c("gujarat", "Gujarat", "🦁", "in", 22.7, 71.6, "Gandhinagar", "Wild Asiatic lions live in its Gir forest.");
c("maharashtra", "Maharashtra", "🏙️", "in", 19.4, 76.1, "Mumbai", "The caves of Ajanta and Ellora are in this state.");
c("goa", "Goa", "🏖️", "in", 15.4, 74.0, "Panaji", "India’s smallest state by area, famous for its beaches.");
c("dnhdd", "Dadra and Nagar Haveli and Daman and Diu", "⛵", "in", 20.3, 72.9, "Daman", "Small pieces of land near Gujarat, joined into one union territory in 2020.");
c("karnataka", "Karnataka", "☕", "in", 14.7, 76.2, "Bengaluru", "Famous for coffee, sandalwood and the ruins of Hampi.");
c("kerala", "Keralam (Kerala)", "🥥", "in", 10.3, 76.4, "Thiruvananthapuram", "Officially renamed Keralam in 2026. Many books and maps still say Kerala.");
c("tamilnadu", "Tamil Nadu", "🛕", "in", 11.0, 78.4, "Chennai", "Famous for tall temple gateways and Bharatanatyam dance.");
f("puducherry", "Puducherry", "🚲", "in", 11.93, 79.83, "a seaside union territory with old French streets", "It was once a French town. Its capital is also called Puducherry.");
c("andhra", "Andhra Pradesh", "🌶️", "in", 15.6, 79.6, "Amaravati", "Famous for spicy food and Kuchipudi dance.");
c("telangana", "Telangana", "💎", "in", 17.9, 79.1, "Hyderabad", "It became a separate state in 2014.");
c("lakshadweep", "Lakshadweep", "🐠", "in", 10.57, 72.64, "Kavaratti", "Tiny coral islands in the Arabian Sea.");
c("andaman", "Andaman and Nicobar Islands", "🏝️", "in", 11.7, 92.75, "Sri Vijaya Puram", "The capital was called Port Blair until 2024.");
c("bihar", "Bihar", "📚", "in", 25.6, 85.6, "Patna", "The old university of Nalanda stood here.");
c("jharkhand", "Jharkhand", "⛏️", "in", 23.5, 85.3, "Ranchi", "Its name means “land of forests”. It is rich in minerals.");
c("odisha", "Odisha", "🐢", "in", 20.5, 84.4, "Bhubaneswar", "Olive ridley sea turtles come to its beaches to lay eggs.");
c("westbengal", "West Bengal", "🍬", "in", 23.3, 87.8, "Kolkata", "It stretches from the Himalayas to the sea.");
c("assam", "Assam", "🦏", "in", 26.2, 92.4, "Dispur", "Famous for tea and one-horned rhinos. Dispur is part of Guwahati.");
c("arunachal", "Arunachal Pradesh", "🌄", "in", 28.0, 94.7, "Itanagar", "Its name means “land of the dawn-lit mountains”.");
c("nagaland", "Nagaland", "🎏", "in", 26.1, 94.5, "Kohima", "Famous for its Hornbill Festival every December.");
c("manipur", "Manipur", "🩰", "in", 24.6, 93.8, "Imphal", "Loktak Lake here has floating islands of plants.");
c("mizoram", "Mizoram", "🎋", "in", 23.2, 92.8, "Aizawl", "A hilly state full of bamboo forests.");
c("tripura", "Tripura", "🏯", "in", 23.7, 91.7, "Agartala", "Its Neermahal palace stands in the middle of a lake.");
c("meghalaya", "Meghalaya", "☁️", "in", 25.5, 91.2, "Shillong", "Its name means “home of the clouds”.");
c("sikkim", "Sikkim", "🏔️", "in", 27.6, 88.5, "Gangtok", "Kanchenjunga, India’s highest mountain, is on its border.");
// great rivers
f("ganga", "Ganga", "🏞️", "in", 25.5, 83.0, "a river from the Himalayas that flows through Varanasi to the Bay of Bengal", "It is India’s national river.");
f("yamuna", "Yamuna", "🌉", "in", 28.0, 77.6, "the river that flows past Delhi and the Taj Mahal", "It joins the Ganga at Prayagraj.");
f("brahmaputra", "Brahmaputra", "🛶", "in", 26.4, 92.0, "the wide river that flows through Assam", "It begins in Tibet, where it is called the Yarlung Tsangpo.");
f("godavari", "Godavari", "🌊", "in", 18.8, 78.0, "the longest river of south India", "It begins near Nashik and flows east to the Bay of Bengal.");
// mountains of India
f("himalayas", "Himalayas", "🏔️", "in", 30.9, 79.6, "the snowy mountains along the north of India", "They are the highest mountains in the world.");
f("wghats", "Western Ghats", "🌧️", "in", 13.6, 75.0, "the rainy hills near India’s west coast", "They catch the monsoon clouds from the Arabian Sea.");
f("eghats", "Eastern Ghats", "⛰️", "in", 17.6, 82.3, "the broken line of hills near India’s east coast", "Rivers such as the Godavari have cut right through them.");
f("aravalli", "Aravalli", "🪨", "in", 25.0, 73.6, "the very old hills of Rajasthan", "They are among the oldest mountains in the world.");
// landscapes
f("thar", "Thar Desert", "🐪", "in", 27.0, 71.2, "the sandy desert in the west of Rajasthan", "Days are very hot here, but nights can be cold.");
f("deccan", "Deccan Plateau", "🌋", "in", 17.6, 76.8, "the high, flat land in the middle of south India", "Long ago, lava from volcanoes made much of its black soil.");
f("konkan", "Konkan coast", "🥭", "in", 17.0, 73.4, "the narrow green coast south of Mumbai", "It is famous for Alphonso mangoes.");
f("sundarbans", "Sundarbans delta", "🐅", "in", 21.9, 88.9, "the mangrove forest where the Ganga meets the sea", "Its tigers are good swimmers.");
// heritage places
f("agra", "Agra", "🕌", "in", 27.2, 78.0, "the city of the Taj Mahal", "Shah Jahan built the Taj Mahal in memory of Mumtaz Mahal.");
f("hampi", "Hampi", "🛕", "in", 15.33, 76.46, "the ruined capital of the Vijayanagara empire", "A famous stone chariot stands here.");
f("konark", "Konark", "☀️", "in", 19.89, 86.09, "the home of a temple shaped like the Sun’s chariot", "Its great stone wheels are taller than a grown-up.");
f("khajuraho", "Khajuraho", "🗿", "in", 24.85, 79.93, "a group of carved temples in Madhya Pradesh", "They were built about a thousand years ago.");

// ---- India's neighbours ----
c("nepal", "Nepal", "🏔️", "w", 28.0, 84.0, "Kathmandu", "Mount Everest stands on its border with China.");
c("bhutan", "Bhutan", "🐉", "w", 27.4, 90.5, "Thimphu", "People there call it the Land of the Thunder Dragon.");
c("bangladesh", "Bangladesh", "🐅", "w", 23.6, 90.0, "Dhaka", "A land of great rivers. Its main language is Bengali.");
c("srilanka", "Sri Lanka", "🍵", "w", 7.6, 80.7, "Sri Jayawardenepura Kotte", "Kotte is the official capital, right beside the big city of Colombo.");
c("pakistan", "Pakistan", "⛰️", "w", 30.0, 69.5, "Islamabad", "The river Indus flows through it to the Arabian Sea.");
c("china", "China", "🐼", "w", 35.0, 103.0, "Beijing", "Home of the Great Wall and the giant panda.");
c("myanmar", "Myanmar", "🛕", "w", 21.0, 96.0, "Naypyidaw", "The capital moved here from Yangon in the 2000s.");
c("maldives", "Maldives", "🏝️", "w", 4.2, 73.5, "Malé", "A country of low coral islands in the Indian Ocean.");
// ---- continents and oceans ----
f("asia", "Asia", "🌏", "w", 45, 90, "the biggest continent", "India, China and Japan are all in Asia.");
f("africa", "Africa", "🦒", "w", 5, 21, "the continent of the Sahara Desert and the Nile", "It has more than fifty countries.");
f("europe", "Europe", "🏰", "w", 50, 20, "the continent of France, Italy and Germany", "The Alps are its most famous mountains.");
f("australia", "Australia (continent)", "🦘", "w", -25, 134, "the smallest continent", "Kangaroos and koalas live in the wild here.");
f("namerica", "North America", "🍁", "w", 45, -100, "the continent of Canada, the USA and Mexico", "The Grand Canyon is here.");
f("samerica", "South America", "🦜", "w", -15, -60, "the continent of the Amazon rainforest", "The Andes run all the way down its west side.");
f("antarctica", "Antarctica", "🐧", "w", -80, 20, "the coldest continent, covered in ice", "No one lives there for ever. Scientists come and go.");
f("pacific", "Pacific Ocean", "🌊", "w", 0, -150, "the biggest ocean", "It covers more of the Earth than all the land put together.");
f("atlantic", "Atlantic Ocean", "🚢", "w", 15, -40, "the ocean between the Americas and Africa", "It is the second biggest ocean.");
f("indian", "Indian Ocean", "🐋", "w", -20, 78, "the ocean south of India", "It is the only ocean named after a country.");
f("arctic", "Arctic Ocean", "🐻‍❄️", "w", 84, 0, "the smallest ocean, around the North Pole", "Much of it is covered in floating sea ice.");
f("southern", "Southern Ocean", "🧊", "w", -62, 110, "the ocean around Antarctica", "Whales come here to feed on tiny krill.");
// ---- world capitals ----
c("japan", "Japan", "🗻", "w", 36.5, 138.5, "Tokyo", "A country of islands. Mount Fuji is its highest mountain.");
c("thailand", "Thailand", "🛺", "w", 15.5, 101.0, "Bangkok", "Bangkok is famous for its canals and golden temples.");
f("singapore", "Singapore", "🌴", "w", 1.35, 103.8, "a country that is also a single city", "It is so small that the whole country is one city.");
c("uae", "United Arab Emirates", "🏜️", "w", 24.0, 54.3, "Abu Dhabi", "Dubai is its biggest city, but Abu Dhabi is the capital.");
c("uk", "United Kingdom", "☂️", "w", 53.5, -1.8, "London", "The river Thames flows through London.");
c("france", "France", "🥐", "w", 46.6, 2.4, "Paris", "The Eiffel Tower stands beside the river Seine.");
c("italy", "Italy", "🍝", "w", 42.5, 12.8, "Rome", "On a map, Italy looks like a tall boot.");
c("germany", "Germany", "🥨", "w", 51.1, 10.4, "Berlin", "The river Rhine flows through its west.");
c("egypt", "Egypt", "🐫", "w", 26.6, 30.0, "Cairo", "The pyramids of Giza stand close to Cairo.");
c("kenya", "Kenya", "🦓", "w", 0.5, 37.9, "Nairobi", "The equator passes through this country.");
c("nigeria", "Nigeria", "🥁", "w", 9.4, 8.2, "Abuja", "Lagos is its biggest city, but Abuja is the capital.");
c("ghana", "Ghana", "🍫", "w", 7.9, -1.2, "Accra", "Cocoa, the bean that makes chocolate, grows here.");
c("usa", "United States", "🗽", "w", 39.5, -98.5, "Washington, D.C.", "New York is bigger, but Washington, D.C. is the capital.");
c("canada", "Canada", "🍁", "w", 57.0, -106.0, "Ottawa", "The second-largest country in the world by area.");
c("brazil", "Brazil", "⚽", "w", -10.5, -52.0, "Brasília", "Its capital was planned to look like an aeroplane or a bird from above.");
c("mexico", "Mexico", "🌮", "w", 23.5, -102.0, "Mexico City", "Its capital was built where the Aztec city of Tenochtitlan stood.");
c("aus", "Australia (country)", "🐨", "w", -25, 134, "Canberra", "Sydney is bigger, but Canberra is the capital.");
c("newzealand", "New Zealand", "🐑", "w", -42.0, 173.0, "Wellington", "Its national bird, the kiwi, cannot fly.");
c("argentina", "Argentina", "💃", "w", -35.5, -65.5, "Buenos Aires", "The dance called tango began around here.");
c("russia", "Russia", "🪆", "w", 60.0, 90.0, "Moscow", "The largest country in the world by area.");
// great rivers and mountains of the world
f("nile", "Nile", "🐊", "w", 21.0, 31.5, "the great river that flows through Egypt", "It flows north, into the Mediterranean Sea.");
f("amazon", "Amazon", "🐬", "w", -3.2, -60.0, "the great river of South America", "It carries more water than any other river. Pink dolphins live in it.");
f("yangtze", "Yangtze", "🚣", "w", 30.5, 111.0, "the longest river in Asia", "It flows across China to the sea near Shanghai.");
f("mississippi", "Mississippi", "🛳️", "w", 35.0, -90.3, "the great river that flows south through the USA", "It reaches the sea in the Gulf of Mexico.");
f("everest", "Mount Everest", "🏔️", "w", 27.99, 86.93, "the highest mountain above sea level", "In Nepal it is called Sagarmatha.");
f("kilimanjaro", "Kilimanjaro", "🌋", "w", -3.07, 37.35, "the highest mountain in Africa", "It is a sleeping volcano in Tanzania.");
f("alps", "Alps", "🎿", "w", 46.2, 9.5, "the snowy mountains of Europe", "They cross France, Switzerland, Italy and Austria.");
f("andes", "Andes", "🦙", "w", -18.0, -68.5, "the longest line of mountains on land", "They run down the whole west side of South America.");

const IDS = {
  31: ["jk", "ladakh", "himachal", "punjab"], 32: ["haryana", "chandigarh", "uttarakhand", "delhi"], 33: ["up", "mp", "chhattisgarh", "rajasthan"],
  34: ["gujarat", "maharashtra", "goa", "dnhdd"], 35: ["karnataka", "kerala", "tamilnadu", "puducherry"],
  37: ["andhra", "telangana", "lakshadweep", "andaman"], 38: ["bihar", "jharkhand", "odisha", "westbengal"], 39: ["assam", "arunachal", "nagaland", "manipur"],
  40: ["mizoram", "tripura", "meghalaya", "sikkim"], 41: ["ganga", "yamuna", "brahmaputra", "godavari"],
  43: ["nepal", "bhutan", "bangladesh", "srilanka"], 44: ["pakistan", "china", "myanmar", "maldives"], 45: ["himalayas", "wghats", "eghats", "aravalli"],
  46: ["thar", "deccan", "konkan", "sundarbans"], 47: ["agra", "hampi", "konark", "khajuraho"],
  49: ["asia", "africa", "europe", "australia"], 50: ["namerica", "samerica", "antarctica", "pacific"], 51: ["atlantic", "indian", "arctic", "southern"],
  52: ["japan", "thailand", "singapore", "uae"], 53: ["uk", "france", "italy", "germany"],
  55: ["egypt", "kenya", "nigeria", "ghana"], 56: ["usa", "canada", "brazil", "mexico"], 57: ["aus", "newzealand", "argentina", "russia"],
  58: ["nile", "amazon", "yangtze", "mississippi"], 59: ["everest", "kilimanjaro", "alps", "andes"]
};

const str = (v, n) => typeof v === "string" && v.trim().length > 0 && v.length <= n;
function validatePlace(p) {
  const e = [];
  if (!p || !/^[a-z]+$/.test(p.id || "")) return ["id"];
  if (!str(p.name, 50)) e.push("name");
  if (!str(p.emoji, 12)) e.push("emoji");
  if (!["in", "w"].includes(p.map)) e.push("map");
  if (!(Math.abs(p.lat) <= 90) || !(Math.abs(p.lon) <= 180)) e.push("lat/lon");
  if (p.map === "in" && !(p.lat > 6 && p.lat < 37.5 && p.lon > 68 && p.lon < 97.5)) e.push("not inside the India map");
  if (!!p.cap === !!p.clue) e.push("needs a capital or a clue, not both");
  if (p.cap && !str(p.cap, 40)) e.push("cap");
  if (p.clue && !str(p.clue, 90)) e.push("clue");
  if (!str(p.note, 100)) e.push("note");
  return e;
}
// what the vault and the warm-up show for a place
const meanOf = p => (p.cap ? p.cap : p.clue);
module.exports = { PLACES, IDS, validatePlace, meanOf };
