import {createPinia} from "pinia";
import {createPersistedState} from "pinia-plugin-persistedstate";

export function createAppPinia() {
  const pinia = createPinia();
  pinia.use(
    createPersistedState({
      key: (id) => `paw-home:${id}`
    })
  );
  return pinia;
}
