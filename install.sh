#!/usr/bin/env bash
set -euo pipefail

REPO="mahdizo3181/Netron-subscription-template"
LANG_CODE="fa"
VERSION="latest"
LOCAL_FILE=""
DEST_DIR="/var/lib/pasarguard/templates/subscription"
DEST_FILE="${DEST_DIR}/index.html"
ENV_FILE="/opt/pasarguard/.env"

usage() {
  cat <<'EOF'
NetRon PasarGuard Subscription Template Installer

Usage:
  install.sh [--lang en|fa|zh|ru] [--version latest|<tag>] [--file <path/to/index.html>]

Options:
  --lang      Default fallback language (en|fa|zh|ru). Default: fa
  --version   Release tag to download (e.g. v1.0.0) or 'latest'. Default: latest
  --file      Install from a local built index.html (e.g. dist/index.html)
  -h, --help  Show this help message

Examples:
  sudo bash install.sh
  sudo bash install.sh --lang fa
  sudo bash install.sh --lang en --version v1.0.0
  sudo bash install.sh --file dist/index.html
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --lang)
      if [[ $# -lt 2 ]]; then
        echo "Error: --lang needs a value (en|fa|zh|ru)." >&2
        exit 1
      fi
      LANG_CODE="$2"
      shift 2
      ;;
    --version)
      if [[ $# -lt 2 ]]; then
        echo "Error: --version needs a value (latest|<tag>)." >&2
        exit 1
      fi
      VERSION="$2"
      shift 2
      ;;
    --file)
      if [[ $# -lt 2 ]]; then
        echo "Error: --file needs a path to index.html." >&2
        exit 1
      fi
      LOCAL_FILE="$2"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Error: unknown argument: $1" >&2
      usage
      exit 1
      ;;
  esac
done

case "${LANG_CODE}" in
  en|fa|zh|ru) ;;
  *)
    echo "Error: invalid language '${LANG_CODE}'. Use one of: en, fa, zh, ru." >&2
    exit 1
    ;;
esac

if [[ -z "${VERSION}" ]]; then
  echo "Error: version cannot be empty. Use 'latest' or a release tag like 'v1.0.0'." >&2
  exit 1
fi

mkdir -p "${DEST_DIR}"

if [[ -n "${LOCAL_FILE}" ]]; then
  if [[ ! -f "${LOCAL_FILE}" ]]; then
    echo "Error: local file not found: ${LOCAL_FILE}" >&2
    exit 1
  fi
  cp "${LOCAL_FILE}" "${DEST_FILE}"
  INSTALL_SOURCE="local file (${LOCAL_FILE})"
else
  RELEASE_PATH="latest/download"
  if [[ "${VERSION}" != "latest" ]]; then
    RELEASE_PATH="download/${VERSION}"
  fi

  URL="https://github.com/${REPO}/releases/${RELEASE_PATH}/${LANG_CODE}.html"
  if [[ "${LANG_CODE}" == "fa" ]]; then
    URL="https://github.com/${REPO}/releases/${RELEASE_PATH}/index.html"
  fi

  echo "Downloading NetRon template from: ${URL}"
  if command -v curl >/dev/null 2>&1; then
    if ! curl -fsSL "${URL}" -o "${DEST_FILE}"; then
      echo "Error: failed to download template from ${URL}." >&2
      echo "Make sure a GitHub Release exists and has finished building assets." >&2
      exit 1
    fi
  elif command -v wget >/dev/null 2>&1; then
    if ! wget -O "${DEST_FILE}" "${URL}"; then
      echo "Error: failed to download template from ${URL}." >&2
      echo "Make sure a GitHub Release exists and has finished building assets." >&2
      exit 1
    fi
  else
    echo "Error: neither curl nor wget is installed." >&2
    exit 1
  fi
  INSTALL_SOURCE="GitHub Release (${LANG_CODE}, ${VERSION})"
fi

mkdir -p "$(dirname "${ENV_FILE}")"
touch "${ENV_FILE}"

if grep -q '^CUSTOM_TEMPLATES_DIRECTORY=' "${ENV_FILE}"; then
  sed -i 's|^CUSTOM_TEMPLATES_DIRECTORY=.*|CUSTOM_TEMPLATES_DIRECTORY="/var/lib/pasarguard/templates/"|' "${ENV_FILE}"
else
  echo 'CUSTOM_TEMPLATES_DIRECTORY="/var/lib/pasarguard/templates/"' >> "${ENV_FILE}"
fi

if grep -q '^SUBSCRIPTION_PAGE_TEMPLATE=' "${ENV_FILE}"; then
  sed -i 's|^SUBSCRIPTION_PAGE_TEMPLATE=.*|SUBSCRIPTION_PAGE_TEMPLATE="subscription/index.html"|' "${ENV_FILE}"
else
  echo 'SUBSCRIPTION_PAGE_TEMPLATE="subscription/index.html"' >> "${ENV_FILE}"
fi

if command -v pasarguard >/dev/null 2>&1; then
  pasarguard restart
  echo "Installed NetRon template from ${INSTALL_SOURCE} and restarted PasarGuard."
else
  echo "Installed NetRon template from ${INSTALL_SOURCE} at ${DEST_FILE}."
  echo "pasarguard command not found; restart PasarGuard manually to apply changes."
fi
