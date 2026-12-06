#!/bin/bash

set -e

if ! command -v 7z &> /dev/null; then
    echo "7z could not be found"
    exit 1
fi

script_dir=$(cd -- "$( dirname -- "${BASH_SOURCE[0]}" )" &> /dev/null && pwd)
directory="$script_dir/../iso"
decoded_directory="$directory/unpacked"
iso_hash="74062dee4093c6ca0340cda23f0e994b"
iso_url="https://connortumbleson.com/uploads/2024/01/3301.iso"
iso_file="$directory/3301.iso"

if [ -f "$iso_file" ]; then
  md5=$(md5sum "$iso_file" | awk '{print $1}')

  if [ "$md5" != "$iso_hash" ]; then
    echo "MD5 hash of $iso_file does not match expected hash. Please remove the file and try again."
    exit 1
  fi

  if [ ! -d "$decoded_directory" ]; then
    mkdir -p "$decoded_directory"

    7z x -o"$decoded_directory" "$iso_file"

    # Remove files unrelated to puzzle.
    rm -rf "$decoded_directory/[BOOT]"
    rm -rf "$decoded_directory/BOOT"
  fi

  exit 0;
fi

# curl's OpenSSL backend exposes a supported group allowlist. Other backends
# are not assumed to enforce --curves, even if they support TLS 1.3.
if ! curl_version=$(CURL_SSL_BACKEND=openssl curl --disable --version) || [[ "$curl_version" != *OpenSSL/* ]]; then
  echo "ISO download requires curl with an OpenSSL backend supporting X25519MLKEM768." >&2
  exit 1
fi

CURL_SSL_BACKEND=openssl curl --disable --fail --location --proto '=https' --proto-redir '=https' \
  --tlsv1.3 --tls-max 1.3 --curves X25519MLKEM768 \
  --output "$iso_file" "$iso_url"
