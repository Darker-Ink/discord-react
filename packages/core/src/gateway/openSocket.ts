import { API_VERSION } from '@core/constants';

export const getSocketUrl = (gateway: string) => `${gateway}/?encoding=json&v=${API_VERSION}&compress=zlib-stream`;

export const openSocket = (url: string) => {
  const socket = new WebSocket(url);

  socket.binaryType = 'arraybuffer';

  return socket;
};
