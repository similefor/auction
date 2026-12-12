const test = require('node:test')
const assert = require('node:assert/strict')
const {calculate} = require('../investment.js')
const model = {
  price: 100000000, tax: 2000000, repair: 3000000, deposit: 5000000,
  levy: 7000000, loan: 50000000, interest: 4, holding: 1000000, growth: 0, disposal: 1000000
}
test('additional obligations and interest count once, loan principal does not alter profit', () => {
  assert.deepEqual(calculate(model, 10), {
    acquisition: 110000000, cash: 60000000, financing: 20000000,
    cost: 148000000, sale: 100000000, profit: -48000000
  })
  assert.equal(calculate({...model, loan: 0}, 10).profit, calculate({...model, interest: 0}, 10).profit)
})
test('compound appreciation, depreciation and total loss', () => {
  assert.equal(calculate({...model, growth: 2}, 15).sale, 134586834)
  assert.equal(calculate({...model, growth: -2}, 12).sale, 78471672)
  assert.equal(calculate({...model, growth: -100}, 10).sale, 0)
})
test('reject unknowns, invalid terms and unsafe amounts', () => {
  for (const diff of [{price: null}, {loan: model.price + 1}, {tax: -1}, {repair: .1},
    {interest: Infinity}, {growth: -101}, {holding: NaN}, {deposit: undefined}, {growth: 1000}])
    assert.throws(() => calculate({...model, ...diff}, 15), RangeError)
  for (const year of [9, 10.1, 16]) assert.throws(() => calculate(model, year), RangeError)
})
