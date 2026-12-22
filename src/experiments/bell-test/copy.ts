import { createLocalizer, type CopyDictionary } from '@/experiments/copy'

/** Indonesian and Japanese text for the Bell test page, keyed by the English (copy.test.ts). */
const copy: CopyDictionary = {
  'Entangled pairs': ['Pasangan terbelit', 'もつれた対'],
  'Hidden direction': ['Arah tersembunyi', '隠れた方向'],
  'Answer cards': ['Kartu jawaban', '回答カード'],
  'A source in the middle sends one particle of each pair to Alice, whose analyser is set to {a}° or {a2}°, and the other to Bob, whose analyser is set to {b}° or {b2}°. Source: {source}.': [
    'Sebuah sumber di tengah mengirim satu partikel dari setiap pasangan ke Alice, yang penganalisisnya diatur ke {a}° atau {a2}°, dan partikel lainnya ke Bob, yang penganalisisnya diatur ke {b}° atau {b2}°. Sumber: {source}.',
    '中央の源が各対の粒子の 1 個を、検出器を {a}° か {a2}° に設定したアリスへ、もう 1 個を、検出器を {b}° か {b2}° に設定したボブへ送ります。源：{source}。',
  ],
  'Correlation against the angle between the analysers, with the quantum curve −cos(a − b) and the hidden-direction straight line; {count} of the four combinations have measured points': [
    'Korelasi terhadap sudut antara kedua penganalisis, dengan kurva kuantum −cos(a − b) dan garis lurus model arah tersembunyi; {count} dari empat kombinasi memiliki titik terukur',
    '2 つの検出器の間の角度に対する相関。量子力学の曲線 −cos(a − b) と隠れた方向のモデルの直線つき。4 通りの組み合わせのうち {count} 通りに測定点があります',
  ],
  'up': ['atas', '上'],
  'down': ['bawah', '下'],
  'The measured S, {value} ± {sd}, on a line from 0 to 3, beside the local limit 2 and the quantum limit 2√2': [
    'S terukur, {value} ± {sd}, pada garis dari 0 sampai 3, di samping batas lokal 2 dan batas kuantum 2√2',
    '測定された S = {value} ± {sd} を、局所的な限界 2 と量子力学の限界 2√2 とともに 0 から 3 の線上に示したもの',
  ],
  'Alice’s first angle, a': ['Sudut pertama Alice, a', 'アリスの 1 つ目の角度 a'],
  'Alice’s second angle, a′': ['Sudut kedua Alice, a′', 'アリスの 2 つ目の角度 a′'],
  'Bob’s first angle, b': ['Sudut pertama Bob, b', 'ボブの 1 つ目の角度 b'],
  'Bob’s second angle, b′': ['Sudut kedua Bob, b′', 'ボブの 2 つ目の角度 b′'],
  'Alice’s answer at {setting}': ['Jawaban Alice pada {setting}', '{setting} でのアリスの答え'],
  'Bob’s answer at {setting}': ['Jawaban Bob pada {setting}', '{setting} でのボブの答え'],
  'Send pairs of particles to Alice and Bob, who each measure theirs at one of two angles chosen at random. Predict how strongly their results agree, then compare entangled pairs with models in which each particle carries its answers.': [
    'Kirim pasangan partikel ke Alice dan Bob, yang masing-masing mengukur partikelnya pada salah satu dari dua sudut yang dipilih secara acak. Ramalkan seberapa kuat hasil mereka sepakat, lalu bandingkan pasangan terbelit dengan model yang setiap partikelnya membawa jawabannya sendiri.',
    '粒子の対をアリスとボブに送ります。2 人はそれぞれ、ランダムに選んだ 2 つの角度のどちらかで自分の粒子を測ります。2 人の結果がどれだけ強く一致するかを予想し、もつれた対と、各粒子が答えを持ち運ぶモデルとを比べましょう。',
  ],
  'Entangled pairs agree in a way that no local model can match, yet neither side can use them to send a message.': [
    'Pasangan terbelit sepakat dengan cara yang tidak dapat ditandingi oleh model lokal apa pun, tetapi tidak ada sisi yang dapat memakainya untuk mengirim pesan.',
    'もつれた対は、どんな局所的なモデルにもまねできない一致を示します。それでも、どちらの側もそれを使ってメッセージを送ることはできません。',
  ],
  'If two gloves are packed in separate boxes, finding the left one tells you the other is right. Is entanglement just that?': [
    'Jika dua sarung tangan dikemas dalam kotak terpisah, menemukan yang kiri memberi tahu Anda bahwa yang lain adalah yang kanan. Apakah keterbelitan hanya seperti itu?',
    '2 つの手袋を別々の箱に詰めたら、左手用を見つければもう一方は右手用だとわかります。もつれとは、それだけのことでしょうか？',
  ],
  'Lock in a prediction, choose a source and the four angles, and send pairs in batches. Watch each correlation and the score S as the pairs add up.': [
    'Kunci sebuah prediksi, pilih sumber dan keempat sudut, lalu kirim pasangan secara bertahap. Amati setiap korelasi dan skor S seiring bertambahnya pasangan.',
    '予想を確定し、源と 4 つの角度を選んで、対をまとめて送りましょう。対が増えるにつれて、各相関とスコア S がどうなるかを見ます。',
  ],
  'What would a source have to do to score above 2, and what would that mean for the particles?': [
    'Apa yang harus dilakukan sebuah sumber agar skornya di atas 2, dan apa artinya bagi partikel-partikel itu?',
    '源がスコア 2 を超えるには何をしなければならないでしょうか。そしてそれは粒子にとって何を意味するでしょうか？',
  ],
  'Commit to an answer first. Each result is random, so each explanation unlocks only when enough pairs have been measured to tell the options apart.': [
    'Tetapkan jawaban terlebih dahulu. Setiap hasil bersifat acak, sehingga setiap penjelasan baru terbuka ketika cukup banyak pasangan telah diukur untuk membedakan pilihan-pilihannya.',
    'まず答えを決めましょう。結果はどれもランダムなので、選択肢を見分けられるだけの対を測ったときに初めて、それぞれの説明が開きます。',
  ],
  'The apparatus': ['Susunan alat', '装置'],
  'Alice’s analyser': ['Penganalisis Alice', 'アリスの検出器'],
  'Source': ['Sumber', '源'],
  'Bob’s analyser': ['Penganalisis Bob', 'ボブの検出器'],
  'Each analyser shows its two settings: the solid arrow is a or b, the dashed one a′ or b′. For each pair, each side picks one of its two settings at random.': [
    'Setiap penganalisis menunjukkan dua pengaturannya: panah utuh adalah a atau b, panah putus-putus a′ atau b′. Untuk setiap pasangan, setiap sisi memilih salah satu dari dua pengaturannya secara acak.',
    '各検出器には 2 つの設定が示されています。実線の矢印が a または b、破線が a′ または b′ です。対ごとに、各側は 2 つの設定のどちらかをランダムに選びます。',
  ],
  'Results for each combination of settings': ['Hasil untuk setiap kombinasi pengaturan', '設定の組み合わせごとの結果'],
  'Settings': ['Pengaturan', '設定'],
  'Angles': ['Sudut', '角度'],
  'Pairs': ['Pasangan', '対の数'],
  'Same results': ['Hasil sama', '同じ結果'],
  'Correlation E': ['Korelasi E', '相関 E'],
  'Model E': ['E model', 'モデルの E'],
  'Alice’s fraction of up': ['Fraksi atas Alice', 'アリスの上の割合'],
  'The correlation E is the fraction of pairs with the same results minus the fraction with opposite results: −1 when they always differ, +1 when they always agree.': [
    'Korelasi E adalah fraksi pasangan dengan hasil sama dikurangi fraksi dengan hasil berlawanan: −1 ketika hasilnya selalu berbeda, +1 ketika selalu sama.',
    '相関 E は、結果が同じ対の割合から逆の対の割合を引いたものです。いつも異なれば −1、いつも一致すれば +1 です。',
  ],
  'Score S = E(a, b) − E(a, b′) + E(a′, b) + E(a′, b′), measured': ['Skor S = E(a, b) − E(a, b′) + E(a′, b) + E(a′, b′), terukur', 'スコア S = E(a, b) − E(a, b′) + E(a′, b) + E(a′, b′)、測定値'],
  'Size of the measured score, |S|': ['Besar skor terukur, |S|', '測定されたスコアの大きさ |S|'],
  'Limit for answers fixed in advance': ['Batas untuk jawaban yang ditetapkan sebelumnya', '前もって決められた答えの限界'],
  'Pairs with this source and these settings': ['Pasangan dengan sumber dan pengaturan ini', 'この源とこの設定での対の数'],
  'Alice’s fraction of up, every combination': ['Fraksi atas Alice, semua kombinasi', 'アリスの上の割合（全組み合わせ）'],
  'Bob’s fraction of up, every combination': ['Fraksi atas Bob, semua kombinasi', 'ボブの上の割合（全組み合わせ）'],
  'Model score S': ['Skor S model', 'モデルのスコア S'],
  'Expected spread of S, √(Σ(1 − E²)/n)': ['Sebaran S yang diharapkan, √(Σ(1 − E²)/n)', 'S の予想されるばらつき √(Σ(1 − E²)/n)'],
  'Largest score quantum mechanics allows, 2√2': ['Skor terbesar yang diizinkan mekanika kuantum, 2√2', '量子力学が許す最大のスコア 2√2'],
  'Pairs per combination that decide the score at the best angles': ['Pasangan per kombinasi yang memutuskan skor pada sudut terbaik', '最適な角度でスコアの決着に必要な、組み合わせごとの対の数'],
  'Pairs with every source and setting': ['Pasangan dengan semua sumber dan pengaturan', 'すべての源と設定での対の数'],
  'Correlation against the angle between the analysers': ['Korelasi terhadap sudut antara kedua penganalisis', '2 つの検出器の間の角度に対する相関'],
  'Angle between the analysers; the vertical axis is the correlation E': ['Sudut antara kedua penganalisis; sumbu tegak adalah korelasi E', '検出器の間の角度。縦軸は相関 E'],
  'Quantum prediction for entangled pairs, −cos(a − b)': ['Prediksi kuantum untuk pasangan terbelit, −cos(a − b)', 'もつれた対に対する量子力学の予測 −cos(a − b)'],
  'Hidden-direction model': ['Model arah tersembunyi', '隠れた方向のモデル'],
  'Measured, this source and these settings': ['Terukur, sumber dan pengaturan ini', '測定値（この源とこの設定）'],
  'The latest pairs, newest first': ['Pasangan terakhir, yang terbaru di atas', '最近の対（新しい順）'],
  'Alice’s angle': ['Sudut Alice', 'アリスの角度'],
  'Alice’s result': ['Hasil Alice', 'アリスの結果'],
  'Bob’s angle': ['Sudut Bob', 'ボブの角度'],
  'Bob’s result': ['Hasil Bob', 'ボブの結果'],
  'Each pair shares a hidden direction chosen at random; each particle answers up if its analyser is within 90° of it, Bob’s answer reversed.': [
    'Setiap pasangan berbagi arah tersembunyi yang dipilih secara acak; setiap partikel menjawab atas jika penganalisisnya berada dalam 90° dari arah itu, dengan jawaban Bob dibalik.',
    '各対はランダムに選ばれた隠れた方向を共有します。各粒子は、検出器がその方向から 90° 以内なら上と答えます（ボブの答えは逆）。',
  ],
  'Each pair carries this card. The source flips every answer on it at random for each pair, so each side alone sees up and down equally often.': [
    'Setiap pasangan membawa kartu ini. Sumber membalik semua jawaban di kartu itu secara acak untuk setiap pasangan, sehingga setiap sisi sendiri melihat atas dan bawah sama seringnya.',
    '各対はこのカードを持っています。源は対ごとにカード上のすべての答えをランダムに反転させるので、各側だけを見ると上と下は同じ頻度で現れます。',
  ],
  'Set the angles to 0°, 90°, 45° and 135°': ['Atur sudut ke 0°, 90°, 45°, dan 135°', '角度を 0°、90°、45°、135° にする'],
  'Send 1 pair': ['Kirim 1 pasangan', '対を 1 個送る'],
  'Send 10 pairs': ['Kirim 10 pasangan', '対を 10 個送る'],
  'Send 100 pairs': ['Kirim 100 pasangan', '対を 100 個送る'],
  'Send 1000 pairs': ['Kirim 1000 pasangan', '対を 1000 個送る'],
  'Start again with a new random seed': ['Mulai lagi dengan benih acak baru', '新しい乱数シードでやり直す'],
  'Random seed': ['Benih acak', '乱数シード'],
  'The same seed and the same presses give the same pairs. A shared link carries the seed, so a class can replay one sample together.': [
    'Benih yang sama dan tekanan tombol yang sama memberikan pasangan yang sama. Tautan yang dibagikan membawa benihnya, sehingga satu kelas dapat memutar ulang satu sampel bersama-sama.',
    '同じシードで同じようにボタンを押せば、同じ対が得られます。共有リンクにはシードが含まれるので、クラス全員で同じ標本を再現できます。',
  ],
  'Published measurement: Hensen and colleagues, 2015, electron spins 1.3 km apart': [
    'Pengukuran yang dipublikasikan: Hensen dan rekan-rekan, 2015, spin elektron yang terpisah 1,3 km',
    '発表された測定：ヘンセンら、2015 年、1.3 km 離れた電子スピン',
  ],
  'Hensen and colleagues entangled two electron spins in diamond, in laboratories 1.3 km apart, and closed the loopholes that earlier tests had left open. Predict their score before you look.': [
    'Hensen dan rekan-rekannya membelitkan dua spin elektron di dalam intan, di laboratorium yang terpisah 1,3 km, dan menutup celah-celah yang dibiarkan terbuka oleh uji-uji sebelumnya. Ramalkan skor mereka sebelum Anda melihat.',
    'ヘンセンらは、1.3 km 離れた実験室にあるダイヤモンド中の 2 個の電子スピンをもつれさせ、それまでのテストに残っていた抜け穴をふさぎました。見る前に、彼らのスコアを予想しましょう。',
  ],
  'Show the published measurement': ['Tampilkan pengukuran yang dipublikasikan', '発表された測定を表示する'],
  'Measured score S': ['Skor S terukur', '測定されたスコア S'],
  'Trials, all counted': ['Percobaan, semuanya dihitung', '試行回数（すべて計数）'],
  'Measurement time, hours': ['Waktu pengukuran, jam', '測定時間（時間）'],
  'Score expected from the prepared state': ['Skor yang diharapkan dari keadaan yang disiapkan', '用意された状態から予想されるスコア'],
  'Distance between the laboratories, m': ['Jarak antara kedua laboratorium, m', '実験室の間の距離（m）'],
  'Time light takes to cross it, µs': ['Waktu yang diperlukan cahaya untuk menempuhnya, µs', '光がその距離を進む時間（µs）'],
  'Chance of a violation this large from a local model, complete analysis': [
    'Probabilitas model lokal menghasilkan pelanggaran sebesar ini, analisis lengkap',
    '局所的なモデルがこれだけ大きな破れを生む確率（完全な解析）',
  ],
  'The same, assuming independent trials': ['Hal yang sama, dengan anggapan percobaan saling bebas', '同じ確率（試行が独立と仮定）'],
  'Trials that met the winning condition: {count} of {total}, giving 8(k/n − ½)': [
    'Percobaan yang memenuhi syarat menang: {count} dari {total}, memberikan 8(k/n − ½)',
    '勝ちの条件を満たした試行：{total} 回中 {count} 回。8(k/n − ½) の値',
  ],
  'Where the measured score lies': ['Letak skor terukur', '測定されたスコアの位置'],
  'Measured, with one standard deviation either side': ['Terukur, dengan satu simpangan baku di kedua sisi', '測定値と、その両側に標準偏差 1 つ分'],
  'Limit for answers fixed in advance, 2': ['Batas untuk jawaban yang ditetapkan sebelumnya, 2', '前もって決められた答えの限界 2'],
  'Quantum limit, 2√2': ['Batas kuantum, 2√2', '量子力学の限界 2√2'],
  'Earlier tests left loopholes: some lost most of their pairs, so the pairs counted might not have been typical; others set the two sides too close together, so a signal could have passed between them. Here a heralding signal marked each trial in which both spins were entangled, every such trial was counted, and the settings were chosen and the results recorded before light could cross from one laboratory to the other.': [
    'Uji-uji sebelumnya menyisakan celah: sebagian kehilangan sebagian besar pasangannya, sehingga pasangan yang dihitung mungkin tidak mewakili; yang lain menempatkan kedua sisi terlalu berdekatan, sehingga sinyal bisa saja lewat di antara keduanya. Di sini sebuah sinyal penanda menandai setiap percobaan yang kedua spinnya terbelit, setiap percobaan semacam itu dihitung, dan pengaturan dipilih serta hasilnya dicatat sebelum cahaya dapat menyeberang dari satu laboratorium ke laboratorium lainnya.',
    'それまでのテストには抜け穴がありました。対の大半を失ったため、数えた対が典型的でなかったかもしれないテストもあれば、両側が近すぎて信号が行き来できたかもしれないテストもありました。この実験では、2 つのスピンがもつれた試行を知らせる信号が出され、そうした試行はすべて数えられました。そして設定の選択と結果の記録は、光が一方の実験室からもう一方へ届く前に行われました。',
  ],
  'The simulation above has no losses and no delays, so it has no loopholes to close; this measurement shows that real particles behave as the entangled pairs do when those loopholes are closed.': [
    'Simulasi di atas tidak memiliki kehilangan maupun penundaan, sehingga tidak ada celah yang perlu ditutup; pengukuran ini menunjukkan bahwa partikel nyata berperilaku seperti pasangan terbelit ketika celah-celah itu ditutup.',
    '上のシミュレーションには損失も遅れもないので、ふさぐべき抜け穴はありません。この測定は、抜け穴をふさいだときにも、実際の粒子がもつれた対と同じようにふるまうことを示しています。',
  ],
  'Source: B. Hensen et al., Nature 526, 682 (2015); values from the authors’ preprint, arXiv:1508.05949v1: the score, trials, hours and p-values on pp. 1 and 6, the distance and time on p. 3, the expected score on p. 5.': [
    'Sumber: B. Hensen dkk., Nature 526, 682 (2015); nilai-nilai dari pracetak para penulis, arXiv:1508.05949v1: skor, percobaan, jam, dan nilai p pada hlm. 1 dan 6, jarak dan waktu pada hlm. 3, skor yang diharapkan pada hlm. 5.',
    '出典：B. Hensen ほか、Nature 526, 682 (2015)。値は著者のプレプリント arXiv:1508.05949v1 から：スコア、試行回数、時間、p 値は 1 ページと 6 ページ、距離と時間は 3 ページ、予想スコアは 5 ページ。',
  ],
  'Correlations and the score': ['Korelasi dan skor', '相関とスコア'],
  'Each result is +1 for up and −1 for down. The correlation at one combination of settings is the average of the product of the two results, and the score combines four of them:': [
    'Setiap hasil bernilai +1 untuk atas dan −1 untuk bawah. Korelasi pada satu kombinasi pengaturan adalah rata-rata hasil kali kedua hasil, dan skor menggabungkan empat korelasi:',
    '各結果は、上なら +1、下なら −1 とします。ある設定の組み合わせでの相関は 2 つの結果の積の平均で、スコアはそれを 4 つ組み合わせたものです。',
  ],
  'For entangled pairs, quantum mechanics predicts a correlation that depends only on the angle between the analysers. At the first combination of settings now chosen:': [
    'Untuk pasangan terbelit, mekanika kuantum meramalkan korelasi yang hanya bergantung pada sudut antara kedua penganalisis. Pada kombinasi pengaturan pertama yang kini dipilih:',
    'もつれた対について、量子力学は検出器の間の角度だけで決まる相関を予測します。いま選んでいる最初の設定の組み合わせでは：',
  ],
  'Answers fixed in advance keep |S| at or below 2, apart from chance in a short run. Entangled pairs reach 2√2 ≈ 2.83 at 0°, 90°, 45° and 135°.': [
    'Jawaban yang ditetapkan sebelumnya membuat |S| tetap pada atau di bawah 2, kecuali karena kebetulan dalam sampel yang pendek. Pasangan terbelit mencapai 2√2 ≈ 2,83 pada 0°, 90°, 45°, dan 135°.',
    '前もって決められた答えでは、短い標本での偶然を除いて |S| は 2 以下にとどまります。もつれた対は 0°、90°、45°、135° で 2√2 ≈ 2.83 に達します。',
  ],
  'The singlet and its probabilities': ['Singlet dan probabilitasnya', '一重項とその確率'],
  'The pair is prepared in the singlet, a state of the two spins together that is not a state of each one separately. The Born rule gives the probability that the two results agree:': [
    'Pasangan disiapkan dalam singlet, keadaan kedua spin bersama-sama yang bukan keadaan masing-masing secara terpisah. Aturan Born memberikan probabilitas bahwa kedua hasil sama:',
    '対は一重項に用意されます。これは 2 つのスピンをまとめた状態で、それぞれの状態を別々に並べたものではありません。ボルンの規則が、2 つの結果が一致する確率を与えます。',
  ],
  'Each side alone finds up with probability ½ at every angle, whatever the other side chose, so no message can pass through the choice of settings:': [
    'Setiap sisi sendiri menemukan atas dengan probabilitas ½ pada setiap sudut, apa pun pilihan sisi lainnya, sehingga tidak ada pesan yang dapat lewat melalui pilihan pengaturan:',
    '各側だけを見ると、反対側が何を選んでも、どの角度でも上の確率は ½ です。ですから設定の選択を通じてメッセージを送ることはできません。',
  ],
  'Each correlation measured from n pairs scatters with variance (1 − E²)/n, so the measured score scatters by:': [
    'Setiap korelasi yang diukur dari n pasangan tersebar dengan variansi (1 − E²)/n, sehingga skor terukur tersebar sebesar:',
    'n 個の対から測った各相関は分散 (1 − E²)/n でばらつくので、測定されたスコアのばらつきは次のとおりです。',
  ],
  'Why answers fixed in advance stop at 2': ['Mengapa jawaban yang ditetapkan sebelumnya berhenti di 2', '前もって決められた答えが 2 で止まる理由'],
  'If each particle carries answers x, x′ for Alice’s settings and y, y′ for Bob’s, each ±1, then one bracket below is 0 and the other is ±2. Averaging over any mixture of such cards keeps the score within ±2, provided the mixture does not depend on the settings chosen. A local model with random answers can be written as such a mixture, so it obeys the same limit:': [
    'Jika setiap partikel membawa jawaban x, x′ untuk pengaturan Alice dan y, y′ untuk pengaturan Bob, masing-masing ±1, maka salah satu kurung di bawah bernilai 0 dan yang lain ±2. Merata-ratakan campuran kartu semacam itu apa pun membuat skor tetap dalam ±2, asalkan campuran itu tidak bergantung pada pengaturan yang dipilih. Model lokal dengan jawaban acak dapat ditulis sebagai campuran semacam itu, sehingga model itu mematuhi batas yang sama:',
    '各粒子がアリスの設定に対する答え x、x′ と、ボブの設定に対する答え y、y′（それぞれ ±1）を持っているなら、下の括弧の一方は 0、もう一方は ±2 です。そのようなカードをどう混ぜて平均しても、混ぜ方が選ばれた設定によらない限り、スコアは ±2 の範囲に収まります。ランダムな答えを持つ局所的なモデルもそのような混合として書けるので、同じ限界に従います。',
  ],
  'Why quantum mechanics stops at 2√2': ['Mengapa mekanika kuantum berhenti di 2√2', '量子力学が 2√2 で止まる理由'],
  'With A, A′, B, B′ the spin operators along the four directions, each squaring to the identity, the square of the CHSH operator is bounded, and so is its expectation value (Tsirelson’s bound):': [
    'Dengan A, A′, B, B′ operator spin sepanjang keempat arah, yang kuadratnya masing-masing adalah identitas, kuadrat operator CHSH terbatas, demikian pula nilai harapannya (batas Tsirelson):',
    '4 つの方向に沿ったスピン演算子 A、A′、B、B′ はどれも 2 乗すると恒等演算子になるので、CHSH 演算子の 2 乗は有界で、その期待値も有界です（チレルソンの限界）。',
  ],
  'The score predictions wait for the fewest pairs n in every combination from which the measured |S| lands nearest the true option in at least 95 % of samples, whichever option is true, at n and at every larger number. At the best angles the four correlations are equal in size, so for a true score s the number K of the 4n pairs that raise the score follows a binomial distribution, which gives that chance exactly:': [
    'Prediksi tentang skor menunggu jumlah pasangan n terkecil di setiap kombinasi yang membuat |S| terukur jatuh paling dekat ke pilihan yang benar pada sedikitnya 95 % sampel, pilihan mana pun yang benar, pada n dan pada setiap jumlah yang lebih besar. Pada sudut terbaik keempat korelasi sama besarnya, sehingga untuk skor sebenarnya s, banyaknya pasangan K dari 4n pasangan yang menaikkan skor mengikuti sebaran binomial, yang memberikan probabilitas itu secara eksak:',
    'スコアの予想は、どの選択肢が正しい場合でも、測定された |S| が少なくとも 95 % の標本で正しい選択肢に最も近くなる最小の対の数 n が、すべての組み合わせにそろうまで待ちます。n より多い対でも同じです。最適な角度では 4 つの相関の大きさが等しいので、真のスコアが s のとき、4n 個の対のうちスコアを上げる対の数 K は二項分布に従い、その確率が正確に求まります：',
  ],
  'Each pair is two spin-½ particles. The entangled pairs are in the singlet; the analysers are perfect, nothing is lost, and each side picks its setting with a fair coin of its own. The hidden-direction and answer-card sources are local models: every answer is fixed when the pair leaves the source and does not depend on the other side’s setting. Outcomes are drawn by a seeded pseudo-random generator from the Born-rule probabilities or from the model’s rule; they are simulated, not measured.': [
    'Setiap pasangan terdiri atas dua partikel spin ½. Pasangan terbelit berada dalam singlet; penganalisisnya sempurna, tidak ada yang hilang, dan setiap sisi memilih pengaturannya dengan koin adil miliknya sendiri. Sumber arah tersembunyi dan kartu jawaban adalah model lokal: setiap jawaban ditetapkan ketika pasangan meninggalkan sumber dan tidak bergantung pada pengaturan sisi lainnya. Hasil diundi oleh pembangkit bilangan acak semu berbenih dari probabilitas aturan Born atau dari aturan model; hasil itu disimulasikan, bukan diukur.',
    '各対は 2 個のスピン ½ の粒子です。もつれた対は一重項にあり、検出器は完全で、何も失われず、各側は自分専用の公平なコインで設定を選びます。隠れた方向と回答カードの源は局所的なモデルです。どの答えも対が源を離れるときに決まり、反対側の設定にはよりません。結果は、シード付きの擬似乱数発生器がボルンの規則の確率またはモデルの規則から引いたもので、測定ではなくシミュレーションです。',
  ],
  'Next on the roadmap: the energy levels and orbitals of atoms.': [
    'Berikutnya dalam peta jalan: tingkat energi dan orbital atom.',
    'ロードマップの次の項目：原子のエネルギー準位と軌道。',
  ],
  'Beyond this module: entangled pairs as qubits': ['Di luar modul ini: pasangan terbelit sebagai qubit', 'このモジュールの先へ：量子ビットとしてのもつれた対'],
  'The singlet is one of the four Bell states, the simplest entangled states of two qubits. Quantica leaves the general treatment of two-particle systems to its sister app, which builds a Bell pair from two gates in a quantum circuit and shows why results that always match do not, on their own, prove entanglement:': [
    'Singlet adalah salah satu dari empat keadaan Bell, keadaan terbelit paling sederhana dari dua qubit. Quantica menyerahkan pembahasan umum sistem dua partikel kepada aplikasi saudaranya, yang membangun pasangan Bell dari dua gerbang dalam rangkaian kuantum dan menunjukkan mengapa hasil yang selalu cocok tidak, dengan sendirinya, membuktikan keterbelitan:',
    '一重項は 4 つのベル状態の一つで、ベル状態は 2 つの量子ビットのもっとも単純なもつれた状態です。Quantica は 2 粒子系の一般的な扱いを姉妹アプリに任せています。そこでは量子回路の 2 つのゲートでベルペアを作り、結果がいつも一致するだけではもつれの証明にならない理由を示します：',
  ],
  '{name} · Bell pair': ['{name} · Pasangan Bell', '{name} · ベルペア'],
  '{name} · Correlation is not entanglement': ['{name} · Korelasi bukan keterbelitan', '{name} · 相関はもつれではない'],
  'All modules': ['Semua modul', 'すべてのモジュール'],

  // Hints from the predictions.
  'Choose entangled pairs and set one of Bob’s angles equal to one of Alice’s to test this prediction.': [
    'Pilih pasangan terbelit dan samakan salah satu sudut Bob dengan salah satu sudut Alice untuk menguji prediksi ini.',
    'この予想を確かめるには、もつれた対を選び、ボブの角度の 1 つをアリスの角度の 1 つと同じにしましょう。',
  ],
  'Choose entangled pairs with Alice at 0° and 90° and Bob at 45° and 135° to test this prediction.': [
    'Pilih pasangan terbelit dengan Alice pada 0° dan 90° dan Bob pada 45° dan 135° untuk menguji prediksi ini.',
    'この予想を確かめるには、もつれた対を選び、アリスを 0° と 90°、ボブを 45° と 135° にしましょう。',
  ],
  'Choose entangled pairs with one of Alice’s angles at 0° and one of Bob’s at 45° to test this prediction.': [
    'Pilih pasangan terbelit dengan salah satu sudut Alice pada 0° dan salah satu sudut Bob pada 45° untuk menguji prediksi ini.',
    'この予想を確かめるには、もつれた対を選び、アリスの角度の 1 つを 0°、ボブの角度の 1 つを 45° にしましょう。',
  ],
  'Set Alice’s angles to 0° and 90° and Bob’s to 45° and 135° to test this prediction.': [
    'Atur sudut Alice ke 0° dan 90° dan sudut Bob ke 45° dan 135° untuk menguji prediksi ini.',
    'この予想を確かめるには、アリスの角度を 0° と 90°、ボブの角度を 45° と 135° にしましょう。',
  ],
  'Change the card and measure it too to test this prediction.': [
    'Ganti kartunya dan ukur juga kartu itu untuk menguji prediksi ini.',
    'この予想を確かめるには、カードを変えて、そのカードも測りましょう。',
  ],
  'Show the published measurement to test this prediction.': [
    'Tampilkan pengukuran yang dipublikasikan untuk menguji prediksi ini.',
    'この予想を確かめるには、発表された測定を表示しましょう。',
  ],

  // Meaning.
  'In this simulation, entangled pairs give opposite results whenever the two analysers point the same way, a score |S| near 2.8 at the best angles, and, for each side alone, up about half the time whatever the other side chose; the hidden-direction model scores about 2, above it only by chance, and every answer card scores exactly 2.': [
    'Dalam simulasi ini, pasangan terbelit memberikan hasil berlawanan setiap kali kedua penganalisis mengarah sama, skor |S| mendekati 2,8 pada sudut terbaik, dan, bagi setiap sisi sendiri, atas sekitar separuh waktu apa pun pilihan sisi lainnya; model arah tersembunyi mencetak sekitar 2, di atasnya hanya karena kebetulan, dan setiap kartu jawaban mencetak tepat 2.',
    'このシミュレーションでは、もつれた対は 2 つの検出器が同じ向きのときいつも逆の結果を出し、最適な角度ではスコア |S| が 2.8 付近になり、各側だけを見ると反対側が何を選んでも約半分が上です。隠れた方向のモデルのスコアは約 2 で、2 を超えるのは偶然によるものだけです。どの回答カードもちょうど 2 です。',
  ],
  'In the real experiment of 2015, Hensen and colleagues measured S = 2.42 ± 0.20 from 245 trials with electron spins 1.3 km apart, counting every trial and choosing each setting too late for a signal at light speed to reach the other side.': [
    'Dalam eksperimen nyata tahun 2015, Hensen dan rekan-rekannya mengukur S = 2,42 ± 0,20 dari 245 percobaan dengan spin elektron yang terpisah 1,3 km, menghitung setiap percobaan dan memilih setiap pengaturan terlalu lambat bagi sinyal secepat cahaya untuk mencapai sisi lainnya.',
    '2015 年の実際の実験で、ヘンセンらは 1.3 km 離れた電子スピンを使った 245 回の試行から S = 2.42 ± 0.20 を測りました。すべての試行を数え、各設定は光の速さの信号でも反対側に届かないほど遅く選ばれました。',
  ],
  'For the singlet, quantum mechanics predicts the correlation E(a, b) = −cos(a − b), which gives |S| up to 2√2 ≈ 2.83, and each side’s results alone are up with probability ½ whatever the other side measures.': [
    'Untuk singlet, mekanika kuantum meramalkan korelasi E(a, b) = −cos(a − b), yang memberikan |S| hingga 2√2 ≈ 2,83, dan hasil setiap sisi sendiri adalah atas dengan probabilitas ½ apa pun yang diukur sisi lainnya.',
    '一重項について、量子力学は相関 E(a, b) = −cos(a − b) を予測し、|S| は最大 2√2 ≈ 2.83 になります。また各側の結果だけを見ると、反対側が何を測っても上の確率は ½ です。',
  ],
  'Any local model gives an expected score |S| ≤ 2: the CHSH inequality. In a local model, each side’s result depends only on its own setting and on what the pair carries from the source, and the settings are chosen independently of what the pair carries. The results need not be fixed in advance: random local results obey the same limit.': [
    'Setiap model lokal memberikan skor harapan |S| ≤ 2: ketaksamaan CHSH. Dalam model lokal, hasil setiap sisi hanya bergantung pada pengaturannya sendiri dan pada apa yang dibawa pasangan dari sumber, dan pengaturannya dipilih tanpa bergantung pada apa yang dibawa pasangan. Hasilnya tidak harus ditetapkan sebelumnya: hasil lokal yang acak mematuhi batas yang sama.',
    '局所的なモデルでは、どれもスコアの期待値が |S| ≤ 2 になります。これが CHSH 不等式です。局所的なモデルでは、各側の結果はその側の設定と、対が源から持ってきたものだけで決まり、設定は対が持ってきたものとは無関係に選ばれます。結果が前もって決まっている必要はありません。ランダムな局所的な結果も同じ限界に従います。',
  ],
  'Two particles can share one state, such as the singlet, that is not a pair of states, one for each particle; the Born rule gives the probabilities of their joint outcomes from it.': [
    'Dua partikel dapat berbagi satu keadaan, seperti singlet, yang bukan sepasang keadaan, satu untuk setiap partikel; aturan Born memberikan probabilitas hasil gabungan keduanya dari keadaan itu.',
    '2 個の粒子は、一重項のように、粒子ごとの状態の組ではない 1 つの状態を共有できます。ボルンの規則は、その状態から 2 個の結果の組み合わせの確率を与えます。',
  ],
  'What the violation tells us about nature is a question of interpretation. It is not enough to say that results do not exist before they are measured, because random local results obey the limit too. If settings are chosen freely and each measurement has one result, the same for everyone, then a result on one side must depend on the setting or the result on the other side in a way that nothing shared at the source explains. Pilot-wave theory says so openly: a setting on one side influences the other instantly. The many-worlds view denies instead that a measurement has only one result. Both keep the predictions of quantum mechanics, so they agree on every probability on this page, and in neither can the correlations carry a message. Others question the free choice of settings; models built on that go beyond quantum mechanics as usually stated, and need not make the same predictions.': [
    'Apa yang dikatakan pelanggaran ini tentang alam adalah soal interpretasi. Tidak cukup mengatakan bahwa hasil belum ada sebelum diukur, karena hasil lokal yang acak juga mematuhi batas itu. Jika pengaturan dipilih dengan bebas dan setiap pengukuran memiliki satu hasil yang sama bagi semua orang, maka hasil di satu sisi harus bergantung pada pengaturan atau hasil di sisi lainnya dengan cara yang tidak dijelaskan oleh apa pun yang dibagi di sumber. Teori gelombang pilot menyatakannya secara terbuka: pengaturan di satu sisi memengaruhi sisi lainnya seketika. Pandangan banyak dunia justru menyangkal bahwa sebuah pengukuran hanya memiliki satu hasil. Keduanya mempertahankan prediksi mekanika kuantum, sehingga sepakat tentang setiap probabilitas di halaman ini, dan dalam keduanya korelasi itu tidak dapat membawa pesan. Yang lain mempertanyakan kebebasan memilih pengaturan; model yang dibangun di atasnya melampaui mekanika kuantum sebagaimana biasa dirumuskan, dan tidak harus memberikan prediksi yang sama.',
    'この破れが自然について何を語るかは解釈の問題です。結果は測定される前には存在しないと言うだけでは足りません。ランダムな局所的な結果も同じ限界に従うからです。設定が自由に選ばれ、どの測定にも誰にとっても同じ 1 つの結果があるなら、一方の側の結果は、源で共有されたものでは説明できない形で、もう一方の側の設定か結果によっていなければなりません。パイロット波理論はそれをはっきり認め、一方の側の設定が瞬時にもう一方に影響するとします。多世界解釈はその代わりに、測定の結果が 1 つだけだということを否定します。どちらも量子力学の予測をそのまま保つので、このページのすべての確率について一致し、どちらでも相関にメッセージを運ばせることはできません。設定の自由な選択を疑う立場もあります。その上に築かれたモデルは通常の形の量子力学を超えるもので、同じ予測を与えるとは限りません。',
  ],
}

const localizer = createLocalizer(copy)
export const BELL_TEST_STRINGS = localizer.strings
export const localizeBellTestText = localizer.localize
