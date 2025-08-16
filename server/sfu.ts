import type { ServerWebSocket } from "bun";
import type { Producer, Router, WebRtcTransport } from "mediasoup/types";
import type { ISocketData } from "./index";

interface INewPeer {
	id: string;
	ws: ServerWebSocket<ISocketData>;
	router: Router;
	peers: Map<string, Peer>;
}

type IResponseType =
	| "RTP_CAPABILITIES"
	| "CREATED_RECV_TRANSPORT"
	| "CREATED_SEND_TRANSPORT"
	| "CONNECTED_PRODUCER"
	| "CONNECTED_CONSUMER"
	| "NEW_PRODUCER"
	| "PRODUCED";

interface IWebsocketResponse {
	type: IResponseType;
	data: any;
}

export class Peer {
	public id: string;

	private ws: ServerWebSocket<ISocketData>;
	private router: Router;
	private peers: Map<string, Peer>;
	private transports = new Map<string, WebRtcTransport>();
	public producers = new Map<string, Producer>();

	constructor({ ws, id, router, peers }: INewPeer) {
		this.id = id;
		this.ws = ws;
		this.router = router;
		this.peers = peers;
	}

	private sendMessage(message: IWebsocketResponse) {
		this.ws.send(JSON.stringify(message));
	}

	getRouterRtpCapabilities() {
		this.sendMessage({
			type: "RTP_CAPABILITIES",
			data: this.router.rtpCapabilities,
		});
	}

	async createSendTransport() {
		const transport = await this.router.createWebRtcTransport({
			listenInfos: [
				{
					protocol: "udp",
					ip: "0.0.0.0",
					// announcedAddress: "127.0.0.1",
					announcedAddress: "192.168.1.4",
				},
			],
		});

		this.transports.set(transport.id, transport);

		this.sendMessage({
			type: "CREATED_SEND_TRANSPORT",
			data: {
				id: transport.id,
				iceParameters: transport.iceParameters,
				iceCandidates: transport.iceCandidates,
				dtlsParameters: transport.dtlsParameters,
			},
		});
	}

	async createRecvTransport() {
		const transport = await this.router.createWebRtcTransport({
			listenInfos: [
				{
					protocol: "udp",
					ip: "0.0.0.0",
					announcedAddress: "192.168.1.4",
				},
			],
		});

		this.transports.set(transport.id, transport);

		this.sendMessage({
			type: "CREATED_RECV_TRANSPORT",
			data: {
				id: transport.id,
				iceParameters: transport.iceParameters,
				iceCandidates: transport.iceCandidates,
				dtlsParameters: transport.dtlsParameters,
			},
		});
	}

	async connectProducer(message: any) {
		const { transportId, dtlsParameters } = message.data;

		const transport = this.transports.get(transportId);
		if (!transport) {
			throw new Error(`transport [${transportId}] not found`);
		}

		await transport.connect({ dtlsParameters });
		this.sendMessage({
			type: "CONNECTED_PRODUCER",
			data: { transportId },
		});
	}

	async connectConsumer(message: any) {
		const { transportId, dtlsParameters } = message.data;

		const transport = this.transports.get(transportId);
		if (!transport) {
			throw new Error(`transport [${transportId}] not found`);
		}

		await transport.connect({ dtlsParameters });
		this.sendMessage({
			type: "CONNECTED_CONSUMER",
			data: { transportId },
		});
	}

	async produce(message: any) {
		const { transportId, kind, rtpParameters } = message.data;

		const transport = this.transports.get(transportId);
		if (!transport) {
			throw new Error(`transport [${transportId}] not found`);
		}

		const producer = await transport.produce({
			kind,
			rtpParameters,
		});
		this.producers.set(producer.id, producer);

		this.sendMessage({ type: "PRODUCED", data: { id: producer.id } });

		this.peers.forEach((peer) => {
			if (peer.id !== this.id) {
				peer.sendMessage({
					type: "NEW_PRODUCER",
					// NOTE: not sure why peerId is required here
					// come back later to check if still required
					data: { producerId: producer.id, peerId: this.id },
				});
			}
		});
	}
}

export function newPeer({ ws, id, router, peers }: INewPeer): Peer {
	return new Peer({ ws, id, router, peers });
}
