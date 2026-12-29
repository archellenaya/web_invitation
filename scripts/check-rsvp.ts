// Opt-in network check. Only GET the configured responder page, never submit.
import assert from 'node:assert/strict'
import { loadEnv } from 'vite'
import { chromium } from '@playwright/test'
import { cutoff, formLink, responderUrl } from '../src/utils/rsvp.ts'

const env = loadEnv('production', process.cwd(), 'VITE_RSVP_')
const base = responderUrl(env.VITE_RSVP_FORM_URL)
assert(base && base.startsWith('https://docs.google.com/'), 'Set the full Google Forms responder URL.')
const entries = ['ATTENDANCE', 'ADULTS', 'CHILDREN'].map(key => env['VITE_RSVP_' + key + '_ENTRY'])
const end = cutoff(env.VITE_RSVP_DEADLINE)
assert(!Number.isNaN(end), 'Invalid RSVP deadline.')

async function read(url: string) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) })
  assert(response.ok, 'Responder page returned HTTP ' + response.status)
  return response.text()
}

async function check(url: string) {
  const page = await read(url)
  if (Date.now() >= end) {
    assert(/no longer accepting responses/i.test(page) && !page.includes('name="partialResponse"'),
      'The site deadline passed. Verify Google Forms is closed to direct visitors.')
    console.log('The public form reports that responses are closed.')
    return
  }
  // Google renders only the first section in HTML. Inspect its public question
  // definitions for later sections. Never execute the downloaded page scripts.
  const data = page.match(/FB_PUBLIC_LOAD_DATA_\s*=\s*(\[.*?\]);\s*<\/script>/s)
  assert(data, 'Cannot read the public form. Check availability and page format.')
  const questions = JSON.parse(data[1])[1][1]
  const [name, attendance, section, adults, children, message] = questions
  assert.match(name[1], /name/i)
  assert.match(attendance[1], /attend/i)
  assert.match(adults[1], /adult/i)
  assert.match(children[1], /child/i)
  assert.match(message[1], /message/i)
  assert.deepEqual([name, attendance, adults, children, message].map(q => q[4][0][2]), [1, 1, 1, 1, 0])
  const fields = [attendance, adults, children].map(q => q[4][0])
  assert.deepEqual(fields.map(field => 'entry.' + field[0]), entries)
  type Choice = [string, unknown, number]
  assert.deepEqual(fields[0][1].map((option: Choice) => [option[0], option[2]]),
    [['Yes', section[0]], ['No', -3]], 'Check attendance choices and section routing.')
  for (const field of fields.slice(1)) {
    assert.deepEqual(field[1].map((option: Choice) => option[0]), env.VITE_RSVP_COUNT_OPTIONS.split(','))
  }

  const browser = await chromium.launch()
  try {
    const tab = await browser.newPage()
    for (const [answer, a, c] of [['Yes', 2, 0], ['Yes', 0, 1], ['Yes', 2, 3], ['No', 0, 0]] as const) {
      const html = await read(formLink(url, entries, answer, { adults: a, children: c, total: a + c }))
      const partial = await tab.evaluate(source => {
        const doc = new DOMParser().parseFromString(source, 'text/html')
        return doc.querySelector<HTMLInputElement>('input[name="partialResponse"]')?.value
      }, html)
      assert(partial, 'Google Forms did not return prefilled answers.')
      const values = new Map<number, string>(JSON.parse(partial)[0].map(
        (row: [unknown, number, string[]]) => [row[1], row[2][0]]))
      assert.deepEqual(fields.map(field => values.get(field[0])), [answer, String(a), String(c)])
    }
    console.log('Public fields, routing, options and four prefills verified. No responses submitted.')
  } finally {
    await browser.close()
  }
}

await check(base)
