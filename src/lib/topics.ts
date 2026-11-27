// SteelTutor topic content — bundled so the app works offline / without AI.
// Facts here are the same ones from Ahmad's metallurgy series (Ironmaking first).
export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number; // index into options
  why: string;
}

export interface Topic {
  id: string;
  title: string;
  group: string;
  oneLiner: string;
  summary: string;
  keyPoints: string[];
  quiz: QuizQuestion[];
}

export const TOPICS: Topic[] = [
  {
    id: "sintering",
    title: "Sintering",
    group: "Ironmaking 1/7",
    oneLiner: "Turning iron ore fines into lumpy feed a blast furnace can breathe through.",
    summary:
      "Fine iron ore cannot go straight into a blast furnace — it would block the gas flow. " +
      "In sintering, iron ore fines are mixed with coke breeze and limestone, laid on a moving grate, " +
      "and ignited from the top. The coke burns at roughly 1,300–1,480 °C, partly melting the mix so the " +
      "particles fuse into a strong, porous lump called sinter. Sinter is then cooled, crushed to size, " +
      "and charged to the blast furnace.",
    keyPoints: [
      "Feed: iron ore fines + coke breeze (fuel) + limestone/dolomite (flux).",
      "Ignition from the top; the burn front moves down through the bed.",
      "Peak temperatures around 1,300–1,480 °C partly melt the mix.",
      "Product: strong, porous sinter — sized, then charged to the blast furnace.",
    ],
    quiz: [
      {
        q: "Why can't fine iron ore go straight into a blast furnace?",
        options: [
          "It would block the upward gas flow through the burden",
          "It melts too slowly at furnace temperatures",
          "It contains too much carbon",
        ],
        answer: 0,
        why: "A packed bed of fines chokes gas flow; sinter gives a lumpy, permeable burden.",
      },
      {
        q: "What provides the heat in the sintering process?",
        options: ["Burning coke breeze mixed into the bed", "Electric arc heating", "Hot blast from the furnace"],
        answer: 0,
        why: "Coke breeze in the mix burns as the flame front travels down through the bed.",
      },
    ],
  },
  {
    id: "pelletizing",
    title: "Pelletizing",
    group: "Ironmaking 2/7",
    oneLiner: "Rolling fine concentrate into uniform balls, then hardening them with heat.",
    summary:
      "Pelletizing handles concentrates too fine even for sintering. The fine ore is mixed with a binder " +
      "(usually bentonite) and a little water, then rolled in a disc pelletizer or drum into green balls " +
      "about 9–16 mm across. The green pellets are dried and indurated — fired at roughly 1,250–1,350 °C — " +
      "so they become hard, round pellets with uniform size and high iron content, ideal for the blast " +
      "furnace or direct reduction.",
    keyPoints: [
      "Feed: very fine iron ore concentrate + bentonite binder + water.",
      "Balling: disc pelletizer rolls the mix into green pellets, 9–16 mm.",
      "Induration: firing at about 1,250–1,350 °C hardens the pellets.",
      "Product: uniform, high-Fe pellets for blast furnace or DRI.",
    ],
    quiz: [
      {
        q: "What is the binder most commonly added when balling pellets?",
        options: ["Bentonite clay", "Coke breeze", "Quicklime"],
        answer: 0,
        why: "Bentonite holds the fine particles together in green pellets until induration.",
      },
      {
        q: "What does induration do to green pellets?",
        options: [
          "Fires them at ~1,250–1,350 °C so they become hard and strong",
          "Cools them quickly to form martensite",
          "Dissolves the binder out of the pellet",
        ],
        answer: 0,
        why: "Induration is the high-temperature firing step that gives pellets their strength.",
      },
    ],
  },
  {
    id: "blast-furnace",
    title: "Blast Furnace",
    group: "Ironmaking 3/7",
    oneLiner: "Reducing iron ore to liquid hot metal with coke, hot blast, and limestone.",
    summary:
      "The blast furnace turns iron ore into liquid iron. Sinter, pellets or lump ore are charged at the top " +
      "with coke and limestone, while hot air (the hot blast, ~1,000–1,200 °C) is blown in at the bottom. " +
      "Coke burns to carbon monoxide, which strips oxygen from the ore as the burden descends and heats up. " +
      "Near the bottom, at about 1,500 °C, iron melts and picks up carbon, becoming hot metal (~4% C), while " +
      "gangue and flux form a liquid slag that floats on top. Both are tapped from the furnace.",
    keyPoints: [
      "Charge: ore (sinter/pellets/lump) + coke + limestone, from the top.",
      "Hot blast (~1,000–1,200 °C) enters at the tuyeres near the bottom.",
      "CO from burning coke reduces Fe₂O₃/Fe₃O₄ to metallic iron.",
      "Products: hot metal (~1,500 °C, ~4% C) and liquid slag, tapped separately.",
    ],
    quiz: [
      {
        q: "What gas does most of the chemical reduction of iron ore in the blast furnace?",
        options: ["Carbon monoxide (CO)", "Hydrogen sulfide", "Nitrogen"],
        answer: 0,
        why: "CO from burning coke strips oxygen from the iron oxides as the burden descends.",
      },
      {
        q: "Why is limestone charged into the blast furnace?",
        options: [
          "It fluxes the gangue into a liquid slag",
          "It supplies the carbon for reduction",
          "It cools the hot blast",
        ],
        answer: 0,
        why: "Limestone (CaCO₃) combines with silica and alumina gangue to form fluid slag.",
      },
    ],
  },
  {
    id: "bof",
    title: "Basic Oxygen Furnace (BOF)",
    group: "Steelmaking",
    oneLiner: "Blowing pure oxygen through hot metal to burn out carbon and make steel.",
    summary:
      "The basic oxygen furnace converts hot metal from the blast furnace into steel. A water-cooled lance " +
      "blows pure oxygen onto the surface of the molten hot metal (with some scrap added to control " +
      "temperature). The oxygen oxidises carbon, silicon and manganese; carbon leaves as CO gas, and the " +
      "reaction heat is so intense the blow finishes in about 15–20 minutes. Lime is added to form a basic " +
      "slag that removes phosphorus and sulfur. The result is liquid steel at about 1,600–1,650 °C.",
    keyPoints: [
      "Charge: hot metal (~75–80%) + scrap steel, plus lime as flux.",
      "Pure oxygen blown through a lance oxidises C, Si, Mn.",
      "Carbon leaves as CO; the blow takes ~15–20 minutes.",
      "Basic slag (lime) removes phosphorus and sulfur.",
    ],
    quiz: [
      {
        q: "What does the oxygen blow mainly remove from hot metal to make steel?",
        options: ["Carbon", "Iron", "Calcium"],
        answer: 0,
        why: "Hot metal holds ~4% C; blowing oxygen burns carbon out as CO until steel (~<2% C) remains.",
      },
      {
        q: "Why is scrap added to the BOF charge?",
        options: [
          "To absorb excess heat and control the melt temperature",
          "To supply oxygen for the blow",
          "To add carbon to the steel",
        ],
        answer: 0,
        why: "The oxidation reactions release huge heat; cold scrap acts as a coolant and recycles steel.",
      },
    ],
  },
  {
    id: "fe-c-diagram",
    title: "Iron–Carbon Diagram",
    group: "Fundamentals",
    oneLiner: "The map that tells you which phases steel has at any temperature and carbon level.",
    summary:
      "The iron–carbon diagram plots temperature against carbon content (up to 6.67% C, Fe₃C cementite). " +
      "Its key landmarks: ferrite (α, soft, BCC, almost no carbon), austenite (γ, FCC, dissolves up to 2.11% C), " +
      "and cementite (Fe₃C, hard and brittle). At 0.76% C and 727 °C, austenite transforms in one step to " +
      "pearlite — alternating layers of ferrite and cementite — the eutectoid reaction. Steels are the alloys " +
      "below 2.11% C; above that, they are cast irons. Every heat treatment is a trip across this map.",
    keyPoints: [
      "Ferrite (α): BCC, soft, max ~0.02% C. Austenite (γ): FCC, dissolves up to 2.11% C.",
      "Cementite (Fe₃C): 6.67% C, hard and brittle.",
      "Eutectoid: 0.76% C at 727 °C — austenite → pearlite (ferrite + cementite layers).",
      "Below 2.11% C = steel; above = cast iron.",
    ],
    quiz: [
      {
        q: "At the eutectoid point, austenite transforms into what?",
        options: ["Pearlite (ferrite + cementite)", "Martensite", "Bainite"],
        answer: 0,
        why: "At 0.76% C and 727 °C, austenite decomposes into layered ferrite and cementite — pearlite.",
      },
      {
        q: "How much carbon can austenite dissolve at most?",
        options: ["2.11%", "0.02%", "6.67%"],
        answer: 0,
        why: "Austenite (FCC) holds up to 2.11% C at 1,147 °C; ferrite holds only ~0.02%.",
      },
    ],
  },
  {
    id: "quench-temper",
    title: "Quenching & Tempering",
    group: "Heat Treatment",
    oneLiner: "Hardening steel by rapid cooling, then softening it just enough to survive.",
    summary:
      "Quenching and tempering is the classic hardening treatment. Steel is heated into the austenite region " +
      "(above ~727 °C, typically 850–900 °C), then cooled fast — in water, oil, or polymer — so the austenite " +
      "cannot form pearlite and instead shears into martensite, a very hard but brittle phase. The steel is " +
      "then tempered: reheated to a moderate temperature (150–650 °C) and held, which lets some carbon move, " +
      "relieves internal stress, and trades a little hardness for much-needed toughness.",
    keyPoints: [
      "Austenitise: heat above ~727 °C (usually 850–900 °C).",
      "Quench fast (water/oil) → martensite: very hard, brittle, stressed.",
      "Temper at 150–650 °C: relieves stress, restores toughness, keeps most hardness.",
      "Higher tempering temperature = tougher but softer steel.",
    ],
    quiz: [
      {
        q: "What phase forms when austenite is quenched fast enough to skip pearlite?",
        options: ["Martensite", "Ferrite", "Cementite"],
        answer: 0,
        why: "Rapid cooling traps carbon in a distorted lattice — martensite, hard and brittle.",
      },
      {
        q: "What is the purpose of tempering after quenching?",
        options: [
          "Trade a little hardness for toughness and relieve stress",
          "Add more carbon to the steel",
          "Melt the surface for a smooth finish",
        ],
        answer: 0,
        why: "Tempering lets carbon diffuse slightly, relaxing the stressed martensite into tougher steel.",
      },
    ],
  },
  {
    id: "coke-making",
    title: "Coke Making",
    group: "Ironmaking 4/7",
    oneLiner: "Baking coking coal without air to make the strong, porous carbon the blast furnace needs.",
    summary:
      "Coke is made by heating selected coking coal in a coke oven battery to about 1,000–1,100 °C " +
      "in the absence of air, for roughly 15–20 hours. Volatile matter is driven off as coke oven gas, " +
      "coal tar and ammonia, leaving a hard, porous residue that is mostly carbon. Coke does three jobs " +
      "in the blast furnace at once: it is the fuel, the reducing agent that makes carbon monoxide, and " +
      "the permeable support that keeps the burden open so gas can flow up through it.",
    keyPoints: [
      "Feed: coking coal, heated to ~1,000–1,100 °C without air for ~15–20 hours.",
      "Volatiles leave as coke oven gas, coal tar and ammonia (recovered as by-products).",
      "Product: hard, porous coke — mostly carbon, strong enough to support the burden.",
      "Three roles in the blast furnace: fuel, reductant, and gas-permeable support.",
    ],
    quiz: [
      {
        q: "Why is coking coal heated without air?",
        options: [
          "So it carbonises instead of burning away to ash",
          "So it melts into liquid iron",
          "So it absorbs oxygen from the air",
        ],
        answer: 0,
        why: "Without air the coal cannot burn; instead volatiles are driven off and carbon is left behind as coke.",
      },
      {
        q: "Which of these is NOT one of coke's three jobs in the blast furnace?",
        options: ["Supplying iron ore to the furnace", "Fuel", "Reducing agent and burden support"],
        answer: 0,
        why: "Coke is fuel, reductant and support — the iron comes from ore, sinter and pellets.",
      },
    ],
  },
  {
    id: "dri",
    title: "Direct Reduced Iron (DRI)",
    group: "Ironmaking 5/7",
    oneLiner: "Taking the oxygen out of iron ore without melting it — solid-state reduction.",
    summary:
      "Direct reduced iron is made by reducing iron ore or pellets in the solid state, below the melting " +
      "point, typically at about 800–1,050 °C. A reducing gas — usually hydrogen and carbon monoxide made " +
      "from natural gas, as in a MIDREX shaft furnace — strips oxygen from the ore without melting it. " +
      "The product is sponge iron: porous, metallic iron with typically 90–94% metallisation and very " +
      "little carbon. DRI is a clean, low-residual feed for the electric arc furnace.",
    keyPoints: [
      "Solid-state reduction at ~800–1,050 °C — the ore never melts.",
      "Reducing gas is usually H₂ + CO from natural gas (MIDREX shaft furnace).",
      "Product: sponge iron, typically 90–94% metallised, low in carbon and residuals.",
      "Main use: clean feed for the electric arc furnace.",
    ],
    quiz: [
      {
        q: "How is DRI different from blast-furnace hot metal?",
        options: [
          "DRI is made in the solid state and never melts; hot metal is liquid iron",
          "DRI contains more carbon than hot metal",
          "DRI is made by melting scrap steel",
        ],
        answer: 0,
        why: "Direct reduction happens below the melting point, so DRI is porous solid iron, not liquid.",
      },
      {
        q: "What is the usual reducing gas for gas-based DRI?",
        options: ["Hydrogen + carbon monoxide from natural gas", "Pure oxygen", "Nitrogen"],
        answer: 0,
        why: "Reformed natural gas gives H₂ and CO, which strip oxygen from the ore in a shaft furnace.",
      },
    ],
  },
  {
    id: "eaf",
    title: "Electric Arc Furnace (EAF)",
    group: "Steelmaking",
    oneLiner: "Melting scrap and DRI with a lightning-hot electric arc.",
    summary:
      "The electric arc furnace melts scrap steel — and often DRI — using the heat of an electric arc " +
      "struck between graphite electrodes and the charge. The arc itself is far hotter than the steel, " +
      "and the bath reaches about 1,600 °C, where the scrap melts and is refined with oxygen and lime. " +
      "A heat can be mostly or entirely scrap, which makes the EAF the workhorse of steel recycling. " +
      "Tapping is typically at about 1,600–1,650 °C, after which the steel goes to ladle refining and " +
      "continuous casting.",
    keyPoints: [
      "Charge: scrap steel and/or DRI, melted by an electric arc from graphite electrodes.",
      "Bath temperature about 1,600 °C; tapping typically ~1,600–1,650 °C.",
      "Oxygen and lime refine the melt and form a slag that removes phosphorus.",
      "Can run on nearly 100% scrap — the main route for recycling steel.",
    ],
    quiz: [
      {
        q: "What is the main heat source in an electric arc furnace?",
        options: [
          "An electric arc between graphite electrodes and the charge",
          "Burning coke breeze",
          "A blast of pure oxygen alone",
        ],
        answer: 0,
        why: "The arc's electrical energy melts the scrap; oxygen and lime are for refining, not the main heat.",
      },
      {
        q: "Why is the EAF important for recycling?",
        options: [
          "It can melt almost entirely scrap steel",
          "It cannot melt scrap at all",
          "It only works with iron ore",
        ],
        answer: 0,
        why: "An EAF charge can be nearly 100% scrap, so old steel becomes new steel.",
      },
    ],
  },
  {
    id: "continuous-casting",
    title: "Continuous Casting",
    group: "Steelmaking",
    oneLiner: "Pouring liquid steel once and getting a solid strand out the other end.",
    summary:
      "Continuous casting turns liquid steel directly into solid slabs, blooms or billets without making " +
      "ingots first. Liquid steel at about 1,500–1,550 °C is poured from the ladle through a tundish into " +
      "a water-cooled copper mould, where a solid shell forms. The strand is pulled out, cooled further " +
      "with water sprays, fully solidifies, and is cut to length. Almost all modern steel is cast this " +
      "way — it is faster, cleaner and gives a more uniform product than ingot casting.",
    keyPoints: [
      "Liquid steel (~1,500–1,550 °C) flows ladle → tundish → water-cooled copper mould.",
      "A solid shell forms in the mould; the strand is withdrawn continuously.",
      "Secondary cooling with water sprays finishes solidification before cutting.",
      "Products: slabs, blooms and billets — nearly all modern steel is cast this way.",
    ],
    quiz: [
      {
        q: "What does the water-cooled copper mould do in continuous casting?",
        options: [
          "Forms a solid shell on the liquid steel so a strand can be pulled out",
          "Melts the scrap charge",
          "Removes carbon from the steel",
        ],
        answer: 0,
        why: "The mould chills the surface into a shell strong enough to contain the liquid core.",
      },
      {
        q: "What did continuous casting largely replace?",
        options: ["Ingot casting", "Sintering", "Coke making"],
        answer: 0,
        why: "Steel used to be poured into ingots and then reheated and rolled; continuous casting skips that step.",
      },
    ],
  },
  {
    id: "corrosion",
    title: "Corrosion",
    group: "Performance",
    oneLiner: "Why steel rusts — and how to stop it.",
    summary:
      "Corrosion of steel is an electrochemical process: iron gives up electrons at an anodic site and " +
      "dissolves, while oxygen and water take up the electrons at a cathodic site. The familiar product " +
      "is rust, hydrated iron oxide. Rust needs both water and oxygen — dry steel in dry air barely " +
      "rusts, while salt water speeds it up greatly. Protection works by blocking the reaction: paint " +
      "and coatings keep water and oxygen out, galvanising adds a zinc layer that corrodes first " +
      "(sacrificial protection), and stainless steel — with at least about 10.5% chromium — forms a " +
      "thin, self-healing passive film.",
    keyPoints: [
      "Rust is electrochemical: iron dissolves at anodes, oxygen + water react at cathodes.",
      "Both water and oxygen are needed; salt water accelerates corrosion greatly.",
      "Coatings block water and oxygen from the surface.",
      "Zinc galvanising corrodes sacrificially; stainless steel (≥ ~10.5% Cr) forms a passive film.",
    ],
    quiz: [
      {
        q: "What two things does steel need to rust?",
        options: ["Water and oxygen", "Heat and carbon", "Nitrogen and hydrogen"],
        answer: 0,
        why: "Rust is an electrochemical reaction that needs both an electrolyte (water) and oxygen.",
      },
      {
        q: "Why does a zinc coating protect steel even when scratched?",
        options: [
          "Zinc corrodes first, sacrificing itself to protect the iron",
          "Zinc is harder than steel",
          "Zinc melts and seals the scratch",
        ],
        answer: 0,
        why: "Zinc is more reactive than iron, so it acts as a sacrificial anode and the steel stays protected.",
      },
    ],
  },
  {
    id: "fatigue",
    title: "Fatigue",
    group: "Performance",
    oneLiner: "How repeated small loads can break a part that would never fail in one pull.",
    summary:
      "Fatigue is failure under repeated, cyclic loading at stresses well below the yield strength. " +
      "A crack starts at a stress concentration — a sharp corner, a hole, a scratch, or an inclusion — " +
      "then grows a tiny amount with each cycle until the remaining cross-section can no longer carry " +
      "the load and fractures suddenly. The S–N curve plots stress against the number of cycles to " +
      "failure. Many steels show an endurance limit — a stress below which they can survive very large " +
      "numbers of cycles — often around half the tensile strength. Good surface finish, gentle " +
      "transitions and compressive surface treatments all improve fatigue life.",
    keyPoints: [
      "Fatigue failure happens under cyclic loading below the yield strength.",
      "Cracks start at stress concentrations: corners, holes, scratches, inclusions.",
      "Each cycle grows the crack a little until sudden fracture.",
      "Many steels have an endurance limit around half the tensile strength; smooth surfaces and gentle transitions help.",
    ],
    quiz: [
      {
        q: "What is special about fatigue failure compared with a single overload?",
        options: [
          "It happens at stresses below the yield strength, after many cycles",
          "It needs the steel to melt first",
          "It only happens in compression",
        ],
        answer: 0,
        why: "Repeated loading grows a crack slowly until the part fails suddenly at a low stress.",
      },
      {
        q: "Where do fatigue cracks usually start?",
        options: [
          "At a stress concentration such as a sharp corner or scratch",
          "In the middle of a perfectly smooth, thick section",
          "Only at welds made of stainless steel",
        ],
        answer: 0,
        why: "Stress concentrates at corners, holes and surface defects, so cracks nucleate there first.",
      },
    ],
  },
];
