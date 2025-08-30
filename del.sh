#!/bin/bash

# to delete the duplicate generated segements
# because I don't have infinite storage KEKW
for i in $(seq -f "%03g" 1 55); do
  filename="public/dutch-gp-fp3/segment_$i.ts"
  if [ -f "$filename" ]; then
    echo "Deleting $filename..."
    rm "$filename"
  else
    echo "File not found: $filename (skipping)"
  fi
done

echo "Deletion process complete."
