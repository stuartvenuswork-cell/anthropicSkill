# Corporate Environment Node.js & Project Setup Guide

This guide provides a comprehensive walkthrough to install Node.js, configure local workspaces, resolve corporate proxy/SSL blocks, compile database dependencies, and configure Visual Studio Code on highly restricted corporate environments (e.g., Tesco network architectures, custom firewalls, proxy blocks, and non-admin user profiles).

---

## 📋 Table of Contents
1. [Prerequisites & Core Architecture Quick Reference](#1-prerequisites--core-architecture-quick-reference)
2. [Step-by-Step Manual Node.js Binary Deployment](#2-step-by-step-manual-nodejs-binary-deployment)
3. [Managing Dynamic Path Registrations (Short-Term vs. Permanent)](#3-managing-dynamic-path-registrations-short-term-vs-permanent)
4. [Bypassing Corporate SSL Proxy Firewalls (`local issuer certificate` Error)](#4-bypassing-corporate-ssl-proxy-firewalls-local-issuer-certificate-error)
5. [Staging the Project Files & Resolving `package.json` Missing Errors](#5-staging-the-project-files--resolving-packagejson-missing-errors)
6. [Generating Prisma Database Clients (Fixing Next.js 500 Errors)](#6-generating-prisma-database-clients-fixing-nextjs-500-errors)
7. [Visual Studio Code Configuration Integration (`settings.json`)](#7-visual-studio-code-configuration-integration-settingsjson)
8. [Cleanup: Complete Removal of Claude CLI Components](#8-cleanup-complete-removal-of-claude-cli-components)

---

## 1. Prerequisites & Core Architecture Quick Reference

When developing on highly managed corporate assets, typical command-line package installers like `winget install OpenJS.NodeJS.LTS --scope user` will successfully write binary software files into local directories. However, security restrictions routinely prevent these tools from updating system environment paths permanently or cause background network downloads to fail.

### Command Matrix Cheat-Sheet

| Operational Context | Error / Log Message | Action / Remedy Command |
| :--- | :--- | :--- |
| Initial Environment Setup | `The term 'node' is not recognized...` | `$env:Path += ";C:\Users\SAnderson3\NodeJS"` |
| Prisma / NPM Package Retrieval | `unable to get local issuer certificate` | `$env:NODE_TLS_REJECT_UNAUTHORIZED = "0"` |
| Project Server Initialization | `ENOENT: no such file or directory` | Unpack project zip directly or execute `npm init -y` |
| Web Runtime Crash (Next.js) | `Module not found: Can't resolve '@/generated/prisma'` | `npx prisma generate` |

---

## 2. Step-by-Step Manual Node.js Binary Deployment

If `winget` installation pathways get isolated by group policies, downloading and staging the raw portable ZIP package directly into unprivileged user space completely isolates execution from Windows Registry permission checks.

### Implementation Process:
1. Open PowerShell and create an isolated home for Node.js inside your personal user profile directory:
   ```powershell
   New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\NodeJS"
   ```
2. Download the official node runtime zip binary package:
   ```powershell
   Invoke-WebRequest -Uri "https://nodejs.org/dist/v20.11.1/node-v20.11.1-win-x64.zip" -OutFile "$env:USERPROFILE\NodeJS\node.zip"
   ```
3. Move into the targeted directory workspace:
   ```powershell
   cd C:\Users\SAnderson3\NodeJS
   ```
4. Extract the compressed file architecture natively:
   ```powershell
   Expand-Archive -Path "node.zip" -DestinationPath "." -Force
   ```
5. Relocate components explicitly out of versioned nested directories up into your absolute workspace root (`-Destination` is the mandatory parameter identifier):
   ```powershell
   Move-Item -Path "node-v20.11.1-win-x64\*" -Destination "." -Force
   ```
6. Clean out configuration leftovers and zip data maps:
   ```powershell
   Remove-Item -Recurse -Force "node-v20.11.1-win-x64", "node.zip"
   ```

---

## 3. Managing Dynamic Path Registrations (Short-Term vs. Permanent)

PowerShell determines execution capabilities based on active memory segments map arrays stored inside the `$env:Path` variable environment list. Since manual binaries are placed outside traditional default system roots, they must be registered.

### Active Terminal Bridge (Temporary - Session Level Only)
If your terminal fails to recognize commands, inject the direct folder link immediately:
```powershell
$env:Path += ";C:\Users\SAnderson3\NodeJS"
```
* **Scope Definition**: This command works **exclusively** for the active PowerShell tab window currently open. Closing the terminal or launching a separate folder path project session window completely purges this memory map.

### Global System Fallback (Alternative Attempt)
If registry permissions allow local user assignments, user scope assignments can be written via:
```powershell
[Environment]::SetEnvironmentVariable("Path", $env:Path + ";C:\Users\SAnderson3\NodeJS", "User")
```
*Note: In corporate systems, group profiles frequently block structural changes using this command. If this command does not automatically apply after a console restart, proceed directly to Section 7 for the VS Code automation workaround.*

---

## 4. Bypassing Corporate SSL Proxy Firewalls (`local issuer certificate` Error)

Enterprise deep-packet proxy firewalls inspect outgoing internet traffic by intercepting transport layers. Node.js applications and CLI compilation utilities reject these custom corporate certificates by default, breaking network processes during binary downloads.

### Bypass Sequence:
To let Node and Prisma connect over the network and retrieve data, execute this configuration chain:
```powershell
# Temporarily direct the Node.js runtime core engine to overlook missing local root authorities
$env:NODE_TLS_REJECT_UNAUTHORIZED = "0"

# Adjust NPM settings to skip strict secure socket layer validation routines
npm config set strict-ssl false
```

### Safety Restoration Pipeline:
Once the necessary download tasks (like database components or package assets) finish, re-enable standard corporate security protocols:
```powershell
# Restore standard Node security layers
Remove-Item env:NODE_TLS_REJECT_UNAUTHORIZED

# Turn strict SSL validation back on for npm
npm config set strict-ssl true
```

---

## 5. Staging the Project Files & Resolving `package.json` Missing Errors

Executing commands like `npm run dev` or `npm run setup` inside a location that doesn't contain a standard `package.json` manifest descriptor template causes NPM to throw an `ENOENT` fatal exit error.

### Action Plan for Existing Project Archives (e.g., `uigen.zip` from Course Material):
1. Confirm that your specific file package (`uigen.zip`) is located inside your active development workspace, such as: `C:\Users\SAnderson3\OneDrive - Tesco\Python\Anthropic Skill`.
2. Extract the file contents cleanly into the root of this folder workspace:
   ```powershell
   Expand-Archive -Path "uigen.zip" -DestinationPath "." -Force
   ```
3. Use the directory check command to verify you are working in the directory that contains `package.json`:
   ```powershell
   Get-ChildItem
   ```
   *(Note: If the archive unpacks into a subfolder named `\uigen`, ensure you move your command prompt focus using `cd uigen` before running your development commands!)*

---

## 6. Generating Prisma Database Clients (Fixing Next.js 500 Errors)

Web applications running on frameworks like Next.js often use Object-Relational Mapping (ORM) modules like Prisma to communicate with a local database file (such as SQLite). If these internal system abstractions are not built when setting up the project, loading localhost in your browser returns a `500 Internal Server Error` stating: `Module not found: Can't resolve '@/generated/prisma'`.

### Client Generation Steps:
1. Ensure your terminal has an active path connection to Node, and run the Prisma generation engine command:
   ```powershell
   npx prisma generate
   ```
2. If your schema models are stored in non-standard project folders, run the generator by pointing directly to the target schema file path:
   ```powershell
   npx prisma generate --schema=./prisma/schema.prisma
   ```
3. Once the output log prints `✔ Generated Prisma Client`, start your local development engine:
   ```powershell
   npm run dev
   ```

---

## 7. Visual Studio Code Configuration Integration (`settings.json`)

To keep from manually running `$env:Path` commands whenever you open an integrated console window or switch project workspaces, configure VS Code to automatically inject your path parameters whenever a terminal session initializes.

### Configuration Integration Process:
1. Open VS Code and open your settings configuration profile directly using `Ctrl` + `,`.
2. Type **`terminal profile windows`** in the configuration lookup context engine.
3. Click on the structural link titled **Edit in settings.json**.
4. Replace the entire content profile cleanly with this **100% syntactically correct, validated JSON map**:

```json
{
    "python.defaultInterpreterPath": "c:\\Program Files (x86)\\Python\\python.exe",
    "search.showLineNumbers": true,
    "zenMode.hideLineNumbers": false,
    "notebook.lineNumbers": "on",
    "python.analysis.typeCheckingMode": "standard",
    "terminal.integrated.enableMultiLinePasteWarning": "never",
    "notebook.output.scrolling": true,
    "notebook.output.textLineLimit": 50,
    "claudeCode.preferredLocation": "panel",
    "terminal.integrated.mouseWheelScrollSensitivity": 3,
    "terminal.integrated.gpuAcceleration": "off",
    "terminal.integrated.env.windows": {
        "PATH": "${env:PATH};C:\\Users\\SAnderson3\\NodeJS"
    }
}
```
5. Save changes completely by pressing `Ctrl` + `S`. This overrides system limitations and ensures node and npm components load automatically in every terminal instance.

---

## 8. Cleanup: Complete Removal of Claude CLI Components

If you decide to uninstall the Claude CLI engine along with its cache configurations and workspace hooks, use this cleanup procedure to safely remove them from your local profile:

```powershell
# 1. Permanently remove the core executable binary link file
Remove-Item -Force "C:\Users\SAnderson3\.local\bin\claude.exe"

# 2. Delete the hidden application logging, telemetry data maps, and security token folders
Remove-Item -Recurse -Force "$env:USERPROFILE\.claude" -ErrorAction SilentlyContinue

# 3. Clean out global JSON configuration files from your user profile root folder
Remove-Item -Force "$env:USERPROFILE\.claude.json" -ErrorAction SilentlyContinue
```