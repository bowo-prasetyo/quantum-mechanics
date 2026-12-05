# 用語集: English → 日本語

The terms Quantica's Japanese translation uses, so every page says the same thing the same way. How translation works, and where each text lives, is in [the internationalization guide](INTERNATIONALIZATION.md).

Style: polite です・ます form for explanations and instructions, short noun phrases for labels and buttons, 「」 for quotations. Standard terms from Japanese physics textbooks (振動数, not 周波数; 波動関数; 阻止電圧); katakana where that is the usual term (スピン, スペクトル). A space separates a numeral from Japanese text on either side (電子が 1 個ずつ、2 本のスリット), which the test checks. Names of people may stay in Latin letters or be written in katakana, as each page does; formulas, symbols, units and the titles of cited papers are not translated.

**Checked.** `src/i18n/glossary.test.ts` reads the first two tables. Whenever an English text holds a term (or its plural), its Japanese must hold the term's rendering; where a cell lists several renderings separated by `/`, any one will do. A longer term wins over a shorter one inside it, so *probability density* is checked as 確率密度, not as 確率. Text in “curly quotes” (a cited title) and `{placeholders}` are skipped. The third table lists words that need judgement, which the test does not check.

A reviewer who changes a term changes it here and in every text that uses it; the test lists those texts.

## Physics

| English | 日本語 | Note |
|---|---|---|
| quantum | 量子 | |
| classical | 古典 | 古典物理(学) |
| wave function | 波動関数 | |
| probability | 確率 | |
| probability density | 確率密度 | |
| superposition | 重ね合わせ | |
| amplitude | 振幅 | |
| phase | 位相 | |
| interference | 干渉 | |
| wavelength | 波長 | |
| frequency | 振動数 | not 周波数 |
| momentum | 運動量 | |
| kinetic energy | 運動エネルギー | |
| photon | 光子 | |
| electron | 電子 | |
| atom | 原子 | |
| detector | 検出器 | |
| detection | 検出 | |
| slit | スリット | |
| which-path | 経路 | 経路検出器 |
| envelope | 包絡線 | |
| spectrum | スペクトル | |
| blackbody | 黒体 | |
| radiance | 放射輝度 | |
| cavity | 空洞 | |
| standing wave | 定在波 | |
| temperature | 温度 | |
| room temperature / room-temperature | 室温 | |
| photoelectric | 光電 | 光電効果 |
| work function | 仕事関数 | |
| stopping voltage | 阻止電圧 | |
| threshold | しきい | しきい値 |
| energy level | エネルギー準位 | |
| ground state | 基底状態 | |
| stationary state | 定常状態 | |
| zero-point energy | 零点エネルギー | |
| node | 節 | |
| harmonic oscillator | 調和振動子 | |
| coherent state | コヒーレント状態 | |
| tunnelling | トンネル | トンネル効果 |
| transmission | 透過 | |
| wave packet | 波束 | |
| group velocity | 群速度 | |
| phase velocity | 位相速度 | |
| measurement | 測定 | |
| standard deviation | 標準偏差 | |
| expectation value | 期待値 | |
| distribution | 分布 | |
| spin | スピン | |
| magnet | 磁石 | |
| axis | 軸 | |
| entangled / entanglement | もつれ | |
| correlation | 相関 | |
| local | 局所 | 局所的なモデル |

## Experiments and the interface

| English | 日本語 | Note |
|---|---|---|
| prediction | 予想 / 予測 | 予想 is the learner's (the Predict section, the cards, あなたの予想); 予測 is a model's or a theory's (古典的な予測, 量子力学の予測) and the Meaning kind |
| evidence | 証拠 | |
| observation | 観察 | one of the four kinds of Meaning |
| postulate | 公理 | one of the four kinds of Meaning |
| interpretation | 解釈 | one of the four kinds of Meaning |
| kind of result | 結果の種類 | |
| published measurement | 発表された測定 | a kind of result; 発表された測定値 for a list of values |
| exact model | 厳密 | 厳密なモデル, a kind of result |
| numerical model | 数値モデル | a kind of result |
| simulated sample | シミュレーションの標本 | a kind of result |
| sample | 標本 | not サンプル |
| seed | シード | the seed of a run, carried in a shared link |
| solver | 数値計算 | |
| grid | 格子 | a solver's grid |
| bin | 区間 | a histogram's bin |

## Words that need judgement

Not checked by the test: each has more than one sense, or Japanese often leaves it unsaid.

| English | 日本語 | Note |
|---|---|---|
| potential | 電位 (electric), ポテンシャル (energy) | Millikan's potentials are 電位 |
| uncertainty | 不確かさ (of a measurement), 不確定性 (the principle) | |
| barrier | 障壁 | the double slit's "barrier with two slits" is a plate, 壁; a subject Japanese leaves unsaid needs no term |
| well (potential well) | 井戸 | *well* is also an adverb |
| spread | 広がり, ばらつき | 広がり for a wave, ばらつき for values |
| event | 回, 検出 | counted events read as 回 or as detections |
| pair | 対, 組 | ベルペア for Glass Qubit's *Bell pair* |
| setting | 設定 | |
