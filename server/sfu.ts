import { type ServerWebSocket } from "bun";
import type { Router } from "mediasoup/types";
import type { ISocketData } from "./index";

interface INewPeer {
	id: string;
	ws: ServerWebSocket<ISocketData>;
	router: Router;
	peers: Map<string, Peer>;
}

export class Peer {
	public id: string;

	private ws: ServerWebSocket<ISocketData>;
	private router: Router;
	private peers: Map<string, Peer>;

	constructor({ ws, id, router, peers }: INewPeer) {
		this.id = id;
		this.ws = ws;
		this.router = router;
		this.peers = peers;
	}

	sendMessage(message: any) {
		this.ws.send(JSON.stringify(message));
	}

	getRouterRtpCapabilities() {
		this.sendMessage({
			type: "routerRtpCapabilities",
			data: this.router.rtpCapabilities,
		});
	}
}

export function newPeer({ ws, id, router, peers }: INewPeer): Peer {
	return new Peer({ ws, id, router, peers });
}
