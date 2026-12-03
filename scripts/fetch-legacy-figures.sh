#!/usr/bin/env bash
# Downloads Prof. Karnal's four research figures from the old Google Site into assets/figures.
# Google may rotate these image links. If a download fails, open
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

fetch approach.png "$base/APXyLQdLlR4EGXGHxJSZvyXMj1KnfQZ98Tts3Lz1FJ3urJNlMl-FwCG8WMIHMKdXI4tEWVR1YOGvKmhuqCw0Rul3JEWk-eME4A_gLVG5IaAl-aI4aBvRDjkqm-kskJVgNJt4HvQzoGUO6QKERXP5dHzCQmj85GWE7EUjEu3XwFjLirfLG6lcgSOGnYjvbIuPrPkqJjjqLC6WKcfeFGa6o-oQk6m2rhTvA3UazQIMTcG5kK4=w1280"
fetch recycling.png "$base/APXyLQc4M9XQev1eOoXIQonR15E4rcGO_MJftPdOOWR_j1u4RT2Vi3TE3hTp-YP9RuwvmwLOk9lC3_5eHlSMrBoP9dswa9Lu006MJPbCUCF7YfKOpjjRdAvF4Id0Mn8p0ovVcWsM1EceA2QQx84ZorLg1JRGmHHDcEPCArGSeb7UWLwnDN8-upUJTkkVShBapMs=w1280"
fetch high-throughput.png "$base/APXyLQci5xHM41sqy8hc0ksxN1amzuYw44JPzDuqV38iMLz46z99_7bkLUvh_k3BGhJPLab4cJHXzWz3EkPHCSjUNtRe7uALOPh7KZ4f77eGXFLJpJc0p_clc5V8_KcVsQnlqo5eOEB-aHoG25aZAQKWp_QUEzAagKVaNALaXPTMOiZu95a4uApRY_Tr9E5r=w1280"
fetch debonding.png "$base/APXyLQcj508zZRjSvEED2nj-S7BAJaMiKxXq5JTSYqQkiUTZ2x_hfLr55Tk7E4CvZo4U3o8EMbdDjIKFkutc-Kb0T-SavLLFTXQe3rMNX9JbdhDfIBTdNwYnxqkdeV_EE-FZd5cDzdaSWKVYpus7IGNcUkDBJh3QMJFhwOKAaTydgmu2DF3G9K71UOOrhEDuB5o=w1280"
