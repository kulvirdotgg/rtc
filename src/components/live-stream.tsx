"use client";

import { useEffect, useRef } from "react";
import Hls from "hls.js";

const VID_URL = "http://localhost:42069/api/v1/fp3/index.m3u8";

export function LiveVideoPlayer() {
	const videoRef = useRef<HTMLVideoElement>(null);

	useEffect(() => {
		const hls = new Hls();
		hls.loadSource(VID_URL);
		hls.attachMedia(videoRef.current!);

		return () => {
			hls.destroy();
		};
	}, []);

	return (
		<video
			ref={videoRef}
			autoPlay
			playsInline
			controls
			controlsList="nodownload nofullscreen noremoteplayback"
			className="w-xl rounded-lg"
		/>
	);
}
