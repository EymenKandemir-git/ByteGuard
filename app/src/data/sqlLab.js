// The SQL injection lab: a pretend "SchoolPortal" login with a tiny pretend
// database. Nothing here touches a real database or website.
//
// The weak login glues what the learner types straight into this query:
//   SELECT * FROM users WHERE username = '<input>' AND password = '<input>';
// A mini SQL engine below runs the WHERE part on the USERS table. It
// understands just enough SQL for the lab: 'text', numbers, column names,
// =, AND, OR, brackets and -- comments.

// The pretend table. (Storing plain passwords is another mistake this weak
// app makes; real apps store a hash.)
export const USERS = [
  { id: 1, username: 'admin', password: 'Xk9#mQ2!vR', role: 'Administrator' },
  { id: 2, username: 'sam', password: 'sunflower22', role: 'Student' },
  { id: 3, username: 'lea', password: 'blue-river-88', role: 'Teacher' },
]
export const DEMO_LOGIN = { username: 'sam', password: 'sunflower22' }

const COLUMNS = ['id', 'username', 'password', 'role']
// Words this small engine does not support (real databases do).
const UNSUPPORTED = ['SELECT', 'UNION', 'DROP', 'DELETE', 'INSERT', 'UPDATE', 'FROM', 'WHERE', 'NOT', 'LIKE', 'TABLE']

// The query split into fixed parts and the learner's input, so the page can
// colour the input and show where it ends up.
export function queryParts(username, password, safe) {
  if (safe) {
    return [{ text: 'SELECT * FROM users WHERE username = ? AND password = ?;' }]
  }
  return [
    { text: "SELECT * FROM users WHERE username = '" },
    { text: username, input: true },
    { text: "' AND password = '" },
    { text: password, input: true },
    { text: "';" },
  ]
}

class SqlError extends Error {
  constructor(code, near = '') {
    super(code)
    this.code = code // 'unterminated' | 'syntax' | 'column' | 'unsupported' | 'stacked'
    this.near = near
  }
}

// Step 1: cut the text into tokens (words, 'strings', numbers, symbols).
function tokenize(source) {
  const tokens = []
  let i = 0
  while (i < source.length) {
    const char = source[i]
    if (/\s/.test(char)) {
      i++
    } else if (source.startsWith('--', i) || char === '#') {
      break // a comment: the database ignores everything after it
    } else if (char === "'") {
      let value = ''
      i++
      for (;;) {
        if (i >= source.length) throw new SqlError('unterminated', `'${value}`)
        if (source[i] === "'") {
          if (source[i + 1] === "'") {
            value += "'" // two quotes in a row = one quote inside the text
            i += 2
            continue
          }
          i++
          break
        }
        value += source[i++]
      }
      tokens.push({ type: 'string', value })
    } else if (/[0-9]/.test(char)) {
      let value = ''
      while (i < source.length && /[0-9]/.test(source[i])) value += source[i++]
      tokens.push({ type: 'number', value: Number(value) })
    } else if (/[A-Za-z_]/.test(char)) {
      let value = ''
      while (i < source.length && /[A-Za-z0-9_]/.test(source[i])) value += source[i++]
      const upper = value.toUpperCase()
      if (upper === 'AND' || upper === 'OR') tokens.push({ type: 'keyword', value: upper })
      else if (UNSUPPORTED.includes(upper)) throw new SqlError('unsupported', value)
      else tokens.push({ type: 'ident', value: value.toLowerCase() })
    } else if (char === '=' || char === '(' || char === ')') {
      tokens.push({ type: 'op', value: char })
      i++
    } else if (char === ';') {
      tokens.push({ type: 'end', value: ';' })
      i++
    } else {
      throw new SqlError('syntax', char)
    }
  }
  return tokens
}

// Step 2: turn the tokens into a tree. AND is checked before OR, like real SQL.
function parse(tokens) {
  let pos = 0
  const peek = () => tokens[pos]
  const isKeyword = (word) => peek()?.type === 'keyword' && peek().value === word
  const near = (token) => (token ? String(token.value) : '(end of query)')

  function primary() {
    const token = peek()
    if (token?.type === 'op' && token.value === '(') {
      pos++
      const inner = orExpression()
      if (peek()?.value !== ')') throw new SqlError('syntax', near(peek()))
      pos++
      return inner
    }
    if (token && ['string', 'number', 'ident'].includes(token.type)) {
      pos++
      if (token.type === 'ident' && !COLUMNS.includes(token.value)) throw new SqlError('column', token.value)
      return { kind: 'value', token }
    }
    throw new SqlError('syntax', near(token))
  }
  function comparison() {
    const left = primary()
    if (left.kind !== 'value') return left
    if (peek()?.type === 'op' && peek().value === '=') {
      pos++
      return { kind: 'equals', left, right: primary() }
    }
    return { kind: 'single', value: left }
  }
  function andExpression() {
    let node = comparison()
    while (isKeyword('AND')) {
      pos++
      node = { kind: 'and', a: node, b: comparison() }
    }
    return node
  }
  function orExpression() {
    let node = andExpression()
    while (isKeyword('OR')) {
      pos++
      node = { kind: 'or', a: node, b: andExpression() }
    }
    return node
  }

  const tree = orExpression()
  const rest = peek()
  if (rest && rest.type !== 'end') throw new SqlError('syntax', near(rest))
  if (rest?.type === 'end' && pos + 1 < tokens.length) throw new SqlError('stacked')
  return tree
}

// Step 3: check the tree against one row of the table.
function valueOf(token, row) {
  return token.type === 'ident' ? row[token.value] : token.value
}
function test(node, row) {
  switch (node.kind) {
    case 'equals':
      return String(valueOf(node.left.token, row)) === String(valueOf(node.right.token, row))
    case 'single':
      return Number(valueOf(node.value.token, row)) !== 0 && !Number.isNaN(Number(valueOf(node.value.token, row)))
    case 'and':
      return test(node.a, row) && test(node.b, row)
    case 'or':
      return test(node.a, row) || test(node.b, row)
    default:
      return false
  }
}

// Runs the login query. Returns { rows } or { error: { code, near } }.
// safe = parameterized query: the input is only ever compared as plain text.
export function runLogin(username, password, safe) {
  if (safe) {
    return { rows: USERS.filter((row) => row.username === username && row.password === password) }
  }
  try {
    const tree = parse(tokenize(`username = '${username}' AND password = '${password}';`))
    return { rows: USERS.filter((row) => test(tree, row)) }
  } catch (error) {
    if (error instanceof SqlError) return { error: { code: error.code, near: error.near } }
    throw error
  }
}

// The missions, in order. done() gets the input and the result of a login try.
export const MISSIONS = [
  {
    id: 'normal',
    safeSwitch: false,
    done: ({ username, password, result }) =>
      result.rows?.[0]?.username === 'sam' && !`${username}${password}`.includes("'"),
  },
  {
    id: 'quote',
    safeSwitch: false,
    done: ({ result }) => Boolean(result.error),
  },
  {
    id: 'bypass',
    safeSwitch: false,
    done: ({ safe, password, result }) => !safe && result.rows?.[0]?.username === 'admin' && password !== USERS[0].password,
  },
  {
    id: 'fix',
    safeSwitch: true,
    done: ({ safe, username, password, result }) => safe && `${username}${password}`.includes("'") && result.rows?.length === 0,
  },
]
