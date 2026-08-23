document.addEventListener("DOMContentLoaded", () => {
  const dropZone = document.getElementById("dropZone");
  const excelInput = document.getElementById("excelInput");
  const statusDot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  const countersGrid = document.getElementById("countersGrid");
  const totalCount = document.getElementById("totalCount");
  const availCount = document.getElementById("availCount");
  const takenCount = document.getElementById("takenCount");
  const toggleWidget = document.getElementById("toggleWidget");
  const btnResetPos = document.getElementById("btnResetPos");
  const btnDownloadSample = document.getElementById("btnDownloadSample");
  const btnClearData = document.getElementById("btnClearData");
  const previewSection = document.getElementById("previewSection");
  const previewBody = document.getElementById("previewBody");
  const btnExportWhatsApp = document.getElementById("btnExportWhatsApp");
  const btnExportExcel = document.getElementById("btnExportExcel");
  const btnExportCSV = document.getElementById("btnExportCSV");
  const exportToast = document.getElementById("exportToast");

  let toastTimer = null;

  let widgetSettings = {
    fontSize: 'medium',
    theme: 'dark'
  };

  // Inizializza lo stato
  loadStorageState();

  // Handle Drag & Drop
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
  });

  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => dropZone.classList.add('dragover'), false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => dropZone.classList.remove('dragover'), false);
  });

  dropZone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  });

  excelInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  });

  // Gestione apertura sicura link esterni nel popup di Chrome
  document.querySelectorAll('a[href^="http"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      chrome.tabs.create({ url: link.href });
    });
  });

  // Toggle Widget Visibility
  toggleWidget.addEventListener('change', () => {
    const visible = toggleWidget.checked;
    chrome.storage.local.set({ widgetVisible: visible }, () => {
      notifyUpdate();
    });
  });

  // Gestione Impostazioni Font Size
  document.querySelectorAll('[data-font]').forEach(btn => {
    btn.addEventListener('click', () => {
      widgetSettings.fontSize = btn.dataset.font;
      saveSettingsUI();
      chrome.storage.local.set({ widgetSettings }, () => {
        notifyUpdate();
      });
    });
  });

  // Gestione Impostazioni Temi
  document.querySelectorAll('[data-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      widgetSettings.theme = btn.dataset.theme;
      saveSettingsUI();
      chrome.storage.local.set({ widgetSettings }, () => {
        notifyUpdate();
      });
    });
  });

  const toggleBudget = document.getElementById('toggleBudget');
  if (toggleBudget) {
    toggleBudget.addEventListener('change', () => {
      widgetSettings.enableBudget = toggleBudget.checked;
      saveSettingsUI();
      chrome.storage.local.set({ widgetSettings }, () => {
        notifyUpdate();
        loadStorageState();
      });
    });
  }

  const inputBudget = document.getElementById('inputBudget');
  if (inputBudget) {
    inputBudget.addEventListener('change', () => {
      const val = Math.max(1, parseInt(inputBudget.value) || 500);
      widgetSettings.budget = val;
      chrome.storage.local.set({ widgetSettings }, () => {
        notifyUpdate();
        loadStorageState();
      });
    });
  }

  // Gestione Ambito Visibilità (Tutte le schede vs Solo questa scheda)
  document.querySelectorAll('[data-scope]').forEach(btn => {
    btn.addEventListener('click', () => {
      const scope = btn.dataset.scope;
      if (scope === 'current') {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          const tabId = (tabs && tabs[0]) ? tabs[0].id : null;
          chrome.storage.local.set({ widgetScope: 'current', targetTabId: tabId }, () => {
            saveSettingsUI();
            notifyUpdate();
          });
        });
      } else {
        chrome.storage.local.set({ widgetScope: 'all', targetTabId: null }, () => {
          saveSettingsUI();
          notifyUpdate();
        });
      }
    });
  });

  function saveSettingsUI() {
    document.querySelectorAll('[data-font]').forEach(b => {
      b.classList.toggle('active', b.dataset.font === widgetSettings.fontSize);
    });
    document.querySelectorAll('[data-theme]').forEach(b => {
      b.classList.toggle('active', b.dataset.theme === widgetSettings.theme);
    });
    if (toggleBudget) {
      toggleBudget.checked = widgetSettings.enableBudget === true;
    }
    if (inputBudget) {
      inputBudget.value = widgetSettings.budget || 500;
    }
    const rowInputBudget = document.getElementById('rowInputBudget');
    if (rowInputBudget) {
      rowInputBudget.style.display = widgetSettings.enableBudget ? 'flex' : 'none';
    }
    chrome.storage.local.get(['widgetScope'], (res) => {
      const currentScope = res.widgetScope || 'all';
      document.querySelectorAll('[data-scope]').forEach(b => {
        b.classList.toggle('active', b.dataset.scope === currentScope);
      });
    });
  }

  // Reset Widget Position
  btnResetPos.addEventListener('click', () => {
    chrome.storage.local.set({ widgetPosition: { top: 20, right: 20 } }, () => {
      notifyUpdate();
      alert("Posizione del widget ripristinata in alto a destra!");
    });
  });

  // Clear Data
  btnClearData.addEventListener('click', () => {
    if (confirm("Sei sicuro di voler cancellare l'intero listone?")) {
      chrome.storage.local.set({ playersData: [] }, () => {
        loadStorageState();
        notifyUpdate();
      });
    }
  });

  // Download Sample Excel
  btnDownloadSample.addEventListener('click', () => {
    downloadSampleExcel();
  });

  // Esportazione Rosa
  if (btnExportWhatsApp) {
    btnExportWhatsApp.addEventListener('click', () => {
      chrome.storage.local.get(["playersData", "widgetSettings"], (data) => {
        const players = data.playersData || [];
        const takenPlayers = players.filter(p => p.taken);
        exportWhatsApp(takenPlayers, data.widgetSettings || widgetSettings, showToast);
      });
    });
  }

  if (btnExportExcel) {
    btnExportExcel.addEventListener('click', () => {
      chrome.storage.local.get(["playersData", "widgetSettings"], (data) => {
        const players = data.playersData || [];
        const takenPlayers = players.filter(p => p.taken);
        exportExcel(takenPlayers, data.widgetSettings || widgetSettings);
      });
    });
  }

  if (btnExportCSV) {
    btnExportCSV.addEventListener('click', () => {
      chrome.storage.local.get(["playersData", "widgetSettings"], (data) => {
        const players = data.playersData || [];
        const takenPlayers = players.filter(p => p.taken);
        exportCSV(takenPlayers, data.widgetSettings || widgetSettings);
      });
    });
  }

  function showToast(msg = "✅ Rosa copiata negli appunti!") {
    if (!exportToast) return;
    exportToast.textContent = msg;
    exportToast.style.display = "block";
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      exportToast.style.display = "none";
    }, 2600);
  }

  // Caricamento dello stato salvato
  function loadStorageState() {
    chrome.storage.local.get(["playersData", "widgetVisible", "widgetSettings"], (data) => {
      const players = data.playersData || [];
      const widgetVis = data.widgetVisible !== false;

      if (data.widgetSettings) {
        widgetSettings = { ...widgetSettings, ...data.widgetSettings };
      }

      toggleWidget.checked = widgetVis;
      saveSettingsUI();

      if (players.length > 0) {
        statusDot.classList.add("active");
        statusText.textContent = `${players.length} Giocatori Caricati`;
        countersGrid.style.display = "grid";

        const isBudgetOn = widgetSettings.enableBudget === true;
        const taken = players.filter(p => p.taken).length;
        const spent = players.filter(p => p.taken).reduce((sum, p) => sum + (parseInt(p.price) || 0), 0);
        const initialBudget = widgetSettings.budget || 500;
        const rem = initialBudget - spent;

        totalCount.textContent = players.length;
        takenCount.textContent = taken;
        availCount.textContent = players.length - taken;

        const spentItem = document.querySelector('.count-spent');
        const remItem = document.querySelector('.count-rem');
        const spentEl = document.getElementById('spentCount');
        const remEl = document.getElementById('remCount');

        if (isBudgetOn) {
          countersGrid.style.gridTemplateColumns = 'repeat(5, 1fr)';
          if (spentItem) spentItem.style.display = 'flex';
          if (remItem) remItem.style.display = 'flex';
          if (spentEl) spentEl.textContent = spent + ' cr';
          if (remEl) remEl.textContent = rem + ' cr';
        } else {
          countersGrid.style.gridTemplateColumns = 'repeat(3, 1fr)';
          if (spentItem) spentItem.style.display = 'none';
          if (remItem) remItem.style.display = 'none';
        }

        renderPreview(players.slice(0, 5));
        previewSection.style.display = "block";
      } else {
        statusDot.classList.remove("active");
        statusText.textContent = "Nessun listone caricato";
        countersGrid.style.display = "none";
        previewSection.style.display = "none";
      }
    });
  }

  // Parsing del file Excel / CSV
  function handleFile(file) {
    statusText.textContent = "Elaborazione file in corso...";
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Prova 1: lettura standard (CSV e xlsx senza riga titolo)
        let jsonRows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

        const hasColumns = (rows) => {
          if (!rows || rows.length === 0) return false;
          const keys = Object.keys(rows[0]);
          return keys.some(k => /^nome$/i.test(k)) && keys.some(k => /^r$/i.test(k));
        };

        // Prova 2: salta la prima riga (xlsx con riga titolo tipo "Quotazioni Fantacalcio...")
        if (!hasColumns(jsonRows)) {
          jsonRows = XLSX.utils.sheet_to_json(worksheet, { defval: "", range: 1 });
        }

        // Normalizza i nomi delle chiavi rimuovendo spazi residui
        if (jsonRows.length > 0) {
          jsonRows = jsonRows.map(row => {
            const normalized = {};
            Object.keys(row).forEach(k => { normalized[k.trim()] = row[k]; });
            return normalized;
          });
        }

        if (!hasColumns(jsonRows)) {
          alert("Intestazioni colonne non trovate.\nAssicurati che il file abbia le colonne: R, RM, Nome, Squadra, Qt.A");
          loadStorageState();
          return;
        }

        if (jsonRows.length === 0) {
          alert("Il file caricato è vuoto o non ha righe valide.");
          loadStorageState();
          return;
        }

        chrome.storage.local.get(["playersData"], (existingState) => {
          const oldPlayers = existingState.playersData || [];
          const oldTakenMap = new Map();
          oldPlayers.forEach(p => {
            if (p.taken) oldTakenMap.set(p.nome.toLowerCase().trim(), true);
          });

          const normalizedPlayers = parseAndNormalizeRows(jsonRows, oldTakenMap);

          chrome.storage.local.set({
            playersData: normalizedPlayers,
            lastUpdated: new Date().toISOString()
          }, () => {
            loadStorageState();
            notifyUpdate();
            alert(`Caricati con successo ${normalizedPlayers.length} giocatori!`);
          });
        });

      } catch (err) {
        console.error("Errore nel parsing del file:", err);
        alert("Impossibile leggere il file Excel/CSV. Assicurati che sia un formato valido.");
        loadStorageState();
      }
    };

    reader.readAsArrayBuffer(file);
  }

  function parseAndNormalizeRows(rows, oldTakenMap) {
    return rows.map((row, index) => {
      const keys = Object.keys(row);

      const keyNome = keys.find(k => /^nome$/i.test(k));
      const keyRuolo = keys.find(k => /^r$/i.test(k));
      const keyRM = keys.find(k => /^rm$/i.test(k));
      const keySquadra = keys.find(k => /^squadra$/i.test(k));
      const keyQt = keys.find(k => /^qt\.a$/i.test(k));

      let rawNome = String(row[keyNome] || "").trim();
      let rawRuolo = String(row[keyRuolo] || "").trim().toUpperCase();
      let rawRM = String(row[keyRM] || "").trim();
      let cleanRM = rawRM.split(/[\s;,;/]+/).filter(Boolean).join(';');
      let rawSquadra = String(row[keySquadra] || "").trim();
      let rawQt = parseInt(row[keyQt]) || 1;

      let role = "C";
      if (rawRuolo.startsWith("P") || rawRuolo.includes("POR")) role = "P";
      else if (rawRuolo.startsWith("D") || rawRuolo.includes("DIF")) role = "D";
      else if (rawRuolo.startsWith("C") || rawRuolo.includes("CEN")) role = "C";
      else if (rawRuolo.startsWith("A") || rawRuolo.includes("ATT")) role = "A";

      const isTaken = oldTakenMap.has(rawNome.toLowerCase());

      return {
        id: `p_${index}_${rawNome.replace(/[^a-zA-Z0-9]/g, "_")}`,
        nome: rawNome || `Giocatore ${index + 1}`,
        ruolo: role,
        rm: cleanRM,
        squadra: rawSquadra || "Serie A",
        quotazione: rawQt,
        taken: isTaken
      };
    }).filter(p => p.nome.length > 0);
  }

  function renderPreview(players) {
    previewBody.innerHTML = "";
    players.forEach(p => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><span class="badge-role badge-${p.ruolo}">${p.ruolo}</span></td>
        <td><strong>${escapeHtml(p.nome)}</strong> ${p.rm ? `<small style="color:#10B981">(${escapeHtml(p.rm)})</small>` : ''}</td>
        <td>${escapeHtml(p.squadra)}</td>
        <td>${p.quotazione}</td>
      `;
      previewBody.appendChild(tr);
    });
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, function(m) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      }[m];
    });
  }

  function notifyUpdate() {
    chrome.runtime.sendMessage({ action: "NOTIFY_UPDATE" }).catch(() => {});
  }

  function downloadSampleExcel() {
    const sampleData = [
      { Nome: "Sommer Yann", R: "P", RM: "Por", Squadra: "Inter", Quotazione: 18 },
      { Nome: "Maignan Mike", R: "P", RM: "Por", Squadra: "Milan", Quotazione: 17 },
      { Nome: "Di Gregorio Michele", R: "P", RM: "Por", Squadra: "Juventus", Quotazione: 16 },
      { Nome: "Dimarco Federico", R: "D", RM: "Ds;E", Squadra: "Inter", Quotazione: 22 },
      { Nome: "Theo Hernandez", R: "D", RM: "Ds;E", Squadra: "Milan", Quotazione: 21 },
      { Nome: "Bremer Gleison", R: "D", RM: "Dc", Squadra: "Juventus", Quotazione: 20 },
      { Nome: "Barella Nicolo", R: "C", RM: "C", Squadra: "Inter", Quotazione: 24 },
      { Nome: "Pulisic Christian", R: "C", RM: "W;T", Squadra: "Milan", Quotazione: 28 },
      { Nome: "Koopmeiners Teun", R: "C", RM: "C;T", Squadra: "Juventus", Quotazione: 27 },
      { Nome: "Lautaro Martinez", R: "A", RM: "Pc", Squadra: "Inter", Quotazione: 38 },
      { Nome: "Vlahovic Dusan", R: "A", RM: "Pc", Squadra: "Juventus", Quotazione: 36 },
      { Nome: "Kvaratskhelia Khvicha", R: "A", RM: "A", Squadra: "Napoli", Quotazione: 35 },
      { Nome: "Thuram Marcus", R: "A", RM: "A;Pc", Squadra: "Inter", Quotazione: 34 },
      { Nome: "Retegui Mateo", R: "A", RM: "Pc", Squadra: "Atalanta", Quotazione: 33 }
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Fantacalcio");
    XLSX.writeFile(workbook, "listone_fantacalcio_esempio.xlsx");
  }

  // ─── Funzioni di Esportazione Rosa ──────────────────────────────────────────

  function generateWhatsAppText(takenPlayers, settings) {
    if (!takenPlayers || takenPlayers.length === 0) return "";

    const roleOrder = ['P', 'D', 'C', 'A'];
    const roleNames = {
      P: '🧤 PORTIERI',
      D: '🛡️ DIFENSORI',
      C: '⚙️ CENTROCAMPISTI',
      A: '⚽ ATTACCANTI'
    };

    const isBudgetOn = settings && settings.enableBudget === true;
    const initialBudget = (settings && settings.budget) || 500;
    const totalSpent = takenPlayers.reduce((sum, p) => sum + (parseInt(p.price) || 0), 0);
    const remaining = initialBudget - totalSpent;

    let text = `🏆 *LA MIA ROSA - FANTACALCIO* 🏆\n`;
    text += `👥 Giocatori acquistati: ${takenPlayers.length}\n`;
    if (isBudgetOn) {
      text += `💰 Budget: ${initialBudget} cr | 💸 Spesi: ${totalSpent} cr | 🟢 Rimanenti: ${remaining} cr\n`;
    }
    text += `────────────────────\n`;

    roleOrder.forEach(r => {
      const playersInRole = takenPlayers.filter(p => p.ruolo === r);
      if (playersInRole.length > 0) {
        text += `\n${roleNames[r]} (${playersInRole.length}):\n`;
        playersInRole.forEach(p => {
          const rmText = p.rm ? ` [${p.rm}]` : '';
          const priceText = isBudgetOn && p.price ? ` - *${p.price} cr*` : ` - (Qt. ${p.quotazione || 1})`;
          text += `• *${p.nome}* (${p.squadra})${rmText}${priceText}\n`;
        });
      }
    });

    text += `\n────────────────────\n`;
    text += `⚡ _Generato con FantaCheck_`;
    return text;
  }

  function exportWhatsApp(takenPlayers, settings, showToastCallback) {
    if (!takenPlayers || takenPlayers.length === 0) {
      alert("Nessun calciatore preso trovato nella rosa!\nSeleziona 'PRENDI' sui tuoi calciatori per poter copiare la rosa.");
      return;
    }

    const text = generateWhatsAppText(takenPlayers, settings);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        if (showToastCallback) showToastCallback("✅ Rosa copiata negli appunti per WhatsApp!");
      }).catch(() => {
        fallbackCopy(text, showToastCallback);
      });
    } else {
      fallbackCopy(text, showToastCallback);
    }
  }

  function fallbackCopy(text, showToastCallback) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      if (showToastCallback) showToastCallback("✅ Rosa copiata negli appunti per WhatsApp!");
    } catch (e) {
      alert("Impossibile copiare automaticamente. Ecco il testo:\n\n" + text);
    }
    document.body.removeChild(textarea);
  }

  function exportExcel(takenPlayers, settings) {
    if (!takenPlayers || takenPlayers.length === 0) {
      alert("Nessun calciatore preso trovato nella rosa!\nSeleziona 'PRENDI' sui tuoi calciatori per poter esportare la rosa.");
      return;
    }

    const roleOrder = { P: 1, D: 2, C: 3, A: 4 };
    const sorted = [...takenPlayers].sort((a, b) => (roleOrder[a.ruolo] || 99) - (roleOrder[b.ruolo] || 99));

    const isBudgetOn = settings && settings.enableBudget === true;
    const exportData = sorted.map(p => {
      const row = {
        "Ruolo": p.ruolo,
        "Ruolo Mantra": p.rm || "",
        "Nome": p.nome,
        "Squadra": p.squadra,
        "Quotazione": p.quotazione || 1
      };
      if (isBudgetOn) {
        row["Prezzo Pagato (cr)"] = parseInt(p.price) || 0;
      }
      return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "La Mia Rosa");
    XLSX.writeFile(workbook, "la_mia_rosa_fantacalcio.xlsx");
  }

  function exportCSV(takenPlayers, settings) {
    if (!takenPlayers || takenPlayers.length === 0) {
      alert("Nessun calciatore preso trovato nella rosa!\nSeleziona 'PRENDI' sui tuoi calciatori per poter esportare la rosa.");
      return;
    }

    const roleOrder = { P: 1, D: 2, C: 3, A: 4 };
    const sorted = [...takenPlayers].sort((a, b) => (roleOrder[a.ruolo] || 99) - (roleOrder[b.ruolo] || 99));
    const isBudgetOn = settings && settings.enableBudget === true;

    const headers = ["Ruolo", "Ruolo Mantra", "Nome", "Squadra", "Quotazione"];
    if (isBudgetOn) headers.push("Prezzo Pagato (cr)");

    const csvRows = [headers.join(";")];

    sorted.forEach(p => {
      const row = [
        `"${(p.ruolo || "").replace(/"/g, '""')}"`,
        `"${(p.rm || "").replace(/"/g, '""')}"`,
        `"${(p.nome || "").replace(/"/g, '""')}"`,
        `"${(p.squadra || "").replace(/"/g, '""')}"`,
        p.quotazione || 1
      ];
      if (isBudgetOn) {
        row.push(parseInt(p.price) || 0);
      }
      csvRows.push(row.join(";"));
    });

    const csvContent = "\uFEFF" + csvRows.join("\r\n"); // UTF-8 BOM per compatibilità con Excel
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "la_mia_rosa_fantacalcio.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
});
