import { createLocalizer, type CopyDictionary } from '@/experiments/copy'

/** Indonesian and Japanese text for the tunnelling page, keyed by the English (copy.test.ts). */
const copy: CopyDictionary = {
  'Probability density at t = {time} fs, with a barrier {height} eV high and {width} nm wide and a packet of energy {energy} eV: {before} before the barrier, {beyond} beyond it': [
    'Rapat probabilitas pada t = {time} fs, dengan penghalang setinggi {height} eV dan selebar {width} nm serta paket berenergi {energy} eV: {before} sebelum penghalang, {beyond} di seberangnya',
    't = {time} fs での確率密度。障壁は高さ {height} eV、幅 {width} nm、パケットのエネルギーは {energy} eV。障壁の手前に {before}、向こう側に {beyond}',
  ],
  'Send an electron’s wave packet at a barrier and see how much of it is found beyond. Predict what happens when the electron has less energy than the barrier, and when it has more, then run the solver and compare it with the exact result.': [
    'Tembakkan paket gelombang elektron ke sebuah penghalang dan lihat berapa banyak yang ditemukan di seberangnya. Ramalkan apa yang terjadi jika energi elektron lebih kecil daripada penghalang, dan jika lebih besar, lalu jalankan pemecah numerik dan bandingkan dengan hasil eksaknya.',
    '電子の波束を障壁に向けて送り、向こう側でどれだけ見つかるかを見ましょう。電子のエネルギーが障壁より低いとき、高いときに何が起こるかを予想し、数値計算を実行して厳密な結果と比べます。',
  ],
  'A classical particle with less energy than a barrier always bounces back. The question is whether a quantum one must.': [
    'Partikel klasik yang energinya lebih kecil daripada penghalang selalu terpantul kembali. Pertanyaannya: apakah partikel kuantum juga harus begitu?',
    '障壁よりエネルギーの低い古典的な粒子は必ず跳ね返されます。問題は、量子的な粒子もそうでなければならないかです。',
  ],
  'A ball rolled at a hill too high for it rolls back. Is there any reason an electron should not?': [
    'Bola yang digulirkan ke bukit yang terlalu tinggi baginya akan menggelinding kembali. Adakah alasan elektron tidak begitu?',
    '高すぎる坂に向けて転がしたボールは戻ってきます。電子がそうならない理由はあるでしょうか。',
  ],
  'Lock in a prediction, set the electron’s energy and the barrier’s height and width, and release the packet.': [
    'Kunci prediksi, atur energi elektron serta tinggi dan lebar penghalang, lalu lepaskan paketnya.',
    '予想を確定してから、電子のエネルギーと障壁の高さ・幅を決め、パケットを放ちましょう。',
  ],
  'Why does a small change in the barrier’s width change the transmission so much?': [
    'Mengapa perubahan kecil pada lebar penghalang mengubah transmisi sebesar itu?',
    '障壁の幅を少し変えるだけで、透過がこれほど大きく変わるのはなぜでしょうか。',
  ],
  'Commit to an answer first. The solver is deterministic, so each explanation unlocks as soon as a complete run tests it.': [
    'Tentukan jawaban terlebih dahulu. Pemecah numeriknya deterministik, jadi setiap penjelasan terbuka begitu satu kali jalan yang lengkap mengujinya.',
    'まず答えを決めましょう。数値計算は決定論的なので、各説明はそれを確かめる計算を最後まで実行した時点で表示されます。',
  ],
  'The wave packet and the barrier': ['Paket gelombang dan penghalang', '波束と障壁'],
  'Position (nm); the scale on the right is energy in eV': ['Posisi (nm); skala di kanan adalah energi dalam eV', '位置 (nm)。右の目盛りはエネルギー (eV)'],
  'Probability density |Ψ|²': ['Rapat probabilitas |Ψ|²', '確率密度 |Ψ|²'],
  'Barrier: its height is the energy V₀': ['Penghalang: tingginya adalah energi V₀', '障壁：高さはエネルギー V₀'],
  'Energy E of the electron': ['Energi E elektron', '電子のエネルギー E'],
  'The run stopped early: part of the packet reached the edge of the region computed, where the grid’s walls would reflect it.': [
    'Perhitungan berhenti lebih awal: sebagian paket mencapai tepi daerah yang dihitung, tempat dinding kisi akan memantulkannya.',
    '計算は途中で止まりました。パケットの一部が計算範囲の端に達し、そこでは格子の壁が反射してしまうためです。',
  ],
  'The packet has left the barrier: the run is complete.': ['Paket telah meninggalkan penghalang: perhitungan selesai.', 'パケットは障壁を離れました。計算は完了です。'],
  'Time t': ['Waktu t', '時間 t'],
  'Probability before the barrier': ['Probabilitas sebelum penghalang', '障壁の手前にある確率'],
  'Probability beyond the barrier': ['Probabilitas di seberang penghalang', '障壁の向こう側にある確率'],
  'Energy compared with the barrier': ['Energi dibandingkan dengan penghalang', '障壁と比べたエネルギー'],
  'Below: classically forbidden': ['Di bawah: terlarang secara klasik', '低い：古典的には通れない'],
  'Above: classically allowed': ['Di atas: diizinkan secara klasik', '高い：古典的には通れる'],
  'Exact T for a wave of energy E': ['T eksak untuk gelombang berenergi E', 'エネルギー E の波に対する厳密な T'],
  'Exact T averaged over the packet’s energies': ['T eksak dirata-ratakan atas energi-energi paket', 'パケットのエネルギーで平均した厳密な T'],
  'Total probability on the grid': ['Probabilitas total pada kisi', '格子上の全確率'],
  'Kinetic energy E': ['Energi kinetik E', '運動エネルギー E'],
  'Barrier height V₀': ['Tinggi penghalang V₀', '障壁の高さ V₀'],
  'Barrier width a': ['Lebar penghalang a', '障壁の幅 a'],
  'Release the packet': ['Lepaskan paket', 'パケットを放つ'],
  'Pause': ['Jeda', '一時停止'],
  'Resume': ['Lanjutkan', '再開'],
  'Back to the start': ['Kembali ke awal', '最初に戻る'],
  'A run ends when the packet has left the barrier. Changing a slider starts a new packet.': [
    'Perhitungan berakhir ketika paket telah meninggalkan penghalang. Mengubah penggeser memulai paket baru.',
    '計算はパケットが障壁を離れた時点で終わります。スライダーを変えると新しいパケットになります。',
  ],
  'Inside the barrier': ['Di dalam penghalang', '障壁の中'],
  'Below the barrier’s height the wave function does not oscillate inside it but decays, so the probability of getting through falls roughly exponentially with the width:': [
    'Di bawah tinggi penghalang, fungsi gelombang tidak berosilasi di dalamnya melainkan meluruh, sehingga probabilitas untuk menembusnya turun kira-kira secara eksponensial terhadap lebarnya:',
    '障壁の高さより低いエネルギーでは、波動関数は障壁の中で振動せずに減衰するので、通り抜ける確率は幅に対しておおよそ指数関数的に下がります。',
  ],
  'Here κ = {kappa} per nanometre, so each extra 0.1 nm of barrier divides the transmission by about {factor}.': [
    'Di sini κ = {kappa} per nanometer, sehingga setiap tambahan 0,1 nm pada penghalang membagi transmisi dengan kira-kira {factor}.',
    'ここでは κ = 1 ナノメートルあたり {kappa} なので、障壁が 0.1 nm 厚くなるごとに透過は約 {factor} 分の 1 になります。',
  ],
  'The exact transmission': ['Transmisi eksak', '厳密な透過'],
  'Matching the wave function and its slope at both edges of the barrier gives the transmission of a wave of one energy exactly:': [
    'Menyamakan fungsi gelombang dan kemiringannya di kedua tepi penghalang memberikan transmisi gelombang berenergi tunggal secara eksak:',
    '障壁の両端で波動関数とその傾きをつなぐと、1 つのエネルギーの波の透過が厳密に求まります。',
  ],
  'Above the barrier, sin(qa) vanishes when qa is a whole multiple of π: the waves reflected at the two edges cancel, and everything passes.': [
    'Di atas penghalang, sin(qa) bernilai nol ketika qa adalah kelipatan bulat π: gelombang yang dipantulkan di kedua tepi saling meniadakan, dan semuanya lolos.',
    '障壁より高いエネルギーでは、qa が π の整数倍のとき sin(qa) は 0 になります。両端で反射した波が打ち消し合い、すべてが通り抜けます。',
  ],
  'A packet, not a single wave': ['Sebuah paket, bukan satu gelombang', '1 つの波ではなく波束'],
  'The packet is a superposition of waves with a spread of wave numbers, so the probability that it gets through is the exact T averaged over them, T̄. This average is what the solver is compared with:': [
    'Paket adalah superposisi gelombang dengan sebaran bilangan gelombang, sehingga probabilitas paket menembus adalah T eksak yang dirata-ratakan atas gelombang-gelombang itu, T̄. Rata-rata inilah yang dibandingkan dengan pemecah numerik:',
    '波束は波数に広がりをもつ波の重ね合わせなので、通り抜ける確率はそれらで平均した厳密な T、すなわち T̄ になります。数値計算と比べるのはこの平均です。',
  ],
  'The solver uses Crank–Nicolson steps of {dt} fs on a grid with {dx} nm between points, which keeps it within 2 % of the average at every setting on the sliders. The difference is largest when the energy is close to the barrier’s height and the barrier is wide: there the transmission changes fastest with energy, and on a grid each wave carries slightly less energy than it would in continuous space.': [
    'Pemecah numerik memakai langkah Crank–Nicolson sebesar {dt} fs pada kisi dengan jarak antartitik {dx} nm, yang menjaganya dalam 2 % dari rata-rata itu pada setiap pengaturan penggeser. Selisihnya paling besar ketika energi mendekati tinggi penghalang dan penghalangnya lebar: di sana transmisi berubah paling cepat terhadap energi, dan pada kisi setiap gelombang membawa energi sedikit lebih kecil daripada di ruang kontinu.',
    '数値計算は {dt} fs のクランク・ニコルソン法のステップと、点の間隔 {dx} nm の格子を使い、スライダーのどの設定でも平均と 2 % 以内で一致します。差が最も大きいのは、エネルギーが障壁の高さに近く、障壁が広いときです。そこでは透過がエネルギーとともに最も速く変わり、格子上の波は連続な空間よりわずかに小さいエネルギーしか持たないためです。',
  ],
  'One electron in one dimension, with no spin and no relativity, meeting a barrier with perfectly sharp edges. The packet starts 2 nm wide and 15 nm before the barrier. The curves are a numerical solution on a grid from −60 nm to 60 nm with hard walls at its ends; a run stops if the packet comes within 2 nm of them. The exact transmission is shown beside the solver’s so the two can be compared.': [
    'Satu elektron dalam satu dimensi, tanpa spin dan tanpa relativitas, menghadapi penghalang bertepi tajam sempurna. Paket mulai dengan lebar 2 nm, 15 nm sebelum penghalang. Kurva-kurvanya adalah penyelesaian numerik pada kisi dari −60 nm sampai 60 nm dengan dinding keras di kedua ujungnya; perhitungan berhenti jika paket mendekat hingga 2 nm dari dinding itu. Transmisi eksak ditampilkan di samping hasil pemecah numerik agar keduanya dapat dibandingkan.',
    'スピンも相対論もない 1 次元の電子 1 個が、端が完全に鋭い障壁に出会います。パケットは幅 2 nm で、障壁の 15 nm 手前から出発します。曲線は −60 nm から 60 nm までの両端に硬い壁がある格子上の数値解で、パケットが壁から 2 nm 以内に近づくと計算は止まります。比べられるように、厳密な透過を数値計算の値と並べて示しています。',
  ],
  'Next, hold the particle with a spring-like force instead of walls, and see which energies it can have.': [
    'Berikutnya, tahan partikel dengan gaya seperti pegas alih-alih dinding, dan lihat energi mana yang dapat dimilikinya.',
    '次は、壁の代わりにばねのような力で粒子を引き留め、どんなエネルギーをとりうるかを調べましょう。',
  ],
  'All modules': ['Semua modul', 'すべてのモジュール'],
  // Hints
  'Set the energy below the barrier’s height to test this prediction.': ['Atur energi di bawah tinggi penghalang untuk menguji prediksi ini.', 'この予想を確かめるには、エネルギーを障壁の高さより低くしましょう。'],
  'Too little got through to see: try a thinner or lower barrier.': ['Terlalu sedikit yang menembus untuk terlihat: coba penghalang yang lebih tipis atau lebih rendah.', '通り抜けた量が少なすぎて見えません。もっと薄いか低い障壁を試しましょう。'],
  'Now run 1 eV against a 2 eV barrier 0.3 nm wide.': ['Sekarang jalankan 1 eV terhadap penghalang 2 eV selebar 0,3 nm.', '次は 1 eV で、高さ 2 eV、幅 0.3 nm の障壁を試しましょう。'],
  'Now run 1 eV against a 2 eV barrier 0.6 nm wide.': ['Sekarang jalankan 1 eV terhadap penghalang 2 eV selebar 0,6 nm.', '次は 1 eV で、高さ 2 eV、幅 0.6 nm の障壁を試しましょう。'],
  'Now run 1 eV against a 4 eV barrier 0.3 nm wide.': ['Sekarang jalankan 1 eV terhadap penghalang 4 eV selebar 0,3 nm.', '次は 1 eV で、高さ 4 eV、幅 0.3 nm の障壁を試しましょう。'],
  'Set 3 eV against a 2 eV barrier 0.3 nm wide to test this prediction.': ['Atur 3 eV terhadap penghalang 2 eV selebar 0,3 nm untuk menguji prediksi ini.', 'この予想を確かめるには、3 eV で高さ 2 eV、幅 0.3 nm の障壁にしましょう。'],
  'Now run 3 eV against a 2 eV barrier 0.3 nm wide.': ['Sekarang jalankan 3 eV terhadap penghalang 2 eV selebar 0,3 nm.', '次は 3 eV で、高さ 2 eV、幅 0.3 nm の障壁を試しましょう。'],
  'Now run 3 eV against a 2 eV barrier 0.6 nm wide.': ['Sekarang jalankan 3 eV terhadap penghalang 2 eV selebar 0,6 nm.', '次は 3 eV で、高さ 2 eV、幅 0.6 nm の障壁を試しましょう。'],
  // Meaning
  'In this simulation, a packet with less energy than the barrier is partly found beyond it, the part that gets through falls steeply as the barrier widens, and a packet with more energy than the barrier is partly reflected.': [
    'Dalam simulasi ini, paket yang energinya lebih kecil daripada penghalang sebagian ditemukan di seberangnya, bagian yang menembus turun tajam ketika penghalang melebar, dan paket yang energinya lebih besar daripada penghalang sebagian dipantulkan.',
    'このシミュレーションでは、障壁よりエネルギーの低いパケットも一部が向こう側で見つかり、通り抜ける部分は障壁が厚くなると急激に減り、障壁よりエネルギーの高いパケットも一部は反射されます。',
  ],
  'Tunnelling is seen in real experiments and devices: the current between the tip of a scanning tunnelling microscope and a surface changes steeply with the gap between them, and alpha decay of nuclei is explained as tunnelling.': [
    'Penerowongan teramati dalam eksperimen dan perangkat nyata: arus antara ujung mikroskop penerowongan payar dan permukaan berubah tajam terhadap celah di antara keduanya, dan peluruhan alfa inti atom dijelaskan sebagai penerowongan.',
    'トンネル効果は実際の実験や装置で見られます。走査型トンネル顕微鏡の探針と表面の間の電流はそのすき間によって急激に変わり、原子核のアルファ崩壊はトンネル効果として説明されます。',
  ],
  'The model predicts T = [1 + V₀² sinh²(κa)/(4E(V₀ − E))]⁻¹ below the barrier, falling roughly as e^(−2κa); averaged over the packet’s energies, the solver reproduces it to within 2 % at every setting on the sliders.': [
    'Model meramalkan T = [1 + V₀² sinh²(κa)/(4E(V₀ − E))]⁻¹ di bawah penghalang, yang turun kira-kira sebagai e^(−2κa); setelah dirata-ratakan atas energi-energi paket, pemecah numerik mereproduksinya dalam 2 % pada setiap pengaturan penggeser.',
    'モデルは障壁より低いエネルギーで T = [1 + V₀² sinh²(κa)/(4E(V₀ − E))]⁻¹ を予測し、これはおおよそ e^(−2κa) のように下がります。パケットのエネルギーで平均すると、スライダーのどの設定でも数値計算はこれを 2 % 以内で再現します。',
  ],
  'The wave function evolves by the time-dependent Schrödinger equation with the barrier as a potential, iħ ∂Ψ/∂t = −(ħ²/2m) ∂²Ψ/∂x² + V(x)Ψ.': [
    'Fungsi gelombang berkembang menurut persamaan Schrödinger bergantung waktu dengan penghalang sebagai potensial, iħ ∂Ψ/∂t = −(ħ²/2m) ∂²Ψ/∂x² + V(x)Ψ.',
    '波動関数は、障壁をポテンシャルとする時間依存シュレーディンガー方程式 iħ ∂Ψ/∂t = −(ħ²/2m) ∂²Ψ/∂x² + V(x)Ψ に従って時間発展します。',
  ],
  'The probability of finding the electron beyond the barrier is the integral of |Ψ|² there: the Born rule.': [
    'Probabilitas menemukan elektron di seberang penghalang adalah integral |Ψ|² di sana: aturan Born.',
    '障壁の向こう側で電子が見つかる確率は、そこでの |Ψ|² の積分です（ボルンの規則）。',
  ],
  'Whether the electron passes through the barrier as an object, or only the probability of detecting it beyond is meaningful, is a question of interpretation. Even how long tunnelling takes has several competing definitions.': [
    'Apakah elektron melewati penghalang sebagai sebuah benda, atau hanya probabilitas mendeteksinya di seberang yang bermakna, adalah soal interpretasi. Bahkan berapa lama penerowongan berlangsung memiliki beberapa definisi yang bersaing.',
    '電子が物体として障壁を通り抜けるのか、意味があるのは向こう側で検出される確率だけなのかは、解釈の問題です。トンネル効果にかかる時間でさえ、競合するいくつかの定義があります。',
  ],
}

const localizer = createLocalizer(copy)
export const TUNNELLING_STRINGS = localizer.strings
export const localizeTunnellingText = localizer.localize
