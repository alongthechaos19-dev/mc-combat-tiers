// Blocks inappropriate MCCT minis usernames (slurs, sexual words, swearing, hate symbols).
// Catches common tricks: capitals, underscores, numbers for letters (n1gg3r),
// repeated letters (fuuuck) and words hidden inside longer names.

// Blocked anywhere in the name, even inside other words
const ANYWHERE = [
  // slurs
  "nigger", "nigga", "niger", "nigr", "negro", "faggot", "fagot", "faggit", "retard", "tranny", "trannie", "kike", "chink",
  "wetback", "beaner", "raghead", "towelhead", "sandnig", "spook", "gypsy", "coon", "darkie", "golliwog", "shemale",
  // sexual
  "fuck", "fuk", "fck", "phuck", "fvck", "cunt", "bitch", "biatch", "whore", "slut", "pussy", "penis", "vagina", "porn",
  "rapist", "raping", "molest", "pedo", "paedo", "jizz", "dildo", "horny", "hentai", "blowjob", "handjob", "cumshot",
  "cumslut", "boner", "boob", "titty", "titties", "nipple", "orgasm", "masturb", "jerkoff", "wank", "twat", "erection",
  "milf", "onlyfans", "nude", "naked", "dick", "cock", "testicle", "scrotum", "semen", "sperm", "clit", "ejacul",
  "bdsm", "fetish", "incest", "bestiality", "zoophil", "loli", "shota", "sexy", "sex",
  // swearing
  "shit", "asshole", "arsehole", "bastard", "bollock", "motherf", "dumbass", "jackass", "dipshit", "douche",
  // hate / violence
  "nazi", "hitler", "heil", "kkk", "swastika", "holocaust", "genocide", "killyourself", "suicide", "terrorist",
];

// Blocked only as a whole word ("BigAss" or "ass_man" but not "Bass" or "Class")
const WHOLE_WORD = ["ass", "arse", "cum", "rape", "anal", "fag", "fags", "spic", "spick", "gook", "paki", "dyke", "tit", "tits", "prick", "crap", "piss", "damn", "hell", "slave", "jew", "nig", "nog", "homo", "gay", "lesbo", "porno", "xxx", "sexx", "pp", "pee", "poop", "hoe", "hoes", "thot", "anus", "isis", "kys"];

// Normal words that contain a blocked bit
const ALLOWED = ["scunthorpe", "cocktail", "cockatoo", "cockatiel", "peacock", "hancock", "shuttlecock", "dickens", "hitchcock", "therapist", "grape", "drape", "skyscraper", "assassin", "essex", "sussex", "middlesex", "snigger", "shoe", "hoey", "hoes", "whoever", "shoes", "spookie", "tycoon", "raccoon", "cocoon", "pedometer", "pedal", "pedestal", "bitchute", "nigeria", "anusha", "sexton", "sextant", "lolipop", "lolly", "shotaro", "analys", "canal", "montenegro", "torpedo", "fukushima", "swank", "draping", "scraping", "basement", "cockpit", "cockroach", "thorny"];

const LEET = { 0: "o", 1: "i", 2: "z", 3: "e", 4: "a", 5: "s", 6: "g", 7: "t", 8: "b", 9: "g", "@": "a", $: "s", "!": "i", "|": "i" };
const leet = (s, one = "i") => s.toLowerCase().replace(/[0-9@$!|]/g, (c) => (c === "1" ? one : LEET[c]));
const squash = (s) => s.replace(/(.)\1+/g, "$1"); // fuuuck -> fuck

// Each term plus its squashed form, unless squashing makes it too short to be safe ("boob" -> "bob", "kkk" -> "k")
const withSquashed = (list) => list.flatMap((t) => (squash(t).length >= 4 ? [t, squash(t)] : [t]));

// Returns true if the name is not allowed
export function isBadName(name) {
  const raw = String(name || "");
  const variants = new Set();
  for (const one of ["i", "l"]) {
    let flat = leet(raw, one).replace(/[^a-z]/g, "");
    for (const ok of ALLOWED) flat = flat.split(ok).join("~"); // remove allowed words first
    variants.add(flat);
    variants.add(squash(flat));
  }
  const terms = withSquashed(ANYWHERE);
  for (const v of variants) if (terms.some((t) => v.includes(t))) return true;

  // Whole words: split on _, numbers and CamelCase ("BigAss" -> big, ass)
  const parts = raw.replace(/([a-z])([A-Z])/g, "$1 $2");
  const words = [
    ...parts.split(/[^A-Za-z]+/).map((w) => w.toLowerCase()),
    // and with numbers read as letters ("n1g" -> nig)
    ...parts.split(/[^A-Za-z0-9@$!|]+/).flatMap((w) => [leet(w, "i"), leet(w, "l")]).map((w) => w.replace(/[^a-z]/g, "")),
  ];
  const whole = new Set(withSquashed(WHOLE_WORD));
  return words.some((w) => whole.has(w) || whole.has(squash(w)));
}
