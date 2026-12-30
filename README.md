# System Telewizji Szkolnej

Prosty system zarządzania treścią dla ekranów informacyjnych w szkole, przystosowany do **w pełni lokalnego uruchomienia w sieci LAN** oraz codziennej obsługi przez osoby nietechniczne (np. sekretariat).

---

## Najważniejsze funkcje

- **Ekran TV (`/`)**: automatycznie odświeżany układ 3-kolumnowy (lewa / centrum / prawa) z paskiem informacyjnym, zegarem, pogodą, odliczaniem do wydarzenia, odliczaniem do dzwonka, motywami kolorystycznymi i szczęśliwym numerkiem.
- **Zastępstwa**: dodawanie na dzisiaj lub przyszłe dni, automatyczne ukrywanie archiwalnych wpisów na TV, opcjonalna sala (np. odwołana lekcja), import z pliku CSV, konfiguracja dzwonków oraz masowe czyszczenie starych wpisów.
- **Ogłoszenia**: proste formatowanie tekstu, opcjonalny kod QR oraz opcjonalna data wygaśnięcia (*"Wyświetlaj do dnia"*).
- **Treść centralna**: prezentacja PDF (automatyczny pokaz slajdów), plakat graficzny lub zapętlony film wideo przechowywane lokalnie.
- **Galeria, pasek wiadomości i osadzone strony (Iframe)**: wspiera linki lokalne w sieci szkolnej oraz embedy YouTube, Instagram, Spotify i TikTok.
- **Szczęśliwy numerek**: ręczne wpisanie, losowanie w konfigurowalnym zakresie, automatyczne losowanie o wybranej godzinie oraz szybkie wyłączenie.
- **Komunikat pilny i tryb nocny**: możliwość wyświetlenia komunikatu pilnego (jako baner lub na pełnym ekranie) oraz harmonogram trybu nocnego poza godzinami pracy szkoły i w weekendy.
- **Role i bezpieczeństwo**: podział na `admin` (informatyk) i `editor` (sekretariat), dziennik aktywności (`AuditLog` z 30-dniową retencją) oraz lokalne ciasteczko sesji JWT.
- **Odporność na brak internetu**: w razie utraty łączności z siecią zewnętrzną widget pogody ukrywa się zamiast pokazywać nieprawdziwe dane.

---

## Szybkie uruchomienie lokalne (Docker Compose, zalecane)

To najprostszy sposób na postawienie systemu w szkole. Kontenery mają ustawione `restart: unless-stopped`, więc po zaniku prądu lub restarcie serwera wszystko uruchomi się samoczynnie.

1. **Sklonuj repozytorium:**
```bash
git clone https://github.com/Domun335/school-television-system.git
cd school-television-system
```

2. **Skonfiguruj plik `.env`:**
```bash
cp .env.example .env
```
Wygeneruj klucz sesji i wpisz go w polu `SECRET_KEY` w pliku `.env`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
(Na Windows bez Node.js możesz też użyć PowerShella lub dowolnego generatora losowego ciągu min. 32 znaków.)

Zmienna `COOKIE_SECURE` powinna pozostać ustawiona na `false` dla dostępu po HTTP w lokalnej sieci szkolnej (np. `http://192.168.1.10:3000`). Ustaw ją na `true` wyłącznie wtedy, gdy panel administracyjny działa za HTTPS (np. reverse proxy).

3. **Przygotuj katalog na wgrywane pliki.** Na Linuksie utwórz go i nadaj dostęp użytkownikowi kontenera (UID i GID 1001):
```bash
mkdir -p data/uploads
sudo chown -R 1001:1001 data/uploads
sudo chmod -R u+rwX data/uploads
```
Na Docker Desktop utwórz katalog `data/uploads` w repozytorium i upewnij się, że Docker ma do niego dostęp. W PowerShellu użyj `New-Item -ItemType Directory -Force data/uploads`.

4. **Uruchom aplikację i bazę MongoDB:**
```bash
docker compose up -d --build
```

5. **Pierwsze uruchomienie:**
Wejdź na `http://<IP-serwera>:3000/adminpanel`. System automatycznie przekieruje Cię do kreatora pierwszego konta administratora (`/first-signup`). Później możesz dodać osobne konto `Edytor` dla sekretariatu.

Pliki (zdjęcia, PDF, wideo) są zapisywane w katalogu `./data/uploads` (zamontowanym do `/app/public/uploads` w kontenerze), a baza danych w wolumenie Dockera `mongo_data`.

---

## Uruchomienie ręczne (bez Dockera)

### Wymagania

- **Node.js** 20+ (zalecane 22 LTS)
- Lokalna instancja **MongoDB** 6 lub 7

### Kroki instalacji

```bash
npm install
cp .env.example .env
# Uzupełnij MONGODB_URI, SECRET_KEY (min. 16 znaków, zalecane 32+) oraz opcjonalnie COOKIE_SECURE
npm run build
npm run start
```

Tryb deweloperski:
```bash
npm run dev
```

Aplikacja będzie dostępna pod adresem `http://localhost:3000` (oraz pod lokalnym IP serwera w sieci LAN).

---

## Aktualizacja (Docker Compose)

Aby zaktualizować działającą instancję do najnowszej wersji:

```bash
git pull
docker compose up -d --build
```

Dane w wolumenie `mongo_data` oraz pliki w katalogu `./data/uploads` zostaną zachowane.

---

## Tryb kiosku na ekranach TV

Na komputerze lub mini-PC podłączonym do telewizora w szkole uruchom przeglądarkę w trybie pełnoekranowego kiosku (przykład dla Chromium/Chrome):

```bash
chromium --kiosk --noerrdialogs --disable-infobars http://<IP-serwera>:3000
```

Na działającym ekranie możesz też użyć klawisza **F**, aby przełączyć tryb pełnoekranowy.

---

## Kopia zapasowa (Backup)

### Eksport konfiguracji i treści (JSON)

Administrator może pobrać kopię zapasową konfiguracji i treści przez endpoint `GET /api/backup`. Plik JSON zawiera ustawienia ekranu, dzwonki, ogłoszenia, zastępstwa, galerię, iframe i treść centralną. Ze względów bezpieczeństwa eksport nie obejmuje kolekcji użytkowników ani hashy haseł.

### Pełny backup (Docker Compose)

Dla pełnej kopii bazy MongoDB i wgranych plików wystarczą dwa polecenia:

```bash
# 1. Zrzut bazy MongoDB
docker compose exec -T mongo mongodump --archive --db=school-tv > backup-school-tv.archive

# 2. Kopia wgranych plików (PDF, zdjęcia, wideo)
tar -czf backup-uploads.tar.gz data/uploads
```

Przywracanie bazy:
```bash
docker compose exec -T mongo mongorestore --archive --drop < backup-school-tv.archive
```

---

## Rozwiązywanie problemów

- **Kontener `app` nie uruchamia się po `docker compose up`**: sprawdź, czy zmienna `SECRET_KEY` w pliku `.env` jest uzupełniona i ma minimum 16 znaków (zalecane 32+).
- **Nie można się zalogować do panelu po HTTP w sieci LAN**: upewnij się, że w pliku `.env` ustawione jest `COOKIE_SECURE=false`. Wartość `true` wymaga połączenia przez HTTPS.
- **Ekran TV lub panel nie otwiera się z innego komputera**: sprawdź, czy zapora sieciowa (firewall) na serwerze przepuszcza ruch przychodzący na porcie `3000`.

---

## Architektura

- **`app/`**: strony i endpointy API (Next.js App Router).
- **`app/uploads/[...path]/route.js`**: dynamiczne serwowanie plików wgrywanych w trakcie działania aplikacji (istotne dla buildu `standalone`).
- **`components/`**: komponenty ekranu TV (`display/`), panelu admina (`admin/`), formularzy (`crud/`) oraz UI (`ui/`).
- **`hooks/`**: własne hooki React.
- **`lib/`**: modele Mongoose, helpery walidacji, daty, pogody i odpowiedzi API.
- **`proxy.js`**: warstwa ochronna Next.js 16 (pierwsze uruchomienie `/first-signup`, kontrola sesji i uprawnień dla `/adminpanel`).
- **`public/uploads/`**: lokalny katalog przechowywania zdjęć, prezentacji PDF i filmów (w Docker Compose montowany z `./data/uploads`).

---

## Stack technologiczny

| Technologia | Wersja / opis |
|---|---|
| Next.js | 16 (App Router) |
| React | 19 |
| MongoDB / Mongoose | 7 / 9 |
| Tailwind CSS | 4 |
| shadcn/ui | styl `new-york` (Radix UI) |
| Zod / jose / SWR | 4 / 6 / 2 |
| react-pdf / qrcode | 10 / 1.5 |

---

## Licencja

Kod własny projektu jest udostępniany na warunkach [PolyForm Noncommercial License 1.0.0](LICENSE).

- Szkoły publiczne i prywatne, organizacje non-profit oraz pozostałe podmioty wymienione w licencji mogą korzystać z systemu bezpłatnie.
- Dopuszczone jest także korzystanie w celach niekomercyjnych, w tym modyfikowanie i udostępnianie kodu zgodnie z licencją.
- Użycie komercyjne, które nie mieści się w celach dozwolonych przez licencję, wymaga odrębnej licencji od uprawnionego podmiotu. W tej sprawie można skontaktować się z autorem projektu ([Domun335](https://github.com/Domun335)).
- Zależności i inne materiały osób trzecich pozostają na warunkach ich własnych licencji.

Powyższe informacje są skrótem; pełne warunki znajdują się w pliku [LICENSE](LICENSE).

---

*Repozytorium: [github.com/Domun335/school-television-system](https://github.com/Domun335/school-television-system)*
