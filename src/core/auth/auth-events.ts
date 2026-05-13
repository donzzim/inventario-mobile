type Listener = () => void;

const unauthorizedListeners = new Set<Listener>();

export function subscribeUnauthorized(listener: Listener) {
  unauthorizedListeners.add(listener);

  return () => {
    unauthorizedListeners.delete(listener);
  };
}

export function emitUnauthorized() {
  unauthorizedListeners.forEach((listener) => listener());
}
