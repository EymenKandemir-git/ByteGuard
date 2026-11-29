// The Packet Detective lab (blueprint #18, packet viewer puzzles): a simplified
// Wireshark-style capture of a home network with two problems hidden in it:
//   1. ARP spoofing: a laptop keeps claiming to be the router (192.168.1.1)
//   2. a DNS tunnel: an infected PC hides data in long, random DNS names
// All addresses are invented (192.168.x.x is a private range, .test can't exist).

export const ROUTER_MAC = '3c:84:6a:11:22:01'
export const SPOOF_MAC = 'de:ad:be:ef:66:66'
const PC_MAC = 'a4:5e:60:c2:10:37'
export const TUNNEL_DOMAIN = 'x7.exfil-cdn.test'

// The same "random" capture every time (a fixed seed), so the questions always fit.
function seeded(seed) {
  let x = seed
  return () => {
    x = (x * 1103515245 + 12345) % 2147483648
    return x / 2147483648
  }
}

export function buildCapture() {
  const random = seeded(7)
  const pick = (list) => list[Math.floor(random() * list.length)]
  const chunk = () => Array.from({ length: 18 }, () => pick('abcdefghijklmnopqrstuvwxyz234567'.split(''))).join('')
  const packets = []
  let time = 0
  const add = (src, dst, protocol, info) => {
    time += 0.05 + random() * 0.4
    packets.push({ no: packets.length + 1, time: time.toFixed(3), src, dst, protocol, info })
  }

  // Normal start: a laptop asks who the router is, and the real router answers.
  add(PC_MAC, 'Broadcast', 'ARP', 'Who has 192.168.1.1? Tell 192.168.1.20')
  add(ROUTER_MAC, PC_MAC, 'ARP', `192.168.1.1 is at ${ROUTER_MAC}`)
  for (let i = 0; i < 46; i++) {
    const roll = random()
    if (i % 6 === 3) add(SPOOF_MAC, 'Broadcast', 'ARP', `192.168.1.1 is at ${SPOOF_MAC}`)
    else if (roll < 0.3) add('192.168.1.37', '192.168.1.1', 'DNS', `Standard query A ${chunk()}.${TUNNEL_DOMAIN}`)
    else if (roll < 0.45) add('192.168.1.20', '192.168.1.1', 'DNS', `Standard query A ${pick(['news.example.test', 'mail.example.test', 'video.example.test'])}`)
    else if (roll < 0.55) add('192.168.1.1', '192.168.1.20', 'DNS', `Standard query response A ${pick(['203.0.113.10', '203.0.113.25', '198.51.100.7'])}`)
    else if (roll < 0.85) add('192.168.1.20', pick(['203.0.113.10', '203.0.113.25']), 'TCP', `${50000 + Math.floor(random() * 9000)} → 443 [ACK] HTTPS data`)
    else add(pick(['203.0.113.10', '203.0.113.25']), '192.168.1.20', 'TCP', `443 → ${50000 + Math.floor(random() * 9000)} [ACK] HTTPS data`)
  }
  return packets
}

// Questions, answered one after the other. Text: packetLab.questions.<id>.*
export const QUESTIONS = [
  { id: 'spoofer', options: [ROUTER_MAC, SPOOF_MAC, PC_MAC], answer: 1 },
  { id: 'tunnel', options: ['192.168.1.20', '192.168.1.37', '192.168.1.1'], answer: 1 },
  { id: 'domain', options: ['news.example.test', TUNNEL_DOMAIN, 'mail.example.test'], answer: 1 },
  { id: 'action', options: ['isolate', 'reboot', 'ignore'], answer: 0 },
]

export const PROTOCOLS = ['ARP', 'DNS', 'TCP']
