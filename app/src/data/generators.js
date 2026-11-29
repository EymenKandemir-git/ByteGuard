// Generated practice (blueprint #56): templates that make fresh questions every
// time, so answers can't be memorised. Each template was written and checked
// by hand; only the brands, addresses and numbers change.
// All brands and domains are invented (.test domains can never exist).
// Text: gen.<template>.* in the translation files.

const BRANDS = ['nimbus-bank', 'parcelgo', 'streamflix', 'shopmart', 'cloudbox', 'citypay']
const EVIL = ['secure-check.test', 'login-verify.test', 'account-help.test', 'update-now.test', 'id-confirm.test']
const WORDS = ['violin', 'cactus', 'harbor', 'orbit', 'pepper', 'glacier', 'lantern', 'meadow', 'rocket', 'walnut', 'tundra', 'velvet']
const NAMES = ['Emma', 'Lucas', 'Mila', 'Noah', 'Sara', 'Adam']
const PORTS = [
  [22, 'SSH'],
  [25, 'SMTP (email)'],
  [53, 'DNS'],
  [80, 'HTTP'],
  [443, 'HTTPS'],
  [3389, 'RDP (remote desktop)'],
  [3306, 'MySQL'],
  [445, 'SMB (file sharing)'],
]

const pick = (list) => list[Math.floor(Math.random() * list.length)]
const shuffled = (list) => [...list].sort(() => Math.random() - 0.5)

// "Who really controls this address?"
function domainOwner(t) {
  const brand = pick(BRANDS)
  const evil = pick(EVIL)
  const variants = [
    { url: `https://login.${brand}.com.${evil}/verify`, owner: evil },
    { url: `https://www.${brand}.com@${evil}/account`, owner: evil },
    { url: `https://${brand}.com/login`, owner: `${brand}.com` },
    { url: `https://help.${brand}.com/reset`, owner: `${brand}.com` },
    { url: `https://${brand}-support.test/login`, owner: `${brand}-support.test` },
  ]
  const { url, owner } = pick(variants)
  const options = shuffled([...new Set([owner, `${brand}.com`, evil, `${brand}-support.test`])]).slice(0, 3)
  if (!options.includes(owner)) options[0] = owner
  return { type: 'mc', question: t('gen.domain.q', { url }), options, answer: options.indexOf(owner), explain: t('gen.domain.explain', { owner }) }
}

// "Which password is strongest?"
function strongest(t) {
  const passphrase = shuffled(WORDS).slice(0, 4).join('-')
  const weak1 = `${pick(NAMES)}${2000 + Math.floor(Math.random() * 27)}!`
  const weak2 = pick(['P@ssw0rd1', 'Summer2026', 'qwerty123', 'Welcome1!', 'Iloveyou7'])
  const options = shuffled([passphrase, weak1, weak2])
  return { type: 'mc', question: t('gen.strongest.q'), options, answer: options.indexOf(passphrase), explain: t('gen.strongest.explain', { pass: passphrase }) }
}

// "Which service uses port N?"
function port(t) {
  const [number, service] = pick(PORTS)
  const others = shuffled(PORTS.filter(([n]) => n !== number)).slice(0, 2).map(([, s]) => s)
  const options = shuffled([service, ...others])
  return { type: 'mc', question: t('gen.port.q', { port: number }), options, answer: options.indexOf(service), explain: t('gen.port.explain', { port: number, service }) }
}

// "Is this message phishing?" (true/false)
function message(t) {
  const brand = pick(BRANDS)
  const phish = Math.random() < 0.5
  const text = phish
    ? t('gen.message.phish', { brand, link: `${brand}.${pick(EVIL)}`, hours: pick([2, 6, 12, 24]) })
    : t('gen.message.legit', { brand })
  return { type: 'tf', statement: t('gen.message.statement', { text }), answer: phish, explain: t(phish ? 'gen.message.whyPhish' : 'gen.message.whyLegit') }
}

const TEMPLATES = [domainOwner, strongest, port, message]

// n fresh questions, mixing every template. Ids start with "gen/", so they are
// not saved as review cards (they will never look the same again).
export function generateDrill(t, n = 8) {
  return Array.from({ length: n }, (_, i) => ({ ...TEMPLATES[i % TEMPLATES.length](t), id: `gen/${i}` }))
}
