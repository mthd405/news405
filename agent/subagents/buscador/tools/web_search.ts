import { webSearch } from "eve/tools/web_search";

// La búsqueda web del modelo (Anthropic, por AI Gateway): se paga por búsqueda, junto con el modelo.
export default webSearch({ provider: "native" });
