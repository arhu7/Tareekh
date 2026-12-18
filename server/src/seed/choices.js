// Hardcoded alternate outcomes for every canonical event.
// A user never writes text: they pick one of these options, and the scenario
// below (rewritten event, follow-up consequences, changes to later events and
// an epilogue) is applied by the ripple engine.
//
// impact arrays are [treasury, territory, stability].
// consequences: new events inserted into the branch  [year, title, description, impact]
// overrides:    later canonical events this outcome changes  { slug: [title, description, impact] }

const fx = ([treasury, territory, stability]) => ({ treasury, territory, stability });

function choice(key, o) {
  return {
    key,
    name: o.name || o.title,
    label: o.label,
    title: o.title,
    description: o.description,
    impact: fx(o.impact),
    consequences: (o.consequences || []).map(([year, title, description, impact]) => ({ year, title, description, impact: fx(impact) })),
    overrides: Object.entries(o.overrides || {}).map(([slug, [title, description, impact]]) => ({ slug, title, description, impact: fx(impact) })),
    epilogue: o.epilogue,
  };
}

export default {
  "panipat-1526": [
    choice("lodi-holds", {
      name: "The Sultanate Endures",
      label: "Ibrahim Lodi's war elephants break Babur's line of carts",
      title: "Ibrahim Lodi Holds Delhi at Panipat",
      description: "The elephants smash through the chained carts before Babur's guns can reload. Babur retreats to Kabul and the Delhi Sultanate survives, badly shaken.",
      impact: [-10, -15, -20],
      consequences: [[1527, "Rana Sanga Marches on Delhi", "With Babur gone, the Rajput confederacy under Rana Sanga turns on a battered Ibrahim Lodi.", [-8, -6, -10]]],
      overrides: {
        "khanwa-1527": ["Babur Raids the Punjab from Kabul", "Babur returns only as a raider, carrying off the Punjab's harvest tax before the passes close.", [4, -4, -4]],
        "babur-dies-1530": ["Babur Dies in Kabul", "Babur dies in Kabul with Hindustan unconquered. Humayun inherits a mountain kingdom and a claim.", [0, 0, -6]],
      },
      epilogue: "Without Panipat, the Timurids linger in Kabul for a generation. When they finally take Delhi, they inherit a land already exhausted by war.",
    }),
    choice("treaty", {
      name: "The Punjab Partition",
      label: "Babur and Ibrahim Lodi agree to divide Hindustan",
      title: "The Treaty of Panipat",
      description: "Facing a costly battle, both sides negotiate: Babur takes the Punjab and Lahore, Ibrahim keeps Delhi and Agra.",
      impact: [6, 6, 14],
      consequences: [[1531, "Lahore, Capital of Babur's Punjab", "The Timurid court settles in Lahore and turns the Punjab into a Persianate cultural centre decades early.", [6, 0, 6]]],
      overrides: {
        "khanwa-1527": ["Rana Sanga Attacks the Lodis Instead", "The Rajput confederacy strikes the weakened Lodi sultan while Babur's Punjab watches from across the river.", [4, 0, 6]],
      },
      epilogue: "A Mughal Punjab and a Lodi Delhi share the north uneasily, until Humayun's generation unites them by marriage rather than war.",
    }),
    choice("lightning-march", {
      name: "Babur's Lightning March",
      label: "Babur pursues the routed army all the way to Bengal",
      title: "Babur's Lightning March East",
      description: "Instead of halting at Agra, Babur drives on to Jaunpur and Bengal within the year, storming the Afghan strongholds before they can regroup.",
      impact: [20, 32, -6],
      consequences: [[1528, "The Afghan Chiefs Submit in Bihar", "The Afghan nobles who would later rally behind Sher Shah swear loyalty, their power broken early.", [6, 6, 8]]],
      overrides: {
        "kannauj-1540": ["Sher Khan's Revolt Fizzles", "Without an Afghan power base in Bihar, Sher Khan's uprising is crushed by Humayun's governors in a single season.", [-2, 0, 4]],
      },
      epilogue: "By breaking the Afghans in their own strongholds, Babur spares his son the fifteen-year exile that history gave him.",
    }),
  ],

  "khanwa-1527": [
    choice("sanga-wins", {
      name: "The Rajput North",
      label: "Rana Sanga's cavalry breaks the Mughal flank",
      title: "Rana Sanga Triumphs at Khanwa",
      description: "Babur's gunners cannot stop the Rajput charge. Babur falls back to Kabul and Rana Sanga rides into Agra as master of the north.",
      impact: [-12, -25, -15],
      consequences: [[1528, "A Rajput Confederacy Rules from Agra", "Mewar leads a league of Rajput houses, and the old Sultanate nobles bargain for their estates.", [4, 6, 6]]],
      epilogue: "The Mughal adventure nearly ends before it begins: a Rajput-led north faces the Afghans, not Babur's heirs, for a generation.",
    }),
    choice("pact", {
      name: "The Pact of Khanwa",
      label: "Babur offers Rana Sanga an alliance instead of battle",
      title: "The Pact of Khanwa",
      description: "Babur and Rana Sanga swear a treaty: Mewar keeps its autonomy and Rajput cavalry rides with the Mughal army.",
      impact: [4, 6, 16],
      consequences: [[1530, "Rajput Horsemen in Mughal Service", "Rajput lords become partners in the empire two generations before Akbar's marriage alliances.", [2, 4, 6]]],
      overrides: {
        "haldighati-1576": ["Mewar Rides Beside Akbar", "Mewar, a treaty partner since Khanwa, sends Maharana Pratap's horsemen to fight for Akbar in Gujarat instead of against him.", [4, 6, 8]],
      },
      epilogue: "The Mughal–Rajput partnership starts at Khanwa, and Mewar never becomes the empire's great rebel.",
    }),
  ],

  "babur-dies-1530": [
    choice("babur-lives", {
      name: "The Founder's Long Reign",
      label: "Babur recovers and rules another twenty years",
      title: "Babur Survives His Illness",
      description: "The legend says Babur offered his life for Humayun's. Here both survive, and the founder spends two decades building roads, gardens and a government.",
      impact: [8, 6, 12],
      consequences: [[1540, "Babur's Garrison and Revenue Code", "Babur's codified revenue and garrison system gives the young empire structure long before Akbar.", [8, 0, 8]]],
      overrides: {
        "kannauj-1540": ["Sher Khan Bows to Babur", "Facing the veteran founder rather than his son, Sher Khan accepts a governorship in Bihar.", [0, 0, 4]],
      },
      epilogue: "With twenty more years under its founder, the empire grows roots before it is tested.",
    }),
    choice("divided", {
      name: "The Four Kingdoms",
      label: "Babur divides the empire among his four sons",
      title: "Babur Divides the Kingdom",
      description: "Babur partitions his lands: Humayun takes Delhi, Kamran takes Lahore and Kabul, Askari and Hindal the frontier towns.",
      impact: [-6, -10, -14],
      consequences: [[1535, "The Brothers' War", "Kamran marches on Delhi, and the Timurid princes fight each other while the Afghans rearm.", [-8, -4, -10]]],
      epilogue: "The empire becomes four quarrelling kingdoms, and Sher Shah finds them easy prey.",
    }),
  ],

  "kannauj-1540": [
    choice("humayun-wins", {
      name: "Humayun Never Runs",
      label: "Humayun crushes Sher Shah at Kannauj",
      title: "Humayun Crushes Sher Shah at Kannauj",
      description: "Rain floods the Afghan camp, not the Mughal one. Sher Shah is killed in the rout and Bengal opens to Humayun.",
      impact: [10, 15, 8],
      overrides: {
        "humayun-returns-1555": ["Humayun Builds the Grand Trunk Road", "With no exile to recover from, Humayun spends the 1550s building roads and caravanserais across North India.", [6, 4, 6]],
      },
      epilogue: "No exile and no Sur interlude: the Mughals keep their momentum fifteen years early.",
    }),
    choice("sher-shah-vizier", {
      name: "The Afghan Vizier",
      label: "Humayun makes peace and names Sher Shah his chief minister",
      title: "Sher Shah Enters Mughal Service",
      description: "Humayun buys peace by naming Sher Shah vizier. The Afghan's genius for roads, coinage and land surveys now serves the Mughals.",
      impact: [14, 4, 10],
      consequences: [[1545, "The Rupiya Becomes Imperial Coin", "Sher Shah's silver rupiya and his road network are adopted across the empire.", [10, 2, 6]]],
      overrides: {
        "humayun-returns-1555": ["Sher Shah Dies; Humayun Rules Alone", "Sher Shah dies at the siege of Kalinjar, leaving Humayun a reformed and richer state.", [4, 0, -2]],
      },
      epilogue: "Mughal power and Afghan administration merge a generation before Akbar.",
    }),
  ],

  "humayun-returns-1555": [
    choice("persia-refuses", {
      name: "The Kabul Restoration",
      label: "Shah Tahmasp of Persia refuses to help Humayun",
      title: "Persia Turns Humayun Away",
      description: "Without Safavid troops, Humayun's return stalls at Lahore. He dies in Kabul and the Sur dynasty keeps Delhi.",
      impact: [-10, -20, -12],
      overrides: {
        "akbar-crowned-1556": ["Akbar, Prince of Kabul", "Thirteen-year-old Akbar is crowned in Kabul, ruler of a mountain kingdom with a claim to Hindustan.", [0, 0, -4]],
        "panipat-1556": ["Akbar Retakes Delhi from the Surs", "Bairam Khan leads Kabul's army back across the Indus, and Panipat is fought against Sikandar Sur instead of Hemu.", [8, 14, 8]],
      },
      epilogue: "The restoration comes a year late and from Kabul, but Akbar's reign survives the detour.",
    }),
    choice("lahore-court", {
      name: "The Lahore Court",
      label: "Humayun makes Lahore his capital instead of Delhi",
      title: "Humayun Rules from Lahore",
      description: "Humayun keeps his court in Lahore, close to Kabul and his Persian allies, and governs Delhi through a viceroy.",
      impact: [4, 10, 14],
      consequences: [[1556, "Lahore Fort Rebuilt in Brick", "Lahore's mud fort is rebuilt in fired brick as the seat of empire.", [-4, 0, 4]]],
      epilogue: "With Lahore as its anchor, the empire leans toward Kabul and Persia and away from the Gangetic heartland.",
    }),
  ],

  "akbar-crowned-1556": [
    choice("humayun-survives", {
      name: "Akbar Comes of Age",
      label: "Humayun survives his fall on the library stairs",
      title: "Humayun Survives the Fall",
      description: "Humayun catches the railing. He reigns another fourteen years, and Akbar grows up a prince, not a boy-king.",
      impact: [4, 4, 10],
      consequences: [[1570, "Akbar Crowned at 28", "A seasoned Akbar takes the throne without a regent or a fight for power.", [0, 0, 6]]],
      epilogue: "Akbar inherits a settled throne at 28, and Bairam Khan's regency never happens.",
    }),
    choice("bairam-usurps", {
      name: "The Regent's Coup",
      label: "The regent Bairam Khan seizes the throne for himself",
      title: "Bairam Khan Seizes the Throne",
      description: "The regent decides the boy is expendable. Bairam Khan proclaims himself sultan and the nobles split into rival camps.",
      impact: [-6, -8, -22],
      consequences: [[1560, "Akbar Escapes to Kabul", "The young prince flees north to rally loyal Chaghatai nobles.", [-4, -6, -8]]],
      epilogue: "A usurper's reign and a prince in exile: the Mughal story nearly ends in its second generation.",
    }),
  ],

  "panipat-1556": [
    choice("hemu-wins", {
      name: "Raja Vikramaditya's Delhi",
      label: "The arrow misses, and Hemu holds Delhi",
      title: "Hemu Triumphs at Panipat",
      description: "Hemu's elephants carry the day. He reigns in Delhi as Raja Vikramaditya and the young Akbar retreats to Kabul.",
      impact: [-15, -25, -20],
      consequences: [[1560, "Vikramaditya's Court", "Hemu reorganises the old Sur lands and draws Rajput support.", [6, 8, 6]]],
      overrides: {
        "malwa-1561": ["Baz Bahadur Allies with Hemu", "Malwa joins Delhi's new raja against the Mughal remnant in the north-west.", [0, -4, 0]],
      },
      epilogue: "Hindustan gets a Hindu emperor in Delhi, and the Mughals become a Kabul dynasty.",
    }),
    choice("hemu-joins", {
      name: "Enemies into Generals",
      label: "Hemu is spared and joins Akbar's service",
      title: "Hemu Becomes Akbar's General",
      description: "Wounded and captured, Hemu is spared and given a command. His talent for war and finance now serves the Mughals.",
      impact: [14, 12, 18],
      consequences: [[1565, "Hemu Reforms the Grain Markets", "Hemu's market controls steady grain prices across the Gangetic plain.", [8, 0, 6]]],
      epilogue: "Akbar's habit of turning enemies into allies begins on the field of Panipat.",
    }),
  ],

  "malwa-1561": [
    choice("malwa-free", {
      name: "Free Malwa",
      label: "Baz Bahadur beats the Mughals and keeps Malwa free",
      title: "Malwa Stays Free",
      description: "Baz Bahadur drives off Adham Khan, and Malwa remains an independent kingdom famous for the music of Rupmati's court.",
      impact: [-4, -6, -2],
      epilogue: "A free Malwa slows the Mughal road to the Deccan by a generation.",
    }),
    choice("malwa-vassal", {
      name: "Malwa by Treaty",
      label: "Baz Bahadur becomes a willing vassal",
      title: "Baz Bahadur Joins the Mughal Court",
      description: "Instead of war, a treaty: Baz Bahadur keeps Mandu as a Mughal noble and Rupmati's music comes to Agra.",
      impact: [6, 6, 8],
      epilogue: "Malwa enters the empire by treaty, setting the pattern of rule by alliance.",
    }),
  ],

  "fatehpur-1571": [
    choice("river", {
      name: "The Living City",
      label: "Engineers bring a river to Fatehpur Sikri",
      title: "Fatehpur Sikri Gets Its Water",
      description: "A canal from the Utangan river solves the water problem, and Fatehpur Sikri stays the capital for a century.",
      impact: [-12, 0, 8],
      consequences: [[1600, "Fatehpur Sikri, City of Debates", "The red-sandstone capital grows into the empire's centre of learning and translation.", [4, 0, 6]]],
      epilogue: "Akbar's City of Victory survives as a living capital instead of a beautiful ruin.",
    }),
    choice("no-city", {
      name: "Cannon over Courtyards",
      label: "Akbar cancels the city and spends on the army",
      title: "No New Capital",
      description: "Akbar shelves the new city and pours the money into cavalry and artillery.",
      impact: [6, 4, -2],
      epilogue: "Fewer monuments and more cannon: the empire is richer, but poorer in legend.",
    }),
  ],

  "haldighati-1576": [
    choice("pratap-ally", {
      name: "Mewar's Alliance",
      label: "Maharana Pratap allies with Akbar instead of fighting",
      title: "Mewar Joins the Empire",
      description: "Pratap accepts a high rank while keeping Mewar's honour and autonomy. The last great Rajput holdout rides with the Mughals.",
      impact: [4, 6, 10],
      epilogue: "Mewar's sword serves the empire, and the legend of resistance is never born.",
    }),
    choice("pratap-wins", {
      name: "Free Rajputana",
      label: "Maharana Pratap wins at Haldighati",
      title: "Victory at Haldighati",
      description: "Chetak carries Pratap through Man Singh's line and the Mughal army breaks in the narrow pass.",
      impact: [-8, -8, -10],
      consequences: [[1580, "A Free Rajputana", "Mewar leads a Rajput league that keeps the Mughals out of the Aravallis.", [-4, -8, -6]]],
      epilogue: "Rajputana stays free, and the empire's western flank is never secure.",
    }),
  ],

  "revenue-1580": [
    choice("reform-fails", {
      name: "The Empty Treasury",
      label: "The reforms fail and nobles keep collecting as they please",
      title: "The Revenue Reform Collapses",
      description: "Powerful nobles sabotage the land survey. Tax is collected by whoever holds the land, and the treasury runs dry.",
      impact: [-10, 0, -10],
      consequences: [[1590, "Noble Revolts in Bihar and Bengal", "Unchecked nobles rebel when Akbar tries to reclaim their revenue.", [-6, -4, -10]]],
      epilogue: "Without a fair tax, Akbar's empire never gets its golden-age treasury.",
    }),
    choice("cash-crops", {
      name: "The Cotton Empire",
      label: "Todar Mal pays farmers to grow indigo, cotton and sugar",
      title: "The Indigo and Cotton Survey",
      description: "Todar Mal's survey adds state loans for cash crops. Mughal exports boom.",
      impact: [26, 0, 10],
      consequences: [[1600, "Mughal Textiles Flood World Markets", "Bengal muslin and Gujarat cotton bring silver from Europe and Asia into the imperial treasury.", [12, 0, 4]]],
      epilogue: "An export economy grows two centuries early, and Indian silver buys European guns instead of the reverse.",
    }),
  ],

  "din-i-ilahi-1582": [
    choice("state-faith", {
      name: "The Emperor's Faith",
      label: "Din-i Ilahi is made the official faith of the empire",
      title: "Din-i Ilahi Becomes the State Faith",
      description: "Akbar orders the nobility to join his new faith. Clerics and nobles of every community resist.",
      impact: [0, 0, -18],
      consequences: [[1585, "The Scholars' Revolt", "Orthodox scholars issue rulings against the emperor, and revolts break out in Bengal and Kabul.", [-6, -4, -10]]],
      epilogue: "Forcing a faith destroys the tolerance it was meant to spread.",
    }),
    choice("sulh-law", {
      name: "Peace with All",
      label: "'Peace with all' is written into imperial law",
      title: "Peace with All Becomes Law",
      description: "Akbar drops the new cult but writes equal protection of every faith into imperial law, binding his heirs.",
      impact: [2, 0, 14],
      overrides: {
        "tegh-bahadur-1675": ["Guru Tegh Bahadur Freed under Akbar's Law", "Akbar's law protects the Guru: the court releases him and the Sikh community stays loyal.", [0, 0, 6]],
      },
      epilogue: "Tolerance becomes an institution rather than one emperor's personality, and it outlives Akbar.",
    }),
  ],

  "lahore-1585": [
    choice("lahore-forever", {
      name: "Lahore, Seat of Empire",
      label: "Lahore becomes the permanent capital",
      title: "Lahore, Capital of the Empire",
      description: "Akbar never returns to Agra. Lahore grows into the imperial capital, guarding Kabul and Kashmir.",
      impact: [6, 8, 6],
      consequences: [[1600, "Lahore Rivals Isfahan", "Lahore becomes one of the largest cities in the world, a hub of Persian, Punjabi and Kashmiri trade.", [8, 0, 4]]],
      overrides: {
        "shahjahanabad-1648": ["Shah Jahan Builds Lahore's Imperial Quarter", "Instead of a new Delhi, Shah Jahan rebuilds Lahore's walled city around the fort.", [-4, 0, 4]],
      },
      epilogue: "Lahore, not Delhi, becomes the city the Mughals are remembered by.",
    }),
    choice("stay-agra", {
      name: "The Distant Frontier",
      label: "Akbar stays in Agra and sends a governor north",
      title: "Akbar Governs the Frontier from Agra",
      description: "Akbar stays in the heartland while a governor holds Lahore and the north-west frontier.",
      impact: [0, -4, -2],
      epilogue: "The frontier is managed from afar, and Kabul drifts out of Mughal hands sooner.",
    }),
  ],

  "jahangir-1605": [
    choice("khusrau", {
      name: "Khusrau's Crown",
      label: "Akbar names his grandson Khusrau as heir",
      title: "Khusrau Becomes Emperor",
      description: "Akbar passes over the rebellious Salim. Young, popular Khusrau takes the throne with Raja Man Singh's support.",
      impact: [0, 0, -14],
      consequences: [[1606, "Salim's Rebellion", "Prince Salim raises an army at Allahabad and the empire splits for three years.", [-10, -4, -10]]],
      epilogue: "A disputed succession turns the golden age into a civil war.",
    }),
    choice("reconciled", {
      name: "The Peaceful Handover",
      label: "Salim fully reconciles with Akbar before his death",
      title: "A Peaceful Succession",
      description: "Father and son reconcile. Akbar crowns Salim himself and the nobles swear loyalty in a single ceremony.",
      impact: [2, 0, 8],
      epilogue: "The smoothest handover in Mughal history keeps the treasury and the army whole.",
    }),
  ],

  "nur-jahan-1611": [
    choice("empress", {
      name: "Empress Nur Jahan",
      label: "Nur Jahan rules in her own name after Jahangir",
      title: "Nur Jahan's Trade Charters",
      description: "Nur Jahan becomes co-ruler in law, not just in practice, licensing merchants and taxing Portuguese shipping.",
      impact: [10, 0, 2],
      overrides: {
        "shah-jahan-1627": ["Nur Jahan Takes the Throne", "When Jahangir dies, the empress outmanoeuvres Prince Khurram and rules from Lahore in her own name.", [0, 0, -8]],
      },
      epilogue: "The Mughal throne passes, for once, to a woman, and the empire turns toward the sea and trade.",
    }),
    choice("no-marriage", {
      name: "The Princes' Court",
      label: "Jahangir never marries Mehr-un-Nissa",
      title: "No Nur Jahan",
      description: "Mehr-un-Nissa stays in Bengal and Jahangir's court is run by his ministers and quarrelling sons.",
      impact: [-2, 0, -4],
      epilogue: "Without Nur Jahan's steady hand, Jahangir's later years drift.",
    }),
  ],

  "kangra-1620": [
    choice("ambar-wins", {
      name: "Malik Ambar's Deccan",
      label: "Malik Ambar's guerrilla war drives the Mughals out of the Deccan",
      title: "Malik Ambar Expels the Mughals",
      description: "Malik Ambar's light cavalry cuts Mughal supply lines until the armies withdraw north of the Narmada.",
      impact: [4, -10, 4],
      epilogue: "The Deccan stays independent, and the Mughals are spared a century of draining war.",
    }),
    choice("deccan-peace", {
      name: "The Deccan Peace",
      label: "Prince Khurram makes a lasting peace with Ahmadnagar",
      title: "The Deccan Peace",
      description: "Prince Khurram signs a lasting treaty, and the Deccan sultanates pay tribute instead of fighting.",
      impact: [6, 2, 8],
      overrides: {
        "golconda-1687": ["Golconda Pays Tribute", "Golconda remains a rich tributary sultanate and is never besieged.", [6, 0, 6]],
      },
      epilogue: "Tribute instead of conquest keeps the southern frontier cheap and quiet.",
    }),
  ],

  "shah-jahan-1627": [
    choice("shahryar", {
      name: "Shahryar's Brief Crown",
      label: "Nur Jahan's candidate Shahryar takes the throne",
      title: "Shahryar Crowned in Lahore",
      description: "Backed by Nur Jahan, the weak prince Shahryar is crowned. Khurram rebels from the Deccan.",
      impact: [-8, 0, -16],
      consequences: [[1629, "Khurram Takes Agra", "Khurram defeats Shahryar's army, but the empire loses two years to war.", [-6, 0, -6]]],
      epilogue: "The succession war costs the empire the momentum of its golden age.",
    }),
    choice("mercy", {
      name: "The Merciful Accession",
      label: "Khurram spares his brothers and cousins",
      title: "A Merciful Accession",
      description: "Shah Jahan takes the throne without executing his rivals, giving them provinces instead.",
      impact: [0, 0, 6],
      epilogue: "A reign that begins with mercy, though the next generation of princes remembers it differently.",
    }),
  ],

  "taj-mahal-1631": [
    choice("mumtaz-lives", {
      name: "The Empress Survives",
      label: "Mumtaz Mahal survives, and the Taj is never built",
      title: "Mumtaz Mahal Survives",
      description: "The empress recovers. Shah Jahan's architects build gardens and mosques instead of a mausoleum.",
      impact: [6, 0, 6],
      consequences: [[1650, "Mumtaz Mahal's Hospitals", "The empress funds hospitals and caravanserais across the Gangetic plain.", [-4, 0, 6]]],
      epilogue: "The world loses the Taj Mahal, but the empire keeps its empress's counsel.",
    }),
    choice("black-taj", {
      name: "The Two Tajs",
      label: "Shah Jahan also builds the legendary Black Taj",
      title: "Two Tajs at Agra",
      description: "Shah Jahan begins a second mausoleum of black marble for himself across the Yamuna.",
      impact: [-20, 0, 0],
      consequences: [[1650, "The Treasury Strains", "Twin mausoleums drain the treasury and the provinces are taxed harder.", [-8, 0, -6]]],
      epilogue: "The Black Taj is glorious, and it nearly bankrupts the empire.",
    }),
  ],

  "shalimar-1641": [
    choice("lahore-court", {
      name: "Shah Jahan's Lahore",
      label: "Shah Jahan moves the court to Lahore",
      title: "Shah Jahan Moves the Court to Lahore",
      description: "Delighted with his gardens, Shah Jahan settles in Lahore and rules the empire from the Punjab.",
      impact: [-2, 4, 4],
      overrides: {
        "shahjahanabad-1648": ["Lahore's Imperial Quarter", "Instead of building a new Delhi, Shah Jahan extends Lahore with a palace-city on the Ravi.", [-4, 0, 4]],
      },
      epilogue: "Lahore becomes the Mughal capital, and Delhi stays a provincial city.",
    }),
    choice("canals", {
      name: "The Granary of the Empire",
      label: "The garden canal is extended across the Punjab",
      title: "The Punjab Canal System",
      description: "The Shah Nahar that feeds Shalimar is extended into a network watering the Punjab's farmland.",
      impact: [10, 0, 4],
      epilogue: "Irrigation rather than ornament: the Punjab becomes the empire's granary.",
    }),
  ],

  "shahjahanabad-1648": [
    choice("stay-agra", {
      name: "Agra Endures",
      label: "The capital stays in Agra",
      title: "The Court Stays in Agra",
      description: "Shah Jahan expands Agra Fort instead of building a new city.",
      impact: [4, 0, 0],
      epilogue: "Agra remains the heart of the empire, and Delhi's Red Fort is never built.",
    }),
    choice("navy", {
      name: "The Mughal Navy",
      label: "The money builds a war fleet at Surat instead",
      title: "The Mughal Navy",
      description: "Shah Jahan diverts the building funds to a fleet at Surat to protect pilgrims and trade from Portuguese raiders.",
      impact: [2, 4, 4],
      consequences: [[1660, "Mughal Ships Command the Arabian Sea", "Imperial warships escort the Hajj fleets and tax European traders.", [10, 4, 4]]],
      overrides: {
        "plassey-1757": ["The Company Blockaded at Plassey", "Mughal warships cut the Company's supply line up the Hooghly, and Clive's force is starved out.", [4, 4, 4]],
      },
      epilogue: "With command of the sea, the empire meets the European companies as an equal.",
    }),
  ],

  "samugarh-1658": [
    choice("dara-wins", {
      name: "The Philosopher King",
      label: "Dara Shikoh defeats Aurangzeb at Samugarh",
      title: "Dara Shikoh Defeats Aurangzeb at Samugarh",
      description: "Dara's artillery holds, Aurangzeb's elephant charge breaks, and the crown prince marches into Agra. Shah Jahan abdicates in his favour.",
      impact: [4, 0, 14],
      overrides: {
        "badshahi-1673": ["Dara's College of Translation", "Emperor Dara founds a college in Lahore where Sanskrit and Persian scholars work side by side.", [-2, 0, 4]],
        "tegh-bahadur-1675": ["Emperor Dara Receives Guru Tegh Bahadur", "Instead of an execution, a treaty: Sikh soldiers join the imperial army on the north-west frontier.", [2, 2, 10]],
        "golconda-1687": ["Golconda Joins by Treaty", "Dara accepts Golconda's tribute instead of besieging it.", [6, 4, 6]],
        "aurangzeb-dies-1707": ["Dara's Heirs Rule a Federated Empire", "Dara's successors govern through regional partners, Rajput, Sikh and Deccani, rather than by conquest.", [0, -4, -6]],
      },
      epilogue: "The translator of the Upanishads takes the Peacock Throne, and Akbar's 'peace with all' returns as state policy.",
    }),
    choice("shah-jahan-recovers", {
      name: "The Father's Recovery",
      label: "Shah Jahan recovers before his sons can fight",
      title: "Shah Jahan Recovers",
      description: "The emperor's illness passes. He summons his sons, divides commands and stays on the throne for another decade.",
      impact: [0, 0, 6],
      consequences: [[1666, "Shah Jahan Dies; Dara Succeeds Peacefully", "Dara is crowned with his father's blessing while his brothers keep their provinces.", [0, 0, 6]]],
      epilogue: "The war of succession never happens, and the empire stays whole.",
    }),
    choice("shuja-wins", {
      name: "The Bengal Emperor",
      label: "Shah Shuja wins the war of succession",
      title: "Shah Shuja Takes the Throne",
      description: "The prince of Bengal outmanoeuvres his brothers and is crowned in Delhi with an army of eastern levies.",
      impact: [-4, -4, -6],
      consequences: [[1665, "The Capital Moves East", "Shuja rules from Dhaka and Rajmahal, and Bengal becomes the centre of the empire.", [6, -4, -4]]],
      epilogue: "Power shifts east, and Bengal becomes both the heart of the empire and its frontier with Europe.",
    }),
  ],

  "badshahi-1673": [
    choice("university", {
      name: "The Lahore University",
      label: "The funds build a university instead",
      title: "The Lahore University",
      description: "The money builds a madrasa-university teaching astronomy, medicine and law.",
      impact: [-2, 0, 6],
      epilogue: "Lahore becomes a seat of learning that trains administrators for a century.",
    }),
    choice("walls", {
      name: "The Walls of Lahore",
      label: "Aurangzeb also rebuilds Lahore's walls and bastions",
      title: "Lahore Fortified",
      description: "The mosque is paired with new walls and bastions guarding the Punjab.",
      impact: [-8, 2, 4],
      overrides: {
        "nadir-shah-1739": ["Nadir Shah Stopped at Lahore", "Lahore's bastions hold for weeks. Nadir Shah settles for tribute and turns back.", [-10, -2, -4]],
      },
      epilogue: "Lahore's walls protect Delhi a lifetime later.",
    }),
  ],

  "tegh-bahadur-1675": [
    choice("pardon", {
      name: "The Punjab Pact",
      label: "Aurangzeb pardons the Guru and seeks an alliance",
      title: "The Pardon of Guru Tegh Bahadur",
      description: "Aurangzeb releases the Guru, and Sikh soldiers garrison the Punjab for the empire.",
      impact: [0, 2, 10],
      epilogue: "The Punjab stays loyal and the empire's north-west remains secure.",
    }),
    choice("exile", {
      name: "The Exile",
      label: "The Guru is exiled to Kabul instead of executed",
      title: "The Guru Exiled",
      description: "Neither executed nor freed, the Guru is sent to Kabul. Resentment grows, but slowly.",
      impact: [0, 0, -3],
      epilogue: "A softer punishment delays, but does not prevent, Sikh resistance.",
    }),
  ],

  "golconda-1687": [
    choice("deccan-peace", {
      name: "The Peace of the Deccan",
      label: "Aurangzeb makes peace with the Deccan sultans and the Marathas",
      title: "The Peace of the Deccan",
      description: "Aurangzeb returns north. Golconda and Bijapur pay tribute and the Marathas receive recognised land rights.",
      impact: [8, -4, 12],
      overrides: {
        "aurangzeb-dies-1707": ["Aurangzeb Dies in Delhi", "Aurangzeb dies in his capital with the treasury intact, and his heir inherits a calmer empire.", [-4, -2, -8]],
      },
      epilogue: "Without the endless Deccan war, the empire saves its treasury and its army.",
    }),
    choice("maratha-allies", {
      name: "The Maratha Alliance",
      label: "Aurangzeb recognises Shivaji's heirs as imperial allies",
      title: "The Maratha Alliance",
      description: "Aurangzeb grants the Marathas the Deccan as imperial deputies.",
      impact: [2, 6, 8],
      consequences: [[1720, "Maratha Armies Defend the Empire", "The Marathas fight for Delhi, not against it, as the empire's southern shield.", [0, 6, 8]]],
      overrides: {
        "nadir-shah-1739": ["Maratha Cavalry Meets Nadir Shah", "Maratha and Mughal armies combine at Karnal and Nadir Shah is beaten back.", [-6, 0, -4]],
      },
      epilogue: "Mughal and Maratha unite, and the empire gains a new sword-arm.",
    }),
  ],

  "aurangzeb-dies-1707": [
    choice("concord", {
      name: "The Long Peace",
      label: "A strong, tolerant successor reunites the nobility",
      title: "Bahadur Shah I Restores Concord",
      description: "The new emperor ends the Deccan wars, abolishes the jizya and wins back the Rajputs.",
      impact: [-4, -2, -4],
      consequences: [[1720, "A Generation of Peace", "Twenty quiet years restore trade and revenue across the empire.", [8, 0, 6]]],
      epilogue: "The decline is paused for a generation, long enough to meet the Europeans from strength.",
    }),
    choice("nizam-regent", {
      name: "The Nizam's Regency",
      label: "Nizam-ul-Mulk becomes regent and holds the provinces together",
      title: "The Nizam's Regency",
      description: "The ablest general of the age rules for a child emperor and stops the provinces breaking away.",
      impact: [-6, -2, -8],
      consequences: [[1724, "Hyderabad Stays Mughal", "The Nizam never founds an independent state, and the Deccan remains imperial.", [4, 6, 4]]],
      epilogue: "A regent's iron hand keeps the empire in one piece a little longer.",
    }),
  ],

  "nadir-shah-1739": [
    choice("karnal-victory", {
      name: "The Shield of Karnal",
      label: "The Mughal army defeats Nadir Shah at Karnal",
      title: "Nadir Shah Repulsed at Karnal",
      description: "Nizam-ul-Mulk and Saadat Khan fight as one. The Persian cavalry breaks against Mughal guns and Nadir Shah retreats to Kandahar.",
      impact: [6, 4, 10],
      consequences: [[1745, "The Delhi Arsenal Reforms", "Using captured Persian guns, Muhammad Shah founds a modern artillery corps trained by European gunners.", [-5, 3, 8]]],
      epilogue: "The Peacock Throne and the Koh-i-Noor stay in Delhi, and a shaken court finally modernises its army.",
    }),
    choice("tribute", {
      name: "The Ransom of Delhi",
      label: "Muhammad Shah pays a huge tribute and Nadir Shah turns back",
      title: "The Karnal Tribute",
      description: "A vast payment keeps the Persians out of Delhi. There is no massacre, and the Peacock Throne stays.",
      impact: [-15, -4, -6],
      epilogue: "Delhi is spared its massacre, but buying peace teaches every neighbour that the empire can be ransomed.",
    }),
  ],

  "plassey-1757": [
    choice("mir-jafar-loyal", {
      name: "Bengal Holds",
      label: "Mir Jafar stays loyal and the Company is driven out",
      title: "Siraj ud-Daulah Wins at Plassey",
      description: "Mir Jafar's cavalry charges. Clive's small force is overwhelmed and the Company loses Calcutta.",
      impact: [6, 4, 6],
      consequences: [[1765, "Bengal's Revenue Stays in India", "Bengal's taxes keep flowing to Murshidabad and Delhi instead of London.", [10, 0, 4]]],
      overrides: {
        "delhi-1803": ["The British Remain Traders", "The Company keeps its trading posts but never takes Delhi; Shah Alam II rules under Maratha protection.", [-2, -2, 0]],
      },
      epilogue: "The East India Company stays a trading company, and the richest province stays Indian.",
    }),
    choice("french-guns", {
      name: "The French Gambit",
      label: "French gunners from Chandernagore fight for Siraj ud-Daulah",
      title: "Franco-Bengali Victory at Plassey",
      description: "French artillery turns the battle. The British are pushed out, but France gains influence in Bengal.",
      impact: [0, -4, 2],
      consequences: [[1770, "French Officers at Court", "French officers drill Mughal and Bengali regiments.", [-2, 4, 2]]],
      epilogue: "One European patron replaces another, but the empire learns to play them against each other.",
    }),
  ],

  "delhi-1803": [
    choice("scindia-holds", {
      name: "Scindia's Delhi",
      label: "The Marathas defeat the Company at the Battle of Delhi",
      title: "Scindia Holds Delhi",
      description: "Daulat Rao Scindia's French-trained battalions beat General Lake's army, and the emperor stays under Maratha protection.",
      impact: [0, 0, -2],
      epilogue: "The British advance halts at the Yamuna, and the emperor remains an Indian ruler's charge.",
    }),
    choice("own-army", {
      name: "Shah Alam's Army",
      label: "Shah Alam II raises his own modern army",
      title: "Shah Alam's New Army",
      description: "The old emperor hires European officers and raises regiments loyal only to the throne.",
      impact: [-4, 2, 2],
      epilogue: "The throne regains a little of its own strength in its last half-century.",
    }),
  ],

  "end-1857": [
    choice("restoration", {
      name: "The Restoration of 1857",
      label: "The uprising of 1857 succeeds",
      title: "The Restoration of 1857",
      description: "The rebels hold Delhi, British reinforcements arrive too late, and Bahadur Shah Zafar is crowned again as emperor of Hindustan.",
      impact: [4, 10, 10],
      epilogue: "The Mughal crown survives into the modern age as the symbol of a free Hindustan.",
    }),
    choice("constitutional", {
      name: "The Constitutional Emperor",
      label: "Zafar negotiates a constitutional crown",
      title: "A Constitutional Emperor",
      description: "Zafar's court and rebel leaders agree on a council of princes and sepoy officers, and the British accept a treaty.",
      impact: [-6, -6, 0],
      epilogue: "The emperor becomes the head of a council, and the dynasty survives as a constitutional crown.",
    }),
  ],
};
