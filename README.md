# Cards

Django backend with a React/Vite frontend.

## Local setup (Windows)

Requirements: Python 3.11+, Node.js 22 LTS, and Git. The setup script uses
the project's pinned pnpm version automatically (with an npm fallback on
Windows), so you do not need to install pnpm separately.

1. Install Git from https://git-scm.com/download/win, Python 3.11+ from
   https://www.python.org/downloads/ (select **Add Python to PATH**), and Node
   22 LTS from https://nodejs.org/.
2. In PowerShell, clone the repository and open it in VS Code:

```powershell
git clone https://github.com/RobinDhami/Cards.git
cd Cards
code .
```

3. Open the integrated PowerShell terminal in VS Code.
4. Run the setup command below. The first run uses local SQLite automatically;
   PostgreSQL is optional and only needed when you explicitly set `DATABASE_URL`.

```powershell
.\setup.cmd
.\run-dev.cmd
```

The setup script creates an ignored `.env`, installs Python packages into `.venv`, installs and builds the React frontend, applies database migrations, and runs Django's system checks.

For frontend development in a second terminal:

```powershell
cd frontend
pnpm dev
```

The Django app runs at `http://127.0.0.1:8000`; Vite runs at `http://127.0.0.1:5173`.

## Push changes to main

```powershell
git status
git add .
git commit -m "Describe your change"
git push origin main
```

Never commit `.env`, database files, uploaded media, or virtual environments.
