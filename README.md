# NSE 4 FortiOS 7.6 — Real-Exam Scenario Practice Platform

Platform latihan interaktif untuk persiapan ujian **Fortinet NSE 4 - FortiOS 7.6 Administrator (`NSE4_FGT_AD-7.6` / `FCP_FGT_AD-7.6`)**.

- **64 soal skenario** tingkat kesulitan ujian resmi (52 single-choice, 12 multi-select)
- Mencakup **16 domain kurikulum resmi** (4 soal per domain)
- **Domain Diagnostic & Weak-Spot Analysis** otomatis untuk melihat topik terlemah
- Jawaban, timer, dan histori skor otomatis tersimpan ke `saved_progress_realistic76.json`

## Prasyarat

- **Python 3.8+** (`python3 --version` atau `python --version`)
- **Git**

## Cara Install & Jalankan (Menggunakan `venv`)

### 1. Clone repository

```bash
git clone https://github.com/aktezed/nse4-fortios-76-practice.git
cd nse4-fortios-76-practice
```

### 2. Buat dan aktifkan Virtual Environment (`venv`)

**macOS / Linux:**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

**Windows (PowerShell):**
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**Windows (Command Prompt / CMD):**
```cmd
python -m venv .venv
.venv\Scripts\activate.bat
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

*(Server memakai modul standar Python sehingga tidak membutuhkan paket eksternal tambahan, namun langkah ini tetap aman dijalankan.)*

### 4. Jalankan server

```bash
python server.py
```

*(Atau tentukan port lain jika `8089` sedang dipakai, misalnya `python server.py 9000`.)*

### 5. Buka di browser

Buka `http://localhost:8089` di browser.

Untuk menghentikan server, tekan `Ctrl + C` di terminal, lalu nonaktifkan virtual environment dengan `deactivate`.
