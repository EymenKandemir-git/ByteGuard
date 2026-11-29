// The Code review lab (blueprint #19, vulnerable code spotter): short pieces of
// code with one dangerous line. The learner taps the line, then picks the fix.
// English here; other languages in data/translations/<language>.js (see localized.js).
// (Code is not translated: programmers read code in English everywhere.)

export const SNIPPETS = [
  {
    id: 'sqli',
    name: 'SQL injection',
    language: 'JavaScript',
    lines: [
      "app.get('/orders', async (req, res) => {",
      '  const user = req.query.user',
      '  const sql = "SELECT * FROM orders WHERE owner = \'" + user + "\'"',
      '  const rows = await db.query(sql)',
      '  res.json(rows)',
      '})',
    ],
    bad: 2,
    tip: 'Find the line where text typed by the visitor is glued into a database command.',
    fixes: [
      "const rows = await db.query('SELECT * FROM orders WHERE owner = ?', [user])",
      'const sql = "SELECT * FROM orders WHERE owner = \'" + user.trim() + "\'"',
      'const sql = \'SELECT * FROM orders WHERE owner = "\' + user + \'"\'',
    ],
    answer: 0,
    explain: 'A parameterised query (the ?) sends the input as data, never as part of the command. Trimming spaces or swapping quote marks changes nothing.',
  },
  {
    id: 'xss',
    name: 'Cross-site scripting (XSS)',
    language: 'JavaScript',
    lines: [
      'const params = new URLSearchParams(location.search)',
      "const name = params.get('name')",
      "const greeting = document.getElementById('greeting')",
      "greeting.innerHTML = 'Hello, ' + name + '!'",
    ],
    bad: 3,
    tip: 'Which line puts text from the web address into the page as HTML?',
    fixes: [
      "greeting.innerHTML = 'Hello, ' + name.toUpperCase() + '!'",
      "greeting.textContent = 'Hello, ' + name + '!'",
      "greeting.outerHTML = 'Hello, ' + name + '!'",
    ],
    answer: 1,
    explain: 'textContent shows the name as plain text, so a "name" like <script>…</script> can never run. innerHTML and outerHTML both run HTML.',
  },
  {
    id: 'secret',
    name: 'Hard-coded secret',
    language: 'Python',
    lines: [
      'import requests',
      '',
      'API_KEY = "demo_live_4f9a2c_NOT_A_REAL_KEY"',
      '',
      'def charge(amount):',
      '    return requests.post("https://payments.example.test/charge",',
      '        headers={"Authorization": "Bearer " + API_KEY}, json={"amount": amount})',
    ],
    bad: 2,
    tip: 'Which line would leak something valuable if this code was shared or put on GitHub?',
    fixes: [
      'API_KEY = base64.b64decode("ZGVtb19saXZlXzRmOWEyYw==")',
      '# API_KEY is in config.py, which we also commit',
      'API_KEY = os.environ["PAYMENTS_API_KEY"]',
    ],
    answer: 2,
    explain: 'Secrets belong in environment variables or a secrets manager, not in the code. Base64 is not encryption, and a committed config file leaks just the same.',
  },
  {
    id: 'hashing',
    name: 'Weak password storage',
    language: 'Python',
    lines: [
      'import hashlib',
      '',
      'def save_user(name, password):',
      '    digest = hashlib.md5(password.encode()).hexdigest()',
      '    db.insert("users", name=name, password=digest)',
    ],
    bad: 3,
    tip: 'Look at how the password is turned into something to store.',
    fixes: [
      'digest = hashlib.sha1(password.encode()).hexdigest()',
      'digest = bcrypt.hashpw(password.encode(), bcrypt.gensalt())',
      'digest = hashlib.md5(hashlib.md5(password.encode()).digest()).hexdigest()',
    ],
    answer: 1,
    explain: 'MD5 and SHA-1 are fast and unsalted, so leaked hashes are cracked with word lists. bcrypt adds a salt and is slow on purpose.',
  },
  {
    id: 'traversal',
    name: 'Path traversal',
    language: 'JavaScript',
    lines: [
      "app.get('/download', (req, res) => {",
      '  const file = req.query.file',
      "  res.sendFile('/srv/reports/' + file)",
      '})',
    ],
    bad: 2,
    tip: 'What happens if someone asks for the file "../../etc/passwd"?',
    fixes: [
      "res.sendFile('/srv/reports/' + file.toLowerCase())",
      'res.sendFile(file)',
      "res.sendFile(path.join('/srv/reports', path.basename(file)))",
    ],
    answer: 2,
    explain: 'path.basename keeps only the file name, so "../" can no longer climb out of the reports folder.',
  },
]
