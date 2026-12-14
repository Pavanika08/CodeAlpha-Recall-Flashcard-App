
"use strict";

document.addEventListener("DOMContentLoaded", function () {

  const $ = id => document.getElementById(id);

  const subjects = [
    "Maths", "Physics", "Chemistry", "Biology",
    "Science", "Social Science", "SQL", "DBMS",
    "Python", "C", "C++", "MongoDB", "Java",
    "HTML & CSS", "Computer Networks"
  ];

  const icons = {
    "Maths": "➗",
    "Physics": "⚡",
    "Chemistry": "🧪",
    "Biology": "🧬",
    "Science": "🔬",
    "Social Science": "🌍",
    "SQL": "🗄️",
    "DBMS": "💾",
    "Python": "🐍",
    "C": "💻",
    "C++": "⚙️",
    "MongoDB": "🍃",
    "Java": "☕",
    "HTML & CSS": "🌐",
    "Computer Networks": "🌐"
  };

  const starterCards = [
    ["Maths", "What is 5 × 5?", "25"],
    ["Maths", "What is the square root of 81?", "9"],
    ["Physics", "What is the SI unit of force?", "Newton"],
    ["Physics", "What is the speed of light approximately?", "3 × 10^8 m/s"],
    ["Chemistry", "What is the chemical formula of water?", "H2O"],
    ["Chemistry", "What is the symbol of Gold?", "Au"],
    ["Biology", "What is the powerhouse of the cell?", "Mitochondria"],
    ["Biology", "What is the green pigment in plants?", "Chlorophyll"],
    ["Science", "Which planet is known as the Red Planet?", "Mars"],
    ["Science", "What gas do plants absorb?", "Carbon dioxide"],
    ["Social Science", "What is the capital of India?", "New Delhi"],
    ["Social Science", "How many continents are there?", "7"],
    ["SQL", "Which command retrieves data?", "SELECT"],
    ["SQL", "Which command adds a new row?", "INSERT"],
    ["DBMS", "What does DBMS stand for?", "Database Management System"],
    ["DBMS", "What is a primary key?", "A field that uniquely identifies a record"],
    ["Python", "Which keyword defines a function?", "def"],
    ["Python", "Which function displays output?", "print()"],
    ["C", "Which function is the starting point of a C program?", "main()"],
    ["C", "Which symbol ends a C statement?", "Semicolon (;)"],
    ["C++", "Which concept allows the same function name with different parameters?", "Function overloading"],
    ["C++", "Which keyword creates a class?", "class"],
    ["MongoDB", "What type of database is MongoDB?", "Document database"],
    ["MongoDB", "What format does MongoDB use to store documents?", "BSON"],
    ["Java", "Which keyword creates an object?", "new"],
    ["Java", "Which method is the starting point of Java?", "main()"],
    ["HTML & CSS", "What does HTML stand for?", "HyperText Markup Language"],
    ["HTML & CSS", "Which language styles web pages?", "CSS"],
    ["Computer Networks", "What does LAN stand for?", "Local Area Network"],
    ["Computer Networks", "What does IP stand for?", "Internet Protocol"]
  ];

  let users = JSON.parse(localStorage.getItem("recallUsers") || "[]");
  let currentUser = localStorage.getItem("recallCurrentUser") || "";
  let cards = JSON.parse(localStorage.getItem("recallCards") || "null");

  if (!Array.isArray(cards)) {
    cards = starterCards.map((item, i) => ({
      id: i + 1,
      subject: item[0],
      q: item[1],
      a: item[2]
    }));
  } else {
    starterCards.forEach((item, index) => {
      const exists = cards.some(card =>
        card.subject === item[0] && card.q === item[1]
      );

      if (!exists) {
        cards.push({
          id: Date.now() + index,
          subject: item[0],
          q: item[1],
          a: item[2]
        });
      }
    });
  }

  let authMode = "register";
  let currentSubject = "All";
  let currentIndex = 0;
  let editingIndex = -1;
  let quizCards = [];
  let quizIndex = 0;
  let correct = 0;
  let attempts = 0;
  let answered = false;

  function saveUsers() {
    localStorage.setItem("recallUsers", JSON.stringify(users));
  }

  function saveCards() {
    localStorage.setItem("recallCards", JSON.stringify(cards));
  }

  function getUser() {
    return users.find(user => user.email === currentUser);
  }

  function getUserCards() {
    return cards.filter(card => card.subject === currentSubject || currentSubject === "All");
  }

  function gradePoints() {
    return attempts ? Math.round((correct / attempts) * 100) / 10 : 0;
  }

  function showPage(page) {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    $(page).classList.add("active");

    document.querySelectorAll(".bottom-nav button").forEach(button => {
      button.classList.toggle("selected", button.dataset.page === page);
    });

    if (page === "home") updateHome();
    if (page === "profile") updateProfile();
    if (page === "explore") renderCard();
  }

  function showApp() {
    $("welcome").classList.add("hidden");
    $("auth").classList.add("hidden");
    $("app").classList.remove("hidden");
    showPage("home");
    updateHome();
    updateProfile();
  }

  function showAuth() {
    $("welcome").classList.add("hidden");
    $("app").classList.add("hidden");
    $("auth").classList.remove("hidden");
    setAuthMode("register");
  }

  function setAuthMode(mode) {
    authMode = mode;
    $("authHeading").textContent = mode === "register" ? "Create Account" : "Login";
    $("authButton").textContent = mode === "register" ? "Create Account" : "Login";
    $("registerFields").classList.toggle("hidden", mode === "login");
    $("switchAuth").textContent = mode === "register" ? "Login" : "Create Account";
    $("authMessage").textContent = "";
    $("switchAuth").parentElement.firstChild.textContent =
      mode === "register" ? "Already have an account? " : "New to Recall? ";
  }

  $("switchAuth").addEventListener("click", () => {
    setAuthMode(authMode === "register" ? "login" : "register");
  });

  $("authButton").addEventListener("click", () => {
    const email = $("email").value.trim().toLowerCase();
    const password = $("password").value;
    const name = $("name").value.trim();

    if (!email || !password || (authMode === "register" && !name)) {
      $("authMessage").textContent = "Please fill all required fields.";
      return;
    }

    if (authMode === "register") {
      if (users.some(user => user.email === email)) {
        $("authMessage").textContent = "Account already exists. Please login.";
        return;
      }

      users.push({
        name, email, password,
        age: "", phone: "", college: "", course: "", bio: ""
      });

      saveUsers();
    } else {
      const user = users.find(u => u.email === email && u.password === password);

      if (!user) {
        $("authMessage").textContent = "Incorrect email or password.";
        return;
      }
    }

    currentUser = email;
    localStorage.setItem("recallCurrentUser", currentUser);
    showApp();
  });

  function fillSubjectOptions() {
    $("subject").innerHTML = '<option value="All">All Subjects</option>';
    $("quizSubject").innerHTML = '<option value="All">All Subjects</option>';
    $("newSubject").innerHTML = "";

    subjects.forEach(subject => {
      const option = `<option value="${subject}">${subject}</option>`;
      $("subject").insertAdjacentHTML("beforeend", option);
      $("quizSubject").insertAdjacentHTML("beforeend", option);
      $("newSubject").insertAdjacentHTML("beforeend", option);
    });
  }

  function updateHome() {
    const user = getUser();
    if (!user) return;

    $("greeting").textContent = "Hello, " + user.name + " 👋";
    $("cardCount").textContent = cards.length;
    $("homeGradePoints").textContent = gradePoints().toFixed(1);

    $("subjectTiles").innerHTML = "";

    subjects.forEach(subject => {
      const count = cards.filter(card => card.subject === subject).length;
      const tile = document.createElement("button");
      tile.className = "subject-tile";
      tile.innerHTML = `<span>${icons[subject]}</span>${subject}<br><small>${count} cards</small>`;
      tile.addEventListener("click", () => {
        currentSubject = subject;
        currentIndex = 0;
        $("subject").value = subject;
        showPage("explore");
      });
      $("subjectTiles").appendChild(tile);
    });
  }

  function renderCard() {
    const list = getUserCards();
    $("flashcard").classList.remove("flipped");

    if (!list.length) {
      $("cardText").textContent = "No cards available";
      $("cardAnswer").textContent = "Add a flashcard to begin.";
      $("cardPosition").textContent = "0 / 0";
      return;
    }

    currentIndex = Math.max(0, Math.min(currentIndex, list.length - 1));
    const card = list[currentIndex];

    $("cardText").textContent = card.q;
    $("cardAnswer").textContent = card.a;
    $("cardPosition").textContent = `${currentIndex + 1} / ${list.length}`;
  }

  $("subject").addEventListener("change", () => {
    currentSubject = $("subject").value;
    currentIndex = 0;
    renderCard();
  });

  $("flashcard").addEventListener("click", () => {
    $("flashcard").classList.toggle("flipped");
  });

  $("previous").addEventListener("click", () => {
    const list = getUserCards();
    if (!list.length) return;
    currentIndex = (currentIndex - 1 + list.length) % list.length;
    renderCard();
  });

  $("next").addEventListener("click", () => {
    const list = getUserCards();
    if (!list.length) return;
    currentIndex = (currentIndex + 1) % list.length;
    renderCard();
  });

  function openEditor(editing) {
    const list = getUserCards();
    if (editing && !list.length) {
      alert("No flashcard to edit.");
      return;
    }

    editingIndex = editing ? cards.indexOf(list[currentIndex]) : -1;
    $("cardEditor").classList.remove("hidden");
    $("editorHeading").textContent = editing ? "Edit Flashcard" : "Add Flashcard";

    if (editing) {
      const card = cards[editingIndex];
      $("newSubject").value = card.subject;
      $("newQuestion").value = card.q;
      $("newAnswer").value = card.a;
    } else {
      $("newSubject").value = currentSubject === "All" ? "Maths" : currentSubject;
      $("newQuestion").value = "";
      $("newAnswer").value = "";
    }
  }

  $("addCard").addEventListener("click", () => openEditor(false));
  $("editCard").addEventListener("click", () => openEditor(true));

  $("cancelCard").addEventListener("click", () => {
    $("cardEditor").classList.add("hidden");
  });

  $("saveCard").addEventListener("click", () => {
    const subject = $("newSubject").value;
    const q = $("newQuestion").value.trim();
    const a = $("newAnswer").value.trim();

    if (!q || !a) {
      $("editorMessage").textContent = "Enter both question and answer.";
      return;
    }

    if (editingIndex >= 0) {
      cards[editingIndex].subject = subject;
      cards[editingIndex].q = q;
      cards[editingIndex].a = a;
    } else {
      cards.push({ id: Date.now(), subject, q, a });
    }

    saveCards();
    $("cardEditor").classList.add("hidden");
    currentSubject = subject;
    $("subject").value = subject;
    currentIndex = 0;
    renderCard();
    updateHome();
  });

  $("deleteCard").addEventListener("click", () => {
    const list = getUserCards();
    if (!list.length) return;

    const index = cards.indexOf(list[currentIndex]);
    if (confirm("Delete this flashcard?")) {
      cards.splice(index, 1);
      saveCards();
      currentIndex = 0;
      renderCard();
      updateHome();
    }
  });

  $("searchBox").addEventListener("input", () => {
    const query = $("searchBox").value.toLowerCase();
    $("results").innerHTML = "";

    cards.filter(card =>
      card.subject.toLowerCase().includes(query) ||
      card.q.toLowerCase().includes(query) ||
      card.a.toLowerCase().includes(query)
    ).forEach(card => {
      const item = document.createElement("div");
      item.className = "result-item";

      const heading = document.createElement("strong");
      heading.textContent = card.subject;
      const question = document.createElement("p");
      question.textContent = card.q;
      const answer = document.createElement("p");
      answer.textContent = "Answer: " + card.a;

      item.append(heading, question, answer);
      item.addEventListener("click", () => {
        currentSubject = card.subject;
        $("subject").value = card.subject;
        currentIndex = getUserCards().indexOf(card);
        showPage("explore");
      });

      $("results").appendChild(item);
    });
  });

  function startQuiz() {
    const selected = $("quizSubject").value;
    quizCards = cards.filter(card => selected === "All" || card.subject === selected);

    if (!quizCards.length) {
      $("quizQuestion").textContent = "No questions available.";
      return;
    }

    quizCards = [...quizCards].sort(() => Math.random() - 0.5);
    quizIndex = 0;
    showQuizQuestion();
  }

  function showQuizQuestion() {
    if (!quizCards.length) return;

    const card = quizCards[quizIndex % quizCards.length];
    $("quizQuestion").textContent = card.q;
    $("quizAnswer").value = "";
    $("feedback").textContent = "";
    $("correctAnswer").textContent = "";
    answered = false;
  }

  function playTone(isCorrect) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;

      const context = new AudioContext();
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.frequency.value = isCorrect ? 880 : 220;
      gain.gain.value = 0.08;
      oscillator.start();
      oscillator.stop(context.currentTime + 0.2);
      oscillator.onended = () => context.close();
    } catch (error) {
      console.log("Audio unavailable");
    }
  }

  function celebrate() {
    const symbols = ["✨", "⭐", "🌟", "💫", "🎉"];

    for (let i = 0; i < 65; i++) {
      const sparkle = document.createElement("span");
      sparkle.className = "sparkle";
      sparkle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      sparkle.style.left = Math.random() * 100 + "vw";
      sparkle.style.animationDelay = Math.random() * 0.7 + "s";
      $("sparkles").appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 3000);
    }
  }

  $("checkAnswer").addEventListener("click", () => {
    if (answered || !quizCards.length) return;

    const card = quizCards[quizIndex % quizCards.length];
    const userAnswer = $("quizAnswer").value.trim().toLowerCase();
    const correctAnswer = card.a.trim().toLowerCase();

    if (!userAnswer) {
      $("feedback").textContent = "Please enter an answer first.";
      return;
    }

    attempts++;
    answered = true;

    if (userAnswer === correctAnswer) {
      correct++;
      $("feedback").textContent = "Correct! Amazing work! 🎉";
      $("feedback").style.color = "green";
      playTone(true);
      celebrate();
    } else {
      $("feedback").textContent = "Not quite! Keep learning.";
      $("feedback").style.color = "crimson";
      playTone(false);
    }

    $("correctAnswer").textContent = "Correct answer: " + card.a;
    updateProfile();
    $("grade").textContent = "Grade Points: " + gradePoints().toFixed(1);
    $("homeGradePoints").textContent = gradePoints().toFixed(1);
  });

  $("nextQuiz").addEventListener("click", () => {
    if (!quizCards.length) {
      startQuiz();
      return;
    }
    quizIndex++;
    showQuizQuestion();
  });

  $("quizSubject").addEventListener("change", startQuiz);

  function updateProfile() {
    const user = getUser();
    if (!user) return;

    $("profileAvatar").textContent = user.name.charAt(0).toUpperCase();
    $("profileDisplayName").textContent = user.name;
    $("profileGradePoints").textContent = "Grade Points: " + gradePoints().toFixed(1);
    $("profileCorrectAnswers").textContent = "Correct Answers: " + correct;
    $("profileAttempts").textContent = "Attempts: " + attempts;

    $("profileNameInput").value = user.name;
    $("profileEmailInput").value = user.email;
    $("profileAgeInput").value = user.age || "";
    $("profilePhoneInput").value = user.phone || "";
    $("profileCollegeInput").value = user.college || "";
    $("profileCourseInput").value = user.course || "";
    $("profileBioInput").value = user.bio || "";
  }

  $("saveProfile").addEventListener("click", () => {
    const user = getUser();
    if (!user) return;

    const newEmail = $("profileEmailInput").value.trim().toLowerCase();

    if (!newEmail) {
      $("profileMessage").textContent = "Email cannot be empty.";
      return;
    }

    if (users.some(u => u.email === newEmail && u !== user)) {
      $("profileMessage").textContent = "This email is already in use.";
      return;
    }

    user.name = $("profileNameInput").value.trim() || user.name;
    user.email = newEmail;
    user.age = $("profileAgeInput").value;
    user.phone = $("profilePhoneInput").value;
    user.college = $("profileCollegeInput").value;
    user.course = $("profileCourseInput").value;
    user.bio = $("profileBioInput").value;

    currentUser = newEmail;
    localStorage.setItem("recallCurrentUser", currentUser);
    saveUsers();
    updateProfile();
    updateHome();
    $("profileMessage").textContent = "Profile saved successfully!";
  });

  $("shareButton").addEventListener("click", async () => {
    const user = getUser();
    const message = `I am learning with Recall! I have ${cards.length} flashcards and ${gradePoints().toFixed(1)} grade points.`;

    if (navigator.share) {
      try {
        await navigator.share({ title: "My Recall Progress", text: message });
      } catch (error) {
        console.log("Share cancelled");
      }
    } else if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(message);
        alert("Progress copied! You can share it now.");
      } catch (error) {
        alert(message);
      }
    } else {
      alert(message);
    }
  });

  $("startLearning").addEventListener("click", () => {
    currentSubject = "All";
    $("subject").value = "All";
    currentIndex = 0;
    showPage("explore");
  });

  document.querySelectorAll(".bottom-nav button").forEach(button => {
    button.addEventListener("click", () => {
      const page = button.dataset.page;
      showPage(page);
      if (page === "quiz") startQuiz();
    });
  });

  $("logout").addEventListener("click", () => {
    localStorage.removeItem("recallCurrentUser");
    currentUser = "";
    correct = 0;
    attempts = 0;
    showAuth();
  });

  fillSubjectOptions();
  saveCards();

  // Open app or login after the welcome screen.
  setTimeout(() => {
    if (currentUser && getUser()) {
      showApp();
    } else {
      showAuth();
    }
  }, 1000);

});
