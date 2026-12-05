import { createLocalizer, type CopyDictionary } from '@/experiments/copy'

/** Indonesian and Japanese text for the wave-packet page, keyed by the English (copy.test.ts). */
const copy: CopyDictionary = {
  'Probability density of the packet from {from} nm to {to} nm at t = {time} fs; its width is {width} nm': [
    'Rapat probabilitas paket dari {from} nm sampai {to} nm pada t = {time} fs; lebarnya {width} nm',
    '{from} nm から {to} nm までのパケットの確率密度（t = {time} fs）。幅は {width} nm',
  ],
  'Width of the packet from 0 to {time} fs: from {start} nm to {now} nm': [
    'Lebar paket dari 0 sampai {time} fs: dari {start} nm menjadi {now} nm',
    '0 から {time} fs までのパケットの幅：{start} nm から {now} nm へ',
  ],
  'Release a free electron whose position is known to within a nanometre, and follow its wave function. Predict what happens to the packet as it moves, then run the solver and compare it with the exact solution.': [
    'Lepaskan elektron bebas yang posisinya diketahui sampai ketelitian satu nanometer, lalu ikuti fungsi gelombangnya. Ramalkan apa yang terjadi pada paket ketika bergerak, lalu jalankan pemecah numerik dan bandingkan dengan solusi eksak.',
    '位置が 1 ナノメートル以内でわかっている自由電子を放ち、その波動関数を追いましょう。パケットが動くとどうなるかを予想し、数値計算を実行して厳密解と比べます。',
  ],
  'The wave function tells where the electron is likely to be found; how that region changes in time is the question.': [
    'Fungsi gelombang menunjukkan di mana elektron kemungkinan ditemukan; pertanyaannya adalah bagaimana daerah itu berubah terhadap waktu.',
    '波動関数は電子が見つかりそうな場所を示します。その範囲が時間とともにどう変わるかが問題です。',
  ],
  'A ball thrown in empty space keeps its size. Is there any reason an electron’s wave packet should not?': [
    'Bola yang dilempar di ruang hampa tetap berukuran sama. Adakah alasan paket gelombang elektron tidak demikian?',
    '何もない空間に投げたボールは大きさを保ちます。電子の波束がそうならない理由はあるでしょうか。',
  ],
  'Lock in a prediction, choose the energy and the starting width, and release the packet.': ['Kunci prediksi, pilih energi dan lebar awal, lalu lepaskan paketnya.', '予想を確定し、エネルギーと最初の幅を選んで、パケットを放ちましょう。'],
  'Why does squeezing the packet at the start make it spread faster?': ['Mengapa memampatkan paket di awal membuatnya menyebar lebih cepat?', '最初にパケットを狭くすると、速く広がるのはなぜでしょうか。'],
  'Commit to an answer first. The solver is deterministic, so each explanation unlocks as soon as a complete run tests it.': [
    'Tentukan jawaban terlebih dahulu. Pemecah numeriknya deterministik, jadi setiap penjelasan terbuka begitu satu kali jalan yang lengkap mengujinya.',
    'まず答えを決めましょう。数値計算は決定論的なので、各説明はそれを確かめる計算を最後まで実行した時点で表示されます。',
  ],
  'The wave packet': ['Paket gelombang', '波束'],
  'Position (nm)': ['Posisi (nm)', '位置 (nm)'],
  'Probability density |Ψ|²': ['Rapat probabilitas |Ψ|²', '確率密度 |Ψ|²'],
  'Real part of Ψ': ['Bagian riil Ψ', 'Ψ の実部'],
  'Density at the start': ['Rapat di awal', '最初の密度'],
  'The run stopped early: part of the packet reached the edge of the region computed, where the grid’s walls would reflect it.': [
    'Perhitungan berhenti lebih awal: sebagian paket mencapai tepi daerah yang dihitung, tempat dinding kisi akan memantulkannya.',
    '計算は途中で止まりました。パケットの一部が計算範囲の端に達し、そこでは格子の壁が反射してしまうためです。',
  ],
  'Width of the packet over time': ['Lebar paket terhadap waktu', 'パケットの幅の時間変化'],
  'Time (fs)': ['Waktu (fs)', '時間 (fs)'],
  'Width from the solver (nm)': ['Lebar dari pemecah numerik (nm)', '数値計算による幅 (nm)'],
  'Exact width (nm)': ['Lebar eksak (nm)', '厳密な幅 (nm)'],
  'Time t': ['Waktu t', '時間 t'],
  'Width σ now': ['Lebar σ saat ini', '現在の幅 σ'],
  'Width now ÷ starting width': ['Lebar saat ini ÷ lebar awal', '現在の幅 ÷ 最初の幅'],
  'Centre ⟨x⟩': ['Pusat ⟨x⟩', '中心 ⟨x⟩'],
  'Speed of the centre': ['Kelajuan pusat', '中心の速さ'],
  'Exact width σ(t)': ['Lebar eksak σ(t)', '厳密な幅 σ(t)'],
  'Classical speed p₀/m': ['Kelajuan klasik p₀/m', '古典的な速さ p₀/m'],
  'Total probability on the grid': ['Probabilitas total pada kisi', '格子上の全確率'],
  'Probability near the grid’s edges': ['Probabilitas di dekat tepi kisi', '格子の端近くの確率'],
  'Kinetic energy': ['Energi kinetik', '運動エネルギー'],
  'Starting width σ₀': ['Lebar awal σ₀', '最初の幅 σ₀'],
  'Release the packet': ['Lepaskan paket', 'パケットを放つ'],
  'Pause': ['Jeda', '一時停止'],
  'Resume': ['Lanjutkan', '再開'],
  'Back to the start': ['Kembali ke awal', '最初に戻る'],
  'Each run lasts 15 fs. Changing a slider starts a new packet.': ['Setiap perhitungan berlangsung 15 fs. Mengubah penggeser memulai paket baru.', '1 回の計算は 15 fs です。スライダーを変えると新しいパケットになります。'],
  'How fast a packet spreads': ['Seberapa cepat paket menyebar', 'パケットが広がる速さ'],
  'A free Gaussian packet keeps its shape but grows. The narrower it starts, the larger the second term, and the faster it grows:': [
    'Paket Gauss bebas mempertahankan bentuknya tetapi membesar. Makin sempit di awal, makin besar suku keduanya, dan makin cepat ia membesar:',
    '自由なガウス型パケットは形を保ったまま大きくなります。最初が狭いほど第 2 項が大きく、速く大きくなります：',
  ],
  'The packet and its speeds': ['Paket dan kelajuannya', 'パケットとその速さ'],
  'The packet is a Gaussian envelope times a wave of wave number k₀. Its centre moves at the group velocity, twice the phase velocity of its crests:': [
    'Paket adalah selubung Gauss dikalikan gelombang dengan bilangan gelombang k₀. Pusatnya bergerak dengan kecepatan grup, dua kali kecepatan fase puncak-puncaknya:',
    'パケットは、ガウス型の包絡線に波数 k₀ の波を掛けたものです。中心は群速度で動き、それは山の位相速度の 2 倍です：',
  ],
  'Its spread of momentum is fixed at the start, and it sets the spreading: the narrower the packet, the wider its momentum spread.': [
    'Sebaran momentumnya ditetapkan sejak awal, dan itulah yang menentukan penyebarannya: makin sempit paket, makin lebar sebaran momentumnya.',
    '運動量のばらつきは最初に決まり、それが広がり方を決めます。パケットが狭いほど、運動量のばらつきは大きくなります。',
  ],
  'The solver': ['Pemecah numerik', '数値計算法'],
  'The page solves the time-dependent Schrödinger equation with the Crank–Nicolson scheme, which is unitary (it conserves probability) and accurate to second order in the grid spacing and the time step:': [
    'Halaman ini menyelesaikan persamaan Schrödinger bergantung waktu dengan skema Crank–Nicolson, yang uniter (mempertahankan probabilitas) dan akurat sampai orde kedua dalam jarak kisi dan langkah waktu:',
    'このページは、時間に依存するシュレーディンガー方程式をクランク・ニコルソン法で解きます。この方法はユニタリーで（確率を保存し）、格子間隔と時間刻みについて 2 次の精度をもちます：',
  ],
  'At the highest energy on the slider, k₀ is about 11.5 per nanometre: the grid then has over 30 points per wavelength, enough to keep the solver’s width and speed within 1 % of the exact ones.': [
    'Pada energi tertinggi di penggeser, k₀ sekitar 11,5 per nanometer: kisi kemudian memiliki lebih dari 30 titik per panjang gelombang, cukup untuk menjaga lebar dan kelajuan dari pemecah numerik dalam 1 % dari nilai eksaknya.',
    'スライダーの最高エネルギーでは k₀ は 1 ナノメートルあたり約 11.5 です。このとき格子は 1 波長あたり 30 点を超え、数値計算の幅と速さを厳密な値の 1 % 以内に保つのに十分です。',
  ],
  'One free electron in one dimension, with no forces, no spin and no relativity. The curves are a numerical solution on a grid from −10 nm to 40 nm with hard walls at its ends; a run stops if the packet comes within 2 nm of them. The exact width is shown beside the solver’s so the two can be compared.': [
    'Satu elektron bebas dalam satu dimensi, tanpa gaya, tanpa spin, dan tanpa relativitas. Kurvanya adalah solusi numerik pada kisi dari −10 nm sampai 40 nm dengan dinding keras di ujung-ujungnya; perhitungan berhenti jika paket mendekati dinding itu dalam jarak 2 nm. Lebar eksak ditampilkan di samping lebar dari pemecah numerik agar keduanya dapat dibandingkan.',
    '1 次元の自由電子 1 個で、力もスピンも相対論もありません。曲線は、両端に硬い壁がある −10 nm から 40 nm の格子上の数値解です。パケットが壁から 2 nm 以内に近づくと計算は止まります。厳密な幅を数値計算の幅と並べて示しているので、両者を比べられます。',
  ],
  'Next, hold the electron between two walls, and see which energies it can have.': ['Selanjutnya, kurung elektron di antara dua dinding, dan lihat energi apa saja yang dapat dimilikinya.', '次は、電子を 2 枚の壁の間に閉じ込め、どんなエネルギーをもてるかを見ましょう。'],
  'All modules': ['Semua modul', 'すべてのモジュール'],
  // Hints
  'Start with a narrower packet, 1.0 nm wide or less, so the change is easy to see.': ['Mulailah dengan paket yang lebih sempit, selebar 1,0 nm atau kurang, agar perubahannya mudah terlihat.', '変化が見やすいように、幅 1.0 nm 以下の狭いパケットから始めましょう。'],
  'Now release a packet 0.5 nm wide.': ['Sekarang lepaskan paket selebar 0,5 nm.', '次は幅 0.5 nm のパケットを放ちましょう。'],
  'Now release a packet 1.5 nm wide.': ['Sekarang lepaskan paket selebar 1,5 nm.', '次は幅 1.5 nm のパケットを放ちましょう。'],
  'Set the energy to 2 eV to test this prediction.': ['Atur energi ke 2 eV untuk menguji prediksi ini.', 'この予想を確かめるには、エネルギーを 2 eV にしましょう。'],
  // Meaning
  'In this simulation, a free packet’s centre moves steadily while its width grows, and a narrower packet grows faster.': [
    'Dalam simulasi ini, pusat paket bebas bergerak dengan tetap sementara lebarnya bertambah, dan paket yang lebih sempit membesar lebih cepat.',
    'このシミュレーションでは、自由なパケットの中心は一定の速さで動き、幅は大きくなっていきます。狭いパケットほど速く大きくなります。',
  ],
  'Real experiments never record a wave function directly: they record detections, one particle at a time, and the spread of many detections is what |Ψ|² describes.': [
    'Eksperimen nyata tidak pernah merekam fungsi gelombang secara langsung: yang direkam adalah deteksi, satu partikel demi satu partikel, dan sebaran banyak deteksi itulah yang dijelaskan oleh |Ψ|².',
    '実際の実験が波動関数を直接記録することはありません。記録するのは粒子 1 個ずつの検出で、多くの検出のばらつきこそが |Ψ|² が表すものです。',
  ],
  'The model predicts a width σ(t) = σ₀√(1 + (ħt/2mσ₀²)²) and a centre moving at p₀/m; the solver reproduces both to better than 1 % at the settings on this page.': [
    'Model meramalkan lebar σ(t) = σ₀√(1 + (ħt/2mσ₀²)²) dan pusat yang bergerak dengan p₀/m; pemecah numerik mereproduksi keduanya dengan selisih kurang dari 1 % pada pengaturan di halaman ini.',
    'モデルは幅 σ(t) = σ₀√(1 + (ħt/2mσ₀²)²) と、p₀/m で動く中心を予測します。このページの設定では、数値計算は両方を 1 % より良い精度で再現します。',
  ],
  'The wave function evolves by the time-dependent Schrödinger equation, iħ ∂Ψ/∂t = −(ħ²/2m) ∂²Ψ/∂x², for a free particle.': [
    'Fungsi gelombang berkembang menurut persamaan Schrödinger bergantung waktu, iħ ∂Ψ/∂t = −(ħ²/2m) ∂²Ψ/∂x², untuk partikel bebas.',
    '自由粒子の波動関数は、時間に依存するシュレーディンガー方程式 iħ ∂Ψ/∂t = −(ħ²/2m) ∂²Ψ/∂x² に従って変化します。',
  ],
  'The probability of finding the particle near x is |Ψ(x, t)|² dx: the Born rule.': ['Probabilitas menemukan partikel di dekat x adalah |Ψ(x, t)|² dx: aturan Born.', 'x の近くで粒子が見つかる確率は |Ψ(x, t)|² dx です。これがボルンの規則です。'],
  'Whether the spreading packet describes the electron itself, our knowledge of it, or an ensemble of identically prepared electrons is a question of interpretation. Each view predicts the same detections.': [
    'Apakah paket yang menyebar itu menggambarkan elektronnya sendiri, pengetahuan kita tentangnya, atau sekumpulan elektron yang disiapkan secara identik adalah soal interpretasi. Setiap pandangan meramalkan deteksi yang sama.',
    '広がるパケットが表すのが電子そのものか、電子についての私たちの知識か、同じように用意された電子の集団かは、解釈の問題です。どの見方でも予測される検出は同じです。',
  ],
}

const localizer = createLocalizer(copy)
export const WAVE_PACKET_STRINGS = localizer.strings
export const localizeWavePacketText = localizer.localize
