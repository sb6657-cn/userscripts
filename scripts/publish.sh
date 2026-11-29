#!/usr/bin/env bash
set -euo pipefail

# 每次尝试都以发布仓最新 main 为起点，只重新应用脚本仓负责的文件。
pages_dir=$1
artifacts=$(realpath "$2")
source_sha=$3
files=(sb6657.user.js douyin++.user.js sb6657.user.js.gz douyin++.user.js.gz userscripts.json)

cd "$pages_dir"
for attempt in 1 2 3; do
    git fetch --no-tags origin refs/heads/main
    base=$(git rev-parse FETCH_HEAD)
    git reset --hard "$base"
    for file in "${files[@]}"; do
        cp -- "$artifacts/$file" "$file"
    done
    git add -- "${files[@]}"
    if git diff --cached --quiet; then
        echo "发布仓已包含相同的脚本和清单。"
        exit 0
    fi
    git commit -m "发布油猴脚本: ${source_sha}"
    if git push origin HEAD:main; then
        exit 0
    fi
    remote=$(git ls-remote --exit-code origin refs/heads/main | cut -f1)
    if [[ "$remote" == "$(git rev-parse HEAD)" ]]; then
        exit 0
    fi
    if [[ "$remote" == "$base" || "$attempt" == 3 ]]; then
        echo "第 $attempt 次推送失败。" >&2
        exit 1
    fi
done
