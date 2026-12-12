// Nominal KRW. The assumed tenant liability is additional to the price.
(function () {
  'use strict'
  const fields = {
    price: '매입 가정가',
    tax: '취득세·부대비용',
    repair: '수리비',
    deposit: '별도 인수 보증금',
    levy: '추가 분담금',
    loan: '대출 원금',
    interest: '연 대출금리 (%)',
    holding: '연 보유세·관리비',
    growth: '연 가격 변동률 (%)',
    disposal: '매각 세금·비용'
  }

  function calculate(values, years) {
    if (!Number.isInteger(years) || years < 10 || years > 15)
      throw new RangeError('보유 기간은 10~15년입니다.')
    for (const key of Object.keys(fields)) {
      const value = values[key]
      if (key === 'growth' || key === 'interest') {
        if (!Number.isFinite(value) || value < (key === 'growth' ? -100 : 0))
          throw new RangeError(fields[key] + ' 입력을 확인하세요.')
      } else if (!Number.isSafeInteger(value) || value < 0) {
        throw new RangeError(fields[key] + '에 0 이상의 정수 원을 입력하세요.')
      }
    }
    const {price, tax, repair, deposit, levy, loan, interest, holding, growth, disposal} = values
    if (price === 0 || loan > price)
      throw new RangeError('매입가는 0보다 커야 하며 대출은 매입가 이하여야 합니다.')
    const acquisition = price + tax + repair + deposit
    const cash = acquisition - loan
    const financing = Math.round(loan * interest * years / 100)
    const cost = acquisition + levy + financing + holding * years + disposal
    const sale = Math.round(price * (1 + growth / 100) ** years)
    const profit = sale - cost
    const result = {acquisition, cash, financing, cost, sale, profit}
    if (!Object.values(result).every(Number.isSafeInteger))
      throw new RangeError('계산 범위를 초과했습니다.')
    return result
  }

  function renderInvestment(container, listing) {
    const panel = document.createElement('details')
    panel.className = 'investment'
    function add(parent, tag, text) {
      const child = document.createElement(tag)
      child.textContent = text
      parent.append(child)
      return child
    }
    add(panel, 'summary', '권리 검토 · 10~15년 손익')
    add(panel, 'p', '모든 권리와 입주권은 미확인입니다. 원문 대조 후 위험한 항목을 표시하세요. 체크하지 않은 항목도 검토가 필요합니다.')
    const risks = add(panel, 'div', '')
    risks.className = 'invest-fields'
    const checks = [
      '등기부 · 선순위 권리 인수', '명세서 · 대항력과 보증금', '현황조사 · 점유와 명도',
      '건축물대장 · 위반 건축', '구역도 · 필지 편입과 대지지분',
      '조례 · 권리산정일과 분양 자격', '조합 자료 · 분담금 증액', '침수 · 소음 · 고도 제한'
    ].map(name => {
      const label = add(risks, 'label', '')
      const box = add(label, 'input', '')
      box.type = 'checkbox'
      label.append(' ' + name)
      return box
    })
    const warning = add(panel, 'p', '')
    add(panel, 'p', '원 단위 가정값 · 초기 0은 비용·변동을 제외한다는 뜻입니다. 보증금은 매입가 외 반환 의무만 입력하세요. 입력은 화면을 닫거나 매물을 전환하면 초기화될 수 있습니다.')
    const grid = add(panel, 'div', '')
    grid.className = 'invest-fields'
    const inputs = {}
    for (const [key, title] of Object.entries(fields)) {
      const input = add(add(grid, 'label', title), 'input', '')
      input.type = 'number'
      input.step = key === 'growth' || key === 'interest' ? 'any' : '1'
      input.min = key === 'growth' ? '-100' : '0'
      input.value = key === 'price' ? (listing.price ?? '') : '0'
      inputs[key] = input
    }
    const result = add(panel, 'div', '')
    result.setAttribute('aria-live', 'polite')
    const won = amount => amount.toLocaleString('ko-KR') + '원'
    function update() {
      const flagged = checks.filter(box => box.checked).length
      warning.textContent = '위험 표시 ' + flagged + '건 · 추가 확인 ' + (checks.length - flagged) + '건'
      const values = Object.fromEntries(Object.entries(inputs).map(([k, input]) => [k, input.valueAsNumber]))
      result.replaceChildren()
      try {
        const rows = [10, 12, 15].map(year => [year, calculate(values, year)])
        const {acquisition, cash} = rows[0][1]
        add(result, 'p', '취득 총액 ' + won(acquisition) + ' · 대출 제외 부담 ' + won(cash))
        for (const [year, row] of rows) {
          const p = add(result, 'p', '')
          add(p, 'strong', year + '년 손익 ' + won(row.profit))
          p.append(' · 매각가 ' + won(row.sale) + ' − 총비용 ' + won(row.cost) + ' (이자 ' + won(row.financing) + ' 포함)')
        }
      } catch (error) {
        if (!(error instanceof RangeError)) throw error
        result.textContent = error.message
      }
    }
    panel.addEventListener('input', update)
    update()
    add(panel, 'small', '가격은 연 복리, 대출은 고정금리 만기 일시상환 가정입니다. 임대수익·물가·미입력 비용은 제외합니다. 예상 손익과 입주권은 보장되지 않습니다.')
    container.replaceChildren(panel)
  }

  if (typeof module !== 'undefined') module.exports = {calculate}
  else window.renderInvestment = renderInvestment
})()
