# Glosarium: English → Bahasa Indonesia

The terms Quantica's Indonesian translation uses, so every page says the same thing the same way. How translation works, and where each text lives, is in [the internationalization guide](INTERNATIONALIZATION.md).

Style: clear, friendly Indonesian for a secondary-school or first-year university learner, addressing the learner as *Anda*. Standard terms from Indonesian physics teaching where they exist (*simpangan baku*, *tegangan henti*, *fungsi gelombang*); loanwords where Indonesian physics keeps them (*spin*, *momentum*, *foton*). Names of people and of the app, formulas, symbols and units are not translated, and nor are the titles of cited papers. Numbers use a decimal comma (2,8), which the formatters write (see the guide).

**Checked.** `src/i18n/glossary.test.ts` reads the first two tables. Whenever an English text holds a term (or its plural), its Indonesian must hold the term's rendering; where a cell lists several renderings separated by `/`, any one will do. A longer term wins over a shorter one inside it, so *probability density* is checked as *rapat probabilitas*, not as *probabilitas* alone. Text in “curly quotes” (a cited title) and `{placeholders}` are skipped. The third table lists words that need judgement, which the test does not check.

A reviewer who changes a term changes it here and in every text that uses it; the test lists those texts.

## Physics

| English | Bahasa Indonesia | Note |
|---|---|---|
| quantum | kuantum | |
| classical | klasik | *fisika klasik* |
| wave function | fungsi gelombang | |
| probability | probabilitas | as in Glass Qubit; not *peluang* |
| probability density | rapat probabilitas | |
| superposition | superposisi | |
| amplitude | amplitudo | |
| phase | fase | |
| interference | interferensi | |
| wavelength | panjang gelombang | |
| frequency | frekuensi | |
| momentum | momentum | |
| kinetic energy | energi kinetik | |
| potential | potensial | both electric potential and potential energy |
| photon | foton | |
| electron | elektron | |
| atom | atom | |
| detector | detektor | |
| detection | deteksi | a single detection is *satu deteksi* |
| slit | celah | |
| which-path | jalur | *detektor jalur* |
| envelope | selubung | |
| spectrum | spektrum | |
| blackbody | benda hitam | |
| radiance | radiansi | |
| cavity | rongga | |
| standing wave | gelombang berdiri | |
| temperature | suhu | |
| photoelectric | fotolistrik | *efek fotolistrik* |
| work function | fungsi kerja | |
| stopping voltage | tegangan henti | |
| threshold | ambang | |
| energy level | tingkat energi | |
| ground state | keadaan dasar | |
| stationary state | keadaan stasioner | |
| zero-point energy | energi titik nol | |
| node | simpul | |
| harmonic oscillator | osilator harmonik | |
| coherent state | keadaan koheren | |
| barrier | penghalang | |
| tunnelling | penerowongan | |
| transmission | transmisi | |
| wave packet | paket gelombang | |
| group velocity | kecepatan grup | |
| phase velocity | kecepatan fase | |
| measurement | pengukuran | |
| uncertainty | ketidakpastian | both a measurement's uncertainty and the uncertainty principle |
| standard deviation | simpangan baku | |
| expectation value | nilai harapan | as in Glass Qubit; not *nilai harap* |
| distribution | sebaran | |
| spin | spin | |
| magnet | magnet | |
| axis | sumbu | |
| entangled / entanglement | terbelit / keterbelitan / membelitkan | *membelitkan* for "they entangled two electrons" |
| entangled pair | pasangan terbelit | |
| correlation | korelasi | |
| local | lokal | *model lokal* |

## Experiments and the interface

| English | Bahasa Indonesia | Note |
|---|---|---|
| prediction | prediksi | the learner's and a model's; the verb is *memprediksi* or *meramalkan* |
| evidence | bukti | |
| observation | pengamatan | one of the four kinds of Meaning |
| postulate | postulat | one of the four kinds of Meaning |
| interpretation | interpretasi | one of the four kinds of Meaning |
| kind of result | jenis hasil | |
| published measurement | pengukuran yang dipublikasikan | a kind of result |
| exact model | model eksak | a kind of result |
| numerical model | model numerik | a kind of result |
| simulated sample | sampel simulasi | a kind of result |
| sample | sampel | |
| seed | benih | the seed of a run, carried in a shared link |
| solver | pemecah | |
| grid | kisi | a solver's grid |
| bin | kelas | a histogram's bin |

## Words that need judgement

Not checked by the test: each has an everyday sense that is not the physics term.

| English | Bahasa Indonesia | Note |
|---|---|---|
| well (potential well) | sumur | *well* is also an adverb (*well above 2*) |
| spread | sebaran (noun), menyebar (verb) | |
| reflect, reflection | memantul, pantulan | |
| event | kejadian, or the count itself | "200 events" may read *200 deteksi* |
| pair | pasangan, sepasang | |
| setting | pengaturan | |
