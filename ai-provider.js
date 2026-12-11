(() => {
  const PROVIDERS = {
    groq: {
      name: "Groq (Fastest Free)",
      url: "https://console.groq.com/keys",
      placeholder: "Paste Groq key (gsk_...)",
      steps: [
        "1. Click 'Get Free Key' to open Groq Console.",
        "2. Sign in free with Google/GitHub and click 'Create API Key'.",
        "3. Paste the key (gsk_...) here and click Save — unlocks all AI tools free!"
      ]
    },
    gemini: {
      name: "Google Gemini (Free)",
      url: "https://aistudio.google.com/apikey",
      placeholder: "Paste Gemini key (AIza... or AQ...)",
      steps: [
        "1. Click 'Get Free Key' to open Google AI Studio.",
        "2. Sign in with Gmail and click 'Create API Key'.",
        "3. Paste the key here and click Save — unlocks all AI tools free!"
      ]
    },
    openrouter: {
      name: "OpenRouter (Free Models)",
      url: "https://openrouter.ai/keys",
      placeholder: "Paste OpenRouter key (sk-or-...)",
      steps: [
        "1. Click 'Get Free Key' to open OpenRouter.",
        "2. Create a free account and click 'Create Key'.",
        "3. Paste the key (sk-or-...) here and click Save — unlocks all AI tools free!"
      ]
    },
    huggingface: {
      name: "Hugging Face (Free)",
      url: "https://huggingface.co/settings/tokens",
      placeholder: "Paste Hugging Face token (hf_...)",
      steps: [
        "1. Click 'Get Free Key' to open Hugging Face.",
        "2. Click 'Create new token' (Read access).",
        "3. Paste the token (hf_...) here and click Save — unlocks all AI tools free!"
      ]
    }
  };

  const STORAGE_KEY = "toolsmaya_ai_config";

  function getConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) { }
    return { provider: "gemini", apiKey: "" };
  }

  function saveConfig(cfg) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    window.dispatchEvent(new CustomEvent("toolsmaya:ai-config-changed", { detail: cfg }));
  }

  function clearConfig() {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent("toolsmaya:ai-config-changed", { detail: { provider: "gemini", apiKey: "" } }));
  }

  async function generate(prompt, systemPrompt = "You are a helpful AI assistant.") {
    const cfg = getConfig();
    if (!cfg.apiKey) {
      throw new Error("Please add your free AI API key in the top bar first.");
    }

    if (cfg.provider === "groq") {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cfg.apiKey}`
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt }
          ]
        })
      });
      if (!res.ok) throw new Error(`Groq error (${res.status})`);
      const data = await res.json();
      return data.choices?.[0]?.message?.content || "";
    }

    if (cfg.provider === "gemini") {
      const isAuthKey = cfg.apiKey.startsWith("AQ.");
      const url = isAuthKey
        ? "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"
        : `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${cfg.apiKey}`;
      const headers = { "Content-Type": "application/json" };
      if (isAuthKey) headers["x-goog-api-key"] = cfg.apiKey;
      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }]
        })
      });
      if (!res.ok) throw new Error(`Gemini error (${res.status})`);
      const data = await res.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    }

    if (cfg.provider === "openrouter") {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cfg.apiKey}`
        },
        body: JSON.stringify({
          model: "meta-llama/llama-3.2-3b-instruct:free",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt }
          ]
        })
      });
      if (!res.ok) throw new Error(`OpenRouter error (${res.status})`);
      const data = await res.json();
      return data.choices?.[0]?.message?.content || "";
    }

    if (cfg.provider === "huggingface") {
      const res = await fetch("https://api-inference.huggingface.co/models/Qwen/Qwen2.5-7B-Instruct/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cfg.apiKey}`
        },
        body: JSON.stringify({
          model: "Qwen/Qwen2.5-7B-Instruct",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt }
          ],
          max_tokens: 1024
        })
      });
      if (!res.ok) throw new Error(`Hugging Face error (${res.status})`);
      const data = await res.json();
      return data.choices?.[0]?.message?.content || "";
    }

    throw new Error("Unsupported AI provider.");
  }

  function renderAIKeyBar() {
    if (document.getElementById("tm-ai-bar")) return;

    const cfg = getConfig();
    const bar = document.createElement("section");
    bar.id = "tm-ai-bar";
    bar.className = "tm-ai-bar";
    bar.style.display = "none";
    bar.innerHTML = `
      <div class="tm-ai-inner">
        <div class="tm-ai-top">
          <strong class="tm-ai-title">✨ Unlock All AI Tools Free — 100% Private in Browser - 1 Key = All AI Tools</strong>
          <span id="tm-ai-status" class="tm-ai-status">${cfg.apiKey ? "✅ Active — All AI Tools Unlocked" : "⚪ Not Set"}</span>
          <button id="tm-ai-close-btn" class="tm-ai-btn" type="button" style="margin-left:auto;">✕ Close</button>
        </div>
        <div class="tm-ai-row">
          <select id="tm-ai-provider" class="tm-ai-select" aria-label="Select AI Provider">
            ${Object.entries(PROVIDERS)
        .map(([k, v]) => `<option value="${k}" ${cfg.provider === k ? "selected" : ""}>${v.name}</option>`)
        .join("")}
          </select>
          <a id="tm-ai-get-btn" class="tm-ai-get-btn" href="${PROVIDERS[cfg.provider]?.url || PROVIDERS.gemini.url}" target="_blank" rel="noopener">Get Free Key ↗</a>
          <button id="tm-ai-guide-toggle" class="tm-ai-btn tm-ai-guide-btn" type="button">Steps</button>
          <input id="tm-ai-key-input" class="tm-ai-input" type="password" value="${cfg.apiKey || ""}" placeholder="${PROVIDERS[cfg.provider]?.placeholder || ""}" />
          <button id="tm-ai-save-btn" class="tm-ai-btn tm-ai-save" type="button">Save</button>
          <button id="tm-ai-clear-btn" class="tm-ai-btn tm-ai-clear" type="button" title="Clear saved API key">Clear</button>
        </div>
        <div id="tm-ai-steps" class="tm-ai-steps hidden"></div>
      </div>
    `;

    // Mount above search bar on Home, or right after <header> on other pages
    const searchWrap = document.querySelector(".search-wrap, #search-input")?.closest("div, section") || document.querySelector(".hero");
    const header = document.querySelector("header");
    if (searchWrap && searchWrap.parentNode) {
      searchWrap.parentNode.insertBefore(bar, searchWrap);
    } else if (header && header.parentNode) {
      header.parentNode.insertBefore(bar, header.nextSibling);
    }

    if (!window.__tmAiToggleBound) {
      window.__tmAiToggleBound = true;
      document.addEventListener("click", (e) => {
        const b = document.getElementById("tm-ai-bar");
        if (!b) return;
        if (e.target.closest("#tm-ai-close-btn")) {
          b.style.display = "none";
        } else if (e.target.closest("#free-ai-tools-btn")) {
          b.style.display = b.style.display === "none" ? "block" : "none";
        }
      });
    }
    } else {
      document.body.prepend(bar);
    }

    const providerSel = document.getElementById("tm-ai-provider");
    const getBtn = document.getElementById("tm-ai-get-btn");
    const keyInput = document.getElementById("tm-ai-key-input");
    const saveBtn = document.getElementById("tm-ai-save-btn");
    const clearBtn = document.getElementById("tm-ai-clear-btn");
    const guideToggle = document.getElementById("tm-ai-guide-toggle");
    const stepsBox = document.getElementById("tm-ai-steps");
    const statusEl = document.getElementById("tm-ai-status");

    function updateProviderUI() {
      const p = PROVIDERS[providerSel.value] || PROVIDERS.groq;
      getBtn.href = p.url;
      keyInput.placeholder = p.placeholder;
      stepsBox.innerHTML = p.steps.map((s) => `<div>${s}</div>`).join("");
    }

    updateProviderUI();

    providerSel.addEventListener("change", () => {
      updateProviderUI();
      stepsBox.classList.remove("hidden");
    });

    guideToggle.addEventListener("click", () => {
      stepsBox.classList.toggle("hidden");
    });

    saveBtn.addEventListener("click", () => {
      const key = keyInput.value.trim();
      if (!key) {
        statusEl.textContent = "⚠️ Paste key first";
        return;
      }
      saveConfig({ provider: providerSel.value, apiKey: key });
      statusEl.textContent = "✅ Key Active (All AI Tools)";
      stepsBox.classList.add("hidden");
    });

    clearBtn.addEventListener("click", () => {
      clearConfig();
      keyInput.value = "";
      statusEl.textContent = "🗑️ Key Cleared";
    });
  }

  window.ToolsMayaAI = {
    PROVIDERS,
    getConfig,
    saveConfig,
    clearConfig,
    generate
  };

  function renderShareButton() {
    if (document.getElementById("tm-share-fab")) return;

    const wrap = document.createElement("div");
    wrap.id = "tm-share-wrap";
    wrap.innerHTML = `
      <div id="tm-share-menu" class="tm-share-menu hidden">
        <a id="tm-sh-wa" target="_blank" rel="noopener">💬 WhatsApp</a>
        <a id="tm-sh-tg" target="_blank" rel="noopener">✈️ Telegram</a>
        <a id="tm-sh-x" target="_blank" rel="noopener">𝕏 Twitter</a>
        <a id="tm-sh-fb" target="_blank" rel="noopener">📘 Facebook</a>
        <button id="tm-sh-copy" type="button">📋 Copy Link</button>
      </div>
      <button id="tm-share-fab" class="tm-share-fab" type="button" title="Share this tool">
        <span>🚀 Share Tool</span>
      </button>
    `;
    document.body.appendChild(wrap);

    const fab = document.getElementById("tm-share-fab");
    const menu = document.getElementById("tm-share-menu");
    const copyBtn = document.getElementById("tm-sh-copy");

    const url = encodeURIComponent(location.href);
    const title = encodeURIComponent(document.title || "ToolsMaya - Free Online Tools");

    document.getElementById("tm-sh-wa").href = `https://wa.me/?text=${title}%20${url}`;
    document.getElementById("tm-sh-tg").href = `https://t.me/share/url?url=${url}&text=${title}`;
    document.getElementById("tm-sh-x").href = `https://twitter.com/intent/tweet?text=${title}&url=${url}`;
    document.getElementById("tm-sh-fb").href = `https://www.facebook.com/sharer/sharer.php?u=${url}`;

    fab.addEventListener("click", async () => {
      if (navigator.share) {
        try {
          await navigator.share({ title: document.title, text: "Check out this free tool on ToolsMaya:", url: location.href });
          return;
        } catch (_) {}
      }
      menu.classList.toggle("hidden");
    });

    // Also place a matching Share button right next to the Bookmark button if present
    const bmBtn = document.getElementById("tool-bookmark-btn");
    if (bmBtn && bmBtn.parentNode && !document.getElementById("tm-inline-share-btn")) {
      const inlineShare = document.createElement("button");
      inlineShare.id = "tm-inline-share-btn";
      inlineShare.type = "button";
      inlineShare.className = "tm-inline-share-btn";
      inlineShare.textContent = "🚀 Share";
      inlineShare.addEventListener("click", () => fab.click());
      bmBtn.parentNode.insertBefore(inlineShare, bmBtn.nextSibling);
    }

    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        copyBtn.textContent = "✅ Copied!";
        setTimeout(() => { copyBtn.textContent = "📋 Copy Link"; menu.classList.add("hidden"); }, 1200);
      } catch (_) {}
    });
  }

  function initAll() {
    renderAIKeyBar();
    renderShareButton();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
