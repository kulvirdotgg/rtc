# RTC

A WebRTC based application for video calling.


**Ffmpeg command to generate H.264 segments of the FP3 video**
```sh
ffmpeg -re -i public/fp3.mp4 \
  -c:v libx264 -preset veryfast -g 120 -sc_threshold 0 \
  -c:a aac \
  -f hls \
  -hls_time 4 \
  -hls_segment_filename public/dutch-gp-fp3/segment_%04d.ts \
  public/dutch-gp-fp3/index.m3u8
```
