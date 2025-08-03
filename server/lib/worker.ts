import { createWorker } from "mediasoup";

export async function createMediaSoupWorker() {
	const worker = await createWorker({
		logLevel: "debug",
		logTags: ["info", "ice", "dtls", "rtp", "srtp", "rtcp"],
	});

	worker.on("died", () => {
		console.error("mediasoup worker with pid: [&d] has died", worker.pid);
		setTimeout(() => {
			process.exit(1);
		}, 2000);
	});

	const router = await worker.createRouter({
		mediaCodecs: [
			{
				kind: "audio",
				mimeType: "audio/opus",
				clockRate: 48000,
				channels: 2,
			},
			{
				kind: "video",
				mimeType: "video/VP8",
				clockRate: 90000,
				parameters: {
					"x-google-start-bitrate": 1000,
				},
			},
		],
	});

	return router;
}
