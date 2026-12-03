import { createLocalizer, type CopyDictionary } from '@/experiments/copy'

/** Indonesian and Japanese text for the particle-in-a-box page, keyed by the English (copy.test.ts). */
const copy: CopyDictionary = {
  'Probability density across a box {width} nm wide, at t = {time} fs': [
    'Rapat peluang di sepanjang kotak selebar {width} nm, pada t = {time} fs',
    '幅 {width} nm の箱の中の確率密度（t = {time} fs）',
  ],
  'Real part of the wave function across the box, at t = {time} fs': ['Bagian riil fungsi gelombang di sepanjang kotak, pada t = {time} fs', '箱の中の波動関数の実部（t = {time} fs）'],
  'Mean position ⟨x⟩ from 0 to {time} fs, between walls at 0 and {width} nm': [
    'Posisi rata-rata ⟨x⟩ dari 0 sampai {time} fs, di antara dinding pada 0 dan {width} nm',
    '0 から {time} fs までの平均位置 ⟨x⟩（壁は 0 と {width} nm）',
  ],
  'Energy levels n = 1 to 5 for a box {width} nm wide; the lowest is {energy} eV': [
    'Tingkat energi n = 1 sampai 5 untuk kotak selebar {width} nm; yang terendah {energy} eV',
    '幅 {width} nm の箱のエネルギー準位 n = 1〜5。最も低い準位は {energy} eV',
  ],
  'Trap an electron between two walls it cannot pass. Predict which energies it can have and how its wave function behaves in time, then change the box and watch.': [
    'Kurung sebuah elektron di antara dua dinding yang tidak dapat dilewatinya. Ramalkan energi apa saja yang dapat dimilikinya dan bagaimana fungsi gelombangnya berubah terhadap waktu, lalu ubah kotaknya dan amati.',
    '電子を、通り抜けられない 2 枚の壁の間に閉じ込めます。電子がとれるエネルギーと、波動関数の時間変化を予想し、箱を変えて観察しましょう。',
  ],
  'Only some energies are allowed, and they depend on the size of the box.': ['Hanya energi tertentu yang diizinkan, dan energi itu bergantung pada ukuran kotak.', '許されるのは特定のエネルギーだけで、それは箱の大きさで決まります。'],
  'A guitar string can only vibrate at certain frequencies. What might limit the energies of an electron held between two walls?': [
    'Senar gitar hanya dapat bergetar pada frekuensi tertentu. Apa yang mungkin membatasi energi elektron yang terkurung di antara dua dinding?',
    'ギターの弦は特定の振動数でしか振動できません。2 枚の壁の間にある電子のエネルギーを制限するものは何でしょうか。',
  ],
  'Lock in a prediction, choose a state, change the width, and play time.': ['Kunci ramalan, pilih keadaan, ubah lebarnya, dan jalankan waktu.', '予想を確定し、状態を選び、幅を変えて、時間を進めましょう。'],
  'Why does the lowest energy grow as the box narrows, when nothing pushes the electron?': [
    'Mengapa energi terendah bertambah ketika kotak menyempit, padahal tidak ada yang mendorong elektron?',
    '何も電子を押していないのに、箱が狭くなると最も低いエネルギーが大きくなるのはなぜでしょうか。',
  ],
  'Commit to an answer first. The model here is exact, so each explanation unlocks as soon as you have looked at the setup that tests it.': [
    'Tentukan jawaban terlebih dahulu. Model di sini eksak, jadi setiap penjelasan terbuka begitu Anda melihat pengaturan yang mengujinya.',
    'まず答えを決めましょう。ここでのモデルは厳密なので、各説明はそれを確かめる設定を見た時点で表示されます。',
  ],
  'Probability density |Ψ|²': ['Rapat peluang |Ψ|²', '確率密度 |Ψ|²'],
  'Position in the box (nm)': ['Posisi di dalam kotak (nm)', '箱の中の位置 (nm)'],
  'Density now, per nm': ['Rapat saat ini, per nm', '現在の密度（1 nm あたり）'],
  'Density at t = 0': ['Rapat pada t = 0', 't = 0 での密度'],
  'Real part of Ψ': ['Bagian riil Ψ', 'Ψ の実部'],
  'Mean position ⟨x⟩ over time': ['Posisi rata-rata ⟨x⟩ terhadap waktu', '平均位置 ⟨x⟩ の時間変化'],
  'Time (fs)': ['Waktu (fs)', '時間 (fs)'],
  'Lowest energy E₁': ['Energi terendah E₁', '最低エネルギー E₁'],
  'Energy of this state': ['Energi keadaan ini', 'この状態のエネルギー'],
  'Energies of the two states': ['Energi kedua keadaan', '2 つの状態のエネルギー'],
  'Time t': ['Waktu t', '時間 t'],
  'Mean position ⟨x⟩': ['Posisi rata-rata ⟨x⟩', '平均位置 ⟨x⟩'],
  'Wavelength 2L/n of this state': ['Panjang gelombang 2L/n keadaan ini', 'この状態の波長 2L/n'],
  'Box width L': ['Lebar kotak L', '箱の幅 L'],
  'State': ['Keadaan', '状態'],
  'Superposition of n = 1 and n = 2': ['Superposisi n = 1 dan n = 2', 'n = 1 と n = 2 の重ね合わせ'],
  'Pause time': ['Hentikan waktu', '時間を止める'],
  'Play time': ['Jalankan waktu', '時間を進める'],
  'Set the time back to zero': ['Kembalikan waktu ke nol', '時間を 0 に戻す'],
  'Energy levels': ['Tingkat energi', 'エネルギー準位'],
  'Allowed energies': ['Energi yang diizinkan', '許されるエネルギー'],
  'Only whole numbers of half-wavelengths fit between the walls, so the wavelength, the momentum and the energy can take only certain values:': [
    'Hanya bilangan bulat setengah panjang gelombang yang muat di antara dinding, sehingga panjang gelombang, momentum, dan energinya hanya dapat bernilai tertentu:',
    '壁の間に収まるのは半波長の整数倍だけなので、波長、運動量、エネルギーは特定の値しかとれません：',
  ],
  'Halving L multiplies every energy by four; the energies of the levels grow as n²: 1, 4, 9, 16, 25.': [
    'Membagi dua L mengalikan setiap energi dengan empat; energi tingkat-tingkatnya bertambah sebanding n²: 1; 4; 9; 16; 25.',
    'L を半分にすると、すべてのエネルギーが 4 倍になります。各準位のエネルギーは n² に比例して 1、4、9、16、25 と増えます。',
  ],
  'States and their phases': ['Keadaan dan fasenya', '状態とその位相'],
  'Each energy has a normalised wave function, and in time it only turns its phase, so its density never changes:': [
    'Setiap energi memiliki fungsi gelombang ternormalisasi, dan terhadap waktu hanya fasenya yang berputar, sehingga rapatnya tidak pernah berubah:',
    '各エネルギーには規格化された波動関数があり、時間とともに位相が回るだけなので、密度は決して変わりません：',
  ],
  'In a superposition, the two phases turn at different rates, and the density repeats when their difference has turned once:': [
    'Dalam superposisi, kedua fase berputar dengan laju berbeda, dan rapatnya berulang ketika selisih fasenya telah berputar sekali:',
    '重ね合わせでは 2 つの位相が異なる速さで回り、その差が 1 回転すると密度が元に戻ります：',
  ],
  'Solving the Schrödinger equation': ['Menyelesaikan persamaan Schrödinger', 'シュレーディンガー方程式を解く'],
  'Inside the box the potential is zero, and the wave function must vanish at both walls. Only the solutions below satisfy both conditions; ψₙ has n − 1 nodes inside the box:': [
    'Di dalam kotak potensialnya nol, dan fungsi gelombang harus bernilai nol di kedua dinding. Hanya solusi berikut yang memenuhi kedua syarat itu; ψₙ memiliki n − 1 simpul di dalam kotak:',
    '箱の中ではポテンシャルは 0 で、波動関数は両方の壁で 0 にならなければなりません。両方の条件を満たすのは次の解だけです。ψₙ は箱の中に n − 1 個の節をもちます：',
  ],
  'For the equal superposition, the mean position swings about the centre with the period T:': [
    'Untuk superposisi setara, posisi rata-rata berayun di sekitar pusat dengan periode T:',
    '等しい重ね合わせでは、平均位置は周期 T で中央のまわりを振動します：',
  ],
  'One electron in one dimension between two infinitely high walls, with no other forces and no spin, and slow enough that relativity does not matter. Every curve and number is calculated exactly from this model; nothing is sampled or measured.': [
    'Satu elektron dalam satu dimensi di antara dua dinding yang tingginya tak hingga, tanpa gaya lain dan tanpa spin, dan cukup lambat sehingga relativitas tidak berpengaruh. Setiap kurva dan angka dihitung secara eksak dari model ini; tidak ada yang diambil secara acak atau diukur.',
    '無限に高い 2 枚の壁の間にある 1 次元の電子 1 個で、ほかの力もスピンもなく、相対論が効かないほど遅いとします。曲線と数値はすべてこのモデルから厳密に計算したもので、標本抽出や測定によるものではありません。',
  ],
  'Next, lower the walls to a finite barrier, and see whether the particle can get through.': [
    'Berikutnya, turunkan dinding menjadi penghalang yang tingginya terbatas, dan lihat apakah partikel dapat menembusnya.',
    '次は、壁を有限の高さの障壁に下げて、粒子が通り抜けられるかを見てみましょう。',
  ],
  'All modules': ['Semua modul', 'すべてのモジュール'],
  // Hints
  'Choose n = 1, the lowest energy state, to test this prediction.': ['Pilih n = 1, keadaan berenergi terendah, untuk menguji ramalan ini.', 'この予想を確かめるには、最もエネルギーの低い状態 n = 1 を選びましょう。'],
  'Set the width to 1.0 nm and read the energy, then halve it.': ['Atur lebar ke 1,0 nm dan baca energinya, lalu bagi dua lebarnya.', '幅を 1.0 nm にしてエネルギーを読み、それから幅を半分にしましょう。'],
  'Now set the width to 0.5 nm and compare the energy.': ['Sekarang atur lebar ke 0,5 nm dan bandingkan energinya.', '次に幅を 0.5 nm にして、エネルギーを比べましょう。'],
  'Choose n = 1 and play time to test this prediction.': ['Pilih n = 1 dan jalankan waktu untuk menguji ramalan ini.', 'この予想を確かめるには、n = 1 を選んで時間を進めましょう。'],
  'Choose the superposition of n = 1 and n = 2 to test this prediction.': ['Pilih superposisi n = 1 dan n = 2 untuk menguji ramalan ini.', 'この予想を確かめるには、n = 1 と n = 2 の重ね合わせを選びましょう。'],
  'Choose n = 4 to test this prediction.': ['Pilih n = 4 untuk menguji ramalan ini.', 'この予想を確かめるには、n = 4 を選びましょう。'],
  // Meaning
  'In this simulation, a confined electron has only a ladder of separate energies, and every rung rises steeply as the box gets narrower.': [
    'Dalam simulasi ini, elektron yang terkurung hanya memiliki tangga energi yang terpisah-pisah, dan setiap anak tangga naik tajam ketika kotak menyempit.',
    'このシミュレーションでは、閉じ込められた電子は飛び飛びのエネルギーのはしごしかもたず、箱が狭くなるとどの段も急に高くなります。',
  ],
  'In real laboratories, light absorbed and emitted by semiconductor nanocrystals shifts towards the blue as the crystals are made smaller, as confinement suggests; their walls are not infinitely high, so a box is only a first model of them.': [
    'Di laboratorium nyata, cahaya yang diserap dan dipancarkan nanokristal semikonduktor bergeser ke arah biru ketika kristalnya dibuat lebih kecil, seperti yang disarankan oleh pengurungan; dindingnya tidak setinggi tak hingga, jadi kotak hanyalah model awal untuknya.',
    '実際の実験室では、半導体ナノ結晶が吸収・放出する光は、結晶を小さくすると閉じ込めから考えられるとおり青い側にずれます。ただし壁は無限に高くはないので、箱はその最初のモデルにすぎません。',
  ],
  'The model predicts energies Eₙ = n²h²/(8mL²): four times as much at half the width, n − 1 nodes in the n-th state, and a density that never changes in a state of definite energy.': [
    'Model meramalkan energi Eₙ = n²h²/(8mL²): empat kali lipat pada setengah lebar, n − 1 simpul pada keadaan ke-n, dan rapat yang tidak pernah berubah dalam keadaan berenergi tertentu.',
    'モデルはエネルギー Eₙ = n²h²/(8mL²) を予測します。幅が半分なら 4 倍、n 番目の状態には n − 1 個の節があり、エネルギーが確定した状態では密度は決して変わりません。',
  ],
  'The wave function obeys the Schrödinger equation; a state of definite energy changes in time only by the phase e^(−iEt/ħ).': [
    'Fungsi gelombang mematuhi persamaan Schrödinger; keadaan berenergi tertentu berubah terhadap waktu hanya melalui fase e^(−iEt/ħ).',
    '波動関数はシュレーディンガー方程式に従います。エネルギーが確定した状態は、時間とともに位相 e^(−iEt/ħ) だけが変わります。',
  ],
  'At an infinitely high wall, the wave function is zero.': ['Pada dinding yang tingginya tak hingga, fungsi gelombangnya nol.', '無限に高い壁のところでは、波動関数は 0 です。'],
  'Whether an electron in a stationary state is spread through the box, or is at some definite place that the wave function describes only statistically, is a question of interpretation. The predicted energies and probabilities are the same either way.': [
    'Apakah elektron dalam keadaan stasioner tersebar di seluruh kotak, atau berada di suatu tempat tertentu yang hanya dijelaskan secara statistik oleh fungsi gelombang, adalah soal interpretasi. Energi dan peluang yang diramalkan sama saja dalam kedua pandangan.',
    '定常状態の電子が箱全体に広がっているのか、波動関数が統計的にしか表さないどこか決まった場所にあるのかは、解釈の問題です。予測されるエネルギーと確率はどちらでも同じです。',
  ],
}

const localizer = createLocalizer(copy)
export const BOX_STRINGS = localizer.strings
export const localizeBoxText = localizer.localize
