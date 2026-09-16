# 📺 System Telewizji Szkolnej

System zarządzania treścią dla szkolnej telewizji wewnętrznej — aplikacja webowa zbudowana w technologii Next.js, umożliwiająca wyświetlanie ogłoszeń, harmonogramów i innych materiałów na ekranach w placówce szkolnej.

🌐 **Demo:** [school-television-system.vercel.app](https://school-television-system.vercel.app)

---

## 📖 Opis projektu

System Telewizji Szkolnej to aplikacja webowa przeznaczona do zarządzania i wyświetlania treści na ekranach informacyjnych w środowisku szkolnym. Projekt oparty jest na frameworku **Next.js** z wykorzystaniem App Router, komponentów React oraz warstwy proxy do komunikacji z zewnętrznymi źródłami danych.

Architektura aplikacji obejmuje:

- **`app/`** — routing i strony aplikacji (Next.js App Router)
- **`components/`** — reużywalne komponenty
- **`hooks/`** — własne hooki React
- **`lib/`** — pomocnicze funkcje i konfiguracja
- **`proxy.js`** — serwer proxy do obsługi zewnętrznych API

---

## ⚙️ Instalacja

### Wymagania wstępne

- **Node.js** w wersji 18.x lub nowszej
- **npm**, **yarn**, **pnpm** lub **bun**

### Kroki instalacji

1. **Sklonuj repozytorium:**
```bash
git clone https://github.com/Domun335/school-television-system.git
cd school-television-system
```

2. **Zainstaluj zależności:**
```bash
npm install
# lub
yarn install
# lub
pnpm install
```

3. **Skonfiguruj zmienne środowiskowe:**
```bash
cp .env.example .env.local
```

Uzupełnij plik `.env.local` wymaganymi wartościami zgodnie z komentarzami w `.env.example`.

4. **Uruchom serwer deweloperski:**
```bash
npm run dev
```

Aplikacja będzie dostępna pod adresem [http://localhost:3000](http://localhost:3000).

---

## 🚀 Użycie

### Tryb deweloperski
```bash
npm run dev
```

### Budowanie wersji produkcyjnej
```bash
npm run build
npm run start
```

---

## ✨ Funkcje

- 🖥️ **Wyświetlanie treści na ekranach** — prezentacja ogłoszeń, harmonogramów i materiałów informacyjnych
- ⚡ **Architektura Next.js App Router** — wydajny routing po stronie serwera i klienta
- 🧩 **Komponenty shadcn/ui** — spójny i profesjonalny interfejs użytkownika
- 🔁 **Serwer proxy** — bezpieczna komunikacja z zewnętrznymi API i źródłami danych
- 📱 **Responsywny interfejs** — obsługa różnych rozdzielczości ekranów
- 🔧 **Własne hooki React** — modułowa logika biznesowa w katalogu `hooks/`

---

## 🛠️ Stack technologiczny

| Technologia | Wersja |
|---|---|
| Next.js | 14+ (App Router) |
| React | 18+ |
| JavaScript | ES2022+ |
| CSS | Tailwind CSS |
| shadcn/ui | najnowsza |

---

## 📄 Licencja

Projekt jest udostępniony na licencji **MIT**. Szczegóły znajdziesz w pliku [LICENSE](./LICENSE).

---

*Repozytorium: [github.com/Domun335/school-television-system](https://github.com/Domun335/school-television-system)*
