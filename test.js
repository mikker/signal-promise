const test = require('brittle')
const Signal = require('./')

test('basic notify', async (t) => {
  const s = new Signal()

  let notified = false
  s.wait().then(() => {
    notified = true
  })

  t.is(notified, false)
  s.notify()

  await Promise.resolve()
  t.is(notified, true)
})

test('notify with error', async (t) => {
  const s = new Signal()

  const err = new Error('test error')
  const promise = s.wait()

  s.notify(err)

  await t.exception(async () => promise, /test error/)
})

test('wait with timeout resolves on notify', async (t) => {
  const s = new Signal()

  setTimeout(() => s.notify(), 10)

  const result = await s.wait(1000)
  t.is(result, true)
})

test('wait with timeout resolves after timeout', async (t) => {
  const s = new Signal()

  const result = await s.wait(10)
  t.is(result, true)
})

test('multiple waits with timeout', async (t) => {
  const s = new Signal()

  const p1 = s.wait(50)
  const p2 = s.wait(50)

  s.notify()

  const [r1, r2] = await Promise.all([p1, p2])
  t.is(r1, true)
  t.is(r2, true)
})

test('notify without wait is a no-op', (t) => {
  const s = new Signal()
  s.notify() // Should not throw
  t.pass()
})
