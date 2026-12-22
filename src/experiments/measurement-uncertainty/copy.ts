import { createLocalizer, type CopyDictionary } from '@/experiments/copy'

/** Indonesian and Japanese text for the measurement and uncertainty page, keyed by the English (copy.test.ts). */
const copy: CopyDictionary = {
  'One packet': ['Satu paket', '波束 1 つ'],
  'Two packets': ['Dua paket', '波束 2 つ'],
  'Position': ['Posisinya', '位置'],
  'Momentum': ['Momentumnya', '運動量'],
  'Each particle is prepared in one packet {width} nm wide, centred at 0.': [
    'Setiap partikel disiapkan dalam satu paket selebar {width} nm, berpusat di 0.',
    '各粒子を、幅 {width} nm で 0 を中心とする 1 つの波束に準備します。',
  ],
  'Each particle is prepared in two packets at once, each {width} nm wide, centred at −{a} nm and +{a} nm.': [
    'Setiap partikel disiapkan dalam dua paket sekaligus, masing-masing selebar {width} nm, berpusat di −{a} nm dan +{a} nm.',
    '各粒子を、幅 {width} nm の 2 つの波束に同時に準備します。中心は −{a} nm と +{a} nm です。',
  ],
  'Histogram of {count} position results with this state, from {from} nm to {to} nm, in {bins} bins': [
    'Histogram {count} hasil posisi dengan keadaan ini, dari {from} nm sampai {to} nm, dalam {bins} kelas',
    'この状態での位置の結果 {count} 個のヒストグラム。{from} nm から {to} nm まで、{bins} 区間',
  ],
  'Histogram of {count} momentum results with this state, from {from} eV/c to {to} eV/c, in {bins} bins': [
    'Histogram {count} hasil momentum dengan keadaan ini, dari {from} eV/c sampai {to} eV/c, dalam {bins} kelas',
    'この状態での運動量の結果 {count} 個のヒストグラム。{from} eV/c から {to} eV/c まで、{bins} 区間',
  ],
  'Position x, in nm': ['Posisi x, dalam nm', '位置 x（nm）'],
  'Momentum p, in eV/c': ['Momentum p, dalam eV/c', '運動量 p（eV/c）'],
  'Position results': ['Hasil posisi', '位置の結果'],
  'Momentum results': ['Hasil momentum', '運動量の結果'],
  'Prepare many particles in exactly the same state and measure each one once, for its position or for its momentum. Predict what the results will be and how the two spreads are related, then measure enough particles to find out.': [
    'Siapkan banyak partikel dalam keadaan yang persis sama dan ukur masing-masing satu kali, posisinya atau momentumnya. Ramalkan seperti apa hasilnya dan bagaimana kedua sebaran saling berkaitan, lalu ukur cukup banyak partikel untuk mengetahuinya.',
    '多数の粒子をまったく同じ状態に準備し、それぞれ 1 回ずつ、位置か運動量のどちらかを測定します。結果がどうなるか、2 つの広がりがどう関係するかを予想し、確かめられるだけの粒子を測定しましょう。',
  ],
  'Identically prepared particles give different results, and the spreads of position and momentum results trade off against each other.': [
    'Partikel yang disiapkan secara identik memberikan hasil yang berbeda, dan sebaran hasil posisi dan momentum saling bertukar.',
    '同じように準備した粒子でも結果は異なり、位置の結果と運動量の結果の広がりは互いにトレードオフの関係にあります。',
  ],
  'If every particle is prepared in exactly the same way, why should measuring them give different answers?': [
    'Jika setiap partikel disiapkan dengan cara yang persis sama, mengapa mengukurnya harus memberikan jawaban yang berbeda?',
    'どの粒子もまったく同じように準備したのなら、測定して違う答えが出るのはなぜでしょうか。',
  ],
  'Lock in a prediction, choose the state and what to measure, and measure particles in batches. Compare the two histograms and their spreads.': [
    'Kunci sebuah prediksi, pilih keadaan dan apa yang diukur, lalu ukur partikel secara berkelompok. Bandingkan kedua histogram dan sebarannya.',
    '予想を確定し、状態と測定する量を選んで、粒子をまとめて測定しましょう。2 つのヒストグラムとその広がりを比べましょう。',
  ],
  'No particle here had both its position and its momentum measured. What, then, limits the two spreads?': [
    'Tidak ada partikel di sini yang posisi dan momentumnya sama-sama diukur. Lalu, apa yang membatasi kedua sebaran itu?',
    'ここでは、位置と運動量の両方を測定された粒子は 1 つもありません。では、2 つの広がりを制限しているのは何でしょうか。',
  ],
  'Commit to an answer first. Each result is random, so each explanation unlocks only when enough particles have been measured to tell the options apart.': [
    'Tetapkan jawaban lebih dulu. Setiap hasil bersifat acak, jadi setiap penjelasan baru terbuka setelah cukup banyak partikel diukur untuk membedakan pilihan-pilihannya.',
    'まず答えを決めましょう。各結果はランダムなので、選択肢を見分けられるだけの粒子を測定して初めて、それぞれの説明が開きます。',
  ],
  'Each particle is measured once, for position or for momentum, and then discarded. The two histograms come from different particles.': [
    'Setiap partikel diukur satu kali, posisinya atau momentumnya, lalu dibuang. Kedua histogram berasal dari partikel yang berbeda.',
    '各粒子は位置か運動量のどちらかを 1 回だけ測定され、その後は捨てられます。2 つのヒストグラムは別々の粒子から得られます。',
  ],
  'Results per bin': ['Hasil per kelas', '区間ごとの結果'],
  'Expected from the model': ['Yang diharapkan dari model', 'モデルからの期待値'],
  'Position results with this state': ['Hasil posisi dengan keadaan ini', 'この状態での位置の結果'],
  'Momentum results with this state': ['Hasil momentum dengan keadaan ini', 'この状態での運動量の結果'],
  'Average position': ['Rata-rata posisi', '位置の平均'],
  'Average momentum': ['Rata-rata momentum', '運動量の平均'],
  'Spread of position results, s_x': ['Sebaran hasil posisi, s_x', '位置の結果の広がり s_x'],
  'Spread of momentum results, s_p': ['Sebaran hasil momentum, s_p', '運動量の結果の広がり s_p'],
  'Product of the spreads, s_x s_p': ['Hasil kali kedua sebaran, s_x s_p', '広がりの積 s_x s_p'],
  'The least the uncertainty relation allows, ħ/2': ['Nilai terkecil yang diizinkan hubungan ketidakpastian, ħ/2', '不確定性関係が許す最小値 ħ/2'],
  'Model spreads σ_x and σ_p': ['Sebaran model σ_x dan σ_p', 'モデルの広がり σ_x と σ_p'],
  'Model product σ_x σ_p, in units of ħ/2': ['Hasil kali model σ_x σ_p, dalam satuan ħ/2', 'モデルの積 σ_x σ_p（ħ/2 を単位として）'],
  'Particles measured with every state': ['Partikel yang diukur dengan semua keadaan', 'すべての状態で測定した粒子'],
  'State': ['Keadaan', '状態'],
  'Width of each packet, σ': ['Lebar setiap paket, σ', '各波束の幅 σ'],
  'Measure each particle’s': ['Ukur dari setiap partikel', '各粒子で測定する量'],
  'Measure 1 particle': ['Ukur 1 partikel', '粒子を 1 個測定'],
  'Measure 10 particles': ['Ukur 10 partikel', '粒子を 10 個測定'],
  'Measure 100 particles': ['Ukur 100 partikel', '粒子を 100 個測定'],
  'Show the model’s distribution': ['Tampilkan sebaran model', 'モデルの分布を表示'],
  'Start again with a new random seed': ['Mulai lagi dengan benih acak baru', '新しい乱数シードでやり直す'],
  'Random seed': ['Benih acak', '乱数シード'],
  'The same seed and the same presses give the same results. A shared link carries the seed, so a class can replay one sample together.': [
    'Benih yang sama dan tekanan tombol yang sama memberikan hasil yang sama. Tautan yang dibagikan membawa benihnya, sehingga satu kelas dapat memutar ulang satu sampel bersama-sama.',
    '同じシードで同じようにボタンを押せば、同じ結果になります。共有リンクにはシードが含まれるので、クラス全員で同じ標本を再現できます。',
  ],
  // Mathematics
  'Probabilities, averages and spreads': ['Probabilitas, rata-rata, dan sebaran', '確率、平均、広がり'],
  'The Born rule gives the probability of finding the particle between x and x + dx. A histogram of many results approaches this density:': [
    'Aturan Born memberikan probabilitas menemukan partikel di antara x dan x + dx. Histogram dari banyak hasil mendekati rapat ini:',
    'ボルンの規則は、粒子が x と x + dx の間に見つかる確率を与えます。多数の結果のヒストグラムはこの密度に近づきます。',
  ],
  'The expectation value is the average the results approach, and the spread σ_x is their standard deviation. Neither is the result of a single measurement:': [
    'Nilai harapan adalah rata-rata yang didekati oleh hasil-hasilnya, dan sebaran σ_x adalah simpangan bakunya. Keduanya bukan hasil dari satu pengukuran:',
    '期待値は結果が近づいていく平均で、広がり σ_x はその標準偏差です。どちらも 1 回の測定の結果ではありません。',
  ],
  'The readouts show the sample versions, the average of the results and their standard deviation s, which approach ⟨x⟩ and σ_x as more particles are measured.': [
    'Pembacaan menampilkan versi sampelnya, yaitu rata-rata hasil dan simpangan bakunya s, yang mendekati ⟨x⟩ dan σ_x seiring makin banyak partikel diukur.',
    '表示されているのは標本の値、つまり結果の平均とその標準偏差 s です。測定する粒子が増えるにつれて ⟨x⟩ と σ_x に近づきます。',
  ],
  'Momentum and the uncertainty relation': ['Momentum dan hubungan ketidakpastian', '運動量と不確定性関係'],
  'The momentum amplitude is the Fourier transform of the position amplitude, with p = ħk. For one Gaussian packet of width σ, the momentum spread is set by the width alone:': [
    'Amplitudo momentum adalah transformasi Fourier dari amplitudo posisi, dengan p = ħk. Untuk satu paket Gauss selebar σ, sebaran momentum hanya ditentukan oleh lebarnya:',
    '運動量の振幅は位置の振幅のフーリエ変換で、p = ħk です。幅 σ のガウス型の波束 1 つでは、運動量の広がりは幅だけで決まります。',
  ],
  'For every state, the two spreads obey the uncertainty relation; one Gaussian packet reaches the bound exactly. With ħc ≈ 197.3 eV nm, ħ/2 ≈ 98.7 nm eV/c:': [
    'Untuk setiap keadaan, kedua sebaran mematuhi hubungan ketidakpastian; satu paket Gauss tepat mencapai batasnya. Dengan ħc ≈ 197,3 eV nm, ħ/2 ≈ 98,7 nm eV/c:',
    'どの状態でも、2 つの広がりは不確定性関係に従います。ガウス型の波束 1 つはちょうどその下限に達します。ħc ≈ 197.3 eV nm なので、ħ/2 ≈ 98.7 nm eV/c です。',
  ],
  'Two packets: a lower bound, not an equality': ['Dua paket: batas bawah, bukan kesamaan', '波束 2 つ：等式ではなく下限'],
  'Two packets at ±a overlap by E = exp(−a²/2σ²). Their momentum amplitudes interfere, which gives bands in momentum and leaves the overall momentum spread almost unchanged:': [
    'Dua paket di ±a bertumpang tindih sebesar E = exp(−a²/2σ²). Amplitudo momentumnya berinterferensi, yang menghasilkan pita dalam momentum dan membuat sebaran momentum keseluruhan hampir tidak berubah:',
    '±a にある 2 つの波束の重なりは E = exp(−a²/2σ²) です。それぞれの運動量振幅が干渉して運動量に帯が生じ、運動量全体の広がりはほとんど変わりません。',
  ],
  'The bands are dark where cos ka = 0, at p = (n + ½)πħ/a. For a = 3 nm the first is at about 103 eV/c.': [
    'Pita gelap berada di tempat cos ka = 0, yaitu di p = (n + ½)πħ/a. Untuk a = 3 nm, pita pertama berada di sekitar 103 eV/c.',
    '暗い帯は cos ka = 0 となる p = (n + ½)πħ/a にあります。a = 3 nm では最初の暗い帯は約 103 eV/c です。',
  ],
  'Each card waits for at least 30 results in each sample it needs. A card about where results land also waits for the fewest results n at which a sample, sorted into a few regions, is more likely under the true distribution p than under every other option q in at least 95 % of samples, whichever option is true. A bound that needs no approximation guarantees it:': [
    'Setiap kartu menunggu setidaknya 30 hasil di setiap sampel yang dibutuhkannya. Kartu tentang di mana hasil mendarat juga menunggu jumlah hasil n terkecil yang membuat sampel, yang dibagi ke beberapa daerah, lebih mungkin terjadi menurut sebaran sebenarnya p daripada menurut setiap pilihan lain q pada sedikitnya 95 % sampel, pilihan mana pun yang benar. Sebuah batas atas yang tidak memerlukan pendekatan menjaminnya:',
    '各カードは、必要な標本それぞれに少なくとも 30 個の結果がそろうまで待ちます。結果の出る場所についてのカードは、さらに、どの選択肢が正しい場合でも、いくつかの領域に分けた標本が少なくとも 95 % の標本で、ほかのどの選択肢 q よりも真の分布 p のもとで起こりやすくなる最小の結果の数 n まで待ちます。近似を使わない上界がそれを保証します：',
  ],
  // Meaning and assumptions
  'Each particle is prepared in the same state, at one instant, and measured at once, with no time for the state to evolve. The measurements are perfect: each gives an exact value, so all of the spread comes from the state, none from the instrument. Only one dimension is modelled. Results are drawn from the Born-rule densities, inside the ranges shown, by a seeded pseudo-random generator; they are simulated, not measured.': [
    'Setiap partikel disiapkan dalam keadaan yang sama, pada satu saat, dan langsung diukur, tanpa waktu bagi keadaan untuk berubah. Pengukurannya sempurna: masing-masing memberikan nilai yang tepat, jadi seluruh sebaran berasal dari keadaan, tidak ada yang berasal dari alat. Hanya satu dimensi yang dimodelkan. Hasil diambil dari rapat aturan Born, di dalam rentang yang ditampilkan, oleh pembangkit bilangan acak semu berbenih; hasil itu disimulasikan, bukan diukur.',
    '各粒子は同じ状態に一瞬で準備され、状態が時間発展する間もなくすぐに測定されます。測定は完全で、それぞれ正確な値を与えるので、広がりはすべて状態から生じ、測定器からは生じません。扱うのは 1 次元だけです。結果は、表示された範囲内で、ボルンの規則による密度からシード付きの擬似乱数生成器で抽出したもので、測定値ではなくシミュレーションです。',
  ],
  'Next, measure a quantity that has only two possible results: the spin of an atom.': [
    'Berikutnya, ukur besaran yang hanya punya dua kemungkinan hasil: spin sebuah atom.',
    '次は、結果が 2 通りしかない量、原子のスピンを測定しましょう。',
  ],
  'All modules': ['Semua modul', 'すべてのモジュール'],
  // Hints
  'Choose one packet, set the width to 1 nm and measure position to test this prediction.': [
    'Pilih satu paket, atur lebarnya ke 1 nm, dan ukur posisi untuk menguji prediksi ini.',
    'この予想を確かめるには、波束を 1 つ選び、幅を 1 nm にして位置を測定しましょう。',
  ],
  'Choose one packet and measure momentum, with the width at 0.5 nm and at 2 nm, to test this prediction.': [
    'Pilih satu paket dan ukur momentum, dengan lebar 0,5 nm dan 2 nm, untuk menguji prediksi ini.',
    'この予想を確かめるには、波束を 1 つ選び、幅 0.5 nm と 2 nm で運動量を測定しましょう。',
  ],
  'Choose two packets, set the width to 0.5 nm and measure position to test this prediction.': [
    'Pilih dua paket, atur lebarnya ke 0,5 nm, dan ukur posisi untuk menguji prediksi ini.',
    'この予想を確かめるには、波束を 2 つ選び、幅を 0.5 nm にして位置を測定しましょう。',
  ],
  'Set the width to 0.5 nm and measure momentum, with one packet and with two, to test this prediction.': [
    'Atur lebarnya ke 0,5 nm dan ukur momentum, dengan satu paket dan dengan dua paket, untuk menguji prediksi ini.',
    'この予想を確かめるには、幅を 0.5 nm にして、波束 1 つと 2 つの両方で運動量を測定しましょう。',
  ],
  'Choose two packets, set the width to 0.5 nm and measure momentum to test this prediction.': [
    'Pilih dua paket, atur lebarnya ke 0,5 nm, dan ukur momentum untuk menguji prediksi ini.',
    'この予想を確かめるには、波束を 2 つ選び、幅を 0.5 nm にして運動量を測定しましょう。',
  ],
  // Meaning
  'In this simulation, particles prepared in the same state give different results; a narrower packet gives position results that spread less and momentum results that spread more, and the product of the two spreads never falls below ħ/2.': [
    'Dalam simulasi ini, partikel yang disiapkan dalam keadaan yang sama memberikan hasil yang berbeda; paket yang lebih sempit memberikan hasil posisi yang kurang tersebar dan hasil momentum yang lebih tersebar, dan hasil kali kedua sebaran tidak pernah turun di bawah ħ/2.',
    'このシミュレーションでは、同じ状態に準備した粒子が異なる結果を与えます。狭い波束ほど位置の結果の広がりは小さく、運動量の結果の広がりは大きくなり、2 つの広がりの積が ħ/2 を下回ることはありません。',
  ],
  'In real experiments, electrons, atoms and light that pass through a narrower slit spread over a wider range of directions afterwards: a smaller spread of positions at the slit comes with a larger spread of sideways momentum.': [
    'Dalam eksperimen nyata, elektron, atom, dan cahaya yang melewati celah yang lebih sempit menyebar ke rentang arah yang lebih lebar sesudahnya: sebaran posisi yang lebih kecil di celah disertai sebaran momentum menyamping yang lebih besar.',
    '実際の実験では、電子や原子や光は、狭いスリットを通るほど、その後より広い範囲の方向に広がります。スリットでの位置の広がりが小さいほど、横向きの運動量の広がりが大きくなります。',
  ],
  'For every state, quantum mechanics predicts σ_x σ_p ≥ ħ/2 for the spread of position results and the spread of momentum results on separate, identically prepared particles, with equality for a single Gaussian packet.': [
    'Untuk setiap keadaan, mekanika kuantum meramalkan σ_x σ_p ≥ ħ/2 untuk sebaran hasil posisi dan sebaran hasil momentum pada partikel-partikel terpisah yang disiapkan secara identik, dengan kesamaan untuk satu paket Gauss.',
    'どの状態についても、量子力学は、同じように準備した別々の粒子で得た位置の結果の広がりと運動量の結果の広がりについて σ_x σ_p ≥ ħ/2 を予測し、ガウス型の波束 1 つでは等号が成り立ちます。',
  ],
  'The average of many results approaches the expectation value ⟨x⟩ = ∫ x |ψ(x)|² dx, which need not be close to any result a single measurement is likely to give.': [
    'Rata-rata dari banyak hasil mendekati nilai harapan ⟨x⟩ = ∫ x |ψ(x)|² dx, yang tidak harus dekat dengan hasil mana pun yang mungkin diberikan oleh satu pengukuran.',
    '多数の結果の平均は期待値 ⟨x⟩ = ∫ x |ψ(x)|² dx に近づきます。期待値は、1 回の測定で出そうな結果のどれにも近いとは限りません。',
  ],
  'The probability density of finding a position x is |ψ(x)|², and of finding a momentum p is |φ(p)|², where φ is the Fourier transform of ψ: the Born rule for position and for momentum.': [
    'Rapat probabilitas menemukan posisi x adalah |ψ(x)|², dan menemukan momentum p adalah |φ(p)|², dengan φ transformasi Fourier dari ψ: aturan Born untuk posisi dan untuk momentum.',
    '位置 x を見いだす確率密度は |ψ(x)|²、運動量 p を見いだす確率密度は |φ(p)|² です。ここで φ は ψ のフーリエ変換です（位置と運動量についてのボルンの規則）。',
  ],
  'Whether a particle has a position and a momentum that the state does not describe, or has no such values until one is measured, is a question of interpretation. In pilot-wave theory every particle always has a position; in the Copenhagen interpretation neither quantity has a value until it is measured. Both predict the same spreads, and the same uncertainty relation.': [
    'Apakah sebuah partikel memiliki posisi dan momentum yang tidak dijelaskan oleh keadaan, atau tidak memiliki nilai semacam itu sampai salah satunya diukur, adalah soal interpretasi. Dalam teori gelombang pilot setiap partikel selalu memiliki posisi; dalam interpretasi Kopenhagen tidak satu pun besaran itu memiliki nilai sampai diukur. Keduanya meramalkan sebaran yang sama, dan hubungan ketidakpastian yang sama.',
    '粒子が状態には記述されない位置と運動量を持っているのか、それとも測定されるまでそのような値を持たないのかは、解釈の問題です。パイロット波理論ではどの粒子も常に位置を持ち、コペンハーゲン解釈ではどちらの量も測定されるまで値を持ちません。どちらも同じ広がりと同じ不確定性関係を予測します。',
  ],
}

const localizer = createLocalizer(copy)
export const MEASUREMENT_UNCERTAINTY_STRINGS = localizer.strings
export const localizeMeasurementUncertaintyText = localizer.localize
