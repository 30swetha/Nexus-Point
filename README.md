# Nexus Point 🚀

Nexus Point is a premium, state-of-the-art universal mobile and web application built using **Expo (SDK 56)** and **React Native**. It serves as an AI-powered knowledge and productivity hub tailored for professionals and students across four specialized fields: **Nursing**, **Sports Science**, **Technology**, and **MBA**.

---

## 🌟 Key Features

*   **Customized Professional Hubs:** Tailored dashboards showing relevant recommendations, suggested questions, and dynamic cards for each select profession.
*   **NexusAI Assistant Chat:** Interactive chat interface powered by **Anthropic's Claude 3.5 Sonnet** (via `expo-router` fetch requests) with a robust offline mock response system if no API key is provided.
*   **Academic Paper Search:** Integrated research engine querying the **PubMed API** (for Nursing and Sports Science) and the **arXiv API** (for Technology and MBA) with direct links to published journals.
*   **Event Scheduling & Management:** A calendar integration for browsing events, scheduling custom sessions, and syncing directly with the local device calendar.
*   **Dynamic Post Creator:** Creative feed posting interface supporting location attachments, custom image picking, and event linking.
*   **Universal Responsive Design:** Seamless glassmorphism styling, clean animations, and a unified dark/light mode engine that runs on iOS, Android, and Web.

---

## 🛠️ Tech Stack

*   **Framework:** [Expo (SDK 56)](https://docs.expo.dev/versions/v56.0.0/) & React Native
*   **Language:** TypeScript
*   **State Management:** [Zustand](https://github.com/pmndrs/zustand) (with offline persistence via `AsyncStorage`)
*   **Navigation:** [Expo Router v3](https://docs.expo.dev/router/introduction/) (File-based navigation, typed routes, and custom layouts)
*   **Styling:** Native StyleSheet combined with custom module themes (Sora & Space Grotesk Google Fonts)
*   **Animations:** React Native Reanimated

---

## 📁 Project Structure

Below is the directory structure outlining the organization of Nexus Point:

```bash
Nexus Point/
├── assets/                  # App assets (icons, splash screens, custom images)
├── scripts/                 # Utility scripts (e.g., project resets)
├── src/                     # Core application source code
│   ├── app/                 # Expo Router file-based pages and layouts
│   │   ├── (auth)/          # Authentication, splash, and onboarding routes
│   │   │   ├── login.tsx
│   │   │   ├── profession.tsx
│   │   │   └── splash.tsx
│   │   ├── (tabs)/          # Main application tab views
│   │   │   ├── chat.tsx
│   │   │   ├── events.tsx
│   │   │   ├── home.tsx
│   │   │   ├── papers.tsx
│   │   │   └── post.tsx
│   │   ├── _layout.tsx      # Root application layout (fonts, providers, state sync)
│   │   └── index.tsx        # Initial entry redirect route
│   ├── components/          # Reusable UI component modules
│   │   ├── ui/              # Atom/molecule layout components (event cards, chat bubbles, toasts)
│   │   └── themed-text.tsx  # Dynamic styling-aware components
│   ├── constants/           # Styling variables, spacing metrics, and theme colors
│   ├── hooks/               # Custom React hooks (theme context, dark mode triggers)
│   ├── lib/                 # Core business logic & API clients (Claude, arXiv, PubMed)
│   └── store/               # Global state modules (Zustand)
├── .env.example             # Template file for secure environment variables
├── .gitignore               # Configured Git ignore list
├── app.json                 # Expo configurations
├── package.json             # NPM dependencies and commands
└── tsconfig.json            # TypeScript compiler configuration
```

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have the following installed:
*   [Node.js (v18 or higher recommended)](https://nodejs.org/)
*   [Git](https://git-scm.com/)
*   Expo Go app on your physical device (to run via mobile), or configured simulators (Xcode/Android Studio).

### 2. Installation
Clone the repository and install the project dependencies:
```bash
git clone https://github.com/YOUR_USERNAME/nexus-point.git
cd nexus-point
npm install
```

### 3. Securing API Credentials
Nexus Point uses the Anthropic Claude API to power its chat functionality. To prevent exposing API keys on GitHub, they are loaded via environment variables and ignored by Git.

1.  Locate the `.env.example` file in the root directory.
2.  Duplicate this file and rename it to `.env` (or `.env.local`):
    ```bash
    cp .env.example .env
    ```
3.  Open the newly created `.env` file and insert your API key:
    ```env
    EXPO_PUBLIC_ANTHROPIC_API_KEY=sk-ant-api03...
    ```

*Note: If no API key is specified, the application will automatically fall back to its smart mock simulation system, allowing complete offline execution.*

### 4. Running the Development Server
Start the Expo Metro Bundler:
```bash
npm run start
```
From the interactive terminal window, you can run:
*   `a` to launch the Android emulator.
*   `i` to launch the iOS simulator.
*   `w` to launch the web client in browser.
*   Scan the QR code with your phone camera or the **Expo Go** application to test on a physical device.

---

## 🔒 Safe GitHub Upload Checklist

Before pushing this project live to any public GitHub repository, complete these verification steps:

1.  **Check Untracked Files:** Make sure you do not track active `.env` files. Run:
    ```bash
    git status
    ```
    Ensure that **`.env`** and **`.env.local`** are *not* listed under "untracked files."
2.  **Verify Gitignore:** The updated [.gitignore](file:///d:/code/Nexus%20point/.gitignore) contains the rules:
    ```gitignore
    .env
    .env.*
    !.env.example
    ```
    This matches all formats of environment files while keeping the template visible.
3.  **Confirm No Hardcoded Keys:** Never insert keys directly into [anthropic.ts](file:///d:/code/Nexus%20point/src/lib/anthropic.ts) or any other file under `src/`. Always access them using `process.env.EXPO_PUBLIC_...`.
