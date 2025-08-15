import { useRef, useEffect } from "react";
import { Device } from "mediasoup-client";

import type { Transport } from "mediasoup-client/types";
import type { IWebsocketMessage, IWebsocketResponse } from "@/types/mediasoup";

const SIGNAL_SERVER_URL = "http://localhost:42069/ws";

// IDK what to do just following what's mentioned here.
// https://mediasoup.org/documentation/v3/communication-between-client-and-server/#device-loading
export function useMediasoup() {
	const ws = useRef<WebSocket>(null);
	const device = useRef<Device>(null);

	const sendTransport = useRef<Transport>(undefined);
	const recvTransport = useRef<Transport>(undefined);

	// mediasoup callbacks for producer events
	const cbConnect = useRef<() => void>(undefined);
	const cbProduce = useRef<({ id }: { id: string }) => void>(undefined);

	// helper function to send message over the websocket connection
	function sendMessage(message: IWebsocketMessage) {
		if (ws.current && ws.current.readyState === WebSocket.OPEN) {
			ws.current.send(JSON.stringify(message));
		}
	}

	useEffect(() => {
		ws.current = new WebSocket(SIGNAL_SERVER_URL);

		// signal the server about the presence of client
		ws.current.onopen = () => {
			sendMessage({ type: "GET_RTP_CAPABILITIES" });
		};

		ws.current.onmessage = async ({ data }) => {
			const msg = JSON.parse(data) as IWebsocketResponse;
			console.info(msg);

			switch (msg.type) {
				// create two transports
				// one for sending and second for receiving
				case "RTP_CAPABILITIES":
					const { data: routerRtpCapabilities } = msg;
					// `Device.factory()` is the recommended way to create a device endpoint
					device.current = await Device.factory();
					device.current.load({
						routerRtpCapabilities,
					});

					sendMessage({ type: "CREATE_SEND_TRANSPORT" });
					sendMessage({ type: "CREATE_RECV_TRANSPORT" });
					break;

				case "CREATED_SEND_TRANSPORT":
					// replicating the server side transport to client
					sendTransport.current = device.current?.createSendTransport(
						msg.data,
					);

					// subscribe to `connect` and `produce` events
					sendTransport.current?.on(
						"connect",
						async ({ dtlsParameters }, cb) => {
							sendMessage({
								type: "CONNECT_PRODUCER",
								data: {
									transportId: sendTransport.current!.id,
									dtlsParameters,
								},
							});
							cbConnect.current = cb;
						},
					);

					sendTransport.current?.on(
						"produce",
						async ({ kind, rtpParameters }, cb) => {
							sendMessage({
								type: "PRODUCE",
								data: {
									transportId: sendTransport.current!.id,
									kind,
									rtpParameters,
								},
							});
							cbProduce.current = cb;
						},
					);
					break;

				case "CREATED_RECV_TRANSPORT":
					// replicating the server side transport to client
					const transport = device.current?.createRecvTransport(
						msg.data,
					);

					recvTransport.current = transport;
					break;

				case "CONNECTED_PRODUCER":
					cbConnect.current!();
					break;

				case "PRODUCED":
					cbProduce.current!({ id: msg.data.id });
					break;

				default:
					console.error(
						"unhandled case for the message type :[%s]",
						msg.type,
					);
			}
		};
	}, []);

	return {
		sendTransport,
		recvTransport,
	};
}
