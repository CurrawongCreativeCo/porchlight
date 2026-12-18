#!/usr/bin/env bash
# Encode a phone walkthrough video for the site.
# Usage: scripts/encode-walkthrough.sh input.mov
# Removes audio and all metadata (including GPS), scales to 1280 px wide,
# and puts a keyframe every 6 frames so seeking to a room is instant.
set -euo pipefail
in="${1:?Usage: $0 input.mov}"
ffmpeg -y -i "$in" -map_metadata -1 -an \
  -vf "scale=1280:-2:flags=lanczos,format=yuv420p" \
  -c:v libx264 -preset slow -crf 26 -g 6 -bf 0 -movflags +faststart \
  public/video/walkthrough.mp4
ffmpeg -y -i public/video/walkthrough.mp4 -frames:v 1 -q:v 3 public/video/walkthrough-poster.jpg
echo "Done: public/video/walkthrough.mp4 and walkthrough-poster.jpg"
