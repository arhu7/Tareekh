// The scenario tree.
//
// Level 0 (roots): the 60 hand-written alternate outcomes in choices.js.
// Levels 1-3: every outcome opens a follow-up decision a few years later, with
// three options; every option opens another decision, three levels deep.
//
//   60 roots x (3 + 9 + 27) = 2,340 follow-up scenarios, 1,620 complete paths.
//
// Follow-up decisions are drawn from the dilemma library below. Each one is
// written as a template and adapted to its branch: the era (early, high or
// late empire), who rules in that branch, the capital, a region, a rival and a
// port, and the "tone" of the previous choice (a war tends to lead to
// questions about the victorious generals, a debased coin to famine and revolt).
// Everything is deterministic: the same path always gives the same scenario.

const fx = ([treasury, territory, stability]) => ({ treasury, territory, stability });

// d(id, eras, follows, title, prompt, options)
// eras: E = 1526-1604, H = 1605-1706, L = 1707-1857
// follows: tones of the previous choice that make this dilemma likely next
// option: [key, name, label, title, description, [treasury, territory, stability], tone, epilogue]
const d = (id, eras, follows, title, prompt, options) => ({ id, eras, follows, title, prompt, options });

export const DILEMMAS = [
  d("generals", "EHL", ["war"], "The Victorious Generals", "{Ruler}'s commanders come home from {region} and demand their reward.", [
    ["fiefs", "The Warlord Fiefs", "Grant them hereditary estates", "Generals Win Hereditary Estates in {region}", "{Ruler} buys their loyalty with land the crown can never take back. The army is content; the treasury is not.", [-6, 4, 2], "fracture", "The generals' grandsons rule {region} as princes in all but name."],
    ["rotate", "The Rotating Command", "Rotate them and pay them in cash", "{Ruler} Rotates the Victorious Generals", "Commanders are moved every three years and paid from the treasury, so none can put down roots in a province.", [-4, 0, 6], "reform", "No general ever becomes a kingmaker, and the crown pays dearly for the privilege."],
    ["onward", "The Endless Campaign", "Send them straight into a new war", "The Army Marches on {rival}", "Rather than let the veterans sit idle, {ruler} points them at {rival}. Plunder pays the army, for now.", [5, 7, -6], "war", "War becomes the empire's way of paying its debts, and the debts keep growing."],
  ]),
  d("famine", "EHL", ["gold", "war", "fracture"], "Famine in {region}", "The monsoon fails over {region}. Grain prices triple and villages begin to empty.", [
    ["granaries", "The Granary Mercy", "Open the imperial granaries", "{Ruler} Opens the Granaries of {region}", "Free kitchens feed the province and its land revenue is forgiven for a year.", [-7, 0, 8], "reform", "{Region} remembers the year the crown fed it, and stays loyal for generations."],
    ["collect", "The Iron Collection", "Collect the revenue anyway", "Revenue Collected in Starving {region}", "The collectors take the full assessment. Families flee and bands of desperate men take to the roads.", [5, 0, -9], "gold", "The fields of {region} lie half-empty for a generation."],
    ["resettle", "The Great Resettlement", "Move the hungry to new land", "Famine Refugees Settled on Crown Land", "{Ruler} grants waste land, seed and oxen to families who walk from {region} to the river valleys.", [-3, 3, 3], "reform", "The resettled villages become some of the most loyal subjects in the empire."],
  ]),
  d("heir", "EHL", ["reform", "diplomacy", "culture"], "The Question of the Heir", "{Ruler}'s sons are grown men now, and each of them commands an army.", [
    ["eldest", "The Law of the Eldest", "Make the eldest son heir by law", "{Ruler} Proclaims the Law of the Eldest", "Succession by the eldest son is proclaimed, ending the old custom that any prince may fight for the throne.", [0, 0, 10], "reform", "Without wars of succession, the crown passes peacefully for a century."],
    ["prove", "The Princes' Contest", "Let each prince prove himself", "Each Prince Given a Province to Rule", "Every son is sent to govern a frontier. The best administrator will inherit; the rest must wait.", [3, 4, -4], "war", "The princes compete in good government, then go to war anyway when the throne falls vacant."],
    ["sealed", "The Sealed Will", "Choose in secret and seal the will", "{Ruler}'s Sealed Will", "The heir's name is kept in a sealed testament. The court spends years guessing, and every prince builds a faction.", [0, 0, -7], "fracture", "The seal is broken over a deathbed, and so is the peace."],
  ]),
  d("europeans", "HL", ["gold", "culture"], "Ships at {port}", "European traders ask for permission to build a walled trading post at {port}.", [
    ["customs", "The Customs Wall", "Allow it, with heavy customs duties", "Trading Post Permitted at {port}, Heavily Taxed", "The foreigners may trade, but they pay three times the usual duty and may not build walls or keep soldiers.", [6, 0, 2], "gold", "European trade enriches the crown without ever arming the traders."],
    ["expel", "The Closed Coast", "Refuse, and expel the traders", "Europeans Expelled from {port}", "{Ruler} orders the foreign warehouses shut. Trade falls, but no foreign flag flies on the empire's soil.", [-6, 0, 3], "diplomacy", "The ports stay in Indian hands, and so does a slower, poorer trade."],
    ["arsenal", "The Borrowed Arsenal", "Hire their gunners and shipwrights", "European Gunners Enter Imperial Service", "The crown pays foreign engineers to cast cannon and build ships at {port}.", [-4, 3, 4], "war", "The empire's arsenal catches up with Europe's a century early."],
  ]),
  d("faiths", "EHL", ["faith", "fracture", "culture"], "A Quarrel of Faiths", "In {capital}, clerics and temple priests quarrel over a new temple built beside an old mosque.", [
    ["both", "The Twin Sanctuaries", "Protect both places of worship", "{Ruler} Protects Temple and Mosque Alike", "Both buildings are placed under imperial guard, and their keepers are given stipends from the treasury.", [-2, 0, 8], "faith", "Tolerance becomes the habit of the empire, not just the policy of one ruler."],
    ["orthodox", "The Orthodox Turn", "Side with the orthodox clergy", "The Clergy Gain the {Rank}'s Ear", "The ulema are given new powers over law and appointments. Many Hindu nobles quietly leave the court.", [2, 0, -8], "faith", "The court grows narrower, and its enemies grow more numerous."],
    ["debate", "The Great Debate", "Hold a public debate", "A Debate of Faiths in {capital}", "Scholars of every faith argue before the {rank}. Their speeches are copied and read across the empire.", [-1, 0, 5], "culture", "The debates of {capital} are still quoted in the empire's schools."],
  ]),
  d("mint", "EHL", ["gold", "war"], "The Silver Shortage", "Silver is short, and the mint masters propose mixing copper into the rupee.", [
    ["debase", "The Thin Rupee", "Debase the coin", "The Mint Debases the Silver Rupee", "The new coins carry less silver. The crown pays its debts easily, and prices begin to climb.", [7, 0, -6], "gold", "Rising prices eat away the soldiers' pay, and then their loyalty."],
    ["pure", "The Honest Coin", "Keep the coin pure and cut spending", "{Ruler} Keeps the Rupee Pure", "Building works stop and the court tightens its belt, but the rupee stays the soundest coin in Asia.", [-3, 0, 6], "reform", "Merchants from Persia to Java trust the Mughal rupee above gold."],
    ["mines", "The Silver Hills", "Open new mines in {region}", "Imperial Mines Opened in {region}", "Prospectors and engineers are sent into the hills of {region} to dig for new silver.", [5, 1, -1], "gold", "Mining towns spring up across {region}, rough and rich."],
  ]),
  d("revolt", "EHL", ["fracture", "gold"], "Revolt in {region}", "The governor of {region} stops sending revenue to {capital} and calls himself king.", [
    ["ride", "The Emperor's Ride", "March against him in person", "{Ruler} Crushes the Revolt in {region}", "The {rank} leads the army in person. Within a season the rebel governor is in chains in {capital}.", [-5, 4, 4], "war", "No governor dares withhold the revenue while the {rank} still rides to war."],
    ["pardon", "The Pardoned Governor", "Negotiate and pardon him", "The Governor of {region} Pardoned", "He keeps his post in return for half the old revenue and a son sent to court as a hostage.", [-2, 0, 2], "diplomacy", "{Region} stays in the empire, on its own terms."],
    ["release", "The Shedding of {region}", "Let {region} go", "{Region} Breaks Away", "{Ruler} decides the province costs more to hold than it pays. {Region} becomes an independent kingdom.", [2, -8, -3], "fracture", "Other governors watch {region} leave, and begin to make plans of their own."],
  ]),
  d("road", "EHL", ["reform", "gold"], "The Grand Road", "Engineers propose rebuilding the great road from {capital} to {region}.", [
    ["sarais", "The Road of Sarais", "Build the road, with rest-houses", "A Road of Rest-Houses to {region}", "A paved road, with wells, shade trees and a rest-house every day's march, links {capital} to {region}.", [-5, 2, 6], "reform", "Couriers cross the empire in days instead of weeks, and so does its authority."],
    ["dak", "The Imperial Post", "Build a relay of post riders instead", "The Imperial Post Riders", "Relay stations of fast horsemen carry letters and orders across the empire.", [-2, 0, 5], "reform", "The {rank} hears of every revolt before it can spread."],
    ["forts", "The Fortress Line", "Spend it on fortresses", "A Chain of Forts to {region}", "Stone forts rise at every river crossing. Trade still crawls, but armies can hold the route.", [-4, 3, 2], "war", "The forts outlast the dynasty and become the backbone of later kingdoms."],
  ]),
  d("passes", "EH", ["war", "diplomacy"], "Raiders at the Passes", "Uzbek horsemen cross the Hindu Kush and threaten Kabul.", [
    ["samarkand", "The Timurid Dream", "Strike back and march on Samarkand", "{Ruler} Marches on Samarkand", "The old dream of the Timurid homeland is revived, and a great army crosses the mountains.", [-9, 5, -5], "war", "Central Asian adventures drain the treasury, as they always have."],
    ["kabul", "The Kabul Wall", "Fortify Kabul and hold the line", "Kabul Fortified as the Empire's Gate", "The {rank} garrisons Kabul and pays the Afghan tribes to guard the passes.", [-4, 1, 5], "diplomacy", "The passes stay shut, and the northwest stays quiet."],
    ["marriage", "The Steppe Marriage", "Make peace through a royal marriage", "A Mughal-Uzbek Marriage Alliance", "A prince marries an Uzbek princess, and the frontier becomes a family affair.", [0, 0, 4], "diplomacy", "Uzbek and Mughal cousins trade horses rather than raids."],
  ]),
  d("deccan", "H", ["war", "gold"], "The Southern Frontier", "The Deccan sultans offer a yearly tribute if the imperial armies go home.", [
    ["tribute", "The Tributary South", "Accept the tribute", "The Deccan Sultans Pay Tribute", "Bijapur and Golconda send gold and elephants every year and keep their thrones.", [5, 0, 4], "diplomacy", "The south pays and stays free, and the empire's armies stay at home."],
    ["annex", "The Southern Conquest", "Refuse, and annex the south", "Imperial Armies Annex the Deccan", "After years of siege, Bijapur and Golconda fall and become imperial provinces.", [-6, 9, -6], "war", "The empire reaches its greatest size, and carries its heaviest burden."],
    ["share", "The Southern Partition", "Divide the south with the Marathas", "The Deccan Divided with the Marathas", "The Maratha chiefs take the western hills, the empire takes the plateau, and both sign the treaty.", [1, 3, 3], "diplomacy", "Two powers share the Deccan, warily, for a hundred years."],
  ]),
  d("jagirs", "EHL", ["war", "fracture", "gold"], "Not Enough Land", "There is no longer enough land to pay every noble the salary his rank promises.", [
    ["cut", "The Lean Court", "Cut the nobles' ranks", "{Ruler} Cuts the Nobles' Ranks", "Hundreds of officers are demoted. The treasury recovers, and the court fills with resentment.", [5, 0, -5], "reform", "A smaller, poorer nobility serves the crown, sullenly."],
    ["conquer", "Land for the Lords", "Conquer new land to hand out", "A War to Pay the Nobles", "The army is sent against {rival} so that new land can be shared among the waiting nobles.", [-3, 6, -2], "war", "The empire grows because it must, and stops growing when it can't."],
    ["salary", "The Salaried Nobility", "Pay them in cash from customs", "Nobles Paid from the Treasury", "Instead of land, nobles receive cash salaries from the customs houses and the mint.", [-6, 0, 5], "reform", "Nobles without estates have no power base, and no reason to rebel."],
  ]),
  d("atelier", "EHL", ["culture", "reform", "gold"], "The Royal Workshops", "The {rank} must decide what the imperial painters and scribes will work on next.", [
    ["chronicle", "The Painted Chronicle", "A great illustrated history", "The Painted Chronicle of {Ruler}", "Hundreds of artists spend ten years on an illustrated history of the reign, copied for every province.", [-3, 0, 4], "culture", "Generations learn the empire's story from its pictures."],
    ["sciences", "The House of Translation", "Translate the sciences", "The House of Translation Opens", "Sanskrit, Arabic and Greek works on medicine, astronomy and mathematics are translated into Persian.", [-3, 0, 3], "culture", "Physicians across the empire work from the same shared books."],
    ["close", "The Silent Studios", "Close the workshops to save money", "The Imperial Workshops Closed", "The painters are dismissed. Some find new patrons at provincial courts; many never paint again.", [4, 0, -2], "gold", "The great age of imperial painting ends early."],
  ]),
  d("plague", "EHL", ["fracture", "war", "gold"], "Plague in {capital}", "Plague breaks out in the crowded quarters of {capital}.", [
    ["move", "The Wandering Court", "Move the court out of the city", "The Court Flees {capital}", "The {rank} and the nobles move to tent camps in the hills. The city is left to fend for itself.", [-3, 0, -3], "fracture", "The people of {capital} never quite forgive the court that ran."],
    ["quarantine", "The Shut Gates", "Quarantine the city", "{Capital} Placed Under Quarantine", "The city gates are closed, the sick are moved to camps and physicians are paid by the crown.", [-4, 0, 4], "reform", "The plague is contained, and the physicians' methods are written into law."],
    ["endure", "The Endured Plague", "Pray, and carry on as usual", "Prayers for {capital}", "Mosques and temples hold prayers for the city. The court stays, and the plague runs its course.", [0, 0, -5], "faith", "A third of {capital} dies, and the city takes a generation to recover."],
  ]),
  d("rajputs", "EH", ["diplomacy", "war"], "The Rajput Houses", "The Rajput kings ask for higher ranks at court and a greater share of command.", [
    ["raise", "The Rajput Partnership", "Raise them to the highest ranks", "Rajput Kings Raised to the Highest Ranks", "Rajput princes now command whole armies and govern great provinces.", [0, 2, 7], "diplomacy", "The Rajputs become the empire's sword arm, and its strongest pillar."],
    ["refuse", "The Rajput Breach", "Refuse, and demand tribute", "{Ruler} Demands Tribute from Rajputana", "The Rajput envoys leave the court in anger, and the forts of Rajputana close their gates.", [4, -2, -7], "war", "Rajputana becomes the empire's most stubborn enemy."],
    ["marry", "The Bound Houses", "Bind them with royal marriages", "Royal Marriages with the Rajput Houses", "Princes and princesses of both houses marry, and the next generation is born half-Rajput.", [0, 1, 5], "diplomacy", "Mughal and Rajput become a single ruling family."],
  ]),
  d("pirates", "HL", ["gold", "faith"], "The Pirate Coast", "Pirates seize a pilgrim ship bound for Mecca, carrying the {rank}'s own cargo.", [
    ["fleet", "The Admiralty of {port}", "Build a war fleet at {port}", "A War Fleet Built at {port}", "Shipwrights at {port} build heavy galleys and the {rank} appoints an admiral.", [-6, 1, 3], "war", "The empire becomes a sea power, and its pilgrims sail safely."],
    ["escort", "The Hired Escort", "Pay Europeans to escort the ships", "European Escorts for the Pilgrim Fleet", "European warships are paid to guard the pilgrim fleet, and grow used to being needed.", [-3, 0, 1], "diplomacy", "The sea lanes are safe, but someone else holds them."],
    ["ban", "The Closed Sea", "Stop the sea pilgrimage", "The Sea Pilgrimage Halted", "Pilgrims must take the long land route through Persia. The clergy are furious.", [2, 0, -4], "faith", "The empire turns its back on the sea for good."],
  ]),
  d("newcity", "EHL", ["culture", "gold", "reform"], "A New Capital?", "The architects present plans for a new royal city on the river.", [
    ["build", "The River Capital", "Build the new city", "A New Capital Rises on the River", "Gardens, mosques and palaces of red sandstone rise in ten years. The court moves in with great ceremony.", [-8, 0, 4], "culture", "The new city becomes the jewel of the empire, and the most expensive."],
    ["expand", "The Greater {capital}", "Expand {capital} instead", "{Capital} Doubled in Size", "New quarters, markets and water channels double the size of {capital}.", [-4, 0, 3], "culture", "{Capital} grows into one of the largest cities in the world."],
    ["canals", "The Canal Country", "Spend the money on canals", "Canals Dug Instead of Palaces", "The money goes into irrigation canals, and the harvests of the surrounding plains double.", [-4, 0, 5], "reform", "The canals feed the empire long after the palaces would have crumbled."],
  ]),
  d("marathas", "HL", ["war", "fracture"], "The Maratha Riders", "Maratha cavalry raid as far as the gates of {region}.", [
    ["chauth", "The Quarter Share", "Pay them a quarter of the revenue", "The Marathas Granted a Quarter Share", "The Marathas may collect a quarter of the revenue of the south, if they stop raiding.", [-5, 0, 4], "diplomacy", "Peace is bought, at a price that rises every year."],
    ["hunt", "The Hill War", "Hunt them down in the hills", "War in the Western Hills", "Imperial armies chase the Maratha horsemen through the hills for years, rarely catching them.", [-6, 1, -4], "war", "The hill war never ends; it only moves."],
    ["enlist", "The Maratha Nobles", "Make their chiefs imperial nobles", "Maratha Chiefs Given Imperial Ranks", "The Maratha chiefs receive high ranks and estates, and their cavalry rides under the imperial banner.", [-2, 2, 5], "diplomacy", "The finest light cavalry in India fights for the empire, not against it."],
  ]),
  d("company", "L", ["gold", "fracture", "diplomacy"], "The Company's Offer", "The East India Company offers to pay the {rank}'s debts in return for the right to collect the revenue of {region}.", [
    ["accept", "The Diwani of {region}", "Accept the offer", "The Company Gains the Revenue of {region}", "The debts vanish overnight. Company collectors and Company soldiers arrive in {region}.", [8, -6, -4], "fracture", "What begins as a tax contract ends as a conquest."],
    ["refuse", "The Refused Diwani", "Refuse it", "{Ruler} Refuses the Company", "The {rank} sends the envoys away. The debts remain, but so does {region}.", [-3, 0, 3], "diplomacy", "The Company must look elsewhere for its kingdom."],
    ["rivals", "The Rival Companies", "Play the French against the English", "French and English Bid Against Each Other", "Both companies are invited to bid. Each pays more to keep the other out.", [3, 0, -2], "diplomacy", "The Europeans fight each other, and the {rank} collects from both."],
  ]),
  d("durrani", "L", ["war", "fracture"], "The Afghan Invasion", "Ahmad Shah Durrani crosses the Indus with an Afghan army.", [
    ["coalition", "The Grand Coalition", "Unite with the Marathas against him", "A Grand Coalition Against Durrani", "Mughal, Maratha and Rajput armies march together for the first time.", [-4, 2, 5], "war", "Old enemies stand side by side, and the northwest is held."],
    ["ransom", "The Second Ransom", "Pay him to go home", "Durrani Paid to Withdraw", "The treasury is emptied once again to buy off an invader.", [-9, 0, -3], "gold", "Every raider now knows that Delhi pays."],
    ["cede", "The Punjab Ceded", "Give him the Punjab", "The Punjab Ceded to Durrani", "The {rank} signs the Punjab away to save Delhi.", [0, -7, 2], "fracture", "The empire shrinks to the Gangetic plain."],
  ]),
  d("army", "HL", ["war", "reform"], "The Old Army", "The imperial cavalry looks outdated. Officers propose a new army of drilled infantry.", [
    ["infantry", "The New Model Army", "Train musket infantry", "Drilled Infantry Regiments Raised", "Regiments of musketeers are trained in volley fire and paid every month, on time.", [-6, 2, 4], "war", "The empire fields an army that can stand against any in Asia."],
    ["guns", "The Great Guns", "Keep the cavalry, buy more cannon", "A Great Artillery Park", "The {rank} buys the biggest guns in India, and the cavalry stays as it was.", [-4, 1, 2], "war", "The guns win sieges; the battles are another matter."],
    ["hire", "The Hired Swords", "Hire mercenary regiments", "Mercenary Regiments Hired", "Foreign-officered mercenaries are hired by the season. They fight well, for whoever pays.", [-5, 2, -3], "fracture", "The empire's defence belongs to whoever pays the most."],
  ]),
  d("schools", "EHL", ["reform", "culture", "faith"], "Schools of the Empire", "Scholars ask the {rank} to found schools across the provinces.", [
    ["madrasas", "The Provincial Schools", "Found a school in every province", "An Imperial School in Every Province", "Schools teaching Persian, mathematics and law open in every provincial capital.", [-4, 0, 5], "reform", "A generation of trained officials runs the empire's offices."],
    ["observatories", "The Star Towers", "Build observatories instead", "Observatories Built in {capital} and {region}", "Astronomers chart the heavens and correct the calendar.", [-3, 0, 3], "culture", "The empire's astronomers are consulted from Istanbul to Beijing."],
    ["leave", "Learning Left to Faith", "Leave learning to mosques and temples", "No New Schools Founded", "The {rank} keeps the money. Learning stays in the hands of religious foundations.", [2, 0, 0], "faith", "Learning stays local, and so does loyalty."],
  ]),
  d("plot", "EHL", ["fracture", "war"], "The Conspiracy", "Spies uncover a plot among the nobles of {capital} to depose {ruler}.", [
    ["purge", "The Purge of {capital}", "Execute the plotters in public", "Plotters Executed in {capital}", "The conspirators are executed before the palace gate, and their estates are seized.", [3, 0, -4], "fracture", "Fear keeps the court quiet, but never loyal."],
    ["exile", "The Quiet Exiles", "Exile them quietly", "Plotters Quietly Exiled to Mecca", "The plotters are sent on pilgrimage to Mecca and told never to return.", [0, 0, 3], "diplomacy", "The court learns that mercy can be a weapon."],
    ["turn", "The Web of Informers", "Turn the plotters into informers", "The Plotters Turned into Spies", "The conspirators keep their posts and report on everyone else.", [0, 0, 4], "reform", "Nothing is said in {capital} that the {rank} does not hear."],
  ]),
  d("bankers", "EHL", ["gold", "war"], "The Merchant Princes", "Gujarati and Armenian merchant houses offer to lend the crown a fortune.", [
    ["borrow", "The Bankers' Empire", "Borrow, and build", "{Ruler} Borrows from the Merchant Houses", "The loan pays for roads, forts and the army's arrears. The interest is steep.", [6, 0, -2], "gold", "The empire runs on credit, and its bankers become its masters."],
    ["tax", "The Merchant Tax", "Tax them instead", "A New Tax on the Merchant Houses", "The merchants pay a heavy new tax, and quietly move their money to the ports.", [4, 0, -4], "gold", "Capital flees to the coast, where the Europeans welcome it."],
    ["partner", "The Imperial Trading House", "Make them partners in a royal trading company", "The Imperial Trading House Founded", "Merchants and crown share the profits of a royal trading company with ships at {port}.", [5, 0, 2], "reform", "An Indian trading company rivals the European ones on every sea."],
  ]),
  d("river", "EHL", ["reform", "fracture"], "The River Moves", "Floods change the course of the great river, ruining the fields and harbour of {region}.", [
    ["embank", "The Great Embankment", "Build embankments to hold the river", "The Great Embankment of {region}", "Thousands of labourers build earthen walls along the river for twenty miles.", [-5, 0, 5], "reform", "The embankments hold for two hundred years."],
    ["move", "The New River Town", "Move the town to the new channel", "{Region}'s Town Rebuilt on the New Channel", "The market and harbour are rebuilt beside the river's new course.", [-3, 0, 1], "reform", "A new town grows up, and the old one becomes a ruin."],
    ["abandon", "The Lost Valley", "Abandon the flooded land", "The Flooded Lands Abandoned", "The crown writes off the flooded district. Its people scatter.", [0, -2, -4], "fracture", "The valley returns to forest and swamp."],
  ]),
  d("saint", "EHL", ["faith", "culture"], "The Wandering Saint", "A wandering saint draws vast crowds of Hindus and Muslims who call him a living prophet.", [
    ["honour", "The Saint's Blessing", "Honour him at court", "The Saint Honoured at the Court of {Ruler}", "The {rank} visits the saint barefoot and endows his shrine with villages.", [0, 0, 6], "faith", "The saint's shrine becomes a meeting place for every faith in the empire."],
    ["arrest", "The Silenced Saint", "Arrest him as a troublemaker", "The Wandering Saint Arrested", "The saint is imprisoned in a fort. His followers gather outside, singing, every night.", [0, 0, -6], "faith", "The imprisoned saint becomes more powerful than the free one ever was."],
    ["ignore", "The Saint of the Roads", "Ignore him", "The Saint Left to Wander", "The court pays no attention, and the saint's songs spread along the trade roads.", [0, 0, 1], "faith", "His songs are still sung in the villages long after the court is forgotten."],
  ]),
  d("vacant", "EHL", ["fracture", "war"], "The Throne Is Vacant", "{Ruler} dies suddenly, leaving no clear heir.", [
    ["council", "The Council of Nobles", "Let a council of nobles choose", "A Council of Nobles Chooses the Emperor", "The great nobles meet in the audience hall and choose the most capable prince.", [0, 0, 4], "reform", "Emperors are chosen, not born, and the choice is usually good."],
    ["war", "The War of Brothers", "Let the princes fight for it", "War of Succession After {Ruler}", "Three princes march on {capital}. The winner takes a throne surrounded by ruins.", [-6, -2, -9], "war", "Every succession becomes a civil war, as it always was."],
    ["regent", "The Queen Mother's Regency", "Let the queen mother rule as regent", "The Queen Mother Rules as Regent", "The late ruler's widow governs from behind a screen until the young heir comes of age.", [0, 0, 2], "diplomacy", "A steady hand guides the empire through a dangerous decade."],
  ]),
  d("kandahar", "EH", ["war", "diplomacy"], "The Shah's Envoy", "An envoy of the Safavid Shah arrives and demands the fortress of Kandahar.", [
    ["cede", "Kandahar Ceded", "Hand over Kandahar", "Kandahar Given to Persia", "The {rank} gives up the fortress in return for friendship with Persia.", [0, -3, 4], "diplomacy", "Persia becomes a friend, and Kandahar is never missed."],
    ["war", "The Kandahar War", "Refuse, and prepare for war", "The War for Kandahar", "Persian and Mughal armies besiege the fortress in turn for years.", [-7, 2, -3], "war", "Kandahar changes hands four times and ruins both treasuries."],
    ["silk", "The Silk Treaty", "Offer a trade treaty instead", "The Silk and Indigo Treaty with Persia", "Mughal indigo and Persian silk trade duty-free, and the question of Kandahar is quietly dropped.", [5, 0, 2], "gold", "Caravans grow longer than armies on the road to Isfahan."],
  ]),
  d("survey", "EHL", ["reform", "gold"], "The Great Survey", "Surveyors propose to measure every village field in the empire.", [
    ["full", "The Measured Empire", "Measure everything", "Every Field in the Empire Measured", "Survey teams with chains and rods measure every field and record its harvest.", [-4, 0, 6], "reform", "Taxes become fair and predictable, and revenue grows every year."],
    ["partial", "The Partial Survey", "Measure only the richest provinces", "The Richest Provinces Surveyed", "Only the most fertile plains are measured; the rest pay by custom.", [-1, 0, 2], "reform", "Half the empire is taxed by the rod, half by the word of local chiefs."],
    ["chiefs", "The Chiefs' Word", "Trust the local chiefs instead", "Local Chiefs Collect the Revenue", "The survey is cancelled, and local chiefs collect the revenue as they see fit.", [2, 0, -4], "fracture", "The chiefs grow rich, and then grow independent."],
  ]),
  d("bengal", "HL", ["gold", "fracture"], "The Wealth of Bengal", "Bengal now sends more silver to the treasury than all the other provinces together.", [
    ["prince", "The Prince of Bengal", "Send a royal prince to govern it", "A Royal Prince Governs Bengal", "A prince of the blood takes charge of Bengal, answerable only to the {rank}.", [0, 0, 3], "reform", "Bengal stays firmly tied to the throne."],
    ["nawab", "The Hereditary Nawab", "Hand it to a hereditary governor", "Bengal Becomes a Hereditary Governorship", "A powerful noble family receives Bengal for good, in return for a fixed yearly payment.", [3, 0, -4], "fracture", "The nawabs of Bengal become kings in everything but name."],
    ["weavers", "The Weavers' Province", "Reinvest in Bengal's weavers", "Royal Workshops for the Weavers of Bengal", "The crown funds weaving workshops in Dhaka and Murshidabad, and buys their muslin directly.", [-3, 0, 4], "gold", "Bengal muslin clothes half the world, and its profits stay in India."],
  ]),
  d("panth", "HL", ["faith", "war"], "The Armed Panth", "The Sikh community grows armed and organised in the Punjab hills.", [
    ["protect", "The Protected Panth", "Recognise them as a protected community", "The Sikh Panth Placed Under Imperial Protection", "The Sikh gurus receive a charter of protection and the right to keep their own courts.", [0, 0, 6], "diplomacy", "The Punjab becomes the empire's most loyal province."],
    ["suppress", "The Punjab Campaign", "Send an army to disarm them", "An Army Sent to Disarm the Sikhs", "Imperial troops march into the hills. The Sikhs retreat, regroup and fight back.", [-3, 0, -7], "war", "The Punjab burns for a generation."],
    ["recruit", "The Frontier Guard", "Recruit them to guard the frontier", "Sikh Regiments Guard the Frontier", "Sikh horsemen are given land along the northwest frontier in return for guarding it.", [0, 2, 4], "war", "The Sikh regiments become the empire's shield against Afghan raids."],
  ]),
  d("press", "HL", ["culture", "reform"], "The Printing Press", "A Jesuit visitor offers the {rank} a printing press with Persian type.", [
    ["press", "The Printed Word", "Found an imperial press", "The Imperial Press Founded in {capital}", "Books, maps and decrees are printed in Persian and Hindavi by the thousand.", [-3, 0, 4], "culture", "Printed books spread learning to every market town."],
    ["scribes", "The Calligraphers' Guild", "Refuse it, and keep the scribes", "The Press Refused, the Scribes Kept", "The court's calligraphers protest, and the {rank} sends the press back.", [0, 0, 1], "culture", "Books stay beautiful, rare and expensive."],
    ["law", "The Printed Law", "Print only the law code", "The Imperial Law Code Printed", "The press prints one thing: the empire's laws, sent to every judge in every province.", [-1, 0, 5], "reform", "Every judge in the empire rules from the same book."],
  ]),
  d("sepoys", "L", ["war", "fracture"], "The Company's Sepoys", "Sepoys in Company service send secret word that they would serve the {rank} for better pay.", [
    ["accept", "The Turned Regiments", "Take them into imperial service", "Company Sepoys Join the {Rank}", "Three regiments march out of their barracks and into the {rank}'s service, guns and all.", [-6, 3, -2], "war", "The Company learns that its army can change sides."],
    ["refuse", "The Refused Regiments", "Refuse them", "{Ruler} Refuses the Sepoys", "The {rank} refuses, fearing a war the empire cannot yet win.", [0, 0, 2], "diplomacy", "The moment passes, and the Company never knows how close it came."],
    ["betray", "The Pensioner's Bargain", "Report them to the Company for a pension", "The Plot Reported to the Company", "The {rank} reveals the plot and receives a larger pension.", [6, 0, -5], "gold", "The crown is safe, and smaller, and paid."],
  ]),
  d("crops", "EHL", ["gold", "reform"], "The New Crops", "Portuguese traders have brought maize, chillies and tobacco from the New World.", [
    ["grow", "The New World Fields", "Encourage farmers to grow them", "New World Crops Spread Across {region}", "Maize, chillies and tobacco spread across the fields of {region}.", [3, 0, 3], "gold", "Indian cooking changes for ever, and the dry lands feed more people."],
    ["tax", "The Tobacco Tax", "Tax tobacco heavily", "A Heavy Tax on Tobacco", "Tobacco is taxed at the market, and the habit spreads anyway.", [5, 0, -1], "gold", "Tobacco fills the treasury for the rest of the dynasty."],
    ["ban", "The Tobacco Ban", "Ban tobacco", "Tobacco Banned at Court", "The {rank} bans tobacco as a foreign vice. Smugglers grow rich.", [-2, 0, 1], "faith", "The ban is ignored everywhere except the palace."],
  ]),
  d("ottoman", "EHL", ["diplomacy", "war"], "The Ottoman Letter", "The Ottoman Sultan proposes an alliance against Persia.", [
    ["ally", "The Sultan's Alliance", "Accept the alliance", "Alliance with the Ottoman Sultan", "Envoys and gifts travel between {capital} and Istanbul, and the two empires squeeze Persia between them.", [-2, 2, 0], "war", "Two Islamic empires stand together, and Persia stands alone."],
    ["decline", "The Proud Refusal", "Decline politely", "{Ruler} Declines the Ottoman Alliance", "The {rank} sends rich gifts back with a polite refusal, and keeps the peace with Persia.", [0, 0, 2], "diplomacy", "The empire keeps out of other people's wars."],
    ["trade", "The Red Sea Pact", "Propose a trade pact instead", "The Red Sea Trade Pact", "Indian ships may trade freely in Ottoman ports, and Ottoman merchants in {port}.", [4, 0, 1], "gold", "The Red Sea becomes an Indian trade route."],
  ]),
  d("pilgrimtax", "EHL", ["faith", "gold"], "The Pilgrim Tax", "Advisers propose a tax on Hindu pilgrims to refill the treasury.", [
    ["impose", "The Pilgrim Tax", "Impose the tax", "A Tax on Pilgrims Imposed", "Collectors wait at every holy river crossing. The money flows in, and so does the anger.", [5, 0, -7], "faith", "The tax is remembered long after the money is spent."],
    ["abolish", "The Free Roads", "Reject it, and abolish every religious tax", "{Ruler} Abolishes All Religious Taxes", "Every tax on faith is struck from the books. Pilgrims bless the {rank}'s name at every shrine.", [-3, 0, 7], "faith", "Subjects of every faith call the {rank} their own."],
    ["luxury", "The Luxury Duty", "Tax luxury goods instead", "A Duty on Luxuries", "Silk, perfume and jewels pay the duty instead, and the nobles grumble.", [3, 0, 1], "gold", "The rich pay a little more, and the poor a little less."],
  ]),
  d("governor", "EHL", ["gold", "fracture", "reform"], "The Corrupt Governor", "Auditors find that the governor of {region} has stolen a year's revenue.", [
    ["audit", "The Great Audit", "Audit every governor in the empire", "Every Governor Audited", "Auditors are sent to every province. Dozens of officials are dismissed.", [2, 0, 3], "reform", "Honest accounts become the rule, not the exception."],
    ["example", "The Public Example", "Make an example of him", "The Governor of {region} Disgraced", "The governor is paraded through {capital} on a donkey and his fortune is seized.", [3, 0, 1], "war", "Other governors steal more carefully."],
    ["ignore", "The Blind Eye", "Look the other way", "The Theft in {region} Ignored", "The governor is a powerful man. The {rank} decides to say nothing.", [0, 0, -5], "fracture", "Corruption spreads from {region} to every province."],
  ]),
];

// Who rules, and from where, after each root outcome (defaults come from the event).
const ROOT_CTX = {
  "panipat-1526:lodi-holds": { ruler: "Ibrahim Lodi", rank: "sultan", capital: "Delhi" },
  "panipat-1526:treaty": { ruler: "Babur", capital: "Lahore" },
  "khanwa-1527:sanga-wins": { ruler: "Rana Sanga", rank: "rana", capital: "Chittor" },
  "babur-dies-1530:babur-lives": { ruler: "Babur" },
  "humayun-returns-1555:persia-refuses": { capital: "Kabul" },
  "humayun-returns-1555:lahore-court": { capital: "Lahore" },
  "akbar-crowned-1556:humayun-survives": { ruler: "Humayun" },
  "akbar-crowned-1556:bairam-usurps": { ruler: "Bairam Khan" },
  "panipat-1556:hemu-wins": { ruler: "Hemu", rank: "raja", capital: "Delhi" },
  "lahore-1585:lahore-forever": { capital: "Lahore" },
  "jahangir-1605:khusrau": { ruler: "Khusrau" },
  "nur-jahan-1611:empress": { ruler: "Nur Jahan", rank: "empress" },
  "shah-jahan-1627:shahryar": { ruler: "Shahryar" },
  "shalimar-1641:lahore-court": { capital: "Lahore" },
  "shahjahanabad-1648:stay-agra": { capital: "Agra" },
  "samugarh-1658:dara-wins": { ruler: "Dara Shikoh" },
  "samugarh-1658:shah-jahan-recovers": { ruler: "Shah Jahan" },
  "samugarh-1658:shuja-wins": { ruler: "Shah Shuja", capital: "Rajmahal" },
  "aurangzeb-dies-1707:nizam-regent": { ruler: "Nizam-ul-Mulk", rank: "regent" },
  "plassey-1757:mir-jafar-loyal": { ruler: "Siraj ud-Daulah", rank: "nawab", capital: "Murshidabad" },
  "plassey-1757:french-guns": { ruler: "Siraj ud-Daulah", rank: "nawab", capital: "Murshidabad" },
};

const POOLS = {
  E: { regions: ["Bengal", "Gujarat", "the Punjab", "Malwa", "Bihar", "Kabul", "Jaunpur", "Sindh"], rivals: ["the Afghan chiefs of Bihar", "the Sultan of Gujarat", "the Rajput confederacy", "the Uzbeks", "the Sultan of Bengal"], ports: ["Cambay", "Surat", "Satgaon"] },
  H: { regions: ["the Deccan", "Bengal", "Kashmir", "Gujarat", "the Punjab", "Kandahar", "Assam", "Berar"], rivals: ["the Deccan sultans", "the Safavid Shah", "the Ahom kings of Assam", "the Portuguese at Goa", "the Marathas"], ports: ["Surat", "Hooghly", "Masulipatnam"] },
  L: { regions: ["Awadh", "Bengal", "Hyderabad", "the Punjab", "Rohilkhand", "the Carnatic", "Malwa", "Gujarat"], rivals: ["the Marathas", "the Rohilla Afghans", "the Sikh misls", "the East India Company", "the Jats of Bharatpur"], ports: ["Calcutta", "Madras", "Bombay", "Surat"] },
};

const eraOf = (year) => (year < 1605 ? "E" : year < 1707 ? "H" : "L");
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const fill = (str, vars) => str.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? (vars[k[0].toLowerCase() + k.slice(1)] !== undefined ? cap(vars[k[0].toLowerCase() + k.slice(1)]) : m));

// FNV-1a: a small deterministic hash so the same path always gives the same tree.
function hash(s) {
  let x = 2166136261;
  for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); }
  return x >>> 0;
}
const pickFrom = (arr, seed) => arr[hash(seed) % arr.length];

// The tone of a hand-written root outcome, inferred from its effect.
function rootTone(c) {
  const text = `${c.name} ${c.label}`.toLowerCase();
  if (/peace|alliance|ally|treaty|pact|vassal|partition|join|pardon|negotiat/.test(text)) return "diplomacy";
  if (/faith|guru|ilahi|tolera|temple|peace with all/.test(text)) return "faith";
  if (/university|taj|city|garden|canal|art|book|library/.test(text)) return "culture";
  const { treasury: t, territory: te, stability: s } = c.impact;
  if (s <= -10) return "fracture";
  if (te >= Math.max(t, s) && te > 0) return "war";
  if (t >= Math.max(te, s) && t > 0) return "gold";
  return s >= 0 ? "reform" : "fracture";
}

function chooseDilemma(seed, era, tone, used) {
  let best = null, bestScore = -1;
  for (const dl of DILEMMAS) {
    if (!dl.eras.includes(era) || used.has(dl.id)) continue;
    const score = (dl.follows.includes(tone) ? 1.4 : 0) + (hash(seed + dl.id) % 1000) / 500;
    if (score > bestScore) { best = dl; bestScore = score; }
  }
  return best;
}

export const TREE_DEPTH = 3;
const LAST_YEAR = 1857;

/**
 * Builds the whole scenario tree as flat nodes (materialized paths).
 * @param {Array} events canonical events with their hand-written `choices`
 * @returns {Array} nodes: { eventSlug, path, parent, root, depth, key, year, name, label, title,
 *                           description, impact, tone, epilogue, question, dilemma, children }
 */
export function buildScenarioTree(events) {
  const nodes = [];
  for (const ev of events) {
    for (const c of ev.choices || []) {
      const ctx0 = { ruler: ev.emperor, rank: "emperor", capital: ev.year < 1648 ? "Agra" : "Delhi", ...ROOT_CTX[`${ev.slug}:${c.key}`] };
      const root = {
        eventSlug: ev.slug, path: c.key, parent: null, root: c.key, depth: 0, key: c.key, year: ev.year,
        name: c.name, label: c.label, title: c.title, description: c.description, impact: c.impact,
        tone: rootTone(c), epilogue: c.epilogue, question: null, dilemma: null,
      };
      nodes.push(root);
      grow(root, new Set(), ctx0, ev);
    }
  }
  // Child counts, for the tree view.
  const kids = new Map();
  nodes.forEach((n) => n.parent && kids.set(`${n.eventSlug}|${n.parent}`, (kids.get(`${n.eventSlug}|${n.parent}`) || 0) + 1));
  nodes.forEach((n) => (n.children = kids.get(`${n.eventSlug}|${n.path}`) || 0));
  return nodes;

  function grow(parent, used, ctx0, ev) {
    if (parent.depth >= TREE_DEPTH) return;
    const seed = `${ev.slug}/${parent.path}`;
    const year = Math.min(LAST_YEAR, parent.year + 3 + (hash(seed + "#y") % (4 + parent.depth * 3)));
    const era = eraOf(year);
    const dl = chooseDilemma(seed, era, parent.tone, used);
    if (!dl) return;
    const pool = POOLS[era];
    const later = year - ev.year > 25;
    const vars = {
      ruler: later ? `${ctx0.ruler}'s heir` : ctx0.ruler,
      rank: ctx0.rank,
      capital: ctx0.capital,
      region: pickFrom(pool.regions.filter((r) => r !== ctx0.capital), seed + "#r"),
      rival: pickFrom(pool.rivals, seed + "#v"),
      port: pickFrom(pool.ports, seed + "#p"),
      year: String(year),
    };
    const question = { title: fill(dl.title, vars), prompt: fill(dl.prompt, vars) };
    const nextUsed = new Set(used).add(dl.id);
    for (const [k, name, label, title, description, impact, tone, end] of dl.options) {
      const node = {
        eventSlug: ev.slug,
        path: `${parent.path}/${dl.id}-${k}`,
        parent: parent.path,
        root: parent.root,
        depth: parent.depth + 1,
        key: `${dl.id}-${k}`,
        year,
        name: fill(name, vars),
        label: fill(label, vars),
        title: fill(title, vars),
        description: fill(description, vars),
        impact: fx(impact),
        tone,
        epilogue: fill(end, vars),
        question,
        dilemma: dl.id,
      };
      nodes.push(node);
      grow(node, nextUsed, ctx0, ev);
    }
  }
}
