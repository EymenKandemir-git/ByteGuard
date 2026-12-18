// Upgraded Mini-CTF decoding toolbox supporting all 4 difficulty tiers (Easy -> Very Hard).
import { ArrowUpLeft, Check, Copy, Trash2, Wrench } from 'lucide-react'
import { useState } from 'react'
import { Card } from '../ui.jsx'
import { caesar, decodeJwt, fromBase64, fromBinary, fromHex, reverseText, sha256, toBase64, urlDecode, xorHex } from '../../data/ctf.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'

export default function CtfToolbox() {
  const { t } = useI18n()
  const [input, setInput] = useState('')
  const [shift, setShift] = useState(3)
  const [xorKey, setXorKey] = useState('0x2a')
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)

  async function runTool(tool) {
    let result = null
    if (tool === 'base64') result = fromBase64(input)
    if (tool === 'toBase64') result = toBase64(input)
    if (tool === 'hex') result = fromHex(input)
    if (tool === 'url') result = urlDecode(input)
    if (tool === 'binary') result = fromBinary(input)
    if (tool === 'reverse') result = reverseText(input)
    if (tool === 'caesar') result = caesar(input, -shift)
    if (tool === 'rot13') result = caesar(input, 13)
    if (tool === 'xor') result = xorHex(input, xorKey)
    if (tool === 'jwt') result = decodeJwt(input)
    if (tool === 'sha256') result = input ? await sha256(input) : null
    setOutput(result ?? t('ctf.toolError'))
  }

  function useOutputAsInput() {
    if (!output || output === t('ctf.toolError')) return
    setInput(output)
    setOutput('')
  }

  function copyOutput() {
    if (!output) return
    navigator.clipboard?.writeText(output).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const tool = 'rounded-lg bg-slate-800 px-2.5 py-1.5 font-mono text-xs font-bold text-slate-100 transition hover:bg-slate-700'
  return (
    <Card className="border-[1.5px] border-slate-700 bg-midnight! p-4 text-slate-100">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display font-extrabold text-white">
          <Wrench className="h-5 w-5 text-brand" aria-hidden="true" /> {t('ctf.toolbox')}
        </h2>
        {(input || output) && (
          <button
            type="button"
            onClick={() => {
              setInput('')
              setOutput('')
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-xs font-bold text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> {t('ctf.clear')}
          </button>
        )}
      </div>

      <label htmlFor="ctf-tool-input" className="mt-3 block text-xs font-bold text-slate-400">
        {t('ctf.toolInput')}
      </label>
      <textarea
        id="ctf-tool-input"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={2}
        spellCheck={false}
        className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 p-2 font-mono text-xs outline-none focus:border-brand sm:text-sm"
      />

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <button type="button" className={tool} onClick={() => runTool('base64')}>Base64 → text</button>
        <button type="button" className={tool} onClick={() => runTool('toBase64')}>text → Base64</button>
        <button type="button" className={tool} onClick={() => runTool('hex')}>Hex → text</button>
        <button type="button" className={tool} onClick={() => runTool('url')}>URL decode</button>
        <button type="button" className={tool} onClick={() => runTool('binary')}>Binary → text</button>
        <button type="button" className={tool} onClick={() => runTool('jwt')}>JWT decode</button>
        <button type="button" className={tool} onClick={() => runTool('rot13')}>ROT13</button>
        <button type="button" className={tool} onClick={() => runTool('reverse')}>Reverse</button>
        <button type="button" className={tool} onClick={() => runTool('sha256')}>SHA-256</button>
      </div>

      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <div className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 p-1.5">
          <button type="button" className={`${tool} shrink-0`} onClick={() => runTool('caesar')}>
            Caesar −{shift}
          </button>
          <label className="sr-only" htmlFor="ctf-shift">{t('ctf.shift')}</label>
          <input
            id="ctf-shift"
            type="number"
            min={1}
            max={25}
            value={shift}
            onChange={(e) => setShift(Math.min(25, Math.max(1, Number(e.target.value) || 1)))}
            className="w-full min-w-0 rounded border border-slate-600 bg-slate-900 px-1.5 py-1 font-mono text-xs"
          />
        </div>
        <div className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 p-1.5">
          <button type="button" className={`${tool} shrink-0`} onClick={() => runTool('xor')}>
            XOR hex
          </button>
          <label className="sr-only" htmlFor="ctf-xor-key">{t('ctf.xorKey')}</label>
          <input
            id="ctf-xor-key"
            type="text"
            value={xorKey}
            onChange={(e) => setXorKey(e.target.value)}
            placeholder="0x2a / key"
            spellCheck={false}
            className="w-full min-w-0 rounded border border-slate-600 bg-slate-900 px-1.5 py-1 font-mono text-xs"
          />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="text-xs font-bold text-slate-400">{t('ctf.toolOutput')}</p>
        {output && output !== t('ctf.toolError') && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={useOutputAsInput}
              className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-brand hover:bg-slate-700"
            >
              <ArrowUpLeft className="h-3 w-3" aria-hidden="true" /> {t('ctf.useOutput')}
            </button>
            <button
              type="button"
              onClick={copyOutput}
              className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-slate-200 hover:bg-slate-700"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
              {copied ? t('ctf.copied') : t('ctf.copy')}
            </button>
          </div>
        )}
      </div>
      <output className="mt-1 block max-h-36 min-h-9 overflow-y-auto whitespace-pre-wrap break-all rounded-lg bg-slate-900 p-2 font-mono text-xs text-brand sm:text-sm" aria-live="polite">
        {output}
      </output>
    </Card>
  )
}
