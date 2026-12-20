import assert from 'node:assert/strict'
import { test } from 'node:test'
import { problemWith } from '../src/worker.js'

test('ordinary one-line messages pass', () => {
  for (const message of ['Love the builds page!', 'Atelier saved my applications, thanks', 'नमस्ते, great work', 'gg', 'Version 2.0 when?', 'Nice work. Keep going']) {
    assert.equal(problemWith('Asha', message), null, message)
  }
})

test('links, markup, junk and abuse are refused', () => {
  const refused = [
    'check https://spam.example now',
    'visit www.cheap-pills.com',
    'best deals at cheap-pills.xyz today',
    '<script>alert(1)</script> hi',
    '[url=x]click[/url]',
    'aaaaaaaaaaaaaaaaaaaa',
    '!!!! ???? 1234',
    'buy viagra today',
    'you are a FUCK',
    'x',
    'a'.repeat(141),
  ]
  for (const message of refused) assert.notEqual(problemWith('Asha', message), null, message)
  assert.notEqual(problemWith('casino', 'hello there'), null)
  assert.notEqual(problemWith('a'.repeat(31), 'hello there'), null)
})

test('a blocked word inside an innocent word does not trip the filter', () => {
  for (const message of ['Essex is lovely', 'I assess builds weekly', 'cocktail hour', 'Scunthorpe represent']) assert.equal(problemWith('Sam', message), null, message)
})
