#!/usr/bin/env bash
# Downloads Prof. Karnal's four research figures from the old Google Site into assets/figures.
# Links last checked on 3 Dec 2026. Google may rotate these image links. If a download fails, open
# https://sites.google.com/view/preetika-karnal/home and save the image by hand under the name shown.
#
# Mapping (the old site shows the first two under each other's headings):
#   approach.png         the sustainability diagram at the top of the research section
#   recycling.png        "Cutting of polymer" and "Remold"
#   high-throughput.png  "Experimental parameters" feeding tests and a neural network
#   debonding.png        "Forces" and "Instabilities" with two micrographs

set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
mkdir -p assets/figures

base="https://sites.google.com/sitesv-images-rt"
fetch() {
  local name="$1" url="$2"
  if curl -fsSL --max-time 30 "$url" -o "assets/figures/$name" \
     && file -b --mime-type "assets/figures/$name" | grep -q '^image/'; then
    echo "saved assets/figures/$name"
  else
    rm -f "assets/figures/$name"
    echo "could not fetch $name: save it by hand from the old site"
  fi
}

fetch approach.png "$base/APXyLQdmIfZdcT5df2asmkYBxh7-rHvuMAqazCHABodpoJX8h6Yai9BTk0ueTP8aA_YyWvHyy0lyRuDr5WM4N7O6mxRMgDeMHZsS_3WjyZO5hkAUi74-im1zShzzrYcfMQ8QMnUq9BWgR3jhlOaz1DSVNvnhT8xYiSNsSQu7_tekHmjvPc0oM2E-bnmaPuMF7kHmHEwLLbtmCqFBrtYry9PcU2np7VuNhit6khQu9ojnK6o=w1280"
fetch recycling.png "$base/APXyLQe4zstl5m_0aZf9WG-2OoVR0LqQkW1PeCVnLNZ2vkCILk-7wPNgUa1-JEG38Ot_TmF8yNbQMMMA7A8uPBEie8Ui6j2owxzgT8wMKPzgjjMVPKBgLCJZP5OtpOkL-FR8W_V_G7gIgMV8q5FyJLqpL1zEUarcA8Rlu7p-wng2SS5v32jqnruJMKdUH6_Tuew=w1280"
fetch high-throughput.png "$base/APXyLQdQ8nH-jpwKF6bg7mPomkNqW1nCPIRvwSKk7Ajc4cJu-GYt7I1m4V9tj0JDdCA4slh-Q6tlYPXrXof0qUQ7nXfNxn6K1E2RIZmxSc5wLCdbwdqifPAEzCSzdf4HcLF_Orfk1DQ1pVer-UgpGmRcqGBm48zcxtsUOS0EOjOPYFOhABW2XcVU-D1ZGi8H=w1280"
fetch debonding.png "$base/APXyLQckPneLhgU9rKZiSOkIPu6lK7IKQ8Y-NOAgULU8YEPRcKDfE-8bYZJFQPzmlohwndLE5u3wyuAwAJ8yoXhOJdSTjxVB25Qm9PixJqiUVbFoCty_C0d8YDq2wSIk00NOLnicpMLtev7ckuaCebsvp0r9Wq4sSlZnxzvZ3diTZzG30mZpt-Jb17VAaCVZPWk=w1280"
