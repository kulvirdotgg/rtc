import { useRef, useEffect, useState } from "react";
import { Device } from "mediasoup-client";

import type { Consumer, Transport } from "mediasoup-client/types";
import type {
	IPeer,
	IWebsocketMessage,
	IWebsocketResponse,
} from "@/types/mediasoup";

const SIGNAL_SERVER_URL = "http://localhost:42069/ws";

// IDK what to do just following what's mentioned here.
// https://mediasoup.org/documentation/v3/communication-between-client-and-server/#device-loading
export function useMediasoup() {
	const [remotePeers, setRemotePeers] = useState<IPeer[]>([]);

	const ws = useRef<WebSocket>(null);
	const device = useRef<Device>(null);

	const sendTransport = useRef<Transport>(undefined);
	const recvTransport = useRef<Transport>(undefined);

	const consumers = useRef<Map<string, Consumer>>(new Map());
	const producerPeer = useRef<Map<string, string>>(new Map());

	// mediasoup callbacks for producer events
	const cbConnectProducer = useRef<() => void>(undefined);
	const cbProduce = useRef<({ id }: { id: string }) => void>(undefined);

	// mediasoup callbacks for consumer events
	const cbConnectConsumer = useRef<() => void>(undefined);

	// helper function to send message over the websocket connection
	function sendMessage(message: IWebsocketMessage) {
		if (ws.current && ws.current.readyState === WebSocket.OPEN) {
			ws.current.send(JSON.stringify(message));
		}
	}

	useEffect(() => {
		ws.current = ws.current ?? new WebSocket(SIGNAL_SERVER_URL);

		// signal the server about the presence of client
		ws.current.onopen = () => {
			sendMessage({ type: "GET_RTP_CAPABILITIES" });
		};

		ws.current.onmessage = async ({ data }) => {
			const msg = JSON.parse(data) as IWebsocketResponse;
			console.info(msg);

			switch (msg.type) {
				case "RTP_CAPABILITIES":
					const { data: routerRtpCapabilities } = msg;
					// `Device.factory()` is the recommended way to create a device endpoint
					device.current = await Device.factory();
					device.current.load({
						routerRtpCapabilities,
					});

					// create two transports
					// one for sending and second for receiving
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
							cbConnectProducer.current = cb;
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
					recvTransport.current = device.current?.createRecvTransport(
						msg.data,
					);

					// handling the `connect`
					recvTransport.current?.on(
						"connect",
						async ({ dtlsParameters }, cb) => {
							sendMessage({
								type: "CONNECT_CONSUMER",
								data: {
									transportId: recvTransport.current!.id,
									dtlsParameters,
								},
							});

							cbConnectConsumer.current = cb;
						},
					);
					break;

				case "CONNECTED_PRODUCER":
					cbConnectProducer.current!();
					break;

				case "CONNECTED_CONSUMER":
					cbConnectConsumer.current!();
					break;

				case "PRODUCED":
					cbProduce.current!({ id: msg.data.id });
					break;

				case "NEW_PRODUCER":
					producerPeer.current.set(
						msg.data.producerId,
						msg.data.peerId,
					);

					sendMessage({
						type: "CONSUME",
						data: {
							transportId: recvTransport.current?.id,
							producerId: msg.data.producerId,
							rtpCapabilities: device.current?.rtpCapabilities,
						},
					});
					break;

				case "CONSUMED":
					const { id, producerId, kind, rtpParameters } = msg.data;

					const peerId = producerPeer.current.get(producerId);

					if (!peerId) {
						console.error(
							"peer ID not found for producer [%s]",
							producerId,
						);
						return;
					}

					const consumer = await recvTransport.current?.consume({
						id,
						producerId,
						kind,
						rtpParameters,
					});
					consumers.current.set(consumer?.id!, consumer!);

					const { track } = consumer!;

					setRemotePeers((prev) => {
						const existingPeer = prev?.find((p) => p.id === peerId);

						if (existingPeer) {
							existingPeer.stream.addTrack(track);
							return [...prev];
						} else {
							const newStream = new MediaStream([track]);
							return [...prev, { id: peerId, stream: newStream }];
						}
					});

					sendMessage({
						type: "RESUME",
						data: { consumerId: consumer?.id },
					});
					break;

				case "ALL_PRODUCERS":
					for (const { producerId, peerId } of msg.data) {
						producerPeer.current.set(producerId, peerId);

						sendMessage({
							type: "CONSUME",
							data: {
								transportId: recvTransport.current?.id,
								producerId: producerId,
								rtpCapabilities:
									device.current?.rtpCapabilities,
							},
						});
					}
					break;
				default:
					console.error(
						"unhandled case for the message type :[%s]",
						msg.type,
					);
			}
		};
	}, []);

	function disconnect() {
		sendTransport.current?.close();
		recvTransport.current?.close();
		ws.current?.close();

		sendTransport.current = undefined;
		recvTransport.current = undefined;
		consumers.current.clear();
		producerPeer.current.clear();

		cbConnectConsumer.current = undefined;
		cbConnectConsumer.current = undefined;
		cbProduce.current = undefined;
	}

	return {
		sendMessage,
		sendTransport,
		remotePeers,
		disconnect,
	};
}
