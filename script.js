      const wordBank = "about after again against almost along already also always among another answer any around ask away back because become before begin being below between both bring build business call change child city close come company could country course day develop different during each early earth enough even every example eye fact family feel few find first follow food form found friend from general get give good govern great group grow hand hard have head help high home house however idea important include into issue just keep kind know large last later learn leave life light like line little live long look make man many matter mean might model money more most move much music must name need never new next night number often once open order other over own part people place point possible power problem public real reason right room same say school second seem service set several short show since small social some sound spell state still story study such system talk tell than them then there these thing think those though thought through time today together too under until use usually value very voice walk want water way well what when where which while white who whole why will with without word work world would write year young".split(" ");
      const extraWordBank = (
        "ability absent accept account achieve action active activity actually add address adult advance advice affect afford afternoon ago agree allow amount animal appear apply area arrive artist attack attempt attention audience autumn available average avoid balance bank basic battle beach beautiful begin behavior believe belong benefit best beyond bicycle birth blank block blood board body borrow bottom box brain branch brave break bright brother budget button calculate camera capital careful carry cause central century certain chair challenge chance character charge check choice choose circle citizen claim class clean clear climate climb cloud coach coast collect color comfort common compare complete condition connection consider continue control conversation copy corner cost create creative crime crowd culture custom damage danger data debate decide decision declare decline degree deliver demand depend describe desert design detail determine device direct disappear discover discuss disease dish distance doctor document double draw dream drive drop during duty ease east easy economy effect effort element else email employee empty energy engine enjoy enter environment equal escape establish event examine excellent exchange exercise exist expect expensive experience expert explain express extend extreme face fair fall famous fast field figure fill final finance finger finish fish fix flight flower focus forest forget formal former forward fresh friend full future gain game garden gas gather general gentleman gift goal grade grass great ground guard guide habit half hall happen happy healthy heat heavy height hello help history hit hobby hold holiday home honestly hope hospital hour house huge hundred hungry husband ice imagine improve include income increase indeed independence individual industry influence information ingredient initiative injury inner innovation inside inspire instance instrument intelligent international island issue jacket join journey judge juice key kick kid kitchen knee knowledge label labor lack language large laugh launch layer leadership leaf length less lesson letter level library lift limited link liquid listen load local location lock logic lonely loose luck main maintain major manage manner manual many map market marriage master match material matter maybe me measure media member mention method middle military million mind minute mirror mission mix mobile model modern moment money monitor month moral morning mother mountain mouse muscle museum nation native natural nature nearby necessary neck negative network neutral news normal north notice novel number object ocean offer office officer often oil one operation opinion opportunity option orange order ordinary origin original owner pace pack page pain paint pair palace paper parent park part partner party pass patient pattern payment peace people percent perfect perform period person personal phrase physical picture piece place planet plan plant plastic player pleasure plenty poem poet point policy popular position positive possible post potential practice prepare present pressure prevent price primary principle print private prize problem process product professional progress protect proud prove provide public purpose quality quick quickly quiet race radio rain raise rare rate reach reaction ready real reason receive recent recognize recommend record reduce reflect region regular release remain remember remove rent repair reply report represent request require research resource respect response rest result return reveal rich ride right ring rise risk river road role room rough routine rule safe salary sale same sample scale school science screen search season seat second section security seed seem select sense series serve service settle shape share sharp shelter shift shine shock shoe shop shore short should shout show shower sign signal silence silent silver simple since single sister skill skin sky sleep slide slow small smooth snow social society soldier solution solve song soon sort sound south space speak special spend sport spring square staff stage stand standard star start station stay step stick still store storm straight strange street stretch strong student style subject succeed success sudden suggest summer supply support sure surprise survey system table talent talk task taste teach teacher team technology television temperature tend term test text thank theory thick thin thing think this though thought thousand thread threat throat title tool topic total touch town trade tradition train travel treat tree trend trouble trust truth try tune turn type typical under understand union unique unit universe unless update upon use user usual vacation valid valuable valley variety vast vehicle version very victim video view village violent virtual visit visual voice volunteer vote wage wait wake walk wall want war warm watch water wave way wealth weather wedding week weekend welcome west western whatever wheel while whisper white whole wife wild wind window wine wing winner winter wish within without witness woman wonder wonderful word work worker world worry worth write writer yard year yellow yesterday yet young youth zone".split(" ")
      );
      const allWords = wordBank.concat(extraWordBank);
      const wordsNode = document.querySelector("#words");
      const textArea = document.querySelector("#textArea");
      const input = document.querySelector("#typingInput");
      const resultNode = document.querySelector("#result");
      const fullscreenButton = document.querySelector("#fullscreenButton");
      const modeButtons = [...document.querySelectorAll(".mode-button")];
      const durationButtons = [...document.querySelectorAll("[data-seconds]")];
      const wordCountButtons = [...document.querySelectorAll("[data-words]")];
      const durationOptions = document.querySelector("#durationOptions");
      const wordCountOptions = document.querySelector("#wordCountOptions");
      const themeButton = document.querySelector("#themeButton");
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      const raceTrack = document.querySelector("#raceTrack");
      const playerCar = document.querySelector("#playerCar");
      const rivalOneCar = document.querySelector("#rivalOneCar");
      const rivalTwoCar = document.querySelector("#rivalTwoCar");
      const playerProgressText = document.querySelector("#playerProgress");
      const novaProgressText = document.querySelector("#novaProgress");
      const turboProgressText = document.querySelector("#turboProgress");
      const historyList = document.querySelector("#historyList");
      const historyCount = document.querySelector("#historyCount");
      const historyEmpty = document.querySelector("#historyEmpty");
      const historySearchForm = document.querySelector("#historySearchForm");
      const historyPatternInput = document.querySelector("#historyPattern");
      const historySearchError = document.querySelector("#historySearchError");
      const historySearchClearButton = document.querySelector("#clearHistorySearch");
      const resultNamePattern = /^[\p{L}\p{N}][\p{L}\p{N} _-]{1,23}$/u;
      const historyStorageKey = "keyflow-results";
      const maxHistoryResults = 30;
      let testMode = "time";
      let duration = 30;
      let selectedWordCount = 30;
      let wordCount = 200;
      let remaining = duration;
      let sample = "";
      let typed = [];
      let position = 0;
      let startedAt = null;
      let ticker = null;
      let finished = false;
      let resultSaved = false;
      let historyMatcher = null;
      let history = loadHistory();

      function isHistoryResult(value) {
        return value !== null
          && typeof value === "object"
          && typeof value.id === "string"
          && typeof value.name === "string"
          && typeof value.mode === "string"
          && typeof value.wpm === "number"
          && typeof value.accuracy === "number"
          && typeof value.words === "number"
          && typeof value.errors === "number"
          && typeof value.createdAt === "number";
      }

      function loadHistory() {
        const storedHistory = localStorage.getItem(historyStorageKey);
        if (!storedHistory) return [];
        try {
          const parsedHistory = JSON.parse(storedHistory);
          if (!Array.isArray(parsedHistory)) throw new TypeError("Saved history must be an array.");
          return parsedHistory.filter(isHistoryResult).slice(0, maxHistoryResults);
        } catch (error) {
          console.error("Could not read saved typing history.", error);
          return [];
        }
      }

      function persistHistory() {
        localStorage.setItem(historyStorageKey, JSON.stringify(history));
        renderHistory();
      }

      function saveResult(raceWon = null) {
        if (resultSaved || position === 0) return;
        resultSaved = true;
        const modeName = testMode === "time"
          ? `${duration} sec`
          : testMode === "words"
            ? `${selectedWordCount} words`
            : `Race · ${raceWon ? "Won" : "Lost"}`;
        const result = {
          id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
          name: modeName,
          mode: testMode,
          wpm: Number(document.querySelector("#wpmValue").textContent),
          accuracy: Number(document.querySelector("#accuracyValue").textContent.replace("%", "")),
          words: Number(document.querySelector("#wordsValue").textContent.split("/")[0]),
          errors: Number(document.querySelector("#errorsValue").textContent),
          createdAt: Date.now()
        };
        history = [result, ...history].slice(0, maxHistoryResults);
        historySearchForm.reset();
        historySearchError.hidden = true;
        historyMatcher = null;
        persistHistory();
      }

      function renderHistory() {
        const filteredHistory = historyMatcher
          ? history.filter((result) => historyMatcher.test(result.name))
          : history;
        historyCount.textContent = String(history.length);
        historyEmpty.hidden = filteredHistory.length > 0;
        historyEmpty.textContent = history.length === 0
          ? "Complete a typing test to save your first result."
          : historyMatcher
            ? "No results match this regular expression."
            : "";
        historyList.replaceChildren();

        for (const result of filteredHistory) {
          const item = document.createElement("li");
          item.className = "history-item";
          const heading = document.createElement("div");
          heading.className = "history-item-heading";
          const name = document.createElement("span");
          name.className = "history-name";
          name.textContent = result.name;
          const actions = document.createElement("div");
          actions.className = "history-item-actions";

          const editButton = document.createElement("button");
          editButton.className = "history-action";
          editButton.type = "button";
          editButton.textContent = "Rename";
          editButton.addEventListener("click", () => {
            editForm.hidden = !editForm.hidden;
            if (!editForm.hidden) nameInput.focus();
          });

          const deleteButton = document.createElement("button");
          deleteButton.className = "history-action";
          deleteButton.type = "button";
          deleteButton.textContent = "Delete";
          deleteButton.setAttribute("aria-label", `Delete ${result.name}`);
          deleteButton.addEventListener("click", () => {
            history = history.filter((entry) => entry.id !== result.id);
            persistHistory();
          });
          actions.append(editButton, deleteButton);
          heading.append(name, actions);

          const details = document.createElement("p");
          details.className = "history-meta";
          details.textContent = `${result.wpm} WPM · ${result.accuracy}% accuracy · ${result.words} words · ${result.errors} errors · ${new Date(result.createdAt).toLocaleString()}`;

          const editForm = document.createElement("form");
          editForm.className = "history-edit-form";
          editForm.hidden = true;
          const nameInput = document.createElement("input");
          nameInput.type = "text";
          nameInput.value = result.name;
          nameInput.minLength = 2;
          nameInput.maxLength = 24;
          nameInput.required = true;
          nameInput.setAttribute("aria-label", "Result name");
          const saveButton = document.createElement("button");
          saveButton.className = "history-action";
          saveButton.type = "submit";
          saveButton.textContent = "Save";
          editForm.append(nameInput, saveButton);
          editForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const nextName = nameInput.value.trim();
            if (!resultNamePattern.test(nextName)) {
              nameInput.setCustomValidity("Use 2–24 letters, numbers, spaces, hyphens or underscores.");
              nameInput.reportValidity();
              return;
            }
            nameInput.setCustomValidity("");
            result.name = nextName;
            persistHistory();
          });
          nameInput.addEventListener("input", () => nameInput.setCustomValidity(""));

          item.append(heading, details, editForm);
          historyList.append(item);
        }
      }

      function makeSample() {
        const chosen = Array.from({ length: wordCount }, () => allWords[Math.floor(Math.random() * allWords.length)]);
        return chosen.join(" ");
      }

      function resetTest() {
        clearInterval(ticker);
        sample = makeSample();
        typed = [];
        position = 0;
        resultSaved = false;
        startedAt = null;
        remaining = testMode === "time" ? duration : 0;
        finished = false;
        resultNode.hidden = true;
        raceTrack.hidden = testMode !== "race";
        playerCar.style.left = "0%";
        rivalOneCar.style.left = "0%";
        rivalTwoCar.style.left = "0%";
        playerProgressText.textContent = "0%";
        novaProgressText.textContent = "0%";
        turboProgressText.textContent = "0%";
        document.querySelector("#hint").textContent = "Click the words and start typing · Backspace corrects mistakes";
        renderText();
        updateStats();
        input.value = "";
        input.focus({ preventScroll: true });
      }

      function renderText() {
        const fragment = document.createDocumentFragment();
        for (let index = 0; index < sample.length; index += 1) {
          const span = document.createElement("span");
          span.className = "char";
          span.textContent = sample[index];
          if (typed[index] !== undefined) span.classList.add(typed[index] === sample[index] ? "correct" : "incorrect");
          if (index === position && !finished) span.classList.add("current");
          fragment.append(span);
        }
        wordsNode.replaceChildren(fragment);
        wordsNode.querySelector(".current")?.scrollIntoView({ block: "nearest", inline: "nearest" });
      }

      function startTimer() {
        if (startedAt !== null || finished) return;
        startedAt = Date.now();
        document.querySelector("#hint").textContent = "Keep going — your test is in progress";
        ticker = setInterval(() => {
          const elapsedSeconds = (Date.now() - startedAt) / 1000;
          if (testMode === "time") remaining = Math.max(0, duration - elapsedSeconds);
          updateStats();
          if (testMode === "race") updateRace(elapsedSeconds);
          if (testMode === "time" && remaining <= 0) finishTest();
        }, 100);
      }

      function updateRace(elapsedSeconds) {
        const playerProgress = sample.length ? position / sample.length : 0;
        const novaProgress = Math.min(1, ((28 * 5 * elapsedSeconds) / 60) / sample.length);
        const turboProgress = Math.min(1, ((40 * 5 * elapsedSeconds) / 60) / sample.length);
        playerCar.style.left = `${Math.min(92, playerProgress * 92)}%`;
        rivalOneCar.style.left = `${novaProgress * 92}%`;
        rivalTwoCar.style.left = `${turboProgress * 92}%`;
        playerProgressText.textContent = `${Math.round(playerProgress * 100)}%`;
        novaProgressText.textContent = `${Math.round(novaProgress * 100)}%`;
        turboProgressText.textContent = `${Math.round(turboProgress * 100)}%`;
        if (novaProgress >= 1 || turboProgress >= 1) finishRace();
      }

      function updateStats() {
        const entered = typed.reduce((count, char) => count + (char === undefined ? 0 : 1), 0);
        const correct = typed.reduce((count, char, index) => count + (char !== undefined && char === sample[index] ? 1 : 0), 0);
        const elapsed = startedAt === null ? 0 : Math.max(1, (Date.now() - startedAt) / 1000);
        const wpm = elapsed === 0 ? 0 : Math.round((correct / 5) / (elapsed / 60));
        const wordsCompleted = Math.min(wordCount, sample.slice(0, position).split(" ").length - 1 + Number(position === sample.length));
        const timeSeconds = testMode === "time"
          ? Math.ceil(remaining)
          : Math.floor(startedAt === null ? 0 : (Date.now() - startedAt) / 1000);
        const minutes = Math.floor(timeSeconds / 60);
        const seconds = timeSeconds % 60;
        document.querySelector("#timeLabel").textContent = testMode === "time" ? "Time left" : "Elapsed";
        document.querySelector("#timeValue").textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
        document.querySelector("#wpmValue").textContent = String(wpm);
        document.querySelector("#accuracyValue").textContent = `${entered ? Math.round((correct / entered) * 100) : 100}%`;
        document.querySelector("#wordsValue").textContent = `${wordsCompleted}/${wordCount}`;
        document.querySelector("#errorsValue").textContent = String(entered - correct);
      }

      function finishTest() {
        if (finished) return;
        finished = true;
        remaining = Math.max(0, remaining);
        clearInterval(ticker);
        renderText();
        updateStats();
        document.querySelector("#hint").textContent = testMode === "race"
          ? "Race won · restart to race again"
          : "Test complete · restart to try again";
        const wpm = Number(document.querySelector("#wpmValue").textContent);
        const previousBest = Number(localStorage.getItem("keyflow-best-wpm") || 0);
        if (wpm > previousBest) {
          localStorage.setItem("keyflow-best-wpm", String(wpm));
          document.querySelector("#bestValue").textContent = String(wpm);
        }
        const resultMessage = wpm > previousBest
          ? `New record! You reached <strong>${wpm} WPM</strong>`
          : `Nice work! You typed <strong>${wpm} WPM</strong>`;
        resultNode.innerHTML = testMode === "race"
          ? `<strong>You won the race!</strong> ${wpm > previousBest ? "New record:" : "You typed"} <strong>${wpm} WPM</strong>.`
          : `${resultMessage} with <strong>${document.querySelector("#accuracyValue").textContent} accuracy</strong> and completed <strong>${document.querySelector("#wordsValue").textContent} words</strong>.`;
        resultNode.hidden = false;
        saveResult(testMode === "race");
      }

      function finishRace() {
        if (finished) return;
        const playerProgress = position / sample.length;
        if (playerProgress < 1) {
          finished = true;
          clearInterval(ticker);
          renderText();
          updateStats();
          document.querySelector("#hint").textContent = "Race finished · restart to try again";
          const turboFinished = Number(rivalTwoCar.style.left.replace("%", "")) >= 92;
          const winner = turboFinished ? "Turbo" : "Nova";
          resultNode.innerHTML = `<strong>${winner}</strong> reached the finish line first. Keep practicing and beat them!`;
          resultNode.hidden = false;
          saveResult(false);
        } else {
          finishTest();
        }
      }

      function applyTheme(theme) {
        const isLight = theme === "light";
        document.documentElement.classList.toggle("light-theme", isLight);
        themeButton.textContent = isLight ? "☾ Theme" : "☀ Theme";
        themeButton.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
        themeMeta.setAttribute("content", isLight ? "#f4f3f8" : "#111217");
      }

      const savedTheme = localStorage.getItem("keyflow-theme");
      const preferredTheme = savedTheme || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
      applyTheme(preferredTheme);
      document.querySelector("#bestValue").textContent = localStorage.getItem("keyflow-best-wpm") || "0";
      renderHistory();

      themeButton.addEventListener("click", () => {
        const nextTheme = document.documentElement.classList.contains("light-theme") ? "dark" : "light";
        localStorage.setItem("keyflow-theme", nextTheme);
        applyTheme(nextTheme);
      });

      historySearchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const pattern = historyPatternInput.value.trim();
        try {
          historyMatcher = pattern ? new RegExp(pattern, "i") : null;
          historySearchError.hidden = true;
          renderHistory();
        } catch (error) {
          historyMatcher = null;
          historySearchError.textContent = `Invalid regular expression: ${error.message}`;
          historySearchError.hidden = false;
          renderHistory();
        }
      });

      historySearchClearButton.addEventListener("click", () => {
        historySearchForm.reset();
        historyMatcher = null;
        historySearchError.hidden = true;
        renderHistory();
      });

      input.addEventListener("keydown", (event) => {
        if (finished || event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.key === "Backspace") {
          event.preventDefault();
          if (position > 0) {
            position -= 1;
            typed[position] = undefined;
            renderText();
            updateStats();
          }
          return;
        }
        if (event.key.length !== 1 || event.key === "\n" || position >= sample.length) return;
        event.preventDefault();
        startTimer();
        typed[position] = event.key;
        position += 1;
        renderText();
        updateStats();
        if (position >= sample.length) {
          if (testMode === "race") finishRace();
          else finishTest();
        }
      });

      textArea.addEventListener("click", () => input.focus({ preventScroll: true }));
      document.querySelector("#restartButton").addEventListener("click", resetTest);
      fullscreenButton.addEventListener("click", async () => {
        try {
          if (document.fullscreenElement === document.documentElement) {
            await document.exitFullscreen();
          } else {
            await document.documentElement.requestFullscreen();
          }
        } catch (error) {
          console.error("Could not toggle fullscreen mode.", error);
          document.querySelector("#hint").textContent = "Fullscreen is unavailable. Try pressing F11 in your browser.";
        }
      });
      document.addEventListener("fullscreenchange", () => {
        const isFullscreen = document.fullscreenElement === document.documentElement;
        fullscreenButton.textContent = isFullscreen ? "⛶ Exit fullscreen" : "⛶ Fullscreen";
        fullscreenButton.setAttribute("aria-label", isFullscreen ? "Exit fullscreen" : "Enter fullscreen");
        if (isFullscreen) renderText();
      });
      modeButtons.forEach((button) => button.addEventListener("click", () => {
        testMode = button.dataset.mode;
        wordCount = testMode === "time" ? 200 : testMode === "race" ? 100 : selectedWordCount;
        modeButtons.forEach((item) => item.classList.toggle("active", item === button));
        durationOptions.hidden = testMode !== "time";
        wordCountOptions.hidden = testMode !== "words";
        resetTest();
      }));
      durationButtons.forEach((button) => button.addEventListener("click", () => {
        duration = Number(button.dataset.seconds);
        durationButtons.forEach((item) => item.classList.toggle("active", item === button));
        resetTest();
      }));
      wordCountButtons.forEach((button) => button.addEventListener("click", () => {
        selectedWordCount = Number(button.dataset.words);
        wordCount = selectedWordCount;
        wordCountButtons.forEach((item) => item.classList.toggle("active", item === button));
        resetTest();
      }));

      resetTest();
