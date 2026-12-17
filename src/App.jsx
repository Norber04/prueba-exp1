import { useState } from "react";
import "./App.css";
import CONFIG from "./config/config.js";
import Resultados from "./Resultados.jsx";
import Tile from "./Tile.jsx";
import mockTile from "./assets/mocktile.png";
import { mock1 } from "./constants/mock.js";
import { latLonATile } from "./utils/osm.js";
import Examen from "./Examen.jsx";

function App() {
  const [latitud, setLatitud] = useState(CONFIG.default_lat);
  const [longitud, setLongitud] = useState(CONFIG.default_lon);
  const [datos, setDatos] = useState(null);
  const [tile_src, setTile_src] = useState(null);
  const [descargarTile, setDescargarTile] = useState(false);
  const [error, setError] = useState(null);
  const [text, setText] = useState("");
  const [mostrarExamen, setMostrarExamen] = useState(false);

  async function buscar() {
    const valores_validos = validar(latitud, longitud);

    if (valores_validos) {
      setDatos(null);
      setTile_src(null);
      setError(valores_validos);
      return;
    }
    setError(null);

    if (!descargarTile) {
      setTile_src(null);
    } else if (CONFIG.use_server === false) {
      setTile_src(mockTile);
    } else {
      const { x, y } = latLonATile(
        Number(latitud),
        Number(longitud),
        CONFIG.tile_zoom,
      );
      setTile_src(
        `${CONFIG.tile_server_url}/${CONFIG.tile_zoom}/${x}/${y}.png`,
      );
    }

    if (CONFIG.use_server === false) {
      setDatos(mock1);
      return;
    }
    try {
      setError(null);

      const url = `${CONFIG.server_url}?key=${CONFIG.api_key}&q=${latitud},${longitud}&days=${3}`;
      const response = await fetch(url);

      if (response.status === 200) {
        const datosApi = await response.json();
        setDatos(datosApi);
      } else {
        const datosError = await response.json();
        setDatos(null);
        setTile_src(null);
        setError(`Error ${datosError.error.code}: ${datosError.error.message}`);
      }
    } catch (e) {
      setDatos(null);
      setTile_src(null);
      setError("Error de conexion con el servidor");
      console.log("error", e);
    }
  }

  const [urlImg, setUrlImg] = useState(null);
  async function getImagen() {
    try {
      const encodedText = encodeURIComponent(text);
      const url = `https://dummyjson.com/image/400x200/008080/ffffff?text=${encodedText}`;
      const response = await fetch(url);

      const blob = await response.blob();
      setUrlImg(URL.createObjectURL(blob));
    } catch (error) {
      console.log(error);
    }
    setMostrarExamen(!mostrarExamen);
  }

  return (
    <>
      <h2 id="titulo">El tiempo</h2>
      <input
        type="number"
        id="latitud"
        value={latitud}
        onChange={(e) => setLatitud(e.target.value)}
      />
      <input
        type="number"
        id="longitud"
        value={longitud}
        onChange={(e) => setLongitud(e.target.value)}
      />
      <input
        type="text"
        id="texto"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <label>
        <input
          type="checkbox"
          id="descargartile"
          checked={descargarTile}
          onChange={(e) => setDescargarTile(e.target.checked)}
        />
        Descargar tile osm
      </label>

      <button id="buscar" onClick={buscar}>
        Buscar
      </button>

      <button onClick={getImagen}>
        {mostrarExamen ? "Ocultar Examen" : "Mostrar Examen"}
      </button>

      {error && <div id="error">{error}</div>}

      {tile_src && <Tile src={tile_src} />}
      {datos && <Resultados numitems={CONFIG.num_items_show} datos={datos} />}
      {mostrarExamen && (
        <Examen
          latitud={latitud}
          longitud={longitud}
          text={text}
          urlImg={urlImg}
        />
      )}
    </>
  );

  function validar(latitud, longitud) {
    if (latitud === "" || isNaN(latitud) || latitud < -90 || latitud > 90) {
      return "Error: la latitud dada no es valida";
    }
    if (
      longitud === "" ||
      isNaN(longitud) ||
      longitud < -180 ||
      longitud > 180
    ) {
      return "Error: la longitud dada no es valida";
    }
    return null;
  }
}

export default App;
