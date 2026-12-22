import type { Locale } from '@/i18n/locales'

/**
 * Indonesian and Japanese text for the template experiment, keyed by the
 * English: every string the page passes through tx() or txf(), every hint the
 * predictions can give, and every Meaning statement. copy.test.ts checks that
 * none is missing and none is stale. Placeholders such as {events} are filled
 * with numbers already formatted for the learner’s language.
 */
const copy: Record<string, readonly [string, string]> = {
  // Header and guide
  'Prepare the same state again and again and measure it: each event comes out up or down. Predict what the outcomes will look like, then collect enough events to find out.': [
    'Siapkan keadaan yang sama berulang kali dan ukurlah: setiap kejadian menghasilkan atas atau bawah. Ramalkan seperti apa hasilnya, lalu kumpulkan cukup banyak kejadian untuk mengetahuinya.',
    '同じ状態を何度も用意して測定します。各事象の結果は上か下です。結果がどうなるかを予想し、確かめるのに十分な数の事象を集めましょう。',
  ],
  'A single outcome cannot be predicted; the frequency of many outcomes can.': [
    'Satu hasil tunggal tidak dapat diramalkan; frekuensi dari banyak hasil dapat diramalkan.',
    '1 回の結果は予測できませんが、多くの結果の頻度は予測できます。',
  ],
  'If up has probability 0.7, what would make you confident that a sample agrees with that, and how many events would it take?': [
    'Jika probabilitas atas adalah 0,7, apa yang membuat Anda yakin bahwa suatu sampel sesuai dengannya, dan berapa banyak kejadian yang diperlukan?',
    '上の確率が 0.7 なら、標本がそれと合っていると確信するには何が必要で、何回の事象がいるでしょうか。',
  ],
  'Lock in a prediction, set P(up), and run events in batches. Watch the strip of outcomes and the fraction of ups.': [
    'Kunci prediksi, atur P(atas), dan jalankan kejadian secara berkelompok. Perhatikan deretan hasil dan bagian hasil atas.',
    '予想を確定し、P(上) を設定して、事象をまとめて実行しましょう。結果の列と上の割合に注目してください。',
  ],
  'Why does the card wait for enough events before it shows the explanation?': [
    'Mengapa kartu menunggu cukup banyak kejadian sebelum menampilkan penjelasan?',
    'カードが説明を表示する前に、十分な数の事象を待つのはなぜでしょうか。',
  ],
  'Commit to an answer first. Outcomes are random, so each explanation unlocks only when you have collected enough events to tell the options apart.': [
    'Tentukan jawaban terlebih dahulu. Hasilnya acak, jadi setiap penjelasan baru terbuka setelah Anda mengumpulkan cukup banyak kejadian untuk membedakan pilihan-pilihannya.',
    'まず答えを決めましょう。結果はランダムなので、各説明は選択肢を見分けられるだけの事象を集めたときにだけ表示されます。',
  ],
  // Experiment
  'Outcomes at this setting': ['Hasil pada pengaturan ini', 'この設定での結果'],
  'Run events to see their outcomes here.': ['Jalankan kejadian untuk melihat hasilnya di sini.', '事象を実行すると、ここに結果が表示されます。'],
  'Fraction of ups: no events yet at P(up) = {p}': ['Bagian hasil atas: belum ada kejadian pada P(atas) = {p}', '上の割合：P(上) = {p} での事象はまだありません'],
  'Fraction of ups {fraction} after {events} events at P(up) = {p}': ['Bagian hasil atas {fraction} setelah {events} kejadian pada P(atas) = {p}', 'P(上) = {p} で {events} 回の事象を実行した後の上の割合は {fraction}'],
  'Latest {events} outcomes, oldest first: {up} up, {down} down': ['{events} hasil terbaru, dari yang terlama: {up} atas, {down} bawah', '最新の {events} 回の結果（古い順）：上 {up} 回、下 {down} 回'],
  'P(up), from the model': ['P(atas), dari model', 'モデルによる P(上)'],
  'Fraction of ups observed': ['Bagian hasil atas yang teramati', '観測された上の割合'],
  'Expected spread, ±σ': ['Sebaran yang diharapkan, ±σ', '予想されるばらつき ±σ'],
  'Events at this setting': ['Kejadian pada pengaturan ini', 'この設定での事象'],
  'Ups': ['Hasil atas', '上の回数'],
  'Fraction of ups': ['Bagian hasil atas', '上の割合'],
  'Events at every setting': ['Kejadian pada semua pengaturan', 'すべての設定での事象'],
  'Expected spread, σ = √(P(1 − P)/N)': ['Sebaran yang diharapkan, σ = √(P(1 − P)/N)', '予想されるばらつき σ = √(P(1 − P)/N)'],
  'Amplitudes √P and √(1 − P)': ['Amplitudo √P dan √(1 − P)', '振幅 √P と √(1 − P)'],
  'Events needed to tell this P(up) from 0.5': ['Kejadian yang diperlukan untuk membedakan P(atas) ini dari 0,5', 'この P(上) を 0.5 と見分けるのに必要な事象'],
  'P(up), the probability of up in each event': ['P(atas), probabilitas atas pada setiap kejadian', 'P(上)：各事象で上になる確率'],
  'Run 1 event': ['Jalankan 1 kejadian', '事象を 1 回実行'],
  'Run 10 events': ['Jalankan 10 kejadian', '事象を 10 回実行'],
  'Run 100 events': ['Jalankan 100 kejadian', '事象を 100 回実行'],
  'Start again with a new random seed': ['Mulai lagi dengan benih acak baru', '新しい乱数シードでやり直す'],
  'Random seed': ['Benih acak', '乱数シード'],
  'The same seed and the same presses give the same outcomes. A shared link carries the seed, so a class can replay one sample together.': [
    'Benih yang sama dan tekanan tombol yang sama memberi hasil yang sama. Tautan yang dibagikan membawa benihnya, sehingga satu kelas dapat memutar ulang satu sampel bersama-sama.',
    '同じシードで同じようにボタンを押すと、同じ結果になります。共有リンクにはシードが含まれるので、クラス全員で同じ標本を再現できます。',
  ],
  // Hints
  'Set P(up) to 0.50 to test this prediction.': ['Atur P(atas) ke 0,50 untuk menguji prediksi ini.', 'この予想を確かめるには、P(上) を 0.50 にしましょう。'],
  'Set P(up) to 0.70 to test this prediction.': ['Atur P(atas) ke 0,70 untuk menguji prediksi ini.', 'この予想を確かめるには、P(上) を 0.70 にしましょう。'],
  'Set P(up) to 0.20 to test this prediction.': ['Atur P(atas) ke 0,20 untuk menguji prediksi ini.', 'この予想を確かめるには、P(上) を 0.20 にしましょう。'],
  // Mathematics
  'Frequency and spread': ['Frekuensi dan sebaran', '頻度とばらつき'],
  'After N events with N↑ ups, the fraction of ups estimates P(up). Its typical gap from P(up), one standard deviation, shrinks as the number of events grows:': [
    'Setelah N kejadian dengan N↑ hasil atas, bagian hasil atas memperkirakan P(atas). Selisih khasnya dari P(atas), satu simpangan baku, mengecil ketika jumlah kejadian bertambah:',
    'N 回の事象のうち上が N↑ 回なら、上の割合は P(上) の推定値です。P(上) からの典型的なずれ（標準偏差 1 つ分）は、事象の数が増えると小さくなります：',
  ],
  'Four times as many events halve the typical gap. About 95 % of samples land within 2σ of P(up).': [
    'Empat kali lebih banyak kejadian membuat selisih khasnya menjadi setengah. Sekitar 95 % sampel berada dalam 2σ dari P(atas).',
    '事象を 4 倍にすると、典型的なずれは半分になります。標本のおよそ 95 % は P(上) から 2σ 以内に入ります。',
  ],
  'Amplitudes and the Born rule': ['Amplitudo dan aturan Born', '振幅とボルンの規則'],
  'The state is a superposition of up and down. The probability of each outcome is the squared magnitude of its amplitude:': [
    'Keadaannya adalah superposisi atas dan bawah. Probabilitas setiap hasil adalah kuadrat besar amplitudonya:',
    'この状態は上と下の重ね合わせです。各結果の確率は、その振幅の絶対値の 2 乗です：',
  ],
  'How many events decide': ['Berapa banyak kejadian yang memutuskan', '何回の事象で判断できるか'],
  'The number of ups follows a binomial distribution. A prediction is decided from the fewest events N at which the observed fraction k/N lands nearer the correct probability p than the wrong one q in at least 95 % of samples, at N and at every larger number:': [
    'Jumlah hasil atas mengikuti distribusi binomial. Sebuah prediksi diputuskan mulai dari jumlah kejadian N terkecil yang membuat fraksi teramati k/N lebih dekat ke probabilitas yang benar p daripada ke probabilitas yang salah q pada sedikitnya 95 % sampel, pada N dan pada setiap jumlah yang lebih besar:',
    '上の回数は二項分布に従います。予想は、観測された割合 k/N が少なくとも 95 % の標本で、誤った確率 q よりも正しい確率 p に近くなる最小の事象数 N から判定されます。N より多い事象数でも同じです：',
  ],
  'The prediction cards use this rule: each statistical card says how many events it needs, and waits for them.': [
    'Kartu prediksi menggunakan aturan ini: setiap kartu statistik menyebutkan berapa banyak kejadian yang diperlukannya, lalu menunggunya.',
    '予想カードはこの規則を使います。統計的なカードはそれぞれ必要な事象の数を示し、その数がそろうまで待ちます。',
  ],
  // Meaning
  'In this simulation, single events come out up or down in no predictable order, while the fraction of ups settles near P(up) as events accumulate.': [
    'Dalam simulasi ini, setiap kejadian menghasilkan atas atau bawah dalam urutan yang tidak dapat diramalkan, sementara bagian hasil atas menetap di sekitar P(atas) seiring bertambahnya kejadian.',
    'このシミュレーションでは、1 回ずつの事象は予測できない順に上か下になりますが、事象が増えるにつれて上の割合は P(上) の近くに落ち着きます。',
  ],
  'Real two-outcome measurements, such as a photon’s polarisation through a filter, behave the same way: single results are unpredictable, frequencies are reproducible.': [
    'Pengukuran nyata dengan dua hasil, seperti polarisasi foton yang melewati filter, berperilaku sama: hasil tunggal tidak dapat diramalkan, frekuensinya dapat diulang.',
    'フィルターを通る光子の偏光のような、結果が 2 つの実際の測定も同じようにふるまいます。1 回ずつの結果は予測できませんが、頻度は再現できます。',
  ],
  'The model predicts a fraction of ups close to P(up), with a typical gap of √(P(1 − P)/N) after N events.': [
    'Model meramalkan bagian hasil atas yang mendekati P(atas), dengan selisih khas √(P(1 − P)/N) setelah N kejadian.',
    'モデルは、上の割合が P(上) に近く、N 回の事象の後の典型的なずれが √(P(1 − P)/N) であると予測します。',
  ],
  'The Born rule: the probability of an outcome is the squared magnitude of its amplitude. It is an assumption of quantum mechanics, not something the theory derives.': [
    'Aturan Born: probabilitas suatu hasil adalah kuadrat besar amplitudonya. Ini adalah asumsi mekanika kuantum, bukan sesuatu yang diturunkan oleh teori.',
    'ボルンの規則：ある結果の確率は、その振幅の絶対値の 2 乗です。これは量子力学の仮定であり、理論から導かれるものではありません。',
  ],
  'Repeated events are independent: each one is prepared afresh in the same state.': [
    'Kejadian yang berulang saling bebas: setiap kejadian disiapkan ulang dalam keadaan yang sama.',
    '繰り返される事象は独立です。各事象は同じ状態で新たに用意されます。',
  ],
  'Whether a single outcome is undetermined until it happens, or fixed by something the theory leaves out, is a question of interpretation. Bell tests rule out local properties fixed in advance, if the settings are chosen independently of them, but they do not decide between the interpretations that remain.': [
    'Apakah satu hasil belum ditentukan sampai terjadi, atau ditetapkan oleh sesuatu yang tidak dicakup teori, adalah soal interpretasi. Uji Bell menyingkirkan sifat lokal yang ditetapkan sebelumnya, jika pengaturan dipilih tanpa bergantung padanya, tetapi tidak memutuskan di antara interpretasi yang tersisa.',
    '1 回の結果が起こるまで決まっていないのか、理論が扱わない何かによって決まっているのかは、解釈の問題です。ベルテストは、設定がそれとは無関係に選ばれる限り、あらかじめ決まった局所的な性質を排除しますが、残る解釈のどれが正しいかは決めません。',
  ],
  'Every event is prepared in the same state and measured in the up/down basis by a perfect detector, with no losses or noise. The outcomes are drawn by a seeded pseudo-random generator from the Born-rule probabilities; they are simulated, not measured.': [
    'Setiap kejadian disiapkan dalam keadaan yang sama dan diukur dalam basis atas/bawah oleh detektor sempurna, tanpa kehilangan atau derau. Hasilnya diambil oleh pembangkit bilangan acak semu berbenih dari probabilitas aturan Born; hasilnya disimulasikan, bukan diukur.',
    '各事象は同じ状態で用意され、損失や雑音のない理想的な検出器で上／下の基底で測定されます。結果は、ボルンの規則による確率から、シード付きの擬似乱数生成器で引き出したものです。測定ではなくシミュレーションです。',
  ],
  // Next steps
  'This page is the template for new experiments. Copy its folder, replace the model, the predictions and the text, and keep the sections in the same order.': [
    'Halaman ini adalah templat untuk eksperimen baru. Salin foldernya, ganti model, prediksi, dan teksnya, dan pertahankan urutan bagian-bagiannya.',
    'このページは新しい実験のテンプレートです。フォルダーをコピーし、モデル、予想、テキストを置き換え、セクションの順序はそのままにしてください。',
  ],
  'All modules': ['Semua modul', 'すべてのモジュール'],
}

/** Every English string with a translation, for the completeness test. */
export const TEMPLATE_STRINGS: readonly string[] = Object.keys(copy)

export function localizeTemplateText(value: string, locale: Locale): string {
  if (locale === 'en') return value
  const entry = copy[value]
  if (!entry) return value
  return locale === 'id' ? entry[0] : entry[1]
}
