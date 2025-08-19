import type { ServerWebSocket } from "bun";
import type {
	Consumer,
	Producer,
	Router,
	WebRtcTransport,
} from "mediasoup/types";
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
	| "PRODUCED"
	| "CONSUMED"
	| "ALL_PRODUCERS";

interface IWebsocketResponse {
	type: IResponseType;
	data?: any;
}

export class Peer {
	public id: string;

	private ws: ServerWebSocket<ISocketData>;
	private router: Router;
	private peers: Map<string, Peer>;
	private transports = new Map<string, WebRtcTransport>();
	private consumers = new Map<string, Consumer>();
	private producers = new Map<string, Producer>();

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
					// TODO: change announced address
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
					// TODO: change announced address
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

		producer.on("transportclose", () => {
			this.producers.delete(producer.id);
		});

		this.sendMessage({ type: "PRODUCED", data: { id: producer.id } });

		this.peers.forEach((peer) => {
			if (peer.id !== this.id) {
				peer.sendMessage({
					type: "NEW_PRODUCER",
					data: { producerId: producer.id, peerId: this.id },
				});
			}
		});
	}

	async consume(message: any) {
		const { transportId, producerId, rtpCapabilities } = message.data;

		const canConsume = this.router.canConsume({
			producerId,
			rtpCapabilities,
		});

		if (!canConsume) {
			console.error("Cannot consume");
			return;
		}

		const transport = this.transports.get(transportId);
		if (!transport) {
			throw new Error(`transport [${transportId}] not found`);
		}

		const consumer = await transport.consume({
			producerId,
			rtpCapabilities,
			paused: true,
		});
		this.consumers.set(consumer.id, consumer);

		consumer.on("transportclose", () => {
			this.consumers.delete(consumer.id);
		});

		consumer.on("producerclose", () => {
			this.consumers.delete(consumer.id);
		});

		this.sendMessage({
			type: "CONSUMED",
			data: {
				id: consumer.id,
				producerId,
				kind: consumer.kind,
				rtpParameters: consumer.rtpParameters,
			},
		});
	}

	async resume(message: any) {
		const { consumerId } = message.data;

		const consumer = this.consumers.get(consumerId);
		if (!consumer) {
			throw new Error(`consumer [${consumerId}] not found`);
		}

		await consumer.resume();
	}

	async getProducers() {
		const list: { producerId: string; peerId: string }[] = [];
		this.peers.forEach((peer) => {
			if (peer.id !== this.id) {
				peer.producers.forEach((p) =>
					list.push({
						producerId: p.id,
						peerId: peer.id,
					}),
				);
			}
		});

		this.sendMessage({
			type: "ALL_PRODUCERS",
			data: list,
		});
	}
}

export function newPeer({ ws, id, router, peers }: INewPeer): Peer {
	return new Peer({ ws, id, router, peers });
}
