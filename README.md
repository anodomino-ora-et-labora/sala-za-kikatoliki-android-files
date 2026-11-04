# Sala Za Kikatoliki 📿

> Catholic Prayers • Daily Mass Readings • Liturgical Calendar • Novenas • Rosary  
> Bilingual: English & Kiswahili

**Sala Za Kikatoliki** is a privacy-first Catholic prayer and liturgical companion app for Android, built with Capacitor and vanilla JavaScript. It helps users pray, follow the Catholic liturgical calendar, read daily Mass readings, and explore novenas — all in both English and Kiswahili.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **📿 Catholic Prayers** | Traditional and devotional prayers in English & Swahili, organized by category |
| **📅 Liturgical Calendar** | Full liturgical engine computing Easter, Advent, Christmas, Lent, feast days, saints, and liturgical colors |
| **📖 Daily Mass Readings** | Local database of readings for Sundays and weekdays (3-year cycle), with optional API fallback |
| **🕯️ Novenas** | 29 novenas including Divine Mercy, Holy Spirit, Sacred Heart, and more |
| **📿 Rosary** | Guided Rosary prayers with all mysteries |
| **👤 User Profile** | Choose language (EN/SW) and display name; stored locally on your device only |
| **🎨 Liturgical Themes** | UI colors change by liturgical season (Ordinary, Advent, Christmas, Lent, Easter, etc.) + dark mode |
| **🔔 Local Notifications** | Prayer reminders and feast-day alerts via Capacitor local notifications |
| **🔒 Privacy-First** | No central database or tracking servers. Your name stays on your phone. Uninstalling erases all data |

## 📱 Screenshots

> *(Add screenshots here of the app in light/dark mode and different liturgical themes)*

---

## 🛠 Tech Stack

| Component | Version |
|-----------|---------|
| Framework | Capacitor 8.1.0 (core, CLI, Android) |
| Language | Vanilla JavaScript (no bundler, no TypeScript, no framework) |
| UI | HTML5 + CSS3 (CSS custom properties for theming) |
| Android | Gradle 9.1.0, AGP 9.0.1, SDK 36 (min SDK 24) |
| Java | JDK 17+ required |
| Notifications | `@capacitor/local-notifications` 8.0.1 |
| App ID | `com.salazakikatoliki.oraetlabora` |

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** (≥ 22)
- **Android Studio** with Android SDK (SDK 36)
- **JDK 17 or newer** (required by AGP 9)

### One-command setup (macOS / Linux / Windows)

```bash
# Clone the repository
git clone https://github.com/your-username/sala-za-kikatoliki.git
cd sala-za-kikatoliki

# Run setup (installs deps, detects SDK & Java, syncs Android, offers to build APK/AAB)
npm run setup
```

On macOS/Linux you can also run `./setup.sh`, and on Windows `setup.bat`.

### Everyday development loop

```bash
# 1. Edit files in www/ (HTML, CSS, JS)
# 2. Copy changes into the Android project and run on device/emulator:
npm run copy && npm run run:android

# Live-reload during development (auto-refresh on save):
npm run live

# Build a signed release AAB for the Play Store:
npm run build:release
```

### Available npm scripts

| Script | Description |
|--------|-------------|
| `npm run setup` | One-time setup: detect SDK/Java, install deps, sync Android, build (interactive) |
| `npm run copy` | Copy `www/` files into the Android project |
| `npm run sync` | Sync Capacitor plugins + copy web assets |
| `npm run build:android` | Build debug APK (`assembleDebug`) |
| `npm run install:android` | Install debug APK on connected device |
| `npm run build:release` | Build signed release AAB (`bundleRelease`) |
| `npm run run:android` | Build, install, and launch on device/emulator |
| `npm run open:android` | Open Android project in Android Studio |
| `npm run live` | Live-reload on device/emulator |

---

## 📁 Project Structure

```
sala-za-kikatoliki/
├── www/                    # Web source of truth (HTML, CSS, JS)
│   ├── index.html          # Main app UI
│   ├── script.js           # Liturgical engine + app logic
│   ├── styles.css          # Styling & liturgical themes
│   ├── readings.js         # Daily Mass readings database
│   ├── novenas.js          # 29 novenas data
│   └── readings-integration.js # Daily readings navigator
├── android/                # Android native project (Capacitor)
├── scripts/                # Build & setup helpers
│   ├── setup.js            # Cross-platform one-shot setup
│   └── gradle.js           # Cross-platform Gradle wrapper runner
├── final/                  # Final release build files
├── old/                    # Legacy version (reference)
├── index.html              # Public privacy & data commitment page
├── capacitor.config.json   # Capacitor configuration
├── package.json            # Node.js dependencies & scripts
├── setup.sh                # macOS/Linux setup entry point
├── setup.bat               # Windows setup entry point
├── sala-za-kikatoliki-key  # Release signing keystore (PKCS#12)
├── LICENSE                 # MIT License
└── README.md               # This file
```

---

## 🌍 Language Support

The app is fully bilingual:

- **English** — default
- **Kiswahili** — switchable via in-app language selector

All prayers, readings, novenas, and UI text are available in both languages.

---

## 🔒 Privacy

Sala Za Kikatoliki is designed with your privacy in mind:

- **No central database** — nothing is sent to our servers
- **No tracking** — no analytics, no advertising SDKs
- **Local storage only** — your display name and preferences stay on your device
- **Full user control** — uninstalling the app or clearing app storage permanently erases all data

Read our full [Privacy & Data Commitment](./index.html).

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Make your changes
4. Test on Android (emulator or physical device)
5. Commit your changes (`git commit -m "Add: your feature"`)
6. Push to the branch (`git push origin feature/your-feature`)
7. Open a pull request

### Code Style

- Vanilla JavaScript — no frameworks or bundlers
- Use `data-en` / `data-sw` attributes for bilingual text
- Follow existing CSS custom property naming for themes
- Test liturgical date calculations across multiple years

---

## 🙏 Acknowledgments

- **Anollian Mushi** — CEO & Founder, AnoDomino Company
- **Samantha George** — Co-developer
- **Padri Pamphilius Ngowi**, **Padri James Nwauzor**, **Frateri Sibusiso Ndaba**, **Sister Hermania**, **Tijmen de Brouwer** — spiritual and technical guidance
- Prayers sourced from Radio Maria Tanzania, EWTN, Rozari Hai Mtandaoni (rozarihai.or.tz), and "Chuo Kidogo cha Sala"
- Scriptures from *The African Bible* (St Paul Communications, 1999) and *Biblia Takatifu* (T.M.P. Book Department, Tabora, 1967)

---

## 📞 Contact

**Anollian Mushi**  
CEO & Founder, AnoDomino Company  
📧 anollianmushi005@gmail.com  
📧 anodomino.info@gmail.com

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

> *"Ora et Labora" — Pray and Work*  
> © 2026 AnoDomino Company: Sala Za Kikatoliki. All Rights Reserved.
