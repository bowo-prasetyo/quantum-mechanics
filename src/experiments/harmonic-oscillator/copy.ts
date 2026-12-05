import { createLocalizer, type CopyDictionary } from '@/experiments/copy'

/** Indonesian and Japanese text for the harmonic-oscillator page, keyed by the English (copy.test.ts). */
const copy: CopyDictionary = {
  'the equal superposition of n = 0 and n = 1': ['superposisi setara dari n = 0 dan n = 1', 'n = 0 と n = 1 の等しい重ね合わせ'],
  'a coherent state': ['sebuah keadaan koheren', 'コヒーレント状態'],
  'the state n = {n}': ['keadaan n = {n}', '状態 n = {n}'],
  'The well V = ½kx² with k = {k} eV/nm², its energy levels n = 0 to 5 spaced by {step} eV, and the probability density of {state} at t = {time} fs, drawn at its energy': [
    'Sumur V = ½kx² dengan k = {k} eV/nm², tingkat energinya n = 0 sampai 5 yang berjarak {step} eV, dan rapat probabilitas {state} pada t = {time} fs, digambar pada energinya',
    'k = {k} eV/nm² の井戸 V = ½kx²、{step} eV 間隔のエネルギー準位 n = 0 から 5、および t = {time} fs における{state}の確率密度（そのエネルギーの高さに描画）',
  ],
  'Mean position ⟨x⟩ from 0 to {time} fs': ['Posisi rata-rata ⟨x⟩ dari 0 sampai {time} fs', '0 から {time} fs までの平均位置 ⟨x⟩'],
  'Hold an electron with a force that grows with distance, like a spring. Predict which energies it can have, what its lowest energy is and how a displaced state moves, then change the spring and watch.': [
    'Tahan sebuah elektron dengan gaya yang membesar seiring jarak, seperti pegas. Ramalkan energi mana yang dapat dimilikinya, berapa energi terendahnya, dan bagaimana keadaan yang digeser bergerak, lalu ubah pegasnya dan amati.',
    '距離とともに強くなる力、つまりばねのような力で電子を引き留めます。どんなエネルギーをとりうるか、最低のエネルギーはいくらか、ずらした状態がどう動くかを予想し、ばねを変えて観察しましょう。',
  ],
  'The energies of a spring-like well form an evenly spaced ladder that starts above the bottom.': [
    'Energi dalam sumur seperti pegas membentuk tangga berjarak sama yang dimulai di atas dasar.',
    'ばねのような井戸のエネルギーは、底より上から始まる等間隔のはしごをつくります。',
  ],
  'A mass on a spring can sit still at the bottom. Can an electron in a well like this?': [
    'Massa pada pegas dapat diam di dasar. Dapatkah elektron dalam sumur seperti ini juga begitu?',
    'ばねにつながれた質点は底で静止できます。このような井戸の中の電子にもそれができるでしょうか。',
  ],
  'Lock in a prediction, choose a state, change the stiffness, and play time.': [
    'Kunci sebuah prediksi, pilih keadaan, ubah kekakuan, dan jalankan waktu.',
    '予想を確定し、状態を選び、ばね定数を変えて、時間を進めましょう。',
  ],
  'Why does a state of one energy stand still, while a mixture of energies swings like a mass on a spring?': [
    'Mengapa keadaan dengan satu energi diam, sedangkan campuran energi berayun seperti massa pada pegas?',
    'エネルギーが 1 つの状態は静止しているのに、エネルギーの混ざった状態がばねの質点のように振動するのはなぜでしょうか。',
  ],
  'Commit to an answer first. The model here is exact, so each explanation unlocks as soon as you have looked at the setup that tests it.': [
    'Tetapkan jawaban lebih dulu. Model di sini eksak, jadi setiap penjelasan terbuka segera setelah Anda melihat susunan yang mengujinya.',
    'まず答えを決めましょう。ここでのモデルは厳密なので、それを確かめる設定を見ればすぐに各説明が開きます。',
  ],
  'The well, its energy levels and the state': ['Sumur, tingkat energinya, dan keadaannya', '井戸、エネルギー準位、状態'],
  'Position x, in nm; energy, in eV': ['Posisi x, dalam nm; energi, dalam eV', '位置 x（nm）、エネルギー（eV）'],
  'Potential ½kx²': ['Potensial ½kx²', 'ポテンシャル ½kx²'],
  'Probability density, drawn at the state’s energy': ['Rapat probabilitas, digambar pada energi keadaan', '確率密度（状態のエネルギーの高さに描画）'],
  'Classical turning points': ['Titik balik klasik', '古典的な折り返し点'],
  'Mean position ⟨x⟩ over time': ['Posisi rata-rata ⟨x⟩ terhadap waktu', '平均位置 ⟨x⟩ の時間変化'],
  'Time, in fs': ['Waktu, dalam fs', '時間（fs）'],
  'Step between levels, ħω': ['Langkah antartingkat, ħω', '準位の間隔 ħω'],
  'Lowest energy E₀': ['Energi terendah E₀', '最低のエネルギー E₀'],
  'Energy of this state': ['Energi keadaan ini', 'この状態のエネルギー'],
  'Mean energy of this state': ['Energi rata-rata keadaan ini', 'この状態の平均エネルギー'],
  'Time t': ['Waktu t', '時間 t'],
  'Mean position ⟨x⟩': ['Posisi rata-rata ⟨x⟩', '平均位置 ⟨x⟩'],
  'Probability beyond the classical turning points': ['Probabilitas di luar titik balik klasik', '古典的な折り返し点の外側にある確率'],
  'Spring stiffness k': ['Kekakuan pegas k', 'ばね定数 k'],
  'State': ['Keadaan', '状態'],
  'Superposition of n = 0 and n = 1': ['Superposisi n = 0 dan n = 1', 'n = 0 と n = 1 の重ね合わせ'],
  'Coherent state': ['Keadaan koheren', 'コヒーレント状態'],
  'The ground state’s Gaussian, moved {shift} nm to the right and released at t = 0.': [
    'Gauss keadaan dasar, digeser {shift} nm ke kanan dan dilepaskan pada t = 0.',
    '基底状態のガウス関数を右へ {shift} nm ずらし、t = 0 で放したものです。',
  ],
  'Pause time': ['Jeda waktu', '時間を止める'],
  'Play time': ['Jalankan waktu', '時間を進める'],
  'Set the time back to zero': ['Kembalikan waktu ke nol', '時間をゼロに戻す'],
  // Mathematics
  'An evenly spaced ladder': ['Tangga yang berjarak sama', '等間隔のはしご'],
  'A mass on a spring oscillates at ω = √(k/m). In quantum mechanics the same ω sets the step between levels, and the ladder starts half a step above the bottom:': [
    'Massa pada pegas berosilasi dengan ω = √(k/m). Dalam mekanika kuantum, ω yang sama menetapkan langkah antartingkat, dan tangganya dimulai setengah langkah di atas dasar:',
    'ばねにつながれた質点は ω = √(k/m) で振動します。量子力学では同じ ω が準位の間隔を決め、はしごは底から段差の半分だけ上から始まります。',
  ],
  'Four times the stiffness doubles ω, so it doubles every level.': [
    'Kekakuan empat kali lipat menggandakan ω, sehingga setiap tingkat menjadi dua kali lipat.',
    'ばね定数を 4 倍にすると ω は 2 倍になるので、すべての準位が 2 倍になります。',
  ],
  'Why the lowest energy is not zero': ['Mengapa energi terendah tidak nol', 'なぜ最低のエネルギーはゼロでないのか'],
  'A state with position spread σ_x has momentum spread at least ħ/(2σ_x). Its energy is at least the sum of the two terms below, which is smallest, ½ħω, when σ_x² = ħ/(2mω): the ground state reaches that minimum.': [
    'Keadaan dengan sebaran posisi σ_x memiliki sebaran momentum setidaknya ħ/(2σ_x). Energinya setidaknya jumlah kedua suku di bawah, yang paling kecil, ½ħω, ketika σ_x² = ħ/(2mω): keadaan dasar mencapai nilai minimum itu.',
    '位置の広がりが σ_x の状態は、少なくとも ħ/(2σ_x) の運動量の広がりをもちます。そのエネルギーは下の 2 つの項の和以上で、その和は σ_x² = ħ/(2mω) のとき最小値 ½ħω になります。基底状態はその最小値に達します。',
  ],
  'The states are Hermite functions of x/x₀, with x₀ = √(ħ/mω); state n has n nodes, and the ground state is a Gaussian:': [
    'Keadaan-keadaannya adalah fungsi Hermite dari x/x₀, dengan x₀ = √(ħ/mω); keadaan n memiliki n simpul, dan keadaan dasarnya adalah Gauss:',
    '状態は x/x₀（x₀ = √(ħ/mω)）のエルミート関数です。状態 n には n 個の節があり、基底状態はガウス関数です。',
  ],
  'The coherent state and the classical swing': ['Keadaan koheren dan ayunan klasik', 'コヒーレント状態と古典的な振動'],
  'Because the force is proportional to x, the mean position obeys the classical equation exactly. The coherent state is a sum of every level; their phases differ by whole multiples of ωt, so they realign every period and the packet keeps its shape:': [
    'Karena gayanya sebanding dengan x, posisi rata-rata mematuhi persamaan klasik secara tepat. Keadaan koheren adalah jumlah dari semua tingkat; fase-fasenya berbeda kelipatan bulat dari ωt, sehingga selaras kembali setiap periode dan paketnya mempertahankan bentuknya:',
    '力が x に比例するので、平均位置は古典的な方程式に厳密に従います。コヒーレント状態はすべての準位の和で、それらの位相の差は ωt の整数倍なので、1 周期ごとにそろい直し、波束は形を保ちます。',
  ],
  'In the ground state, the probability beyond the classical turning points x = ±x₀ is:': [
    'Dalam keadaan dasar, probabilitas di luar titik balik klasik x = ±x₀ adalah:',
    '基底状態で、古典的な折り返し点 x = ±x₀ の外側にある確率は次のとおりです。',
  ],
  // Meaning, assumptions and next steps
  'One electron in one dimension, held by a force exactly proportional to its distance from the centre, with no other forces and no spin, and slow enough that relativity does not matter. Real bonds are springs only for small stretches. Every curve and number is calculated exactly from this model; nothing is sampled or measured.': [
    'Satu elektron dalam satu dimensi, ditahan oleh gaya yang tepat sebanding dengan jaraknya dari pusat, tanpa gaya lain dan tanpa spin, dan cukup lambat sehingga relativitas tidak berpengaruh. Ikatan nyata hanya berperilaku seperti pegas untuk regangan kecil. Setiap kurva dan angka dihitung secara eksak dari model ini; tidak ada yang diambil sampelnya atau diukur.',
    '1 次元の電子 1 個が、中心からの距離に厳密に比例する力で引き留められています。ほかの力もスピンもなく、相対論が問題にならないほど遅いとします。実際の結合がばねとしてふるまうのは、伸びが小さいときだけです。すべての曲線と数値はこのモデルから厳密に計算したもので、抽出や測定によるものではありません。',
  ],
  'Next, measure position and momentum on many identically prepared particles, and see how their spreads are related.': [
    'Berikutnya, ukur posisi dan momentum pada banyak partikel yang disiapkan identik, dan lihat bagaimana sebarannya saling berkaitan.',
    '次は、同じように準備した多数の粒子で位置と運動量を測定し、その広がりどうしがどう関係するかを調べましょう。',
  ],
  'All modules': ['Semua modul', 'すべてのモジュール'],
  // Hints
  'Look at n = 0, 1, 2 and 3 with the same stiffness, and compare the energies.': [
    'Lihat n = 0, 1, 2, dan 3 dengan kekakuan yang sama, dan bandingkan energinya.',
    '同じばね定数で n = 0、1、2、3 を見て、エネルギーを比べましょう。',
  ],
  'Choose n = 0, the lowest state, to test this prediction.': [
    'Pilih n = 0, keadaan terendah, untuk menguji prediksi ini.',
    'この予想を確かめるには、最低の状態 n = 0 を選びましょう。',
  ],
  'Set the stiffness to 1 eV/nm² with a single state, and read the energies.': [
    'Atur kekakuan ke 1 eV/nm² dengan satu keadaan tunggal, dan baca energinya.',
    '単一の状態を選んでばね定数を 1 eV/nm² にし、エネルギーを読み取りましょう。',
  ],
  'Now set the stiffness to 4 eV/nm² and compare the energies.': [
    'Sekarang atur kekakuan ke 4 eV/nm² dan bandingkan energinya.',
    '次にばね定数を 4 eV/nm² にして、エネルギーを比べましょう。',
  ],
  'Choose the coherent state and play time to test this prediction.': [
    'Pilih keadaan koheren dan jalankan waktu untuk menguji prediksi ini.',
    'この予想を確かめるには、コヒーレント状態を選んで時間を進めましょう。',
  ],
  'Choose n = 0 to test this prediction.': ['Pilih n = 0 untuk menguji prediksi ini.', 'この予想を確かめるには、n = 0 を選びましょう。'],
  // Meaning
  'In this exact model, a calculation rather than an experiment, the electron’s energies form a ladder of equal steps that starts half a step above the bottom of the well, and a displaced Gaussian swings without spreading.': [
    'Dalam model eksak ini, sebuah perhitungan dan bukan eksperimen, energi elektron membentuk tangga dengan langkah yang sama yang dimulai setengah langkah di atas dasar sumur, dan Gauss yang digeser berayun tanpa menyebar.',
    'この厳密なモデル（実験ではなく計算）では、電子のエネルギーは井戸の底から段差の半分だけ上から始まる等間隔のはしごをつくり、ずらしたガウス関数は広がらずに振動します。',
  ],
  'In real experiments, the vibrations of molecules absorb infrared light at a fundamental frequency and, much more weakly, at overtones close to whole multiples of it, as nearly equal spacing suggests; the departures grow with the overtone because a chemical bond is a spring only for small stretches.': [
    'Dalam eksperimen nyata, getaran molekul menyerap cahaya inframerah pada frekuensi dasar dan, jauh lebih lemah, pada nada atas yang mendekati kelipatan bulatnya, sesuai dengan jarak yang hampir sama; penyimpangannya membesar pada nada atas yang lebih tinggi karena ikatan kimia hanya berperilaku seperti pegas untuk regangan kecil.',
    '実際の実験では、分子の振動は赤外光を基本振動数で吸収し、はるかに弱く、その整数倍に近い倍音でも吸収します。これはほぼ等間隔の準位から予想されるとおりです。化学結合がばねとしてふるまうのは伸びが小さいときだけなので、高い倍音ほどずれが大きくなります。',
  ],
  'The model predicts energies Eₙ = (n + ½)ħω with ω = √(k/m): twice the step for four times the stiffness, a lowest energy of ½ħω, n nodes in the n-th state, and a coherent state whose mean position follows the classical motion.': [
    'Model ini meramalkan energi Eₙ = (n + ½)ħω dengan ω = √(k/m): langkah dua kali lipat untuk kekakuan empat kali lipat, energi terendah ½ħω, n simpul pada keadaan ke-n, dan keadaan koheren yang posisi rata-ratanya mengikuti gerak klasik.',
    'このモデルは、ω = √(k/m) としてエネルギー Eₙ = (n + ½)ħω を予測します。ばね定数が 4 倍なら段差は 2 倍、最低のエネルギーは ½ħω、n 番目の状態には n 個の節があり、コヒーレント状態の平均位置は古典的な運動に従います。',
  ],
  'The wave function obeys the Schrödinger equation with the potential ½kx²; a state of definite energy changes in time only by the phase e^(−iEt/ħ).': [
    'Fungsi gelombang mematuhi persamaan Schrödinger dengan potensial ½kx²; keadaan dengan energi tertentu berubah terhadap waktu hanya melalui fase e^(−iEt/ħ).',
    '波動関数はポテンシャル ½kx² のシュレーディンガー方程式に従います。エネルギーが確定した状態は、時間とともに位相 e^(−iEt/ħ) だけが変わります。',
  ],
  'Whether the zero-point energy means the electron is always jiggling, or only that no state has both a definite position and a definite momentum, is a question of interpretation. The predicted energies and probabilities are the same either way.': [
    'Apakah energi titik nol berarti elektron selalu bergoyang, atau hanya berarti tidak ada keadaan yang memiliki posisi tertentu sekaligus momentum tertentu, adalah soal interpretasi. Energi dan probabilitas yang diramalkan sama saja.',
    '零点エネルギーが、電子が常に揺れ動いていることを意味するのか、それとも確定した位置と確定した運動量を同時にもつ状態がないことだけを意味するのかは、解釈の問題です。どちらにしても、予測されるエネルギーと確率は同じです。',
  ],
}

const localizer = createLocalizer(copy)
export const OSCILLATOR_STRINGS = localizer.strings
export const localizeOscillatorText = localizer.localize
