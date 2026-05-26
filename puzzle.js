const allRiddles = [
  {
    question: "Seorang narapidana harus memilih satu dari tiga ruangan: Ruang 1 penuh api, Ruang 2 penuh pembunuh bersenjata, Ruang 3 berisi 10 singa yang tidak makan selama 3 tahun. Mana yang paling aman?",
    options: ["Ruang 1", "Ruang 2", "Ruang 3", "Semua sama saja"],
    answer: 2,
    desc: "Singa yang tidak makan selama 3 tahun sudah pasti mati kelaparan. Jadi Ruang 3 adalah yang paling aman."
  },
  {
    question: "Seseorang membangun rumah di mana keempat sisinya menghadap ke arah Selatan. Jika ada beruang lewat, apa warna beruang tersebut?",
    options: ["Cokelat", "Hitam", "Putih", "Madu"],
    answer: 2,
    desc: "Hanya di Kutub Utara kamu bisa membangun rumah yang semua sisinya menghadap ke Selatan. Beruang di Kutub Utara adalah Beruang Kutub (Putih)."
  },
  {
    question: "Ayah Mary memiliki 5 orang anak: Nana, Nene, Nini, Nono. Siapa nama anak yang kelima?",
    options: ["Nunu", "Nani", "Mary", "Nuna"],
    answer: 2,
    desc: "Baca kembali pertanyaannya: 'Ayah Mary'. Berarti Mary adalah salah satu anaknya."
  },
  {
    question: "Apa yang bisa mengisi seluruh ruangan tetapi tidak memakan ruang sedikit pun?",
    options: ["Udara", "Cahaya", "Asap", "Suara"],
    answer: 1,
    desc: "Cahaya memenuhi ruangan secara instan namun tidak memiliki massa fisik yang memakan tempat."
  },
  {
    question: "Jika kamu mengucapkanku, kamu akan memecahkanku. Siapakah aku?",
    options: ["Janji", "Gelas", "Keheningan", "Rahasia"],
    answer: 2,
    desc: "Ketika kamu bersuara (mengucapkannya), maka keheningan itu langsung hilang/pecah."
  },
  {
    question: "Seorang pria ditemukan tewas di padang pasir dengan tas punggung yang masih tertutup. Tidak ada jejak di sekitarnya. Apa isi tasnya?",
    options: ["Bom", "Air", "Parasut", "Peta"],
    answer: 2,
    desc: "Pria tersebut tewas karena parasut di dalam tas punggungnya gagal terbuka saat ia terjun."
  },
  {
    question: "Milikmu, tetapi orang lain lebih sering menggunakannya daripada kamu sendiri. Apakah itu?",
    options: ["Uang", "Nama", "Ponsel", "Kursi"],
    answer: 1,
    desc: "Orang lain lebih sering memanggil namamu daripada kamu menyebut namamu sendiri."
  },
  {
    question: "Apa yang diletakkan di atas meja, dipotong, tapi tidak pernah dimakan?",
    options: ["Kue", "Kertas", "Kartu Remi", "Kayu"],
    answer: 2,
    desc: "Dalam permainan kartu, tumpukan kartu akan dikocok lalu 'dipotong' (dibagi dua) sebelum dibagikan."
  },
  {
    question: "Sebutkan satu kata dalam Kamus Besar Bahasa Indonesia yang pengucapannya selalu 'Salah'?",
    options: ["Keliru", "Gagal", "Salah", "Dosa"],
    answer: 2,
    desc: "Secara harfiah, kata 'Salah' memang diucapkan 'Salah'."
  },
  {
    question: "Semakin banyak kamu mengambil darinya, semakin besar ia jadinya. Apakah itu?",
    options: ["Utang", "Lubang", "Waktu", "Ilmu"],
    answer: 1,
    desc: "Semakin banyak tanah yang kamu ambil, lubang tersebut akan semakin besar."
  },
  {
    question: "Apa yang lari tapi tidak punya kaki, dan punya mulut tapi tidak bisa bicara?",
    options: ["Angin", "Air Terjun", "Sungai", "Awan"],
    answer: 2,
    desc: "Sungai airnya mengalir/lari dan memiliki muara (mulut sungai), tapi ia bukan makhluk hidup."
  },
  {
    question: "Pria botak keluar rumah saat hujan deras tanpa payung, tapi tidak ada satu pun rambutnya yang basah. Kenapa?",
    options: ["Dia pakai topi", "Dia lari cepat", "Dia botak", "Dia berteduh"],
    answer: 2,
    desc: "Karena dia botak, dia tidak memiliki rambut yang bisa basah."
  },
  {
    question: "Apa yang bisa kamu tangkap tapi tidak bisa kamu lempar?",
    options: ["Angin", "Flu/Sakit", "Bayangan", "Waktu"],
    answer: 1,
    desc: "Kita bisa 'menangkap' flu (terjangkit penyakit), tapi itu bukan benda fisik yang bisa dilempar."
  },
  {
    question: "Apa yang naik tapi tidak pernah bisa turun?",
    options: ["Harga", "Asap", "Umur", "Balon"],
    answer: 2,
    desc: "Umur manusia akan selalu bertambah (naik) dan mustahil untuk berkurang."
  },
  {
    question: "Aku punya kunci tapi tak bisa buka pintu. Punya space tapi tak ada ruang. Siapa aku?",
    options: ["Gembok", "Keyboard", "Peta", "Hotel"],
    answer: 1,
    desc: "Keyboard memiliki tombol 'Keys' (Kunci), 'Space' (Spasi), dan 'Enter', tapi bukan bangunan fisik."
  }
];

let riddles = []; 
let currentIndex = 0;
let score = 0;
let canAnswer = true;

const progressText = document.getElementById("progress-text");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const explanationBox = document.getElementById("explanation-box");
const explanationText = document.getElementById("explanation-text");
const quizBox = document.getElementById("quiz-box");
const resultBox = document.getElementById("result-box");
const finalScoreEl = document.getElementById("final-score");
const evaluationText = document.getElementById("evaluation-text");

/* AUDIO - Jalur relatif ke folder yang sama */
const correctSound = new Audio('right.mp3');     
const wrongSound = new Audio('wrong.mp3');       
const finishSound = new Audio('winner.mp3');     

function backToHub() { window.location.href = '../../index.html'; }

function initGame() {
  currentIndex = 0;
  score = 0;
  // Mengambil 15 soal secara acak
  riddles = [...allRiddles].sort(() => Math.random() - 0.5).slice(0, 15);
  quizBox.classList.remove("hidden");
  resultBox.classList.add("hidden");
  loadQuestion();
}

function loadQuestion() {
  canAnswer = true;
  explanationBox.classList.add("hidden");
  optionsContainer.innerHTML = "";
  
  const current = riddles[currentIndex];
  progressText.textContent = `Tantangan ${currentIndex + 1} / ${riddles.length}`;
  questionText.textContent = current.question;
  
  current.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.textContent = opt;
    btn.classList.add("option-btn");
    btn.onclick = () => checkAnswer(idx, btn);
    optionsContainer.appendChild(btn);
  });
}

function checkAnswer(idx, btn) {
  if (!canAnswer) return;
  canAnswer = false;
  
  const current = riddles[currentIndex];
  const allBtns = optionsContainer.querySelectorAll(".option-btn");
  
  // Tampilkan box penjelasan logika
  explanationText.textContent = current.desc;
  explanationBox.classList.remove("hidden");

  if (idx === current.answer) {
    btn.classList.add("correct");
    score += Math.round(100 / riddles.length);
    correctSound.play().catch(e => console.log(e));
  } else {
    btn.classList.add("wrong");
    allBtns[current.answer].classList.add("correct");
    wrongSound.play().catch(e => console.log(e));
  }
}

function nextQuestion() {
  currentIndex++;
  if (currentIndex < riddles.length) {
    loadQuestion();
  } else {
    showResult();
  }
}

function showResult() {
  quizBox.classList.add("hidden");
  resultBox.classList.remove("hidden");
  finishSound.play().catch(e => console.log(e));

  const finalScore = score > 100 ? 100 : score;
  finalScoreEl.textContent = finalScore;
  
  if (finalScore === 100) evaluationText.textContent = "Logika Dewa! Kamu jenius sejati! 🧠🔥";
  else if (finalScore >= 70) evaluationText.textContent = "Hebat! Analisis kamu sangat tajam! ⚡";
  else evaluationText.textContent = "Jangan menyerah, asah lagi logikamu! 🔄";
}

function restartGame() { initGame(); }

initGame();