
export default function createState<T extends object>(initialState: T) {
  type Listener = (state: T) => void;

  let state = initialState;
  let listeners: Listener[] = [];

  const getState = () => state;

  const setState = (newState: Partial<T>) => {
    state = { ...state, ...newState }; // because the state is of type object
    listeners.forEach(listener => {
      try {
        listener(state);
      } catch (error) {
        console.error("State listener failed:", error);
      }
    });
  }

  const subscribe = (func: Listener) => {
    listeners.push(func);
    // returned value is the unsubscribe function
    return () => {
      listeners = listeners.filter((listener) => listener !== func);
    };
  }

  return {
    getState,
    setState,
    subscribe,
  };
}