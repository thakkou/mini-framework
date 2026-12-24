export interface RouteConfig {
  path: string;
  handler: () => void | Promise<void>;
  component?: (() => any) | null;
  guard?: (() => boolean | Promise<boolean>) | null;
}

export interface RouteEntry {
  main: () => void | Promise<void>;
  fake: (() => any) | null;
  guard: (() => boolean | Promise<boolean>) | null;
}

export interface RouterInstance {
  routes: Record<string, RouteEntry>;
  addRoute(route: RouteConfig): void;
  init(): Promise<void>;
  navigate(path: string): boolean;
}

export default function Router(): RouterInstance {
  return {
    routes: {},

    addRoute({ path, handler, component, guard }) {
      this.routes[path] = {
        main: handler,
        fake: component || null,
        guard: guard || null,
      };
    },

    async init() { // router is changed to 'this'
      const renderRoute = async () => { // need to be an arrow function, so it uses 'this' from the outer scope !
        const currentPath = location.hash.slice(1) || "/";
        const matched = this.routes[currentPath];
    
        if (matched) {
          if (matched.guard && await matched.guard()) return;
          await matched.main();
        } else {
          // fallback route: "*"
          const notFoundRoute = this.routes["*"];
          if (notFoundRoute) await notFoundRoute.main();
        }
      }
    
      await renderRoute();
      window.addEventListener("hashchange", renderRoute);
    },
    
    navigate(path) {
      const normalizedPath = path.startsWith("/") ? path : `/${path}`;
      if (location.hash !== `#${normalizedPath}`) {
        location.hash = normalizedPath;
        return true;
      }
      return false;
    }
  };
}
