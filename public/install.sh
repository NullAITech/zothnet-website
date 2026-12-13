#!/usr/bin/env bash
# ==============================================================================
# ⚡ ZothNet Sovereign Darknet Mesh Universal Installer (Linux & macOS)
# Engineered by 1nc0gn30 (@1nc0gn30) • NullAI Platform
# ==============================================================================
set -e

BOLD="\033[1m"
GOLD="\033[38;2;184;134;11m"
GREEN="\033[32m"
RED="\033[31m"
RESET="\033[0m"

echo -e "${GOLD}${BOLD}"
cat << 'EOF'
 ☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵
   ______  ____  ______ __  ___   _   _________________
  /_  / / / / / /_  __// / / / | / / / ____/_  __/ ___/
   / / / / / /   / /  / /_/ /  |/ / / __/   / /  \__ \ 
  / /_/ /_/ /___/ /  / __  / /|  / / /___  / /  ___/ / 
 /___/\____/_____/  /_/ /_/_/ |_/ /_____/ /_/  /____/  
 ☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵☵
EOF
echo -e "${RESET}"
echo -e "${BOLD}Installing ZothNet Sovereign Darknet Mesh Daemon & Onion Proxy (v1.3.0)...${RESET}"

# 1. Detect OS and Architecture
OS="$(uname -s)"
ARCH="$(uname -m)"
BIN_NAME=""

if [ "$OS" = "Linux" ]; then
  if [ "$ARCH" = "x86_64" ] || [ "$ARCH" = "amd64" ]; then
    BIN_NAME="zothnet-linux-amd64"
  elif [ "$ARCH" = "aarch64" ] || [ "$ARCH" = "arm64" ]; then
    BIN_NAME="zothnet-linux-arm64"
  else
    echo -e "${RED}[!] Unsupported Linux architecture: ${ARCH}. Please build from source.${RESET}"
    exit 1
  fi
elif [ "$OS" = "Darwin" ]; then
  if [ "$ARCH" = "arm64" ]; then
    BIN_NAME="zothnet-darwin-arm64"
  else
    BIN_NAME="zothnet-darwin-amd64"
  fi
else
  echo -e "${RED}[!] Unsupported operating system: ${OS}.${RESET}"
  echo -e "For Windows, run: ${GOLD}iwr -useb https://zothnet.nullai.tech/install.ps1 | iex${RESET}"
  exit 1
fi

BIN_URL="https://zothnet.nullai.tech/downloads/${BIN_NAME}"
echo -e "[*] Detected platform: ${GOLD}${OS} (${ARCH})${RESET} -> Downloading ${BIN_NAME}..."

# 2. Target installation directory
TARGET_DIR="${HOME}/.local/bin"
mkdir -p "$TARGET_DIR"
TARGET_BIN="${TARGET_DIR}/zothnet"

if command -v curl >/dev/null 2>&1; then
  curl -fsSL "$BIN_URL" -o "$TARGET_BIN"
elif command -v wget >/dev/null 2>&1; then
  wget -qO "$TARGET_BIN" "$BIN_URL"
else
  echo -e "${RED}[!] Neither curl nor wget was found. Please install either to continue.${RESET}"
  exit 1
fi

chmod +x "$TARGET_BIN"

# 3. Create Desktop Launcher Entry (Linux only)
if [ "$OS" = "Linux" ]; then
  DESKTOP_DIR="${HOME}/.local/share/applications"
  mkdir -p "$DESKTOP_DIR"

  cat << EOF > "${DESKTOP_DIR}/zothnet.desktop"
[Desktop Entry]
Name=ZothNet Sovereign Browser
Comment=Sovereign Darknet Mesh Workstation & App Engine
Exec=${TARGET_BIN} run
Icon=utilities-terminal
Terminal=true
Type=Application
Categories=Network;Security;WebBrowser;
EOF
  chmod +x "${DESKTOP_DIR}/zothnet.desktop"
fi

# 4. Completion
echo -e "\n${GREEN}${BOLD}[✓] ZothNet installed successfully!${RESET}"
echo -e "Binary location: ${GOLD}${TARGET_BIN}${RESET}"
echo -e "\nMake sure ${GOLD}${TARGET_DIR}${RESET} is in your PATH."
echo -e "To launch the sovereign daemon with loopback SOCKS5 onion proxy:"
echo -e "    ${GOLD}zothnet run --socks5 127.0.0.1:19281${RESET}"
echo -e "To launch the 15-tool Model Context Protocol (MCP) stdio server:"
echo -e "    ${GOLD}zothnet mcp${RESET}"
echo -e "To launch the live terminal telemetry monitor:"
echo -e "    ${GOLD}zothnet monitor${RESET}"
echo -e "\nOr open in your browser directly: ${GOLD}http://127.0.0.1:9900${RESET}\n"
