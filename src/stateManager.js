export default function createState(initialState) {
  let state = initialState;
  let listeners = [];

  const getState = () => state;

  const setState = (newState) => {
    state = { ...state, ...newState }; // because the state is of type object
    listeners.forEach(listener => {
      try {
        listener(state);
      } catch (error) {
        console.error("State listener failed:", error);
      }
    });
  }

  const subscribe = (func) => {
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