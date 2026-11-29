// The firewall rules lab: missions, test traffic and how rules are checked.
//
// A rule says: allow/block + which service (port) + who it comes from.
// Rules are checked from top to bottom; the first rule that matches decides.
// If no rule matches, the default rule blocks the connection ("default deny").
// The text for every id below is in the translation files under "firewall".

// Services and their port numbers.
export const SERVICES = ['https', 'http', 'ssh', 'db', 'any']
export const PORTS = { https: 443, http: 80, ssh: 22, db: 3306 }

// Who a rule can be about.
export const SOURCES = ['any', 'school', 'webserver', 'attacker']

// Where test traffic comes from. The web server and the student laptop are
// both inside the school network (10.0.0.0/24).
export const ORIGINS = ['internet', 'laptop', 'webserver', 'attacker']

function sourceMatches(source, origin) {
  if (source === 'any') return true
  if (source === 'school') return origin === 'laptop' || origin === 'webserver'
  return source === origin
}

// Which rule decides this connection? Returns { action, ruleIndex }.
// ruleIndex is null when the default "block everything else" rule decided.
export function evaluate(rules, packet) {
  const ruleIndex = rules.findIndex(
    (rule) => sourceMatches(rule.source, packet.from) && (rule.service === 'any' || rule.service === packet.service),
  )
  if (ruleIndex === -1) return { action: 'block', ruleIndex: null }
  return { action: rules[ruleIndex].action, ruleIndex }
}

// Each mission starts with some rules already in place and a list of test
// connections with the result they SHOULD get.
export const MISSIONS = [
  {
    id: 'website',
    startRules: [],
    traffic: [
      { from: 'internet', service: 'https', expect: 'allow' },
      { from: 'internet', service: 'ssh', expect: 'block' },
      { from: 'attacker', service: 'db', expect: 'block' },
    ],
  },
  {
    id: 'admins',
    startRules: [{ action: 'allow', service: 'https', source: 'any' }],
    traffic: [
      { from: 'laptop', service: 'ssh', expect: 'allow' },
      { from: 'internet', service: 'ssh', expect: 'block' },
      { from: 'internet', service: 'https', expect: 'allow' },
    ],
  },
  {
    id: 'attacker',
    startRules: [
      { action: 'allow', service: 'https', source: 'any' },
      { action: 'allow', service: 'ssh', source: 'school' },
    ],
    traffic: [
      { from: 'attacker', service: 'https', expect: 'block' },
      { from: 'internet', service: 'https', expect: 'allow' },
      { from: 'laptop', service: 'ssh', expect: 'allow' },
    ],
  },
  {
    id: 'database',
    startRules: [
      { action: 'block', service: 'any', source: 'attacker' },
      { action: 'allow', service: 'https', source: 'any' },
      { action: 'allow', service: 'ssh', source: 'school' },
    ],
    traffic: [
      { from: 'webserver', service: 'db', expect: 'allow' },
      { from: 'laptop', service: 'db', expect: 'block' },
      { from: 'internet', service: 'db', expect: 'block' },
      { from: 'internet', service: 'https', expect: 'allow' },
    ],
  },
]

// The rule a learner gets when they press "Add rule".
export const NEW_RULE = { action: 'allow', service: 'https', source: 'any' }
