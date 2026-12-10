// Raccourci pour trouver un élément par son id
const $ = id => document.getElementById(id);

// ===== ONGLETS =====
document.querySelectorAll(".tab").forEach(tab => {
  tab.onclick = () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".page").forEach(p => p.hidden = true);
    tab.classList.add("active");
    $(tab.dataset.page).hidden = false;
  };
});

// ===== QUIZ =====
const questions = [
  { image: "images/exemple.jpg",   fake: true,  why: "Cette image a été créée par une IA." },
  { audio: "audios/audio1.aac",    fake: false, why: "Cet audio est un enregistrement vocal réel." },
  { image: "images/exemple3.jpeg", fake: false, why: "Cette photo est une véritable image de la célébrité." },
  { audio: "audios/audio2.mp3",    fake: true,  why: "Cette voix a été générée à partir d'un texte." },
  { image: "images/image3.jpg",    fake: true,  why: "Cette image a été créée par une IA." },
  { image: "images/image4.jpg",    fake: false, why: "Cette image est une photographie réelle." }
];

let index, score;

function startQuiz() {
  questions.sort(() => Math.random() - 0.5); // mélange les questions
  index = 0;
  score = 0;
  showQuestion();
}

function showQuestion() {
  const q = questions[index];

  $("counter").textContent = `Question ${index + 1} / ${questions.length}`;
  $("question").textContent = "Ce média est-il authentique ou généré par l'IA ?";
  $("media").innerHTML = q.image
    ? `<img src="${q.image}" alt="Image du quiz">`
    : `<audio controls src="${q.audio}"></audio>`;
  $("score").textContent = `${score} / ${questions.length}`;
  $("result").hidden = true;
  $("realBtn").disabled = false;
  $("fakeBtn").disabled = false;
  $("nextBtn").disabled = true;
}

function answer(saysFake) {
  const q = questions[index];
  const correct = saysFake === q.fake;
  if (correct) score++;

  $("result").textContent = (correct ? "Bonne réponse ! " : "Pas tout à fait. ") + q.why;
  $("result").hidden = false;
  $("score").textContent = `${score} / ${questions.length}`;
  $("realBtn").disabled = true;
  $("fakeBtn").disabled = true;
  $("nextBtn").disabled = false;
}

function nextQuestion() {
  index++;
  if (index < questions.length) {
    showQuestion();
  } else {
    $("question").textContent = `Quiz terminé ! Ton résultat : ${score} / ${questions.length}.`;
    $("media").innerHTML = "<strong>Bravo d’avoir participé !</strong>";
    $("result").hidden = true;
    $("nextBtn").disabled = true;
  }
}

$("realBtn").onclick = () => answer(false);
$("fakeBtn").onclick = () => answer(true);
$("nextBtn").onclick = nextQuestion;
$("restartBtn").onclick = startQuiz;

startQuiz();
