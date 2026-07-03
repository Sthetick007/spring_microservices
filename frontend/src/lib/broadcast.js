const CHANNEL_NAME = "ola-demo";

export const EVENTS = {
  RIDE_REQUESTED: "RIDE_REQUESTED",
  RIDE_CONFIRMED: "RIDE_CONFIRMED",
  DRIVER_ARRIVING: "DRIVER_ARRIVING",
  DRIVER_ARRIVED: "DRIVER_ARRIVED",
  RIDE_STARTED: "RIDE_STARTED",
  RIDE_COMPLETED: "RIDE_COMPLETED",
  DRIVER_AVAILABLE: "DRIVER_AVAILABLE",
};

let channel;

function getChannel() {
  if (!("BroadcastChannel" in window)) return null;
  if (!channel) channel = new BroadcastChannel(CHANNEL_NAME);
  return channel;
}

export function publish(type, payload) {
  getChannel()?.postMessage({ type, payload, sentAt: Date.now() });
}

export function subscribe(handler) {
  const activeChannel = getChannel();
  if (!activeChannel) return () => {};
  const listener = (event) => handler(event.data);
  activeChannel.addEventListener("message", listener);
  return () => activeChannel.removeEventListener("message", listener);
}
