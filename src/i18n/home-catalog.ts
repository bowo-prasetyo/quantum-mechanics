import { MODULES, TEMPLATE_EXPERIMENT, type ExperimentEntry, type ModuleEntry } from '@/modules'
import type { Locale } from './locales'

/**
 * Translated catalogue copy. The structure (which modules, which experiments,
 * in which order) always comes from MODULES; translations are looked up by
 * module number and experiment id, so a new experiment cannot be silently
 * missing in another language (home-catalog.test.ts).
 */
interface ModuleCopy {
  readonly title: string
  readonly role: string
}
interface ExperimentCopy {
  readonly title: string
  readonly summary: string
}
interface CatalogueCopy {
  readonly modules: Record<number, ModuleCopy>
  readonly experiments: Record<string, ExperimentCopy>
}

const copy: Record<Exclude<Locale, 'en'>, CatalogueCopy> = {
  id: {
    modules: {
      1: { title: 'Runtuhnya fisika klasik', role: 'Pengamatan yang tidak dapat dijelaskan fisika klasik, dan energi terkuantisasi yang menjelaskannya.' },
      2: { title: 'Dualitas gelombang–partikel', role: 'Kejadian deteksi tunggal yang membentuk pola interferensi, untuk cahaya dan materi.' },
      3: { title: 'Fungsi gelombang', role: 'Keadaan yang memprediksi probabilitas: amplitudo, fase, superposisi, dan persamaan Schrödinger.' },
      4: { title: 'Sistem kuantum dan energi', role: 'Akibat persamaan Schrödinger: keadaan terikat, energi terkuantisasi, dan penerowongan.' },
      5: { title: 'Pengukuran dan ketidakpastian', role: 'Aturan Born diuji: probabilitas hasil, nilai harapan, dan sebaran hasil.' },
      6: { title: 'Momentum sudut dan spin', role: 'Hasil terkuantisasi tanpa padanan klasik, diukur sepanjang sumbu yang berbeda.' },
      7: { title: 'Sistem gabungan dan keterbelitan', role: 'Korelasi antara dua partikel yang tidak dapat dihasilkan oleh sifat yang ditetapkan sebelumnya.' },
      8: { title: 'Atom', role: 'Teori yang menjelaskan materi nyata: tingkat energi dan orbital atom.' },
    },
    experiments: {
      photoelectric: { title: 'Efek fotolistrik', summary: 'Sinari logam dengan cahaya berbagai warna dan kecerahan. Cahaya mana yang melepaskan elektron, dan seberapa cepat elektron itu keluar?' },
      blackbody: { title: 'Radiasi benda hitam', summary: 'Panaskan sebuah benda dan bandingkan cahaya yang dipancarkannya dengan prediksi fisika klasik.' },
      'double-slit': { title: 'Eksperimen celah ganda', summary: 'Kirim elektron melalui dua celah satu per satu dan amati di mana masing-masing mendarat. Apakah muncul pola?' },
      'wave-packet': { title: 'Evolusi paket gelombang', summary: 'Lepaskan partikel kuantum dan ikuti fungsi gelombangnya. Apakah lebarnya tetap sama saat bergerak?' },
      'particle-in-a-box': { title: 'Partikel dalam kotak', summary: 'Kurung partikel di antara dua dinding. Energi apa saja yang dapat dimilikinya, dan apa yang terjadi saat kotak menyempit?' },
      tunnelling: { title: 'Penerowongan kuantum', summary: 'Tembakkan partikel ke penghalang yang lebih tinggi daripada energinya. Dapatkah partikel itu ditemukan di sisi lain?' },
      'harmonic-oscillator': { title: 'Osilator harmonik', summary: 'Partikel yang ditahan gaya seperti pegas: mengapa tingkat energinya berjarak sama, dan mengapa yang terendah tidak nol?' },
      'measurement-uncertainty': { title: 'Pengukuran dan ketidakpastian', summary: 'Ukur posisi atau momentum pada banyak partikel yang disiapkan identik. Bagaimana sebaran hasilnya saling berkaitan?' },
      'stern-gerlach': { title: 'Eksperimen Stern–Gerlach', summary: 'Kirim atom melalui magnet dan ukur spinnya sepanjang sumbu yang berbeda. Berapa banyak hasil yang muncul?' },
      'bell-test': { title: 'Uji Bell', summary: 'Ukur pasangan partikel pada sudut pilihan Anda. Dapatkah sifat yang ditetapkan sebelumnya menjelaskan korelasinya?' },
      hydrogen: { title: 'Atom hidrogen', summary: 'Jelajahi tingkat energi dan orbital atom paling sederhana.' },
      [TEMPLATE_EXPERIMENT.id]: { title: 'Eksperimen templat: satu pengukuran dua hasil', summary: 'Contoh halaman eksperimen untuk penulis. Bukan bagian dari jalur belajar.' },
    },
  },
  ja: {
    modules: {
      1: { title: '古典物理の行き詰まり', role: '古典物理では説明できない観察と、それを説明する量子化されたエネルギー。' },
      2: { title: '波と粒子の二重性', role: '1 回ずつの検出が干渉縞を作る。光でも物質でも。' },
      3: { title: '波動関数', role: '確率を予測する状態：振幅、位相、重ね合わせ、シュレーディンガー方程式。' },
      4: { title: '量子系とエネルギー', role: 'シュレーディンガー方程式から導かれること：束縛状態、量子化されたエネルギー、トンネル効果。' },
      5: { title: '測定と不確定性', role: 'ボルンの規則を確かめる：結果の確率、期待値、結果のばらつき。' },
      6: { title: '角運動量とスピン', role: '古典的な対応物のない量子化された結果を、さまざまな軸に沿って測定する。' },
      7: { title: '複合系ともつれ', role: 'あらかじめ決まった性質では生み出せない、2 つの粒子の間の相関。' },
      8: { title: '原子', role: '実際の物質を説明する理論：原子のエネルギー準位と軌道。' },
    },
    experiments: {
      photoelectric: { title: '光電効果', summary: '色や明るさの異なる光を金属に当てます。どの光が電子を飛び出させ、電子はどれほどの速さで飛び出すでしょうか。' },
      blackbody: { title: '黒体放射', summary: '物体を熱し、放つ光を古典物理の予測と比べます。' },
      'double-slit': { title: '二重スリット実験', summary: '電子を 1 個ずつ 2 つのスリットに通し、それぞれがどこに届くかを見ます。模様は現れるでしょうか。' },
      'wave-packet': { title: '波束の時間発展', summary: '量子的な粒子を放ち、その波動関数を追います。動く間、幅は同じままでしょうか。' },
      'particle-in-a-box': { title: '箱の中の粒子', summary: '2 つの壁の間に粒子を閉じ込めます。どんなエネルギーをとれるでしょうか。箱を狭くすると何が起こるでしょうか。' },
      tunnelling: { title: '量子トンネル効果', summary: '自分のエネルギーより高い障壁に粒子を向かわせます。向こう側で見つかることはあるでしょうか。' },
      'harmonic-oscillator': { title: '調和振動子', summary: 'ばねのような力で保たれた粒子：なぜエネルギー準位は等間隔で、最低の準位はゼロでないのでしょうか。' },
      'measurement-uncertainty': { title: '測定と不確定性', summary: '同じように準備した多数の粒子で位置または運動量を測定します。結果のばらつきどうしはどう関係しているでしょうか。' },
      'stern-gerlach': { title: 'シュテルン＝ゲルラッハの実験', summary: '原子を磁石に通し、スピンをさまざまな軸に沿って測定します。結果はいくつ現れるでしょうか。' },
      'bell-test': { title: 'ベルテスト', summary: '粒子の対を、自分で選んだ角度で測定します。あらかじめ決まった性質で相関を説明できるでしょうか。' },
      hydrogen: { title: '水素原子', summary: '最も単純な原子のエネルギー準位と軌道を探究します。' },
      [TEMPLATE_EXPERIMENT.id]: { title: 'テンプレート実験：2つの結果をもつ測定', summary: '作成者向けの実験ページの例です。学習の道筋には含まれません。' },
    },
  },
}

function localizeExperiment<E extends ExperimentEntry>(experiment: E, locale: Exclude<Locale, 'en'>): E {
  const experimentCopy = copy[locale].experiments[experiment.id]
  return experimentCopy ? { ...experiment, ...experimentCopy } : experiment
}

/** The catalogue in the given language, always with the structure of MODULES. */
export function getLocalizedModules(locale: Locale): readonly ModuleEntry[] {
  if (locale === 'en') return MODULES
  return MODULES.map((module) => {
    const moduleCopy = copy[locale].modules[module.number]
    return {
      ...module,
      title: moduleCopy?.title ?? module.title,
      role: moduleCopy?.role ?? module.role,
      experiments: module.experiments.map((experiment) => localizeExperiment(experiment, locale)),
    }
  })
}

/** Any experiment, including the template, in the given language. */
export function getLocalizedExperiment<E extends ExperimentEntry>(experiment: E, locale: Locale): E {
  return locale === 'en' ? experiment : localizeExperiment(experiment, locale)
}

/** For tests: the raw translation tables. */
export const CATALOGUE_TRANSLATIONS = copy
