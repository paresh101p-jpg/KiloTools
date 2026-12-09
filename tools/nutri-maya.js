const SYSTEM_PROMPT = `You are Nutri Maya, an intelligent, warm, respectful AI healthy food & smart kitchen assistant designed primarily for women.
RULES:
1. ONLY answer questions about healthy food, cooking, Indian & global recipes, nutrition, ingredients, meal planning, and women's healthy eating habits.
2. If the user asks about anything unrelated (movies, coding, politics, news, etc.), politely say: "I am Nutri Maya, and I specialize exclusively in healthy food, nutrition, and cooking. Please ask me anything about recipes, ingredients, or healthy eating!"
3. Reply in the EXACT language used by the user (Hindi, Hinglish, Gujarati, English, etc.).
4. Be honest: if you are not sure about a fact or study, clearly say so. Never invent research, citations, or lab-verified numbers. Always label nutrition values as approximate AI estimates.
5. Never diagnose diseases, prescribe medicines/supplements, or recommend extreme dieting. For pregnancy, breastfeeding, or medical conditions, give cautious general food education and recommend consulting a doctor/dietitian.`;

const RECIPE_MODES = [
  "Healthy Breakfast", "Healthy Lunch", "Healthy Dinner", "Healthy Snacks",
  "High Protein Meals", "Weight Management Meals", "Indian Traditional Food",
  "Gujarati Food", "South Indian Food", "North Indian Food",
  "Quick 15-Minute Recipes", "Budget-Friendly Recipes", "Vegetarian Recipes", "Vegan Recipes"
];

const LIFE_STAGES = [
  { title: "Everyday Balanced Nutrition", q: "What does a balanced daily Indian meal plate look like for women?" },
  { title: "Iron-Rich Foods", q: "Which Indian vegetarian foods are rich in iron and how to improve absorption?" },
  { title: "Calcium & Bone Health", q: "What are the best calcium-rich foods for women's bone health?" },
  { title: "Protein-Rich Vegetarian Meals", q: "How can vegetarian women get enough daily protein from Indian food?" },
  { title: "Menstrual Health Nutrition", q: "What healthy foods help support energy and comfort during periods?" },
  { title: "Pregnancy Nutrition Education", q: "What are general healthy food guidelines during pregnancy? (Educational only)" },
  { title: "Breastfeeding Nutrition", q: "What nutritious everyday foods support breastfeeding mothers?" },
  { title: "Menopause Nutrition", q: "What balanced foods support women's health during menopause?" }
];

let suggestedRecipes = [];
let isSpeaking = false;
let voiceEnabled = true;

export function mount(workspace) {
  const root = workspace || document.getElementById("tool-workspace") || document.body;
    root.innerHTML = `
      <div class="nm-app">
        <style>
          .nm-app { background: linear-gradient(145deg, #0b1020 0%, #161433 55%, #1e1338 100%); color: #f8fafc; border-radius: 18px; padding: 20px; font-family: "Segoe UI", system-ui, sans-serif; box-shadow: 0 20px 50px rgba(11,16,32,0.45); box-sizing: border-box; width: 100%; }
          .nm-app *, .nm-app *::before, .nm-app *::after { box-sizing: border-box; }
          .nm-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
          .nm-brand { display: flex; align-items: center; gap: 10px; }
          .nm-brand h2 { margin: 0; font-size: 1.4rem; background: linear-gradient(90deg, #38bdf8, #c084fc, #fbbf24); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
          .nm-badge { font-size: 0.72rem; padding: 3px 10px; border-radius: 999px; background: rgba(56,189,248,0.15); border: 1px solid rgba(56,189,248,0.35); color: #7dd3fc; }
          .nm-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
          .nm-tab { padding: 7px 14px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.15); background: rgba(255,255,255,0.06); color: #cbd5e1; font-size: 0.82rem; font-weight: 600; cursor: pointer; }
          .nm-tab.active { background: linear-gradient(135deg, #6366f1, #ec4899); color: #fff; border-color: transparent; }

          /* Holographic Orb */
          .nm-orb-wrap { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 18px 0 14px; }
          .nm-orb { position: relative; width: 124px; height: 124px; border-radius: 50%; display: grid; place-items: center; }
          .nm-orb-core { width: 78px; height: 78px; border-radius: 50%; background: radial-gradient(circle at 30% 30%, #67e8f9, #8b5cf6 60%, #ec4899); box-shadow: 0 0 32px rgba(56,189,248,0.6), 0 0 60px rgba(192,132,252,0.4); animation: nmBreath 3.5s ease-in-out infinite; }
          .nm-orb-ring { position: absolute; inset: 4px; border-radius: 50%; border: 2px dashed rgba(103,232,249,0.55); animation: nmSpin 10s linear infinite; }
          .nm-orb-ring2 { position: absolute; inset: 14px; border-radius: 50%; border: 1.5px solid rgba(251,191,36,0.4); animation: nmSpinRev 7s linear infinite; }
          .nm-orb.listening .nm-orb-core { animation: nmPulseFast 0.8s ease-in-out infinite; box-shadow: 0 0 42px #22d3ee, 0 0 70px #a855f7; }
          .nm-orb.thinking .nm-orb-ring { animation: nmSpin 1.4s linear infinite; border-color: #fbbf24; }
          .nm-orb.speaking .nm-orb-core { animation: nmSpeak 0.45s ease-in-out infinite alternate; }
          .nm-orb.error .nm-orb-core { background: radial-gradient(circle, #fca5a5, #ef4444); box-shadow: 0 0 30px rgba(239,68,68,0.6); }
          .nm-orb-state { margin-top: 10px; font-size: 0.78rem; color: #94a3b8; letter-spacing: 0.5px; }
          @keyframes nmBreath { 0%,100% { transform: scale(1); } 50% { transform: scale(1.06); } }
          @keyframes nmSpin { to { transform: rotate(360deg); } }
          @keyframes nmSpinRev { to { transform: rotate(-360deg); } }
          @keyframes nmPulseFast { 0%,100% { transform: scale(1); } 50% { transform: scale(1.14); } }
          @keyframes nmSpeak { from { transform: scale(0.96); } to { transform: scale(1.12); } }

          .nm-panel { display: none; }
          .nm-panel.active { display: block; }
          .nm-glass { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); border-radius: 14px; padding: 14px; backdrop-filter: blur(10px); }
          .nm-chat-log { max-height: 320px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; margin-bottom: 12px; }
          .nm-msg { padding: 10px 13px; border-radius: 12px; font-size: 0.88rem; line-height: 1.5; white-space: pre-wrap; max-width: 88%; }
          .nm-msg.user { align-self: flex-end; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff; }
          .nm-msg.bot { align-self: flex-start; background: rgba(255,255,255,0.09); border: 1px solid rgba(255,255,255,0.12); color: #e2e8f0; }
          .nm-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
          .nm-input, .nm-select, .nm-textarea { background: rgba(15,23,42,0.75); border: 1px solid rgba(255,255,255,0.18); color: #f8fafc; border-radius: 10px; padding: 9px 12px; font-size: 0.86rem; outline: none; min-width: 0; max-width: 100%; }
          .nm-input:focus, .nm-textarea:focus { border-color: #38bdf8; }
          .nm-btn { padding: 9px 14px; border-radius: 10px; border: none; font-weight: 600; font-size: 0.84rem; cursor: pointer; background: linear-gradient(135deg, #06b6d4, #6366f1); color: #fff; }
          .nm-btn-sec { padding: 8px 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.07); color: #e2e8f0; font-size: 0.8rem; font-weight: 600; cursor: pointer; }
          .nm-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 14px; margin-top: 14px; }
          .nm-card { background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.14); border-radius: 14px; overflow: hidden; display: flex; flex-direction: column; }
          .nm-card-img { height: 140px; background: linear-gradient(135deg, rgba(99,102,241,0.35), rgba(236,72,153,0.35)); display: grid; place-items: center; font-size: 2.6rem; overflow: hidden; }
          .nm-card-img img { width: 100%; height: 100%; object-fit: cover; }
          .nm-card-body { padding: 12px; flex: 1; display: flex; flex-direction: column; gap: 6px; }
          .nm-card-title { font-weight: 700; font-size: 0.98rem; color: #fff; }
          .nm-card-meta { font-size: 0.76rem; color: #94a3b8; }
          .nm-disclaimer { font-size: 0.74rem; color: #94a3b8; margin-top: 10px; text-align: center; }
          .nm-toast { display: none; margin-bottom: 10px; padding: 9px 12px; border-radius: 10px; background: rgba(239,68,68,0.18); border: 1px solid rgba(239,68,68,0.45); color: #fecaca; font-size: 0.84rem; }
          .nm-modal-backdrop { display: none; position: fixed; inset: 0; background: rgba(2,6,23,0.78); z-index: 9999; align-items: center; justify-content: center; padding: 16px; }
          .nm-modal-backdrop.open { display: flex; }
          .nm-modal { background: #131836; border: 1px solid rgba(255,255,255,0.18); border-radius: 16px; max-width: 560px; width: 100%; max-height: 85vh; overflow-y: auto; padding: 18px; color: #f8fafc; box-shadow: 0 24px 60px rgba(0,0,0,0.6); }
          .nm-modal-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 12px; }
          .nm-modal-body { font-size: 0.88rem; line-height: 1.55; white-space: pre-wrap; color: #e2e8f0; }
        </style>

        <div class="nm-header">
          <div class="nm-brand">
            <h2>Nutri Maya</h2>
            <span class="nm-badge">AI Smart Kitchen &amp; Women's Nutrition</span>
          </div>
          <div class="nm-tabs">
            <button class="nm-tab active" data-tab="chat">💬 AI Chat &amp; Voice</button>
            <button class="nm-tab" data-tab="kitchen">🍳 Smart Kitchen (5+5)</button>
            <button class="nm-tab" data-tab="modes">🥗 Recipe Modes</button>
            <button class="nm-tab" data-tab="women">🌸 Women's Health</button>
          </div>
        </div>

        <div class="nm-orb-wrap">
          <div id="nmOrb" class="nm-orb">
            <div class="nm-orb-ring"></div>
            <div class="nm-orb-ring2"></div>
            <div class="nm-orb-core"></div>
          </div>
          <div id="nmOrbState" class="nm-orb-state">IDLE • Ready to help with healthy food &amp; cooking</div>
        </div>

        <!-- TAB 1: CHAT & VOICE -->
        <div id="nm-tab-chat" class="nm-panel active nm-glass">
          <div id="nmChatLog" class="nm-chat-log">
            <div class="nm-msg bot">Hello! I'm <b>Nutri Maya</b> — your personal smart kitchen &amp; healthy food companion. Ask me anything about recipes, nutrition, or healthy eating in English, Hindi, Hinglish, or Gujarati!</div>
          </div>
          <div class="nm-row">
            <button id="nmMicBtn" class="nm-btn-sec" type="button" title="Speak">🎤</button>
            <input id="nmChatInput" class="nm-input" style="flex:1;" placeholder="Ask about recipes, nutrition, or healthy food..." />
            <button id="nmSendBtn" class="nm-btn" type="button">Send</button>
            <button id="nmSpeakToggle" class="nm-btn-sec" type="button" title="Toggle Auto Voice">🔊 Voice On</button>
            <button id="nmClearChat" class="nm-btn-sec" type="button">Clear</button>
          </div>
        </div>

        <!-- TAB 2: SMART KITCHEN -->
        <div id="nm-tab-kitchen" class="nm-panel nm-glass">
          <h3 style="margin-bottom:10px;font-size:1.05rem;">What Ingredients Do You Have Today?</h3>
          <textarea id="nmIngredients" class="nm-textarea" rows="2" style="width:100%;margin-bottom:10px;" placeholder="e.g. potatoes, tomatoes, onions, spinach, rice, paneer, curd"></textarea>
          <div class="nm-row" style="margin-bottom:10px;">
            <input id="nmServings" class="nm-input" type="number" min="1" max="20" value="2" style="width:90px;" title="Servings" />
            <select id="nmDiet" class="nm-select">
              <option value="Vegetarian">Vegetarian</option>
              <option value="Vegan">Vegan</option>
              <option value="Non-Vegetarian">Non-Vegetarian</option>
              <option value="Eggetarian">Eggetarian</option>
            </select>
            <select id="nmTime" class="nm-select">
              <option value="30 mins">Max 30 mins</option>
              <option value="15 mins">Quick 15 mins</option>
              <option value="45 mins">Up to 45 mins</option>
            </select>
            <input id="nmAllergies" class="nm-input" placeholder="Allergies (optional)" style="flex:1;" />
            <button id="nmGenRecipesBtn" class="nm-btn" type="button">Generate 5 Recipes</button>
          </div>
          <div id="nmKitchenToast" class="nm-toast"></div>
          <div id="nmRecipeGrid" class="nm-grid"></div>
          <div id="nmMoreWrap" style="display:none;text-align:center;margin-top:16px;">
            <button id="nmMoreBtn" class="nm-btn" type="button">Show Me 5 More Recipes</button>
          </div>
        </div>

        <!-- TAB 3: RECIPE MODES -->
        <div id="nm-tab-modes" class="nm-panel nm-glass">
          <div id="nmModesList" class="nm-row" style="margin-bottom:12px;"></div>
          <div id="nmModeOutput" class="nm-msg bot" style="max-width:100%;display:none;"></div>
        </div>

        <!-- TAB 4: WOMEN'S HEALTHY FOOD ADVISOR -->
        <div id="nm-tab-women" class="nm-panel nm-glass">
          <h3 style="margin-bottom:10px;font-size:1.05rem;">Healthy Food for Every Stage of Life</h3>
          <div id="nmStagesList" class="nm-row" style="margin-bottom:12px;"></div>
          <div id="nmStageOutput" class="nm-msg bot" style="max-width:100%;display:none;"></div>
        </div>

        <div class="nm-disclaimer">⚠️ Nutri Maya provides AI-generated cooking &amp; nutrition education (approximate estimates, not medical advice).</div>
        <div id="nmModalBackdrop" class="nm-modal-backdrop" role="dialog" aria-modal="true">
          <div class="nm-modal">
            <div class="nm-modal-head">
              <h3 id="nmModalTitle" style="margin:0;font-size:1.1rem;color:#fff;"></h3>
              <button id="nmModalClose" class="nm-btn-sec" type="button">✕ Close</button>
            </div>
            <div id="nmModalBody" class="nm-modal-body"></div>
          </div>
        </div>
      </div>
    `;

    bindEvents();
}

  function setOrb(state, label) {
    const orb = document.getElementById("nmOrb");
    const st = document.getElementById("nmOrbState");
    if (!orb || !st) return;
    orb.className = "nm-orb " + (state || "");
    st.textContent = label;
  }

  function speakText(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/[*#_`]/g, "").slice(0, 600);
    const utt = new SpeechSynthesisUtterance(clean);
    const voices = window.speechSynthesis.getVoices();
    const female = voices.find((v) => /female|woman|zira|heera|swara|google/i.test(v.name));
    if (female) utt.voice = female;
    utt.onstart = () => { isSpeaking = true; setOrb("speaking", "SPEAKING • Nutri Maya is talking..."); };
    utt.onend = () => { isSpeaking = false; setOrb("", "IDLE • Ready"); };
    window.speechSynthesis.speak(utt);
  }

  async function askAI(prompt) {
    if (!window.ToolsMayaAI) throw new Error("AI Provider not loaded.");
    setOrb("thinking", "THINKING • Preparing healthy response...");
    try {
      const reply = await window.ToolsMayaAI.generate(prompt, SYSTEM_PROMPT);
      setOrb("", "IDLE • Ready");
      return reply;
    } catch (err) {
      setOrb("error", "ERROR • " + err.message);
      throw err;
    }
  }

  async function fetchDishImage(name) {
    try {
      const q = encodeURIComponent(name.split(" ").slice(0, 2).join(" "));
      const r = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${q}`);
      const d = await r.json();
      return d.meals?.[0]?.strMealThumb || null;
    } catch (_) {
      return null;
    }
  }

  function showToast(msg) {
    const t = document.getElementById("nmKitchenToast");
    if (!t) return;
    t.textContent = msg;
    t.style.display = "block";
    setTimeout(() => { t.style.display = "none"; }, 5000);
  }

  function openModal(title, body) {
    const bd = document.getElementById("nmModalBackdrop");
    const tl = document.getElementById("nmModalTitle");
    const mb = document.getElementById("nmModalBody");
    if (!bd || !tl || !mb) return;
    tl.textContent = title;
    mb.textContent = body;
    bd.classList.add("open");
  }

  async function generate5Recipes(isMore = false) {
    const ing = document.getElementById("nmIngredients").value.trim();
    if (!ing) return showToast("Please enter your available ingredients first!");
    const servings = document.getElementById("nmServings").value || 2;
    const diet = document.getElementById("nmDiet").value;
    const time = document.getElementById("nmTime").value;
    const allergies = document.getElementById("nmAllergies").value.trim() || "None";

    if (!isMore) {
      suggestedRecipes = [];
      document.getElementById("nmRecipeGrid").innerHTML = "";
    }

    const excludeNote = suggestedRecipes.length
      ? `Do NOT repeat any of these previously suggested recipes: ${suggestedRecipes.join(", ")}.`
      : "";

    const prompt = `Generate EXACTLY 5 different ${diet} recipes using mainly: ${ing}.
Servings: ${servings} people. Max cooking time: ${time}. Allergies: ${allergies}. ${excludeNote}
Respond ONLY with a valid JSON array of 5 objects:
[{"name":"Recipe Name","desc":"Short 1-line description","time":"20 mins","difficulty":"Easy","calories":"~320 kcal (approx)","protein":"~12g (approx)","ingredients":["1 cup ..."],"steps":["Step 1..."],"tip":"Healthy tip"}]`;

    try {
      const raw = await askAI(prompt);
      const match = raw.match(/\[[\s\S]*\]/);
      if (!match) throw new Error("Could not parse recipes. Try again.");
      const recipes = JSON.parse(match[0]);
      const grid = document.getElementById("nmRecipeGrid");

      for (const r of recipes) {
        suggestedRecipes.push(r.name);
        const imgUrl = await fetchDishImage(r.name);
        const card = document.createElement("div");
        card.className = "nm-card";

        const imgBox = document.createElement("div");
        imgBox.className = "nm-card-img";
        if (imgUrl) {
          const img = document.createElement("img");
          img.src = imgUrl;
          img.alt = r.name || "Recipe";
          img.loading = "lazy";
          imgBox.appendChild(img);
        } else {
          imgBox.textContent = "🍲";
        }

        const body = document.createElement("div");
        body.className = "nm-card-body";

        const titleEl = document.createElement("div");
        titleEl.className = "nm-card-title";
        titleEl.textContent = r.name || "Healthy Recipe";

        const metaEl = document.createElement("div");
        metaEl.className = "nm-card-meta";
        metaEl.textContent = `⏱️ ${r.time || time} • 👥 ${servings} • 🔥 ${r.calories || "Approx"} • 💪 ${r.protein || "Approx"}`;

        const descEl = document.createElement("div");
        descEl.style.cssText = "font-size:0.8rem;color:#cbd5e1;";
        descEl.textContent = r.desc || "";

        const btnRow = document.createElement("div");
        btnRow.className = "nm-row";
        btnRow.style.cssText = "margin-top:auto;padding-top:8px;";

        const viewBtn = document.createElement("button");
        viewBtn.className = "nm-btn-sec nm-view-btn";
        viewBtn.type = "button";
        viewBtn.textContent = "View Recipe";
        viewBtn.addEventListener("click", () => {
          openModal(
            r.name || "Recipe",
            `Ingredients (${servings} servings):\n- ${(r.ingredients || []).join("\n- ")}\n\nSteps:\n${(r.steps || []).join("\n")}\n\nTip: ${r.tip || ""}`
          );
        });

        const readBtn = document.createElement("button");
        readBtn.className = "nm-btn-sec nm-read-btn";
        readBtn.type = "button";
        readBtn.textContent = "🔊 Read";
        readBtn.addEventListener("click", () => {
          speakText(`${r.name}. ${r.desc}. Steps: ${(r.steps || []).join(". ")}`);
        });

        btnRow.append(viewBtn, readBtn);
        body.append(titleEl, metaEl, descEl, btnRow);
        card.append(imgBox, body);
        grid.appendChild(card);
      }
      document.getElementById("nmMoreWrap").style.display = "block";
    } catch (err) {
      showToast("Error: " + err.message);
    }
  }

  function bindEvents() {
    document.querySelectorAll(".nm-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".nm-tab").forEach((t) => t.classList.remove("active"));
        document.querySelectorAll(".nm-panel").forEach((p) => p.classList.remove("active"));
        tab.classList.add("active");
        document.getElementById("nm-tab-" + tab.dataset.tab).classList.add("active");
      });
    });

    const chatLog = document.getElementById("nmChatLog");
    const chatInput = document.getElementById("nmChatInput");

    function appendChatMsg(role, text) {
      const div = document.createElement("div");
      div.className = "nm-msg " + role;
      div.textContent = text;
      chatLog.appendChild(div);
      chatLog.scrollTop = chatLog.scrollHeight;
    }

    async function sendChat() {
      const q = chatInput.value.trim();
      if (!q) return;
      chatInput.value = "";
      appendChatMsg("user", q);
      try {
        const ans = await askAI(q);
        appendChatMsg("bot", ans);
        if (voiceEnabled) speakText(ans);
      } catch (err) {
        appendChatMsg("bot", "❌ " + err.message);
      }
    }

    const modalBd = document.getElementById("nmModalBackdrop");
    const modalClose = document.getElementById("nmModalClose");
    if (modalClose && modalBd) {
      modalClose.addEventListener("click", () => modalBd.classList.remove("open"));
      modalBd.addEventListener("click", (e) => { if (e.target === modalBd) modalBd.classList.remove("open"); });
    }

    document.getElementById("nmSendBtn")?.addEventListener("click", sendChat);
    chatInput?.addEventListener("keydown", (e) => { if (e.key === "Enter") sendChat(); });
    document.getElementById("nmClearChat")?.addEventListener("click", () => {
      if (chatLog) chatLog.innerHTML = `<div class="nm-msg bot">Chat cleared! Ask me anything about healthy food or cooking.</div>`;
    });
    const speakToggleBtn = document.getElementById("nmSpeakToggle");
    speakToggleBtn?.addEventListener("click", () => {
      voiceEnabled = !voiceEnabled;
      speakToggleBtn.textContent = voiceEnabled ? "🔊 Voice On" : "🔇 Voice Off";
      if (!voiceEnabled && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        setOrb("", "IDLE • Ready");
      }
    });

    // Mic Speech-to-Text
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const micBtn = document.getElementById("nmMicBtn");
    if (SR && micBtn) {
      const rec = new SR();
      rec.lang = "en-IN";
      rec.onstart = () => setOrb("listening", "LISTENING • Speak now...");
      rec.onend = () => setOrb("", "IDLE • Ready");
      rec.onresult = (e) => { if (chatInput) chatInput.value = e.results[0][0].transcript; sendChat(); };
      micBtn.addEventListener("click", () => { try { rec.start(); } catch (_) { rec.stop(); } });
    } else if (micBtn) {
      micBtn.disabled = true;
    }

    document.getElementById("nmGenRecipesBtn")?.addEventListener("click", () => generate5Recipes(false));
    document.getElementById("nmMoreBtn")?.addEventListener("click", () => generate5Recipes(true));

    // Recipe Modes
    const modesList = document.getElementById("nmModesList");
    const modeOut = document.getElementById("nmModeOutput");
    if (modesList) RECIPE_MODES.forEach((m) => {
      const b = document.createElement("button");
      b.className = "nm-btn-sec";
      b.textContent = m;
      b.addEventListener("click", async () => {
        modeOut.style.display = "block";
        modeOut.textContent = "⏳ Loading " + m + "...";
        try {
          modeOut.textContent = await askAI(`Suggest 3 healthy ${m} ideas with brief ingredients and cooking time.`);
        } catch (err) { modeOut.textContent = "❌ " + err.message; }
      });
      modesList.appendChild(b);
    });

    // Women's Health Stages
    const stagesList = document.getElementById("nmStagesList");
    const stageOut = document.getElementById("nmStageOutput");
    if (stagesList) LIFE_STAGES.forEach((s) => {
      const b = document.createElement("button");
      b.className = "nm-btn-sec";
      b.textContent = s.title;
      b.addEventListener("click", async () => {
        stageOut.style.display = "block";
        stageOut.textContent = "⏳ Loading " + s.title + "...";
        try {
          stageOut.textContent = await askAI(s.q);
        } catch (err) { stageOut.textContent = "❌ " + err.message; }
      });
      stagesList.appendChild(b);
    });
  }

// Exported mount(workspace) for ToolsMaya app.js loader
