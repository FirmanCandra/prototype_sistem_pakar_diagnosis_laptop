const symptoms = [
  {
    id: "power_dead",
    title: "Laptop mati total",
    desc: "Tidak ada lampu indikator, kipas tidak menyala, tidak ada respons."
  },
  {
    id: "adapter_no_heat",
    title: "Charger/adaptor tidak panas",
    desc: "Adaptor tetap dingin atau lampu indikator adaptor mati."
  },
  {
    id: "fan_on_blank",
    title: "Kipas menyala tetapi layar blank",
    desc: "Laptop tampak hidup, tetapi layar tidak menampilkan gambar."
  },
  {
    id: "external_display_ok",
    title: "Layar eksternal normal",
    desc: "Saat disambungkan ke monitor, tampilan muncul dengan baik."
  },
  {
    id: "beep_sound",
    title: "Ada bunyi beep",
    desc: "Laptop mengeluarkan bunyi beep berulang saat dinyalakan."
  },
  {
    id: "overheat",
    title: "Laptop cepat panas",
    desc: "Suhu laptop tinggi, kipas berisik, atau body terasa sangat panas."
  },
  {
    id: "auto_shutdown",
    title: "Sering mati sendiri",
    desc: "Laptop mati/restart sendiri setelah beberapa menit digunakan."
  },
  {
    id: "battery_not_charging",
    title: "Baterai tidak mengisi",
    desc: "Status plugged in tetapi persentase baterai tidak bertambah."
  },
  {
    id: "slow_boot",
    title: "Booting sangat lambat",
    desc: "Laptop membutuhkan waktu lama saat dinyalakan."
  },
  {
    id: "disk_noise",
    title: "Penyimpanan berbunyi / sering hang",
    desc: "Ada bunyi klik dari HDD atau sistem sering freeze."
  },
  {
    id: "keyboard_error",
    title: "Keyboard sebagian tidak berfungsi",
    desc: "Beberapa tombol tidak merespons atau mengetik sendiri."
  },
  {
    id: "liquid_history",
    title: "Pernah terkena cairan",
    desc: "Laptop pernah terkena air/minuman atau ada tanda korosi."
  }
];

const rules = [
  {
    code: "R01",
    requires: ["power_dead", "adapter_no_heat"],
    diagnosis: "Kemungkinan adaptor/charger rusak",
    recommendation: "Uji dengan adaptor lain yang sesuai. Periksa kabel, konektor, dan tegangan output adaptor.",
    explanation: "Tidak ada indikator daya dan adaptor tidak menunjukkan aktivitas, sehingga sumber daya eksternal menjadi kandidat utama."
  },
  {
    code: "R02",
    requires: ["fan_on_blank", "external_display_ok"],
    diagnosis: "Kemungkinan LCD atau kabel fleksibel layar bermasalah",
    recommendation: "Periksa kabel fleksibel LCD, konektor layar, dan panel LCD.",
    explanation: "Sistem masih berjalan dan tampilan muncul di monitor eksternal, sehingga masalah cenderung berada pada jalur display internal."
  },
  {
    code: "R03",
    requires: ["fan_on_blank", "beep_sound"],
    diagnosis: "Kemungkinan RAM bermasalah",
    recommendation: "Lepas dan bersihkan RAM, coba pindah slot, atau uji dengan RAM pengganti.",
    explanation: "Layar blank disertai beep sering berkaitan dengan kegagalan POST, salah satunya karena RAM."
  },
  {
    code: "R04",
    requires: ["overheat", "auto_shutdown"],
    diagnosis: "Kemungkinan overheating pada sistem pendingin",
    recommendation: "Bersihkan fan/heatsink, ganti thermal paste, dan cek putaran kipas.",
    explanation: "Laptop yang panas lalu mati sendiri biasanya melakukan proteksi otomatis karena suhu terlalu tinggi."
  },
  {
    code: "R05",
    requires: ["battery_not_charging"],
    diagnosis: "Kemungkinan baterai atau IC charging bermasalah",
    recommendation: "Cek kesehatan baterai, uji charger, dan periksa jalur charging pada motherboard.",
    explanation: "Baterai tidak mengisi dapat berasal dari baterai aus, adaptor tidak stabil, atau rangkaian charging."
  },
  {
    code: "R06",
    requires: ["slow_boot", "disk_noise"],
    diagnosis: "Kemungkinan HDD/SSD bermasalah",
    recommendation: "Backup data, cek SMART status, lakukan disk health test, dan pertimbangkan penggantian storage.",
    explanation: "Booting lambat dan bunyi dari penyimpanan menunjukkan kemungkinan degradasi media penyimpanan."
  },
  {
    code: "R07",
    requires: ["keyboard_error", "liquid_history"],
    diagnosis: "Kemungkinan keyboard atau jalur keyboard terkena cairan",
    recommendation: "Matikan laptop, bongkar keyboard, cek korosi, bersihkan area terdampak, dan ganti keyboard jika perlu.",
    explanation: "Riwayat cairan dapat menyebabkan short atau korosi pada jalur keyboard."
  }
];

function renderSymptoms() {
  const symptomList = document.getElementById("symptomList");
  symptomList.innerHTML = symptoms.map(symptom => `
    <label class="symptom-item">
      <input type="checkbox" value="${symptom.id}" />
      <div>
        <strong>${symptom.title}</strong>
        <small>${symptom.desc}</small>
      </div>
    </label>
  `).join("");
}

function renderRules() {
  const table = document.getElementById("ruleTable");
  table.innerHTML = rules.map(rule => {
    const condition = rule.requires
      .map(id => symptoms.find(s => s.id === id)?.title || id)
      .join(" + ");

    return `
      <tr>
        <td><strong>${rule.code}</strong></td>
        <td>${condition}</td>
        <td>${rule.diagnosis}</td>
        <td>${rule.recommendation}</td>
      </tr>
    `;
  }).join("");
}

function getSelectedSymptoms() {
  return Array.from(document.querySelectorAll("#symptomList input:checked")).map(input => input.value);
}

function diagnose() {
  const selected = getSelectedSymptoms();
  const resultBox = document.getElementById("resultBox");

  if (selected.length === 0) {
    resultBox.className = "empty-state";
    resultBox.innerHTML = "Belum ada gejala yang dipilih. Pilih minimal satu gejala terlebih dahulu.";
    return;
  }

  const results = rules.map(rule => {
    const matched = rule.requires.filter(req => selected.includes(req));
    const confidence = Math.round((matched.length / rule.requires.length) * 100);
    return { ...rule, matched, confidence };
  })
  .filter(result => result.confidence > 0)
  .sort((a, b) => b.confidence - a.confidence);

  if (results.length === 0) {
    resultBox.className = "empty-state";
    resultBox.innerHTML = "Belum ada rule yang cocok. Tambahkan gejala lain atau konsultasikan dengan teknisi ahli.";
    return;
  }

  const technician = document.getElementById("technician").value || "-";
  const device = document.getElementById("device").value || "-";

  resultBox.className = "";
  resultBox.innerHTML = `
    <div class="case-info">
      <p><strong>Teknisi:</strong> ${technician}</p>
      <p><strong>Perangkat:</strong> ${device}</p>
      <p><strong>Jumlah gejala dipilih:</strong> ${selected.length}</p>
    </div>
    ${results.map((result, index) => {
      const confidenceClass =
        result.confidence >= 80 ? "" :
        result.confidence >= 50 ? "medium" : "low";

      const matchedText = result.matched
        .map(id => symptoms.find(s => s.id === id)?.title || id)
        .join(", ");

      return `
        <div class="diagnosis ${index === 0 ? "top" : ""}">
          <h3>${index === 0 ? "Diagnosis Utama: " : ""}${result.diagnosis}</h3>
          <span class="confidence ${confidenceClass}">Keyakinan ${result.confidence}%</span>
          <div class="explain">
            <strong>Rule:</strong> ${result.code}<br/>
            <strong>Gejala yang cocok:</strong> ${matchedText}<br/>
            <strong>Explanation:</strong> ${result.explanation}
          </div>
          <div class="recommendation">
            <strong>Rekomendasi tindakan:</strong><br/>
            ${result.recommendation}
          </div>
        </div>
      `;
    }).join("")}
  `;
}

function resetForm() {
  document.getElementById("technician").value = "";
  document.getElementById("device").value = "";
  document.querySelectorAll("#symptomList input").forEach(input => input.checked = false);
  const resultBox = document.getElementById("resultBox");
  resultBox.className = "empty-state";
  resultBox.innerHTML = 'Pilih gejala terlebih dahulu, lalu klik <strong>Proses Diagnosis</strong>.';
}

renderSymptoms();
renderRules();

document.getElementById("diagnoseBtn").addEventListener("click", diagnose);
document.getElementById("resetBtn").addEventListener("click", resetForm);
