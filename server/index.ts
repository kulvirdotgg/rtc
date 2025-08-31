import { serve, randomUUIDv7, file, type ServerWebSocket } from "bun";
import { join } from "node:path";
import { cwd } from "node:process";

import { createMediaSoupWorker } from "./lib/worker";
import { newPeer, type Peer } from "./sfu";

export interface ISocketData {
	id: string;
}

type IMessageType =
	| "GET_RTP_CAPABILITIES"
	| "CREATE_RECV_TRANSPORT"
	| "CREATE_SEND_TRANSPORT"
	| "CONNECT_PRODUCER"
	| "CONNECT_CONSUMER"
	| "PRODUCE"
	| "CONSUME"
	| "RESUME"
	| "GET_PRODUCERS";

interface IWebsocketMessage {
	type: IMessageType;
	data: any;
}

const peers = new Map<string, Peer>();

const router = await createMediaSoupWorker();

const HLS_DIR = "public/dutch-gp-fp3";

serve({
	port: 42069,
	websocket: {
		async open(ws: ServerWebSocket<ISocketData>) {
			console.info("connected with pid: [%s]", ws.data.id);
			const peer = newPeer({
				ws: ws,
				id: ws.data.id,
				router,
				peers,
			});
			peers.set(ws.data.id, peer);
		},
		async message(ws, message) {
			const peer = peers.get(ws.data.id);
			const msg = JSON.parse(message.toString()) as IWebsocketMessage;

			if (!peer) {
				console.error("peer not found with id: [%s]", ws.data.id);
				return;
			}

			console.info(
				"message type: [%s] received from client: [%s]",
				msg.type,
				peer.id,
			);

			switch (msg.type) {
				case "GET_RTP_CAPABILITIES":
					peer.getRouterRtpCapabilities();
					break;
				case "CREATE_SEND_TRANSPORT":
					peer.createSendTransport();
					break;
				case "CREATE_RECV_TRANSPORT":
					peer.createRecvTransport();
					break;
				case "CONNECT_PRODUCER":
					peer.connectProducer(msg);
					break;
				case "CONNECT_CONSUMER":
					peer.connectConsumer(msg);
					break;
				case "PRODUCE":
					peer.produce(msg);
					break;
				case "CONSUME":
					peer.consume(msg);
					break;
				case "RESUME":
					peer.resume(msg);
					break;
				case "GET_PRODUCERS":
					peer.getProducers();
					break;
				default:
					console.error(
						"unknown message type: [%s] received from client: [%s]",
						msg.type,
						peer.id,
					);
			}
		},
		close(ws) {
			const peer = peers.get(ws.data.id);
			if (peer) {
				peers.delete(ws.data.id);
			}
			console.info("disconnected client: ", ws.data.id);
		},
	},
	routes: {
		"/api/v1/status": () => {
			return Response.json({
				message: "uWu :3",
			});
		},
		"/api/v1/fp3/:segment": async (req) => {
			const { segment } = req.params;

			const path = join(cwd(), HLS_DIR, segment);
			const fielBytes = await file(path).bytes();

			return new Response(fielBytes);
		},
		"/api/*": Response.json({ message: "Not found" }, { status: 404 }),
	},
	fetch(req, server) {
		const { pathname } = new URL(req.url);

		if (
			pathname === "/ws" &&
			server.upgrade(req, {
				data: {
					id: randomUUIDv7(),
				},
			})
		)
			return;

		return new Response("Not Found", { status: 404 });
	},
});
