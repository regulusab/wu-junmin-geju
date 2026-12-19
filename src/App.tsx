import { useMemo, useRef, useState } from 'react'
import { CITIES, citiesByRegion, findCity } from './data/cities'
import { CHAPTERS, RULES, verificationLabel, type PatternRule } from './data/rules'
import { SAMPLE_CHARTS, samplePillars } from './data/samples'
import { analyzeBirth, analyzeCode, analyzePillars } from './engine/analyze'
import { ganzhiFromIndex, type Branch, type Gender, type Stem } from './engine/constants'
import type { AnalysisResult, PatternCard } from './engine/types'

type Page = 'chart' | 'ency' | 'books'
type InputMode = 'birth' | 'code' | 'pillars'

const GANZHI = Array.from({ length: 60 }, (_, index) => ganzhiFromIndex(index).name)

function Badge({ card }: { card: PatternCard }) {
  return (
    <>
      <span className={`badge ${card.verificationStatus === 'unverified' ? 'pending' : 'ok'}`}>{card.verificationLabel}</span>
      <span className={`badge ${card.status === '破格' ? 'break' : card.status === '成格' || card.status === '救應' ? 'ok' : 'pending'}`}>{card.status}</span>
      <span className="badge">{card.grade}</span>
    </>
  )
}

function PatternBlock({ card, title }: { card: PatternCard; title: string }) {
  return (
    <section className="card stack">
      <div className="pattern-title">
        <div>
          <p className="brand-kicker">{title}</p>
          <h2>{card.name}</h2>
          <p className="muted">{card.category} · {card.subcategory} · {card.bookVolume}</p>
        </div>
        <div><Badge card={card} /></div>
      </div>
      {card.note ? <p className="note-box">{card.note}</p> : null}
      {card.subtypes.length > 0 ? <p>細分型態：{card.subtypes.join('、')}</p> : null}
      <div>
        <h3>判定依據</h3>
        <ul className="checklist">{card.evidence.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
      <div className="grid-2">
        <div>
          <h3>成格條件</h3>
          <ul className="checklist">{card.formation.map((item) => <li key={item.text} className={item.hit ? '' : 'miss'}>{item.hit ? '合' : '未合'}　{item.text}</li>)}</ul>
        </div>
        <div>
          <h3>破格條件</h3>
          <ul className="checklist">{card.breaking.map((item) => <li key={item.text} className={item.hit ? '' : 'miss'}>{item.hit ? '見' : '未見'}　{item.text}</li>)}</ul>
        </div>
      </div>
      <div>
        <h3>救應條件</h3>
        <ul className="checklist">{card.rescue.map((item) => <li key={item.text} className={item.hit ? '' : 'miss'}>{item.hit ? '見' : '未見'}　{item.text}</li>)}</ul>
      </div>
      <p><strong>喜忌用神：</strong>{card.favorable}</p>
      <p className="muted">章節出處：{card.chapters.join('；')}</p>
    </section>
  )
}

function ResultView({ result }: { result: AnalysisResult }) {
  const maxPower = Math.max(...Object.values(result.strength.elementPower), 1)
  return (
    <div className="stack">
      <section className="card">
        <div className="pattern-title">
          <div>
            <p className="brand-kicker">{result.chart.genderLabel}{result.chart.meta.name ? ` · ${result.chart.meta.name}` : ''}</p>
            <h2>四柱命盤</h2>
          </div>
          <p className="muted">日主 {result.chart.dayMaster}{result.chart.dayMasterElement} · 空亡 {result.chart.kongwang.join('、')}</p>
        </div>
        <div className="pillars">
          {result.chart.pillars.map((pillar) => (
            <article key={pillar.key} className={`pillar ${pillar.key === 'day' ? 'day-master' : ''}`}>
              <div className="label">{pillar.label}{pillar.key === 'day' ? ' · 日主' : ''}</div>
              <div className="stem">{pillar.stem}</div>
              <div className="branch">{pillar.branch}</div>
              <div>{pillar.stemTenGod} · {pillar.changsheng}</div>
              <div className="hidden-list">
                {pillar.hidden.map((hidden) => (
                  <div key={hidden.stem}>{hidden.role} {hidden.stem}{hidden.tenGod}{hidden.revealed ? ' · 透' : ''}</div>
                ))}
              </div>
              {pillar.kongwang ? <div className="badge pending">空亡</div> : null}
            </article>
          ))}
        </div>
        {result.chart.solar ? (
          <p className="hint" style={{ marginTop: 12 }}>
            上一節 {result.chart.solar.previousJie}（地方平時 {result.chart.solar.previousJieLmt}），下一節 {result.chart.solar.nextJie}（{result.chart.solar.nextJieLmt}）。
            {result.chart.solar.lichunNote ? ` ${result.chart.solar.lichunNote}。` : ''}
          </p>
        ) : null}
        {result.chart.solar?.dongzhiHint ? <p className="note-box">{result.chart.solar.dongzhiHint}</p> : null}
        <ul className="checklist">{result.chart.notes.map((note) => <li key={note}>{note}</li>)}</ul>
      </section>

      <section className="grid-2">
        <div className="card">
          <h2>五行力量</h2>
          <div className="bars">
            {Object.entries(result.strength.elementPower).map(([element, value]) => (
              <div className="bar-row" key={element}>
                <span>{element}</span>
                <div className="bar"><span style={{ width: `${(value / maxPower) * 100}%` }} /></div>
                <span>{value.toFixed(1)}</span>
              </div>
            ))}
          </div>
          <p className="hint">另計天干地支本氣字數：木{result.elements.木} 火{result.elements.火} 土{result.elements.土} 金{result.elements.金} 水{result.elements.水}</p>
        </div>
        <div className="card">
          <h2>日干旺衰</h2>
          <div className="score">
            <div><div className="muted">得令</div><strong>{result.strength.deling}</strong></div>
            <div><div className="muted">得地</div><strong>{result.strength.dedi}</strong></div>
            <div><div className="muted">得勢</div><strong>{result.strength.deshi}</strong></div>
            <div><div className="muted">綜合</div><strong>{result.strength.total}</strong></div>
          </div>
          <p>{result.strength.summary}</p>
          <ul className="checklist">{result.strength.details.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      <section className="card">
        <h2>地支刑沖合會</h2>
        {result.relations.length === 0 ? <p className="muted">未見明顯刑沖合會。</p> : (
          <ul className="checklist">{result.relations.map((item) => <li key={`${item.kind}-${item.name}-${item.members.join('')}`}>{item.kind}：{item.name}</li>)}</ul>
        )}
      </section>

      <PatternBlock card={result.main} title="主格局" />
      {result.ordinaryReference ? <PatternBlock card={result.ordinaryReference} title="正格對照" /> : null}
      {result.companions.length > 0 ? (
        <section className="stack">
          <h2>兼格參考</h2>
          {result.companions.map((card) => <PatternBlock key={card.id} card={card} title="兼格" />)}
        </section>
      ) : null}

      <section className="card">
        <h2>附參考：傳統雜格（來源待核）</h2>
        <p className="muted">以下候選不覆蓋主格局。吳俊民《命理新論》是否收錄或批駁，尚未核對原書頁面。</p>
        {result.misc.length === 0 ? <p>本盤未見已結構化之傳統雜格候選。</p> : result.misc.map((card) => (
          <article key={card.id + card.name} className="note-box" style={{ marginBottom: 10 }}>
            <strong>{card.name}</strong>　<Badge card={card} />
            <ul className="checklist">{card.evidence.map((item) => <li key={item}>{item}</li>)}</ul>
            <p className="muted">{card.favorable}</p>
          </article>
        ))}
      </section>

      <section className="card">
        <h2>六階段判定紀錄</h2>
        <ol>{result.pipeline.map((line) => <li key={line}>{line}</li>)}</ol>
      </section>
    </div>
  )
}

function ChartPage({ initial }: { initial?: AnalysisResult | null }) {
  const [mode, setMode] = useState<InputMode>('birth')
  const [error, setError] = useState('')
  const [result, setResult] = useState<AnalysisResult | null>(initial ?? null)
  const [birth, setBirth] = useState({ year: 1962, month: 7, day: 15, hour: 0, minute: 30, gender: '男' as Gender, city: '台北', longitude: 121.5654, name: '範例', custom: false })
  const [code, setCode] = useState('19620715-0030-男-台北-範例')
  const [pillars, setPillars] = useState({ year: '壬寅', month: '丁未', day: '甲寅', hour: '甲子', gender: '男' as Gender })
  const regions = useMemo(() => citiesByRegion(), [])
  const resultRef = useRef<HTMLDivElement | null>(null)

  function run() {
    try {
      setError('')
      if (mode === 'birth') {
        const longitude = birth.custom ? Number(birth.longitude) : (findCity(birth.city)?.longitude ?? Number(birth.longitude))
        setResult(analyzeBirth({ ...birth, longitude, place: birth.custom ? `東經${longitude}` : birth.city, mode: 'birth' }))
      } else if (mode === 'code') {
        setResult(analyzeCode(code))
      } else {
        const split = (name: string) => ({ stem: name[0] as Stem, branch: name[1] as Branch })
        const year = split(pillars.year)
        const month = split(pillars.month)
        const day = split(pillars.day)
        const hour = split(pillars.hour)
        setResult(analyzePillars({
          yearStem: year.stem, yearBranch: year.branch,
          monthStem: month.stem, monthBranch: month.branch,
          dayStem: day.stem, dayBranch: day.branch,
          hourStem: hour.stem, hourBranch: hour.branch,
          gender: pillars.gender,
        }))
      }
      window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
    } catch (err) {
      setResult(null)
      setError(err instanceof Error ? err.message : '排盤失敗')
    }
  }

  return (
    <div className="stack">
      <section className="panel">
        <div className="tabs">
          <button className={`tab ${mode === 'birth' ? 'active' : ''}`} onClick={() => setMode('birth')}>出生資料自動排盤</button>
          <button className={`tab ${mode === 'code' ? 'active' : ''}`} onClick={() => setMode('code')}>命造代碼快速匯入</button>
          <button className={`tab ${mode === 'pillars' ? 'active' : ''}`} onClick={() => setMode('pillars')}>直接輸入四柱</button>
        </div>

        {mode === 'birth' ? (
          <div className="stack">
            <div className="form-grid">
              <label>姓名（選填）<input value={birth.name} onChange={(e) => setBirth({ ...birth, name: e.target.value })} /></label>
              <label>性別
                <select value={birth.gender} onChange={(e) => setBirth({ ...birth, gender: e.target.value as Gender })}>
                  <option>男</option><option>女</option>
                </select>
              </label>
              <label>國曆年<input type="number" value={birth.year} onChange={(e) => setBirth({ ...birth, year: Number(e.target.value) })} /></label>
              <label>月<input type="number" value={birth.month} onChange={(e) => setBirth({ ...birth, month: Number(e.target.value) })} /></label>
              <label>日<input type="number" value={birth.day} onChange={(e) => setBirth({ ...birth, day: Number(e.target.value) })} /></label>
              <label>時<input type="number" value={birth.hour} onChange={(e) => setBirth({ ...birth, hour: Number(e.target.value) })} /></label>
              <label>分<input type="number" value={birth.minute} onChange={(e) => setBirth({ ...birth, minute: Number(e.target.value) })} /></label>
              <label>出生地
                <select
                  value={birth.custom ? '自訂' : birth.city}
                  onChange={(e) => {
                    if (e.target.value === '自訂') setBirth({ ...birth, custom: true })
                    else {
                      const city = findCity(e.target.value)
                      setBirth({ ...birth, custom: false, city: e.target.value, longitude: city?.longitude ?? birth.longitude })
                    }
                  }}
                >
                  {Object.entries(regions).map(([region, cities]) => (
                    <optgroup key={region} label={region}>
                      {cities.map((city) => <option key={city.name}>{city.name}</option>)}
                    </optgroup>
                  ))}
                  <option>自訂</option>
                </select>
              </label>
            </div>
            {birth.custom ? <label>自訂經度（東經為正）<input type="number" step="0.0001" value={birth.longitude} onChange={(e) => setBirth({ ...birth, longitude: Number(e.target.value) })} /></label> : <p className="hint">目前經度 {birth.longitude}°。輸入時刻直接視為地方平時。</p>}
          </div>
        ) : null}

        {mode === 'code' ? (
          <label>命造代碼
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="19620715-0030-男-台北-範例" />
            <span className="hint">格式：年月日-時分-性別-出生地-姓名。出生地可用台北、紐約等已建檔城市。</span>
          </label>
        ) : null}

        {mode === 'pillars' ? (
          <div className="form-grid">
            {(['year', 'month', 'day', 'hour'] as const).map((key) => (
              <label key={key}>{key === 'year' ? '年柱' : key === 'month' ? '月柱' : key === 'day' ? '日柱' : '時柱'}
                <select value={pillars[key]} onChange={(e) => setPillars({ ...pillars, [key]: e.target.value })}>
                  {GANZHI.map((name) => <option key={name}>{name}</option>)}
                </select>
              </label>
            ))}
            <label>性別
              <select value={pillars.gender} onChange={(e) => setPillars({ ...pillars, gender: e.target.value as Gender })}>
                <option>男</option><option>女</option>
              </select>
            </label>
          </div>
        ) : null}

        <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="primary" onClick={run}>排盤並判定格局</button>
          <button className="ghost" onClick={() => { setMode('code'); setCode('19620715-0030-男-台北-範例'); }}>帶入範例代碼</button>
        </div>
        {error ? <p className="error">{error}</p> : null}
      </section>
      {result ? <div ref={resultRef}><ResultView result={result} /></div> : <p className="hint">請輸入資料後排盤。研究者亦可改用四柱模式測試古今命例。</p>}
    </div>
  )
}

const RULE_LABELS: Record<string, string> = {
  type: '判定類型',
  targetTenGod: '月令十神',
  yuelingConditions: '月令條件',
  subtypes: '細分型態',
  dayMasterMonthPairs: '日干月支',
  yinMonthJiePairs: '陰干月劫',
  dayMasters: '適用日干',
  dominantElement: '主導五行',
  requiredMonthBranches: '可取月支',
  branchFormations: '地支成局',
  minDominantSupportRatio: '生扶比例門檻',
  forbiddenElements: '忌神五行',
  allowedHelperElements: '可用輔神',
  focusTenGods: '主勢十神',
  secondaryTenGods: '輔勢十神',
  conditions: '成立條件',
  targetGroup: '所從十神',
  supportingGroup: '輔從十神',
  partnerStems: '相合天干',
  transformedElement: '化神',
  favorableMonths: '得令月支',
  dayPillars: '適用日柱',
  hourPillars: '適用時柱',
  gongLuPairs: '拱祿組合',
  gongGuiPairs: '拱貴組合',
  name: '名稱',
  condition: '條件',
  day: '日柱',
  hour: '時柱',
  arch: '所拱之支',
}

const TYPE_LABELS: Record<string, string> = {
  ordinary_yueling: '普通格局・月令取格',
  special_zhuanwang: '特別格局・專旺',
  special_cong_strong: '特別格局・從旺從強',
  special_cong_weak: '特別格局・棄命從弱',
  special_huaqi: '特別格局・化氣',
  special_liangshen: '特別格局・兩神成象',
  misc_pattern: '傳統雜格・來源待核',
}

function RuleView({ value, depth = 0 }: { value: unknown; depth?: number }) {
  if (value == null) return null
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return <span>{String(value)}</span>
  }
  if (Array.isArray(value)) {
    return (
      <ul className="checklist">
        {value.map((item, index) => (
          <li key={index}><RuleView value={item} depth={depth + 1} /></li>
        ))}
      </ul>
    )
  }
  if (typeof value === 'object') {
    return (
      <div className="stack" style={{ gap: 8 }}>
        {Object.entries(value as Record<string, unknown>).map(([key, item]) => (
          <div key={key}>
            <strong>{RULE_LABELS[key] ?? key}：</strong>
            {typeof item === 'object' && item !== null ? <RuleView value={item} depth={depth + 1} /> : <span> {key === 'type' ? (TYPE_LABELS[String(item)] ?? String(item)) : String(item)}</span>}
          </div>
        ))}
      </div>
    )
  }
  return null
}

function Encyclopedia({ onUseSample }: { onUseSample: (result: AnalysisResult) => void }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('全部')
  const [status, setStatus] = useState('全部')
  const [active, setActive] = useState<PatternRule | null>(RULES.patterns[0])
  const categories = ['全部', ...Array.from(new Set(RULES.patterns.map((item) => item.category)))]
  const filtered = RULES.patterns.filter((item) => {
    const text = `${item.name}${item.aliases.join('')}${item.subcategory}${item.favorableUnfavorableSummary}`
    return (category === '全部' || item.category === category)
      && (status === '全部' || item.verificationStatus === status)
      && (query.trim() === '' || text.includes(query.trim()))
  })

  return (
    <div className="stack">
      <section className="panel">
        <h2>格局百科</h2>
        <p className="muted">目前顯示 {filtered.length} 種，全庫共 42 種。章節已核實者仍標「原書細目待核」；兩神成象與傳統雜格標「來源待核」。</p>
        <div className="filters">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜尋格局、別名或喜忌" />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="全部">全部核實狀態</option>
            <option value="chapter_verified_details_pending">章節已核實・原書細目待核</option>
            <option value="unverified">來源待核</option>
          </select>
        </div>
        <div className="ency-grid">
          {filtered.map((item) => (
            <button key={item.id} className="card ency-card" onClick={() => setActive(item)}>
              <h3>{item.name}</h3>
              <p className="muted">{item.category} · {item.subcategory}</p>
              <span className={`badge ${item.verificationStatus === 'unverified' ? 'pending' : 'ok'}`}>{verificationLabel(item.verificationStatus)}</span>
            </button>
          ))}
        </div>
      </section>
      {active ? (
        <section className="card stack">
          <h2>{active.name}</h2>
          <p>{active.aliases.length ? `別名：${active.aliases.join('、')}` : '無別名'}</p>
          <p className="muted">{active.verificationNote}</p>
          <p>章節：{active.bookChapters.join('；')}</p>
          <h3>判定條件</h3>
          <RuleView value={active.detectionRules} />
          <h3>成格</h3>
          <ul>{active.formationConditions.map((item) => <li key={item}>{item}</li>)}</ul>
          <h3>破格</h3>
          <ul>{active.breakingConditions.map((item) => <li key={item}>{item}</li>)}</ul>
          <h3>救應</h3>
          <ul>{active.rescueConditions.map((item) => <li key={item}>{item}</li>)}</ul>
          <p><strong>喜忌：</strong>{active.favorableUnfavorableSummary}</p>
          {SAMPLE_CHARTS.some((sample) => sample.id === active.id) ? (
            <button className="primary" onClick={() => {
              const sample = SAMPLE_CHARTS.find((item) => item.id === active.id)
              if (sample) onUseSample(analyzePillars(samplePillars(sample)))
            }}>一鍵帶入典型測試命例</button>
          ) : <p className="hint">此格暫以規則說明為主，可至排盤頁自行輸入四柱測試。</p>}
        </section>
      ) : null}
    </div>
  )
}

function BooksPage() {
  return (
    <div className="stack">
      <section className="card">
        <h2>《命理新論》書目</h2>
        <p>書名：《命理新論》（原名《命理學函授講義》）。作者：吳俊民（號若萍）。初版 1963 年。台灣通行上、中、下三冊，約 1,130–1,160 頁。續作《命理新論實例》（附《紫白訣闡微》）1983 年初版，收 357 則實例。</p>
        <p>全書 32 章、116 節。第十七、十八、二十一至二十四章與本站格局、旺衰判定直接相關。上中下分冊切點、116 節細目，因未取得紙本原頁，列為來源待核。本站不抄錄原書正文，也不杜撰頁碼。</p>
      </section>
      <section className="card">
        <h2>32 章總目</h2>
        <table className="table">
          <thead><tr><th>章次</th><th>章名</th><th>與本站關聯</th></tr></thead>
          <tbody>
            {CHAPTERS.map((chapter) => (
              <tr key={chapter.no}><td>{chapter.no}</td><td>{chapter.title}</td><td>{chapter.core ? '核心章節' : '基礎或延伸'}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card">
        <h2>排盤口徑</h2>
        <ul>
          <li>輸入時刻視為地方平時，不扣夏令時，不做真太陽時偏移。</li>
          <li>日柱於 0:00 換日；年柱以立春交接，月柱以十二節交接。</li>
          <li>交節時刻採 JPL DE421，換算為地方平時：UTC + 經度 × 4 分鐘。</li>
          <li>出生地經度小於東經 70° 時，日柱干支進一位，日期不動；時柱依進位後日干以五鼠遁推算。晚子時依次日日干。</li>
          <li>吳俊民於《命理新論》上冊頁 64 曾主張年柱自冬至更換。本站僅作學術附註，排盤仍依立春換年，不設切換。</li>
        </ul>
      </section>
      <section className="card">
        <h2>核實狀態</h2>
        <p>{RULES.meta.verificationLegend.chapter_verified_details_pending}</p>
        <p>{RULES.meta.verificationLegend.unverified}</p>
      </section>
    </div>
  )
}

export default function App() {
  const [page, setPage] = useState<Page>('chart')
  const [seed, setSeed] = useState<AnalysisResult | null>(null)

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="brand">
          <p className="brand-kicker">子平格局 · 文獻對讀</p>
          <h1>吳俊民命理格局研究</h1>
          <p>依《命理新論》體系排盤、辨旺衰、判定格局。未核實處一律標示。</p>
        </div>
        <nav className="nav">
          <button className={page === 'chart' ? 'active' : ''} onClick={() => setPage('chart')}>排盤判格</button>
          <button className={page === 'ency' ? 'active' : ''} onClick={() => setPage('ency')}>格局百科</button>
          <button className={page === 'books' ? 'active' : ''} onClick={() => setPage('books')}>書目說明</button>
        </nav>
      </header>
      {page === 'chart' ? <ChartPage key={seed?.chart.pillars.map((item) => item.name).join('') ?? 'empty'} initial={seed} /> : null}
      {page === 'ency' ? <Encyclopedia onUseSample={(result) => { setSeed(result); setPage('chart') }} /> : null}
      {page === 'books' ? <BooksPage /> : null}
      <p className="footer">本站供文獻與格局研讀，判定依已整理之結構化規則，原書細目仍待紙本核對。城市經度表共 {CITIES.length} 筆。</p>
    </div>
  )
}